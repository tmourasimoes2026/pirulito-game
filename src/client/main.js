import { PirulitoGameEngine } from './game/engine.js';
import { DIFFICULTY_LEVELS, getDifficultyConfig } from './game/config.js';
import { GAME_VERSION } from './game/version.js';
import { MultiplayerClient } from './game/multiplayer.js';
import { MultiplayerVoiceManager } from './game/voice.js';
import gameConf from '../conf.json';

function extractYoutubeId(url) {
  if (!url || typeof url !== 'string') return '';
  const m =
    url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/) ||
    url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

const hudVersionEl = document.getElementById('hudVersion');
const menuVersionEl = document.getElementById('menuVersion');
if (hudVersionEl) hudVersionEl.textContent = GAME_VERSION;
if (menuVersionEl) menuVersionEl.textContent = GAME_VERSION;

const canvas = document.getElementById('gameCanvas');
const hud = document.getElementById('hud');
const hudLives = document.getElementById('hudLives');
const hudPlayerName = document.getElementById('hudPlayerName');
const hudStageTitle = document.getElementById('hudStageTitle');
const hudClimate = document.getElementById('hudClimate');
const hudObjectivePill = document.getElementById('hudObjectivePill');
const hudScore = document.getElementById('hudScore');
const hudTrash = document.getElementById('hudTrash');
const hudCapCoins = document.getElementById('hudCapCoins');
const hudThiefCoins = document.getElementById('hudThiefCoins');
const hudAk47Pill = document.getElementById('hudAk47Pill');
const hudAk47 = document.getElementById('hudAk47');
const hudGrenadePill = document.getElementById('hudGrenadePill');
const hudGrenades = document.getElementById('hudGrenades');
const hudFarts = document.getElementById('hudFarts');

const menuOverlay = document.getElementById('menuOverlay');
const pauseOverlay = document.getElementById('pauseOverlay');
const stageClearOverlay = document.getElementById('stageClearOverlay');
const wastedOverlay = document.getElementById('wastedOverlay');
const finalVideoOverlay = document.getElementById('finalVideoOverlay');
const finalVideoPlayer = document.getElementById('finalVideoPlayer');
const btnFinishFinalVideo = document.getElementById('btnFinishFinalVideo');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const gameOverTag = document.getElementById('gameOverTag');
const gameOverTitle = document.getElementById('gameOverTitle');
const rankingModal = document.getElementById('rankingModal');

const startForm = document.getElementById('startForm');
const playerNameInput = document.getElementById('playerNameInput');
const playerBirthDay = document.getElementById('playerBirthDay');
const playerBirthMonth = document.getElementById('playerBirthMonth');
const playerBirthYear = document.getElementById('playerBirthYear');

if (playerBirthDay && playerBirthDay.options.length <= 1) {
  for (let d = 1; d <= 31; d += 1) {
    const opt = document.createElement('option');
    opt.value = String(d);
    opt.textContent = String(d).padStart(2, '0');
    playerBirthDay.appendChild(opt);
  }
}
const btnOpenRanking = document.getElementById('btnOpenRanking');
const btnOpenTutorial = document.getElementById('btnOpenTutorial');
const btnOpenGuide = document.getElementById('btnOpenGuide');
const btnCloseRanking = document.getElementById('btnCloseRanking');
const guideModal = document.getElementById('guideModal');
const guideBody = document.getElementById('guideBody');
const btnCloseGuide = document.getElementById('btnCloseGuide');
const devStageModal = document.getElementById('devStageModal');
const devStageGrid = document.getElementById('devStageGrid');
const devForceBirthdaysToggle = document.getElementById('devForceBirthdaysToggle');
const btnCloseDevModal = document.getElementById('btnCloseDevModal');
const tutorialOverlay = document.getElementById('tutorialOverlay');
const tutorialStepNum = document.getElementById('tutorialStepNum');
const tutorialTitle = document.getElementById('tutorialTitle');
const tutorialBody = document.getElementById('tutorialBody');
const tutorialDots = document.getElementById('tutorialDots');
const btnTutorialPrev = document.getElementById('btnTutorialPrev');
const btnTutorialNext = document.getElementById('btnTutorialNext');
const btnTutorialDone = document.getElementById('btnTutorialDone');
const riverStoryOverlay = document.getElementById('riverStoryOverlay');
const riverStoryTitle = document.getElementById('riverStoryTitle');
const riverStoryNum = document.getElementById('riverStoryNum');
const riverStoryImg = document.getElementById('riverStoryImg');
const riverStoryCaption = document.getElementById('riverStoryCaption');
const btnRiverStorySkip = document.getElementById('btnRiverStorySkip');
const btnRiverStoryNext = document.getElementById('btnRiverStoryNext');
const btnRiverStoryStart = document.getElementById('btnRiverStoryStart');
const btnFullscreen = document.getElementById('btnFullscreen');
const btnPause = document.getElementById('btnPause');
const btnMute = document.getElementById('btnMute');
const btnBackpack = document.getElementById('btnBackpack');
const barMazolaTvWrap = document.getElementById('barMazolaTvWrap');
const barMazolaTvFrame = document.getElementById('barMazolaTvFrame');
const barMazolaJukeboxFrame = document.getElementById('barMazolaJukeboxFrame');
const tvVideoId = extractYoutubeId(gameConf?.barMazolaTv?.youtubeUrl) || '1AE1qFdog_Y';
const tvStartSec = Math.max(0, Number(gameConf?.barMazolaTv?.startSeconds) || 0);
const BAR_TV_YOUTUBE_EMBED = `https://www.youtube.com/embed/${tvVideoId}?autoplay=1&mute=1&start=${tvStartSec}&enablejsapi=1&controls=0&modestbranding=1&rel=0&playsinline=1`;
let barTvLoaded = false;
let activeJukeboxEmbedId = null;
let jukeboxYtPlaying = false;
let jukeboxFallbackTimer = null;

function nudgeJukeboxYoutubePlay() {
  if (!barMazolaJukeboxFrame || !activeJukeboxEmbedId || !barMazolaJukeboxFrame.contentWindow) return;
  try {
    barMazolaJukeboxFrame.contentWindow.postMessage('{"event":"listening"}', '*');
    barMazolaJukeboxFrame.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
    barMazolaJukeboxFrame.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
  } catch {
    // Ignora
  }
}

if (barMazolaJukeboxFrame) {
  barMazolaJukeboxFrame.addEventListener('load', () => {
    if (activeJukeboxEmbedId) {
      nudgeJukeboxYoutubePlay();
      window.setTimeout(nudgeJukeboxYoutubePlay, 350);
    }
  });
}

window.addEventListener('message', (ev) => {
  if (!activeJukeboxEmbedId || typeof ev.data !== 'string') return;
  if (!ev.origin || !ev.origin.includes('youtube.com')) return;
  if (!barMazolaJukeboxFrame || ev.source !== barMazolaJukeboxFrame.contentWindow) return;
  try {
    const parsed = JSON.parse(ev.data);
    const state = parsed?.info?.playerState ?? (parsed?.event === 'onStateChange' ? parsed?.info : null);
    if (state === 1) {
      jukeboxYtPlaying = true;
      if (jukeboxFallbackTimer) {
        window.clearTimeout(jukeboxFallbackTimer);
        jukeboxFallbackTimer = null;
      }
      if (engine?.audio?.jukeboxTrack) {
        engine.audio.stopJukebox();
      }
    }
  } catch {
    // Ignora
  }
});

['pointerdown', 'keydown'].forEach((evName) => {
  window.addEventListener(evName, () => {
    if (activeJukeboxEmbedId && !jukeboxYtPlaying) {
      nudgeJukeboxYoutubePlay();
    }
  }, { passive: true });
});

if (barMazolaTvFrame) {
  barMazolaTvFrame.addEventListener('load', () => {
    try {
      barMazolaTvFrame.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*');
    } catch {
      // Ignora
    }
  });
  window.addEventListener('message', (ev) => {
    if (!barTvLoaded || ev.source !== barMazolaTvFrame.contentWindow) return;
    try {
      const msg = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
      if (msg && msg.event === 'infoDelivery' && msg.info && msg.info.playerState === 0) {
        barMazolaTvFrame.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'seekTo', args: [tvStartSec, true] }),
          '*'
        );
        barMazolaTvFrame.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          '*'
        );
      }
    } catch {
      // Ignora mensagens não JSON
    }
  });
}
const btnResume = document.getElementById('btnResume');
const btnSaveGame = document.getElementById('btnSaveGame');
const btnPauseFullscreen = document.getElementById('btnPauseFullscreen');
const btnBackMenu = document.getElementById('btnBackMenu');
const btnPlayAgain = document.getElementById('btnPlayAgain');
const btnChangePlayer = document.getElementById('btnChangePlayer');
const rotateOverlay = document.getElementById('rotateOverlay');
const btnRotateFullscreen = document.getElementById('btnRotateFullscreen');
const btnDismissRotate = document.getElementById('btnDismissRotate');
const savedGameBox = document.getElementById('savedGameBox');
const savedGameInfo = document.getElementById('savedGameInfo');
const btnContinueSave = document.getElementById('btnContinueSave');
const pauseSaveStatus = document.getElementById('pauseSaveStatus');

const stageClearTitle = document.getElementById('stageClearTitle');
const stageClearBonus = document.getElementById('stageClearBonus');
const stageClearNext = document.getElementById('stageClearNext');
const btnNextStage = document.getElementById('btnNextStage');
const finalSummary = document.getElementById('finalSummary');
const rankingStatus = document.getElementById('rankingStatus');
const gameOverRankingBody = document.getElementById('gameOverRankingBody');
const menuRankingBody = document.getElementById('menuRankingBody');

let currentPlayerName = window.localStorage.getItem('pirulito_last_player') || '';
let cachedSave = null;
let saveCheckTimer = null;
let rotateDismissed = false;

async function enterFullscreenLandscape() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      await el.requestFullscreen();
    } else if (!document.webkitFullscreenElement && el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
    if (window.screen?.orientation?.lock) {
      await window.screen.orientation.lock('landscape').catch(() => {});
    }
  } catch {
    // Alguns navegadores (ex. iOS Safari) ignoram Fullscreen API
  }
  updateFullscreenButtons();
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else {
      await enterFullscreenLandscape();
    }
  } catch {
    // Ignora caso bloqueado pelo navegador
  }
  updateFullscreenButtons();
}

function updateFullscreenButtons() {
  const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  btnFullscreen.textContent = isFs ? '🗗' : '⛶';
  btnPauseFullscreen.textContent = isFs ? '🗗 Sair Tela Cheia' : '⛶ Tela Cheia';
}

function checkMobileOrientation() {
  const isTouchLike = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820;
  const isPortrait = window.innerHeight > window.innerWidth;
  const shouldWarn = isTouchLike && isPortrait && !rotateDismissed;
  rotateOverlay.classList.toggle('hidden', !shouldWarn);
}

