import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const winDir = path.join(rootDir, 'plataformas', 'windows');
const srcCs = path.join(winDir, 'src', 'PirulitoLauncher.cs');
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
const iconOut = path.join(winDir, 'pirulito.ico');
const exeOut = path.join(winDir, 'Pirulito.exe');

function findCscExe() {
  const candidates = [
    'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
    'C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Compilador C# (.NET Framework csc.exe) nao encontrado no Windows.');
}

function generateMultiResIco(pngPath, icoPath) {
  if (!fs.existsSync(pngPath)) {
    throw new Error(`Icone base nao encontrado em ${pngPath}`);
  }

  const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${pngPath.replace(/'/g, "''")}')
$sizes = @(16, 32, 48, 64, 128, 256)
$pngBlobs = New-Object System.Collections.ArrayList

try {
  foreach ($s in $sizes) {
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
      [void]$pngBlobs.Add(@{ Size = $s; Bytes = $ms.ToArray() })
      $ms.Dispose()
    } finally {
      $bmp.Dispose()
    }
  }
} finally {
  $src.Dispose()
}

$fs = [System.IO.File]::Open('${icoPath.replace(/'/g, "''")}', [System.IO.FileMode]::Create)
$bw = New-Object System.IO.BinaryWriter($fs)
try {
  # ICONDIR (6 bytes)
  $bw.Write([UInt16]0)
  $bw.Write([UInt16]1)
  $bw.Write([UInt16]$pngBlobs.Count)

  $offset = 6 + (16 * $pngBlobs.Count)
  foreach ($item in $pngBlobs) {
    $dim = if ($item.Size -ge 256) { [Byte]0 } else { [Byte]$item.Size }
    $bw.Write($dim)
    $bw.Write($dim)
    $bw.Write([Byte]0)
    $bw.Write([Byte]0)
    $bw.Write([UInt16]1)
    $bw.Write([UInt16]32)
    $bw.Write([UInt32]$item.Bytes.Length)
    $bw.Write([UInt32]$offset)
    $offset += $item.Bytes.Length
  }

  foreach ($item in $pngBlobs) {
    $bw.Write($item.Bytes)
  }
} finally {
  $bw.Dispose()
  $fs.Dispose()
}
`;

  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    stdio: 'inherit',
  });
}

function main() {
  if (process.platform !== 'win32') {
    throw new Error('Este script de build gera o executavel nativo no Windows.');
  }

  fs.mkdirSync(winDir, { recursive: true });

  process.stdout.write('[1/2] Gerando icone multi-resolucao (pirulito.ico)...\n');
  generateMultiResIco(iconSrcPng, iconOut);

  process.stdout.write('[2/2] Compilando plataformas\\windows\\Pirulito.exe...\n');
  const csc = findCscExe();
  execFileSync(
    csc,
    [
      '/nologo',
      '/target:winexe',
      '/optimize+',
      `/win32icon:${iconOut}`,
      `/out:${exeOut}`,
      '/reference:System.dll',
      '/reference:System.Windows.Forms.dll',
      srcCs,
    ],
    { stdio: 'inherit' }
  );

  const kb = (fs.statSync(exeOut).size / 1024).toFixed(1);
  process.stdout.write(`\nExecutavel Windows gerado com sucesso: ${exeOut} (${kb} KB)\n`);
}

main();
