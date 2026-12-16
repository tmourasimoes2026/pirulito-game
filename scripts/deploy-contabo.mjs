import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Client } from 'ssh2';

const rootDir = process.cwd();
const cfgPath = path.join(rootDir, 'cx-contabo.json');
const envPath = path.join(rootDir, '.env');
const composePath = path.join(rootDir, 'docker-compose.yml');
const publishDir = path.join(rootDir, 'external', 'pirulito');

function loadConfig() {
  if (!fs.existsSync(cfgPath)) {
    throw new Error('Arquivo cx-contabo.json nao encontrado na raiz do projeto.');
  }
  if (!fs.existsSync(envPath)) {
    throw new Error('Arquivo .env nao encontrado na raiz do projeto.');
  }
  if (!fs.existsSync(publishDir)) {
    throw new Error('Pasta external/pirulito nao encontrada. Execute npm.cmd run publish antes.');
  }
  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const remoteRaw = String(
    raw?.['ambiente-prod']?.['pasta-jogo-server'] || raw['pasta-jogo-server'] || '~/pirulito-game'
  );
  const remoteDir = remoteRaw.includes(':') ? remoteRaw.split(':').slice(1).join(':') : remoteRaw;
  const resolvedRemoteDir = remoteDir.startsWith('~/')
    ? `/root/${remoteDir.slice(2)}`
    : remoteDir;

  return {
    host: raw.ip,
    port: Number(raw.porta) || 22,
    username: raw.usuario || 'root',
    password: raw.senha,
    appPort: Number(raw?.['ambiente-prod']?.['porta-jogo-server']) || 8080,
    remoteDir: resolvedRemoteDir,
  };
}

function connectSsh(cfg) {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn
      .on('ready', () => resolve(conn))
      .on('keyboard-interactive', (_name, _instructions, _lang, prompts, finish) => {
        finish(prompts.map(() => cfg.password));
      })
      .on('error', reject)
      .connect({
        host: cfg.host,
        port: cfg.port,
        username: cfg.username,
        password: cfg.password,
        tryKeyboard: true,
        readyTimeout: 15000,
      });
  });
}

function getSftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => (err ? reject(err) : resolve(sftp)));
  });
}

function uploadFile(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(localPath, remotePath, (err) => (err ? reject(err) : resolve()));
  });
}

function execRemote(conn, command) {
  return new Promise((resolve, reject) => {
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);
      let stdout = '';
      let stderr = '';
      stream.on('data', (chunk) => {
        const text = chunk.toString('utf8');
        stdout += text;
        process.stdout.write(text);
      });
      stream.stderr.on('data', (chunk) => {
        const text = chunk.toString('utf8');
        stderr += text;
        process.stderr.write(text);
      });
      stream.on('close', (code) => {
        if (code === 0) resolve({ stdout, stderr });
        else reject(new Error(`Comando remoto saiu com codigo ${code}`));
      });
    });
  });
}