if (currentPlayerName) {
  playerNameInput.value = currentPlayerName;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderRankingRows(tbody, rows, highlightId = null, opts = {}) {
  const isAccumulated = opts.mode === 'accumulated';
  const selectedPlayer = opts.selectedPlayer ? opts.selectedPlayer.toLowerCase() : '';
  if (!rows || rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">Nenhuma pontuação registrada ainda neste período.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map((row, idx) => {
      const classes = [];
      if (highlightId && row.id === highlightId) classes.push('highlight-row');
      if (isAccumulated) classes.push('ranking-row-clickable');
      if (isAccumulated && selectedPlayer && String(row.player_name || '').trim().toLowerCase() === selectedPlayer) {
        classes.push('ranking-row-selected');
      }
      const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`;
      const accScore = row.accumulated_score ?? row.score ?? 0;
      const chartTag = isAccumulated ? ' <span title="Ver gráfico mensal">📊</span>' : '';
      return `
        <tr${cls} data-player-name="${escapeHtml(row.player_name)}">
          <td>${medal}</td>
          <td>${escapeHtml(row.player_name)}${chartTag}</td>
          <td><strong>${row.score}</strong></td>
          <td>${row.capybara_coins}</td>
          <td>${row.thief_coins}</td>
          <td>${row.phase_reached}</td>
          <td><strong>${accScore}</strong></td>
        </tr>
      `;
    })
    .join('');

  if (isAccumulated && typeof opts.onSelectPlayer === 'function') {
    tbody.querySelectorAll('tr[data-player-name]').forEach((tr) => {
      tr.addEventListener('click', () => {
        opts.onSelectPlayer(tr.dataset.playerName);
      });
    });
  }
}

const IS_NATIVE_OFFLINE_APP =
  typeof window !== 'undefined' &&
  (Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) ||
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'file:');

const LOCAL_RANKING_KEY = 'pirulito_offline_ranking_v1';
const LOCAL_SAVES_KEY = 'pirulito_offline_saves_v1';

function readLocalRanking() {
  try {
    const raw = localStorage.getItem(LOCAL_RANKING_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeLocalRanking(payload) {
  if (!payload || !payload.playerName || !payload.playerName.trim()) return readLocalRanking();
  const cleanName = payload.playerName.trim();
  const list = readLocalRanking();
  const existing = list.find((r) => String(r.player_name || '').toLowerCase() === cleanName.toLowerCase());
  const nextScore = Number(payload.score) || 0;
  const nextCaps = Number(payload.capybarasConverted) || 0;
  const nextThieves = Number(payload.thievesArrested) || 0;
  const nextStage = Number(payload.stageReached) || 1;
  if (existing) {
    if (nextScore >= (Number(existing.score) || 0)) {
      existing.player_name = cleanName;
      existing.score = nextScore;
      existing.capybaras_converted = nextCaps;
      existing.thieves_arrested = nextThieves;
      existing.stage_reached = nextStage;
      existing.updated_at = new Date().toISOString();
    }
  } else {
    list.push({
      player_name: cleanName,
      score: nextScore,
      capybaras_converted: nextCaps,
      thieves_arrested: nextThieves,
      stage_reached: nextStage,
      updated_at: new Date().toISOString()
    });
  }
  list.sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
  const top20 = list.slice(0, 20);
  try {
    localStorage.setItem(LOCAL_RANKING_KEY, JSON.stringify(top20));
  } catch {
    // Ignora storage cheio
  }
  return top20;
}

function readLocalSavesMap() {
  try {
    const raw = localStorage.getItem(LOCAL_SAVES_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

function writeLocalSavesMap(map) {
  try {
    localStorage.setItem(LOCAL_SAVES_KEY, JSON.stringify(map));
  } catch {
    // Ignora storage cheio
  }
}

async function fetchRankingFull({ mode = 'month', month = '', limit = 20 } = {}) {
  if (IS_NATIVE_OFFLINE_APP) {
    return { ranking: readLocalRanking(), mode, availableMonths: [], cycleNotice: null };
  }
  const params = new URLSearchParams({ limit: String(limit), mode });
  if (mode === 'month' && month) params.set('month', month);
  const res = await fetch(`/api/ranking?${params.toString()}`);
  if (!res.ok) throw new Error('Falha ao consultar ranking');
  return res.json();
}

async function fetchRanking() {
  if (IS_NATIVE_OFFLINE_APP) {
    return readLocalRanking();
  }
  try {
    const data = await fetchRankingFull({ mode: 'month', limit: 20 });
    return data.ranking || [];
  } catch {
    return readLocalRanking();
  }
}

async function fetchPlayerMonthlyHistory(playerName) {
  if (IS_NATIVE_OFFLINE_APP || !playerName) return [];
  const res = await fetch(`/api/ranking/player/${encodeURIComponent(playerName)}/history`);
  if (!res.ok) throw new Error('Falha ao consultar histórico mensal');
  const data = await res.json();
  return data.history || [];
}

async function saveRanking(payload) {
  const localTop = writeLocalRanking(payload);
  if (IS_NATIVE_OFFLINE_APP) {
    return { ok: true, offline: true, ranking: localTop };
  }
  try {
    const res = await fetch('/api/ranking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Falha ao salvar pontuação');
    return res.json();
  } catch {
    return { ok: true, offline: true, ranking: localTop };
  }
}

function syncRankingSilently(payload) {
  if (!payload || !payload.playerName || !payload.playerName.trim() || payload.isStoryMode || payload.difficulty === 'story') return;
  saveRanking(payload).catch(() => {});
}

function syncRankingBeacon(payload) {
  if (!payload || !payload.playerName || !payload.playerName.trim() || payload.isStoryMode || payload.difficulty === 'story') return;
  writeLocalRanking(payload);
  if (IS_NATIVE_OFFLINE_APP) return;
  try {
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/ranking', blob);
    }
  } catch {
    // Ignora falha ao sair da aba
  }
}

let pendingFinalResult = null;
let selectedDifficulty = localStorage.getItem('pirulito_difficulty') || 'medium';
if (!DIFFICULTY_LEVELS[selectedDifficulty]) selectedDifficulty = 'medium';
let pendingPauseDifficulty = null;
const btnPauseNewGame = document.getElementById('btnPauseNewGame');

function syncPauseDifficultyUi(diffId) {
  const cfg = getDifficultyConfig(diffId);
  const currentId = typeof engine !== 'undefined' && engine && engine.difficultyId
    ? engine.difficultyId
    : selectedDifficulty;
  const curCfg = getDifficultyConfig(currentId);
  pendingPauseDifficulty = cfg.id;

  document.querySelectorAll('[data-diff-group="pause"] .diff-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.diff === cfg.id);
  });
  const pauseDesc = document.getElementById('pauseDifficultyDesc');
  if (pauseDesc) pauseDesc.textContent = cfg.desc;

  const changed = cfg.id !== currentId;
  btnResume.classList.toggle('hidden', changed);
  btnSaveGame.classList.toggle('hidden', changed);

  if (btnPauseNewGame) {
    if (changed) {
      btnPauseNewGame.className = 'btn btn-primary';
      btnPauseNewGame.textContent = `🔄 Novo Jogo (${cfg.label})`;
      pauseSaveStatus.textContent = `⚠️ Para mudar para ${cfg.label}, inicie um Novo Jogo (ou clique em ${curCfg.label} para continuar).`;
    } else {
      btnPauseNewGame.className = 'btn btn-secondary';
      btnPauseNewGame.textContent = '🔄 Novo Jogo';
      pauseSaveStatus.textContent = '';
    }
  }
}

function applyDifficultyUi(diffId) {
  const cfg = getDifficultyConfig(diffId);
  selectedDifficulty = cfg.id;
  try {
    localStorage.setItem('pirulito_difficulty', cfg.id);
  } catch {
    // Ignora storage bloqueado
  }
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.diff === cfg.id);
  });
  const menuDesc = document.getElementById('menuDifficultyDesc');
  const pauseDesc = document.getElementById('pauseDifficultyDesc');
  if (menuDesc) menuDesc.textContent = cfg.desc;
  if (pauseDesc) pauseDesc.textContent = cfg.desc;
  if (typeof engine !== 'undefined' && engine && engine.setDifficulty) {
    engine.setDifficulty(cfg.id);
  }
  updateSavedGameBoxForDifficulty();
}

document.querySelectorAll('.diff-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.closest('[data-diff-group="pause"]')) {
      syncPauseDifficultyUi(btn.dataset.diff);
      return;
    }
    if (typeof engine !== 'undefined' && engine && engine.state !== 'menu' && engine.state !== 'gameover' && engine.state !== 'campaignEnd') {
      return;
    }
    applyDifficultyUi(btn.dataset.diff);
  });
});
window.setTimeout(() => applyDifficultyUi(selectedDifficulty), 0);

async function fetchGameSave(playerName) {
  const clean = playerName.trim();
  if (!clean) return null;
  const key = clean.toLowerCase();
  if (IS_NATIVE_OFFLINE_APP) {
    return readLocalSavesMap()[key] || null;
  }
  try {
    const res = await fetch(`/api/save/${encodeURIComponent(clean)}`);
    if (!res.ok) return readLocalSavesMap()[key] || null;
    const data = await res.json();
    return data.save || readLocalSavesMap()[key] || null;
  } catch {
    return readLocalSavesMap()[key] || null;
  }
}

async function persistGameSave(state) {
  const clean = String(state && state.playerName ? state.playerName : '').trim();
  const savedLocal = {
    player_name: clean,
    stage_number: Number(state.stageNumber) || 1,
    lives: Number(state.lives) || 20,
    score: Number(state.score) || 0,
    capybara_coins: Number(state.capybaraCoins) || 0,
    thief_coins: Number(state.thiefCoins) || 0,
    trash_collected: Number(state.trashCollected) || 0,
    day_time: Number(state.dayTime) || 0.08,
    player_x: Number(state.playerX) || 140,
    collected_houses: Array.isArray(state.collectedHouses) ? state.collectedHouses : [],
    difficulty: state.difficulty || 'medium',
    stage_enemy_score: Number(state.stageEnemyScore) || 0,
    updated_at: new Date().toISOString()
  };
  if (clean) {
    const map = readLocalSavesMap();
    map[clean.toLowerCase()] = savedLocal;
    writeLocalSavesMap(map);
  }
  if (IS_NATIVE_OFFLINE_APP) {
    return savedLocal;
  }
  try {
    const res = await fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state)
    });
    if (!res.ok) throw new Error('Falha ao salvar jogo');
    const data = await res.json();
    return data.save;
  } catch {
    return savedLocal;
  }
}

async function clearGameSave(playerName) {
  const clean = playerName.trim();
  if (!clean) return;
  const map = readLocalSavesMap();
  delete map[clean.toLowerCase()];
  writeLocalSavesMap(map);
  if (IS_NATIVE_OFFLINE_APP) return;
  await fetch(`/api/save/${encodeURIComponent(clean)}`, { method: 'DELETE' }).catch(() => {});
}

function updateSavedGameBoxForDifficulty() {
  if (!cachedSave) {
    savedGameBox.classList.add('hidden');
    return;
  }
  const savedDiffId =
    cachedSave.difficulty && DIFFICULTY_LEVELS[cachedSave.difficulty]
      ? cachedSave.difficulty
      : 'medium';
  const savedDiffCfg = getDifficultyConfig(savedDiffId);
  const sameDifficulty = selectedDifficulty === savedDiffId;

  if (sameDifficulty) {
    savedGameInfo.textContent = `Jogo salvo encontrado: Fase ${cachedSave.stage_number} • ${savedDiffCfg.label} • ${cachedSave.score} pts • ${cachedSave.lives} vida(s)`;
    btnContinueSave.classList.remove('hidden');
  } else {
    savedGameInfo.textContent = `Jogo salvo no nível ${savedDiffCfg.label} (Fase ${cachedSave.stage_number}). Selecione ${savedDiffCfg.label} para continuar ou clique em ▶ Novo Jogo.`;
    btnContinueSave.classList.add('hidden');
  }
  savedGameBox.classList.remove('hidden');
}

async function refreshSavedGameIndicator(name) {
  cachedSave = null;
  savedGameBox.classList.add('hidden');
  const clean = name.trim();
  if (!clean) return;

  try {
    const save = await fetchGameSave(clean);
    if (save && playerNameInput.value.trim().toLowerCase() === clean.toLowerCase()) {
      cachedSave = save;
      updateSavedGameBoxForDifficulty();
    }
  } catch {
    // Ignora falha silenciosamente na tela inicial
  }
}

const engine = new PirulitoGameEngine(canvas, {
  onTogglePause() {
    togglePauseUi();
  },

  onShowStory(type) {
    openStoryModal(type);
  },

  onOpenHiagoQuiz(npc) {
    openHiagoQuiz(npc);
  },

  onHiagoQuizAction(action) {
    handleHiagoQuizAction(action);
  },

  onSyncRanking(payload) {
    syncRankingSilently(payload);
  },

  onGameComplete(result) {
    pendingFinalResult = result;
    hud.classList.add('hidden');
    stageClearOverlay.classList.add('hidden');
    syncRankingSilently(result);
    openStoryModal('ending');
  },

  onHudUpdate(data) {
    const livesCount = Math.max(0, data.lives);
    hudLives.textContent = data.isStoryMode ? '❤️ ∞' : `❤️ X ${livesCount}`;
    hudPlayerName.textContent = data.difficultyLabel
      ? `${data.playerName} (${data.difficultyLabel})`
      : data.playerName;
    hudStageTitle.textContent = data.seasonLabel
      ? `${data.stageTitle} — ${data.seasonLabel}`
      : data.stageTitle;
    hudClimate.textContent = data.seasonLabel
      ? `${data.seasonLabel} • ${data.timeLabel}`
      : data.timeLabel;

    // Contador regressivo no topo (Lixeiras, Fase Skin, Rio e Bike) diminuindo até 0
    if (hudObjectivePill) {
      let objText = '';
      let objDone = false;
      if (!data.hasBoss) {
        if (data.isSpiderRatStage) {
          const left = Math.max(0, (data.messTarget || 0) - (data.houseMessCollected || 0));
          objDone = left === 0;
          objText = objDone ? '🌀 Portal aberto!' : `🧹 X ${left}`;
        } else if (data.isRiverStage) {
          const left = Math.max(0, (data.riverGoldTarget || 0) - (data.riverGoldCollected || 0));
          objDone = left === 0;
          objText = objDone ? '🌀 Portal aberto!' : `🥇 X ${left}`;
        } else if (data.isBikeStage) {
          const left = Math.max(0, (data.diamondTarget || 0) - (data.forestDiamondsCollected || 0));
          objDone = left === 0;
          objText = objDone ? '🌀 Portal aberto!' : `💎 X ${left}`;
        } else if (
          !data.isDeliveryStage &&
          !data.isLockerStage &&
          !data.isFireplaceStage &&
          !data.isFindLuaStage &&
          !data.isFindCatStage &&
          !data.isPumpRoomStage &&
          (data.totalInStage || 0) > 0
        ) {
          const left = Math.max(0, (data.totalInStage || 0) - (data.collectedInStage || 0));
          objDone = left === 0;
          objText = objDone ? '🔑 Chave conquistada!' : `🗑️ X ${left}`;
        }
      }
      if (objText) {
        hudObjectivePill.textContent = objText;
        hudObjectivePill.classList.remove('hidden');
        hudObjectivePill.classList.toggle('done', objDone);
      } else {
        hudObjectivePill.classList.add('hidden');
      }
    }
    hudScore.textContent = data.isStoryMode ? '—' : String(data.score);
    hudTrash.textContent = data.isPumpRoomStage
      ? `💧 Água: ${Math.round(data.pumpRoomWaterLevel ?? 0)}%`
      : data.isFindCatStage
        ? data.findCatStatusLabel || '🐱 Procure a gata da Manu!'
      : data.isFindLuaStage
        ? data.findLuaStatusLabel || '🐶 Procure a Lua com o Hiago!'
      : data.isFireplaceStage
        ? `⏱️ ${Math.floor((data.fireplaceTimeLeft || 0) / 60)}:${String((data.fireplaceTimeLeft || 0) % 60).padStart(2, '0')} • 💧 ${data.fireplaceCleaned || 0}`
      : data.isSpiderRatStage
        ? `🧹 ${data.houseMessCollected}/${data.messTarget}`
      : data.isBikeStage
        ? `💎 ${data.forestDiamondsCollected}/${data.diamondTarget}`
        : data.isRiverStage
          ? `🥇 ${data.riverGoldCollected}/${data.riverGoldTarget}`
          : data.isLockerStage
            ? `📦 ${data.lockerCollected}/${data.lockerTarget} • ⏱️ ${data.lockerTimeLeft}s`
            : data.isDeliveryStage
              ? `⏱️ ${data.deliveryTimeLeft}s`
              : `${data.collectedInStage}/${data.totalInStage}`;
    const pct = Math.max(0, Math.min(100, Math.round(data.campaignProgressPct ?? 0)));
    const barFill = document.getElementById('hudProgressBarFill');
    const barText = document.getElementById('hudProgressText');
    if (barFill) barFill.style.width = `${pct}%`;
    if (barText) barText.textContent = `${pct}%`;
    hudCapCoins.textContent = String(data.capybaraCoins);
    hudThiefCoins.textContent = String(data.thiefCoins);
    if (btnBackpack) {
      if (data.arcadeOpen) {
        btnBackpack.textContent = '🚪 Sair';
        btnBackpack.classList.add('arcade-exit');
        btnBackpack.title = 'Sair do Fliperama (Tecla S)';
      } else {
        btnBackpack.textContent = '🎒';
        btnBackpack.classList.remove('arcade-exit');
        btnBackpack.title = 'Mochila (Tecla S / M / Select)';
      }
    }
    hudAk47Pill.classList.add('hidden');
    hudGrenadePill.classList.add('hidden');
    const slots = data.equippedSlots || [null, null];
    for (let s = 0; s < 2; s += 1) {
      const pill = document.getElementById(s === 0 ? 'hudSlot1Pill' : 'hudSlot2Pill');
      const iconEl = document.getElementById(s === 0 ? 'hudSlot1Icon' : 'hudSlot2Icon');
      const lblEl = document.getElementById(s === 0 ? 'hudSlot1Label' : 'hudSlot2Label');
      const w = slots[s];
      if (pill && iconEl && lblEl) {
        pill.classList.toggle('equipped', Boolean(w));
        if (w) {
          iconEl.textContent = w.icon;
          lblEl.textContent = w.infinite ? `${w.name.split(' ')[0]} ∞` : `X ${w.ammo}`;
        } else {
          iconEl.textContent = '▫️';
          lblEl.textContent = s === 0 ? 'R/L1' : 'T/R1';
        }
      }
    }
    const fartsCount = Math.max(0, Math.min(5, data.fartsLeft ?? 5));
    hudFarts.textContent = '💨'.repeat(fartsCount) + '▫️'.repeat(5 - fartsCount);

    if (barMazolaTvWrap && barMazolaTvFrame) {
      const tv = data.barMazolaTv;
      if (tv && tv.visible) {
        barMazolaTvWrap.style.left = `${tv.xPct}%`;
        barMazolaTvWrap.style.top = `${tv.yPct}%`;
        barMazolaTvWrap.style.width = `${tv.wPct}%`;
        barMazolaTvWrap.style.height = `${tv.hPct}%`;
        if (!barTvLoaded) {
          barMazolaTvFrame.src = BAR_TV_YOUTUBE_EMBED;
          barTvLoaded = true;
        }
        barMazolaTvWrap.classList.remove('hidden');
      } else {
        barMazolaTvWrap.classList.add('hidden');
        if (tv && !tv.insideBar && barTvLoaded) {
          barMazolaTvFrame.removeAttribute('src');
          barTvLoaded = false;
        }
      }
    }

    if (barMazolaJukeboxFrame) {
      const jbTrackId = data.jukeboxYoutubeTrack || null;
      if (jbTrackId && !engine.audio.muted) {
        if (activeJukeboxEmbedId !== jbTrackId) {
          const trackCfg = (gameConf?.jukebox || []).find((t) => t.id === jbTrackId);
          const vid = extractYoutubeId(trackCfg?.youtubeUrl);
          const startSec = Math.max(0, Number(trackCfg?.startSeconds) || 0);
          jukeboxYtPlaying = false;
          if (jukeboxFallbackTimer) {
            window.clearTimeout(jukeboxFallbackTimer);
            jukeboxFallbackTimer = null;
          }
          if (vid) {
            barMazolaJukeboxFrame.src = `https://www.youtube.com/embed/${vid}?autoplay=1&enablejsapi=1&start=${startSec}&loop=1&playlist=${vid}&controls=0&rel=0&playsinline=1`;
            activeJukeboxEmbedId = jbTrackId;
            // Se o navegador bloquear autoplay remoto do YouTube, ativa fallback WebAudio em 1.2s para garantir som em TODOS os dispositivos!
            jukeboxFallbackTimer = window.setTimeout(() => {
              jukeboxFallbackTimer = null;
              if (activeJukeboxEmbedId === jbTrackId && !jukeboxYtPlaying && !engine.audio.muted && engine.state === 'playing') {
                engine.audio.unlock();
                engine.audio.startJukeboxTrack(jbTrackId);
              }
            }, 1200);
          } else {
            activeJukeboxEmbedId = jbTrackId;
            engine.audio.unlock();
            engine.audio.startJukeboxTrack(jbTrackId);
          }
        }
      } else if (activeJukeboxEmbedId) {
        if (jukeboxFallbackTimer) {
          window.clearTimeout(jukeboxFallbackTimer);
          jukeboxFallbackTimer = null;
        }
        jukeboxYtPlaying = false;
        barMazolaJukeboxFrame.removeAttribute('src');
        activeJukeboxEmbedId = null;
        if (engine?.audio?.jukeboxTrack) {
          engine.audio.stopJukebox();
        }
      }
    }
  },

  onStageClear(info) {
    stageClearTitle.textContent = `${info.completedTitle} — Concluída!`;
    stageClearBonus.textContent = info.unlockedAk47
      ? `+${info.bonus} pts • ❤️ +1 Vida • 🔫 AK-47 (+50 balas! Botão 🔫 / tecla R)`
      : info.unlockedGrenades
        ? `+${info.bonus} pts • ❤️ +1 Vida • 💣 +5 Granadas (Botão 💣 / tecla T)!`
        : `+${info.bonus} pontos de bônus • ❤️ +1 Vida extra!`;
    stageClearNext.textContent = info.nextSeasonLabel
      ? `Próxima: ${info.nextTitle} (${info.nextSeasonLabel})!`
      : `Próxima: ${info.nextTitle}!`;
    stageClearOverlay.classList.remove('hidden');
  },

  onHideStageClear() {
    stageClearOverlay.classList.add('hidden');
  },

  async onGameOver(result) {
    hud.classList.add('hidden');
    stageClearOverlay.classList.add('hidden');
    wastedOverlay.classList.remove('hidden');
    await showFinalScoreScreen(result, false);
  }
});

async function showFinalScoreScreen(result, isVictory = false) {
  gameOverOverlay.classList.toggle('overlay-gta-red', !isVictory);
  gameOverOverlay.classList.toggle('overlay-victory', isVictory);
  gameOverTag.className = isVictory ? 'title-tag victory' : 'title-tag danger';
  gameOverTag.textContent = isVictory ? '🏆 CAMPANHA CONCLUÍDA!' : 'FIM DE JOGO';
  gameOverTitle.textContent = isVictory ? 'Parabéns! Você Zerou o Jogo!' : 'Placar Final';

  const isStory = Boolean(result.isStoryMode || result.difficulty === 'story');
  const diffInfo = getDifficultyConfig(result.difficulty || selectedDifficulty);
  finalSummary.innerHTML = `
    <span class="summary-chip">👤 ${escapeHtml(result.playerName)}</span>
    <span class="summary-chip">${diffInfo.label}</span>
    <span class="summary-chip">⭐ ${isStory ? 'Sem pontos' : `${result.score} pts`}</span>
    <span class="summary-chip">🪙 Capivara: ${result.capybaraCoins}</span>
    <span class="summary-chip">⛓️ Ladrão: ${result.thiefCoins}</span>
    <span class="summary-chip">🏁 Fase ${result.phaseReached}</span>
  `;
  rankingStatus.textContent = isStory
    ? '📖 Modo História: sem pontuação e fora do ranking oficial.'
    : 'Salvando pontuação no banco PostgreSQL...';
  gameOverRankingBody.innerHTML = '<tr><td colspan="7">Carregando ranking...</td></tr>';

  const savePromise = (async () => {
    try {
      if (isStory) {
        const rows = await fetchRanking();
        renderRankingRows(gameOverRankingBody, rows);
        return;
      }
      const saved = await saveRanking(result);
      await clearGameSave(result.playerName);
      rankingStatus.textContent = saved.entry?.isNewRecord
        ? '🏆 Novo recorde pessoal salvo no ranking oficial!'
        : `Seu melhor recorde (${saved.entry?.score ?? result.score} pts) foi mantido no ranking!`;
      renderRankingRows(gameOverRankingBody, saved.ranking, saved.entry?.id);
    } catch {
      rankingStatus.textContent = 'Não foi possível conectar ao servidor de ranking.';
      gameOverRankingBody.innerHTML = '<tr><td colspan="7">Ranking indisponível no momento.</td></tr>';
    }
  })();

  if (!isVictory) {
    // Exibe a tela "SE FUDEU" estilo GTA por 2.4s antes de abrir o Placar/Ranking
    await Promise.all([
      savePromise,
      new Promise((resolve) => window.setTimeout(resolve, 2400))
    ]);
    wastedOverlay.classList.add('hidden');
  } else {
    await savePromise;
  }

  gameOverOverlay.classList.remove('hidden');
}

function openFinalVideo() {
  finalVideoOverlay.classList.remove('hidden');
  finalVideoPlayer.currentTime = 0;
  finalVideoPlayer.play().catch(() => {
    // Se o navegador bloquear autoplay com som, o usuário pode apertar play nos controles
  });
}

async function finishFinalVideo() {
  finalVideoPlayer.pause();
  finalVideoOverlay.classList.add('hidden');
  const result = pendingFinalResult || engine.getRankingPayload();
  pendingFinalResult = null;
  await showFinalScoreScreen(result, true);
}

btnFinishFinalVideo.addEventListener('click', finishFinalVideo);
finalVideoPlayer.addEventListener('ended', finishFinalVideo);

startForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = playerNameInput.value.trim();
  if (!name) {
    playerNameInput.focus();
    return;
  }
  currentPlayerName = name;
  window.localStorage.setItem('pirulito_last_player', currentPlayerName);
  savePlayerBirthdayProfile(currentPlayerName);
  enterFullscreenLandscape();
  await clearGameSave(currentPlayerName);
  cachedSave = null;
  savedGameBox.classList.add('hidden');
  menuOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  if (typeof mpClient !== 'undefined' && mpClient?.room) {
    mpClient.leaveRoom();
  }
  engine.startNewGame(currentPlayerName);
  maybeGrantPlayerBirthdayGift(currentPlayerName);
  if (typeof mpClient !== 'undefined' && mpClient) {
    mpClient.sendPresence(currentPlayerName, 'playing', engine.stageNumber || 1);
  }
  syncRankingSilently(engine.getRankingPayload());
  checkMobileOrientation();
});

btnContinueSave.addEventListener('click', () => {
  if (!cachedSave) return;
  const savedDiff = cachedSave.difficulty && cachedSave.difficulty !== 'story' ? cachedSave.difficulty : 'medium';
  if (selectedDifficulty !== savedDiff) {
    updateSavedGameBoxForDifficulty();
    return;
  }
  currentPlayerName = cachedSave.player_name;
  window.localStorage.setItem('pirulito_last_player', currentPlayerName);
  savePlayerBirthdayProfile(currentPlayerName);
  applyDifficultyUi(savedDiff);
  enterFullscreenLandscape();
  menuOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  engine.loadSavedGame(cachedSave);
  maybeGrantPlayerBirthdayGift(currentPlayerName);
  if (typeof mpClient !== 'undefined' && mpClient) {
    mpClient.sendPresence(currentPlayerName, 'playing', engine.stageNumber || 1);
  }
  checkMobileOrientation();
});

async function loadPlayerBirthdayProfile(name) {
  const cleanName = String(name || '').trim();
  if (!cleanName || !playerBirthDay || !playerBirthMonth || !playerBirthYear) return;
  try {
    const localRaw = window.localStorage.getItem(`pirulito_bday_${cleanName.toLowerCase()}`);
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (parsed.birth_day) playerBirthDay.value = String(parsed.birth_day);
      if (parsed.birth_month) playerBirthMonth.value = String(parsed.birth_month);
      if (parsed.birth_year) playerBirthYear.value = String(parsed.birth_year);
    }
  } catch {
    // Ignora
  }
  if (IS_NATIVE_OFFLINE_APP) return;
  try {
    const res = await fetch(`/api/player-profile/${encodeURIComponent(cleanName)}`);
    if (!res.ok) return;
    const data = await res.json();
    const prof = data?.profile;
    if (prof) {
      if (prof.birth_day) playerBirthDay.value = String(prof.birth_day);
      if (prof.birth_month) playerBirthMonth.value = String(prof.birth_month);
      if (prof.birth_year) playerBirthYear.value = String(prof.birth_year);
      try {
        window.localStorage.setItem(`pirulito_bday_${cleanName.toLowerCase()}`, JSON.stringify(prof));
      } catch {
        // Ignora
      }
    }
  } catch {
    // Ignora se offline
  }
  syncPlayerBirthdayFlagToEngine();
}

function getSelectedBirthdayValues() {
  const day = Number(playerBirthDay?.value || 0);
  const month = Number(playerBirthMonth?.value || 0);
  const year = Number(playerBirthYear?.value || 0);
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  if (!Number.isInteger(year) || year < 1920 || year > 2026) return null;
  return { birthDay: day, birthMonth: month, birthYear: year };
}

function syncPlayerBirthdayFlagToEngine() {
  const day = Number(playerBirthDay?.value || 0);
  const month = Number(playerBirthMonth?.value || 0);
  const now = new Date();
  const isToday = day >= 1 && day <= 31 && month >= 1 && month <= 12 && now.getDate() === day && now.getMonth() + 1 === month;
  if (typeof engine?.setPlayerBirthdayToday === 'function') {
    engine.setPlayerBirthdayToday(isToday);
  }
  return isToday;
}

if (playerBirthDay) playerBirthDay.addEventListener('change', syncPlayerBirthdayFlagToEngine);
if (playerBirthMonth) playerBirthMonth.addEventListener('change', syncPlayerBirthdayFlagToEngine);

function savePlayerBirthdayProfile(name) {
  syncPlayerBirthdayFlagToEngine();
  const cleanName = String(name || '').trim();
  const bday = getSelectedBirthdayValues();
  if (!cleanName || !bday) return;
  try {
    window.localStorage.setItem(
      `pirulito_bday_${cleanName.toLowerCase()}`,
      JSON.stringify({ birth_day: bday.birthDay, birth_month: bday.birthMonth, birth_year: bday.birthYear })
    );
  } catch {
    // Ignora
  }
  if (IS_NATIVE_OFFLINE_APP) return;
  fetch('/api/player-profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerName: cleanName,
      birthDay: bday.birthDay,
      birthMonth: bday.birthMonth,
      birthYear: bday.birthYear
    })
  }).catch(() => {});
}

