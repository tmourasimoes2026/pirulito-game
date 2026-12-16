import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'ssh2';

const rootDir = process.cwd();
const cfgPath = path.join(rootDir, 'cx-contabo.json');
const envPath = path.join(rootDir, '.env');

function parseEnvFile(filePath) {
  const map = new Map();
  if (!fs.existsSync(filePath)) return map;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx > 0) {
      map.set(line.slice(0, idx).trim(), line.slice(idx + 1).trim());
    }
  }
  return map;
}

function resolveRemoteDir(rawDir, fallback) {
  const value = String(rawDir || fallback);
  const cleaned = value.includes(':') ? value.split(':').slice(1).join(':') : value;
  return cleaned.startsWith('~/') ? `/root/${cleaned.slice(2)}` : cleaned;
}

function loadConfig() {
  if (!fs.existsSync(cfgPath)) throw new Error('Arquivo cx-contabo.json nao encontrado.');
  if (!fs.existsSync(envPath)) throw new Error('Arquivo .env nao encontrado.');

  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const envMap = parseEnvFile(envPath);
  const duckToken = (process.env.DUCKDNS_TOKEN || envMap.get('DUCKDNS_TOKEN') || '').trim();
  if (!duckToken) {
    throw new Error('Defina DUCKDNS_TOKEN=... no arquivo .env antes de executar npm run ssl:hmg.');
  }

  const hmgCfg = raw?.['ambiente-hmg'] || {};
  const domain = (process.env.HMG_DOMAIN || envMap.get('HMG_DOMAIN') || 'pirulito-hmg.duckdns.org').trim();
  const httpsPort = Number(hmgCfg['porta-https-hmg']) || 8444;
  const remoteDir = resolveRemoteDir(hmgCfg['pasta-jogo-server-hmg'], '~/pirulito-game-hmg');

  return {
    host: raw.ip,
    port: Number(raw.porta) || 22,
    username: raw.usuario || 'root',
    password: raw.senha,
    domain,
    httpsPort,
    remoteDir,
    duckToken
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
        readyTimeout: 15000
      });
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
  process.stdout.write(`[1/3] Conectando via SSH em ${cfg.host}:${cfg.port} para emitir SSL oficial (${cfg.domain})...\n`);
  const conn = await connectSsh(cfg);

  try {
    const certsDir = `${cfg.remoteDir}/external/certs`;
    const acmeDir = `${cfg.remoteDir}/external/acme`;
    const safeToken = cfg.duckToken.replace(/'/g, "'\\''");

    const remoteScript = [
      'set -e',
      `mkdir -p "${certsDir}" "${acmeDir}"`,
      `docker run --rm -e DuckDNS_Token='${safeToken}' -v "${acmeDir}:/acme.sh" -v "${certsDir}:/certs" neilpang/acme.sh --register-account -m "admin@${cfg.domain}" --server letsencrypt || true`,
      `docker run --rm -e DuckDNS_Token='${safeToken}' -v "${acmeDir}:/acme.sh" -v "${certsDir}:/certs" neilpang/acme.sh --issue --dns dns_duckdns -d "${cfg.domain}" --server letsencrypt --keylength 2048 --dnssleep 25 --force`,
      `docker run --rm -v "${acmeDir}:/acme.sh" -v "${certsDir}:/certs" neilpang/acme.sh --install-cert -d "${cfg.domain}" --key-file /certs/server.key --fullchain-file /certs/server.crt`,
      `chmod 644 "${certsDir}/server.crt" && chmod 600 "${certsDir}/server.key"`,
      'docker restart game-carpe-hmg',
      'sleep 3'
    ].join('\n');

    process.stdout.write('[2/3] Emitindo certificado Let\'s Encrypt via DNS-01 (DuckDNS) e reiniciando game-carpe-hmg...\n');
    await execRemote(conn, remoteScript);
  } finally {
    conn.end();
  }

  process.stdout.write(`[3/3] Validando certificado SSL OFICIAL em https://${cfg.domain}:${cfg.httpsPort}/api/health...\n`);
  const res = await fetch(`https://${cfg.domain}:${cfg.httpsPort}/api/health`);
  const json = await res.json();
  process.stdout.write(`SSL OFICIAL VALIDADO! Resposta: ${JSON.stringify(json)}\n`);
}

main().catch((err) => {
  process.stderr.write(`Erro no SSL HMG: ${err.message}\n`);
  process.exit(1);
});
