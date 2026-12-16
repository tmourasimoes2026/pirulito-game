import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const macDir = path.join(rootDir, 'plataformas', 'mac');
const sourceAppDir = path.join(macDir, 'Pirulito.app');
const sourceIcns = path.join(sourceAppDir, 'Contents', 'Resources', 'pirulito.icns');
const sourcePlist = path.join(sourceAppDir, 'Contents', 'Info.plist');
const sourceExec = path.join(sourceAppDir, 'Contents', 'MacOS', 'Pirulito');

const setupDir = path.join(macDir, 'setup');
const installerAppDir = path.join(setupDir, 'Pirulito-Instalador.app');
const contentsDir = path.join(installerAppDir, 'Contents');
const macosDir = path.join(contentsDir, 'MacOS');
const resourcesDir = path.join(contentsDir, 'Resources');
const embeddedAppDir = path.join(resourcesDir, 'Pirulito.app');
const zipOut = path.join(setupDir, 'Pirulito-Instalador-Mac.zip');

const INSTALLER_PLIST = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>pt_BR</string>
  <key>CFBundleExecutable</key>
  <string>Pirulito-Instalador</string>
  <key>CFBundleIconFile</key>
  <string>pirulito.icns</string>
  <key>CFBundleIdentifier</key>
  <string>br.com.carpediem.pirulito.installer</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>Pirulito Instalador</string>
  <key>CFBundleDisplayName</string>
  <string>Pirulito - Instalador (Nillnex)</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>LSUIElement</key>
  <true/>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
`;

const INSTALLER_SH = `#!/bin/bash
set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
RES_DIR="$(cd "$SCRIPT_DIR/../Resources" && pwd)"
EMBEDDED_APP="$RES_DIR/Pirulito.app"
ICON_PATH="$RES_DIR/pirulito.icns"

SYS_TARGET="/Applications/Pirulito.app"
USER_TARGET="$HOME/Applications/Pirulito.app"

find_installed_app() {
  if [ -d "$SYS_TARGET" ]; then
    echo "$SYS_TARGET"
  elif [ -d "$USER_TARGET" ]; then
    echo "$USER_TARGET"
  else
    echo ""
  fi
}

choose_install_target() {
  if [ -w "/Applications" ]; then
    echo "$SYS_TARGET"
  else
    mkdir -p "$HOME/Applications"
    echo "$USER_TARGET"
  fi
}

do_install() {
  local TARGET
  TARGET="$(choose_install_target)"
  rm -rf "$TARGET"
  cp -R "$EMBEDDED_APP" "$TARGET"
  chmod +x "$TARGET/Contents/MacOS/Pirulito"
  xattr -dr com.apple.quarantine "$TARGET" >/dev/null 2>&1 || true

  local NEXT
  NEXT=$(osascript -e "button returned of (display dialog \\"Pirulito — Condominio Carpe Diem foi instalado com sucesso!\\n\\nLocal: $TARGET\\nDesenvolvido por: Nillnex\\" with title \\"Instalacao Concluida — Nillnex\\" buttons {\\"Fechar\\", \\"Abrir Jogo Agora\\"} default button \\"Abrir Jogo Agora\\" with icon POSIX file \\"$ICON_PATH\\")" 2>/dev/null || echo "Fechar")
  if [ "$NEXT" = "Abrir Jogo Agora" ]; then
    open "$TARGET"
  fi
}

do_uninstall() {
  local INSTALLED="$1"
  local CONFIRM
  CONFIRM=$(osascript -e "button returned of (display dialog \\"Deseja realmente remover o jogo Pirulito — Condominio Carpe Diem?\\n\\nSera removido de: $INSTALLED\\" with title \\"Confirmar Remocao — Nillnex\\" buttons {\\"Cancelar\\", \\"Remover Jogo\\"} default button \\"Cancelar\\" with icon POSIX file \\"$ICON_PATH\\")" 2>/dev/null || echo "Cancelar")
  if [ "$CONFIRM" != "Remover Jogo" ]; then
    exit 0
  fi

  rm -rf "$INSTALLED"
  rm -rf "$HOME/Library/Application Support/PirulitoGame"

  osascript -e "display dialog \\"O jogo Pirulito — Condominio Carpe Diem foi removido com sucesso do seu Mac.\\" with title \\"Remocao Concluida — Nillnex\\" buttons {\\"OK\\"} default button \\"OK\\" with icon POSIX file \\"$ICON_PATH\\"" >/dev/null 2>&1 || true
}

INSTALLED_PATH="$(find_installed_app)"

if [ -n "$INSTALLED_PATH" ]; then
  ACTION=$(osascript -e "button returned of (display dialog \\"Pirulito — Condominio Carpe Diem\\nDesenvolvido por Nillnex\\n\\nO jogo ja esta instalado em:\\n$INSTALLED_PATH\\n\\nO que voce deseja fazer?\\" with title \\"Pirulito — Setup (Nillnex)\\" buttons {\\"Remover Jogo\\", \\"Reinstalar\\", \\"Abrir Jogo\\"} default button \\"Abrir Jogo\\" with icon POSIX file \\"$ICON_PATH\\")" 2>/dev/null || echo "")

  case "$ACTION" in
    "Abrir Jogo")
      open "$INSTALLED_PATH"
      ;;
    "Reinstalar")
      do_install
      ;;
    "Remover Jogo")
      do_uninstall "$INSTALLED_PATH"
      ;;
    *)
      exit 0
      ;;
  esac
  exit 0
fi