async function main() {
  const cfg = loadConfig();
  const tmpArchive = path.join(os.tmpdir(), `pirulito-release-${Date.now()}.tar.gz`);

  try {
    process.stdout.write('[1/6] Empacotando external/pirulito/ em arquivo compacto...\n');
    execFileSync('tar.exe', ['-czf', tmpArchive, '-C', publishDir, '.'], { stdio: 'inherit' });
    const mb = (fs.statSync(tmpArchive).size / (1024 * 1024)).toFixed(2);
    process.stdout.write(`Pacote pronto: ${mb} MB\n`);

    process.stdout.write(`[2/6] Conectando via SSH em ${cfg.host}:${cfg.port}...\n`);
    const conn = await connectSsh(cfg);

    try {
      const sftp = await getSftp(conn);

      process.stdout.write('[3/6] Gerando copia de seguranca da Producao atual (jogo + banco PostgreSQL)...\n');
      const preBackupCmd = [
        'set -e',
        `mkdir -p "${cfg.remoteDir}/external/pirulito" "${cfg.remoteDir}/external/base" "${cfg.remoteDir}/backups-pre-deploy"`,
        `cd "${cfg.remoteDir}"`,
        'STAMP=$(date +%Y%m%d-%H%M%S)',
        'BKP_DIR="backups-pre-deploy/PRE-DEPLOY-$STAMP"',
        'mkdir -p "$BKP_DIR"',
        'if [ -d "external/pirulito" ] && [ "$(ls -A external/pirulito 2>/dev/null)" ]; then',
        '  ITEMS="external/pirulito"',
        '  [ -f "docker-compose.yml" ] && ITEMS="$ITEMS docker-compose.yml"',
        '  [ -f ".env" ] && ITEMS="$ITEMS .env"',
        '  tar -czf "$BKP_DIR/jogo-prod.tar.gz" $ITEMS',
        '  echo "Backup dos arquivos de producao salvo em $BKP_DIR/jogo-prod.tar.gz"',
        'else',
        '  echo "Primeira instalacao detectada (external/pirulito vazio); pulando tar de arquivos."',
        'fi',
        'if [ -f ".env" ] && docker ps --format "{{.Names}}" | grep -qx "pirulito-postgres"; then',
        '  set -a && . ./.env && set +a',
        '  docker exec pirulito-postgres pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" | gzip > "$BKP_DIR/banco-prod.sql.gz"',
        '  echo "Backup do PostgreSQL de producao salvo em $BKP_DIR/banco-prod.sql.gz"',
        'fi',
        'ls -1dt backups-pre-deploy/PRE-DEPLOY-* 2>/dev/null | tail -n +4 | xargs -r rm -rf',
        'echo "Backups pre-deploy retidos (ultimos 3):"',
        'ls -1dt backups-pre-deploy/PRE-DEPLOY-* 2>/dev/null || true',
      ].join('\n');
      await execRemote(conn, preBackupCmd);

      process.stdout.write(`[4/6] Enviando docker-compose.yml, .env e pacote do jogo para ${cfg.remoteDir}...\n`);
      await uploadFile(sftp, composePath, `${cfg.remoteDir}/docker-compose.yml`);
      await uploadFile(sftp, envPath, `${cfg.remoteDir}/.env`);
      await uploadFile(sftp, tmpArchive, `${cfg.remoteDir}/pirulito-release.tar.gz`);

      process.stdout.write('[5/6] Extraindo arquivos, aplicando senha do .env no Postgres e recriando containers...\n');
      const deployCmd = [
        'set -e',
        `cd "${cfg.remoteDir}"`,
        'chmod 600 .env',
        'rm -rf external/pirulito/*',
        'tar -xzf pirulito-release.tar.gz -C external/pirulito',
        'rm -f pirulito-release.tar.gz',
        'set -a && . ./.env && set +a',
        'if docker ps --format "{{.Names}}" | grep -qx "pirulito-postgres"; then',
        '  docker exec -i pirulito-postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "ALTER USER \\"$POSTGRES_USER\\" WITH PASSWORD \'$POSTGRES_PASSWORD\';" >/dev/null',
        '  echo "Senha do PostgreSQL na nuvem sincronizada com .env."',
        'fi',
        'docker compose up -d --force-recreate',
        'sleep 3',
        'docker ps --filter "name=pirulito-postgres" --filter "name=game-carpe" --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
      ].join('\n');

      await execRemote(conn, deployCmd);

      process.stdout.write('[6/6] Validando /api/health e /api/ranking na nuvem...\n');
      const healthRes = await fetch(`http://${cfg.host}:8080/api/health`);
      const healthJson = await healthRes.json();
      const rankRes = await fetch(`http://${cfg.host}:8080/api/ranking?limit=5`);
      const rankJson = await rankRes.json();
      process.stdout.write(`Health nuvem: ${JSON.stringify(healthJson)}\n`);
      process.stdout.write(`Top ranking carregado: ${(rankJson.ranking || []).length} registros\n`);
    } finally {
      conn.end();
    }
  } finally {
    if (fs.existsSync(tmpArchive)) {
      fs.rmSync(tmpArchive, { force: true });
    }
  }
}

main().catch((err) => {
  process.stderr.write(`Erro no deploy: ${err.message}\n`);
  process.exit(1);
});
