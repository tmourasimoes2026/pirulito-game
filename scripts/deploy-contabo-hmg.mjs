import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Client } from 'ssh2';

const rootDir = process.cwd();
const cfgPath = path.join(rootDir, 'cx-contabo.json');
const envPath = path.join(rootDir, '.env');
const composeHmgPath = path.join(rootDir, 'docker-compose.hmg.yml');
const caddyHmgPath = path.join(rootDir, 'Caddyfile.hmg');
const dockerfilePath = path.join(rootDir, 'Dockerfile');
const packageJsonPath = path.join(rootDir, 'package.json');
const publishDir = path.join(rootDir, 'external', 'pirulito');

function resolveRemoteDir(rawDir, fallback) {
  const value = String(rawDir || fallback);
  const cleaned = value.includes(':') ? value.split(':').slice(1).join(':') : value;
  return cleaned.startsWith('~/') ? `/root/${cleaned.slice(2)}` : cleaned;
}

function loadConfig() {
  if (!fs.existsSync(cfgPath)) {
    throw new Error('Arquivo cx-contabo.json nao encontrado na raiz do projeto.');
  }
  if (!fs.existsSync(envPath)) {
    throw new Error('Arquivo .env nao encontrado na raiz do projeto.');
  }
  if (!fs.existsSync(composeHmgPath)) {
    throw new Error('Arquivo docker-compose.hmg.yml nao encontrado na raiz do projeto.');
  }
  if (!fs.existsSync(publishDir)) {
    throw new Error('Pasta external/pirulito nao encontrada. Execute npm run publish antes.');
  }

  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const hmgCfg = raw?.['ambiente-hmg'] || {};
  const remoteDir = resolveRemoteDir(hmgCfg['pasta-jogo-server-hmg'], '~/pirulito-game-hmg');
  const appPort = Number(hmgCfg['porta-jogo-server-hmg']) || 8081;
  const appHttpsPort = Number(hmgCfg['porta-https-hmg']) || 8444;

  return {
    host: raw.ip,
    port: Number(raw.porta) || 22,
    username: raw.usuario || 'root',
    password: raw.senha,
    appPort,
    appHttpsPort,
    postgresPort: Number(hmgCfg['porta-postgres-hmg']) || 5900,
    postgresDb: String(hmgCfg['db-hmg'] || 'pirulito_game_hmg'),
    remoteDir,
  };
}