function maybeGrantPlayerBirthdayGift(name) {
  const bday = getSelectedBirthdayValues();
  if (!bday) return;
  const now = new Date();
  if (now.getDate() !== bday.birthDay || now.getMonth() + 1 !== bday.birthMonth) return;
  const cleanName = String(name || 'Jogador').trim();
  const key = `pirulito_player_bday_gift_${cleanName.toLowerCase()}_${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  try {
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, '1');
  } catch {
    // Ignora
  }
  engine.addCapybaraCoins(50);
  if (typeof engine.lives === 'number') {
    engine.lives += 5;
    if (typeof engine.emitHud === 'function') engine.emitHud();
  }
  showScreenshotToast(`🎂 Feliz Aniversário, ${cleanName}! Presente: +50 🪙 e +5 ❤️!`);
}

playerNameInput.addEventListener('input', () => {
  if (saveCheckTimer) window.clearTimeout(saveCheckTimer);
  saveCheckTimer = window.setTimeout(() => {
    refreshSavedGameIndicator(playerNameInput.value);
    loadPlayerBirthdayProfile(playerNameInput.value);
    if (typeof mpClient !== 'undefined' && mpClient) {
      const typed = playerNameInput.value.trim();
      if (typed) {
        mpClient.sendPresence(typed, engine.state === 'playing' ? 'playing' : 'menu', engine.stageNumber || 1);
      }
    }
  }, 300);
});

function togglePauseUi() {
  if (engine.state !== 'playing' && engine.state !== 'paused') return;
  const paused = engine.togglePause();
  pauseSaveStatus.textContent = '';
  if (paused) {
    syncPauseDifficultyUi(engine.difficultyId || selectedDifficulty);
  } else {
    pendingPauseDifficulty = engine.difficultyId || selectedDifficulty;
  }
  pauseOverlay.classList.toggle('hidden', !paused);
}

function showScreenshotToast(message) {
  let toast = document.getElementById('screenshotToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'screenshotToast';
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'rgba(15, 23, 42, 0.92)',
      color: '#fef08a',
      border: '2px solid #facc15',
      borderRadius: '999px',
      padding: '8px 18px',
      fontWeight: '800',
      fontSize: '14px',
      zIndex: '9999',
      pointerEvents: 'none',
      boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
      transition: 'opacity 0.25s ease'
    });
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = '1';
  window.clearTimeout(toast._hideTimer);
  toast._hideTimer = window.setTimeout(() => {
    toast.style.opacity = '0';
  }, 1500);
}

function captureGameScreenshot() {
  if (!canvas) return;
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const filename = `pirulito-print-${stamp}.png`;

  const triggerDownload = (url, revoke = false) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (revoke) {
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    showScreenshotToast(`📸 Print salvo! (${filename})`);
  };

  try {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (blob) {
          triggerDownload(URL.createObjectURL(blob), true);
        } else {
          triggerDownload(canvas.toDataURL('image/png'), false);
        }
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'), false);
    }
  } catch {
    showScreenshotToast('⚠️ Não foi possível salvar o print.');
  }
}

window.addEventListener('gamepadconnected', (e) => {
  const label = e.gamepad && e.gamepad.id ? e.gamepad.id.slice(0, 34) : 'Gamepad';
  showScreenshotToast(`🎮 Controle conectado: ${label}`);
});

window.addEventListener('gamepaddisconnected', () => {
  showScreenshotToast('🎮 Controle desconectado');
});

window.addEventListener('keydown', (e) => {
  // Atalho Dev: Ctrl + 6 alterna Pirulito entre 2D oficial (padrão) e versão 3D
  if (e.ctrlKey && !e.shiftKey && !e.altKey && (e.code === 'Digit6' || e.code === 'Numpad6' || e.key === '6')) {
    e.preventDefault();
    const is3D = engine.togglePirulito3D();
    showScreenshotToast(is3D ? '✨ Pirulito 3D ATIVADO! (Ctrl+6 para voltar ao 2D)' : '🎨 Pirulito 2D oficial ATIVADO!');
    return;
  }

  // Atalho Dev: Ctrl + 8 mostra/oculta joystick e botões virtuais no PC
  if (e.ctrlKey && !e.shiftKey && !e.altKey && (e.code === 'Digit8' || e.code === 'Numpad8' || e.key === '8')) {
    e.preventDefault();
    const visible = engine.toggleTouchControls();
    showScreenshotToast(visible ? '🕹️ Controles virtuais ATIVADOS!' : '🕹️ Controles virtuais OCULTADOS!');
    return;
  }

  // Atalho Dev: Ctrl + 9 adiciona +50 Moedas Capivara
  if (e.ctrlKey && !e.shiftKey && !e.altKey && (e.code === 'Digit9' || e.code === 'Numpad9' || e.key === '9')) {
    e.preventDefault();
    engine.addCapybaraCoins(50);
    showScreenshotToast('🪙 +50 Moedas Capivara adicionadas!');
    return;
  }

  // Atalho Printscreen da tela do jogo: Ctrl + 0
  if (e.ctrlKey && !e.shiftKey && !e.altKey && (e.code === 'Digit0' || e.code === 'Numpad0' || e.key === '0')) {
    e.preventDefault();
    captureGameScreenshot();
    return;
  }

  // Atalho Dev: Ctrl + Shift + 5 abre o seletor rápido de fases
  if (e.ctrlKey && e.shiftKey && (e.code === 'Digit5' || e.key === '%' || e.key === '5')) {
    e.preventDefault();
    openDevStageModal();
    return;
  }

  if (e.code === 'KeyA' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
    const tag = document.activeElement?.tagName;
    if (isTypingInFormField(e.target)) return;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && (engine.state === 'playing' || engine.state === 'paused')) {
      e.preventDefault();
      togglePauseUi();
      return;
    }
  }

  if (e.code === 'Escape') {
    if (trucoModal && !trucoModal.classList.contains('hidden')) {
      mpClient.trucoLeave();
      trucoModal.classList.add('hidden');
      return;
    }
    const mpModal = document.getElementById('multiplayerModal');
    if (mpModal && !mpModal.classList.contains('hidden')) {
      mpModal.classList.add('hidden');
      return;
    }
    const sugModal = document.getElementById('suggestionModal');
    if (sugModal && !sugModal.classList.contains('hidden')) {
      sugModal.classList.add('hidden');
      return;
    }
    if (!devStageModal.classList.contains('hidden')) {
      devStageModal.classList.add('hidden');
      return;
    }
    if (!guideModal.classList.contains('hidden')) {
      guideModal.classList.add('hidden');
      return;
    }
    if (!rankingModal.classList.contains('hidden')) {
      rankingModal.classList.add('hidden');
      return;
    }
    togglePauseUi();
  }
});

const rankingRolloverNotice = document.getElementById('rankingRolloverNotice');
const monthRolloverBanner = document.getElementById('monthRolloverBanner');
const monthRolloverText = document.getElementById('monthRolloverText');
const btnDismissRollover = document.getElementById('btnDismissRollover');
const btnRankingModeMonth = document.getElementById('btnRankingModeMonth');
const btnRankingModeAccumulated = document.getElementById('btnRankingModeAccumulated');
const rankingMonthSelectWrap = document.getElementById('rankingMonthSelectWrap');
const rankingMonthSelect = document.getElementById('rankingMonthSelect');
const rankingScoreColHeader = document.getElementById('rankingScoreColHeader');
const rankingChartBox = document.getElementById('rankingChartBox');
const rankingChartTitle = document.getElementById('rankingChartTitle');
const rankingChartSubtitle = document.getElementById('rankingChartSubtitle');
const rankingChartBars = document.getElementById('rankingChartBars');

let currentRankingMode = 'month';
let currentRankingMonth = '';
let currentRankingRows = [];
let selectedChartPlayer = '';
const SEEN_RANKING_MONTH_KEY = 'pirulito_seen_ranking_month';

function maybeShowRolloverBanner(cycleNotice) {
  if (!cycleNotice || !cycleNotice.yearMonth) return;
  if (rankingRolloverNotice) {
    if (cycleNotice.isRollover && cycleNotice.message) {
      rankingRolloverNotice.textContent = cycleNotice.message;
      rankingRolloverNotice.classList.remove('hidden');
    } else {
      rankingRolloverNotice.classList.add('hidden');
    }
  }
  const seenMonth = localStorage.getItem(SEEN_RANKING_MONTH_KEY) || '';
  if (cycleNotice.isRollover && seenMonth !== cycleNotice.yearMonth && monthRolloverBanner && monthRolloverText) {
    monthRolloverText.textContent = cycleNotice.message;
    monthRolloverBanner.classList.remove('hidden');
  }
}

if (btnDismissRollover && monthRolloverBanner) {
  btnDismissRollover.addEventListener('click', () => {
    monthRolloverBanner.classList.add('hidden');
    if (currentRankingMonth) {
      localStorage.setItem(SEEN_RANKING_MONTH_KEY, currentRankingMonth);
    }
  });
}

async function renderPlayerMonthlyChart(playerName) {
  if (!rankingChartBox || !rankingChartBars || !rankingChartTitle || !rankingChartSubtitle) return;
  selectedChartPlayer = playerName || '';
  rankingChartBox.classList.remove('hidden');
  rankingChartTitle.textContent = `📊 Evolução Mensal — ${playerName}`;
  rankingChartSubtitle.textContent = 'Carregando histórico...';
  rankingChartBars.innerHTML = '';

  try {
    const history = await fetchPlayerMonthlyHistory(playerName);
    if (!history.length) {
      rankingChartSubtitle.textContent = 'Nenhum mês registrado para este jogador.';
      return;
    }
    const totalPts = history.reduce((acc, h) => acc + (Number(h.score) || 0), 0);
    const maxScore = Math.max(1, ...history.map((h) => Number(h.score) || 0));
    rankingChartSubtitle.textContent = `${history.length} mês(es) • Total acumulado: ${totalPts} pts`;
    rankingChartBars.innerHTML = history
      .map((item) => {
        const pct = Math.max(8, Math.round(((Number(item.score) || 0) / maxScore) * 100));
        return `
          <div class="ranking-chart-col" title="${escapeHtml(item.label)}: ${item.score} pts • Fase ${item.phaseReached}">
            <div class="ranking-chart-val">${item.score}</div>
            <div class="ranking-chart-bar-track">
              <div class="ranking-chart-bar-fill" style="height:${pct}%"></div>
            </div>
            <div class="ranking-chart-month">${escapeHtml(item.label)}</div>
          </div>
        `;
      })
      .join('');
  } catch {
    rankingChartSubtitle.textContent = 'Erro ao carregar gráfico mensal.';
  }
}

async function loadMenuRanking(mode = currentRankingMode, month = currentRankingMonth) {
  currentRankingMode = mode;
  menuRankingBody.innerHTML = '<tr><td colspan="7">Carregando ranking...</td></tr>';
  if (btnRankingModeMonth) btnRankingModeMonth.classList.toggle('active', mode === 'month');
  if (btnRankingModeAccumulated) btnRankingModeAccumulated.classList.toggle('active', mode === 'accumulated');
  if (rankingMonthSelectWrap) rankingMonthSelectWrap.classList.toggle('hidden', mode !== 'month');
  if (rankingScoreColHeader) rankingScoreColHeader.textContent = mode === 'accumulated' ? 'Pontos (Total)' : 'Pontos (Mês)';
  if (rankingChartBox && mode !== 'accumulated') rankingChartBox.classList.add('hidden');

  try {
    const data = await fetchRankingFull({ mode, month, limit: 25 });
    currentRankingRows = data.ranking || [];
    if (data.currentMonth && !currentRankingMonth) {
      currentRankingMonth = data.currentMonth;
    }
    if (data.selectedMonth) {
      currentRankingMonth = data.selectedMonth;
    }
    if (rankingMonthSelect && Array.isArray(data.availableMonths) && data.availableMonths.length > 0) {
      rankingMonthSelect.innerHTML = data.availableMonths
        .map((m) => `<option value="${escapeHtml(m.value)}"${m.value === currentRankingMonth ? ' selected' : ''}>${escapeHtml(m.label)}</option>`)
        .join('');
    }
    maybeShowRolloverBanner(data.cycleNotice);

    if (mode === 'accumulated') {
      const defaultPlayer =
        selectedChartPlayer && currentRankingRows.some((r) => r.player_name === selectedChartPlayer)
          ? selectedChartPlayer
          : (currentRankingRows.find((r) => r.player_name.toLowerCase() === (currentPlayerName || '').toLowerCase())?.player_name ||
              currentRankingRows[0]?.player_name ||
              '');
      selectedChartPlayer = defaultPlayer;
      renderRankingRows(menuRankingBody, currentRankingRows, null, {
        mode: 'accumulated',
        selectedPlayer: selectedChartPlayer,
        onSelectPlayer: (pName) => {
          selectedChartPlayer = pName;
          renderRankingRows(menuRankingBody, currentRankingRows, null, {
            mode: 'accumulated',
            selectedPlayer: selectedChartPlayer,
            onSelectPlayer: (nextName) => renderPlayerMonthlyChart(nextName)
          });
          renderPlayerMonthlyChart(pName);
        }
      });
      if (defaultPlayer) {
        await renderPlayerMonthlyChart(defaultPlayer);
      } else if (rankingChartBox) {
        rankingChartBox.classList.add('hidden');
      }
    } else {
      renderRankingRows(menuRankingBody, currentRankingRows, null, { mode: 'month' });
    }
  } catch {
    menuRankingBody.innerHTML = '<tr><td colspan="7">Erro ao carregar ranking.</td></tr>';
  }
}

if (btnRankingModeMonth) {
  btnRankingModeMonth.addEventListener('click', () => loadMenuRanking('month', rankingMonthSelect?.value || currentRankingMonth));
}
if (btnRankingModeAccumulated) {
  btnRankingModeAccumulated.addEventListener('click', () => loadMenuRanking('accumulated', currentRankingMonth));
}
if (rankingMonthSelect) {
  rankingMonthSelect.addEventListener('change', () => {
    currentRankingMonth = rankingMonthSelect.value;
    loadMenuRanking('month', currentRankingMonth);
  });
}

btnOpenRanking.addEventListener('click', async () => {
  rankingModal.classList.remove('hidden');
  await loadMenuRanking(currentRankingMode, currentRankingMonth);
});

// Verifica na abertura do jogo se houve virada de mês no Worker para avisar o jogador
fetchRankingFull({ mode: 'month', limit: 1 })
  .then((data) => {
    if (data?.currentMonth) currentRankingMonth = data.currentMonth;
    maybeShowRolloverBanner(data?.cycleNotice);
  })
  .catch(() => {});

btnCloseRanking.addEventListener('click', () => {
  rankingModal.classList.add('hidden');
});

btnNextStage.addEventListener('click', () => {
  btnNextStage.blur();
  engine.advanceToNextStage();
});

if (btnBackpack) {
  btnBackpack.addEventListener('click', () => {
    btnBackpack.blur();
    engine.toggleBackpack();
  });
}

btnPause.addEventListener('click', () => {
  btnPause.blur();
  togglePauseUi();
});

btnResume.addEventListener('click', () => {
  btnResume.blur();
  togglePauseUi();
});

btnSaveGame.addEventListener('click', async () => {
  if (engine.difficulty && engine.difficulty.immortal) {
    pauseSaveStatus.textContent = '📖 Modo História não salva progresso nem entra no ranking.';
    return;
  }
  pauseSaveStatus.textContent = 'Salvando progresso no PostgreSQL...';
  try {
    const saved = await persistGameSave(engine.exportState());
    syncRankingSilently(engine.getRankingPayload());
    cachedSave = saved;
    pauseSaveStatus.textContent = `✅ Jogo salvo! (Fase ${saved.stage_number} • ${saved.score} pts)`;
  } catch {
    pauseSaveStatus.textContent = '❌ Erro ao salvar o jogo no banco.';
  }
});

if (btnPauseNewGame) {
  btnPauseNewGame.addEventListener('click', async () => {
    const targetDiff = pendingPauseDifficulty || engine.difficultyId || selectedDifficulty;
    const name = (currentPlayerName || engine.playerName || playerNameInput.value || 'Pirulito').trim();
    currentPlayerName = name;
    applyDifficultyUi(targetDiff);
    await clearGameSave(name);
    cachedSave = null;
    savedGameBox.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    menuOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    if (typeof mpClient !== 'undefined' && mpClient?.room) {
      mpClient.leaveRoom();
    }
    engine.startNewGame(name);
    syncRankingSilently(engine.getRankingPayload());
  });
}

btnBackMenu.addEventListener('click', () => {
  if (typeof mpClient !== 'undefined' && mpClient?.room) {
    mpClient.leaveRoom();
  }
  syncRankingSilently(engine.getRankingPayload());
  pauseOverlay.classList.add('hidden');
  hud.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
  engine.state = 'menu';
  refreshSavedGameIndicator(playerNameInput.value);
});

function autoPauseOnLeave() {
  if (engine.state === 'playing') {
    togglePauseUi();
  }
  if (!finalVideoOverlay.classList.contains('hidden') && !finalVideoPlayer.paused) {
    finalVideoPlayer.pause();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) autoPauseOnLeave();
});

window.addEventListener('blur', autoPauseOnLeave);

window.addEventListener('pagehide', () => {
  autoPauseOnLeave();
  if (engine.playerName && engine.state !== 'menu') {
    syncRankingBeacon(engine.getRankingPayload());
  }
});

btnMute.addEventListener('click', () => {
  btnMute.blur();
  const muted = engine.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
});

btnFullscreen.addEventListener('click', () => {
  btnFullscreen.blur();
  toggleFullscreen();
});

btnPauseFullscreen.addEventListener('click', () => {
  btnPauseFullscreen.blur();
  toggleFullscreen();
});

btnRotateFullscreen.addEventListener('click', async () => {
  await enterFullscreenLandscape();
  checkMobileOrientation();
});

btnDismissRotate.addEventListener('click', () => {
  rotateDismissed = true;
  rotateOverlay.classList.add('hidden');
});

window.addEventListener('resize', () => {
  if (window.innerWidth > window.innerHeight) {
    rotateDismissed = false;
  }
  checkMobileOrientation();
});

document.addEventListener('fullscreenchange', updateFullscreenButtons);
document.addEventListener('webkitfullscreenchange', updateFullscreenButtons);
checkMobileOrientation();

btnPlayAgain.addEventListener('click', () => {
  gameOverOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  if (typeof mpClient !== 'undefined' && mpClient?.room) {
    mpClient.leaveRoom();
  }
  engine.startNewGame(currentPlayerName);
});

btnChangePlayer.addEventListener('click', () => {
  gameOverOverlay.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
  playerNameInput.focus();
  playerNameInput.select();
  refreshSavedGameIndicator(playerNameInput.value);
});

const TUTORIAL_STEPS = [
  {
    title: '1. Movimentação, Pulo & Pausa',
    image: './imagens/tour-step-1.jpg',
    items: [
      {
        icon: '🕹️',
        text: '<strong>Celular/Tablet:</strong> use o joystick esquerdo (<strong>◀ ▶</strong> andar, <strong>▲</strong> olhar para o céu / mirar pra cima) e o botão <strong>▲ PULO</strong> para pular!'
      },
      {
        icon: '⌨️',
        text: '<strong>PC &amp; Controle Xbox:</strong> <strong>← →</strong> andar, <strong>Espaço / A</strong> pular, <strong>↑</strong> mirar pro céu, <strong>Z / L2 / 💨</strong> pum e <strong>Q / W / E</strong> (<strong>Y / B / X</strong> no Xbox) para as ações.'
      },
      {
        icon: '⏸️',
        text: '<strong>Pausar e Salvar:</strong> aperte <strong>A / ESC / Start</strong> ou toque em <strong>⏸ PAUSA</strong> para pausar e salvar seu jogo para continuar depois!'
      }
    ]
  },
  {
    title: '2. Os 3 Botões de Ação (Q / W / E)',
    image: './imagens/tour-step-2.jpg',
    items: [
      {
        icon: '✋',
        text: '<strong>Mãozinha (Q / Y):</strong> coleta lixeiras, pega <strong>ouro no Rio</strong> (e rema mais rápido!), pega <strong>diamantes na Bike</strong>, para crianças/vacas na Entrega e interage com moradores!'
      },
      {
        icon: '🦶',
        text: '<strong>Pé (W / B):</strong> chute <strong>Capivaras</strong> (viram Anjo 😇 e dão moeda), inimigos da <strong>Floresta</strong> (Ratos, Ursos e Véios do Saco) e Chefões!'
      },
      {
        icon: '🏏',
        text: '<strong>Porrete Preto (E / X):</strong> derrota <strong>Ladrões de Carteira</strong> (viram Diabinho 😈), <strong>Jacarés e Cobras</strong> no Rio, inimigos da Floresta e os <strong>Chefões</strong>!'
      }
    ]
  },
  {
    title: '3. Pum Especial, Armas & Bazuca!',
    image: './imagens/tour-step-3.jpg',
    items: [
      {
        icon: '💨',
        text: '<strong>Pum (Botão 💨 / Tecla Z / L2):</strong> <strong>5 puns por fase</strong>! Faz Capivaras e Ladrões correrem de arrepio e desmaiarem, derrota inimigos da Floresta e tira vida dos Chefões!'
      },
      {
        icon: '🔫',
        text: '<strong>Botões Auxiliares (R / T • L1 / R1):</strong> equipe <strong>AK-47</strong>, <strong>Granadas</strong>, <strong>Bazuca</strong>, <strong>Marreta do Thor</strong>, <strong>Escudo</strong> e itens da Mochila nos 2 botões especiais!'
      },
      {
        icon: '🚀',
        text: '<strong>Mire para o Céu (↑):</strong> segure para cima ao atirar com armas ou Bazuca para derrubar até o <strong>OVNI</strong> na Fase 2!'
      }
    ]
  },
  {
    title: '4. Vidas, 13 Fases, Bar do Mazola & Ranking',
    image: './imagens/tour-step-4.jpg',
    items: [
      {
        icon: '❤️',
        text: '<strong>Vidas &amp; Proteção:</strong> ao levar dano você ganha <strong>auréola de proteção por 5s</strong>, e ao vencer cada fase ganha <strong>+1 vida extra</strong>!'
      },
      {
        icon: '🍺',
        text: '<strong>Bar do Mazola &amp; 13 Fases:</strong> passe pelo portão para comprar roupas, motinho elétrica, armas e itens no Bar do Mazola, enfrentar <strong>6 Chefões</strong> (incluindo o <strong>Chefão Mingau 3D de Capoeira</strong> no Escritório!), fases especiais (Rio, Casa do Rato-Aranha, Lareira, <strong>A Procura da Lua em São João</strong>, Procura Meu Gato, Piscina, Bike) e assistir ao <strong>Vídeo Final</strong>!'
      },
      {
        icon: '🏆',
        text: '<strong>Ranking, Guia (📖) &amp; Tour (❓):</strong> seu recorde fica no Ranking. Toque em <strong>📖</strong> no menu para abrir o <strong>Guia de Fases e Macetes</strong>, ou em <strong>❓ Como Jogar</strong> para rever este Tour!'
      }
    ]
  },
  {
    title: '5. Níveis de Dificuldade & Peculiaridades',
    image: './imagens/tour-step-5.jpg',
    items: [
      {
        icon: '📖',
        text: '<strong>História:</strong> o Pirulito <strong>NÃO morre</strong> (imortal!), aparecem <strong>menos inimigos (0.5×)</strong>, mas <strong>NÃO pontua</strong> e <strong>NÃO entra no Ranking</strong>. Perfeito para conhecer todas as 12 fases!'
      },
      {
        icon: '😊',
        text: '<strong>Fácil &amp; ⚖️ Médio:</strong> <strong>Fácil</strong> tem 25 vidas, menos inimigos (0.65×) e 0.85× pontos; <strong>Médio</strong> é o equilíbrio clássico (20 vidas, 1.0× inimigos e 1.0× pontos).'
      },
      {
        icon: '💀',
        text: '<strong>🔥 Difícil &amp; 💀 Super Massa:</strong> aumentam bastante a quantidade e velocidade dos inimigos! No <strong>Difícil</strong> (+45% inimigos, 10 vidas, 1.35× pts) e no <strong>Super Massa</strong> (quase o dobro de inimigos 1.9×, 5 vidas e <strong>DOBRO DE PONTOS 2.0×</strong> no Ranking)!'
      }
    ]
  },
  {
    title: '6. Segredos dos Moradores (NPCs) & Mochila',
    image: './imagens/tour-step-6.jpg',
    items: [
      {
        icon: '🎁',
        text: '<strong>Fique clicando nos NPCs!</strong> Alguns moradores (e até bichinhos!) escondem <strong>objetos e armas secretas</strong>: se você ficar clicando/tocando várias vezes neles, pode desbloquear uma <strong>Conquista Secreta</strong>!'
      },
      {
        icon: '🎒',
        text: '<strong>Mochila (S / M / Select / 🎒):</strong> todos os objetos entregues pelos NPCs e comprados no Bar do Mazola vão para a <strong>Mochila</strong> — abrir a Mochila ou uma Conquista <strong>pausa o jogo atrás</strong> automaticamente!'
      },
      {
        icon: '💡',
        text: '<strong>Dica esperta:</strong> cada NPC fala no primeiro clique enquanto está na tela, mas continua contando seus cliques secretos; se você andar até ele sumir da tela e voltar, os cliques reiniciam!'
      }
    ]
  },
  {
    title: '7. Modo Multijogador (Até 4) & Mesa de Truco',
    items: [
      {
        icon: '👥',
        text: '<strong>Como jogar junto:</strong> clique em <strong>👥 Online / Chat</strong> no Menu Inicial ou na Pausa (<code>ESC / A</code>), escolha a <strong>Dificuldade</strong>, clique em <strong>➕ Criar Sala</strong> e clique em <strong>🎮 Convidar</strong> nos amigos online (até <strong>4 jogadores</strong>) — o convidado recebe uma mensagem para aceitar ou recusar!'
      },
      {
        icon: '🚀',
        text: '<strong>Começando juntos:</strong> os colegas clicam em <strong>✅ Pronto</strong> e o líder clica em <strong>▶ Iniciar para Todos</strong> — todos entram juntos na fase, com <strong>iniciais em balãozinho colorido</strong> sobre a cabeça e <strong>sem fogo amigo</strong> (ninguém pode matar o colega!).'
      },
      {
        icon: '👼',
        text: '<strong>Anjinho &amp; Espectador:</strong> se alguém perder todas as vidas, ele <strong>sobe ao céu como anjinho</strong> e fica assistindo os colegas vivos (aperte <code>Espaço</code> para trocar quem assistir), <strong>revivendo automaticamente</strong> na próxima fase!'
      },
      {
        icon: '🃏',
        text: '<strong>Mesa de Truco no Bar do Mazola:</strong> entrem no <strong>Bar do Mazola</strong> (Fase 2) e cliquem na <strong>Mesa de Truco</strong> verde no centro do salão — com <strong>4 jogadores</strong> abre automaticamente, e se faltarem jogadores você pode clicar em <strong>🤖 Jogar com Bots</strong> para completar os 4!'
      }
    ]
  }
];

let tutorialIndex = 0;

function renderTutorialStep() {
  const step = TUTORIAL_STEPS[tutorialIndex];
  tutorialStepNum.textContent = String(tutorialIndex + 1);
  tutorialTitle.textContent = step.title;
  const itemsHtml = step.items
    .map(
      (item) => `
      <div class="tut-item">
        <span class="tut-icon">${item.icon}</span>
        <span>${item.text}</span>
      </div>
    `
    )
    .join('');
  tutorialBody.innerHTML = step.image
    ? `
      <div class="tutorial-layout">
        <div class="tutorial-visual">
          <img class="tutorial-banner-img" src="${step.image}" alt="${step.title}" />
        </div>
        <div class="tutorial-items">${itemsHtml}</div>
      </div>`
    : `<div class="tutorial-items">${itemsHtml}</div>`;

  const dots = tutorialDots.querySelectorAll('.dot');
  dots.forEach((dot, idx) => dot.classList.toggle('active', idx === tutorialIndex));

  btnTutorialPrev.classList.toggle('hidden', tutorialIndex === 0);
  const isLast = tutorialIndex === TUTORIAL_STEPS.length - 1;
  btnTutorialNext.classList.toggle('hidden', isLast);
  btnTutorialDone.classList.toggle('hidden', !isLast);
}

function openTutorial() {
  tutorialIndex = 0;
  renderTutorialStep();
  tutorialOverlay.classList.remove('hidden');
}

function closeTutorial() {
  window.localStorage.setItem('pirulito_tutorial_seen', '1');
  tutorialOverlay.classList.add('hidden');
}

btnOpenTutorial.addEventListener('click', openTutorial);
btnTutorialPrev.addEventListener('click', () => {
  if (tutorialIndex > 0) {
    tutorialIndex -= 1;
    renderTutorialStep();
  }
});
btnTutorialNext.addEventListener('click', () => {
  if (tutorialIndex < TUTORIAL_STEPS.length - 1) {
    tutorialIndex += 1;
    renderTutorialStep();
  }
});
btnTutorialDone.addEventListener('click', closeTutorial);

// Quiz Secreto do NPC Hiago (5 cliques -> 3 perguntas -> Tanque de Guerra!)
const hiagoQuizOverlay = document.getElementById('hiagoQuizOverlay');
const hiagoQuizStep = document.getElementById('hiagoQuizStep');
const hiagoQuizQuestion = document.getElementById('hiagoQuizQuestion');
const hiagoQuizBubble = document.getElementById('hiagoQuizBubble');
const hiagoQuizOptions = document.getElementById('hiagoQuizOptions');
const btnHiagoQuizClose = document.getElementById('btnHiagoQuizClose');

const HIAGO_QUIZ_QUESTIONS = [
  {
    q: 'Quem descobriu o Brasil?',
    options: [
      { letter: 'A', label: 'Colombo' },
      { letter: 'B', label: 'Pedro Álvares Cabral' },
      { letter: 'C', label: 'Mario da Costa Pinto' }
    ],
    answer: 'B'
  },
  {
    q: 'Em que ano o Brasil foi descoberto?',
    options: [
      { letter: 'A', label: '1499' },
      { letter: 'B', label: '1501' },
      { letter: 'C', label: '1500' }
    ],
    answer: 'C'
  },
  {
    q: 'Por quem o Brasil foi descoberto?',
    options: [
      { letter: 'A', label: 'Portugueses' },
      { letter: 'B', label: 'Holandeses' },
      { letter: 'C', label: 'Americanos' }
    ],
    answer: 'A'
  }
];

let hiagoQuizIndex = 0;
let hiagoQuizNpc = null;
let hiagoQuizLocked = false;

function closeHiagoQuiz(won) {
  if (!hiagoQuizOverlay) return;
  hiagoQuizOverlay.classList.add('hidden');
  const npcRef = hiagoQuizNpc;
  hiagoQuizNpc = null;
  hiagoQuizLocked = false;
  if (won) {
    engine.completeHiagoQuizWin(npcRef);
  } else {
    engine.cancelHiagoQuiz(npcRef);
  }
}

function renderHiagoQuizStep() {
  const item = HIAGO_QUIZ_QUESTIONS[hiagoQuizIndex];
  if (!item) return;
  hiagoQuizLocked = false;
  hiagoQuizStep.textContent = String(hiagoQuizIndex + 1);
  hiagoQuizQuestion.textContent = item.q;
  hiagoQuizBubble.className = 'hiago-quiz-bubble';
  hiagoQuizBubble.textContent =
    hiagoQuizIndex === 0
      ? 'Hiago: Responda as 3 perguntas certas e ganhe um prêmio PESADO!! 🪖'
      : `Hiago: Manda ver na pergunta ${hiagoQuizIndex + 1}/3!!`;

  const keyHintMap = {
    A: { text: '✋ Mãozinha (Q)', cls: 'key-a' },
    B: { text: '🦶 Pé (W)', cls: 'key-b' },
    C: { text: '🏏 Porrete (E)', cls: 'key-c' }
  };

  hiagoQuizOptions.innerHTML = '';
  for (const opt of item.options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hiago-opt-btn';
    btn.dataset.letter = opt.letter;
    const hint = keyHintMap[opt.letter] || { text: '', cls: '' };
    btn.innerHTML = `<span class="hiago-opt-letter">${opt.letter}</span><span class="hiago-opt-text">${opt.label}</span><span class="hiago-opt-key ${hint.cls}">${hint.text}</span>`;
    btn.addEventListener('click', () => {
      if (hiagoQuizLocked) return;
      hiagoQuizLocked = true;
      const allBtns = hiagoQuizOptions.querySelectorAll('button');
      allBtns.forEach((b) => {
        b.disabled = true;
      });

      if (opt.letter === item.answer) {
        btn.classList.add('correct');
        hiagoQuizBubble.className = 'hiago-quiz-bubble success';
        hiagoQuizBubble.textContent = '🎉 Hiago: "Isso garoto!!!"';
        engine.audio.playStageClear();
        engine.audio.playNpcVoice('hiago-isso-garoto');
        window.setTimeout(() => {
          if (hiagoQuizIndex < HIAGO_QUIZ_QUESTIONS.length - 1) {
            hiagoQuizIndex += 1;
            renderHiagoQuizStep();
          } else {
            closeHiagoQuiz(true);
          }
        }, 1150);
      } else {
        btn.classList.add('wrong');
        hiagoQuizBubble.className = 'hiago-quiz-bubble error';
        hiagoQuizBubble.textContent = '😅 Hiago: "Opa, errou! Clique 5x em mim de novo para tentar outra vez!"';
        engine.audio.playLockerError();
        window.setTimeout(() => {
          closeHiagoQuiz(false);
        }, 1350);
      }
    });
    hiagoQuizOptions.appendChild(btn);
  }
}

function openHiagoQuiz(npc) {
  if (!hiagoQuizOverlay) return;
  hiagoQuizNpc = npc;
  hiagoQuizIndex = 0;
  hiagoQuizOverlay.classList.remove('hidden');
  renderHiagoQuizStep();
}

if (btnHiagoQuizClose) {
  btnHiagoQuizClose.addEventListener('click', () => closeHiagoQuiz(false));
}

function handleHiagoQuizAction(action) {
  if (!hiagoQuizOverlay || hiagoQuizOverlay.classList.contains('hidden')) return;
  if (action === 'exit') {
    closeHiagoQuiz(false);
    return;
  }
  const targetBtn = hiagoQuizOptions.querySelector(`button[data-letter="${action}"]`);
  if (targetBtn && !targetBtn.disabled) {
    targetBtn.click();
  }
}

if (!window.localStorage.getItem('pirulito_tutorial_seen')) {
  openTutorial();
}

const STORY_MODES = {
  stage1: {
    title: 'HISTÓRIA • FASE 1 — JARDIM EUROPA',
    startLabel: '🏠 Começar Fase 1!',
    scenes: [
      {
        img: './imagens/stage1-story-1.jpg',
        caption: 'Mais uma manhã ensolarada no Condomínio Carpe Diem Village! Pirulito cumprimenta os vizinhos Dorivaa (com sua sinuca), Milena (com suas motos) e Hiago (com a Mel no gramado).'
      },
      {
        img: './imagens/stage1-story-2.jpg',
        caption: 'De repente, uma turma de Capivaras travessas invade a rua do Jardim Europa derrubando o lixo das 15 casas!'
      },
      {
        img: './imagens/stage1-story-3.jpg',
        caption: 'Hora da ação! Use a Mãozinha (Q/✋) para recolher o lixo das 15 lixeiras e o Pé (W/🦶) ou Pum (Z/💨) para mandar as Capivaras pro céu como Anjinhos 😇!'
      }
    ]
  },
  stage2: {
    title: 'HISTÓRIA • FASE 2 — JARDIM JUÇARA II (NOITE)',
    startLabel: '🌙 Começar Fase 2!',
    scenes: [
      {
        img: './imagens/stage2-story-1.jpg',
        caption: 'Cai a noite no Jardim Juçara II! Cometas riscam o céu, uma nave espacial com ET aparece na janela e Ladrões Gangsters fumando rondam a rua!'
      },
      {
        img: './imagens/stage2-story-2.jpg',
        caption: 'Os vizinhos dão aquela força: Dani (Casa 14, com seu Bronco preto), Guina (Casa 15, dá cerveja 🍺 para segurar e jogar!) e Nato (Casa 17, dá salgadinho 🥨!).'
      },
      {
        img: './imagens/stage2-story-3.jpg',
        caption: 'No final da rua, o Chefão Fábio trancou o Salão de Festas! Derrote-o com 5 golpes para conquistar a chave e desbloquear a Metralhadora AK-47 com 50 balas!'
      }
    ]
  },
  stage3: {
    title: 'HISTÓRIA • FASE 3 — JARDIM EUROPA (INVERNO)',
    startLabel: '❄️ Começar Fase 3!',
    scenes: [
      {
        img: './imagens/stage3-story-1.jpg',
        caption: 'O inverno chegou gelado ao Jardim Europa! Mesmo de dia e com neve caindo, as Capivaras voltaram em dobro revirando as lixeiras!'
      },
      {
        img: './imagens/stage3-story-2.jpg',
        caption: 'Agora Pirulito está equipado com a Metralhadora AK-47! Use o botão próprio 🔫 (ou a tecla R) para disparar!'
      },
      {
        img: './imagens/stage3-story-3.jpg',
        caption: 'Limpe todas as 15 casas no clima de inverno e mostre quem manda no Condomínio Carpe Diem Village!'
      }
    ]
  },
  stage4: {
    title: 'HISTÓRIA • FASE 4 — JARDIM JUÇARA II (HALLOWEEN)',
    startLabel: '🎃 Começar Fase 4!',
    scenes: [
      {
        img: './imagens/stage4-story-1.jpg',
        caption: 'Uma noite assustadora de Halloween toma conta do Jardim Juçara II e os Ladrões de Carteira estão ainda mais espertos nas sombras!'
      },
      {
        img: './imagens/stage4-story-2.jpg',
        caption: 'Lá da área da piscina, Rodolfilho pede socorro: o Chefão TomTom invadiu a piscina jogando canecas de cloro pra todo lado!'
      },
      {
        img: './imagens/stage4-story-3.jpg',
        caption: 'Recolha todo o lixo, pule as canecas de cloro do TomTom (Espaço / ▲ PULO), derrote-o com 5 golpes para ganhar um abraço do Rodolfilho e desbloquear 5 Granadas (Botão 💣 / tecla T)!'
      }
    ]
  },
  stage5: {
    title: 'HISTÓRIA • FASE 5 — ENTREGA DE NATAL NA PORTARIA',
    startLabel: '🎄 Começar Entrega!',
    scenes: [
      {
        img: './imagens/stage5-story-1.jpg',
        caption: 'Ho-ho-ho! O Natal chegou ao condomínio e há uma encomenda amarela super urgente esperando por você lá na Portaria — antes que o porteiro feche!'
      },
      {
        img: './imagens/stage5-story-2.jpg',
        caption: 'Atravesse as 30 casas decoradas para o Natal correndo contra o relógio, desviando de bolas quicando, crianças de bicicleta e 4 vacas malhadas no meio da rua!'
      },
      {
        img: './imagens/stage5-story-3.jpg',
        caption: 'Pule as bolas (Espaço / ▲ PULO) e use a Mãozinha (Q/✋) para parar crianças e vacas rapidamente. Chegue na Portaria antes do tempo zerar!'
      }
    ]
  },
  locker: {
    title: 'HISTÓRIA • FASE 6 — ARMÁRIO DE ENCOMENDAS (1ª PESSOA)',
    startLabel: '📦 Entrar na Sala do Armário!',
    scenes: [
      {
        img: './imagens/locker-story-1.jpg',
        caption: 'Pirulito chega à portaria e entra na sala do moderno Armário Inteligente de Encomendas com 18 portas de tamanhos grandes e pequenos!'
      },
      {
        img: './imagens/locker-story-2.jpg',
        caption: 'Primeiro, passe a mira sobre o Leitor de QR Code no painel digital central e clique para destravar o armário!'
      },
      {
        img: './imagens/locker-story-3.jpg',
        caption: 'Agora fique ligado em 1ª pessoa: cada hora acende o LED verde em uma das 18 portas! Passe a mira e clique rápido para estender a mão e pegar 12 encomendas!'
      }
    ]
  },
  river: {
    title: 'HISTÓRIA • FASE 7 — AVENTURA NO RIO',
    startLabel: '🚣 Começar Fase do Rio!',
    scenes: [
      {
        img: './imagens/river-story-1.jpg',
        caption: 'Pirulito desce para o rio atrás do Condomínio Carpe Diem Village com seu caiaque: "Bora, Rodolfilho! Vem comigo explorar o rio!"'
      },
      {
        img: './imagens/river-story-2.jpg',
        caption: 'Rodolfilho alerta preocupado: "Cuidado, Pirulito! Nesse rio tem jacaré e cobras perigosas!"'
      },
      {
        img: './imagens/river-story-3.jpg',
        caption: 'Os dois embarcam no caiaque! Use a Mãozinha (Q/✋) para pegar 30 pedras de ouro e remar mais rápido, e o Porrete (E) nos jacarés e cobras!'
      }
    ]
  },
  spiderRat: {
    title: 'HISTÓRIA • FASE 8 — A CASA DO RATO-ARANHA',
    startLabel: '🕷️ Entrar na Casa!',
    scenes: [
      {
        img: './imagens/spiderrat-story-1.jpg',
        caption: 'De volta ao condomínio após vencer o Barba no rio, Pirulito entra na casa da vizinha do Skincare ("Chegou meu skincare!!") e encontra uma bagunça gigante espalhada por todo o corredor!'
      },
      {
        img: './imagens/spiderrat-story-2.jpg',
        caption: 'Use a Mãozinha (Q/✋) para recolher todas as 22 bagunças (latas, baldes e salgadinhos) e deixar a casa brilhando de limpa!'
      },
      {
        img: './imagens/spiderrat-story-3.jpg',
        caption: 'Mas cuidado: assim que a casa fica limpa, o temível Chefão Rato-Aranha aparece no esgoto! Prepare-se para derrotá-lo!'
      }
    ]
  },
  fireplace: {
    title: 'HISTÓRIA • FASE 9 — A LAREIRA DO LUIZ FELIPE',
    startLabel: '🧹 Salvar a Casa!',
    scenes: [
      {
        img: './imagens/fireplace-story-1.jpg',
        caption: 'Um temporal forte cai sobre o Carpe Diem Village e a casa do Luiz Felipe começa a alagar pela lareira!'
      },
      {
        img: './imagens/fireplace-story-2.jpg',
        caption: 'Além da água subindo sem parar, passarinhos assustados ficam descendo pela chaminé e atrapalhando tudo!'
      },
      {
        img: './imagens/fireplace-story-3.jpg',
        caption: 'Pegue o rodo e aguente firme por 2 minutos enxugando as poças d\'água e espantando os passarinhos para salvar a sala do Luiz Felipe!'
      }
    ]
  },
  findLua: {
    title: 'HISTÓRIA • FASE 10 — A PROCURA DA LUA! + CHEFÃO MINGAU',
    newsTitle: '✨ NOVIDADE • FASE 10 (LUA) + CHEFÃO MINGAU 3D (CAPOEIRA)!',
    startLabel: '🐶 Procurar a Lua!',
    newsStartLabel: '✅ Entendi, vamos jogar!',
    scenes: [
      {
        img: './imagens/stage1-story-1.jpg',
        caption: 'É Festa de São João no Jardim Europa! A cachorrinha Lua fugiu da Casa 30 e está se escondendo atrás das casas — pergunte aos 4 moradores da rua (Mãozinha Q/✋) e fique atento aos latidos!'
      },
      {
        img: './imagens/stage1-story-2.jpg',
        caption: 'O Hiago acompanha o Pirulito com a coleira! Depois das 4 pistas, clique na Lua quando ela botar a cabecinha atrás das casas para trazê-la à coleira, ganhar +50 Moedas Capivara e voltar à Casa 30!'
      },
      {
        img: './imagens/stage1-story-3.jpg',
        caption: 'Mas atenção! Depois de passar pelo Portão e pelo Bar do Mazola, o Zelador Pedro avisa: no Escritório espera o fortíssimo Chefão Mingau 3D, mestre de capoeira — derrote-o (5 golpes) para conquistar a Chave Secreta do Rio!'
      }
    ]
  },
  findCat: {
    title: 'HISTÓRIA • FASE 11 — PROCURA MEU GATO!',
    startLabel: '🐱 Procurar a Gata!',
    scenes: [
      {
        img: './imagens/findcat-story-1.jpg',
        caption: 'A tempestade aperta com raios e trovões! Assustada com o barulho, a gatinha da Manu foge correndo da Casa 23 pelas ruas do condomínio!'
      },
      {
        img: './imagens/findcat-story-2.jpg',
        caption: 'Pirulito sai na chuva forte pelas 30 casas conversando com os vizinhos — fique atento às dicas do Mário para descobrir o paradeiro da gata!'
      },
      {
        img: './imagens/findcat-story-3.jpg',
        caption: 'Siga as pistas até a Casa 25 da Karina, resgate a gatinha com carinho usando a Mãozinha (Q/✋) e devolva-a em segurança para a Manu!'
      }
    ]
  },
  pumpRoom: {
    title: 'HISTÓRIA • FASE 12 — CASA DE MÁQUINAS DA PISCINA',
    startLabel: '💧 Bombear a Água!',
    scenes: [
      {
        img: './imagens/pumproom-story-1.jpg',
        caption: 'Com tanta chuva, a Casa de Máquinas da Piscina começou a encher rápido! O Guina chama no desespero: "Puxa essa água aí, Pirulito!!"'
      },
      {
        img: './imagens/pumproom-story-2.jpg',
        caption: 'Se o nível da água chegar a 100%, a casa de máquinas inunda! E ainda aparecem bichos da chuva querendo atrapalhar o trabalho!'
      },
      {
        img: './imagens/pumproom-story-3.jpg',
        caption: 'Bombeie a mangueira sem parar até zerar a água (0%), desvie dos bichos e salve a piscina do condomínio ao lado do Guina!'
      }
    ]
  },
  bike: {
    title: 'HISTÓRIA • FASE 13 — TRILHA DE BIKE NA FLORESTA',
    startLabel: '🚲 Começar Trilha de Bike!',
    scenes: [
      {
        img: './imagens/bike-story-1.jpg',
        caption: 'Depois de salvar a Casa de Máquinas da Piscina com o Guina, Pirulito sobe em sua bicicleta amarela de rodas pretas e parte para a grande trilha final no meio da floresta!'
      },
      {
        img: './imagens/bike-story-2.jpg',
        caption: 'Cuidado na trilha! Pule buracos e pedras (Espaço / ▲ PULO — 3 batidas amassam a roda!), ouça as corujas nos galhos e enfrente Ratos, Ursos e o Véio do Saco com Porrete (E), Pé (W) ou Pum (Z/💨)!'
      },
      {
        img: './imagens/bike-story-3.jpg',
        caption: 'Use a Mãozinha (Q/✋) para pegar 30 diamantes brilhantes e prepare-se: dentro da caverna espera o grande Chefão Urso de Cachecol Rosa!'
      }
    ]
  },
  ending: {
    title: 'FINAL • DE VOLTA À CASA 4',
    startLabel: '🎬 Assistir Vídeo Final!',
    scenes: [
      {
        img: './imagens/final-story-1.jpg',
        caption: 'Depois de tantas aventuras incríveis, Pirulito volta para casa com o coração cheio de orgulho. Na frente da Casa 4, Milena o recebe com um abraço apertado enquanto seus dois cachorros abanam o rabo de alegria!'
      },
      {
        img: './imagens/final-story-2.jpg',
        caption: 'Abraçados sob o céu estrelado do Carpe Diem Village, eles relembram cada momento inesquecível: capivaras, ladrões sob o OVNI, neve, Halloween, Natal, rio, Rato-Aranha, lareira alagada, o resgate da gatinha, a piscina e a trilha de bike até a caverna do Urso!'
      },
      {
        img: './imagens/final-story-3.jpg',
        caption: 'O condomínio inteiro celebra o grande herói do Carpe Diem Village! Ao lado da Milena, dos cachorros e dos amigos vizinhos, Pirulito sabe que a maior aventura de todas é estar em casa. Agora, curta o vídeo final!'
      }
    ]
  }
};

let activeStoryType = 'river';
let activeStoryIsNewsPreview = false;
let riverStoryIndex = 0;
let storyAutoInterval = null;
let storySecondsLeft = 5;
const preloadedStoryImages = new Map();
const NEW_STAGE_NEWS_KEY = 'pirulito_seen_new_stage_10_mingal';

function preloadStoryImages() {
  for (const mode of Object.values(STORY_MODES)) {
    if (!mode || !Array.isArray(mode.scenes)) continue;
    for (const sc of mode.scenes) {
      if (!sc || !sc.img || preloadedStoryImages.has(sc.img)) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = sc.img;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      preloadedStoryImages.set(sc.img, img);
    }
  }
}
preloadStoryImages();

function clearStoryAutoTimer() {
  if (storyAutoInterval) {
    clearInterval(storyAutoInterval);
    storyAutoInterval = null;
  }
}

function finishRiverStory() {
  clearStoryAutoTimer();
  riverStoryOverlay.classList.add('hidden');
  if (activeStoryIsNewsPreview) {
    activeStoryIsNewsPreview = false;
    try {
      window.localStorage.setItem(NEW_STAGE_NEWS_KEY, '1');
    } catch {
      // Ignora erro de storage
    }
    return;
  }
  if (activeStoryType === 'ending') {
    openFinalVideo();
  } else {
    engine.startAfterStory();
  }
}

function updateStoryCountdownButtons() {
  const mode = STORY_MODES[activeStoryType] || STORY_MODES.river;
  const isLast = riverStoryIndex === mode.scenes.length - 1;
  const startTxt = activeStoryIsNewsPreview && mode.newsStartLabel ? mode.newsStartLabel : mode.startLabel;
  btnRiverStoryNext.textContent = `Próximo ▶ (${storySecondsLeft}s)`;
  btnRiverStoryStart.textContent = `${startTxt} (${storySecondsLeft}s)`;
  btnRiverStoryNext.classList.toggle('hidden', isLast);
  btnRiverStoryStart.classList.toggle('hidden', !isLast);
}

function startStoryAutoTimer() {
  clearStoryAutoTimer();
  storySecondsLeft = 5;
  updateStoryCountdownButtons();
  storyAutoInterval = setInterval(() => {
    if (riverStoryOverlay.classList.contains('hidden')) {
      clearStoryAutoTimer();
      return;
    }
    storySecondsLeft -= 1;
    if (storySecondsLeft <= 0) {
      const mode = STORY_MODES[activeStoryType] || STORY_MODES.river;
      if (riverStoryIndex < mode.scenes.length - 1) {
        riverStoryIndex += 1;
        renderRiverStory();
      } else {
        finishRiverStory();
      }
      return;
    }
    updateStoryCountdownButtons();
  }, 1000);
}

function renderRiverStory() {
  const mode = STORY_MODES[activeStoryType] || STORY_MODES.river;
  const scene = mode.scenes[riverStoryIndex];
  riverStoryTitle.textContent = activeStoryIsNewsPreview && mode.newsTitle ? mode.newsTitle : mode.title;
  riverStoryNum.textContent = String(riverStoryIndex + 1);
  if (riverStoryImg.getAttribute('src') !== scene.img) {
    riverStoryImg.src = scene.img;
  }
  riverStoryCaption.textContent = scene.caption;
  startStoryAutoTimer();
}

function openStoryModal(type = 'river', opts = {}) {
  clearStoryAutoTimer();
  activeStoryType = STORY_MODES[type] ? type : 'river';
  activeStoryIsNewsPreview = Boolean(opts && opts.isNewsPreview);
  riverStoryIndex = 0;
  renderRiverStory();
  riverStoryOverlay.classList.remove('hidden');
}

function maybeShowNewStageCardsOnEntry() {
  try {
    if (window.localStorage.getItem(NEW_STAGE_NEWS_KEY)) return;
  } catch {
    return;
  }
  openStoryModal('findLua', { isNewsPreview: true });
}

btnRiverStoryNext.addEventListener('click', () => {
  const mode = STORY_MODES[activeStoryType] || STORY_MODES.river;
  if (riverStoryIndex < mode.scenes.length - 1) {
    riverStoryIndex += 1;
    renderRiverStory();
  }
});

btnRiverStorySkip.addEventListener('click', () => {
  finishRiverStory();
});

btnRiverStoryStart.addEventListener('click', () => {
  finishRiverStory();
});

// Navegação completa pelos botões dos menus e telas (Controle Xbox + Teclado!)
const MENU_OVERLAY_PRIORITY = [
  { el: devStageModal, closeBtn: btnCloseDevModal },
  { el: guideModal, closeBtn: btnCloseGuide },
  { el: rankingModal, closeBtn: btnCloseRanking },
  { el: tutorialOverlay, closeBtn: btnTutorialDone },
  { el: pauseOverlay, closeBtn: btnResume },
  { el: gameOverOverlay, closeBtn: null },
  { el: menuOverlay, closeBtn: null }
];

let activeUiOverlayEl = null;
let activeUiFocusIndex = 0;

function isTypingInFormField(target = null) {
  const check = (el) => {
    if (!el || el === playerNameInput) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  };
  if (check(target) || check(document.activeElement)) return true;
  const sugM = document.getElementById('suggestionModal');
  if (sugM && !sugM.classList.contains('hidden')) return true;
  const mpM = document.getElementById('multiplayerModal');
  if (mpM && !mpM.classList.contains('hidden')) return true;
  const trucoM = document.getElementById('trucoModal');
  if (trucoM && !trucoM.classList.contains('hidden')) return true;
  const taskWrap = document.getElementById('devTaskFormWrap');
  if (taskWrap && !taskWrap.classList.contains('hidden')) return true;
  return false;
}

function getActiveMenuEntry() {
  if (!riverStoryOverlay.classList.contains('hidden')) return null;
  if (isTypingInFormField()) return null;
  for (const entry of MENU_OVERLAY_PRIORITY) {
    if (entry.el && !entry.el.classList.contains('hidden')) {
      return entry;
    }
  }
  return null;
}

function getFocusableButtons(overlayEl) {
  if (!overlayEl) return [];
  return Array.from(overlayEl.querySelectorAll('button')).filter(
    (btn) => !btn.disabled && !btn.classList.contains('hidden') && btn.offsetParent !== null
  );
}

function updateMenuFocusVisual(scrollIntoView = false) {
  document.querySelectorAll('.ui-focus').forEach((el) => el.classList.remove('ui-focus'));
  const entry = getActiveMenuEntry();
  if (!entry) {
    activeUiOverlayEl = null;
    return null;
  }
  const buttons = getFocusableButtons(entry.el);
  if (buttons.length === 0) return null;
  if (activeUiOverlayEl !== entry.el) {
    activeUiOverlayEl = entry.el;
    // Ao abrir um menu, prioriza o botão principal (.btn-primary) ou o primeiro botão
    const primaryIdx = buttons.findIndex((b) => b.classList.contains('btn-primary'));
    activeUiFocusIndex = primaryIdx >= 0 ? primaryIdx : 0;
  } else {
    activeUiFocusIndex = ((activeUiFocusIndex % buttons.length) + buttons.length) % buttons.length;
  }
  const target = buttons[activeUiFocusIndex];
  if (target) {
    target.classList.add('ui-focus');
    if (scrollIntoView) {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
  return { entry, buttons, target };
}

function moveMenuFocus(step) {
  const entry = getActiveMenuEntry();
  if (!entry) return false;
  const buttons = getFocusableButtons(entry.el);
  if (buttons.length === 0) return false;
  if (activeUiOverlayEl !== entry.el) {
    activeUiOverlayEl = entry.el;
    activeUiFocusIndex = 0;
  } else {
    activeUiFocusIndex = (activeUiFocusIndex + step + buttons.length) % buttons.length;
  }
  updateMenuFocusVisual(true);
  return true;
}

function confirmMenuFocus() {
  const state = updateMenuFocusVisual(false);
  if (!state || !state.target) return false;
  state.target.click();
  window.setTimeout(() => updateMenuFocusVisual(false), 30);
  return true;
}

function cancelMenuOverlay() {
  const entry = getActiveMenuEntry();
  if (!entry || !entry.closeBtn) return false;
  entry.closeBtn.click();
  window.setTimeout(() => updateMenuFocusVisual(false), 30);
  return true;
}

window.addEventListener('keydown', (e) => {
  // 1. Telas de Storyboard/História: Q = Próximo, E = Pular
  if (!riverStoryOverlay.classList.contains('hidden')) {
    if (e.code === 'KeyQ' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      if (!btnRiverStoryNext.classList.contains('hidden')) {
        btnRiverStoryNext.click();
      } else if (!btnRiverStoryStart.classList.contains('hidden')) {
        btnRiverStoryStart.click();
      }
    } else if (e.code === 'KeyE') {
      e.preventDefault();
      btnRiverStorySkip.click();
    }
    return;
  }

  // 2. Menus e Modais: Setas movem o foco, Q/Enter/Espaço confirmam, E fecha modal
  if (isTypingInFormField(e.target)) return;
  const isTypingName = document.activeElement === playerNameInput;
  const entry = getActiveMenuEntry();
  if (!entry) return;

  if (e.code === 'ArrowRight' || e.code === 'ArrowDown') {
    if (isTypingName && e.code === 'ArrowRight') return;
    if (isTypingName) playerNameInput.blur();
    e.preventDefault();
    moveMenuFocus(1);
  } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') {
    if (isTypingName && e.code === 'ArrowLeft') return;
    if (isTypingName) playerNameInput.blur();
    e.preventDefault();
    moveMenuFocus(-1);
  } else if (!isTypingName && (e.code === 'KeyQ' || e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    confirmMenuFocus();
  } else if (!isTypingName && e.code === 'KeyE') {
    if (cancelMenuOverlay()) e.preventDefault();
  }
});

let prevUiGpDir = 0;
let uiGpRepeatTimer = 0;
let prevUiGpConfirm = false;
let prevUiGpCancel = false;
let prevTrucoGp = { a: false, b: false, x: false, y: false, exit: false };
let prevVoiceGpR2 = false;
let lastUiGpTime = performance.now();

function pollMenuAndStoryGamepad(now) {
  const dt = Math.min(0.1, (now - lastUiGpTime) / 1000);
  lastUiGpTime = now;

  const pads = navigator.getGamepads ? navigator.getGamepads() || [] : [];
  let dir = 0;
  let confirmNow = false;
  let cancelNow = false;
  let handNow = false;
  let batonNow = false;
  let gpA = false;
  let gpB = false;
  let gpX = false;
  let gpY = false;
  let gpExit = false;
  let gpR2 = false;

  for (const gp of pads) {
    if (!gp) continue;
    const axX = gp.axes?.[0] ?? 0;
    const axY = gp.axes?.[1] ?? 0;
    const b = (idx) => Boolean(gp.buttons?.[idx]?.pressed);
    if (b(14) || axX < -0.45 || b(12) || axY < -0.45) dir = -1;
    else if (b(15) || axX > 0.45 || b(13) || axY > 0.45) dir = 1;
    if (b(0) || b(3)) confirmNow = true; // A ou Y (Mãozinha)
    if (b(1) || b(2)) cancelNow = true;  // B ou X (Porrete)
    if (b(3)) handNow = true;
    if (b(2)) batonNow = true;
    if (b(0)) gpA = true;
    if (b(1)) gpB = true;
    if (b(2)) gpX = true;
    if (b(3)) gpY = true;
    if (b(8) || b(9)) gpExit = true;
    if (b(7) || (gp.buttons?.[7]?.value ?? 0) > 0.5) gpR2 = true;
  }

  if (gpR2 && !prevVoiceGpR2 && mpClient?.room && mpClient.room.inGame) {
    handleVoiceToggleClick();
  }

  const trucoOpen = Boolean(trucoModal && !trucoModal.classList.contains('hidden'));
  if (trucoOpen) {
    if (gpExit && !prevTrucoGp.exit) handleTrucoAction('exit');
    else if (gpA && !prevTrucoGp.a) handleTrucoAction('truco');
    else if (gpY && !prevTrucoGp.y) handleTrucoAction('card1');
    else if (gpB && !prevTrucoGp.b) handleTrucoAction('card2');
    else if (gpX && !prevTrucoGp.x) handleTrucoAction('card3');
  } else if (!riverStoryOverlay.classList.contains('hidden')) {
    if ((handNow || confirmNow) && !prevUiGpConfirm) {
      if (!btnRiverStoryNext.classList.contains('hidden')) btnRiverStoryNext.click();
      else if (!btnRiverStoryStart.classList.contains('hidden')) btnRiverStoryStart.click();
    } else if ((batonNow || cancelNow) && !prevUiGpCancel) {
      btnRiverStorySkip.click();
    }
  } else if (getActiveMenuEntry()) {
    if (activeUiOverlayEl !== getActiveMenuEntry().el) {
      updateMenuFocusVisual(false);
    }
    if (dir !== 0) {
      if (dir !== prevUiGpDir) {
        moveMenuFocus(dir);
        uiGpRepeatTimer = 0.28;
      } else {
        uiGpRepeatTimer -= dt;
        if (uiGpRepeatTimer <= 0) {
          moveMenuFocus(dir);
          uiGpRepeatTimer = 0.14;
        }
      }
    }
    if (confirmNow && !prevUiGpConfirm) {
      if (document.activeElement === playerNameInput) playerNameInput.blur();
      confirmMenuFocus();
    } else if (cancelNow && !prevUiGpCancel) {
      cancelMenuOverlay();
    }
  } else if (activeUiOverlayEl) {
    document.querySelectorAll('.ui-focus').forEach((el) => el.classList.remove('ui-focus'));
    activeUiOverlayEl = null;
  }

  prevUiGpDir = dir;
  prevUiGpConfirm = confirmNow;
  prevUiGpCancel = cancelNow;
  prevTrucoGp = { a: gpA, b: gpB, x: gpX, y: gpY, exit: gpExit };
  prevVoiceGpR2 = gpR2;
  window.requestAnimationFrame(pollMenuAndStoryGamepad);
}
window.requestAnimationFrame(pollMenuAndStoryGamepad);

const PHASE_GUIDE_DATA = [
  {
    title: '🏠 Fase 1 — Jardim Europa (Dia • Normal)',
    desc: 'Recolha o lixo das 15 lixeiras sujas com a Mãozinha (Q/✋). Encontre Dorivaa (Casa 1), Milena (Casa 4 — clique nela para dar um beijo na bochecha!) e Hiago (Casa 30) enquanto enfrenta Capivaras. No final, o Zelador Pedro entra avisando sobre a rua perigosa!',
    tip: 'Macete: Use o Pé (W/🦶) de perto nas Capivaras para transformá-las em Anjo 😇 e ganhar Moedas da Capivara! O Pum (Z/💨) faz várias fugirem e desmaiarem de uma vez!'
  },
  {
    title: '🌙 Fase 2 — Jardim Juçara II (Noite c/ Cometa, OVNI & Gangsters) + Chefão Fábio',
    desc: 'Sempre à noite, com cometa, nave espacial com ET na janela e metade dos ladrões vestidos de Gangster todo preto fumando cigarro! Cumprimente Dani (Casa 14), Guina (Casa 15), Nato (Casa 17) e Karina (Casa 25). No final, lute contra o Chefão Fábio no Salão de Festas (5 golpes) para ganhar a Metralhadora AK-47 com 50 balas (Botão 🔫 / Tecla R)!',
    tip: 'Macete: Clique/aperte Q no Guina (cerveja 🍺) ou no Nato (salgadinho 🥨) para segurar o item na mão e aperte Q/✋ novamente quando quiser arremessar — ambos matam Capivara e Ladrão!'
  },
  {
    title: '❄️ Fase 3 — Jardim Europa (Dia • Inverno)',
    desc: 'O Jardim Europa amanhece no clima de Inverno com neve! Já equipado com a Metralhadora AK-47, limpe novamente as 15 casas enfrentando as Capivaras mais rápidas.',
    tip: 'Macete: Use o Slot 1 (Botão 🔫 / Tecla R / L1) para eliminar inimigos à distância com a AK-47!'
  },
  {
    title: '🎃 Fase 4 — Jardim Juçara II (Noite • Halloween) + Chefão TomTom',
    desc: 'Noite de Halloween no Jardim Juçara II! Após recolher as 15 lixeiras, enfrente o Chefão TomTom na área da piscina! Pule as canecas de cloro (Espaço / ▲ PULO) e derrote-o com 5 golpes para ganhar um abraço do Rodolfilho e desbloquear 5 Granadas (Botão 💣 / Tecla T)!',
    tip: 'Macete: Guarde seus 5 puns (Z/💨) — eles também tiram vida dos chefões Fábio, TomTom, Barba, Rato-Aranha e Urso de Cachecol Rosa!'
  },
  {
    title: '🎄 Fase 5 — Entrega de Natal na Portaria (Contra o Tempo)',
    desc: 'Em pleno clima de Natal (com o Papai Noel e suas renas passando no céu!), atravesse o condomínio inteiro (30 casas) antes do tempo acabar para pegar o pacote amarelo na Portaria! Pule as bolas quicando (Espaço / ▲ PULO) e pare as crianças de bicicleta e as 4 vacas malhadas.',
    tip: 'Macete: Use a Mãozinha (Q/✋) para parar rapidamente crianças de bicicleta e vacas malhadas ganhando pontos extras sem perder tempo!'
  },
  {
    title: '📲 Fase 6 — Sala do Armário de Encomendas (1ª Pessoa)',
    desc: 'Dentro da sala do Armário Inteligente (18 portas pequenas, médias e grandes, tela digital e leitor de QR Code), passe a mira no QR Code para destravar e clique nas portas cujo LED verde acender para pegar 12 encomendas!',
    tip: 'Macete: Fique de olho no número da porta que aparece na Tela Digital central e mova a mira rapidamente (mouse, toque ou setas + Q)!'
  },
  {
    title: '🚣 Fase 7 — Aventura no Rio + Chefão Barba',
    desc: 'Pirulito e Rodolfilho navegam de caiaque pelo rio atrás do condomínio (pulo desativado). Desvie das pedras, ouça os patos ("Quá quá!"), colete 30 pedras de ouro e enfrente Jacarés, Cobras e o Chefão Barba (5 golpes)!',
    tip: 'Macete: Aperte a Mãozinha (Q/✋) várias vezes para remar muito mais rápido e pegar ouro! Use o Porrete (E/🏏) nos Jacarés e Cobras.'
  },
  {
    title: '🕷️ Fase 8 — A Casa do Rato-Aranha + Chefão Rato-Aranha',
    desc: 'Dentro da casa bagunçada da vizinha do Skincare ("Chegou meu skincare!!"), recolha 22 bagunças (latas, baldes e salgadinhos) com a Mãozinha (Q/✋) e depois desça ao esgoto para enfrentar o Chefão Rato-Aranha!',
    tip: 'Macete: Desvie das teias e use Pé (W), Porrete (E), Pum (Z/💨) ou armas da Mochila (R/T) para derrotar o Rato-Aranha!'
  },
  {
    title: '🧹 Fase 9 — A Lareira do Luiz Felipe (2 Minutos)',
    desc: 'Um temporal alaga a casa do Luiz Felipe pela lareira! Pegue o rodo com a Mãozinha (Q/✋) perto do Luiz Felipe e resista por 2 minutos enxugando as poças d\'água e espantando os passarinhos que caem da chaminé.',
    tip: 'Macete: Atenção aos limites! Se acumularem 3 poças d\'água ou 4 passarinhos na sala ao mesmo tempo, a fase recomeça!'
  },
  {
    title: '🐶 Fase 10 — A Procura da Lua! (São João 🎆) + Chefão Mingau 3D',
    desc: 'Em clima de Festa de São João no Jardim Europa, pergunte aos 4 moradores (Mãozinha Q/✋) e clique na Lua quando ela espiar atrás das casas (+50 Moedas Capivara). Depois, no Escritório, enfrente o Chefão Mingau 3D (mestre de capoeira — 5 golpes) para conquistar a Chave Secreta do Rio!',
    tip: 'Macete: Contra o Mingau, todos os golpes e armas funcionam (Q, W, E, Z, R e T) — pule a onda dourada quando ele anunciar o golpe de capoeira!'
  },
  {
    title: '🐱 Fase 11 — Procura Meu Gato! (Tempestade ⛈️)',
    desc: 'Debaixo de chuva forte e trovões, a gatinha da Manu foge da Casa 23! Converse com os vizinhos pelas 30 casas (fique atento à pista do Mário!) até resgatar a gatinha na Casa 25 da Karina.',
    tip: 'Macete: Use a Mãozinha (Q/✋) perto dos vizinhos e da gatinha na Casa 25 para pegá-la no colo e devolvê-la para a Manu!'
  },
  {
    title: '💧 Fase 12 — Casa de Máquinas da Piscina (Tempestade ⛈️)',
    desc: 'A chuva está inundando a Casa de Máquinas da Piscina! Ajude o Guina bombeando a água com a mangueira até zerar (0%) sem deixar atingir 100%, desviando dos bichos da tempestade.',
    tip: 'Macete: Aperte a Mãozinha (Q/✋) rapidamente para bombear a água mais depressa e use Pé (W) ou Porrete (E) nos bichos!'
  },
  {
    title: '🚲 Fase 13 — Trilha de Bike na Floresta + Chefão Urso & Final com Vídeo!',
    desc: 'Pirulito pedala sua bike amarela pela floresta! Pule buracos e pedras (Espaço / ▲ PULO — 3 batidas amassam a roda!), desvie do cocô das corujas, pegue 30 diamantes (Q/✋) e vença o Urso Grande de Cachecol Rosa na Caverna (5 golpes) para assistir à história final na Casa 4 e o vídeo oficial de encerramento!',
    tip: 'Macete: Na Caverna contra o Chefão Urso, TODOS os golpes funcionam (Mão Q, Pé W, Porrete E, Pum Z/💨, Slot 1 R e Slot 2 T)!'
  }
];

function openGuideModal() {
  guideBody.innerHTML = PHASE_GUIDE_DATA.map(
    (item) => `
      <div class="guide-phase">
        <h3>${item.title}</h3>
        <div>${item.desc}</div>
        <div class="guide-tip">💡 ${item.tip}</div>
      </div>
    `
  ).join('');
  guideModal.classList.remove('hidden');
}

btnOpenGuide.addEventListener('click', openGuideModal);
btnCloseGuide.addEventListener('click', () => guideModal.classList.add('hidden'));

const DEV_STAGE_OPTIONS = [
  { label: '🏠 Fase 1: Jardim Europa (Normal)', stage: 1, boss: false, cls: '' },
  { label: '🛸 Fase 2: Jd. Juçara II (Noite/OVNI)', stage: 2, boss: false, cls: '' },
  { label: '🥊 Boss 1: Chefão Fábio', stage: 2, boss: true, cls: 'boss' },
  { label: '❄️ Fase 3: Jardim Europa (Inverno)', stage: 3, boss: false, cls: 'season' },
  { label: '🎃 Fase 4: Jd. Juçara II (Halloween)', stage: 4, boss: false, cls: 'season' },
  { label: '🏊 Boss 2: Chefão TomTom', stage: 4, boss: true, cls: 'boss' },
  { label: '🎄 Fase 5: Entrega na Portaria (Natal)', stage: 5, boss: false, cls: 'season' },
  { label: '📲 Fase 6: Armário de Encomendas (1ªP)', stage: 6, boss: false, cls: 'season' },
  { label: '🚣 Fase 7: Aventura no Rio', stage: 7, boss: false, cls: '' },
  { label: '🧢 Boss 3: Chefão Barba', stage: 7, boss: true, cls: 'boss' },
  { label: '🕷️ Fase 8: Casa do Rato-Aranha', stage: 8, boss: false, cls: '' },
  { label: '🐀 Boss 4: Chefão Rato-Aranha', stage: 8, boss: true, cls: 'boss' },
  { label: '🔥 Fase 9: Lareira do Luiz Felipe', stage: 9, boss: false, cls: 'season' },
  { label: '🐶 Fase 10: A Procura da Lua! (São João)', stage: 10, boss: false, cls: 'season' },
  { label: '🥋 Boss 5: Chefão Mingau (Escritório)', stage: 10, boss: true, cls: 'boss' },
  { label: '🐱 Fase 11: Procura Meu Gato!', stage: 11, boss: false, cls: 'season' },
  { label: '💧 Fase 12: Casa de Máquinas (Piscina)', stage: 12, boss: false, cls: 'season' },
  { label: '🚲 Fase 13: Trilha de Bike (Final)', stage: 13, boss: false, cls: '' },
  { label: '🐻 Boss Final: Urso Cachecol Rosa', stage: 13, boss: true, cls: 'boss' },
  { label: '🎬 Final: Cards Casa 4 + Vídeo', stage: 13, ending: true, cls: 'season' }
];

function openDevStageModal() {
  if (devForceBirthdaysToggle) {
    devForceBirthdaysToggle.checked = Boolean(engine.forceAllBirthdays);
  }
  devStageGrid.innerHTML = DEV_STAGE_OPTIONS.map(
    (opt, idx) =>
      `<button type="button" class="dev-stage-btn ${opt.cls}" data-idx="${idx}">${opt.label}</button>`
  ).join('');

  devStageGrid.querySelectorAll('.dev-stage-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const opt = DEV_STAGE_OPTIONS[Number(btn.dataset.idx)];
      const name = playerNameInput.value.trim() || currentPlayerName || 'Dev';
      currentPlayerName = name;
      devStageModal.classList.add('hidden');
      menuOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      gameOverOverlay.classList.add('hidden');
      wastedOverlay.classList.add('hidden');
      stageClearOverlay.classList.add('hidden');
      tutorialOverlay.classList.add('hidden');
      if (opt.ending) {
        engine.playerName = name;
        engine.stageNumber = 9;
        engine.state = 'campaignEnd';
        engine.audio.stopMusic();
        hud.classList.add('hidden');
        pendingFinalResult = engine.getRankingPayload();
        openStoryModal('ending');
        return;
      }
      hud.classList.remove('hidden');
      engine.jumpToStage(opt.stage, opt.boss, name);
    });
  });

  devStageModal.classList.remove('hidden');
  loadDevTasks();
}

btnCloseDevModal.addEventListener('click', () => devStageModal.classList.add('hidden'));

// ==================== TAREFAS DEV (Ctrl+Shift+5 -> external/pirulito/tarefas.json) ====================
const btnToggleDevTaskForm = document.getElementById('btnToggleDevTaskForm');
const devTaskFormWrap = document.getElementById('devTaskFormWrap');
const devTaskFormTitle = document.getElementById('devTaskFormTitle');
const devTaskForm = document.getElementById('devTaskForm');
const devTaskEditId = document.getElementById('devTaskEditId');
const devTaskSubject = document.getElementById('devTaskSubject');
const devTaskCategory = document.getElementById('devTaskCategory');
const devTaskDescription = document.getElementById('devTaskDescription');
const devTaskFormStatus = document.getElementById('devTaskFormStatus');
const btnDevTaskSubmit = document.getElementById('btnDevTaskSubmit');
const btnDevTaskCancel = document.getElementById('btnDevTaskCancel');
const devTasksSelectAll = document.getElementById('devTasksSelectAll');
const devTasksTableBody = document.getElementById('devTasksTableBody');
const devTasksSyncInfo = document.getElementById('devTasksSyncInfo');
const btnExportDevTasks = document.getElementById('btnExportDevTasks');

let devTasksCache = [];

function formatTaskDateTime(iso) {
  if (!iso) return '-';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dt);
}

function getCategoryBadgeClass(cat) {
  if (cat === 'Bug') return 'bug';
  if (cat === 'Inovação') return 'inovacao';
  return 'nova';
}

function resetDevTaskForm(hideAfter = false) {
  if (devTaskEditId) devTaskEditId.value = '';
  if (devTaskSubject) devTaskSubject.value = '';
  if (devTaskCategory) devTaskCategory.value = 'Nova';
  if (devTaskDescription) devTaskDescription.value = '';
  if (devTaskFormTitle) devTaskFormTitle.textContent = '📝 Nova Tarefa / Demanda';
  if (btnDevTaskSubmit) btnDevTaskSubmit.textContent = '📨 Enviar';
  if (devTaskFormStatus) devTaskFormStatus.textContent = '';
  if (hideAfter && devTaskFormWrap) devTaskFormWrap.classList.add('hidden');
}

function renderDevTasksTable(tasks) {
  devTasksCache = Array.isArray(tasks) ? tasks : [];
  const selectedCount = devTasksCache.filter((t) => Boolean(t.selected)).length;
  if (devTasksSyncInfo) {
    devTasksSyncInfo.textContent = `${selectedCount} selecionada(s) em external\\pirulito\\tarefas.json`;
  }
  if (devTasksSelectAll) {
    devTasksSelectAll.checked = devTasksCache.length > 0 && selectedCount === devTasksCache.length;
    devTasksSelectAll.indeterminate = selectedCount > 0 && selectedCount < devTasksCache.length;
  }
  if (!devTasksTableBody) return;
  if (devTasksCache.length === 0) {
    devTasksTableBody.innerHTML = '<tr><td colspan="7">Nenhuma tarefa cadastrada ainda.</td></tr>';
    return;
  }

  devTasksTableBody.innerHTML = devTasksCache
    .map((task) => {
      const badgeCls = getCategoryBadgeClass(task.category);
      return `
        <tr>
          <td class="col-check">
            <input type="checkbox" class="dev-task-check" data-id="${task.id}" ${task.selected ? 'checked' : ''} />
          </td>
          <td class="col-actions">
            <button type="button" class="task-icon-btn btn-edit-task" data-id="${task.id}" title="Alterar">✏️</button>
            <button type="button" class="task-icon-btn danger btn-del-task" data-id="${task.id}" title="Excluir">🗑️</button>
          </td>
          <td class="col-date">${escapeHtml(formatTaskDateTime(task.created_at))}</td>
          <td><strong>${escapeHtml(task.subject)}</strong></td>
          <td class="col-cat"><span class="task-badge ${badgeCls}">${escapeHtml(task.category)}</span></td>
          <td>${escapeHtml(task.description)}</td>
          <td class="col-date">${escapeHtml(task.remote_ip || '-')}</td>
        </tr>
      `;
    })
    .join('');

  devTasksTableBody.querySelectorAll('.dev-task-check').forEach((chk) => {
    chk.addEventListener('change', async () => {
      const id = Number(chk.dataset.id);
      try {
        const res = await fetch(`/api/dev-tasks/${id}/select`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selected: chk.checked })
        });
        if (!res.ok) throw new Error('Falha ao selecionar tarefa');
        const data = await res.json();
        renderDevTasksTable(data.tasks || []);
      } catch {
        chk.checked = !chk.checked;
      }
    });
  });

  devTasksTableBody.querySelectorAll('.btn-edit-task').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const task = devTasksCache.find((t) => t.id === id);
      if (!task || !devTaskFormWrap) return;
      devTaskEditId.value = String(task.id);
      devTaskSubject.value = task.subject || '';
      devTaskCategory.value = task.category || 'Nova';
      devTaskDescription.value = task.description || '';
      devTaskFormTitle.textContent = `✏️ Alterar Tarefa #${task.id}`;
      btnDevTaskSubmit.textContent = '💾 Salvar Alteração';
      devTaskFormStatus.textContent = '';
      devTaskFormWrap.classList.remove('hidden');
      devTaskSubject.focus();
    });
  });

  devTasksTableBody.querySelectorAll('.btn-del-task').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id);
      const task = devTasksCache.find((t) => t.id === id);
      if (!window.confirm(`Excluir a tarefa "${task?.subject || `#${id}`}"?`)) return;
      try {
        const res = await fetch(`/api/dev-tasks/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Falha ao excluir tarefa');
        const data = await res.json();
        renderDevTasksTable(data.tasks || []);
      } catch {
        if (devTaskFormStatus) devTaskFormStatus.textContent = 'Erro ao excluir tarefa.';
      }
    });
  });
}

async function loadDevTasks() {
  if (!devTasksTableBody) return;
  devTasksTableBody.innerHTML = '<tr><td colspan="7">Carregando tarefas...</td></tr>';
  try {
    const res = await fetch('/api/dev-tasks');
    if (!res.ok) throw new Error('Falha ao carregar tarefas');
    const data = await res.json();
    renderDevTasksTable(data.tasks || []);
  } catch {
    devTasksTableBody.innerHTML = '<tr><td colspan="7">Erro ao carregar tarefas do servidor.</td></tr>';
  }
}

if (btnExportDevTasks) {
  btnExportDevTasks.addEventListener('click', async () => {
    btnExportDevTasks.disabled = true;
    try {
      const res = await fetch('/api/dev-tasks/export', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao exportar tarefas');
      const total = data.payload?.totalSelecionadas ?? 0;
      if (devTasksSyncInfo) {
        devTasksSyncInfo.textContent = `✅ ${total} tarefa(s) exportada(s) em external\\pirulito\\tarefas.json`;
      }
    } catch (err) {
      if (devTasksSyncInfo) devTasksSyncInfo.textContent = err.message || 'Erro ao exportar tarefas.json';
    } finally {
      btnExportDevTasks.disabled = false;
    }
  });
}

if (btnToggleDevTaskForm && devTaskFormWrap) {
  btnToggleDevTaskForm.addEventListener('click', () => {
    const willOpen = devTaskFormWrap.classList.contains('hidden');
    resetDevTaskForm(false);
    devTaskFormWrap.classList.toggle('hidden', !willOpen);
    if (willOpen && devTaskSubject) devTaskSubject.focus();
  });
}

if (btnDevTaskCancel) {
  btnDevTaskCancel.addEventListener('click', () => resetDevTaskForm(true));
}

if (devTasksSelectAll) {
  devTasksSelectAll.addEventListener('change', async () => {
    const targetVal = devTasksSelectAll.checked;
    try {
      const res = await fetch('/api/dev-tasks/select-all', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selected: targetVal })
      });
      if (!res.ok) throw new Error('Falha ao atualizar seleção');
      const data = await res.json();
      renderDevTasksTable(data.tasks || []);
    } catch {
      devTasksSelectAll.checked = !targetVal;
    }
  });
}

if (devTaskForm) {
  devTaskForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const editId = Number(devTaskEditId?.value || 0);
    const subject = (devTaskSubject?.value || '').trim();
    const category = devTaskCategory?.value || 'Nova';
    const description = (devTaskDescription?.value || '').trim();
    if (!subject || !description) {
      if (devTaskFormStatus) devTaskFormStatus.textContent = 'Preencha assunto e descrição.';
      return;
    }
    if (btnDevTaskSubmit) btnDevTaskSubmit.disabled = true;
    if (devTaskFormStatus) devTaskFormStatus.textContent = 'Salvando...';
    try {
      const url = editId > 0 ? `/api/dev-tasks/${editId}` : '/api/dev-tasks';
      const method = editId > 0 ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, category, description })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar tarefa');
      renderDevTasksTable(data.tasks || []);
      resetDevTaskForm(true);
    } catch (err) {
      if (devTaskFormStatus) devTaskFormStatus.textContent = err.message || 'Erro ao salvar tarefa.';
    } finally {
      if (btnDevTaskSubmit) btnDevTaskSubmit.disabled = false;
    }
  });
}

// ==================== SUGESTÕES NA TELA DE PAUSA (external/pirulito/sugestoes.json) ====================
const btnOpenSuggestion = document.getElementById('btnOpenSuggestion');
const suggestionModal = document.getElementById('suggestionModal');
const suggestionUserName = document.getElementById('suggestionUserName');
const suggestionForm = document.getElementById('suggestionForm');
const suggestionSubject = document.getElementById('suggestionSubject');
const suggestionDescription = document.getElementById('suggestionDescription');
const suggestionStatus = document.getElementById('suggestionStatus');
const btnSubmitSuggestion = document.getElementById('btnSubmitSuggestion');
const btnCloseSuggestion = document.getElementById('btnCloseSuggestion');

if (btnOpenSuggestion && suggestionModal) {
  btnOpenSuggestion.addEventListener('click', () => {
    const user = (playerNameInput?.value || currentPlayerName || engine?.playerName || 'Anônimo').trim() || 'Anônimo';
    if (suggestionUserName) suggestionUserName.textContent = user;
    if (suggestionSubject) suggestionSubject.value = '';
    if (suggestionDescription) suggestionDescription.value = '';
    if (suggestionStatus) suggestionStatus.textContent = '';
    suggestionModal.classList.remove('hidden');
    if (suggestionSubject) suggestionSubject.focus();
  });
}

if (btnCloseSuggestion && suggestionModal) {
  btnCloseSuggestion.addEventListener('click', () => {
    suggestionModal.classList.add('hidden');
  });
}

if (suggestionForm) {
  suggestionForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const playerName = (playerNameInput?.value || currentPlayerName || engine?.playerName || 'Anônimo').trim() || 'Anônimo';
    const subject = (suggestionSubject?.value || '').trim();
    const description = (suggestionDescription?.value || '').trim();
    if (!subject || !description) {
      if (suggestionStatus) suggestionStatus.textContent = 'Preencha assunto e descrição.';
      return;
    }
    if (btnSubmitSuggestion) btnSubmitSuggestion.disabled = true;
    if (suggestionStatus) suggestionStatus.textContent = 'Enviando sugestão...';
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName, subject, description })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao enviar sugestão');
      if (suggestionStatus) suggestionStatus.textContent = '✅ Sugestão salva com sucesso! Obrigado!';
      if (suggestionSubject) suggestionSubject.value = '';
      if (suggestionDescription) suggestionDescription.value = '';
    } catch (err) {
      if (suggestionStatus) suggestionStatus.textContent = err.message || 'Erro ao enviar sugestão.';
    } finally {
      if (btnSubmitSuggestion) btnSubmitSuggestion.disabled = false;
    }
  });
}

if (devForceBirthdaysToggle) {
  devForceBirthdaysToggle.addEventListener('change', () => {
    engine.setForceAllBirthdays(devForceBirthdaysToggle.checked);
  });
}

// Pausa o iframe da Jukebox (YouTube) apenas quando a aba fica oculta, sem perder a faixa ativa da sala multiplayer
function pauseJukeboxIframeWhenHidden() {
  if (barMazolaJukeboxFrame && activeJukeboxEmbedId) {
    barMazolaJukeboxFrame.removeAttribute('src');
    activeJukeboxEmbedId = null;
  }
}
window.addEventListener('pagehide', pauseJukeboxIframeWhenHidden);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseJukeboxIframeWhenHidden();
  } else if (engine && engine.state === 'playing') {
    engine.emitHud();
  }
});
window.addEventListener('focus', () => {
  if (engine && engine.state === 'playing') {
    engine.emitHud();
  }
});

// Atalho Mobile/PC: tocar/clicar 5x seguidas no título "ESC / PAUSA" abre a janela de atalhos de fases
const pauseTitleTag = document.getElementById('pauseTitleTag');
if (pauseTitleTag) {
  let pauseTagTaps = 0;
  let pauseTagResetTimer = null;
  pauseTitleTag.addEventListener('click', (e) => {
    e.preventDefault();
    pauseTagTaps += 1;
    if (pauseTagResetTimer) clearTimeout(pauseTagResetTimer);
    if (pauseTagTaps >= 5) {
      pauseTagTaps = 0;
      pauseTagResetTimer = null;
      openDevStageModal();
      return;
    }
    pauseTagResetTimer = setTimeout(() => {
      pauseTagTaps = 0;
      pauseTagResetTimer = null;
    }, 2200);
  });
}

if (currentPlayerName) {
  refreshSavedGameIndicator(currentPlayerName);
  loadPlayerBirthdayProfile(currentPlayerName);
}

maybeShowNewStageCardsOnEntry();

// ==================== MULTIPLAYER COOPERATIVO (ATÉ 4 POR SALA) ====================
const btnOpenMultiplayerMenu = document.getElementById('btnOpenMultiplayerMenu');
const btnOpenMultiplayerPause = document.getElementById('btnOpenMultiplayerPause');
const btnHudVoiceToggle = document.getElementById('btnHudVoiceToggle');
const btnHudChatNotify = document.getElementById('btnHudChatNotify');
const hudUnreadBadge = document.getElementById('hudUnreadBadge');
const menuUnreadBadge = document.getElementById('menuUnreadBadge');
const pauseUnreadBadge = document.getElementById('pauseUnreadBadge');
const mpHudStrip = document.getElementById('mpHudStrip');
const menuOnlineCount = document.getElementById('menuOnlineCount');
const pauseOnlineCount = document.getElementById('pauseOnlineCount');
const multiplayerModal = document.getElementById('multiplayerModal');
const btnCloseMultiplayer = document.getElementById('btnCloseMultiplayer');
const mpStatusBar = document.getElementById('mpStatusBar');
const mpOnlineModalCount = document.getElementById('mpOnlineModalCount');
const mpOnlineList = document.getElementById('mpOnlineList');
const mpNoRoomBox = document.getElementById('mpNoRoomBox');
const mpRoomBox = document.getElementById('mpRoomBox');
const mpRoomHostLabel = document.getElementById('mpRoomHostLabel');
const mpRoomCountLabel = document.getElementById('mpRoomCountLabel');
const mpRoomMembers = document.getElementById('mpRoomMembers');
const mpStageSelect = document.getElementById('mpStageSelect');
const mpCreateDifficultySelect = document.getElementById('mpCreateDifficultySelect');
const mpDifficultySelect = document.getElementById('mpDifficultySelect');
const btnMpCreateRoom = document.getElementById('btnMpCreateRoom');
const btnMpReady = document.getElementById('btnMpReady');
const btnMpStartMatch = document.getElementById('btnMpStartMatch');
const btnMpLeaveRoom = document.getElementById('btnMpLeaveRoom');
const btnMpChatGlobal = document.getElementById('btnMpChatGlobal');
const btnMpChatRoom = document.getElementById('btnMpChatRoom');
const mpChatMessages = document.getElementById('mpChatMessages');
const mpChatForm = document.getElementById('mpChatForm');
const mpChatInput = document.getElementById('mpChatInput');
const mpInviteToast = document.getElementById('mpInviteToast');
const mpInviteToastText = document.getElementById('mpInviteToastText');
const btnAcceptMpInvite = document.getElementById('btnAcceptMpInvite');
const btnDeclineMpInvite = document.getElementById('btnDeclineMpInvite');
const mpCountdownBanner = document.getElementById('mpCountdownBanner');

// Modal Truco Paulista 2x2
const trucoModal = document.getElementById('trucoModal');
const trucoScoreA = document.getElementById('trucoScoreA');
const trucoScoreB = document.getElementById('trucoScoreB');
const trucoViraLabel = document.getElementById('trucoViraLabel');
const trucoManilhaLabel = document.getElementById('trucoManilhaLabel');
const trucoBetLabel = document.getElementById('trucoBetLabel');
const trucoStatusText = document.getElementById('trucoStatusText');
const trucoWaitingBox = document.getElementById('trucoWaitingBox');
const trucoTableGrid = document.getElementById('trucoTableGrid');
const trucoSeatTop = document.getElementById('trucoSeatTop');
const trucoSeatLeft = document.getElementById('trucoSeatLeft');
const trucoSeatRight = document.getElementById('trucoSeatRight');
const trucoSeatBottom = document.getElementById('trucoSeatBottom');
const trucoCenterFelt = document.getElementById('trucoCenterFelt');
const trucoMyHand = document.getElementById('trucoMyHand');
const btnTrucoStartBots = document.getElementById('btnTrucoStartBots');
const btnTrucoCall = document.getElementById('btnTrucoCall');
const btnTrucoAccept = document.getElementById('btnTrucoAccept');
const btnTrucoRaise = document.getElementById('btnTrucoRaise');
const btnTrucoFold = document.getElementById('btnTrucoFold');
const btnTrucoNewMatch = document.getElementById('btnTrucoNewMatch');
const btnTrucoLeave = document.getElementById('btnTrucoLeave');
const btnTrucoCloseTop = document.getElementById('btnTrucoCloseTop');

let activeMpChatScope = 'global';
let mpGlobalMessages = [];
let mpRoomMessages = [];
let pendingMpInvite = null;
let mpInvitePausedGame = false;
let mpCountdownHideTimer = null;
let mpUnreadChatCount = 0;
const mpSpeakingIds = new Set();

function updateVoiceButtonUi(state = null) {
  if (!btnHudVoiceToggle) return;
  const inMpGame = Boolean(mpClient?.room && mpClient.room.inGame);
  btnHudVoiceToggle.classList.toggle('hidden', !inMpGame);
  if (!inMpGame) return;
  const st = state || {
    active: Boolean(voiceManager?.active),
    muted: Boolean(voiceManager?.muted),
    speaking: Boolean(voiceManager?.localSpeaking)
  };
  const isOn = Boolean(st.active && !st.muted);
  btnHudVoiceToggle.classList.toggle('active', isOn);
  btnHudVoiceToggle.classList.toggle('muted', !isOn);
  btnHudVoiceToggle.classList.toggle('speaking', isOn && st.speaking);
  if (!st.active) {
    btnHudVoiceToggle.textContent = '🔇';
    btnHudVoiceToggle.title = 'Microfone desativado (no mute) — clique ou aperte M / R2 para ativar';
  } else if (st.muted) {
    btnHudVoiceToggle.textContent = '🔇';
    btnHudVoiceToggle.title = 'Microfone mutado — clique ou aperte M / R2 para falar';
  } else {
    btnHudVoiceToggle.textContent = '🎙️';
    btnHudVoiceToggle.title = 'Microfone ativo — clique ou aperte M / R2 para mutar';
  }
}

function updateMpUnreadUi() {
  const hasUnread = mpUnreadChatCount > 0;
  const label = mpUnreadChatCount > 99 ? '99+' : String(mpUnreadChatCount);
  for (const badge of [hudUnreadBadge, menuUnreadBadge, pauseUnreadBadge]) {
    if (!badge) continue;
    badge.textContent = label;
    badge.classList.toggle('hidden', !hasUnread);
  }
  if (btnHudChatNotify) btnHudChatNotify.classList.toggle('has-unread', hasUnread);
  if (btnOpenMultiplayerMenu) btnOpenMultiplayerMenu.classList.toggle('has-unread', hasUnread);
  if (btnOpenMultiplayerPause) btnOpenMultiplayerPause.classList.toggle('has-unread', hasUnread);
}

function renderMpHudStrip(room) {
  if (!mpHudStrip) return;
  if (!room || !room.inGame || !Array.isArray(room.members) || room.members.length === 0) {
    mpHudStrip.classList.add('hidden');
    mpHudStrip.innerHTML = '';
    if (hud) hud.classList.remove('hud-mp-active');
    return;
  }
  if (hud) hud.classList.add('hud-mp-active');
  mpHudStrip.classList.remove('hidden');
  mpHudStrip.innerHTML = room.members
    .map((m) => {
      const isMe = m.id === mpClient?.clientId;
      const remote = !isMe ? engine.remotePlayers.get(m.id) : null;
      const alive = isMe ? !engine.isSpectating && engine.lives > 0 : remote ? remote.alive : m.alive;
      const lives = isMe ? engine.lives : remote ? remote.lives : m.lives;
      const score = isMe ? engine.score : remote ? remote.score : m.score;
      const cls = `mp-hud-card${isMe ? ' is-me' : ''}${!alive ? ' is-angel' : ''}${mpSpeakingIds.has(m.id) ? ' is-speaking' : ''}`;
      const statusIcon = alive ? `❤️ ${lives}` : '👼';
      const voiceIcon = mpSpeakingIds.has(m.id) ? ' 🔊' : '';
      const shortName = String(m.playerName || 'Jogador').slice(0, 10);
      return `
        <div class="${cls}">
          <span class="mp-initials-pill" style="background:${escapeHtml(m.color || '#38bdf8')};min-width:22px;height:18px;font-size:10px;">${escapeHtml(m.initials || 'JG')}</span>
          <span>${escapeHtml(shortName)}${voiceIcon}</span>
          <span>${statusIcon}</span>
          <span style="color:#fde047;">⭐${score || 0}</span>
        </div>
      `;
    })
    .join('');
}

function renderTrucoModal(payload) {
  if (!trucoModal) return;
  const seats = payload?.seats || [];
  const truco = payload?.truco || null;
  const amSeated = seats.some((s) => s.clientId === mpClient?.clientId) || Boolean(truco && truco.mySeatIndex >= 0);

  if (!amSeated) {
    trucoModal.classList.add('hidden');
    return;
  }
  trucoModal.classList.remove('hidden');

  if (!truco) {
    if (trucoStatusText) trucoStatusText.textContent = `🃏 Mesa de Truco (${seats.length}/4 jogadores sentados) — aguarde mais jogadores ou clique em "🤖 Jogar com Bots"!`;
    if (trucoWaitingBox) {
      trucoWaitingBox.classList.remove('hidden');
      trucoWaitingBox.innerHTML =
        seats.length > 0
          ? seats
              .map(
                (s, i) =>
                  `<span class="mp-initials-pill" style="background:${escapeHtml(s.color)};margin:3px;">${escapeHtml(s.initials)}</span> <strong>${escapeHtml(s.playerName)}</strong> (Dupla ${i % 2 === 0 ? 'A' : 'B'})`
              )
              .join(' &nbsp;•&nbsp; ')
          : 'Nenhum jogador sentado ainda.';
    }
    if (trucoTableGrid) trucoTableGrid.classList.add('hidden');
    if (trucoMyHand) trucoMyHand.innerHTML = '';
    if (btnTrucoStartBots) {
      btnTrucoStartBots.classList.toggle('hidden', !(amSeated && seats.length < 4));
    }
    for (const b of [btnTrucoCall, btnTrucoAccept, btnTrucoRaise, btnTrucoFold, btnTrucoNewMatch]) {
      if (b) b.classList.add('hidden');
    }
    return;
  }

  if (btnTrucoStartBots) btnTrucoStartBots.classList.add('hidden');
  if (trucoWaitingBox) trucoWaitingBox.classList.add('hidden');
  if (trucoTableGrid) trucoTableGrid.classList.remove('hidden');
  if (trucoScoreA) trucoScoreA.textContent = String(truco.scores?.[0] ?? 0);
  if (trucoScoreB) trucoScoreB.textContent = String(truco.scores?.[1] ?? 0);
  if (trucoViraLabel) trucoViraLabel.textContent = truco.vira?.id || '-';
  if (trucoManilhaLabel) trucoManilhaLabel.textContent = truco.manilhaRank || '-';
  if (trucoBetLabel) trucoBetLabel.textContent = String(truco.betValue ?? 1);
  if (trucoStatusText) trucoStatusText.textContent = truco.statusText || '';

  const mySeat = truco.mySeatIndex >= 0 ? truco.mySeatIndex : 0;
  const seatAt = (offset) => truco.seats[(mySeat + offset) % 4];
  const renderSeatBox = (el, seat) => {
    if (!el || !seat) return;
    el.classList.toggle('active-turn', Boolean(truco.active && !truco.pendingTruco && truco.turnIndex === seat.seatIndex));
    el.innerHTML = `
      <span class="mp-initials-pill" style="background:${escapeHtml(seat.color)};">${escapeHtml(seat.initials)}</span>
      <div style="font-weight:800;margin-top:3px;">${escapeHtml(seat.playerName)}</div>
      <div style="font-size:11px;color:#cbd5e1;">Dupla ${seat.team === 0 ? 'A' : 'B'} • 🃏 ${seat.cardsLeft}</div>
    `;
  };
  renderSeatBox(trucoSeatBottom, seatAt(0));
  renderSeatBox(trucoSeatLeft, seatAt(1));
  renderSeatBox(trucoSeatTop, seatAt(2));
  renderSeatBox(trucoSeatRight, seatAt(3));

  if (trucoCenterFelt) {
    trucoCenterFelt.innerHTML = (truco.tableCards || [])
      .map((play) => {
        const seat = truco.seats[play.seatIndex];
        const isRed = play.card.suit === '♥' || play.card.suit === '♦';
        const isMan = play.card.rank === truco.manilhaRank;
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
            <div class="truco-card${isRed ? ' red' : ''}${isMan ? ' manilha' : ''}">${escapeHtml(play.card.id)}</div>
            <span style="font-size:10.5px;font-weight:800;color:#fde047;">${escapeHtml(seat?.initials || '')}</span>
          </div>
        `;
      })
      .join('');
  }

  const canPlayCard = Boolean(truco.active && !truco.pendingTruco && truco.turnIndex === truco.mySeatIndex);
  const cardKeyLabels = ['✋ Q/Y', '🦶 W/B', '🏏 E/X'];
  if (trucoMyHand) {
    trucoMyHand.innerHTML = (truco.myHand || [])
      .map((card, idx) => {
        const isRed = card.suit === '♥' || card.suit === '♦';
        const isMan = card.rank === truco.manilhaRank;
        const keyTag = cardKeyLabels[idx] || String(idx + 1);
        return `<button type="button" class="truco-card${isRed ? ' red' : ''}${isMan ? ' manilha' : ''}${canPlayCard ? ' playable' : ''}" data-card="${escapeHtml(card.id)}" data-idx="${idx}" ${canPlayCard ? '' : 'disabled'}><span class="truco-card-val">${escapeHtml(card.id)}</span><span class="truco-card-key">${keyTag}</span></button>`;
      })
      .join('');
    if (canPlayCard) {
      trucoMyHand.querySelectorAll('button[data-card]').forEach((btn) => {
        btn.addEventListener('click', () => mpClient.trucoPlayCard(btn.dataset.card));
      });
    }
  }

  const pending = truco.pendingTruco;
  const canRespond = Boolean(truco.active && pending && pending.byTeam !== truco.myTeam);
  const canCall = Boolean(truco.active && !pending && truco.nextBetValue && truco.lastTrucoTeam !== truco.myTeam);
  const nextLabel = truco.nextBetValue === 3 ? '🔥 TRUCO! (3)' : truco.nextBetValue === 6 ? '🔥 SEIS! (6)' : truco.nextBetValue === 9 ? '🔥 NOVE! (9)' : '🔥 DOZE! (12)';

  if (btnTrucoCall) {
    btnTrucoCall.textContent = `${nextLabel} [Espaço ▲]`;
    btnTrucoCall.classList.toggle('hidden', !canCall);
  }
  if (btnTrucoAccept) btnTrucoAccept.classList.toggle('hidden', !canRespond);
  if (btnTrucoFold) btnTrucoFold.classList.toggle('hidden', !canRespond);
  if (btnTrucoRaise) {
    const canRaise = Boolean(canRespond && pending && pending.proposedValue < 12);
    const raiseBase = pending?.proposedValue === 3 ? '🔥 SEIS! (6)' : pending?.proposedValue === 6 ? '🔥 NOVE! (9)' : '🔥 DOZE! (12)';
    btnTrucoRaise.textContent = `${raiseBase} [Espaço ▲]`;
    btnTrucoRaise.classList.toggle('hidden', !canRaise);
  }
  if (btnTrucoNewMatch) btnTrucoNewMatch.classList.toggle('hidden', Boolean(truco.active));
}

