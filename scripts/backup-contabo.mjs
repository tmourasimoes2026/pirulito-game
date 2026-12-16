import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Client } from 'ssh2';

const rootDir = process.cwd();
const cfgPath = path.join(rootDir, 'cx-contabo.json');
const CHUNK_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB por parte
const MAX_BACKUPS_TO_KEEP = 2;

function resolveRemoteDir(rawDir, fallback) {
  const value = String(rawDir || fallback);
  const cleaned = value.includes(':') ? value.split(':').slice(1).join(':') : value;
  return cleaned.startsWith('~/') ? `/root/${cleaned.slice(2)}` : cleaned;
}

function loadBackupConfig() {
  if (!fs.existsSync(cfgPath)) {
    throw new Error('Arquivo cx-contabo.json nao encontrado na raiz do projeto.');
  }
  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const bkpCfg = raw?.['pasta-backup'] || {};
  const remoteBaseDir = resolveRemoteDir(
    bkpCfg['pasta-jogo-server-backup'],
    '~/pirulito-game-backup'
  );
  const localBackupDir = path.resolve(
    bkpCfg['pasta-local-backup-compactar'] || path.join(rootDir, 'backup')
  );

  return {
    host: raw.ip,
    port: Number(raw.porta) || 22,
    username: raw.usuario || 'root',
    password: raw.senha,
    remoteBaseDir,
    localBackupDir,
  };
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function extractStampFromName(name, fallbackDate = new Date()) {
  const match = String(name).match(/(\d{8}-\d{6})/);
  return match ? match[1] : formatTimestamp(fallbackDate);
}

function renameFilesInsideBackupDir(dirPath, backupId) {
  for (const fileName of fs.readdirSync(dirPath)) {
    const fullPath = path.join(dirPath, fileName);
    if (!fs.statSync(fullPath).isFile()) continue;
    let targetName = fileName;
    const partMatch = fileName.match(/\.tar\.gz(\.part\d+)?$/i);
    if (partMatch) {
      targetName = `${backupId}.tar.gz${partMatch[1] || ''}`;
    } else if (/manifest\.txt$/i.test(fileName)) {
      targetName = `${backupId}-MANIFEST.txt`;
    }
    if (targetName !== fileName) {
      const targetPath = path.join(dirPath, targetName);
      if (!fs.existsSync(targetPath)) {
        fs.renameSync(fullPath, targetPath);
      }
    }
  }
}

function normalizeLocalBackups(localBackupDir) {
  fs.mkdirSync(localBackupDir, { recursive: true });
  const entries = fs.readdirSync(localBackupDir, { withFileTypes: true });

  // 1. Organiza arquivos soltos na raiz da pasta de backup em pastas BACKUP-DATA-HORA
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const srcPath = path.join(localBackupDir, entry.name);
    const stat = fs.statSync(srcPath);
    const stamp = extractStampFromName(entry.name, stat.mtime);
    const backupId = `BACKUP-${stamp}`;
    const destDir = path.join(localBackupDir, backupId);
    fs.mkdirSync(destDir, { recursive: true });
    fs.renameSync(srcPath, path.join(destDir, entry.name));
    renameFilesInsideBackupDir(destDir, backupId);
  }

  // 2. Renomeia pastas antigas (ex.: pirulito-game-backup-YYYYMMDD-HHMMSS) para BACKUP-YYYYMMDD-HHMMSS
  for (const entry of fs.readdirSync(localBackupDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const oldPath = path.join(localBackupDir, entry.name);
    const stat = fs.statSync(oldPath);
    const stamp = extractStampFromName(entry.name, stat.mtime);
    const backupId = `BACKUP-${stamp}`;
    const targetPath = path.join(localBackupDir, backupId);
    let finalDir = oldPath;
    if (entry.name !== backupId) {
      if (!fs.existsSync(targetPath)) {
        fs.renameSync(oldPath, targetPath);
        finalDir = targetPath;
      } else {
        for (const f of fs.readdirSync(oldPath)) {
          const fromF = path.join(oldPath, f);
          const toF = path.join(targetPath, f);
          if (!fs.existsSync(toF)) fs.renameSync(fromF, toF);
        }
        fs.rmSync(oldPath, { recursive: true, force: true });
        finalDir = targetPath;
      }
    }
    renameFilesInsideBackupDir(finalDir, backupId);
  }
}

function pruneLocalBackups(localBackupDir, keepCount = MAX_BACKUPS_TO_KEEP) {
  const dirs = fs
    .readdirSync(localBackupDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^BACKUP-\d{8}-\d{6}$/.test(d.name))
    .map((d) => d.name)
    .sort((a, b) => b.localeCompare(a));

  const removed = [];
  for (const oldName of dirs.slice(keepCount)) {
    fs.rmSync(path.join(localBackupDir, oldName), { recursive: true, force: true });
    removed.push(oldName);
  }
  return { kept: dirs.slice(0, keepCount), removed };
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.allocUnsafe(4 * 1024 * 1024);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function splitFileIntoChunks(sourceFile, outDir, baseName) {
  const totalSize = fs.statSync(sourceFile).size;
  const parts = [];
  const fd = fs.openSync(sourceFile, 'r');
  const ioBuf = Buffer.allocUnsafe(4 * 1024 * 1024);

  try {
    let offset = 0;
    let partIndex = 1;
    while (offset < totalSize) {
      const partName = `${baseName}.part${String(partIndex).padStart(3, '0')}`;
      const partPath = path.join(outDir, partName);
      const partTarget = Math.min(CHUNK_SIZE_BYTES, totalSize - offset);
      const outFd = fs.openSync(partPath, 'w');
      const hash = crypto.createHash('sha256');
      let written = 0;

      try {
        while (written < partTarget) {
          const toRead = Math.min(ioBuf.length, partTarget - written);
          const n = fs.readSync(fd, ioBuf, 0, toRead, offset + written);
          if (n <= 0) break;
          fs.writeSync(outFd, ioBuf, 0, n);
          hash.update(ioBuf.subarray(0, n));
          written += n;
        }
      } finally {
        fs.closeSync(outFd);
      }

      parts.push({
        name: partName,
        path: partPath,
        size: written,
        sha256: hash.digest('hex'),
      });
      offset += written;
      partIndex += 1;
    }
  } finally {
    fs.closeSync(fd);
  }

  return { totalSize, parts };
}

function connectSsh(cfg) {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn
      .on('ready', () => resolve(conn))
      .on('error', reject)
      .connect({
        host: cfg.host,
        port: cfg.port,
        username: cfg.username,
        password: cfg.password,
        readyTimeout: 30000,
      });
  });
}

function getSftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftp) => {
      if (err) return reject(err);
      resolve(sftp);
    });
  });
}

function uploadFile(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(localPath, remotePath, { concurrency: 4, chunkSize: 32768 }, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

function execRemote(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let stdout = '';
      stream.on('data', (chunk) => {
        const txt = chunk.toString('utf8');
        stdout += txt;
        process.stdout.write(txt);
      });
      stream.stderr.on('data', (chunk) => process.stderr.write(chunk.toString('utf8')));
      stream.on('close', (code) => {
        if (code === 0) resolve(stdout);
        else reject(new Error(`Comando remoto saiu com codigo ${code}`));
      });
    });
  });
}

async function main() {
  const cfg = loadBackupConfig();

  process.stdout.write('[0/5] Organizando backups locais existentes no padrao BACKUP-YYYYMMDD-HHMMSS...\n');
  normalizeLocalBackups(cfg.localBackupDir);

  const stamp = formatTimestamp();
  const backupId = `BACKUP-${stamp}`;
  const runDir = path.join(cfg.localBackupDir, backupId);
  const fullArchiveName = `${backupId}.tar.gz`;
  const fullArchivePath = path.join(runDir, fullArchiveName);

  fs.mkdirSync(runDir, { recursive: true });

  process.stdout.write(`[1/5] Compactando arquivos locais em ${fullArchivePath}...\n`);
  const tarArgs = [
    '--exclude=backup',
    '--exclude=node_modules',
    '--exclude=plataformas/android/.gradle',
    '--exclude=plataformas/androd-hibrido/.gradle',
    '--exclude=plataformas/android/app/build',
    '--exclude=plataformas/androd-hibrido/app/build',
    '-czf',
    fullArchivePath,
    '-C',
    rootDir,
    '.',
  ];
  execFileSync('tar.exe', tarArgs, { stdio: 'inherit' });

  const fullSha256 = sha256File(fullArchivePath);
  const fullMb = (fs.statSync(fullArchivePath).size / (1024 * 1024)).toFixed(2);
  process.stdout.write(`Arquivo compactado: ${fullArchiveName} (${fullMb} MB | SHA-256: ${fullSha256})\n`);

  process.stdout.write('[2/5] Dividindo em partes de ate 100 MB cada...\n');
  const { totalSize, parts } = splitFileIntoChunks(fullArchivePath, runDir, fullArchiveName);
  fs.rmSync(fullArchivePath, { force: true });

  const manifestName = `${backupId}-MANIFEST.txt`;
  const manifestLines = [
    `Backup ID: ${backupId}`,
    `Criado em: ${new Date().toISOString()}`,
    `Arquivo original: ${fullArchiveName}`,
    `Tamanho total (bytes): ${totalSize} (${(totalSize / (1024 * 1024)).toFixed(2)} MB)`,
    `SHA-256 original: ${fullSha256}`,
    `Total de partes (<= 100 MB): ${parts.length}`,
    '',
    'Remontagem no Linux/macOS:',
    `  cat ${fullArchiveName}.part* > ${fullArchiveName}`,
    `  tar -xzf ${fullArchiveName}`,
    '',
    'Remontagem no Windows (CMD):',
    `  copy /b ${fullArchiveName}.part* ${fullArchiveName}`,
    `  tar.exe -xzf ${fullArchiveName}`,
    '',
    'Partes:',
    ...parts.map(
      (p) => `  ${p.name} | ${(p.size / (1024 * 1024)).toFixed(2)} MB | sha256=${p.sha256}`
    ),
  ];
  const manifestPath = path.join(runDir, manifestName);
  fs.writeFileSync(manifestPath, manifestLines.join('\n') + '\n', 'utf8');

  process.stdout.write(`\nArquivos compactados localmente em ${runDir}:\n`);
  for (const p of parts) {
    process.stdout.write(`  [LOCAL] ${p.name} (${(p.size / (1024 * 1024)).toFixed(2)} MB)\n`);
  }
  process.stdout.write(`  [LOCAL] ${manifestName}\n\n`);

  const localPrune = pruneLocalBackups(cfg.localBackupDir, MAX_BACKUPS_TO_KEEP);
  process.stdout.write(
    `Retencao local (ultimos ${MAX_BACKUPS_TO_KEEP}): mantidos=[${localPrune.kept.join(', ')}]` +
      (localPrune.removed.length ? ` | removidos=[${localPrune.removed.join(', ')}]` : '') +
      '\n'
  );

  process.stdout.write(`[3/5] Conectando ao Contabo (${cfg.host}:${cfg.port}) para enviar backup...\n`);
  const conn = await connectSsh(cfg);
  try {
    const sftp = await getSftp(conn);
    const remoteRunDir = `${cfg.remoteBaseDir}/${backupId}`;

    // Organiza backups remotos antigos para o padrão BACKUP-YYYYMMDD-HHMMSS
    const normalizeRemoteScript = `
      mkdir -p "${cfg.remoteBaseDir}"
      cd "${cfg.remoteBaseDir}"
      for f in *; do
        [ -f "$f" ] || continue
        st=$(echo "$f" | grep -oE '[0-9]{8}-[0-9]{6}' | head -n1)
        [ -z "$st" ] && st=$(date -r "$f" +%Y%m%d-%H%M%S)
        bid="BACKUP-$st"
        mkdir -p "$bid"
        mv "$f" "$bid/"
      done
      for d in *; do
        [ -d "$d" ] || continue
        st=$(echo "$d" | grep -oE '[0-9]{8}-[0-9]{6}' | head -n1)
        [ -z "$st" ] && continue
        bid="BACKUP-$st"
        if [ "$d" != "$bid" ]; then
          if [ ! -e "$bid" ]; then
            mv "$d" "$bid"
          else
            mv "$d"/* "$bid/" 2>/dev/null || true
            rmdir "$d" 2>/dev/null || true
          fi
        fi
        for rf in "$bid"/*; do
          [ -f "$rf" ] || continue
          bn=$(basename "$rf")
          case "$bn" in
            *.tar.gz.part*)
              suf=$(echo "$bn" | sed -E 's/.*(\\.tar\\.gz\\.part[0-9]+)$/\\1/')
              [ "$bn" != "$bid$suf" ] && mv "$rf" "$bid/$bid$suf"
              ;;
            *.tar.gz)
              [ "$bn" != "$bid.tar.gz" ] && mv "$rf" "$bid/$bid.tar.gz"
              ;;
            *MANIFEST.txt)
              [ "$bn" != "$bid-MANIFEST.txt" ] && mv "$rf" "$bid/$bid-MANIFEST.txt"
              ;;
          esac
        done
      done
      mkdir -p "${remoteRunDir}"
    `;
    await execRemote(conn, normalizeRemoteScript);

    process.stdout.write(`[4/5] Enviando ${parts.length} parte(s) + ${manifestName} para ${remoteRunDir}...\n`);
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      const partMb = (part.size / (1024 * 1024)).toFixed(2);
      process.stdout.write(`  -> [NUVEM ${i + 1}/${parts.length}] ${remoteRunDir}/${part.name} (${partMb} MB)...\n`);
      await uploadFile(sftp, part.path, `${remoteRunDir}/${part.name}`);
    }
    process.stdout.write(`  -> [NUVEM MANIFEST] ${remoteRunDir}/${manifestName}...\n`);
    await uploadFile(sftp, manifestPath, `${remoteRunDir}/${manifestName}`);

    process.stdout.write(`[5/5] Aplicando retencao na nuvem (mantendo apenas os ${MAX_BACKUPS_TO_KEEP} ultimos backups)...\n`);
    const pruneRemoteScript = `
      cd "${cfg.remoteBaseDir}"
      ls -1d BACKUP-* 2>/dev/null | sort -r | tail -n +${MAX_BACKUPS_TO_KEEP + 1} | while read -r old; do
        [ -n "$old" ] && rm -rf "$old" && echo "  [NUVEM REMOVIDO] $old"
      done
      echo "=== BACKUPS MANTIDOS NA NUVEM (${cfg.remoteBaseDir}) ==="
      for d in $(ls -1d BACKUP-* 2>/dev/null | sort -r); do
        echo "Pasta: ${cfg.remoteBaseDir}/$d"
        ls -lh "$d"
      done
    `;
    await execRemote(conn, pruneRemoteScript);

    process.stdout.write(`\nBackup concluido com sucesso! Local: ${runDir} | Nuvem: ${remoteRunDir}\n`);
  } finally {
    conn.end();
  }
}

main().catch((err) => {
  process.stderr.write(`Erro no backup: ${err.message}\n`);
  process.exit(1);
});