function buildHmgEnvContent(cfg) {
  const baseLines = fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

  const kv = new Map();
  for (const line of baseLines) {
    const idx = line.indexOf('=');
    if (idx > 0) {
      kv.set(line.slice(0, idx).trim(), line.slice(idx + 1).trim());
    }
  }

  kv.set('APP_PORT_HMG', String(cfg.appPort));
  kv.set('APP_HTTPS_PORT_HMG', String(cfg.appHttpsPort));
  kv.set('POSTGRES_PORT_HMG', String(cfg.postgresPort));
  kv.set('POSTGRES_DB_HMG', cfg.postgresDb);

  return Array.from(kv.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('\n') + '\n';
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
  const tmpArchive = path.join(os.tmpdir(), `pirulito-hmg-release-${Date.now()}.tar.gz`);
  const tmpEnv = path.join(os.tmpdir(), `pirulito-hmg-${Date.now()}.env`);

  try {
    process.stdout.write('[1/5] Empacotando external/pirulito/ para Homologacao (HMG)...\n');
    execFileSync('tar.exe', ['-czf', tmpArchive, '-C', publishDir, '.'], { stdio: 'inherit' });
    fs.writeFileSync(tmpEnv, buildHmgEnvContent(cfg), 'utf8');
    const mb = (fs.statSync(tmpArchive).size / (1024 * 1024)).toFixed(2);
    process.stdout.write(`Pacote HMG pronto: ${mb} MB\n`);

    process.stdout.write(`[2/5] Conectando via SSH em ${cfg.host}:${cfg.port}...\n`);
    const conn = await connectSsh(cfg);

    try {
      const sftp = await getSftp(conn);

      process.stdout.write(`[3/5] Enviando arquivos Docker HMG, Caddyfile e pacote para ${cfg.remoteDir}...\n`);
      await execRemote(conn, `mkdir -p "${cfg.remoteDir}/external/pirulito" "${cfg.remoteDir}/external/base" "${cfg.remoteDir}/external/certs" "${cfg.remoteDir}/external/caddy_data" "${cfg.remoteDir}/external/caddy_config"`);
      await uploadFile(sftp, composeHmgPath, `${cfg.remoteDir}/docker-compose.yml`);
      if (fs.existsSync(caddyHmgPath)) {
        await uploadFile(sftp, caddyHmgPath, `${cfg.remoteDir}/Caddyfile`);
      }
      await uploadFile(sftp, dockerfilePath, `${cfg.remoteDir}/Dockerfile`);
      await uploadFile(sftp, packageJsonPath, `${cfg.remoteDir}/package.json`);
      await uploadFile(sftp, tmpEnv, `${cfg.remoteDir}/.env`);
      await uploadFile(sftp, tmpArchive, `${cfg.remoteDir}/pirulito-hmg-release.tar.gz`);

      process.stdout.write('[4/5] Gerando certificado HTTPS HMG (se necessario), extraindo pacote e subindo containers HMG...\n');
      const sslipHost = `${cfg.host.replace(/\./g, '-')}.sslip.io`;
      const deployCmd = [
        'set -e',
        `cd "${cfg.remoteDir}"`,
        'chmod 600 .env',
        'if [ ! -f external/certs/server.key ] || [ ! -f external/certs/server.crt ]; then',
        `  openssl req -x509 -newkey rsa:2048 -nodes -keyout external/certs/server.key -out external/certs/server.crt -days 3650 -subj "/CN=${sslipHost}" -addext "subjectAltName=IP:${cfg.host},DNS:${sslipHost}"`,
        '  echo "Certificado HTTPS HMG gerado em external/certs/."',
        'fi',
        'if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then',
        '  ufw allow 80/tcp >/dev/null || true',
        '  ufw allow 443/tcp >/dev/null || true',
        `  ufw allow ${cfg.appHttpsPort}/tcp >/dev/null || true`,
        'fi',
        'rm -rf external/pirulito/*',
        'tar -xzf pirulito-hmg-release.tar.gz -C external/pirulito',
        'rm -f pirulito-hmg-release.tar.gz',
        'set -a && . ./.env && set +a',
        'if docker ps --format "{{.Names}}" | grep -qx "pirulito-postgres-hmg"; then',
        '  docker exec -i pirulito-postgres-hmg psql -U "$POSTGRES_USER" -d "$POSTGRES_DB_HMG" -c "ALTER USER \\"$POSTGRES_USER\\" WITH PASSWORD \'$POSTGRES_PASSWORD\';" >/dev/null || true',
        'fi',
        'docker compose up -d --build --force-recreate',
        'sleep 3',
        'docker ps --filter "name=pirulito-postgres" --filter "name=game-carpe" --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
      ].join('\n');

      await execRemote(conn, deployCmd);

      process.stdout.write(`[5/5] Validando http://${cfg.host}:${cfg.appPort}/api/health e https://${cfg.host}:${cfg.appHttpsPort}/api/health...\n`);
      const healthRes = await fetch(`http://${cfg.host}:${cfg.appPort}/api/health`);
      const healthJson = await healthRes.json();
      process.stdout.write(`Health HMG HTTP (${cfg.appPort}): ${JSON.stringify(healthJson)}\n`);
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
      const httpsRes = await fetch(`https://${cfg.host}:${cfg.appHttpsPort}/api/health`);
      const httpsJson = await httpsRes.json();
      process.stdout.write(`Health HMG HTTPS (${cfg.appHttpsPort}): ${JSON.stringify(httpsJson)}\n`);
    } finally {
      conn.end();
    }
  } finally {
    if (fs.existsSync(tmpArchive)) fs.rmSync(tmpArchive, { force: true });
    if (fs.existsSync(tmpEnv)) fs.rmSync(tmpEnv, { force: true });
  }
}

main().catch((err) => {
  process.stderr.write(`Erro no deploy HMG: ${err.message}\n`);
  process.exit(1);
});
