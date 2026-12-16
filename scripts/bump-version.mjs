import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const versoesPath = path.join(rootDir, 'versoes.json');
const clientVersionPath = path.join(rootDir, 'src', 'client', 'game', 'version.js');

function formatLocalDateTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

const descricao = process.argv.slice(2).join(' ').trim() || 'Atualização do jogo.';

const data = fs.existsSync(versoesPath)
  ? JSON.parse(fs.readFileSync(versoesPath, 'utf8'))
  : { versaoAtual: 'V.1.10000', major: 1, build: 9999, atualizadoEm: '', historico: [] };

const major = Number(data.major) || 1;
const nextBuild = Math.max(10000, (Number(data.build) || 9999) + 1);
const nextVersion = `V.${major}.${nextBuild}`;
const now = formatLocalDateTime();

data.versaoAtual = nextVersion;
data.major = major;
data.build = nextBuild;
data.atualizadoEm = now;
if (!Array.isArray(data.historico)) data.historico = [];
data.historico.unshift({
  versao: nextVersion,
  build: nextBuild,
  dataHora: now,
  descricao,
});

fs.writeFileSync(versoesPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
fs.writeFileSync(
  clientVersionPath,
  `export const GAME_VERSION = '${nextVersion}';\nexport const GAME_BUILD = ${nextBuild};\n`,
  'utf8'
);

process.stdout.write(`Versão incrementada para ${nextVersion} (${now}) — ${descricao}\n`);
