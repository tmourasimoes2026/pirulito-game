import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const winDir = path.join(rootDir, 'plataformas', 'windows');
const setupDir = path.join(winDir, 'setup');
const issPath = path.join(setupDir, 'pirulito.iss');
const launcherExe = path.join(winDir, 'Pirulito.exe');
const iconFile = path.join(winDir, 'pirulito.ico');
const setupExeOut = path.join(setupDir, 'Pirulito-Instalador.exe');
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

function findIsccExe() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'InnoSetup6', 'ISCC.exe'),
    'C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe',
    'C:\\Program Files\\Inno Setup 6\\ISCC.exe',
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  throw new Error('Inno Setup 6 (ISCC.exe) nao encontrado.');
}

function generateWizardBmps(pngPath, outDir) {
  const sideBmp = path.join(outDir, 'wizard-side.bmp');
  const smallBmp = path.join(outDir, 'wizard-small.bmp');

  const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${pngPath.replace(/'/g, "''")}')
try {
  # Imagem lateral 164x314 (estilo moderno Inno Setup)
  $side = New-Object System.Drawing.Bitmap(164, 314)
  try {
    $g = [System.Drawing.Graphics]::FromImage($side)
    try {
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $rect = New-Object System.Drawing.Rectangle(0, 0, 164, 314)
      $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $rect,
        [System.Drawing.Color]::FromArgb(15, 39, 71),
        [System.Drawing.Color]::FromArgb(29, 78, 137),
        [System.Drawing.Drawing2D.LinearGradientMode]::Vertical
      )
      $g.FillRectangle($brush, $rect)
      $brush.Dispose()

      $g.DrawImage($src, 22, 42, 120, 120)

      $sf = New-Object System.Drawing.StringFormat
      $sf.Alignment = [System.Drawing.StringAlignment]::Center
      $fTitle = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
      $fSub = New-Object System.Drawing.Font('Segoe UI', 9, [System.Drawing.FontStyle]::Regular)
      $fBrand = New-Object System.Drawing.Font('Segoe UI', 10, [System.Drawing.FontStyle]::Bold)

      $g.DrawString('PIRULITO', $fTitle, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF(6, 178, 152, 28)), $sf)
      $g.DrawString('Condominio Carpe Diem', $fSub, [System.Drawing.Brushes]::LightSkyBlue, (New-Object System.Drawing.RectangleF(6, 208, 152, 22)), $sf)
      $g.DrawString('by Nillnex', $fBrand, [System.Drawing.Brushes]::Gold, (New-Object System.Drawing.RectangleF(6, 266, 152, 24)), $sf)

      $fTitle.Dispose(); $fSub.Dispose(); $fBrand.Dispose(); $sf.Dispose()
    } finally { $g.Dispose() }
    $side.Save('${sideBmp.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Bmp)
  } finally { $side.Dispose() }

  # Icone superior 55x55
  $small = New-Object System.Drawing.Bitmap(55, 55)
  try {
    $g2 = [System.Drawing.Graphics]::FromImage($small)
    try {
      $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g2.Clear([System.Drawing.Color]::White)
      $g2.DrawImage($src, 2, 2, 51, 51)
    } finally { $g2.Dispose() }
    $small.Save('${smallBmp.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Bmp)
  } finally { $small.Dispose() }
} finally {
  $src.Dispose()
}
`;

  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    stdio: 'inherit',
  });
}

function main() {
  if (process.platform !== 'win32') {
    throw new Error('Este script gera o instalador nativo no Windows.');
  }

  fs.mkdirSync(setupDir, { recursive: true });

  if (!fs.existsSync(iconFile)) {
    process.stdout.write('[1/3] Gerando pirulito.ico...\n');
    execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-windows.mjs')], {
      stdio: 'inherit',
    });
  } else {
    process.stdout.write('[1/3] Usando pirulito.ico ja gerado...\n');
  }

  process.stdout.write('[2/3] Gerando artes visuais do assistente (wizard-side.bmp e wizard-small.bmp)...\n');
  generateWizardBmps(iconSrcPng, setupDir);

  process.stdout.write('[3/3] Compilando plataformas\\windows\\setup\\Pirulito-Instalador.exe (Inno Setup 6)...\n');
  const iscc = findIsccExe();
  execFileSync(iscc, [issPath], { cwd: setupDir, stdio: 'inherit' });

  const kb = (fs.statSync(setupExeOut).size / 1024).toFixed(1);
  process.stdout.write(`\nInstalador oficial Inno Setup gerado com sucesso: ${setupExeOut} (${kb} KB)\n`);
}

main();
