import express from 'express';
import http from 'node:http';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  checkDbHealth,
  createDevTask,
  createGameSuggestion,
  deleteDevTask,
  deleteGameSave,
  formatYearMonthLabel,
  getAccumulatedRanking,
  getAvailableRankingMonths,
  getCurrentRankingCycle,
  getCurrentYearMonthBr,
  getGameSave,
  getPlayerMonthlyHistory,
  getPlayerProfile,
  getSelectedDevTasks,
  getTopRanking,
  initDb,
  insertRankingEntry,
  listDevTasks,
  listGameSuggestions,
  setAllDevTasksSelected,
  setDevTaskSelected,
  updateDevTask,
  upsertGameSave,
  upsertPlayerProfile
} from './db.js';
import { startRankingMonthWorker } from './rankingWorker.js';
import { attachMultiplayerServer } from './multiplayer.js';

const app = express();
const port = Number(process.env.PORT) || 8080;
const httpsPort = Number(process.env.HTTPS_PORT) || 0;
const certsDir = process.env.CERTS_DIR || path.resolve(path.dirname(process.env.STATIC_DIR || '/external/pirulito'), 'certs');
const staticDir = process.env.STATIC_DIR || path.resolve('external/pirulito');
const staticDir3d = process.env.STATIC_DIR_3D || path.resolve(path.dirname(staticDir), 'pirulito-3d');
const ALLOWED_TASK_CATEGORIES = new Set(['Nova', 'Inovação', 'Bug']);

function formatDateTimeBr(value) {
  const dt = value ? new Date(value) : new Date();
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(dt);
}

function extractClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(fwd)
    ? fwd[0]
    : typeof fwd === 'string' && fwd.trim()
      ? fwd.split(',')[0].trim()
      : req.ip || req.socket?.remoteAddress || '';
  return String(raw).replace(/^::ffff:/, '').slice(0, 64);
}

