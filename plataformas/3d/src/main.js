import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { buildCondoScene, WORLD } from './scene.js';
import { PirulitoPlayer } from './player.js';
import { EntityManager } from './entities.js';
import { NpcManager } from './npcs.js';
import { SkyManager } from './sky.js';
import { WeaponSystem, WEAPON_CATALOG } from './weapons.js';
import { EndgameManager } from './endgame.js';
import { BarMazolaManager, JUKEBOX_TRACKS, SHELF2_ITEMS } from './barMazola.js';
import { ArcadeRunner } from './arcades.js';
import { getItemThumbnail } from './itemThumbnails.js';
import { InputController } from './input.js';
import { SoundManager } from './audio.js';

const SAVE_KEY = 'pirulito_3d_stage1_save_v1';
const BAR_TV_EMBED_URL = 'https://www.youtube.com/embed/1AE1qFdog_Y?autoplay=1&mute=1&start=60&controls=0&modestbranding=1&rel=0&playsinline=1';

const DIFFICULTY_LEVELS = {
  story: { id: 'story', lives: 99, speedMult: 0.72, scoreMult: 0, immortal: true, desc: '📖 História: Pirulito NÃO morre, capivaras mais calmas, sem pontuação.' },
  easy: { id: 'easy', lives: 25, speedMult: 0.78, scoreMult: 0.85, immortal: false, desc: '😊 Fácil: 25 vidas, capivaras mais lentas e pontuação 0.85×.' },
  medium: { id: 'medium', lives: 20, speedMult: 1.0, scoreMult: 1.0, immortal: false, desc: '⚖️ Médio: 20 vidas, velocidade padrão e pontuação normal (1.0×).' },
  hard: { id: 'hard', lives: 10, speedMult: 1.28, scoreMult: 1.35, immortal: false, desc: '🔥 Difícil: 10 vidas, capivaras rápidas e pontuação 1.35×!' },
  superMassa: { id: 'superMassa', lives: 5, speedMult: 1.55, scoreMult: 2.0, immortal: false, desc: '💀 Super Massa: 5 vidas, capivaras turbo e DOBRO DE PONTOS (2.0×)!' }
};

const canvas = document.getElementById('game-canvas');
const hudEl = document.getElementById('hud');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const btnStart = document.getElementById('btn-start');
const btnContinueSave = document.getElementById('btn-continue-save');
const overlayStart = document.getElementById('overlay-start');
const overlayPause = document.getElementById('overlay-pause');
const overlayBackpack = document.getElementById('overlay-backpack');
const overlayShelf2 = document.getElementById('overlay-shelf2');
const overlayBarShop = document.getElementById('overlay-bar-shop');
const overlayArcade = document.getElementById('overlay-arcade');
const overlayJukebox = document.getElementById('overlay-jukebox');
const overlayEnd = document.getElementById('overlay-end');
const barTvWrap = document.getElementById('bar-tv-wrap');
const barTvFrame = document.getElementById('bar-tv-frame');
const arcadeCanvas = document.getElementById('arcade-canvas');
const arcadeTitleEl = document.getElementById('arcade-title');
const arcadeScoreEl = document.getElementById('arcade-score');
const arcadeHintEl = document.getElementById('arcade-hint');
const unlockEl = document.getElementById('unlock-showcase');
const toastEl = document.getElementById('toast');

const sound = new SoundManager();
let toastTimer = null;
let unlockTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
}

function setProgress(pct, label) {
  if (loadingBar) loadingBar.style.width = `${Math.min(100, pct)}%`;
  if (loadingText) loadingText.textContent = label;
}

async function loadOptionalGlb(loader, url) {
  try {
    const gltf = await loader.loadAsync(url);
    return gltf.scene;
  } catch {
    return null;
  }
}

async function loadPirulitoAssets() {
  const fbxLoader = new FBXLoader();
  const texLoader = new THREE.TextureLoader();

  try {
    const base = './models/pirulito/';
    const [model, map, normalMap, roughnessMap, metalnessMap] = await Promise.all([
      fbxLoader.loadAsync(`${base}parado.fbx`),
      texLoader.loadAsync(`${base}Meshy_AI_Friendly_Cartoon_Man_20261128_animated_mixamo_Idle.png`).catch(() => null),
      texLoader.loadAsync(`${base}Meshy_AI_Friendly_Cartoon_Man_20261128_animated_mixamo_Idle_normal.png`).catch(() => null),
      texLoader.loadAsync(`${base}Meshy_AI_Friendly_Cartoon_Man_20261128_animated_mixamo_Idle_roughness.png`).catch(() => null),
      texLoader.loadAsync(`${base}Meshy_AI_Friendly_Cartoon_Man_20261128_animated_mixamo_Idle_metallic.png`).catch(() => null)
    ]);

    if (map) {
      map.colorSpace = THREE.SRGBColorSpace;
      const pbrMat = new THREE.MeshStandardMaterial({
        map,
        normalMap: normalMap || null,
        roughnessMap: roughnessMap || null,
        metalnessMap: metalnessMap || null,
        roughness: 0.78,
        metalness: 0.08
      });
      model.traverse((obj) => {
        if (obj.isMesh) obj.material = pbrMat;
      });
    }

    const clips = { parado: model.animations[0] || null };
    await Promise.all(
      ['andar', 'pular', 'chute', 'soco'].map(async (name) => {
        try {
          const animObj = await fbxLoader.loadAsync(`${base}${name}.fbx`);
          if (animObj.animations[0]) clips[name] = animObj.animations[0];
        } catch {
          // Ignora animação ausente
        }
      })
    );

    // Carrega os 5 clips reais de mocap de armas gerados na Meshy (ordem: 219, 240, 128, 232, 239)
    try {
      const gltfLoader = new GLTFLoader();
      const weaponGltf = await gltfLoader.loadAsync(`${base}weapon-anims.glb`);
      const clipKeys = ['weapon_slash', 'weapon_thrust', 'weapon_hammer', 'weapon_shoot', 'weapon_throw'];
      (weaponGltf.animations || []).forEach((clip, idx) => {
        if (clipKeys[idx]) clips[clipKeys[idx]] = clip;
      });
    } catch {
      // Fallback caso weapon-anims.glb não carregue
    }

    return { model, clips };
  } catch {
    return null;
  }
}

