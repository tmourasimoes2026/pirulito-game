# Pirulito - Condomínio Carpe Diem

Jogo multiplataforma **Pirulito - Condomínio Carpe Diem** com frontend em **Vite**, backend **Node.js / Express**, banco de dados **PostgreSQL 16** em **Docker**, além de empacotamento para **Android (Capacitor)**, **Windows**, **macOS** e **Super Nintendo (SNES)**.

---

## URLs do Game

| Ambiente | URL | Descrição |
| :--- | :--- | :--- |
| **Produção (Nuvem)** | http://169.58.178.228:8080/ | Servidor oficial em nuvem (Contabo) usado pelos launchers Windows, macOS e Android Híbrido |
| **Homologação (HMG / Contabo)** | http://169.58.178.228:8081/ | Ambiente isolado de homologação no Contabo (`game-carpe-hmg` + `pirulito-postgres-hmg` porta `5900`) |
| **Local (Docker)** | http://localhost:8080/ | Aplicação publicada servida pelo container `game-carpe` |
| **Desenvolvimento (Vite)** | http://localhost:5173/ | Dev server com hot-reload (proxy `/api` → `http://localhost:8080`) |
| **Healthcheck (Local)** | http://localhost:8080/api/health | Verifica status da API e conexão com o PostgreSQL |
| **Healthcheck (HMG)** | http://169.58.178.228:8081/api/health | Verifica status da API e banco em homologação |
| **Healthcheck (Nuvem)** | http://169.58.178.228:8080/api/health | Verifica status da API e banco em produção |
| **Ranking (Local)** | http://localhost:8080/api/ranking | Lista das melhores pontuações salvas no banco local |
| **Ranking (Nuvem)** | http://169.58.178.228:8080/api/ranking | Lista das melhores pontuações em produção |

---

## Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Testa conectividade com o PostgreSQL (`{ status: "ok", database: "connected" }`) |
| `GET` | `/api/ranking?limit=20` | Retorna o ranking com a maior pontuação por jogador (limite entre 1 e 100) |
| `POST` | `/api/ranking` | Registra ou atualiza o recorde de um jogador |
| `GET` | `/api/save/:playerName` | Busca o progresso salvo do jogador |
| `POST` | `/api/save` | Salva/atualiza estado da partida (fase, vidas, pontuação, posição, casas coletadas, dificuldade; bloqueado no modo `story`) |
| `DELETE` | `/api/save/:playerName` | Remove o progresso salvo do jogador |

---

## Pré-requisitos e SDKs

| Plataforma / Uso | Requisito | Variável de Ambiente / Caminho Padrão |
| :--- | :--- | :--- |
| **Web / Backend / Docker** | Node.js `22+`, npm, Docker Desktop / Docker Compose | `PATH` |
| **PowerShell (Windows)** | Política de execução liberada para scripts locais (`npm`/`npx`) | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| **Android / Android Híbrido** | JDK `21` (OpenJDK) + Android SDK (`cmdline-tools`, `platform-tools`, `platforms;android-36`, `build-tools;36.0.0`) | `JAVA_HOME`, `ANDROID_HOME`, `ANDROID_SDK_ROOT` (`%LOCALAPPDATA%\Android\Sdk`) |
| **Windows (`.exe`)** | Compilador C# do .NET Framework 4.x (`csc.exe` nativo do Windows) | `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe` |
| **Windows (Instalador)** | Inno Setup 6 (`ISCC.exe`) | `%LOCALAPPDATA%\InnoSetup6\ISCC.exe` ou `C:\Program Files (x86)\Inno Setup 6\ISCC.exe` |
| **SNES (`.sfc`)** | PVSnesLib `4.8.0` | `PVSNESLIB_HOME` (`%LOCALAPPDATA%\pvsneslib\pvsneslib`) |
| **Deploy Nuvem** | Arquivo `cx-contabo.json` (credenciais SSH, não versionar) + `.env` | Raiz do projeto |

---

## Configuração de Ambiente (`.env`)

Crie ou ajuste o arquivo `.env` na raiz do projeto com base em `.env.example`:

```env
APP_PORT=8080
POSTGRES_PORT=5899
POSTGRES_DB=pirulito_game
POSTGRES_USER=pirulito
POSTGRES_PASSWORD=TROQUE_POR_UMA_SENHA_FORTE_AQUI
```

> **Segurança:** Nunca faça commit do `.env` nem do `cx-contabo.json` em repositórios públicos.

---

## Docker e Banco de Dados

O arquivo `docker-compose.yml` sobe dois serviços:

| Container | Imagem | Porta Host → Container | Volume / Persistência |
| :--- | :--- | :--- | :--- |
| `pirulito-postgres` | `postgres:16-alpine` | `127.0.0.1:5899 -> 5432` | `./external/base:/var/lib/postgresql/data` |
| `game-carpe` | Build local (`node:22-alpine`) | `0.0.0.0:8080 -> 8080` | `./external:/external` |