async function syncTarefasJsonFile() {
  const selected = await getSelectedDevTasks();
  fs.mkdirSync(staticDir, { recursive: true });
  const payload = {
    atualizadoEm: formatDateTimeBr(new Date()),
    totalSelecionadas: selected.length,
    tarefas: selected.map((row) => ({
      id: row.id,
      dataHora: formatDateTimeBr(row.created_at),
      assunto: row.subject,
      tipo: row.category,
      descricao: row.description,
      ipRemoto: row.remote_ip || ''
    }))
  };
  fs.writeFileSync(path.join(staticDir, 'tarefas.json'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

async function syncSugestoesJsonFile() {
  const rows = await listGameSuggestions();
  fs.mkdirSync(staticDir, { recursive: true });
  const payload = {
    atualizadoEm: formatDateTimeBr(new Date()),
    totalSugestoes: rows.length,
    sugestoes: rows.map((row) => ({
      id: row.id,
      dataHora: formatDateTimeBr(row.created_at),
      usuario: row.player_name,
      assunto: row.subject,
      descricao: row.description,
      ipRemoto: row.remote_ip || ''
    }))
  };
  fs.writeFileSync(path.join(staticDir, 'sugestoes.json'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

app.set('etag', false);
app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});

app.use(express.json({ limit: '32kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await checkDbHealth();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

app.get('/api/ranking', async (req, res) => {
  try {
    const mode = req.query.mode === 'accumulated' ? 'accumulated' : 'month';
    const currentMonth = getCurrentYearMonthBr();
    const rawMonth = typeof req.query.month === 'string' ? req.query.month.trim() : '';
    const selectedMonth = /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : currentMonth;
    const [rows, availableMonths, cycle] = await Promise.all([
      mode === 'accumulated'
        ? getAccumulatedRanking(req.query.limit)
        : getTopRanking(req.query.limit, selectedMonth),
      getAvailableRankingMonths(),
      getCurrentRankingCycle()
    ]);
    res.json({
      ranking: rows,
      mode,
      currentMonth,
      currentMonthLabel: formatYearMonthLabel(currentMonth),
      selectedMonth,
      selectedMonthLabel: formatYearMonthLabel(selectedMonth),
      availableMonths: availableMonths.map((ym) => ({ value: ym, label: formatYearMonthLabel(ym) })),
      cycleNotice: cycle
        ? {
            yearMonth: String(cycle.year_month).trim(),
            previousMonth: cycle.previous_month ? String(cycle.previous_month).trim() : null,
            archivedPlayers: Number(cycle.archived_players) || 0,
            isRollover: Boolean(cycle.is_rollover),
            message: cycle.notice_message || '',
            rolledAt: cycle.rolled_at
          }
        : null
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao consultar ranking', message: err.message });
  }
});

app.get('/api/ranking/player/:playerName/history', async (req, res) => {
  try {
    const rawName = typeof req.params?.playerName === 'string' ? req.params.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);
    if (!playerName) {
      return res.json({ playerName: '', history: [] });
    }
    const rows = await getPlayerMonthlyHistory(playerName);
    return res.json({
      playerName,
      history: rows.map((r) => ({
        yearMonth: String(r.year_month).trim(),
        label: formatYearMonthLabel(String(r.year_month).trim()),
        score: Number(r.score) || 0,
        capybaraCoins: Number(r.capybara_coins) || 0,
        thiefCoins: Number(r.thief_coins) || 0,
        trashCollected: Number(r.trash_collected) || 0,
        phaseReached: Number(r.phase_reached) || 1
      }))
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao consultar histórico mensal do jogador', message: err.message });
  }
});

function sanitizeInt(value, fallback = 0) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 0) return fallback;
  return Math.min(parsed, 10_000_000);
}

app.post('/api/ranking', async (req, res) => {
  try {
    const rawName = typeof req.body?.playerName === 'string' ? req.body.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);

    if (!playerName) {
      return res.status(400).json({ error: 'Nome do jogador é obrigatório.' });
    }

    const phaseReached = Math.min(13, Math.max(1, sanitizeInt(req.body?.phaseReached, 1)));
    const maxPlausibleScore = phaseReached * 18000;
    const score = Math.min(sanitizeInt(req.body?.score, 0), maxPlausibleScore);

    const entry = await insertRankingEntry({
      playerName,
      score,
      capybaraCoins: sanitizeInt(req.body?.capybaraCoins, 0),
      thiefCoins: sanitizeInt(req.body?.thiefCoins, 0),
      trashCollected: sanitizeInt(req.body?.trashCollected, 0),
      phaseReached
    });

    const ranking = await getTopRanking(20);
    return res.status(201).json({ entry, ranking });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao salvar pontuação', message: err.message });
  }
});

app.get('/api/save/:playerName', async (req, res) => {
  try {
    const rawName = typeof req.params?.playerName === 'string' ? req.params.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);
    if (!playerName) {
      return res.json({ save: null });
    }
    const save = await getGameSave(playerName);
    return res.json({ save });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao buscar jogo salvo', message: err.message });
  }
});

app.post('/api/save', async (req, res) => {
  try {
    const rawName = typeof req.body?.playerName === 'string' ? req.body.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);
    if (!playerName) {
      return res.status(400).json({ error: 'Nome do jogador é obrigatório.' });
    }

    const collectedHouses = Array.isArray(req.body?.collectedHouses)
      ? req.body.collectedHouses
          .map((n) => Number.parseInt(n, 10))
          .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 30)
      : [];

    const dayTimeRaw = Number(req.body?.dayTime);
    const playerXRaw = Number(req.body?.playerX);

    const rawDifficulty = typeof req.body?.difficulty === 'string' ? req.body.difficulty.trim() : 'medium';
    if (rawDifficulty.toLowerCase() === 'story') {
      return res.status(400).json({ error: 'Modo História não permite salvar progresso.' });
    }
    const allowedDifficulties = new Set(['easy', 'medium', 'hard', 'superMassa', 'super']);
    const difficulty = allowedDifficulties.has(rawDifficulty) ? rawDifficulty : 'medium';

    const save = await upsertGameSave({
      playerName,
      stageNumber: Math.min(13, Math.max(1, sanitizeInt(req.body?.stageNumber, 1))),
      score: sanitizeInt(req.body?.score, 0),
      lives: Math.min(99, Math.max(1, sanitizeInt(req.body?.lives, 3))),
      capybaraCoins: sanitizeInt(req.body?.capybaraCoins, 0),
      thiefCoins: sanitizeInt(req.body?.thiefCoins, 0),
      trashCollected: sanitizeInt(req.body?.trashCollected, 0),
      dayTime: Number.isFinite(dayTimeRaw) ? Math.max(0, Math.min(1, dayTimeRaw)) : 0.08,
      playerX: Number.isFinite(playerXRaw) ? Math.max(48, Math.min(10000, playerXRaw)) : 140,
      collectedHouses,
      difficulty,
      stageEnemyScore: sanitizeInt(req.body?.stageEnemyScore, 0)
    });

    return res.json({ save });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao salvar estado do jogo', message: err.message });
  }
});

app.delete('/api/save/:playerName', async (req, res) => {
  try {
    const rawName = typeof req.params?.playerName === 'string' ? req.params.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);
    if (playerName) {
      await deleteGameSave(playerName);
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao remover jogo salvo', message: err.message });
  }
});

// ==================== API TAREFAS DEV (external/pirulito/tarefas.json) ====================
app.get('/api/dev-tasks', async (_req, res) => {
  try {
    const tasks = await listDevTasks();
    return res.json({ tasks });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao listar tarefas', message: err.message });
  }
});

app.post('/api/dev-tasks', async (req, res) => {
  try {
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 160) : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 4000) : '';
    if (!subject) return res.status(400).json({ error: 'Assunto é obrigatório.' });
    if (!ALLOWED_TASK_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Tipo inválido. Use: Nova, Inovação ou Bug.' });
    }
    if (!description) return res.status(400).json({ error: 'Descrição é obrigatória.' });

    const task = await createDevTask({ subject, category, description, remoteIp: extractClientIp(req) });
    const tasks = await listDevTasks();
    await syncTarefasJsonFile();
    return res.status(201).json({ task, tasks });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao cadastrar tarefa', message: err.message });
  }
});

app.post('/api/dev-tasks/export', async (_req, res) => {
  try {
    const payload = await syncTarefasJsonFile();
    return res.json({ ok: true, payload });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao exportar tarefas.json', message: err.message });
  }
});

app.put('/api/dev-tasks/:id', async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido.' });
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 160) : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 4000) : '';
    if (!subject) return res.status(400).json({ error: 'Assunto é obrigatório.' });
    if (!ALLOWED_TASK_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Tipo inválido. Use: Nova, Inovação ou Bug.' });
    }
    if (!description) return res.status(400).json({ error: 'Descrição é obrigatória.' });

    const task = await updateDevTask(id, { subject, category, description });
    if (!task) return res.status(404).json({ error: 'Tarefa não encontrada.' });
    const tasks = await listDevTasks();
    await syncTarefasJsonFile();
    return res.json({ task, tasks });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao alterar tarefa', message: err.message });
  }
});

