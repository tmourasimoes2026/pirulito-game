import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'plataformas', '3d', 'dist');
const targetDir = path.join(rootDir, 'external', 'pirulito-3d');

if (!fs.existsSync(distDir)) {
  throw new Error('Pasta plataformas/3d/dist não encontrada. Execute npm run build:3d antes de publicar.');
}

fs.mkdirSync(targetDir, { recursive: true });

for (const entry of fs.readdirSync(targetDir)) {
  fs.rmSync(path.join(targetDir, entry), { recursive: true, force: true });
}

fs.cpSync(distDir, targetDir, { recursive: true });

process.stdout.write(`Publicado 3D com sucesso em ${targetDir}\n`);