### Tabelas criadas automaticamente (`src/server/db.js`)
- **`ranking`**: armazena a maior pontuação única por jogador (`player_name`, `score`, `capybara_coins`, `thief_coins`, `trash_collected`, `phase_reached`, `created_at`).
- **`game_saves`**: armazena o save ativo por jogador (`player_name`, `stage_number`, `score`, `lives`, `capybara_coins`, `thief_coins`, `trash_collected`, `day_time`, `player_x`, `collected_houses`, `difficulty`, `stage_enemy_score`, `updated_at`).

---

## Como Rodar Localmente

### 1. Instalar dependências e publicar build para o Docker
```powershell
npm install
npm run publish
```

### 2. Subir os containers Docker
```powershell
docker compose up -d --build
```

Acesse o jogo em: http://localhost:8080/

### 3. Modo Desenvolvimento (Frontend com Hot-Reload)
Com o Docker rodando (para atender `/api`), inicie o Vite:
```powershell
npm run dev:client
```

Acesse em: http://localhost:5173/

---

## Scripts Disponíveis (`package.json`)

| Comando | Descrição | Saída Principal |
| :--- | :--- | :--- |
| `npm run dev:client` | Inicia o servidor de desenvolvimento Vite (porta `5173`) | http://localhost:5173 |
| `npm run build` | Gera build de produção do frontend em `dist/` | `dist/` |
| `npm run publish` | Executa `vite build` e publica cliente + servidor em `external/pirulito/` | `external/pirulito/` |
| `npm run start` | Executa o servidor Express diretamente via Node | Porta `8080` |
| `npm run android:apk` | Gera APK offline com Capacitor + Gradle | `plataformas/android/Pirulito-CarpeDiem.apk` |
| `npm run android:hibrido` | Gera APK híbrido (online + fallback offline) | `plataformas/androd-hibrido/Pirulito-Hibrido.apk` |
| `npm run windows:exe` | Compila launcher nativo Windows em C# | `plataformas/windows/Pirulito.exe` |
| `npm run windows:setup` | Gera instalador Windows com Inno Setup 6 | `plataformas/windows/setup/Pirulito-Instalador.exe` |
| `npm run mac:app` | Gera pacote `.app` e `.zip` para macOS | `plataformas/mac/Pirulito-Mac.zip` |
| `npm run mac:setup` | Gera pacote instalador para macOS | `plataformas/mac/` |
| `npm run snes:rom` | Compila a ROM de Super Nintendo com PVSnesLib 4.8.0 | `plataformas/snes/pirulito.sfc` |
| `npm run deploy:nuvem` | Empacota `external/pirulito/`, envia via SSH/SFTP e atualiza containers de produção na Contabo | http://169.58.178.228:8080/ |
| `npm run deploy:hmg` | Publica no ambiente isolado de Homologação (HMG) na Contabo (porta `8081` / Postgres `5900`) | http://169.58.178.228:8081/ |
| `npm run backup:nuvem` | Compacta todos os arquivos locais em partes de até `100 MB` (`C:\Github\pirulito-game\backup\`) e sobe via SFTP para `/root/pirulito-game-backup` | Contabo Backup |
| `npm run version:bump` | Atualiza versão do projeto e metadados em `versoes.json` | `versoes.json` |

---

## Configuração do VS Code

- Abra o projeto pelo arquivo de workspace: `pirulito-game.code-workspace`.
- Extensões recomendadas:
  - **Docker / Containers** (`docker.docker`, `ms-azuretools.vscode-docker`)
  - **PostgreSQL** (`ms-ossdata.vscode-pgsql` ou `cweijan.vscode-postgresql-client2`) — conexão local em `127.0.0.1`, porta `5899`, banco `pirulito_game`, usuário `pirulito`
  - **ESLint** (`dbaeumer.vscode-eslint`) e **Prettier** (`esbenp.prettier-vscode`)
  - **Gradle for Java** (`vscjava.vscode-gradle`)
  - **PowerShell** (`ms-vscode.powershell`)

---

## Estrutura de Pastas

```text
pirulito-game/
├── dist/                 # Build gerado pelo Vite
├── external/
│   ├── base/             # Dados persistidos do PostgreSQL (Docker volume)
│   └── pirulito/         # Arquivos publicados servidos pelo container game-carpe
├── material/             # Materiais e assets auxiliares
├── plataformas/
│   ├── android/          # Projeto Android (Capacitor)
│   ├── androd-hibrido/   # Projeto Android Híbrido
│   ├── mac/              # Launcher e instalador macOS
│   ├── snes/             # Código C/ASM e ROM Super Nintendo
│   └── windows/          # Launcher C# (.exe) e instalador Inno Setup
├── scripts/              # Scripts de build, publicação, versionamento e deploy
├── src/
│   ├── client/           # Código-fonte do jogo (HTML/CSS/JS)
│   └── server/           # API Express e integração PostgreSQL (index.js, db.js)
├── docker-compose.yml    # Orquestração PostgreSQL + game-carpe
├── Dockerfile            # Imagem Node 22 Alpine do servidor
├── capacitor.config.json # Configuração Capacitor Android
└── pirulito-game.code-workspace
```