function getEffectiveMpName() {
  return (playerNameInput?.value || currentPlayerName || engine?.playerName || 'Jogador').trim() || 'Jogador';
}

let lastMpOnlinePlayers = [];

function renderMpOnlineList(players) {
  const list = Array.isArray(players) ? players : [];
  lastMpOnlinePlayers = list;
  if (menuOnlineCount) menuOnlineCount.textContent = String(list.length);
  if (pauseOnlineCount) pauseOnlineCount.textContent = String(list.length);
  if (mpOnlineModalCount) mpOnlineModalCount.textContent = String(list.length);
  if (!mpOnlineList) return;
  if (list.length === 0) {
    mpOnlineList.innerHTML = '<div style="font-size:12.5px;color:#64748b;">Nenhum jogador online.</div>';
    return;
  }
  mpOnlineList.innerHTML = list
    .map((p) => {
      const isMe = mpClient && p.id === mpClient.clientId;
      const inMyRoom = Boolean(mpClient?.room && p.roomCode && p.roomCode === mpClient.room.code);
      const isPendingInvite = Boolean(
        mpClient?.room &&
          Array.isArray(mpClient.room.pendingInvites) &&
          mpClient.room.pendingInvites.some((inv) => inv.id === p.id)
      );
      const statusTxt = inMyRoom
        ? '🏠 Na sua sala'
        : isPendingInvite
          ? '📨 Aguardando resposta...'
          : p.roomCode
            ? '🏠 Em outra sala'
            : p.status === 'playing'
              ? `Fase ${p.stageNumber || 1}`
              : 'No menu';
      const inviteBtn = isMe
        ? '<span style="font-size:11.5px;font-weight:800;color:#16a34a;">Você</span>'
        : inMyRoom
          ? '<span style="font-size:11.5px;font-weight:800;color:#0284c7;">Na sala</span>'
          : isPendingInvite
            ? '<span style="font-size:11.5px;font-weight:800;color:#d97706;">⏳ Convidado</span>'
            : `<button type="button" class="task-icon-btn btn-mp-invite" data-id="${escapeHtml(p.id)}" title="Convidar para jogar junto">🎮 Convidar</button>`;
      return `
        <div class="mp-online-item">
          <div style="display:flex;align-items:center;gap:7px;">
            <span class="mp-initials-pill" style="background:#bae6fd;">${escapeHtml(p.initials || 'JG')}</span>
            <div>
              <strong>${escapeHtml(p.playerName)}</strong>
              <div style="font-size:11px;color:#64748b;">${escapeHtml(statusTxt)}</div>
            </div>
          </div>
          ${inviteBtn}
        </div>
      `;
    })
    .join('');

  mpOnlineList.querySelectorAll('.btn-mp-invite').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.id;
      const stg = Number(mpStageSelect?.value) || engine?.stageNumber || 1;
      mpClient.invitePlayer(targetId, stg);
    });
  });
}