app.patch('/api/dev-tasks/select-all', async (req, res) => {
  try {
    const selected = Boolean(req.body?.selected);
    const tasks = await setAllDevTasksSelected(selected);
    const jsonPayload = await syncTarefasJsonFile();
    return res.json({ tasks, selectedCount: jsonPayload.totalSelecionadas });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao atualizar seleção', message: err.message });
  }
});

app.patch('/api/dev-tasks/:id/select', async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido.' });
    const selected = Boolean(req.body?.selected);
    const task = await setDevTaskSelected(id, selected);
    if (!task) return res.status(404).json({ error: 'Tarefa não encontrada.' });
    const tasks = await listDevTasks();
    const jsonPayload = await syncTarefasJsonFile();
    return res.json({ task, tasks, selectedCount: jsonPayload.totalSelecionadas });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao selecionar tarefa', message: err.message });
  }
});

app.delete('/api/dev-tasks/:id', async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido.' });
    const deleted = await deleteDevTask(id);
    if (!deleted) return res.status(404).json({ error: 'Tarefa não encontrada.' });
    const tasks = await listDevTasks();
    const jsonPayload = await syncTarefasJsonFile();
    return res.json({ ok: true, tasks, selectedCount: jsonPayload.totalSelecionadas });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao excluir tarefa', message: err.message });
  }
});

// ==================== API SUGESTÕES (external/pirulito/sugestoes.json) ====================
app.get('/api/suggestions', async (_req, res) => {
  try {
    const suggestions = await listGameSuggestions();
    return res.json({ suggestions });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao listar sugestões', message: err.message });
  }
});

app.post('/api/suggestions', async (req, res) => {
  try {
    const rawName = typeof req.body?.playerName === 'string' ? req.body.playerName.trim() : '';
    const playerName = (rawName.replace(/\s+/g, ' ').slice(0, 40)) || 'Anônimo';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 160) : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 4000) : '';
    if (!subject) return res.status(400).json({ error: 'Assunto é obrigatório.' });
    if (!description) return res.status(400).json({ error: 'Descrição é obrigatória.' });

    const suggestion = await createGameSuggestion({
      playerName,
      subject,
      description,
      remoteIp: extractClientIp(req)
    });
    const jsonPayload = await syncSugestoesJsonFile();
    return res.status(201).json({ suggestion, totalSugestoes: jsonPayload.totalSugestoes });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao salvar sugestão', message: err.message });
  }
});

// ==================== API PERFIL / ANIVERSÁRIO DO JOGADOR ====================
app.get('/api/player-profile/:playerName', async (req, res) => {
  try {
    const rawName = typeof req.params?.playerName === 'string' ? req.params.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);
    if (!playerName) return res.json({ profile: null });
    const profile = await getPlayerProfile(playerName);
    return res.json({ profile });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao buscar perfil do jogador', message: err.message });
  }
});