async function boot() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.2, 220);
  camera.position.set(2, 6.2, 14.5);

  setProgress(15, 'Carregando Pirulito 3D e esqueleto...');
  const pirulitoData = await loadPirulitoAssets();

  setProgress(48, 'Carregando cenário, motos, Bar do Mazola e armas 3D...');
  const gltfLoader = new GLTFLoader();
  const loadGlbFull = async (url) => {
    try {
      const gltf = await gltfLoader.loadAsync(url);
      return { scene: gltf.scene, animations: gltf.animations || [] };
    } catch {
      return null;
    }
  };
  const [
    capivara, lixeira, portaria, aviao, revolver38, grenade, marretaThor,
    mesaSinuca, jukebox, fliperama, bmwGs1250, suzukiGsx1000, gramaTufo
  ] = await Promise.all([
    loadGlbFull('./models/capivara-walk.glb'),
    loadOptionalGlb(gltfLoader, './models/lixeira.glb'),
    loadOptionalGlb(gltfLoader, './models/portaria.glb'),
    loadOptionalGlb(gltfLoader, './models/aviao.glb'),
    loadOptionalGlb(gltfLoader, './models/revolver38.glb'),
    loadOptionalGlb(gltfLoader, './models/granada.glb'),
    loadOptionalGlb(gltfLoader, './models/marreta-thor.glb'),
    loadOptionalGlb(gltfLoader, './models/mesa-sinuca.glb'),
    loadOptionalGlb(gltfLoader, './models/jukebox.glb'),
    loadOptionalGlb(gltfLoader, './models/fliperama.glb'),
    loadOptionalGlb(gltfLoader, './models/bmw-gs1250.glb'),
    loadOptionalGlb(gltfLoader, './models/suzuki-gsx1000.glb'),
    loadOptionalGlb(gltfLoader, './models/grama-tufo.glb')
  ]);

  const models = {
    capivara, lixeira, portaria, aviao, revolver38, grenade, marretaThor,
    mesaSinuca, jukebox, fliperama, bmwGs1250, suzukiGsx1000, gramaTufo
  };
  setProgress(88, 'Montando Fase 1 — Jardim Europa...');

  const world = buildCondoScene(scene, models);
  const player = new PirulitoPlayer(scene, pirulitoData);
  const entities = new EntityManager(scene, models, world.housePositions, sound);
  const sky = new SkyManager(scene, models, sound);
  const weapons = new WeaponSystem(scene, models, player, sound);
  const endgame = new EndgameManager(scene, sound);
  const barMazola = new BarMazolaManager(scene, models, sound);

  const state = {
    mode: 'start', // 'start' | 'playing' | 'cutscene' | 'paused' | 'backpack' | 'shelf2' | 'barShop' | 'arcade' | 'jukebox' | 'ended'
    difficulty: 'medium',
    lives: 20,
    trash: 0,
    score: 0,
    coins: 0,
    farts: 5,
    cameraShake: 0,
    gateWarnCooldown: 0,
    jukeboxSelectedIdx: 0,
    tvActive: false,
    ownedClothing: new Set()
  };

  const arcadeRunner = new ArcadeRunner(
    arcadeCanvas,
    (sc) => {
      if (arcadeScoreEl) arcadeScoreEl.textContent = `${sc}`;
    },
    sound,
    () => closeSubModals()
  );

  let uiFocusIdx = 0;
  function getActiveOverlay() {
    if (state.mode === 'start') return overlayStart;
    if (state.mode === 'paused') return overlayPause;
    if (state.mode === 'backpack') return overlayBackpack;
    if (state.mode === 'shelf2') return overlayShelf2;
    if (state.mode === 'barShop') return overlayBarShop;
    if (state.mode === 'jukebox') return overlayJukebox;
    if (state.mode === 'ended') return overlayEnd;
    return null;
  }

  function getFocusableControls(overlay) {
    if (!overlay) return [];
    return Array.from(overlay.querySelectorAll('button:not(.hidden), a.secondary-btn:not(.hidden)'));
  }

  function applyUiFocus(idx = 0) {
    document.querySelectorAll('.ui-focus').forEach((el) => el.classList.remove('ui-focus'));
    const overlay = getActiveOverlay();
    const controls = getFocusableControls(overlay);
    if (!controls.length) return;
    uiFocusIdx = ((idx % controls.length) + controls.length) % controls.length;
    const target = controls[uiFocusIdx];
    target.classList.add('ui-focus');
    target.scrollIntoView({ block: 'nearest' });
  }

  function handleUiEvent(cmd) {
    const overlay = getActiveOverlay();
    if (!overlay) return;
    const controls = getFocusableControls(overlay);
    if (!controls.length) return;

    if (cmd === 'back') {
      if (['paused', 'backpack', 'shelf2', 'barShop', 'jukebox'].includes(state.mode)) {
        closeSubModals();
      }
      return;
    }
    if (cmd === 'confirm') {
      const target = controls[uiFocusIdx] || controls[0];
      if (target && !target.disabled) {
        target.click();
      } else if (target?.disabled) {
        showToast('🪙 Moedas insuficientes para este item!');
      }
      return;
    }

    const step = cmd === 'down' || cmd === 'right' ? 1 : -1;
    applyUiFocus(uiFocusIdx + step);
  }

  function hideBarTv(unload = false) {
    barTvWrap.classList.add('hidden');
    if (unload && state.tvActive) {
      barTvFrame.src = 'about:blank';
      state.tvActive = false;
    }
  }

  function isUnlockModalOpen() {
    return !unlockEl.classList.contains('hidden');
  }

  function isAnyModalOpen() {
    return state.mode !== 'playing' || isUnlockModalOpen();
  }

  function showUnlockShowcase({ badge, icon, title, subtitle, footer, duration = 3400 }) {
    document.getElementById('unlock-badge').textContent = badge || '🏆 CONQUISTA SECRETA DESBLOQUEADA!';
    document.getElementById('unlock-icon').textContent = icon || '🏆';
    document.getElementById('unlock-title').textContent = title || 'CONQUISTA!';
    document.getElementById('unlock-subtitle').textContent = subtitle || '';
    document.getElementById('unlock-footer').textContent = footer || '';
    unlockEl.classList.remove('hidden');
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(() => unlockEl.classList.add('hidden'), duration);
  }

  const npcs = new NpcManager(scene, world.housePositions, sound, (rewardId, message) => {
    if (rewardId !== 'dogs') {
      weapons.grant(rewardId);
    }
    const showcaseMap = {
      poolCue: { icon: '🎱', title: 'TACO DE SINUCA!', subtitle: '🎱 Guardado na Mochila (S) • Use com R ou T!', footer: '🎱 Segredo do Dorivaa (Casa 1)!' },
      grenade: { icon: '💣', title: '3 GRANADAS DO MARIO!', subtitle: '💣 Guardadas na Mochila (S) • Use com R ou T!', footer: '😠 Segredo do Mario (Casa 10)!' },
      warTank: { icon: '🪖', title: 'TANQUE DE GUERRA!', subtitle: '🚀 5 Mísseis na Mochila (S) • Use com R ou T!', footer: '🎮 Segredo do Hiago (Casa 30)!' },
      dogs: { icon: '🐶', title: 'CHICO & BENTO NO PASSEIO!', subtitle: '🐶 20s passeando e mordendo Capivaras!', footer: '❤️ Segredo da Milena (Casa 4)!' }
    };
    if (showcaseMap[rewardId]) showUnlockShowcase(showcaseMap[rewardId]);
    else showToast(message);
    updateHud();
  });

  function addScore(basePoints) {
    const diff = DIFFICULTY_LEVELS[state.difficulty] || DIFFICULTY_LEVELS.medium;
    const gained = Math.round(basePoints * diff.scoreMult);
    state.score += gained;
    return gained;
  }

  function awardEnemyDefeat(enemy) {
    sound.playCapybaraHit();
    const coinsWon = enemy.isGolden ? 3 : 1;
    const ptsWon = addScore(enemy.isGolden ? 300 : 150);
    state.coins += coinsWon;
    showToast(enemy.isGolden ? `✨ Capivara Dourada! +${coinsWon} Moedas (+${ptsWon})` : `👼 Capivara Anjo! +1 Moeda`);
    updateHud();
  }

  function applyDifficultyUi(diffId) {
    state.difficulty = DIFFICULTY_LEVELS[diffId] ? diffId : 'medium';
    const cfg = DIFFICULTY_LEVELS[state.difficulty];
    document.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === state.difficulty);
    });
    document.getElementById('menu-diff-desc').textContent = cfg.desc;
    document.getElementById('pause-diff-desc').textContent = cfg.desc;
  }

  function updateHud() {
    document.getElementById('hud-lives').textContent = `X ${state.lives}`;
    document.getElementById('hud-farts').textContent = `X ${state.farts}`;
    document.getElementById('hud-trash').textContent = `${state.trash}/${WORLD.houseCount}`;
    document.getElementById('hud-score').textContent = `${state.score}`;
    document.getElementById('hud-coins').textContent = `${state.coins}`;

    const pct = Math.round((state.trash / WORLD.houseCount) * 100);
    document.getElementById('hud-progress-fill').style.width = `${pct}%`;
    document.getElementById('hud-progress-text').textContent = `${pct}%`;

    document.getElementById('hud-key').classList.toggle('hidden', !endgame.hasKey);
    const objEl = document.getElementById('hud-objective');
    if (state.trash < WORLD.houseCount) {
      objEl.textContent = `🗑️ Faltam ${WORLD.houseCount - state.trash}`;
    } else if (!endgame.gateOpened) {
      objEl.textContent = '🔑 Vá abrir o Portão!';
    } else {
      objEl.textContent = barMazola.inside ? '🌀 Saia p/ o Portal!' : '🌀 Vá ao Bar / Portal!';
    }

    // Slots 1 (R) e 2 (T) no HUD e no Touch
    for (let s = 0; s < 2; s++) {
      const id = weapons.equippedSlots[s];
      const def = id ? WEAPON_CATALOG[id] : null;
      const ammo = def ? weapons.owned[def.id] : 0;
      const hudBtn = document.getElementById(`hud-slot${s + 1}`);
      const iconEl = document.getElementById(`hud-slot${s + 1}-icon`);
      const labelEl = document.getElementById(`hud-slot${s + 1}-label`);
      const touchBtn = document.getElementById(`touch-slot${s}`);
      const keyName = s === 0 ? 'R' : 'T';

      if (def) {
        hudBtn.classList.add('active');
        iconEl.textContent = def.icon;
        labelEl.textContent = `${keyName} (${def.infinite ? '∞' : ammo})`;
        touchBtn?.classList.remove('hidden');
        if (touchBtn) touchBtn.textContent = def.icon;
      } else {
        hudBtn.classList.remove('active');
        iconEl.textContent = '▫️';
        labelEl.textContent = keyName;
        touchBtn?.classList.add('hidden');
      }
    }

    if (barMazola.inside) {
      document.getElementById('hud-house').textContent = '🍺 Bar do Mazola';
    } else if (player.root.position.x > WORLD.gateX) {
      document.getElementById('hud-house').textContent = 'Área do Bar / Portal';
    } else {
      const nearestHouse = world.housePositions.reduce(
        (best, h) => (Math.abs(h.x - player.root.position.x) < Math.abs(best.x - player.root.position.x) ? h : best),
        world.housePositions[0]
      );
      document.getElementById('hud-house').textContent = player.root.position.x < 5 ? 'Portaria' : `Casa ${nearestHouse.houseNum}`;
    }
  }

  function renderBackpackModal() {
    const list = document.getElementById('backpack-list');
    list.innerHTML = '';
    const ownedDefs = Object.values(WEAPON_CATALOG).filter((def) => weapons.hasWeapon(def.id));

    if (ownedDefs.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'desc';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = 'Sua mochila está vazia! Descubra segredos clicando nos moradores (Dorivaa, Mario, Hiago) ou compre armas dentro do Bar do Mazola.';
      list.appendChild(empty);
      return;
    }

    for (const def of ownedDefs) {
      const ammo = weapons.owned[def.id];
      const inSlot0 = weapons.equippedSlots[0] === def.id;
      const inSlot1 = weapons.equippedSlots[1] === def.id;
      const card = document.createElement('div');
      card.className = `weapon-card${inSlot0 || inSlot1 ? ' equipped' : ''}`;

      const head = document.createElement('div');
      head.className = 'weapon-card-head';
      const thumb = document.createElement('img');
      thumb.className = 'item-thumb';
      thumb.src = getItemThumbnail(def.id);
      thumb.alt = def.name;
      const info = document.createElement('div');
      info.className = 'weapon-card-info';

      const title = document.createElement('div');
      title.className = 'weapon-title';
      title.textContent = `${def.icon} ${def.name}`;

      const meta = document.createElement('div');
      meta.className = 'weapon-meta';
      meta.textContent = `Munição: ${def.infinite ? 'Infinita (∞)' : `${ammo}x`}`;

      info.append(title, meta);
      head.append(thumb, info);

      const row = document.createElement('div');
      row.className = 'slot-btn-row';

      const b0 = document.createElement('button');
      b0.type = 'button';
      b0.className = 'weapon-action-btn';
      b0.textContent = inSlot0 ? 'Slot R ✓' : 'Equipar R';
      b0.onclick = () => {
        weapons.equipSlot(0, inSlot0 ? null : def.id);
        updateHud();
        renderBackpackModal();
      };

      const b1 = document.createElement('button');
      b1.type = 'button';
      b1.className = 'weapon-action-btn';
      b1.textContent = inSlot1 ? 'Slot T ✓' : 'Equipar T';
      b1.onclick = () => {
        weapons.equipSlot(1, inSlot1 ? null : def.id);
        updateHud();
        renderBackpackModal();
      };

      row.append(b0, b1);
      card.append(head, row);
      list.appendChild(card);
    }
    applyUiFocus(uiFocusIdx);
  }

  function renderBarShopModal() {
    document.getElementById('bar-shop-coins').textContent = `${state.coins}`;
    const list = document.getElementById('bar-shop-list');
    list.innerHTML = '';

    const shopDefs = Object.values(WEAPON_CATALOG).filter((d) => d.shopShelf === 3);
    for (const def of shopDefs) {
      const owned = weapons.hasWeapon(def.id);
      const card = document.createElement('div');
      card.className = `weapon-card${owned ? ' equipped' : ''}`;

      const head = document.createElement('div');
      head.className = 'weapon-card-head';
      const thumb = document.createElement('img');
      thumb.className = 'item-thumb';
      thumb.src = getItemThumbnail(def.id);
      thumb.alt = def.name;
      const info = document.createElement('div');
      info.className = 'weapon-card-info';

      const title = document.createElement('div');
      title.className = 'weapon-title';
      title.textContent = `${def.icon} ${def.name}`;

      const meta = document.createElement('div');
      meta.className = 'weapon-meta';
      meta.textContent = def.infinite ? 'Uso infinito (∞)' : `${def.ammoDefault} unidades`;

      info.append(title, meta);
      head.append(thumb, info);

      const btn = document.createElement('button');
      btn.type = 'button';
      if (owned && def.infinite) {
        btn.className = 'weapon-action-btn';
        btn.textContent = 'Já na Mochila ✓';
        btn.disabled = true;
      } else {
        const canBuy = state.coins >= def.price;
        btn.className = `weapon-action-btn ${canBuy ? 'buy' : 'locked'}`;
        btn.textContent = `Comprar (${def.price} 🪙)`;
        btn.disabled = !canBuy;
        btn.onclick = () => {
          if (state.coins < def.price) return;
          state.coins -= def.price;
          weapons.grant(def.id);
          sound.unlockSecret();
          showToast(`${def.icon} ${def.name} guardado na Mochila (S)!`);
          updateHud();
          renderBarShopModal();
        };
      }

      card.append(head, btn);
      list.appendChild(card);
    }
    applyUiFocus(uiFocusIdx);
  }

  function renderShelf2Modal() {
    document.getElementById('shelf2-coins').textContent = `${state.coins}`;
    const list = document.getElementById('shelf2-list');
    list.innerHTML = '';

    for (const item of SHELF2_ITEMS) {
      const owned = item.type === 'clothing' && state.ownedClothing.has(item.id);
      const card = document.createElement('div');
      card.className = `weapon-card${owned ? ' equipped' : ''}`;

      const head = document.createElement('div');
      head.className = 'weapon-card-head';
      const thumb = document.createElement('img');
      thumb.className = 'item-thumb';
      thumb.src = getItemThumbnail(item.id);
      thumb.alt = item.name;
      const info = document.createElement('div');
      info.className = 'weapon-card-info';

      const title = document.createElement('div');
      title.className = 'weapon-title';
      title.textContent = `${item.icon} ${item.name}`;

      const meta = document.createElement('div');
      meta.className = 'weapon-meta';
      meta.textContent = item.desc;

      info.append(title, meta);
      head.append(thumb, info);

      const btn = document.createElement('button');
      btn.type = 'button';

      if (owned) {
        btn.className = 'weapon-action-btn';
        btn.textContent = 'Equipar ✓';
        btn.onclick = () => {
          player.equipAccessory(item.id);
          showToast(`${item.icon} ${item.name} equipado!`);
          renderShelf2Modal();
        };
      } else {
        const canBuy = state.coins >= item.price;
        btn.className = `weapon-action-btn ${canBuy ? 'buy' : 'locked'}`;
        btn.textContent = `Comprar (${item.price} 🪙)`;
        btn.disabled = !canBuy;
        btn.onclick = () => {
          if (state.coins < item.price) return;
          state.coins -= item.price;
          sound.unlockSecret();
          if (item.id === 'heinekenBeer') {
            const maxL = (DIFFICULTY_LEVELS[state.difficulty] || DIFFICULTY_LEVELS.medium).lives;
            state.lives = Math.min(maxL, state.lives + 5);
            showToast('🍺 Cerveja Heineken! +5 Vidas ❤️');
          } else if (item.id === 'weedJoint') {
            player.drunkTimer = 20;
            showToast('🍫 Cigarro de Chocolate! 20s Doidão 😵‍💫');
          } else {
            state.ownedClothing.add(item.id);
            player.equipAccessory(item.id);
            showToast(`${item.icon} ${item.name} comprado e equipado!`);
          }
          updateHud();
          renderShelf2Modal();
        };
      }

      card.append(head, btn);
      list.appendChild(card);
    }
    applyUiFocus(uiFocusIdx);
  }

  function renderJukeboxModal() {
    const list = document.getElementById('jukebox-list');
    list.innerHTML = '';
    JUKEBOX_TRACKS.forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isPlaying = barMazola.currentTrackId === track.id;
      btn.className = `secondary-btn jukebox-btn${isPlaying ? ' playing' : ''}`;
      btn.textContent = `${track.icon} ${track.title}${isPlaying ? ' 🔊 Tocando' : ''}`;
      btn.onclick = () => {
        sound.unlock();
        barMazola.playJukeboxTrack(track, () => {
          showToast('🔇 Clique novamente ou verifique o som do navegador!');
        });
        showToast(`🎵 Tocando: ${track.title}`);
        renderJukeboxModal();
      };
      list.appendChild(btn);
    });
    applyUiFocus(uiFocusIdx);
  }

  function openArcade(kind) {
    state.mode = 'arcade';
    hideBarTv(false);
    if (kind === 'invaders') {
      arcadeTitleEl.textContent = '👾 Space Invaders';
      arcadeHintEl.textContent = 'Setas/Joystick movem • Espaço/A atira • ESC ou B/Start sai';
    } else {
      arcadeTitleEl.textContent = '🧱 Tetris';
      arcadeHintEl.textContent = 'Setas/Joystick movem • ⬆️/Espaço/A gira • ESC ou B/Start sai';
    }
    overlayArcade.classList.remove('hidden');
    arcadeRunner.start(kind);
  }

  function closeSubModals() {
    if (state.mode === 'arcade') {
      const earned = arcadeRunner.stop();
      if (earned > 0) {
        const pts = addScore(earned);
        showToast(`🕹️ Fliperama concluído! +${pts} pontos somados!`);
        updateHud();
      }
    }
    overlayPause.classList.add('hidden');
    overlayBackpack.classList.add('hidden');
    overlayShelf2.classList.add('hidden');
    overlayBarShop.classList.add('hidden');
    overlayArcade.classList.add('hidden');
    overlayJukebox.classList.add('hidden');
    if (state.mode !== 'start' && state.mode !== 'ended' && state.mode !== 'cutscene') {
      state.mode = 'playing';
    }
  }

  function saveGame() {
    const payload = {
      difficulty: state.difficulty,
      lives: state.lives,
      trash: state.trash,
      score: state.score,
      coins: state.coins,
      farts: state.farts,
      playerX: player.root.position.x,
      playerZ: player.root.position.z,
      hasKey: endgame.hasKey,
      gateOpened: endgame.gateOpened,
      collectedHouses: entities.bins.filter((b) => b.collected).map((b) => b.houseNum),
      weapons: weapons.serialize()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    document.getElementById('pause-save-status').textContent = '✅ Jogo salvo com sucesso!';
    btnContinueSave.classList.remove('hidden');
  }

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      restartGame(saved.difficulty || 'medium');
      state.lives = saved.lives ?? state.lives;
      state.trash = saved.trash ?? 0;
      state.score = saved.score ?? 0;
      state.coins = saved.coins ?? 0;
      state.farts = saved.farts ?? 5;
      player.root.position.set(saved.playerX ?? 2, 0, saved.playerZ ?? 0.4);
      const setCollected = new Set(saved.collectedHouses || []);
      for (const b of entities.bins) {
        if (setCollected.has(b.houseNum)) {
          b.collected = true;
          b.stinkGroup.visible = false;
          b.ring.visible = false;
        }
      }
      if (saved.hasKey) endgame.grantKey();
      if (saved.gateOpened) {
        endgame.gateOpened = true;
        player.setHoldingKey(false);
        player.setBounds({ maxX: WORLD.maxX });
      } else if (saved.hasKey) {
        player.setHoldingKey(true);
      }
      weapons.restore(saved.weapons);
      updateHud();
      showToast('💾 Jogo salvo carregado!');
    } catch {
      showToast('Não foi possível carregar o save.');
    }
  }

  function finishGame(victory) {
    state.mode = 'ended';
    arcadeRunner.stop();
    hideBarTv(true);
    sound.stopMusic();
    barMazola.stopJukebox();
    document.getElementById('end-title').textContent = victory ? '🎉 Fase 1 Concluída!' : '💀 Game Over';
    document.getElementById('end-desc').textContent = victory
      ? 'Parabéns! Você concluiu o Jardim Europa, passou pelo Bar do Mazola e falou com o Zelador Pedro!'
      : 'Pirulito ficou sem vidas! Tente novamente.';
    document.getElementById('stat-trash').textContent = `${state.trash}/${WORLD.houseCount}`;
    document.getElementById('stat-score').textContent = `${state.score}`;
    document.getElementById('stat-coins').textContent = `${state.coins}`;
    overlayEnd.classList.remove('hidden');
    if (victory) sound.victory();
  }

  function restartGame(diffOverride) {
    if (diffOverride) applyDifficultyUi(diffOverride);
    const diff = DIFFICULTY_LEVELS[state.difficulty] || DIFFICULTY_LEVELS.medium;
    state.lives = diff.lives;
    state.trash = 0;
    state.score = 0;
    state.coins = 0;
    state.farts = 5;
    state.mode = 'playing';
    state.ownedClothing.clear();

    arcadeRunner.stop();
    hideBarTv(true);
    player.reset();
    entities.reset();
    npcs.reset();
    sky.reset();
    weapons.reset();
    endgame.reset();
    barMazola.inside = false;
    barMazola.stopJukebox();

    sound.unlock();
    sound.startStage1Music();

    overlayStart.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayBackpack.classList.add('hidden');
    overlayShelf2.classList.add('hidden');
    overlayBarShop.classList.add('hidden');
    overlayArcade.classList.add('hidden');
    overlayJukebox.classList.add('hidden');
    overlayEnd.classList.add('hidden');
    unlockEl.classList.add('hidden');
    hudEl.classList.remove('hidden');
    updateHud();
  }

  function handleAction(action) {
    if (action === 'pause') {
      if (state.mode === 'playing') {
        state.mode = 'paused';
        hideBarTv(false);
        document.getElementById('pause-save-status').textContent = '';
        overlayPause.classList.remove('hidden');
        applyUiFocus(0);
      } else if (['paused', 'backpack', 'shelf2', 'barShop', 'arcade', 'jukebox'].includes(state.mode)) {
        closeSubModals();
      }
      return;
    }

    if (action === 'backpack') {
      if (state.mode === 'playing') {
        state.mode = 'backpack';
        hideBarTv(false);
        uiFocusIdx = 0;
        renderBackpackModal();
        overlayBackpack.classList.remove('hidden');
      } else if (state.mode === 'backpack') {
        closeSubModals();
      }
      return;
    }

    if (isAnyModalOpen()) return;
    sound.unlock();

    if (action === 'jump') {
      if (player.jump()) sound.jump();
      return;
    }

    if (action === 'hand') {
      // Interações dentro do Bar do Mazola
      if (barMazola.inside) {
        barMazola.interactInside(player, {
          onExit: () => {
            hideBarTv(true);
            barMazola.exit(player, endgame.gateOpened);
            sound.startStage1Music();
            showToast('Saiu do Bar do Mazola! Vá até o Portal 🌀');
            updateHud();
          },
          onOpenJukebox: () => {
            state.mode = 'jukebox';
            hideBarTv(false);
            uiFocusIdx = 0;
            renderJukeboxModal();
            overlayJukebox.classList.remove('hidden');
          },
          onCoxinha: () => {
            const maxL = (DIFFICULTY_LEVELS[state.difficulty] || DIFFICULTY_LEVELS.medium).lives;
            state.lives = Math.min(maxL, state.lives + 3);
            player.triggerConsume('coxinha');
            showToast('🍗 Coxinha & Coca geladinha! +3 Vidas ❤️');
            updateHud();
          },
          onPinga: () => {
            player.triggerConsume('pinga');
            showToast('☠️ Pinga da Caveira! Pirulito ficou bêbado! 😵‍💫');
          },
          onFernando: () => showToast('🧑 Fernando: "Fala Pirulito! Bem-vindo ao Bar do Mazola!"'),
          onTruco: () => showToast('🃏 Mesa de Truco! Zap, 7 Copas, Espadilha e 7 Ouros na mesa!'),
          onOpenShelf2: () => {
            state.mode = 'shelf2';
            hideBarTv(false);
            uiFocusIdx = 0;
            renderShelf2Modal();
            overlayShelf2.classList.remove('hidden');
          },
          onOpenBarShop: () => {
            state.mode = 'barShop';
            hideBarTv(false);
            uiFocusIdx = 0;
            renderBarShopModal();
            overlayBarShop.classList.remove('hidden');
          },
          onOpenArcade: (kind) => openArcade(kind)
        });
        return;
      }

      // Entrar no Bar do Mazola (na rua após o Portão)
      if (endgame.gateOpened && Math.abs(player.root.position.x - barMazola.doorX) < 3.6) {
        barMazola.enter(player);
        showToast('🍺 Bem-vindo ao Bar do Mazola! Use Q para interagir.');
        updateHud();
        return;
      }

      player.triggerAttack('hand');
      const bin = entities.findNearestBin(player.root.position, 3.4);
      if (bin && entities.collectBin(bin)) {
        state.trash += 1;
        const pts = addScore(100);
        sound.trash();
        showToast(`🗑️ Lixo da Casa ${bin.houseNum} recolhido! (+${pts})`);
        if (state.trash >= WORLD.houseCount && !endgame.hasKey) {
          endgame.grantKey();
          player.setHoldingKey(true);
          sound.unlockSecret();
          showUnlockShowcase({
            badge: '🔑 CHAVE CONQUISTADA!',
            icon: '🔑',
            title: 'CHAVE DO PORTÃO!',
            subtitle: 'Todas as 15 lixeiras limpas! Vá até o Portão no final da rua!',
            footer: 'Abra o portão para visitar o Bar do Mazola e o Portal!'
          });
        }
        updateHud();
        return;
      }
      const npc = npcs.findNearestNpc(player.root.position, 4.4);
      if (npc) {
        npcs.interact(npc, player.root.position);
        return;
      }
      showToast('Aproxime-se de uma lixeira, morador ou porta!');
      return;
    }

    if (action === 'kick') {
      if (player.actionLockTimer > 0.08) return;
      player.triggerAttack('kick');
      sound.kick();
      setTimeout(() => {
        if (state.mode !== 'playing') return;
        const capy = entities.findKickTarget(player.root.position, player.facing);
        if (capy && entities.defeatEnemy(capy, player.facing)) {
          state.cameraShake = 0.24;
          sound.playSfxFile('soco_na_cara', 0.65);
          awardEnemyDefeat(capy);
        }
      }, 155);
      return;
    }

    if (action === 'bat') {
      if (player.actionLockTimer > 0.08) return;
      player.triggerAttack('bat');
      sound.kick();
      return;
    }

    if (action === 'slot0' || action === 'slot1') {
      const slotIdx = action === 'slot0' ? 0 : 1;
      const res = weapons.useSlot(
        slotIdx,
        entities,
        sky,
        (enemy) => awardEnemyDefeat(enemy),
        () => {
          const pts = addScore(400);
          showUnlockShowcase({
            badge: '✈️ CONQUISTA AÉREA!',
            icon: '✈️',
            title: 'AVIÃO ABATIDO!',
            subtitle: `🔥 +${pts} Pontos bônus de precisão!`,
            footer: 'Céu do Condomínio Carpe Diem limpo!',
            duration: 2800
          });
          updateHud();
        }
      );
      if (res.msg || res.reason) showToast(res.msg || res.reason);
      updateHud();
      return;
    }

    if (action === 'fart') {
      if (state.farts <= 0) {
        showToast('💨 Sem puns restantes nesta fase!');
        return;
      }
      state.farts -= 1;
      sound.fart();
      entities.spawnFartCloud(player.root.position);
      npcs.reactToFart(player.root.position);
      let hitCount = 0;
      for (const enemy of entities.enemies) {
        if (enemy.state !== 'alive') continue;
        const d = Math.hypot(enemy.group.position.x - player.root.position.x, enemy.group.position.z - player.root.position.z);
        if (d < 7.5 && entities.defeatEnemy(enemy, player.facing)) {
          hitCount += 1;
          awardEnemyDefeat(enemy);
        }
      }
      if (hitCount === 0) showToast('💨 Pirulito soltou um pum!');
      updateHud();
    }
  }

  const raycaster = new THREE.Raycaster();
  function handleTapCanvas(ndcX, ndcY) {
    if (isAnyModalOpen()) return;
    if (barMazola.inside) {
      handleAction('hand');
      return;
    }
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const allClickables = [...entities.clickableMeshes, ...npcs.clickableMeshes];
    const hits = raycaster.intersectObjects(allClickables, false);
    if (!hits.length) return;
    const entity = hits[0].object.userData.entity;
    if (!entity) return;

    if (entity.type === 'npc') {
      const d = Math.hypot(entity.root.position.x - player.root.position.x, entity.root.position.z - player.root.position.z);
      if (d <= 6.5) npcs.interact(entity, player.root.position);
      else showToast(`Chegue mais perto de ${entity.name} para conversar!`);
      return;
    }

    const targetPos = entity.group.position;
    const dist = Math.hypot(targetPos.x - player.root.position.x, targetPos.z - player.root.position.z);
    if (entity.type === 'bin') {
      if (dist > 3.5) { showToast('Aproxime o Pirulito da lixeira para coletar!'); return; }
      handleAction('hand');
    } else if (entity.type === 'enemy') {
      if (dist > 2.55) { showToast('Chegue perto da Capivara para chutar!'); return; }
      player.facing = targetPos.x >= player.root.position.x ? 1 : -1;
      handleAction('kick');
    }
  }

  const input = new InputController(canvas, handleAction, handleTapCanvas, handleUiEvent);

  // Liga seletores de dificuldade no Menu e na Pausa
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyDifficultyUi(btn.dataset.diff));
  });
  applyDifficultyUi('medium');

  if (localStorage.getItem(SAVE_KEY)) {
    btnContinueSave.classList.remove('hidden');
  }

  btnStart.disabled = false;
  setProgress(100, 'Pronto para jogar!');
  btnStart.addEventListener('click', () => restartGame());
  btnContinueSave.addEventListener('click', loadSavedGame);
  document.getElementById('btn-resume').addEventListener('click', closeSubModals);
  document.getElementById('btn-save-game').addEventListener('click', saveGame);
  document.getElementById('btn-restart-pause').addEventListener('click', () => restartGame());
  document.getElementById('btn-play-again').addEventListener('click', () => restartGame());
  document.getElementById('btn-pause').addEventListener('click', () => handleAction('pause'));
  document.getElementById('btn-backpack').addEventListener('click', () => handleAction('backpack'));
  document.getElementById('btn-close-backpack').addEventListener('click', closeSubModals);
  document.getElementById('btn-close-shelf2').addEventListener('click', closeSubModals);
  document.getElementById('btn-close-bar-shop').addEventListener('click', closeSubModals);
  document.getElementById('btn-close-arcade').addEventListener('click', closeSubModals);
  document.getElementById('btn-stop-jukebox').addEventListener('click', () => {
    barMazola.stopJukebox();
    showToast('🔇 Jukebox parada.');
    renderJukeboxModal();
  });
  document.getElementById('btn-close-jukebox').addEventListener('click', closeSubModals);

  // Navegação unificada por teclado em TODOS os menus (Setas + Enter/Space + ESC)
  window.addEventListener('keydown', (e) => {
    if (state.mode === 'playing' || state.mode === 'cutscene' || state.mode === 'arcade') return;
    if (e.code === 'ArrowUp') { e.preventDefault(); handleUiEvent('up'); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); handleUiEvent('down'); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); handleUiEvent('left'); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); handleUiEvent('right'); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); handleUiEvent('confirm'); }
  });
  document.getElementById('hud-slot1').addEventListener('click', () => handleAction('slot0'));
  document.getElementById('hud-slot2').addEventListener('click', () => handleAction('slot1'));
  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });
  document.getElementById('btn-back-menu').addEventListener('click', () => {
    closeSubModals();
    hideBarTv(true);
    sound.stopMusic();
    barMazola.stopJukebox();
    state.mode = 'start';
    hudEl.classList.add('hidden');
    overlayStart.classList.remove('hidden');
  });
  document.getElementById('btn-mute').addEventListener('click', (e) => {
    const muted = sound.toggleMute();
    barMazola.setMuted(muted);
    e.currentTarget.textContent = muted ? '🔇' : '🔊';
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;
    input.pollGamepad(dt, state.mode);

    // Pausa global: se QUALQUER modal/overlay estiver aberto, congela 100% da simulação atrás!
    if (state.mode === 'playing' && !isUnlockModalOpen()) {
      const diff = DIFFICULTY_LEVELS[state.difficulty] || DIFFICULTY_LEVELS.medium;
      const moveVec = input.getMoveVector();
      player.update(dt, moveVec);
      // Atualiza armas, empunhadura sincronizada na mão e efeitos (giz azul) tanto fora quanto dentro do Bar!
      weapons.update(dt, entities, sky, barMazola.inside);

      if (!barMazola.inside) {
        world.update(dt, player.root.position.x);
        sky.update(dt, elapsed, player.root.position.x);
        npcs.update(dt, elapsed, player.root.position, player.facing, entities.enemies, (enemy) => {
          if (entities.defeatEnemy(enemy, player.facing)) awardEnemyDefeat(enemy);
        });
        entities.update(
          dt,
          elapsed,
          player.root.position,
          () => {
            if (player.damage(diff.immortal)) {
              state.lives -= 1;
              sound.hurt();
              showToast('💥 Ai! Auréola de proteção ativa por 5s!');
              updateHud();
              if (state.lives <= 0) finishGame(false);
            }
          },
          diff.speedMult
        );

        // Checa Portão / Chave / Portal (com animação 3D de abrir o cadeado!)
        if (!endgame.gateOpened && player.root.position.x >= WORLD.gateX - 1.6) {
          if (endgame.hasKey) {
            endgame.tryOpenGate(player, () => {
              player.setBounds({ maxX: WORLD.maxX });
              showToast('🔓 Cadeado aberto! Visite o Bar do Mazola ou siga para o Portal 🌀!');
              updateHud();
            });
          } else if (state.gateWarnCooldown <= 0) {
            state.gateWarnCooldown = 2.5;
            sound.playSfxFile('sfx-cadeado', 0.55);
            showToast(`🔒 Portão trancado! Recolha as ${WORLD.houseCount - state.trash} lixeiras restantes!`);
          }
        }
        if (state.gateWarnCooldown > 0) state.gateWarnCooldown -= dt;

        const evt = endgame.update(dt, elapsed, player.root.position);
        if (evt === 'enterPortal') {
          state.mode = 'cutscene';
          player.playAnim('parado', 0.1);
          endgame.startPedroCutscene(player.root.position, () => finishGame(true));
        }

        const desiredX = player.root.position.x + 2.2;
        const desiredZ = 13.8 + player.root.position.z * 0.35;
        camera.position.x += (desiredX - camera.position.x) * Math.min(1, dt * 6);
        camera.position.z += (desiredZ - camera.position.z) * Math.min(1, dt * 5);
        let shakeX = 0;
        let shakeY = 0;
        if (state.cameraShake > 0) {
          state.cameraShake = Math.max(0, state.cameraShake - dt);
          const amp = state.cameraShake * 1.1;
          shakeX = (Math.random() - 0.5) * amp;
          shakeY = (Math.random() - 0.5) * amp;
        }
        camera.position.y = 6.1 + shakeY;
        const drunkTilt = player.drunkTimer > 0 ? Math.sin(elapsed * 3.5) * 0.14 : 0;
        camera.lookAt(camera.position.x - 0.6 + shakeX + drunkTilt * 2.5, 1.35 + shakeY + Math.cos(elapsed * 2.8) * (player.drunkTimer > 0 ? 0.18 : 0), -1.6);
      } else {
        // Câmera aconchegante dentro do Bar do Mazola 3D (alcance até os fliperamas X = 29)
        const targetX = THREE.MathUtils.clamp(player.root.position.x, barMazola.interiorOriginX + 5.5, barMazola.interiorOriginX + 26.5);
        camera.position.x += (targetX - camera.position.x) * Math.min(1, dt * 6);
        const drunkSway = player.drunkTimer > 0 ? Math.sin(elapsed * 3.6) * 0.28 : 0;
        camera.position.y = 4.6 + (player.drunkTimer > 0 ? Math.cos(elapsed * 2.9) * 0.16 : 0);
        camera.position.z = 9.5;
        camera.lookAt(camera.position.x + drunkSway, 1.5, -2.5);

        // Anima as telas 3D dos fliperamas e toca o som 8-bit com efeito espacial de distância!
        barMazola.updateArcadeScreens(elapsed);
        barMazola.updateSpatialArcadeAudio(dt, player.root.position.x);

        // Projeta a TV com vídeo real do YouTube exatamente sobre a moldura 3D
        const tvRect = barMazola.projectTvToScreen(camera, window.innerWidth, window.innerHeight);
        if (tvRect) {
          if (!state.tvActive) {
            barTvFrame.src = BAR_TV_EMBED_URL;
            state.tvActive = true;
          }
          barTvWrap.style.left = `${tvRect.left}px`;
          barTvWrap.style.top = `${tvRect.top}px`;
          barTvWrap.style.width = `${tvRect.width}px`;
          barTvWrap.style.height = `${tvRect.height}px`;
          barTvWrap.classList.remove('hidden');
        } else {
          hideBarTv(false);
        }
      }

      updateHud();
    } else if (state.mode === 'cutscene') {
      endgame.update(dt, elapsed, player.root.position);
      camera.position.x += (player.root.position.x + 1.4 - camera.position.x) * Math.min(1, dt * 4);
      camera.position.y = 3.8;
      camera.position.z = 9.2;
      camera.lookAt(player.root.position.x + 1.2, 1.7, player.root.position.z);
    }

    renderer.render(scene, camera);
  }

  animate();
}

boot();