function renderMpRoom(room) {
  engine.setMultiplayerRoom(room, mpClient?.clientId || null);
  renderMpHudStrip(room);
  if (btnMpCreateRoom) btnMpCreateRoom.disabled = Boolean(room);
  if (!room || !room.inGame) {
    mpSpeakingIds.clear();
    if (voiceManager?.active) voiceManager.stop(false);
  }
  updateVoiceButtonUi();
  if (!mpNoRoomBox || !mpRoomBox) return;
  if (!room) {
    mpNoRoomBox.classList.remove('hidden');
    mpRoomBox.classList.add('hidden');
    if (activeMpChatScope === 'room') {
      activeMpChatScope = 'global';
      renderMpChat();
    }
    return;
  }
  mpNoRoomBox.classList.add('hidden');
  mpRoomBox.classList.remove('hidden');
  if (mpRoomHostLabel) mpRoomHostLabel.textContent = room.hostName || 'Jogador';
  if (mpRoomCountLabel) mpRoomCountLabel.textContent = `${room.members.length}/${room.maxPlayers || 4}`;

  const isHost = room.hostId === mpClient?.clientId;
  const me = room.members.find((m) => m.id === mpClient?.clientId);
  if (mpStageSelect) {
    mpStageSelect.value = String(room.stageNumber || 1);
    mpStageSelect.disabled = !isHost;
  }
  if (mpDifficultySelect) {
    mpDifficultySelect.value = room.difficulty || 'medium';
    mpDifficultySelect.disabled = !isHost;
  }
  const pendingInvites = Array.isArray(room.pendingInvites) ? room.pendingInvites : [];
  if (btnMpStartMatch) {
    btnMpStartMatch.classList.toggle('hidden', !isHost);
    const hasPending = pendingInvites.length > 0;
    const hasGuestAccepted = room.members.length > 1;
    btnMpStartMatch.disabled = hasPending || !hasGuestAccepted;
    btnMpStartMatch.textContent = hasPending
      ? `⏳ Aguardando resposta (${pendingInvites.length})...`
      : hasGuestAccepted
        ? '▶ Iniciar para Todos'
        : '⏳ Convide um jogador';
  }
  if (btnMpReady) {
    btnMpReady.classList.toggle('hidden', isHost);
    btnMpReady.textContent = me?.ready ? '⏳ Cancelar Pronto' : '✅ Pronto';
  }
  if (mpRoomMembers) {
    const membersHtml = room.members
      .map((m) => {
        const badge = m.isHost ? '👑 Líder' : m.ready ? '✅ Pronto' : '⏳ Aguardando';
        const lifeTag = room.inGame ? (m.alive ? ` • ❤️ ${m.lives}` : ' • 👼 Anjinho') : '';
        return `
          <div class="mp-room-member">
            <div style="display:flex;align-items:center;gap:7px;">
              <span class="mp-initials-pill" style="background:${escapeHtml(m.color || '#38bdf8')};">${escapeHtml(m.initials || 'JG')}</span>
              <strong>${escapeHtml(m.playerName)}</strong>
            </div>
            <span style="font-size:11.5px;font-weight:800;">${badge}${lifeTag}</span>
          </div>
        `;
      })
      .join('');
    const pendingHtml = pendingInvites
      .map(
        (p) => `
          <div class="mp-room-member" style="opacity:0.85;border-style:dashed;border-color:#f59e0b;">
            <div style="display:flex;align-items:center;gap:7px;">
              <span class="mp-initials-pill" style="background:#fde68a;">${escapeHtml(p.initials || 'JG')}</span>
              <strong>${escapeHtml(p.playerName)}</strong>
            </div>
            <span style="font-size:11.5px;font-weight:800;color:#d97706;">📨 Aguardando resposta...</span>
          </div>
        `
      )
      .join('');
    mpRoomMembers.innerHTML = membersHtml + pendingHtml;
  }
  if (Array.isArray(lastMpOnlinePlayers) && lastMpOnlinePlayers.length > 0) {
    renderMpOnlineList(lastMpOnlinePlayers);
  }
}