WELCOME=$(osascript -e "button returned of (display dialog \\"PIRULITO — CONDOMINIO CARPE DIEM\\nDesenvolvido por Nillnex\\n\\nO QUE E O JOGO?\\nUma aventura arcade 2D divertida e cheia de humor no Condominio Carpe Diem! Colete lixeiras, enfrente capivaras, ladroes e chefoes, converse com os moradores e desbloqueie itens especiais.\\n\\n• Instalacao na pasta Aplicativos (Mac Intel e Apple Silicon)\\n• Sempre atualizado automaticamente pela internet\\n• Para remover no futuro, basta abrir este mesmo instalador\\" with title \\"Instalador Oficial — Pirulito (Nillnex)\\" buttons {\\"Cancelar\\", \\"Instalar Agora\\"} default button \\"Instalar Agora\\" with icon POSIX file \\"$ICON_PATH\\")" 2>/dev/null || echo "Cancelar")

if [ "$WELCOME" = "Instalar Agora" ]; then
  do_install
fi
exit 0
`;

// Tabela CRC32 padrao IEEE 802.3
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function writeUnixZip(zipPath, entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const isDir = entry.name.endsWith('/');
    const rawData = isDir ? Buffer.alloc(0) : entry.data;
    const compData = isDir ? Buffer.alloc(0) : zlib.deflateRawSync(rawData, { level: 9 });
    const method = isDir ? 0 : 8;
    const crc = isDir ? 0 : crc32(rawData);

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0x0800, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0x5421, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compData.length, 18);
    lfh.writeUInt32LE(rawData.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);
    localParts.push(lfh, nameBuf, compData);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE((3 << 8) | 20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0x5421, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compData.length, 20);
    cdh.writeUInt32LE(rawData.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    const unixMode = isDir ? 0o040755 : entry.executable ? 0o100755 : 0o100644;
    const dosAttr = isDir ? 0x10 : 0x00;
    cdh.writeUInt32LE(((unixMode << 16) | dosAttr) >>> 0, 38);
    cdh.writeUInt32LE(offset, 42);

    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + compData.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.writeFileSync(zipPath, Buffer.concat([...localParts, centralBuf, eocd]));
}

function main() {
  if (!fs.existsSync(sourceExec) || !fs.existsSync(sourceIcns) || !fs.existsSync(sourcePlist)) {
    process.stdout.write('[1/3] Gerando plataformas\\mac\\Pirulito.app...\n');
    execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-mac.mjs')], {
      stdio: 'inherit',
    });
  } else {
    process.stdout.write('[1/3] Usando plataformas\\mac\\Pirulito.app ja gerado...\n');
  }

  process.stdout.write('[2/3] Montando plataformas\\mac\\setup\\Pirulito-Instalador.app...\n');
  fs.rmSync(installerAppDir, { recursive: true, force: true });
  fs.mkdirSync(macosDir, { recursive: true });
  fs.mkdirSync(path.join(embeddedAppDir, 'Contents', 'MacOS'), { recursive: true });
  fs.mkdirSync(path.join(embeddedAppDir, 'Contents', 'Resources'), { recursive: true });

  const instPlistBuf = Buffer.from(INSTALLER_PLIST.replace(/\r\n/g, '\n'), 'utf8');
  const instExecBuf = Buffer.from(INSTALLER_SH.replace(/\r\n/g, '\n'), 'utf8');
  const icnsBuf = fs.readFileSync(sourceIcns);
  const appPlistBuf = fs.readFileSync(sourcePlist);
  const appExecBuf = fs.readFileSync(sourceExec);

  fs.writeFileSync(path.join(contentsDir, 'Info.plist'), instPlistBuf);
  fs.writeFileSync(path.join(macosDir, 'Pirulito-Instalador'), instExecBuf, { mode: 0o755 });
  fs.writeFileSync(path.join(resourcesDir, 'pirulito.icns'), icnsBuf);

  fs.writeFileSync(path.join(embeddedAppDir, 'Contents', 'Info.plist'), appPlistBuf);
  fs.writeFileSync(path.join(embeddedAppDir, 'Contents', 'MacOS', 'Pirulito'), appExecBuf, { mode: 0o755 });
  fs.writeFileSync(path.join(embeddedAppDir, 'Contents', 'Resources', 'pirulito.icns'), icnsBuf);

  process.stdout.write('[3/3] Gerando plataformas\\mac\\setup\\Pirulito-Instalador-Mac.zip...\n');
  writeUnixZip(zipOut, [
    { name: 'Pirulito-Instalador.app/' },
    { name: 'Pirulito-Instalador.app/Contents/' },
    { name: 'Pirulito-Instalador.app/Contents/MacOS/' },
    { name: 'Pirulito-Instalador.app/Contents/Resources/' },
    { name: 'Pirulito-Instalador.app/Contents/Info.plist', data: instPlistBuf, executable: false },
    { name: 'Pirulito-Instalador.app/Contents/MacOS/Pirulito-Instalador', data: instExecBuf, executable: true },
    { name: 'Pirulito-Instalador.app/Contents/Resources/pirulito.icns', data: icnsBuf, executable: false },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/' },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/Contents/' },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/Contents/MacOS/' },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/Contents/Resources/' },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/Contents/Info.plist', data: appPlistBuf, executable: false },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/Contents/MacOS/Pirulito', data: appExecBuf, executable: true },
    { name: 'Pirulito-Instalador.app/Contents/Resources/Pirulito.app/Contents/Resources/pirulito.icns', data: icnsBuf, executable: false },
  ]);

  const zipKb = (fs.statSync(zipOut).size / 1024).toFixed(1);
  process.stdout.write(
    `\nInstalador macOS gerado com sucesso:\n` +
      `  Bundle: ${installerAppDir}\n` +
      `  Pacote: ${zipOut} (${zipKb} KB)\n`
  );
}

main();