app.post('/api/player-profile', async (req, res) => {
  try {
    const rawName = typeof req.body?.playerName === 'string' ? req.body.playerName.trim() : '';
    const playerName = rawName.replace(/\s+/g, ' ').slice(0, 40);
    const birthDay = Number.parseInt(req.body?.birthDay, 10);
    const birthMonth = Number.parseInt(req.body?.birthMonth, 10);
    const birthYear = Number.parseInt(req.body?.birthYear, 10);
    if (!playerName) return res.status(400).json({ error: 'Nome do jogador é obrigatório.' });
    if (!Number.isInteger(birthDay) || birthDay < 1 || birthDay > 31) {
      return res.status(400).json({ error: 'Dia de aniversário inválido.' });
    }
    if (!Number.isInteger(birthMonth) || birthMonth < 1 || birthMonth > 12) {
      return res.status(400).json({ error: 'Mês de aniversário inválido.' });
    }
    if (!Number.isInteger(birthYear) || birthYear < 1920 || birthYear > 2026) {
      return res.status(400).json({ error: 'Ano de aniversário inválido.' });
    }
    const profile = await upsertPlayerProfile({ playerName, birthDay, birthMonth, birthYear });
    return res.json({ profile });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao salvar data de aniversário', message: err.message });
  }
});

// Bloqueia acesso HTTP direto à pasta interna /server dentro de /external/pirulito
app.use('/server', (_req, res) => res.status(404).end());
app.use('/2d/server', (_req, res) => res.status(404).end());
app.use('/3d/server', (_req, res) => res.status(404).end());

// Versão 3D (/3d) -> external/pirulito-3d
app.use('/3d', (req, res, next) => {
  if (req.originalUrl === '/3d') return res.redirect(302, '/3d/');
  return next();
});
app.use('/3d', express.static(staticDir3d, { index: 'index.html', etag: false, lastModified: false, maxAge: 0 }));
app.get('/3d/*', (_req, res) => {
  const indexPath3d = path.join(staticDir3d, 'index.html');
  if (fs.existsSync(indexPath3d)) {
    return res.sendFile(indexPath3d);
  }
  return res.status(503).send('Arquivos do jogo 3D ainda não foram publicados em /external/pirulito-3d.');
});

// Versão 2D (/2d e /) -> external/pirulito
app.use('/2d', (req, res, next) => {
  if (req.originalUrl === '/2d') return res.redirect(302, '/2d/');
  return next();
});
app.use('/2d', express.static(staticDir, { index: 'index.html', etag: false, lastModified: false, maxAge: 0 }));
app.get('/2d/*', (_req, res) => {
  const indexPath = path.join(staticDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  return res.status(503).send('Arquivos do jogo ainda não foram publicados em /external/pirulito.');
});

app.use(express.static(staticDir, { index: 'index.html', etag: false, lastModified: false, maxAge: 0 }));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const indexPath = path.join(staticDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  return res.status(503).send('Arquivos do jogo ainda não foram publicados em /external/pirulito.');
});

function loadOrCreateHttpsCerts(dir) {
  const keyPath = path.join(dir, 'server.key');
  const certPath = path.join(dir, 'server.crt');
  try {
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
      execFileSync(
        'openssl',
        [
          'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
          '-keyout', keyPath,
          '-out', certPath,
          '-days', '3650',
          '-subj', '/CN=pirulito-game.local'
        ],
        { stdio: 'ignore' }
      );
    }
    return {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    };
  } catch (err) {
    process.stderr.write(`Aviso HTTPS: nao foi possivel carregar/gerar certificado em ${dir}: ${err.message}\n`);
    return null;
  }
}

async function start() {
  let retries = 15;
  while (retries > 0) {
    try {
      await initDb();
      break;
    } catch (err) {
      retries -= 1;
      if (retries === 0) throw err;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  startRankingMonthWorker();
  await syncTarefasJsonFile().catch(() => {});
  await syncSugestoesJsonFile().catch(() => {});

  const httpServer = http.createServer(app);
  const servers = [httpServer];
  let httpsServer = null;

  if (httpsPort > 0) {
    const tlsCreds = loadOrCreateHttpsCerts(certsDir);
    if (tlsCreds) {
      httpsServer = https.createServer(tlsCreds, app);
      servers.push(httpsServer);
    }
  }

  attachMultiplayerServer(servers);

  httpServer.listen(port, '0.0.0.0', () => {
    process.stdout.write(`game-carpe rodando na porta HTTP ${port} servindo ${staticDir} (WebSocket /ws ativo)\n`);
  });

  if (httpsServer) {
    httpsServer.listen(httpsPort, '0.0.0.0', () => {
      process.stdout.write(`game-carpe rodando na porta HTTPS ${httpsPort} (WSS /ws ativo para microfone remoto/Mac)\n`);
    });
  }
}

start().catch((err) => {
  process.stderr.write(`Falha ao iniciar servidor: ${err.message}\n`);
  process.exit(1);
});
