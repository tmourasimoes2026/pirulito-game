import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const serverSrcDir = path.join(rootDir, 'src', 'server');
const targetDir = path.join(rootDir, 'external', 'pirulito');
const targetServerDir = path.join(targetDir, 'server');
const dbDir = path.join(rootDir, 'external', 'base');

if (!fs.existsSync(distDir)) {
  throw new Error('Pasta dist/ não encontrada. Execute o build antes de publicar.');
}

fs.mkdirSync(dbDir, { recursive: true });
fs.mkdirSync(targetDir, { recursive: true });

// Remove arquivos antigos preservando a pasta videos/ e os arquivos tarefas.json e sugestoes.json
const PRESERVED_ENTRIES = new Set(['videos', 'tarefas.json', 'sugestoes.json']);
for (const entry of fs.readdirSync(targetDir)) {
  if (PRESERVED_ENTRIES.has(entry)) continue;
  fs.rmSync(path.join(targetDir, entry), { recursive: true, force: true });
}

fs.cpSync(distDir, targetDir, { recursive: true });
fs.cpSync(serverSrcDir, targetServerDir, { recursive: true });

process.stdout.write(`Publicado com sucesso em ${targetDir} (incluindo server/)\n`);