function renderMpChat() {
  if (!mpChatMessages) return;
  if (btnMpChatGlobal) btnMpChatGlobal.classList.toggle('active', activeMpChatScope === 'global');
  if (btnMpChatRoom) btnMpChatRoom.classList.toggle('active', activeMpChatScope === 'room');
  const msgs = activeMpChatScope === 'room' ? mpRoomMessages : mpGlobalMessages;
  if (!msgs.length) {
    mpChatMessages.innerHTML = '<div style="font-size:12px;color:#64748b;">Nenhuma mensagem ainda. Mande um oi!</div>';
    return;
  }
  mpChatMessages.innerHTML = msgs
    .map((m) => {
      const timeTxt = m.created_at ? new Date(m.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
      return `<div class="mp-chat-msg"><strong>${escapeHtml(m.sender_name)}</strong> <span style="font-size:10.5px;color:#64748b;">${timeTxt}</span>: ${escapeHtml(m.message)}</div>`;
    })
    .join('');
  mpChatMessages.scrollTop = mpChatMessages.scrollHeight;
}

function showMpCountdown(text, hideAfterMs = 1200) {
  if (!mpCountdownBanner) return;
  mpCountdownBanner.textContent = text;
  mpCountdownBanner.classList.remove('hidden');
  if (mpCountdownHideTimer) clearTimeout(mpCountdownHideTimer);
  mpCountdownHideTimer = setTimeout(() => {
    mpCountdownBanner.classList.add('hidden');
  }, hideAfterMs);
}

const mpClient = new MultiplayerClient({
  onConnectionChange: (isConn) => {
    if (mpStatusBar) {
      mpStatusBar.textContent = isConn ? '🟢 Conectado ao servidor multiplayer!' : '🔴 Reconectando ao servidor...';
    }
  },
  onWelcome: (msg) => {
    mpGlobalMessages = msg.globalChat || [];
    renderMpOnlineList(msg.online || []);
    renderMpChat();
  },
  onOnlineList: (players) => {
    renderMpOnlineList(players);
  },
  onRoomUpdate: (room) => {
    renderMpRoom(room);
  },
  onChatHistory: (msg) => {
    if (msg.scope === 'room') mpRoomMessages = msg.messages || [];
    else mpGlobalMessages = msg.messages || [];
    renderMpChat();
  },
  onChatMessage: (msg) => {
    if (msg.scope === 'room') {
      mpRoomMessages.push(msg.message);
      if (mpRoomMessages.length > 60) mpRoomMessages.shift();
    } else {
      mpGlobalMessages.push(msg.message);
      if (mpGlobalMessages.length > 60) mpGlobalMessages.shift();
    }
    const modalClosed = !multiplayerModal || multiplayerModal.classList.contains('hidden');
    const isFromOther = String(msg.message?.sender_name || '').trim().toLowerCase() !== getEffectiveMpName().toLowerCase();
    if (modalClosed && isFromOther) {
      mpUnreadChatCount += 1;
      updateMpUnreadUi();
    }
    renderMpChat();
  },
  onInviteReceived: (inv) => {
    pendingMpInvite = inv;
    if (engine.state === 'playing') {
      engine.state = 'paused';
      if (engine.input && typeof engine.input.reset === 'function') engine.input.reset();
      mpInvitePausedGame = true;
    }
    if (mpInviteToast && mpInviteToastText) {
      mpInviteToastText.textContent = `🎮 ${inv.fromName} convidou você para jogar junto (Fase ${inv.stageNumber})! Deseja entrar na sala?`;
      mpInviteToast.classList.remove('hidden');
    }
  },
  onInviteSent: (info) => {
    if (mpStatusBar) mpStatusBar.textContent = `📨 Convite enviado para ${info.toName}! Aguardando resposta...`;
  },
  onInviteDeclined: (info) => {
    if (mpStatusBar) mpStatusBar.textContent = `❌ ${info.byName || 'O jogador'} recusou o convite da sala.`;
  },
  onCountdown: (msg) => {
    if (multiplayerModal) multiplayerModal.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    menuOverlay.classList.add('hidden');
    showMpCountdown(`🎮 Fase ${msg.stageNumber} começando em ${msg.seconds}...`, 1100);
  },
  onStartStage: (msg) => {
    mpInvitePausedGame = false;
    if (mpInviteToast) mpInviteToast.classList.add('hidden');
    if (mpCountdownBanner) mpCountdownBanner.classList.add('hidden');
    if (multiplayerModal) multiplayerModal.classList.add('hidden');
    if (riverStoryOverlay) riverStoryOverlay.classList.add('hidden');
    if (tutorialOverlay) tutorialOverlay.classList.add('hidden');
    if (rankingModal) rankingModal.classList.add('hidden');
    if (guideModal) guideModal.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    menuOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    stageClearOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    renderMpRoom(msg.room);
    const name = getEffectiveMpName();
    currentPlayerName = name;
    const roomDiff = msg.difficulty || msg.room?.difficulty || 'medium';
    applyDifficultyUi(roomDiff);
    syncPlayerBirthdayFlagToEngine();
    const waitReady = Boolean(msg.waitForAllReady);
    engine.startMultiplayerStage(msg.stageNumber, name, msg.collectedHouses || [], roomDiff, msg.claimedExtras || [], waitReady);
    renderMpHudStrip(msg.room);
    if (waitReady) {
      showMpCountdown('⏳ Aguardando todos os jogadores entrarem na tela...', 10000);
      window.requestAnimationFrame(() => {
        mpClient.sendStageLoaded(msg.stageNumber);
      });
    }
    // Microfone inicia DESATIVADO por padrão (modo ouvinte ativo; jogador liga em 🎙️ ou M / R2)
    updateVoiceButtonUi({ active: voiceManager.active, muted: voiceManager.muted });
  },
  onStageReadyProgress: (info) => {
    showMpCountdown(
      `⏳ Aguardando jogadores na tela (${info.readyCount || 1}/${info.totalCount || 2})...`,
      10000
    );
  },
  onStageGo: () => {
    engine.releaseMultiplayerStageStart();
    showMpCountdown('🚀 VALENDO!', 1200);
  },
  onPartnerState: (st) => {
    engine.applyRemotePartnerState(st);
    if (mpClient.room) renderMpHudStrip(mpClient.room);
  },
  onPartnerLeft: (info) => {
    engine.removeRemotePartner(info.clientId);
  },
  onPartnerDied: (info) => {
    if (info.clientId !== mpClient.clientId) {
      engine.spawnPartnerAngel(info);
    }
    if (mpClient.room) renderMpHudStrip(mpClient.room);
  },
  onHouseCollected: (info) => {
    engine.applyRemoteHouseCollected(info.houseNumber);
  },
  onBossDamage: (info) => {
    engine.applyRemoteBossDamage(info);
  },
  onStartBossPortal: (info) => {
    if (mpCountdownBanner) mpCountdownBanner.classList.add('hidden');
    engine.applyRemoteStartBossPortal(info);
  },
  onPortalProgress: (info) => {
    engine.applyRemotePortalProgress(info);
    const enteredIds = Array.isArray(info.enteredIds) ? info.enteredIds : [];
    const iEntered = enteredIds.includes(mpClient.clientId);
    if (iEntered) {
      showMpCountdown(
        `🌀 Você entrou no Portal! Aguardando os colegas (${info.enteredCount}/${info.totalAlive})...`,
        60000
      );
    } else {
      showMpCountdown(
        `🌀 ${info.byName || 'Um colega'} entrou no Portal (${info.enteredCount}/${info.totalAlive})! Entre no Portal quando terminar no Bar do Mazola!`,
        5500
      );
    }
  },
  onStageClear: (info) => {
    showMpCountdown(`🏆 Todos entraram no Portal! Próxima fase em 3s...`, 3100);
  },
  onGameOver: () => {
    mpSpeakingIds.clear();
    if (voiceManager?.active) voiceManager.stop(false);
    updateVoiceButtonUi();
    engine.triggerMultiplayerGameOver();
  },
  onCampaignComplete: () => {
    mpSpeakingIds.clear();
    if (voiceManager?.active) voiceManager.stop(false);
    updateVoiceButtonUi();
  },
  onTrucoState: (payload) => {
    renderTrucoModal(payload);
  },
  onTrucoInvite: (inv) => {
    pendingMpInvite = { kind: 'truco', fromClientId: inv.fromClientId, fromName: inv.fromName };
    if (engine.state === 'playing') {
      engine.state = 'paused';
      if (engine.input && typeof engine.input.reset === 'function') engine.input.reset();
      mpInvitePausedGame = true;
    }
    if (mpInviteToast && mpInviteToastText) {
      mpInviteToastText.textContent = `🃏 ${inv.fromName || 'Um colega'} está chamando para jogar Truco no Bar do Mazola! Deseja entrar na mesa?`;
      mpInviteToast.classList.remove('hidden');
    }
  },
  onJukeboxTrack: (msg) => {
    engine.applyRemoteJukeboxTrack(msg.trackId, msg.byName, false, msg.startedAt || null);
  },
  onNpcExtraClaimed: (msg) => {
    engine.applyRemoteNpcExtraClaimed(msg);
  },
  onUnlockShowcase: (msg) => {
    engine.applyRemoteUnlockShowcase(msg);
  },
  onWorldSync: (snap) => {
    engine.applyRemoteWorldSync(snap);
  },
  onWorldAction: (msg) => {
    engine.applyRemoteWorldAction(msg);
  },
  onNpcEvent: (msg) => {
    engine.applyRemoteNpcEvent(msg);
  },
  onPlayerProjectile: (msg) => {
    engine.applyRemotePlayerProjectile(msg);
  },
  onVoicePeers: (peers) => {
    voiceManager.handleVoicePeers(peers);
  },
  onVoicePeerLeft: (info) => {
    if (info?.clientId) {
      mpSpeakingIds.delete(info.clientId);
      voiceManager.handlePeerLeft(info.clientId);
      if (mpClient.room) renderMpHudStrip(mpClient.room);
    }
  },
  onVoiceOffer: (msg) => {
    voiceManager.handleOffer(msg.fromClientId, msg.sdp);
  },
  onVoiceAnswer: (msg) => {
    voiceManager.handleAnswer(msg.fromClientId, msg.sdp);
  },
  onVoiceIce: (msg) => {
    voiceManager.handleIce(msg.fromClientId, msg.candidate);
  },
  onVoiceSpeaking: (msg) => {
    if (!msg?.clientId) return;
    if (msg.speaking) mpSpeakingIds.add(msg.clientId);
    else mpSpeakingIds.delete(msg.clientId);
    if (mpClient.room) renderMpHudStrip(mpClient.room);
  },
  onVoiceAudio: (msg) => {
    voiceManager.handleRelayAudio(msg);
  },
  onError: (message) => {
    if (mpStatusBar) mpStatusBar.textContent = `⚠️ ${message}`;
    if (trucoStatusText && trucoModal && !trucoModal.classList.contains('hidden')) {
      trucoStatusText.textContent = `⚠️ ${message}`;
    }
    if (engine && engine.state === 'playing' && typeof message === 'string' && message.includes('sozinho')) {
      showScreenshotToast(message);
    }
  }
});

const voiceManager = new MultiplayerVoiceManager(mpClient, {
  onStateChange: (st) => {
    updateVoiceButtonUi(st);
  },
  onLocalSpeakingChange: (speaking) => {
    if (!mpClient?.clientId) return;
    if (speaking) mpSpeakingIds.add(mpClient.clientId);
    else mpSpeakingIds.delete(mpClient.clientId);
    if (mpClient.room) renderMpHudStrip(mpClient.room);
  },
  onError: (msg) => {
    showScreenshotToast(`🎙️ ${msg}`);
  }
});

async function handleVoiceToggleClick() {
  if (!mpClient?.room || !mpClient.room.inGame) return;
  if (!voiceManager.active) {
    const res = await voiceManager.start();
    if (res.ok) showScreenshotToast('🎙️ Microfone ativado! (M / R2 para mutar/desmutar)');
  } else {
    const isMuted = voiceManager.toggleMute();
    showScreenshotToast(isMuted ? '🔇 Microfone mutado (M / R2)' : '🎙️ Microfone ativado! (M / R2)');
  }
}

if (btnHudVoiceToggle) {
  btnHudVoiceToggle.addEventListener('click', () => {
    btnHudVoiceToggle.blur();
    handleVoiceToggleClick();
  });
}

window.addEventListener('keydown', (ev) => {
  if (ev.code !== 'KeyM' || ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  if (!mpClient?.room || !mpClient.room.inGame) return;
  if (isTypingInFormField(ev.target)) return;
  ev.preventDefault();
  handleVoiceToggleClick();
});

engine.setMultiplayerCallbacks({
  onSendState: (st) => mpClient.sendState(st),
  onPlayerDied: (x, y) => mpClient.sendPlayerDied(x, y),
  onHouseCollected: (hNum, stg) => mpClient.sendHouseCollected(hNum, stg),
  onBossDamage: (dmg, hp, maxHp) => mpClient.sendBossDamage(dmg, hp, maxHp),
  onStageClear: (stg) => mpClient.sendStageClear(stg),
  onBossPortalEnter: (mode) => mpClient.sendBossPortalEnter(mode),
  onJukeboxTrack: (trackId) => mpClient.sendJukeboxTrack(trackId),
  onNpcExtraClaimed: (secretKey, npcName) => mpClient.sendNpcExtraClaimed(secretKey, npcName),
  onUnlockShowcase: (payload) => mpClient.sendUnlockShowcase(payload),
  onWorldSync: (snap) => mpClient.sendWorldSync(snap),
  onWorldAction: (payload) => mpClient.sendWorldAction(payload),
  onNpcEvent: (payload) => mpClient.sendNpcEvent(payload),
  onPlayerProjectile: (proj) => mpClient.sendPlayerProjectile(proj),
  onTrucoSit: () => {
    mpClient.trucoSit();
  }
});

function openMultiplayerModal() {
  if (!multiplayerModal) return;
  mpUnreadChatCount = 0;
  updateMpUnreadUi();
  mpClient.connect(getEffectiveMpName(), engine.state === 'playing' ? 'playing' : 'menu', engine.stageNumber || 1);
  multiplayerModal.classList.remove('hidden');
  renderMpChat();
}

if (btnOpenMultiplayerMenu) btnOpenMultiplayerMenu.addEventListener('click', openMultiplayerModal);
if (btnOpenMultiplayerPause) btnOpenMultiplayerPause.addEventListener('click', openMultiplayerModal);
if (btnHudChatNotify) btnHudChatNotify.addEventListener('click', openMultiplayerModal);
if (btnCloseMultiplayer && multiplayerModal) {
  btnCloseMultiplayer.addEventListener('click', () => multiplayerModal.classList.add('hidden'));
}

if (btnMpCreateRoom) {
  btnMpCreateRoom.addEventListener('click', () => {
    const diff = mpCreateDifficultySelect?.value || 'medium';
    mpClient.createRoom(Number(mpStageSelect?.value) || engine.stageNumber || 1, diff);
  });
}

if (mpStageSelect) {
  mpStageSelect.addEventListener('change', () => {
    if (mpClient.room && mpClient.room.hostId === mpClient.clientId) {
      mpClient.setRoomSettings(Number(mpStageSelect.value), mpDifficultySelect?.value || mpClient.room.difficulty);
    }
  });
}

if (mpDifficultySelect) {
  mpDifficultySelect.addEventListener('change', () => {
    if (mpClient.room && mpClient.room.hostId === mpClient.clientId) {
      mpClient.setRoomSettings(Number(mpStageSelect?.value) || mpClient.room.stageNumber, mpDifficultySelect.value);
    }
  });
}

if (btnMpStartMatch) {
  btnMpStartMatch.addEventListener('click', () => {
    mpClient.startMatch(
      Number(mpStageSelect?.value) || engine.stageNumber || 1,
      mpDifficultySelect?.value || mpClient.room?.difficulty || 'medium'
    );
  });
}

if (btnTrucoStartBots) btnTrucoStartBots.addEventListener('click', () => mpClient.trucoStartWithBots());
if (btnTrucoCall) btnTrucoCall.addEventListener('click', () => mpClient.trucoCall());
if (btnTrucoAccept) btnTrucoAccept.addEventListener('click', () => mpClient.trucoRespond('accept'));
if (btnTrucoRaise) btnTrucoRaise.addEventListener('click', () => mpClient.trucoRespond('raise'));
if (btnTrucoFold) btnTrucoFold.addEventListener('click', () => mpClient.trucoRespond('fold'));
if (btnTrucoNewMatch) btnTrucoNewMatch.addEventListener('click', () => mpClient.trucoNewMatch());
const closeTrucoModal = () => {
  mpClient.trucoLeave();
  if (trucoModal) trucoModal.classList.add('hidden');
};
if (btnTrucoLeave) btnTrucoLeave.addEventListener('click', closeTrucoModal);
if (btnTrucoCloseTop) btnTrucoCloseTop.addEventListener('click', closeTrucoModal);

function handleTrucoAction(action) {
  if (!trucoModal || trucoModal.classList.contains('hidden')) return false;
  const isVis = (btn) => Boolean(btn && !btn.classList.contains('hidden') && !btn.disabled);
  const clickCardAt = (idx) => {
    const cardBtn = trucoMyHand?.querySelector(`button[data-idx="${idx}"]`);
    if (cardBtn && !cardBtn.disabled) {
      cardBtn.click();
      return true;
    }
    return false;
  };

  if (action === 'exit') {
    closeTrucoModal();
    return true;
  }
  if (action === 'truco') {
    if (isVis(btnTrucoCall)) { btnTrucoCall.click(); return true; }
    if (isVis(btnTrucoRaise)) { btnTrucoRaise.click(); return true; }
    if (isVis(btnTrucoStartBots)) { btnTrucoStartBots.click(); return true; }
    if (isVis(btnTrucoNewMatch)) { btnTrucoNewMatch.click(); return true; }
    return false;
  }
  if (action === 'card1') {
    if (isVis(btnTrucoAccept)) { btnTrucoAccept.click(); return true; }
    if (isVis(btnTrucoStartBots)) { btnTrucoStartBots.click(); return true; }
    if (isVis(btnTrucoNewMatch)) { btnTrucoNewMatch.click(); return true; }
    return clickCardAt(0);
  }
  if (action === 'card2') {
    return clickCardAt(1);
  }
  if (action === 'card3') {
    if (isVis(btnTrucoFold)) { btnTrucoFold.click(); return true; }
    return clickCardAt(2);
  }
  return false;
}

window.addEventListener('keydown', (ev) => {
  if (!trucoModal || trucoModal.classList.contains('hidden')) return;
  if (ev.repeat) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (ev.code === 'KeyS') {
    ev.preventDefault();
    handleTrucoAction('exit');
  } else if (ev.code === 'Space') {
    ev.preventDefault();
    handleTrucoAction('truco');
  } else if (ev.code === 'KeyQ' || ev.code === 'Digit1') {
    if (handleTrucoAction('card1')) ev.preventDefault();
  } else if (ev.code === 'KeyW' || ev.code === 'Digit2') {
    if (handleTrucoAction('card2')) ev.preventDefault();
  } else if (ev.code === 'KeyE' || ev.code === 'Digit3') {
    if (handleTrucoAction('card3')) ev.preventDefault();
  }
});

if (btnMpLeaveRoom) {
  btnMpLeaveRoom.addEventListener('click', () => mpClient.leaveRoom());
}

if (btnMpReady) {
  btnMpReady.addEventListener('click', () => {
    const me = mpClient.room?.members?.find((m) => m.id === mpClient.clientId);
    mpClient.setReady(!me?.ready);
  });
}

if (btnMpChatGlobal) {
  btnMpChatGlobal.addEventListener('click', () => {
    activeMpChatScope = 'global';
    renderMpChat();
  });
}

if (btnMpChatRoom) {
  btnMpChatRoom.addEventListener('click', () => {
    if (!mpClient.room) {
      if (mpStatusBar) mpStatusBar.textContent = 'Crie ou entre em uma sala para usar o Chat da Sala.';
      return;
    }
    activeMpChatScope = 'room';
    renderMpChat();
  });
}

if (mpChatForm && mpChatInput) {
  mpChatForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const txt = mpChatInput.value.trim();
    if (!txt) return;
    mpClient.sendChat(activeMpChatScope, txt);
    mpChatInput.value = '';
  });
}

