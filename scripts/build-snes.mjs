import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SNES_DIR = path.join(ROOT, 'plataformas', 'snes');
const SRC_DIR = path.join(SNES_DIR, 'src');
const ASSETS_DIR = path.join(SNES_DIR, 'assets');
const BUILD_DIR = path.join(SNES_DIR, 'build');
const ROM_OUT = path.join(SNES_DIR, 'pirulito.sfc');

function findPvsneslibHome() {
  const candidates = [
    process.env.PVSNESLIB_HOME,
    path.join(process.env.LOCALAPPDATA || '', 'pvsneslib', 'pvsneslib'),
    'C:\\pvsneslib\\pvsneslib',
    'C:\\pvsneslib',
  ].filter(Boolean);

  for (const dir of candidates) {
    const tcc = path.join(dir, 'devkitsnes', 'bin', '816-tcc.exe');
    if (fs.existsSync(tcc)) return dir;
  }
  throw new Error(
    'PVSnesLib nao encontrado. Instale o PVSnesLib 4.8.0 e defina PVSNESLIB_HOME.'
  );
}

function run(exe, args, cwd) {
  execFileSync(exe, args, {
    cwd,
    stdio: 'inherit',
  });
}

function main() {
  const pvHome = findPvsneslibHome();
  const binDir = path.join(pvHome, 'devkitsnes', 'bin');
  const toolsDir = path.join(pvHome, 'devkitsnes', 'tools');
  const libDir = path.join(pvHome, 'pvsneslib', 'lib', 'LoROM_SlowROM');
  const incPv = path.join(pvHome, 'pvsneslib', 'include');
  const incDev = path.join(pvHome, 'devkitsnes', 'include');

  const CC = path.join(binDir, '816-tcc.exe');
  const AS = path.join(binDir, 'wla-65816.exe');
  const LD = path.join(binDir, 'wlalink.exe');
  const OPT = path.join(toolsDir, '816-opt.exe');
  const CTF = path.join(toolsDir, 'constify.exe');
  const GFX = path.join(toolsDir, 'gfx4snes.exe');
  const SNTOOLS = path.join(toolsDir, 'snestools.exe');

  fs.mkdirSync(BUILD_DIR, { recursive: true });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  console.log('[1/6] Gerando pixel art 4bpp (cenario + sprites)...');
  run(process.execPath, [path.join(SNES_DIR, 'tools', 'gen-assets.mjs')], SNES_DIR);

  console.log('[2/6] Convertendo BMPs para formato SNES (gfx4snes)...');
  run(
    GFX,
    ['-s', '8', '-o', '16', '-u', '16', '-e', '1', '-p', '-m', '-t', 'bmp', '-i', 'bg_condo.bmp'],
    ASSETS_DIR
  );
  run(
    GFX,
    ['-s', '16', '-o', '16', '-u', '16', '-p', '-t', 'bmp', '-i', 'sprites.bmp'],
    ASSETS_DIR
  );

  // Copia arquivos necessarios para BUILD_DIR para montagem limpa com wla-65816
  for (const f of [
    'bg_condo.pic',
    'bg_condo.pal',
    'bg_condo.map',
    'sprites.pic',
    'sprites.pal',
  ]) {
    fs.copyFileSync(path.join(ASSETS_DIR, f), path.join(BUILD_DIR, f));
  }
  fs.copyFileSync(path.join(SRC_DIR, 'hdr.asm'), path.join(BUILD_DIR, 'hdr.asm'));
  fs.copyFileSync(path.join(SRC_DIR, 'data.asm'), path.join(BUILD_DIR, 'data.asm'));
  fs.copyFileSync(path.join(SRC_DIR, 'main.c'), path.join(BUILD_DIR, 'main.c'));

  console.log('[3/6] Compilando C -> 65816 (816-tcc + 816-opt + constify)...');
  run(CC, [`-I${incPv}`, `-I${incDev}`, `-I${BUILD_DIR}`, '-Wall', '-c', 'main.c', '-o', 'main.ps'], BUILD_DIR);
  run(OPT, ['-i', 'main.ps', '-o', 'main.asp'], BUILD_DIR);
  run(CTF, ['main.c', 'main.asp', 'main.asm'], BUILD_DIR);

  console.log('[4/6] Montando objetos 65816 (wla-65816)...');
  run(AS, ['-d', '-s', '-x', '-o', 'main.obj', 'main.asm'], BUILD_DIR);
  run(AS, ['-d', '-s', '-x', '-o', 'data.obj', 'data.asm'], BUILD_DIR);

  console.log('[5/6] Linkando ROM SNES (wlalink)...');
  const libObjs = fs
    .readdirSync(libDir)
    .filter((f) => f.endsWith('.obj'))
    .map((f) => path.join(libDir, f));

  const linkLines = [
    '[objects]',
    path.join(BUILD_DIR, 'main.obj'),
    path.join(BUILD_DIR, 'data.obj'),
    ...libObjs,
  ];
  const linkFile = path.join(BUILD_DIR, 'linkfile');
  fs.writeFileSync(linkFile, linkLines.join('\r\n') + '\r\n', 'utf8');

  run(LD, ['-d', '-s', '-A', '-c', '-L', libDir, linkFile, ROM_OUT], BUILD_DIR);

  console.log('[6/6] Validando cabecalho SNES (snestools)...');
  if (fs.existsSync(SNTOOLS)) {
    run(SNTOOLS, ['-hf', ROM_OUT], SNES_DIR);
  }

  const stat = fs.statSync(ROM_OUT);
  console.log(`\nROM SNES gerada com sucesso: ${ROM_OUT} (${(stat.size / 1024).toFixed(0)} KB)`);
}

main();
