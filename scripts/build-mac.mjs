import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const macDir = path.join(rootDir, 'plataformas', 'mac');
const appDir = path.join(macDir, 'Pirulito.app');
const contentsDir = path.join(appDir, 'Contents');
const macosDir = path.join(contentsDir, 'MacOS');
const resourcesDir = path.join(contentsDir, 'Resources');
const icnsOut = path.join(resourcesDir, 'pirulito.icns');
const zipOut = path.join(macDir, 'Pirulito-Mac.zip');

const iconSrcPng = path.join(
  rootDir,
  'plataformas',
  'android',
  'app',
  'src',
  'main',
  'res',
  'mipmap-xxxhdpi',
  'ic_launcher.png'
);

const INFO_PLIST = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>pt_BR</string>
  <key>CFBundleExecutable</key>
  <string>Pirulito</string>
  <key>CFBundleIconFile</key>
  <string>pirulito.icns</string>
  <key>CFBundleIdentifier</key>
  <string>br.com.carpediem.pirulito</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>Pirulito</string>
  <key>CFBundleDisplayName</key>
  <string>Pirulito - Condominio Carpe Diem</string>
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

const LAUNCHER_SH = `#!/bin/bash
set -u

GAME_URL="http://169.58.178.228:8080/"
PROFILE_DIR="$HOME/Library/Application Support/PirulitoGame/Profile"

check_server() {
  curl -fsSL --max-time 3 -o /dev/null "$GAME_URL"
}

while ! check_server; do
  CHOICE=$(osascript -e 'button returned of (display dialog "Nao foi possivel conectar ao servidor do jogo Pirulito.\\n\\nVerifique sua conexao com a internet e tente novamente.\\n\\nServidor: http://169.58.178.228:8080/" with title "Pirulito - Condominio Carpe Diem" buttons {"Sair", "Tentar novamente"} default button "Tentar novamente" with icon caution)' 2>/dev/null || echo "Sair")
  if [ "$CHOICE" != "Tentar novamente" ]; then
    exit 0
  fi
done

mkdir -p "$PROFILE_DIR"

BROWSERS=(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
)

for BROWSER in "\${BROWSERS[@]}"; do
  if [ -x "$BROWSER" ]; then
    "$BROWSER" \\
      --app="$GAME_URL" \\
      --user-data-dir="$PROFILE_DIR" \\
      --window-size=1280,760 \\
      --start-maximized \\
      --autoplay-policy=no-user-gesture-required \\
      --disable-features=TranslateUI >/dev/null 2>&1 &
    exit 0
  fi
done

open "$GAME_URL"
exit 0
`;

function generateIcns(pngPath, icnsPath) {
  if (!fs.existsSync(pngPath)) {
    throw new Error(`Icone base nao encontrado em ${pngPath}`);
  }

  const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${pngPath.replace(/'/g, "''")}')
$specs = @(
  @{ Type = 'ic07'; Size = 128 },
  @{ Type = 'ic08'; Size = 256 },
  @{ Type = 'ic09'; Size = 512 }
)
$chunks = New-Object System.Collections.ArrayList

try {
  foreach ($sp in $specs) {
    $s = $sp.Size
    $bmp = New-Object System.Drawing.Bitmap($s, $s)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      try {
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.DrawImage($src, 0, 0, $s, $s)
      } finally {
        $g.Dispose()
      }
      $ms = New-Object System.IO.MemoryStream
      $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
      [void]$chunks.Add(@{ Type = $sp.Type; Bytes = $ms.ToArray() })
      $ms.Dispose()
    } finally {
      $bmp.Dispose()
    }
  }
} finally {
  $src.Dispose()
}

$totalLen = 8
foreach ($c in $chunks) { $totalLen += 8 + $c.Bytes.Length }

function Write-BE32([System.IO.Stream]$st, [uint32]$v) {
  $b = [BitConverter]::GetBytes($v)
  [Array]::Reverse($b)
  $st.Write($b, 0, 4)
}

$fs = [System.IO.File]::Open('${icnsPath.replace(/'/g, "''")}', [System.IO.FileMode]::Create)
try {
  $magic = [System.Text.Encoding]::ASCII.GetBytes('icns')
  $fs.Write($magic, 0, 4)
  Write-BE32 $fs ([uint32]$totalLen)
  foreach ($c in $chunks) {
    $t = [System.Text.Encoding]::ASCII.GetBytes($c.Type)
    $fs.Write($t, 0, 4)
    Write-BE32 $fs ([uint32](8 + $c.Bytes.Length))
    $fs.Write($c.Bytes, 0, $c.Bytes.Length)
  }
} finally {
  $fs.Dispose()
}
`;

  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    stdio: 'inherit',
  });
}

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

/**
 * Gera um ZIP padrao com permissoes Unix (chmod 0755 para executaveis e pastas, 0644 para arquivos)
 * para que Pirulito.app abra imediatamente no macOS apos descompactar.
 */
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

    // Local File Header (30 bytes + name)
    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4); // version needed
    lfh.writeUInt16LE(0x0800, 6); // UTF-8
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10); // mod time
    lfh.writeUInt16LE(0x5421, 12); // mod date
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compData.length, 18);
    lfh.writeUInt32LE(rawData.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localParts.push(lfh, nameBuf, compData);

    // Central Directory Header (46 bytes + name)
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE((3 << 8) | 20, 4); // version made by: Unix (3) + ZIP 2.0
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
  fs.rmSync(appDir, { recursive: true, force: true });
  fs.mkdirSync(macosDir, { recursive: true });
  fs.mkdirSync(resourcesDir, { recursive: true });

  process.stdout.write('[1/3] Gerando icone nativo macOS (pirulito.icns)...\n');
  generateIcns(iconSrcPng, icnsOut);

  process.stdout.write('[2/3] Montando bundle plataformas\\mac\\Pirulito.app...\n');
  const plistPath = path.join(contentsDir, 'Info.plist');
  const execPath = path.join(macosDir, 'Pirulito');
  const plistBuf = Buffer.from(INFO_PLIST.replace(/\r\n/g, '\n'), 'utf8');
  const execBuf = Buffer.from(LAUNCHER_SH.replace(/\r\n/g, '\n'), 'utf8');
  const icnsBuf = fs.readFileSync(icnsOut);

  fs.writeFileSync(plistPath, plistBuf);
  fs.writeFileSync(execPath, execBuf, { mode: 0o755 });

  process.stdout.write('[3/3] Gerando plataformas\\mac\\Pirulito-Mac.zip (com permissao Unix +x)...\n');
  writeUnixZip(zipOut, [
    { name: 'Pirulito.app/' },
    { name: 'Pirulito.app/Contents/' },
    { name: 'Pirulito.app/Contents/MacOS/' },
    { name: 'Pirulito.app/Contents/Resources/' },
    { name: 'Pirulito.app/Contents/Info.plist', data: plistBuf, executable: false },
    { name: 'Pirulito.app/Contents/MacOS/Pirulito', data: execBuf, executable: true },
    { name: 'Pirulito.app/Contents/Resources/pirulito.icns', data: icnsBuf, executable: false },
  ]);

  const zipKb = (fs.statSync(zipOut).size / 1024).toFixed(1);
  const icnsKb = (icnsBuf.length / 1024).toFixed(1);
  process.stdout.write(
    `\nAplicativo macOS gerado com sucesso:\n` +
      `  Bundle: ${appDir} (icone .icns: ${icnsKb} KB)\n` +
      `  Pacote: ${zipOut} (${zipKb} KB)\n`
  );
}

main();