if (btnAcceptMpInvite && mpInviteToast) {
  btnAcceptMpInvite.addEventListener('click', () => {
    const inv = pendingMpInvite;
    pendingMpInvite = null;
    mpInviteToast.classList.add('hidden');
    if (inv?.kind === 'truco') {
      if (mpInvitePausedGame && engine.state === 'paused') {
        engine.state = 'playing';
      }
      mpInvitePausedGame = false;
      mpClient.trucoSit();
      return;
    }
    mpInvitePausedGame = false;
    if (inv?.roomCode) {
      mpClient.joinRoom(inv.roomCode);
      openMultiplayerModal();
    }
  });
}

if (btnDeclineMpInvite && mpInviteToast) {
  btnDeclineMpInvite.addEventListener('click', () => {
    if (pendingMpInvite?.kind !== 'truco' && pendingMpInvite?.fromClientId) {
      mpClient.declineInvite(pendingMpInvite.fromClientId);
    }
    pendingMpInvite = null;
    mpInviteToast.classList.add('hidden');
    if (mpInvitePausedGame && engine.state === 'paused') {
      engine.state = 'playing';
    }
    mpInvitePausedGame = false;
  });
}

if (!IS_NATIVE_OFFLINE_APP) {
  mpClient.connect(getEffectiveMpName(), 'menu', 1);
}
