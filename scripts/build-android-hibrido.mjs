import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const androidDir = path.join(rootDir, 'plataformas', 'androd-hibrido');
const assetsPublicDir = path.join(androidDir, 'app', 'src', 'main', 'assets', 'public');
const finalVideoSrc = path.join(rootDir, 'external', 'pirulito', 'videos', 'final-pirulito.mp4');
const finalVideoDist = path.join(distDir, 'videos', 'final-pirulito.mp4');

function resolveWindowsUserEnv(varName) {
  if (process.env[varName]) return process.env[varName];
  if (process.platform !== 'win32') return '';
  try {
    return execSync(
      `powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('${varName}','User')"`,
      { encoding: 'utf8' }
    ).trim();
  } catch {
    return '';
  }
}

const javaHome = resolveWindowsUserEnv('JAVA_HOME');
const androidHome = resolveWindowsUserEnv('ANDROID_HOME');
const buildEnv = {
  ...process.env,
  ...(javaHome ? { JAVA_HOME: javaHome } : {}),
  ...(androidHome ? { ANDROID_HOME: androidHome, ANDROID_SDK_ROOT: androidHome } : {}),
  PATH: [
    javaHome ? path.join(javaHome, 'bin') : '',
    androidHome ? path.join(androidHome, 'platform-tools') : '',
    process.env.PATH || ''
  ]
    .filter(Boolean)
    .join(path.delimiter)
};

function run(cmd, cwd = rootDir) {
  process.stdout.write(`\n> ${cmd}\n`);
  execSync(cmd, { cwd, env: buildEnv, stdio: 'inherit' });
}

// 1. Build de produção Vite
run('npm.cmd run build');

// 2. Copiar vídeo final para dist/videos/ (para fallback 100% offline dentro do APK híbrido)
if (fs.existsSync(finalVideoSrc)) {
  fs.mkdirSync(path.dirname(finalVideoDist), { recursive: true });
  fs.copyFileSync(finalVideoSrc, finalVideoDist);
  process.stdout.write(`Vídeo final copiado para ${finalVideoDist}\n`);
}

// 3. Sincronizar dist/ para plataformas/androd-hibrido/app/src/main/assets/public
fs.rmSync(assetsPublicDir, { recursive: true, force: true });
fs.mkdirSync(assetsPublicDir, { recursive: true });
fs.cpSync(distDir, assetsPublicDir, { recursive: true });
process.stdout.write(`Assets sincronizados em ${assetsPublicDir}\n`);

// 4. Compilar APK Híbrido com Gradle
const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
run(`${gradlew} assembleDebug`, androidDir);

// 5. Copiar APK final para plataformas/androd-hibrido/Pirulito-Hibrido.apk
const builtApk = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const friendlyApk = path.join(androidDir, 'Pirulito-Hibrido.apk');
if (!fs.existsSync(builtApk)) {
  throw new Error(`APK híbrido não encontrado em ${builtApk}`);
}
fs.copyFileSync(builtApk, friendlyApk);
const sizeMb = (fs.statSync(friendlyApk).size / (1024 * 1024)).toFixed(2);
process.stdout.write(`\n✅ APK Híbrido gerado com sucesso: ${friendlyApk} (${sizeMb} MB)\n`);
