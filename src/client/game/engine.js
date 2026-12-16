import {
  EXTRA_NPCS_BY_HOUSE,
  GROUND_Y,
  HOUSE_SPACING,
  NPCS_BY_HOUSE,
  START_PADDING,
  TOTAL_CAMPAIGN_STAGES,
  WORLD_HEIGHT,
  getDifficultyConfig,
  getStageConfig
} from './config.js';
import { GameAudio } from './audio.js';
import { GameInput } from './input.js';
import { GameRenderer } from './renderer.js';
import gameConf from '../../conf.json';

export const ITEM_CATALOG = {
  heinekenBeer: {
    id: 'heinekenBeer',
    name: 'Cerveja Heineken',
    category: 'consumable',
    desc: '+5 Vidas',
    price: 10,
    spriteKey: 'itemHeineken',
    icon: '🍺',
    shopShelf: 2
  },
  bluePotion: {
    id: 'bluePotion',
    name: 'Poção Azul Encantada',
    category: 'consumable',
    desc: '+5 Vidas',
    price: 10,
    spriteKey: 'itemBluePotion',
    icon: '🧪',
    shopShelf: null
  },
  yellowCap: {
    id: 'yellowCap',
    name: 'Boné Amarelo',
    category: 'clothing',
    outfitSlot: 'hat',
    desc: 'Boné estiloso',
    price: 10,
    spriteKey: 'itemYellowCap',
    icon: '🧢',
    shopShelf: 2
  },
  hawaiianShirt: {
    id: 'hawaiianShirt',
    name: 'Camisa Havaiana',
    category: 'clothing',
    outfitSlot: 'shirt',
    desc: 'Estampa tropical',
    price: 10,
    spriteKey: 'itemHawaiianShirt',
    icon: '🌺',
    shopShelf: 2
  },
  sunglasses: {
    id: 'sunglasses',
    name: 'Óculos Escuro',
    category: 'clothing',
    outfitSlot: 'glasses',
    desc: 'Estilo patrão',
    price: 10,
    spriteKey: 'itemSunglasses',
    icon: '🕶️',
    shopShelf: 2
  },
  jeansPants: {
    id: 'jeansPants',
    name: 'Calça Jeans',
    category: 'clothing',
    outfitSlot: 'pants',
    desc: 'Jeans azul clássico',
    price: 10,
    spriteKey: 'itemJeansPants',
    icon: '👖',
    shopShelf: 2
  },
  jeansShorts: {
    id: 'jeansShorts',
    name: 'Bermuda Jeans',
    category: 'clothing',
    outfitSlot: 'pants',
    desc: 'Bermuda casual',
    price: 10,
    spriteKey: 'itemJeansShorts',
    icon: '🩳',
    shopShelf: 2
  },
  blackSneaker: {
    id: 'blackSneaker',
    name: 'Sapatênis Preto',
    category: 'clothing',
    outfitSlot: 'shoes',
    desc: 'Preto sola branca',
    price: 10,
    spriteKey: 'itemBlackSneaker',
    icon: '👟',
    shopShelf: 2
  },
  motoHelmet: {
    id: 'motoHelmet',
    name: 'Capacete de Moto',
    category: 'clothing',
    outfitSlot: 'hat',
    desc: 'Proteção radical',
    price: 15,
    spriteKey: 'itemMotoHelmet',
    icon: '⛑️',
    shopShelf: 2
  },
  rollerSkates: {
    id: 'rollerSkates',
    name: 'Patins 4 Rodas',
    category: 'clothing',
    outfitSlot: 'shoes',
    desc: 'Anda mais rápido!',
    price: 20,
    spriteKey: 'itemRollerSkates',
    icon: '🛼',
    shopShelf: 2
  },
  electricScooter: {
    id: 'electricScooter',
    name: 'Motinho Elétrica',
    category: 'clothing',
    outfitSlot: 'vehicle',
    desc: 'Mais rápida que patins!',
    price: 150,
    spriteKey: 'itemElectricScooter',
    icon: '🛵',
    shopShelf: 2
  },
  weedJoint: {
    id: 'weedJoint',
    name: 'Cigarro de Chocolate',
    category: 'consumable',
    desc: '20s Doidão!',
    price: 15,
    spriteKey: 'itemWeedJoint',
    icon: '🍫',
    shopShelf: 2
  },
  revolver38: {
    id: 'revolver38',
    name: 'Revólver .38',
    category: 'weapon',
    desc: '40 balas',
    price: 25,
    ammoDefault: 40,
    spriteKey: 'itemRevolver38',
    icon: '🔫',
    shopShelf: 3
  },
  baseballBat: {
    id: 'baseballBat',
    name: 'Taco de Baseball',
    category: 'weapon',
    desc: 'Golpe potente (∞)',
    price: 25,
    infinite: true,
    spriteKey: 'itemBaseballBat',
    icon: '⚾',
    shopShelf: 3
  },
  captainShield: {
    id: 'captainShield',
    name: 'Escudo do Capitão',
    category: 'weapon',
    desc: 'Rebate inimigos (∞)',
    price: 30,
    infinite: true,
    spriteKey: 'itemCaptainShield',
    icon: '🛡️',
    shopShelf: 3
  },
  thorHammer: {
    id: 'thorHammer',
    name: 'Marreta do Thor',
    category: 'weapon',
    desc: 'Raio elétrico (∞)',
    price: 35,
    infinite: true,
    spriteKey: 'itemThorHammer',
    icon: '🔨',
    shopShelf: 3
  },
  natoCaramelSnack: {
    id: 'natoCaramelSnack',
    name: 'Salgadinho do Nato',
    category: 'weapon',
    desc: '10x Caramelizado!',
    price: 20,
    ammoDefault: 10,
    spriteKey: 'itemNatoSnack',
    icon: '🍿',
    shopShelf: 3
  },
  ak47: {
    id: 'ak47',
    name: 'AK-47',
    category: 'weapon',
    desc: 'Rajada rápida',
    ammoDefault: 50,
    spriteKey: 'itemAk47',
    icon: '🔫',
    shopShelf: null
  },
  laserGun: {
    id: 'laserGun',
    name: 'Arma Laser',
    category: 'weapon',
    desc: '20 tiros de laser!',
    ammoDefault: 20,
    spriteKey: null,
    icon: '⚡',
    shopShelf: null
  },
  grenade: {
    id: 'grenade',
    name: 'Granada',
    category: 'weapon',
    desc: 'Explosão em área',
    ammoDefault: 5,
    spriteKey: 'itemGrenade',
    icon: '💣',
    shopShelf: null
  },
  bazooka: {
    id: 'bazooka',
    name: 'Bazuca Lendária',
    category: 'weapon',
    desc: '3 mísseis explosivos!',
    ammoDefault: 3,
    spriteKey: 'itemBazooka',
    icon: '🚀',
    shopShelf: null
  },
  guinaBeerCan: {
    id: 'guinaBeerCan',
    name: 'Latinha do Guina',
    category: 'weapon',
    desc: '10x Arremessáveis!',
    ammoDefault: 10,
    spriteKey: 'itemGuinaCan',
    icon: '🍺',
    shopShelf: null
  },
  witchBroom: {
    id: 'witchBroom',
    name: 'Vassoura Voadora',
    category: 'consumable',
    desc: 'Voe por 10s!',
    spriteKey: 'itemWitchBroom',
    icon: '🧹',
    shopShelf: null
  },
  vanishWand: {
    id: 'vanishWand',
    name: 'Varinha do Sumiço',
    category: 'weapon',
    desc: 'Feitiço do sumiço (20s)',
    infinite: true,
    spriteKey: 'itemVanishWand',
    icon: '🪄',
    shopShelf: null
  },
  warTank: {
    id: 'warTank',
    name: 'Tanque de Guerra',
    category: 'weapon',
    desc: '5 Mísseis (360°)',
    ammoDefault: 5,
    spriteKey: 'itemWarTank',
    icon: '🪖',
    shopShelf: null
  },
  poolCue: {
    id: 'poolCue',
    name: 'Taco de Sinuca',
    category: 'weapon',
    desc: 'Tacada longa (∞)',
    infinite: true,
    spriteKey: 'itemPoolCue',
    icon: '🎱',
    shopShelf: null
  }
};

export class PirulitoGameEngine {
  constructor(canvas, uiCallbacks) {
    this.canvas = canvas;
    this.ui = uiCallbacks;
    this.audio = new GameAudio();
    this.renderer = new GameRenderer(canvas);
    this.logicalWidth = 960;
    this.logicalHeight = WORLD_HEIGHT;

    this.state = 'menu'; // menu | playing | paused | stageClear | gameover
    this.playerName = '';
    this.difficultyId = 'medium';
    this.difficulty = getDifficultyConfig('medium');
    this.score = 0;
    this.lives = this.difficulty.lives;
    this.capybaraCoins = 0;
    this.thiefCoins = 0;
    this.totalTrashCollected = 0;
    this.stageNumber = 1;
    this.stageConfig = getStageConfig(1, this.difficultyId);
    this.dayTime = 0.08; // 0..1 (dia -> entardecer -> noite)

    this.cameraX = 0;
    this.enemyIdCounter = 1;
    this.spawnTimer = 1.6;
    this.stepSoundTimer = 0;
    this.fartCooldown = 0;
    this.cat24Clicks = 0;
    this.cat24BazookaClaimed = false;
    this.unlockShowcase = null;
    this.mpRoom = null;
    this.mpClientId = null;
    this.mpLocalInitials = '';
    this.mpLocalColor = '#38bdf8';
    this.remotePlayers = new Map();
    this.partnerAngels = [];
    this.isSpectating = false;
    this.spectateTargetId = null;
    this.mpSyncAccum = 0;
    this.mpCallbacks = {};
    this.bazookaCooldown = 0;
    this.natoSnackCooldown = 0;
    this.guinaCanCooldown = 0;
    this.vanishWandCooldown = 0;
    this.warTankCooldown = 0;
    this.hiagoQuizOpen = false;
    this.fartsLeft = 5;
    this.fartCooldown = 0;
    this.ak47Ammo = 0;
    this.ak47Cooldown = 0;
    this.grenadesCount = 0;
    this.grenadeCooldown = 0;
    this.revolverCooldown = 0;
    this.laserCooldown = 0;
    this.inventory = { consumables: {}, clothing: {}, weapons: {} };
    this.equippedSlots = [null, null];
    this.equippedOutfit = { hat: null, shirt: null, glasses: null, pants: null, shoes: null, vehicle: null };
    this.usePirulito3D = false;
    this.backpackUi = { open: false, selectedSlot: null, cursorIndex: 0 };
    this.barMazola = null;
    this.fireplaceState = null;
    this.ufoSpeechTimer = 0;
    this.ufoDestroyed = false;
    this.ufoExplosion = null;
    this.michaelGuinaEvent = null;
    this.claimedSecrets = new Set();
    this.birthdayGiftsGiven = new Set();
    this.mpPortalPlayers = [];
    this.mpRoomJukeboxTrack = null;
    this.mpRoomJukeboxStartedAt = null;
    this.mpWaitingStart = false;

    // Fase 10: A Lareira Alagada (Casa do Luiz Felipe — 2 minutos enxugando água e matando passarinhos)
    this.fireplaceState = this.stageConfig.isFireplaceStage
      ? {
        timeLeft: this.stageConfig.fireplaceTimeLimit || 120,
        hasMop: false,
        puddles: [],
        puddleId: 1,
        puddleSpawnTimer: 1.4,
        birds: [],
        birdId: 1,
        birdSpawnTimer: 5.2,
        cleanedCount: 0,
        thunderTimer: 4.5,
        lightningFlash: 0,
        floodWarnCooldown: 0,
        luizFelipe: {
          name: 'Luiz Felipe',
          x: 135,
          y: GROUND_Y,
          speechText: 'Pega o rodo aqui!!',
          speechTimer: 3.4
        },
        toddler: {
          name: 'Criança',
          x: 235,
          y: GROUND_Y,
          cryTimer: 0
        }
      }
      : null;
    if (this.stageConfig.isFireplaceStage) {
      this.player.x = 340;
      this.player.y = GROUND_Y;
      this.cameraX = 0;
    }

    // Fase 11: Procura Meu Gato! (fuga da Casa 23 sob chuva e trovões, investigação com NPCs, Mario -> Casa 25 Karina -> Manu!)
    this.findLuaState = this.stageConfig.isFindLuaStage ? this.createFindLuaState() : null;
    this.findCatState = null;
    if (this.stageConfig.isFindCatStage) {
      for (const h of this.houses) {
        h.collected = true;
        if (h.number === 24) {
          h.npcs = [];
          h.npc = null;
        }
      }
      const house23 = this.houses.find((h) => h.number === 23) || this.houses[0];
      const house25 = this.houses.find((h) => h.number === 25) || this.houses[this.houses.length - 1];
      const startX = Math.max(90, (house23?.x || 400) - 48);
      this.player.x = startX;
      this.player.y = GROUND_Y;
      this.player.facing = 1;
      this.cameraX = Math.max(0, Math.min(this.stageConfig.worldWidth - this.logicalWidth, startX - 320));
      this.findCatState = {
        phase: 'fleeing', // 'fleeing' | 'searching' | 'foundHint' | 'catPicked' | 'reunited'
        marioSpoke: false,
        catPicked: false,
        fleeCat: {
          x: (house23?.x || 400) + 12,
          y: GROUND_Y - 12,
          vx: -255,
          active: true,
          timer: 2.9
        },
        catPos: {
          x: (house25?.x || 1200) + 26,
          y: GROUND_Y - 18
        },
        manu: null,
        thunderTimer: 3.0,
        lightningFlash: 0,
        finishTimer: 0
      };
    }

    // Fase 12: Casa de Máquinas da Piscina (água subindo + bombear com mangueira + Guina rei das minas!)
    this.pumpRoomState = null;
    if (this.stageConfig.isPumpRoomStage) {
      this.player.x = 470;
      this.player.y = GROUND_Y;
      this.player.facing = -1;
      this.cameraX = 0;
      this.pumpRoomState = {
        phase: 'pumping', // 'pumping' | 'guinaWalk' | 'guinaHug' | 'guinaBye'
        waterLevel: 48, // 0 a 100 (100 = nível máximo, perde/recomeça; 0 = vitória!)
        pumpPulseTimer: 0,
        pumpCount: 0,
        thunderTimer: 3.4,
        lightningFlash: 0,
        cutsceneTimer: 0,
        critters: [],
        critterId: 1,
        critterSpawnTimer: 2.2,
        guina: {
          name: 'Guina',
          x: 755,
          y: GROUND_Y,
          facing: -1,
          hugging: false,
          walkPhase: 0,
          speechText: 'Puxa essa água aí, Pirulito!!',
          speechTimer: 3.6
        }
      };
    }
    this.revolverCooldown = 0;
    this.laserCooldown = 0;
    this.inventory = {
      consumables: {},
      clothing: {},
      weapons: {}
    };
    this.equippedSlots = [null, null]; // 2 botões livres de arma (Slot 1 = R/RB, Slot 2 = F/LB)
    this.equippedOutfit = { hat: null, shirt: null, glasses: null, pants: null, shoes: null, vehicle: null };
    this.usePirulito3D = false;
    this.backpackUi = {
      open: false,
      selectedSlot: null,
      cursorIndex: 0
    };
    this.barMazola = null;
    this.fireplaceState = null;
    this.ufoSpeechTimer = 0;
    this.ufoDestroyed = false;
    this.ufoExplosion = null;
    this.michaelGuinaEvent = null;
    this.claimedSecrets = new Set();
    this.birthdayGiftsGiven = new Set();
    this.mpPortalPlayers = [];
    this.mpRoomJukeboxTrack = null;
    this.mpRoomJukeboxStartedAt = null;
    this.mpWaitingStart = false;

    // Fase 10: A Lareira Alagada (Casa do Luiz Felipe — 2 minutos enxugando água e matando passarinhos)
    this.fireplaceState = this.stageConfig.isFireplaceStage
      ? {
        timeLeft: this.stageConfig.fireplaceTimeLimit || 120,
        hasMop: false,
        puddles: [],
        puddleId: 1,
        puddleSpawnTimer: 1.4,
        birds: [],
        birdId: 1,
        birdSpawnTimer: 5.2,
        cleanedCount: 0,
        thunderTimer: 4.5,
        lightningFlash: 0,
        floodWarnCooldown: 0,
        luizFelipe: {
          name: 'Luiz Felipe',
          x: 135,
          y: GROUND_Y,
          speechText: 'Pega o rodo aqui!!',
          speechTimer: 3.4
        },
        toddler: {
          name: 'Criança',
          x: 235,
          y: GROUND_Y,
          cryTimer: 0
        }
      }
      : null;
    if (this.stageConfig.isFireplaceStage) {
      this.player.x = 340;
      this.player.y = GROUND_Y;
      this.cameraX = 0;
    }

    // Fase 11: Procura Meu Gato! (fuga da Casa 23 sob chuva e trovões, investigação com NPCs, Mario -> Casa 25 Karina -> Manu!)
    this.findLuaState = this.stageConfig.isFindLuaStage ? this.createFindLuaState() : null;
    this.findCatState = null;
    if (this.stageConfig.isFindCatStage) {
      for (const h of this.houses) {
        h.collected = true;
        if (h.number === 24) {
          h.npcs = [];
          h.npc = null;
        }
      }
      const house23 = this.houses.find((h) => h.number === 23) || this.houses[0];
      const house25 = this.houses.find((h) => h.number === 25) || this.houses[this.houses.length - 1];
      const startX = Math.max(90, (house23?.x || 400) - 48);
      this.player.x = startX;
      this.player.y = GROUND_Y;
      this.player.facing = 1;
      this.cameraX = Math.max(0, Math.min(this.stageConfig.worldWidth - this.logicalWidth, startX - 320));
      this.findCatState = {
        phase: 'fleeing', // 'fleeing' | 'searching' | 'foundHint' | 'catPicked' | 'reunited'
        marioSpoke: false,
        catPicked: false,
        fleeCat: {
          x: (house23?.x || 400) + 12,
          y: GROUND_Y - 12,
          vx: -255,
          active: true,
          timer: 2.9
        },
        catPos: {
          x: (house25?.x || 1200) + 26,
          y: GROUND_Y - 18
        },
        manu: null,
        thunderTimer: 3.0,
        lightningFlash: 0,
        finishTimer: 0
      };
    }

    // Fase 12: Casa de Máquinas da Piscina (água subindo + bombear com mangueira + Guina rei das minas!)
    this.pumpRoomState = null;
    if (this.stageConfig.isPumpRoomStage) {
      this.player.x = 470;
      this.player.y = GROUND_Y;
      this.player.facing = -1;
      this.cameraX = 0;
      this.pumpRoomState = {
        phase: 'pumping', // 'pumping' | 'guinaWalk' | 'guinaHug' | 'guinaBye'
        waterLevel: 48, // 0 a 100 (100 = nível máximo, perde/recomeça; 0 = vitória!)
        pumpPulseTimer: 0,
        pumpCount: 0,
        thunderTimer: 3.4,
        lightningFlash: 0,
        cutsceneTimer: 0,
        critters: [],
        critterId: 1,
        critterSpawnTimer: 2.2,
        guina: {
          name: 'Guina',
          x: 755,
          y: GROUND_Y,
          facing: -1,
          hugging: false,
          walkPhase: 0,
          speechText: 'Puxa essa água aí, Pirulito!!',
          speechTimer: 3.6
        }
      };
    }
    this.ufoDestroyed = false;
    this.ufoExplosion = null;
    this.stageClearTimer = 0;
    this.hitFlashTimer = 0;
    this.elapsedTime = 0;

    this.player = this.createPlayer();
    this.houses = [];
    this.enemies = [];
    this.boss = null;
    this.bossProjectiles = [];
    this.playerProjectiles = [];
    this.rodolfo = null;
    this.pedroCutscene = null;
    this.harryCutscene = null;
    this.dogWalkState = null;
    this.michaelGuinaEvent = null;
    this.fallingAirTargets = [];
    this.skyAirplaneDestroyed = false;
    this.deliveryTimer = 0;
    this.deliveryGoal = null;
    this.ironGate = null;
    this.gateLockedWarnCooldown = 0;
    this.riverGolds = [];
    this.riverRocks = [];
    this.riverDucks = [];
    this.riverMotorboat = null;
    this.riverMotorboatTimer = 0;
    this.riverMotorboatDir = -1;
    this.riverGoldCollected = 0;
    this.forestDiamonds = [];
    this.forestDiamondsCollected = 0;
    this.forestObstacles = [];
    this.forestOwls = [];
    this.owlDroppings = [];
    this.bikeWheelHits = 0;
    this.bikeObstacleCooldown = 0;
    this.bikeBentResetTimer = 0;
    this.paddleBoostTimer = 0;
    this.houseMessItems = [];
    this.houseMessCollected = 0;
    this.houseCleaned = false;
    this.skincareNpc = null;
    this.milenaRescue = null;
    this.sewerCritters = [];
    this.lockerState = null;
    this.floatingEffects = [];
    this.particles = [];
    this.fallingAirTargets = [];
    this.skyAirplaneDestroyed = false;

    this.input = new GameInput(canvas, {
      isInputBlocked: () => this.state !== 'playing',
      onUnlockAudio: () => this.audio.unlock(),
      getLogicalWidth: () => this.logicalWidth,
      getLogicalHeight: () => this.logicalHeight,
      onJump: () => {
        if (this.hiagoQuizOpen) {
          if (this.ui && this.ui.onHiagoQuizAction) this.ui.onHiagoQuizAction('exit');
          return;
        }
        this.triggerJump();
      },
      onUpPress: () => this.handleUpPress(),
      onFart: () => this.triggerFart(),
      onHandButton: () => {
        if (this.hiagoQuizOpen) {
          if (this.ui && this.ui.onHiagoQuizAction) this.ui.onHiagoQuizAction('A');
          return;
        }
        this.triggerHandAction();
      },
      onKickButton: () => {
        if (this.hiagoQuizOpen) {
          if (this.ui && this.ui.onHiagoQuizAction) this.ui.onHiagoQuizAction('B');
          return;
        }
        this.triggerKickAction();
      },
      onBatonButton: () => {
        if (this.hiagoQuizOpen) {
          if (this.ui && this.ui.onHiagoQuizAction) this.ui.onHiagoQuizAction('C');
          return;
        }
        this.triggerBatonAction();
      },
      onAk47Fire: () => this.triggerSlotWeapon(0),
      onGrenadeThrow: () => this.triggerSlotWeapon(1),
      hasAk47: () => Boolean(this.equippedSlots[0]),
      hasGrenades: () => Boolean(this.equippedSlots[1]),
      isUiOverlayOpen: () =>
        Boolean(
          this.backpackUi.open ||
          (this.barMazola && this.barMazola.shelfMode) ||
          (this.unlockShowcase && this.unlockShowcase.timer > 0)
        ),
      onUiNavigate: (dx, dy) => this.handleFirstPersonNavigate(dx, dy),
      onUiClick: (sx, sy) => this.handleFirstPersonClick(sx, sy),
      onToggleBackpack: () => this.toggleBackpack(),
      isLockerStage: () => Boolean(this.stageConfig.isLockerStage && this.state === 'playing'),
      onLockerAim: (sx, sy) => this.updateLockerAim(sx, sy),
      onLockerClick: (sx, sy) => this.handleLockerClick(sx, sy),
      onPauseButton: () => {
        if (this.ui.onTogglePause) this.ui.onTogglePause();
      },
      onActionKey: () => this.triggerActionKey(),
      hitTestBoss: (sx, sy, extraPad) => this.hitTestBoss(sx, sy, extraPad),
      onBossClick: () => this.hitBoss(),
      hitTestEnemy: (sx, sy, extraPad) => this.hitTestEnemy(sx, sy, extraPad),
      onEnemySingleTap: (enemy) => {
        enemy.tapHighlight = 0.4;
      },
      onEnemyDoubleTap: (enemy) => this.convertEnemy(enemy),
      hitTestTrash: (sx, sy, extraPad) => this.hitTestTrash(sx, sy, extraPad),
      onTrashClick: (house) => this.collectTrash(house),
      hitTestNpc: (sx, sy, extraPad) => this.hitTestNpc(sx, sy, extraPad),
      onNpcClick: (npc) => this.interactWithNpc(npc),
      hitTestDog: (sx, sy, extraPad) => this.hitTestDog(sx, sy, extraPad),
      onDogClick: (dog) => this.barkAtDog(dog),
      hitTestSpecial: (sx, sy, extraPad) => this.handleSpecialWorldClick(sx, sy, extraPad)
    });

    this.lastFrameTime = 0;
    this.rafId = null;
    this.boundResize = () => this.resize();
    window.addEventListener('resize', this.boundResize);
    this.resize();
    this.loadStage(1, false);
    this.startLoop();
  }

  createPlayer() {
    return {
      x: 140,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      width: 44,
      height: 82,
      facing: 1,
      onGround: true,
      walkCycle: 0,
      actionType: null, // 'hand' | 'kick' | 'baton' | 'fart' | 'drinkBeer' | 'eatSnack'
      actionTimer: 0,
      beerThrowTimer: 0,
      holdingBeer: false,
      holdingSnack: false,
      hasGateKey: false,
      snackThrowTimer: 0,
      talkTimer: 0,
      eyesClosedTimer: 0,
      invulnTimer: 0
    };
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const aspect = Math.max(0.65, Math.min(2.3, rect.width / Math.max(1, rect.height)));
    this.logicalHeight = WORLD_HEIGHT;
    this.logicalWidth = Math.round(WORLD_HEIGHT * aspect);

    this.canvas.width = Math.round(this.logicalWidth * dpr);
    this.canvas.height = Math.round(this.logicalHeight * dpr);
    this.renderer.setViewport(this.logicalWidth, this.logicalHeight, dpr);
  }

  getStoryKeyForStage(stageNumber) {
    const pos = Math.max(1, Math.min(TOTAL_CAMPAIGN_STAGES, Number(stageNumber) || 1));
    if (pos === 1) return 'stage1';
    if (pos === 2) return 'stage2';
    if (pos === 3) return 'stage3';
    if (pos === 4) return 'stage4';
    if (pos === 5) return 'stage5';
    if (pos === 6) return 'locker';
    if (pos === 7) return 'river';
    if (pos === 8) return 'spiderRat';
    if (pos === 9) return 'fireplace';
    if (pos === 10) return 'findLua';
    if (pos === 11) return 'findCat';
    if (pos === 12) return 'pumpRoom';
    return 'bike';
  }

  startNewGame(playerName) {
    this.playerName = playerName;
    this.michaelGuinaTriggered = false;
    this.michaelGuinaEvent = null;
    this.playerIdleTimer = 0;
    this.score = 0;
    this.lives = this.difficulty ? this.difficulty.lives : 20;
    this.capybaraCoins = 0;
    this.thiefCoins = 0;
    this.totalTrashCollected = 0;
    this.ak47Ammo = 0;
    this.ak47Cooldown = 0;
    this.grenadesCount = 0;
    this.grenadeCooldown = 0;
    this.revolverCooldown = 0;
    this.laserCooldown = 0;
    this.inventory = { consumables: {}, clothing: {}, weapons: {} };
    this.equippedSlots = [null, null];
    this.equippedOutfit = { hat: null, shirt: null, glasses: null, pants: null, shoes: null, vehicle: null };
    this.usePirulito3D = false;
    this.backpackUi = { open: false, selectedSlot: null, cursorIndex: 0 };
    this.barMazola = null;
    this.fireplaceState = null;
    this.ufoSpeechTimer = 0;
    this.ufoDestroyed = false;
    this.ufoExplosion = null;
    this.michaelGuinaEvent = null;
    this.claimedSecrets = new Set();
    this.birthdayGiftsGiven = new Set();
    this.mpPortalPlayers = [];
    this.mpRoomJukeboxTrack = null;
    this.mpRoomJukeboxStartedAt = null;
    this.mpWaitingStart = false;

    // Fase 10: A Lareira Alagada (Casa do Luiz Felipe — 2 minutos enxugando água e matando passarinhos)
    this.fireplaceState = this.stageConfig.isFireplaceStage
      ? {
        timeLeft: this.stageConfig.fireplaceTimeLimit || 120,
        hasMop: false,
        puddles: [],
        puddleId: 1,
        puddleSpawnTimer: 1.4,
        birds: [],
        birdId: 1,
        birdSpawnTimer: 5.2,
        cleanedCount: 0,
        thunderTimer: 4.5,
        lightningFlash: 0,
        floodWarnCooldown: 0,
        luizFelipe: {
          name: 'Luiz Felipe',
          x: 135,
          y: GROUND_Y,
          speechText: 'Pega o rodo aqui!!',
          speechTimer: 3.4
        },
        toddler: {
          name: 'Criança',
          x: 235,
          y: GROUND_Y,
          cryTimer: 0
        }
      }
      : null;
    if (this.stageConfig.isFireplaceStage) {
      this.player.x = 340;
      this.player.y = GROUND_Y;
      this.cameraX = 0;
    }

    // Fase 11: Procura Meu Gato! (fuga da Casa 23 sob chuva e trovões, investigação com NPCs, Mario -> Casa 25 Karina -> Manu!)
    this.findLuaState = this.stageConfig.isFindLuaStage ? this.createFindLuaState() : null;
    this.findCatState = null;
    if (this.stageConfig.isFindCatStage) {
      for (const h of this.houses) {
        h.collected = true;
        if (h.number === 24) {
          h.npcs = [];
          h.npc = null;
        }
      }
      const house23 = this.houses.find((h) => h.number === 23) || this.houses[0];
      const house25 = this.houses.find((h) => h.number === 25) || this.houses[this.houses.length - 1];
      const startX = Math.max(90, (house23?.x || 400) - 48);
      this.player.x = startX;
      this.player.y = GROUND_Y;
      this.player.facing = 1;
      this.cameraX = Math.max(0, Math.min(this.stageConfig.worldWidth - this.logicalWidth, startX - 320));
      this.findCatState = {
        phase: 'fleeing', // 'fleeing' | 'searching' | 'foundHint' | 'catPicked' | 'reunited'
        marioSpoke: false,
        catPicked: false,
        fleeCat: {
          x: (house23?.x || 400) + 12,
          y: GROUND_Y - 12,
          vx: -255,
          active: true,
          timer: 2.9
        },
        catPos: {
          x: (house25?.x || 1200) + 26,
          y: GROUND_Y - 18
        },
        manu: null,
        thunderTimer: 3.0,
        lightningFlash: 0,
        finishTimer: 0
      };
    }

    // Fase 12: Casa de Máquinas da Piscina (água subindo + bombear com mangueira + Guina rei das minas!)
    this.pumpRoomState = null;
    if (this.stageConfig.isPumpRoomStage) {
      this.player.x = 470;
      this.player.y = GROUND_Y;
      this.player.facing = -1;
      this.cameraX = 0;
      this.pumpRoomState = {
        phase: 'pumping', // 'pumping' | 'guinaWalk' | 'guinaHug' | 'guinaBye'
        waterLevel: 48, // 0 a 100 (100 = nível máximo, perde/recomeça; 0 = vitória!)
        pumpPulseTimer: 0,
        pumpCount: 0,
        thunderTimer: 3.4,
        lightningFlash: 0,
        cutsceneTimer: 0,
        critters: [],
        critterId: 1,
        critterSpawnTimer: 2.2,
        guina: {
          name: 'Guina',
          x: 755,
          y: GROUND_Y,
          facing: -1,
          hugging: false,
          walkPhase: 0,
          speechText: 'Puxa essa água aí, Pirulito!!',
          speechTimer: 3.6
        }
      };
    }
    this.dayTime = 0.08;
    this.input.reset();
    this.audio.unlock();
    if (this.ui.onShowStory) {
      this.loadStage(1, false);
      this.state = 'storyIntro';
      this.ui.onShowStory(this.getStoryKeyForStage(1));
    } else {
      this.loadStage(1, true);
      this.state = 'playing';
    }
    this.emitHud();
  }

  exportState() {
    return {
      playerName: this.playerName,
      stageNumber: this.stageNumber,
      score: this.score,
      lives: this.lives,
      capybaraCoins: this.capybaraCoins,
      thiefCoins: this.thiefCoins,
      trashCollected: this.totalTrashCollected,
      dayTime: this.dayTime,
      playerX: Math.round(this.player.x),
      collectedHouses: this.houses.filter((h) => h.collected).map((h) => h.number),
      difficulty: this.difficultyId || 'medium',
      stageEnemyScore: this.stageEnemyScoreEarned || 0
    };
  }

  loadSavedGame(save) {
    const savedDiff = typeof save.difficulty === 'string' && save.difficulty !== 'story'
      ? save.difficulty
      : 'medium';
    this.setDifficulty(savedDiff);
    this.playerName = save.player_name;
    this.score = Number(save.score) || 0;
    this.lives = Math.min(99, Math.max(1, Number(save.lives) || 20));
    this.capybaraCoins = Number(save.capybara_coins) || 0;
    this.thiefCoins = Number(save.thief_coins) || 0;
    this.totalTrashCollected = Number(save.trash_collected) || 0;
    this.dayTime = Number(save.day_time) || 0.08;
    this.input.reset();
    this.audio.unlock();

    const stageNum = Math.max(1, Number(save.stage_number) || 1);
    this.loadStage(stageNum, true, true);
    this.stageEnemyScoreEarned = Math.max(0, Number(save.stage_enemy_score ?? save.stageEnemyScore) || 0);

    const collectedSet = new Set(Array.isArray(save.collected_houses) ? save.collected_houses : []);
    for (const house of this.houses) {
      if (collectedSet.has(house.number)) {
        house.collected = true;
      }
    }

    const savedX = Number(save.player_x);
    if (Number.isFinite(savedX)) {
      this.player.x = Math.max(48, Math.min(this.stageConfig.worldWidth - 60, savedX));
      this.cameraX = Math.max(
        0,
        Math.min(
          Math.max(0, this.stageConfig.worldWidth - this.logicalWidth),
          this.player.x - this.logicalWidth * 0.36
        )
      );
    }

    this.state = 'playing';
    this.emitHud();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.input.reset();
      this.audio.stopMusic();
      this.audio.stopJukebox();
      this.emitHud();
      return true;
    }
    if (this.state === 'paused') {
      this.state = 'playing';
      const activeJukeboxTrack =
        this.barMazola && this.barMazola.inside
          ? this.barMazola.jukeboxTrack || (this.mpRoom && this.mpRoom.inGame ? this.mpRoomJukeboxTrack : null)
          : null;
      if (activeJukeboxTrack) {
        const trackObj = this.getJukeboxTracks().find((t) => t.id === activeJukeboxTrack);
        if (trackObj && (trackObj.audioUrl || this.isMobileDevice())) {
          const offsetSeconds = this.mpRoomJukeboxStartedAt
            ? Math.max(0, (Date.now() - Number(this.mpRoomJukeboxStartedAt)) / 1000)
            : 0;
          this.audio.unlock();
          this.audio.startJukeboxTrack(trackObj.id, {
            audioUrl: trackObj.audioUrl,
            startSeconds: trackObj.startSeconds || 0,
            offsetSeconds
          });
        }
      } else if (this.barMazola && this.barMazola.inside) {
        this.audio.startMusic('bolero', false, false, false, this.stageNumber, null);
      } else {
        this.audio.startMusic(
          this.stageConfig.season,
          this.stageConfig.hasThieves,
          Boolean(this.boss),
          (this.stageConfig.isRiverStage || this.stageConfig.isBikeStage) && !this.boss,
          this.stageNumber,
          this.boss ? this.boss.id : null
        );
      }
      this.emitHud();
      return false;
    }
    return false;
  }

  toggleMute() {
    return this.audio.toggleMute();
  }

  addScore(basePoints, isEnemyKill = false) {
    const mult = this.stageConfig ? this.stageConfig.scoreMultiplier : 1;
    if (!mult || mult <= 0) return 0;
    const pts = Math.round(basePoints * mult);
    if (pts <= 0) return 0;
    if (isEnemyKill) {
      const cap = Math.round(6000 * mult);
      const remaining = Math.max(0, cap - (this.stageEnemyScoreEarned || 0));
      if (remaining <= 0) return 0;
      const granted = Math.min(pts, remaining);
      this.stageEnemyScoreEarned = (this.stageEnemyScoreEarned || 0) + granted;
      this.score += granted;
      return granted;
    }
    this.score += pts;
    return pts;
  }

  loadStage(stageNumber, startMusic = true, preserveDayTime = false) {
    this.stageNumber = stageNumber;
    this.stageConfig = getStageConfig(stageNumber, this.difficultyId);
    this.stageEnemyScoreEarned = 0;
    this.playerIdleTimer = 0;
    this.lastSantaVoiceCycle = -1;
    this.lastAirplaneSfxCycle = -1;
    this.lastUfoSfxCycle = -1;
    this.lastCometSfxCycle = -1;
    this.veioSacoVoiceCooldown = 0;
    this.cowMooCooldown = 0;
    this.catMeowCooldown = 0;
    this.kombiVoiceCooldown = 0;
    this.wasNearKombi = false;
    this.fireplaceBirdVoiceCooldown = 0;
    this.ratSfxCooldown = 0;
    this.batSfxCooldown = 0;
    this.duckSfxCooldown = 0;
    this.wasNearCatHouse = false;
    this.pendingThiefVoiceTimer = 0;
    this.pendingMilenaRatoVoiceTimer = 0;
    if (this.stageConfig.season === 'halloween') {
      this.michaelGuinaTriggered = false;
      this.halloweenTrickOrTreaters = this.spawnHalloweenTrickOrTreaters();
    } else {
      this.halloweenTrickOrTreaters = [];
    }
    if (!preserveDayTime) {
      // Fase 2 (Jardim Juçara II) sempre começa à noite; Fase 1 e Entrega na Portaria começam de dia
      this.dayTime = this.stageConfig.hasThieves ? 0.72 : 0.08;
    }
    this.player = this.createPlayer();
    this.player.invulnTimer = 0;
    this.cameraX = 0;
    this.enemies = [];
    this.boss = null;
    this.bossProjectiles = [];
    this.playerProjectiles = [];
    this.rodolfo = null;
    this.pedroCutscene = null;
    this.harryCutscene = null;
    this.dogWalkState = null;
    this.michaelGuinaEvent = null;
    this.fallingAirTargets = [];
    this.skyAirplaneDestroyed = false;
    this.floatingEffects = [];
    this.spawnTimer = 1.4;
    this.cat24Clicks = 0;
    this.cat24BazookaClaimed = false;
    this.unlockShowcase = null;
    this.partnerAngels = [];
    this.isSpectating = false;
    this.spectateTargetId = null;
    this.bazookaCooldown = 0;
    this.natoSnackCooldown = 0;
    this.guinaCanCooldown = 0;
    this.vanishWandCooldown = 0;
    this.warTankCooldown = 0;
    this.hiagoQuizOpen = false;
    this.fartsLeft = 5;
    this.fartCooldown = 0;
    this.hitFlashTimer = 0;
    this.deliveryTimer = this.stageConfig.deliveryTimeLimit || 0;

    const step = this.stageConfig.houseStep || HOUSE_SPACING;
    this.houses = this.stageConfig.houseNumbers.map((num, idx) => {
      const x = START_PADDING + idx * step;
      const npcTemplate = this.stageConfig.isFindLuaStage && num === 30 ? null : NPCS_BY_HOUSE[num] || null;
      const extraTemplates = EXTRA_NPCS_BY_HOUSE[num] || [];
      const makeNpc = (tpl, offsetX = 0) => ({
        ...tpl,
        x: x + 64 + offsetX,
        laughTimer: 0,
        laughCooldown: 0,
        speechTimer: 0,
        speechText: '',
        disgustTimer: 0,
        drinkTimer: 0
      });
      const mainNpc = npcTemplate ? makeNpc(npcTemplate, 0) : null;
      const extraNpcs = extraTemplates.map((tpl) => makeNpc(tpl, tpl.offsetX || 58));
      const npcs = [...(mainNpc ? [mainNpc] : []), ...extraNpcs];
      return {
        number: num,
        x,
        trashX: x - 62,
        trashY: GROUND_Y - 12,
        collected: this.stageConfig.isDeliveryStage || this.stageConfig.isFindLuaStage,
        cleanFlash: 0,
        stinkPhase: idx * 0.9,
        npc: mainNpc,
        npcs
      };
    });

    this.deliveryGoal = this.stageConfig.isDeliveryStage
      ? {
        x: this.stageConfig.worldWidth - 150,
        packageX: this.stageConfig.worldWidth - 195,
        collected: false
      }
      : null;

    // Fases 1, 2, 3 (Inverno), 4 (Halloween) e 10 (A Procura da Lua): Portão de Ferro fechado no final da rua!
    const hasIronGate =
      !this.stageConfig.isDeliveryStage &&
      !this.stageConfig.isLockerStage &&
      !this.stageConfig.isRiverStage &&
      !this.stageConfig.isBikeStage &&
      !this.stageConfig.isSpiderRatStage &&
      !this.stageConfig.isFireplaceStage &&
      !this.stageConfig.isFindCatStage &&
      !this.stageConfig.isPumpRoomStage;
    const hasPostGateBar = [1, 2, 4, 10].includes(this.stageConfig.stageNumber) && hasIronGate;
    this.ironGate = hasIronGate
      ? {
        x: hasPostGateBar ? this.stageConfig.worldWidth - 520 : this.stageConfig.worldWidth - 165,
        isOpen: false,
        openProgress: 0,
        unlockingTimer: 0,
        passed: false
      }
      : null;
    this.stagePortal = null;
    if (this.player) this.player.abducted = false;
    this.gateLockedWarnCooldown = 0;

    // Fases 1, 2 e 4 (Halloween): Bar Mazola posicionado DEPOIS do Portão de Ferro (acesso somente após abrir o portão!)
    this.barMazola =
      hasPostGateBar && this.ironGate
        ? {
          x: this.ironGate.x + 235,
          doorX: this.ironGate.x + 235,
          inside: false,
          savedPlayerX: this.ironGate.x + 235,
          savedCameraX: 0,
          shelfMode: null, // null | 2 | 3
          shelfCursor: 0,
          fernando: {
            name: 'Fernando',
            x: 388,
            y: GROUND_Y,
            speechText: '',
            speechTimer: 0
          }
        }
        : null;
    this.ufoSpeechTimer = 0;
    this.ufoDestroyed = false;
    this.ufoExplosion = null;
    this.michaelGuinaEvent = null;
    this.claimedSecrets = new Set();
    this.birthdayGiftsGiven = new Set();
    this.mpPortalPlayers = [];
    this.mpRoomJukeboxTrack = null;
    this.mpRoomJukeboxStartedAt = null;
    this.mpWaitingStart = false;

    // Fase 10: A Lareira Alagada (Casa do Luiz Felipe — 2 minutos enxugando água e matando passarinhos)
    this.fireplaceState = this.stageConfig.isFireplaceStage
      ? {
        timeLeft: this.stageConfig.fireplaceTimeLimit || 120,
        hasMop: false,
        puddles: [],
        puddleId: 1,
        puddleSpawnTimer: 1.4,
        birds: [],
        birdId: 1,
        birdSpawnTimer: 5.2,
        cleanedCount: 0,
        thunderTimer: 4.5,
        lightningFlash: 0,
        floodWarnCooldown: 0,
        luizFelipe: {
          name: 'Luiz Felipe',
          x: 135,
          y: GROUND_Y,
          speechText: 'Pega o rodo aqui!!',
          speechTimer: 3.4
        },
        toddler: {
          name: 'Criança',
          x: 235,
          y: GROUND_Y,
          cryTimer: 0
        }
      }
      : null;
    if (this.stageConfig.isFireplaceStage) {
      this.player.x = 340;
      this.player.y = GROUND_Y;
      this.cameraX = 0;
    }

    // Fase 11: Procura Meu Gato! (fuga da Casa 23 sob chuva e trovões, investigação com NPCs, Mario -> Casa 25 Karina -> Manu!)
    this.findLuaState = this.stageConfig.isFindLuaStage ? this.createFindLuaState() : null;
    this.findCatState = null;
    if (this.stageConfig.isFindCatStage) {
      for (const h of this.houses) {
        h.collected = true;
        if (h.number === 24) {
          h.npcs = [];
          h.npc = null;
        }
      }
      const house23 = this.houses.find((h) => h.number === 23) || this.houses[0];
      const house25 = this.houses.find((h) => h.number === 25) || this.houses[this.houses.length - 1];
      const startX = Math.max(90, (house23?.x || 400) - 48);
      this.player.x = startX;
      this.player.y = GROUND_Y;
      this.player.facing = 1;
      this.cameraX = Math.max(0, Math.min(this.stageConfig.worldWidth - this.logicalWidth, startX - 320));
      this.findCatState = {
        phase: 'fleeing', // 'fleeing' | 'searching' | 'foundHint' | 'catPicked' | 'reunited'
        marioSpoke: false,
        catPicked: false,
        fleeCat: {
          x: (house23?.x || 400) + 12,
          y: GROUND_Y - 12,
          vx: -255,
          active: true,
          timer: 2.9
        },
        catPos: {
          x: (house25?.x || 1200) + 26,
          y: GROUND_Y - 18
        },
        manu: null,
        thunderTimer: 3.0,
        lightningFlash: 0,
        finishTimer: 0
      };
    }

    // Fase 12: Casa de Máquinas da Piscina (água subindo + bombear com mangueira + Guina rei das minas!)
    this.pumpRoomState = null;
    if (this.stageConfig.isPumpRoomStage) {
      this.player.x = 470;
      this.player.y = GROUND_Y;
      this.player.facing = -1;
      this.cameraX = 0;
      this.pumpRoomState = {
        phase: 'pumping', // 'pumping' | 'guinaWalk' | 'guinaHug' | 'guinaBye'
        waterLevel: 48, // 0 a 100 (100 = nível máximo, perde/recomeça; 0 = vitória!)
        pumpPulseTimer: 0,
        pumpCount: 0,
        thunderTimer: 3.4,
        lightningFlash: 0,
        cutsceneTimer: 0,
        critters: [],
        critterId: 1,
        critterSpawnTimer: 2.2,
        guina: {
          name: 'Guina',
          x: 755,
          y: GROUND_Y,
          facing: -1,
          hugging: false,
          walkPhase: 0,
          speechText: 'Puxa essa água aí, Pirulito!!',
          speechTimer: 3.6
        }
      };
    }

    // Fase 6 — Sala do Armário de Encomendas (1ª Pessoa: 18 portas, tela digital, QR Code e mira)
    this.lockerState = this.stageConfig.isLockerStage
      ? this.createLockerState()
      : null;

    // Fase 7 — Aventura no Rio: 30 pedras de ouro distribuídas aleatoriamente na água
    this.riverGolds = [];
    this.riverRocks = [];
    this.riverDucks = [];
    this.riverMotorboat = null;
    this.riverMotorboatTimer = this.stageConfig.isRiverStage ? 6.5 + Math.random() * 3.5 : 0;
    this.riverGoldCollected = 0;
    this.forestDiamonds = [];
    this.forestDiamondsCollected = 0;
    this.forestObstacles = [];
    this.forestOwls = [];
    this.owlDroppings = [];
    this.bikeWheelHits = 0;
    this.bikeObstacleCooldown = 0;
    this.bikeBentResetTimer = 0;
    this.paddleBoostTimer = 0;
    this.houseMessItems = [];
    this.houseMessCollected = 0;
    this.houseCleaned = false;
    this.skincareNpc = null;
    this.milenaRescue = null;
    this.sewerCritters = [];
    if (this.stageConfig.isSpiderRatStage) {
      // NPC do Skincare no início da fase (gordinha, baixinha, morena, cabelos pretos, skincare no rosto, moletom preto + camiseta branca)
      this.skincareNpc = {
        name: 'SkincareNpc',
        quote: 'Chegou meu skincare!!',
        x: 245,
        y: GROUND_Y,
        speechText: '',
        speechTimer: 0
      };

      const totalMess = this.stageConfig.messTarget || 22;
      const kinds = ['can', 'chips', 'bucket'];
      const span = this.stageConfig.worldWidth - 680;
      for (let m = 0; m < totalMess; m += 1) {
        const baseSlot = 420 + (span / totalMess) * m;
        const jitter = (Math.random() - 0.5) * 90;
        this.houseMessItems.push({
          id: m + 1,
          kind: kinds[m % kinds.length],
          x: Math.max(360, Math.min(this.stageConfig.worldWidth - 180, baseSlot + jitter)),
          y: GROUND_Y,
          collected: false
        });
      }
    }
    if (this.stageConfig.isRiverStage) {
      this.player.x = 160;
      this.player.y = 370;

      // 16 pedras de obstáculo espalhadas no rio primeiro, para nenhum ouro nascer atrás/em cima de pedra!
      for (let r = 0; r < 16; r += 1) {
        const rx = 460 + r * 355 + (Math.random() - 0.5) * 90;
        const ry = 290 + ((r * 53) % 145);
        this.riverRocks.push({
          x: Math.min(this.stageConfig.worldWidth - 220, rx),
          y: ry,
          rx: 28 + (r % 3) * 6,
          ry: 14 + (r % 2) * 4
        });
      }

      const isNearRock = (gx, gy) =>
        this.riverRocks.some((rock) => Math.abs(gx - rock.x) < rock.rx + 62 && Math.abs(gy - rock.y) < rock.ry + 48);

      const totalGolds = this.stageConfig.riverGoldTarget || 30;
      const span = this.stageConfig.worldWidth - 520;
      for (let g = 0; g < totalGolds; g += 1) {
        const baseSlot = 320 + (span / totalGolds) * g;
        let gx = Math.max(260, Math.min(this.stageConfig.worldWidth - 160, baseSlot));
        let gy = 285 + Math.random() * 155;
        for (let attempt = 0; attempt < 24; attempt += 1) {
          const jitter = (Math.random() - 0.5) * 140;
          const candX = Math.max(260, Math.min(this.stageConfig.worldWidth - 160, baseSlot + jitter));
          const candY = 285 + Math.random() * 155;
          if (!isNearRock(candX, candY)) {
            gx = candX;
            gy = candY;
            break;
          }
        }
        this.riverGolds.push({
          id: g + 1,
          x: gx,
          y: gy,
          collected: false,
          phase: Math.random() * Math.PI * 2
        });
      }

      // 10 patos de rio pacíficos (não causam dano e fazem "Quá quá!")
      for (let d = 0; d < 10; d += 1) {
        this.riverDucks.push({
          x: 420 + d * 560 + Math.random() * 120,
          y: 282 + Math.random() * 155,
          vx: (d % 2 === 0 ? 1 : -1) * (24 + Math.random() * 18),
          phase: Math.random() * Math.PI * 2,
          quackTimer: 0,
          quackCooldown: 0
        });
      }
    }

    // Fase 7 — Trilha de Bike na Floresta: 30 diamantes, buracos/pedras aleatórios e corujas pacíficas
    this.forestDiamonds = [];
    this.forestDiamondsCollected = 0;
    this.forestObstacles = [];
    this.forestOwls = [];
    if (this.stageConfig.isBikeStage) {
      const totalDiamonds = this.stageConfig.diamondTarget || 30;
      const span = this.stageConfig.worldWidth - 520;
      for (let d = 0; d < totalDiamonds; d += 1) {
        const baseSlot = 320 + (span / totalDiamonds) * d;
        const jitter = (Math.random() - 0.5) * 90;
        this.forestDiamonds.push({
          id: d + 1,
          x: Math.max(240, Math.min(this.stageConfig.worldWidth - 160, baseSlot + jitter)),
          y: GROUND_Y - 38 - (d % 3) * 18,
          collected: false,
          phase: Math.random() * Math.PI * 2
        });
      }

      // 18 obstáculos aleatórios (buracos e pedras na trilha para pular)
      for (let o = 0; o < 18; o += 1) {
        const ox = 520 + o * 330 + (Math.random() - 0.5) * 90;
        this.forestObstacles.push({
          type: Math.random() < 0.5 ? 'hole' : 'rock',
          x: Math.min(this.stageConfig.worldWidth - 200, ox),
          width: 48
        });
      }

      // 12 corujas nas árvores (fazem som de coruja "Uhuuu!" e soltam cocô de vez em quando!)
      for (let owl = 0; owl < 12; owl += 1) {
        this.forestOwls.push({
          x: 380 + owl * 520 + Math.random() * 120,
          y: 196 + (owl % 3) * 18,
          hootTimer: 0,
          hootCooldown: 0,
          poopCooldown: 1.4 + Math.random() * 3.0
        });
      }
    }

    // Gera inimigos iniciais distribuídos pela rua
    if (this.stageConfig.isDeliveryStage) {
      // 4 vacas malhadas distribuídas ao longo do trajeto até a Portaria
      const usableSpan = Math.max(1200, this.stageConfig.worldWidth - 700);
      for (let c = 0; c < 4; c += 1) {
        const cowX = 720 + Math.round((usableSpan / 4) * (c + 0.35));
        this.enemies.push({
          id: this.enemyIdCounter++,
          type: 'cow',
          state: 'active', // active | stopped
          x: cowX,
          homeX: cowX,
          y: GROUND_Y,
          vx: (c % 2 === 0 ? -1 : 1) * 42,
          vy: 0,
          width: 78,
          height: 58,
          animPhase: c * 1.3,
          tapHighlight: 0,
          effectTimer: 0
        });
      }
    }

    const initialCount = Math.min(3 + Math.floor(stageNumber / 2), 6);
    for (let i = 0; i < initialCount; i += 1) {
      const spawnX = 520 + i * 520;
      if (spawnX < this.stageConfig.worldWidth - 180) {
        this.spawnEnemyAt(spawnX);
      }
    }

    this.initWeatherParticles();

    if (startMusic) {
      this.audio.startMusic(
        this.stageConfig.season,
        this.stageConfig.hasThieves,
        false,
        this.stageConfig.isRiverStage || this.stageConfig.isBikeStage,
        this.stageNumber,
        null
      );
    }
    this.emitHud();
  }

  initWeatherParticles() {
    this.particles = [];
    const season = this.stageConfig.season;
    const count = season === 'natal' || season === 'inverno' ? 65 : season === 'halloween' ? 14 : 0;
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x: Math.random() * this.logicalWidth,
        y: Math.random() * (GROUND_Y - 20),
        size: season === 'halloween' ? 12 + Math.random() * 8 : 2.5 + Math.random() * 4,
        speedY: season === 'halloween' ? (Math.random() - 0.5) * 28 : 26 + Math.random() * 40,
        speedX: season === 'halloween' ? -45 - Math.random() * 40 : (Math.random() - 0.5) * 26,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  spawnEnemyAt(x) {
    if (this.isMpGuest()) return;
    if (this.stageConfig.isSpiderRatStage) {
      // Fase 9 (A Casa do Rato-Aranha): Ratos-Aranha no chão e Morcegos voando!
      const isBat = Math.random() < 0.44;
      const speed = this.stageConfig.enemyBaseSpeed * (isBat ? 1.1 : 1.15);
      const dir = Math.random() < 0.78 ? -1 : 1;
      const batY = 215 + Math.random() * 65;
      this.enemies.push({
        id: this.enemyIdCounter++,
        type: isBat ? 'bat' : 'spiderRat',
        state: 'active',
        x,
        y: isBat ? batY : GROUND_Y,
        baseY: batY,
        swooping: false,
        vx: dir * speed,
        vy: 0,
        width: isBat ? 50 : 58,
        height: isBat ? 32 : 40,
        animPhase: Math.random() * Math.PI * 2,
        tapHighlight: 0,
        effectTimer: 0
      });
      return;
    }

    if (this.stageConfig.isBikeStage) {
      // Fase 7 (Trilha de Bike): Ratos, Ursos e Véios do Saco
      const roll = Math.random();
      const type = roll < 0.36 ? 'rat' : roll < 0.7 ? 'bear' : 'veioSaco';
      const speed = this.stageConfig.enemyBaseSpeed * (type === 'rat' ? 1.35 : type === 'bear' ? 0.95 : 1.1);
      const dir = Math.random() < 0.78 ? -1 : 1;
      this.enemies.push({
        id: this.enemyIdCounter++,
        type,
        state: 'active',
        x,
        y: GROUND_Y,
        vx: dir * speed,
        vy: 0,
        width: type === 'bear' ? 68 : type === 'veioSaco' ? 54 : 44,
        height: type === 'bear' ? 76 : type === 'veioSaco' ? 78 : 30,
        animPhase: Math.random() * Math.PI * 2,
        tapHighlight: 0,
        effectTimer: 0
      });
      return;
    }

    if (this.stageConfig.isRiverStage) {
      // Fase do Rio: Jacarés e Cobras nadando na água
      const isGator = Math.random() < 0.52;
      const speed = this.stageConfig.enemyBaseSpeed * (isGator ? 1.05 : 1.3);
      const dir = Math.random() < 0.78 ? -1 : 1;
      this.enemies.push({
        id: this.enemyIdCounter++,
        type: isGator ? 'alligator' : 'snake',
        state: 'active',
        x,
        y: 285 + Math.random() * 155,
        vx: dir * speed,
        vy: 0,
        width: isGator ? 84 : 62,
        height: isGator ? 32 : 24,
        animPhase: Math.random() * Math.PI * 2,
        tapHighlight: 0,
        effectTimer: 0
      });
      return;
    }

    if (this.stageConfig.isDeliveryStage) {
      // Fase de entrega na portaria: sem capivaras e ladrões — apenas bolas quicando e crianças de bicicleta!
      const isBall = Math.random() < 0.5;
      const speed = this.stageConfig.enemyBaseSpeed * (isBall ? 1.55 : 1.35);
      this.enemies.push({
        id: this.enemyIdCounter++,
        type: isBall ? 'ball' : 'kidBike',
        state: 'active', // active | stopped
        x,
        y: GROUND_Y,
        vx: -speed,
        vy: 0,
        width: isBall ? 34 : 62,
        height: isBall ? 34 : 68,
        animPhase: Math.random() * Math.PI * 2,
        tapHighlight: 0,
        effectTimer: 0
      });
      return;
    }

    const isThief =
      this.stageConfig.hasThieves && Math.random() < (this.stageConfig.isPhaseOne ? 0 : 0.62);
    const isGangster = isThief && Boolean(this.stageConfig.hasGangsterThieves) && Math.random() < 0.5;
    const isGolden = !isThief && Math.random() < 0.1;
    const speed = this.stageConfig.enemyBaseSpeed * (0.85 + Math.random() * 0.35) * (isGolden ? 1.2 : 1);
    const direction = Math.random() < 0.72 ? -1 : 1;

    this.enemies.push({
      id: this.enemyIdCounter++,
      type: isThief ? 'thief' : 'capybara',
      isGangster,
      isGolden,
      state: 'active', // active | angel | devil | fleeing | fainted
      x,
      y: GROUND_Y,
      vx: direction * speed,
      baseSpeed: speed,
      vy: 0,
      width: isThief ? 46 : 58,
      height: isThief ? 74 : 46,
      animPhase: Math.random() * Math.PI * 2,
      tapHighlight: 0,
      effectTimer: 0
    });
  }

  handleUpPress() {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) {
      return;
    }
    if (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode)) {
      this.handleFirstPersonNavigate(0, -1);
      return;
    }
    // Fase 2: Seta para cima na porta do Bar Mazola entra no bar (ou sai pela porta interna!)
    if (this.barMazola && !this.boss) {
      if (!this.barMazola.inside && Math.abs(this.player.x - this.barMazola.doorX) <= 72) {
        this.enterBarMazola();
        return;
      }
      if (this.barMazola.inside && this.player.x <= 145) {
        this.exitBarMazola();
      }
    }
  }

  triggerJump() {
    if (this.isSpectating) {
      this.cycleSpectateTarget();
      return;
    }
    if (this.tetrisGame && this.tetrisGame.open) {
      this.hardDropTetrisPiece();
      return;
    }
    if (this.arcadeGame && this.arcadeGame.open) {
      return;
    }
    if (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode)) {
      return;
    }
    // Na fase do rio (no caiaque, antes do chefão), o pulo não funciona
    if (this.stageConfig.isRiverStage && !this.boss) return;
    if (!this.player.onGround) return;
    this.player.vy = this.player.stonedTimer > 0 ? -635 : -560;
    this.player.onGround = false;
    this.audio.playJump();
  }

  triggerFart() {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) return;
    if (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode)) return;
    if (this.stageConfig.isRiverStage && !this.boss) return;
    if (this.fartCooldown > 0) return;
    if (this.fartsLeft <= 0) {
      this.fartCooldown = 0.6;
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 105,
        text: 'Sem pum nessa fase! 💨',
        color: '#fca5a5',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    this.fartsLeft -= 1;
    this.fartCooldown = 0.65;
    this.player.actionType = 'fart';
    this.player.actionTimer = 0.55;
    this.audio.playFart();
    this.emitHud();

    // Nuvem verde de pum saindo atrás do Pirulito
    this.floatingEffects.push({
      type: 'fartCloud',
      x: this.player.x - this.player.facing * 24,
      y: this.player.y - 26,
      dir: -this.player.facing,
      timer: 1.15,
      maxTimer: 1.15
    });

    // NPCs próximos colocam a mão na cara e falam "Meu Deus!!!"
    for (const house of this.houses) {
      for (const npc of house.npcs || []) {
        if (Math.abs(this.player.x - npc.x) <= 190) {
          npc.disgustTimer = 3.2;
          npc.speechTimer = 3.2;
          npc.speechText = 'Meu Deus!!!';
          npc.laughTimer = 0;
        }
      }
    }

    // Capivaras, Ladrões e inimigos da Floresta (Rato, Urso, Véio do Saco) fogem/desmaiam com o pum!
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      if (Math.abs(this.player.x - enemy.x) <= 190) {
        if (enemy.type === 'rat' || enemy.type === 'bear' || enemy.type === 'veioSaco') {
          this.defeatForestEnemy(enemy);
        } else if (enemy.type === 'spiderRat' || enemy.type === 'bat') {
          this.defeatHouseEnemy(enemy);
        } else {
          const fleeDir = enemy.x >= this.player.x ? 1 : -1;
          enemy.state = 'fleeing';
          enemy.vx = fleeDir * Math.max(240, Math.abs(enemy.vx) * 2.3);
          enemy.effectTimer = 0.95;
        }
      }
    }

    // Pum também acerta os Chefões (Fábio e TomTom) quando estão próximos!
    if (this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
      if (Math.abs(this.player.x - this.boss.x) <= 190) {
        this.hitBoss('fart');
      }
    }
  }

  triggerMilenaKiss() {
    if (this.state !== 'playing' || this.boss) return false;
    for (const house of this.houses) {
      const npc = house.npc;
      if (!npc || npc.name !== 'Milena') continue;
      if (Math.abs(this.player.x - npc.x) <= 135) {
        this.player.facing = npc.x >= this.player.x ? 1 : -1;
        this.player.x = npc.x - this.player.facing * 24;
        this.player.actionType = 'kiss';
        this.player.actionTimer = 1.25;

        npc.kissTimer = 2.8;
        npc.speechText = 'Ai que fofo!! ❤️😘';
        npc.speechTimer = 3.0;
        npc.laughTimer = 0;

        this.audio.playKiss();
        let pts = 0;
        if (!npc.kissRewardClaimed) {
          npc.kissRewardClaimed = true;
          pts = this.addScore(250, false);
        }
        this.floatingEffects.push({
          type: 'text',
          x: (this.player.x + npc.x) / 2,
          y: GROUND_Y - 126,
          text: pts > 0 ? `😘 Muah! ❤️ +${pts}` : '😘 Muah! ❤️',
          color: '#f472b6',
          timer: 1.5,
          maxTimer: 1.5
        });
        this.emitHud();
        return true;
      }
    }
    return false;
  }

  triggerAk47Fire() {
    if (this.ak47Ammo <= 0) return;
    if (this.ak47Cooldown > 0) return;

    this.ak47Ammo -= 1;
    this.ak47Cooldown = 0.15;
    this.player.actionType = 'ak47';
    this.player.actionTimer = 0.28;
    this.audio.playAk47Shot();

    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.player.aimingUp = aimUp;
    this.playerProjectiles.push({
      type: 'ak47Bullet',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 34,
      y: aimUp ? this.player.y - 84 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 22 : 48),
      vx: aimUp ? 0 : dir * 780,
      vy: aimUp ? -780 : 0,
      rotation: aimUp ? -Math.PI / 2 : 0,
      life: 1.4
    });

    this.emitHud();
  }

  triggerGrenadeThrow() {
    if (this.grenadesCount <= 0) return;
    if (this.grenadeCooldown > 0) return;

    this.grenadesCount -= 1;
    this.grenadeCooldown = 0.55;
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.34;
    this.audio.playJump();

    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.playerProjectiles.push({
      type: 'grenade',
      x: aimUp ? this.player.x + dir * 8 : this.player.x + dir * 24,
      y: aimUp ? this.player.y - 82 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 26 : 54),
      vx: aimUp ? dir * 45 : dir * 320,
      vy: aimUp ? -760 : -290,
      rotation: 0,
      life: 1.7
    });

    this.emitHud();
  }

  penalizeKidBikeWeaponHit(enemy) {
    if (this.player.invulnTimer > 0) return;
    this.audio.playLockerError();
    this.floatingEffects.push({
      type: 'text',
      x: enemy ? enemy.x : this.player.x,
      y: GROUND_Y - 120,
      text: '🚫 Não use armas contra crianças!! -1 ❤️',
      color: '#f87171',
      timer: 2.0,
      maxTimer: 2.0
    });
    this.handlePlayerHit();
  }

  explodeGrenade(gx, gy) {
    this.audio.playExplosion();
    this.hitFlashTimer = Math.max(this.hitFlashTimer, 0.18);
    this.floatingEffects.push({
      type: 'explosion',
      x: gx,
      y: gy,
      radius: 175,
      timer: 0.58,
      maxTimer: 0.58
    });

    const blastRadius = 185;
    if (this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
      if (Math.hypot(this.boss.x - gx, (this.boss.y - 45) - gy) <= blastRadius) {
        this.hitBoss('ak47');
      }
    }

    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      const ey = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - enemy.height * 0.45;
      if (Math.hypot(enemy.x - gx, ey - gy) <= blastRadius) {
        if (enemy.type === 'kidBike') {
          this.penalizeKidBikeWeaponHit(enemy);
          continue;
        }
        if (enemy.type === 'capybara' || enemy.type === 'thief') {
          this.finishEnemyConversion(enemy);
        } else if (enemy.type === 'alligator' || enemy.type === 'snake') {
          this.defeatRiverCreature(enemy);
        } else if (enemy.type === 'rat' || enemy.type === 'bear' || enemy.type === 'veioSaco') {
          this.defeatForestEnemy(enemy);
        } else if (enemy.type === 'spiderRat' || enemy.type === 'bat') {
          this.defeatHouseEnemy(enemy);
        } else {
          enemy.state = 'defeatedRiver';
          enemy.vx = 0;
          enemy.effectTimer = 0.35;
          const pts = this.addScore(150, true);
          this.floatingEffects.push({
            type: 'text',
            x: enemy.x,
            y: enemy.y - 48,
            text: pts > 0 ? `💥 BOOM! +${pts}` : '💥 BOOM!',
            color: '#fde047',
            timer: 0.9,
            maxTimer: 0.9
          });
        }
      }
    }

    this.emitHud();
  }

  createLockerState() {
    // 18 portas de tamanhos variados (pequenas, médias e grandes) ao redor do painel central
    const doors = [
      // Coluna 0 (4 portas: G, P, P, M)
      { id: 1, col: 0, y0: 0.0, y1: 0.34, size: 'G' },
      { id: 2, col: 0, y0: 0.34, y1: 0.52, size: 'P' },
      { id: 3, col: 0, y0: 0.52, y1: 0.70, size: 'P' },
      { id: 4, col: 0, y0: 0.70, y1: 1.0, size: 'M' },
      // Coluna 1 (5 portas: P, P, M, P, P)
      { id: 5, col: 1, y0: 0.0, y1: 0.18, size: 'P' },
      { id: 6, col: 1, y0: 0.18, y1: 0.36, size: 'P' },
      { id: 7, col: 1, y0: 0.36, y1: 0.64, size: 'M' },
      { id: 8, col: 1, y0: 0.64, y1: 0.82, size: 'P' },
      { id: 9, col: 1, y0: 0.82, y1: 1.0, size: 'P' },
      // Coluna 2 (Centro: metade superior = Tela Digital + Leitor QR; metade inferior = 2 portas: M, G)
      { id: 10, col: 2, y0: 0.52, y1: 0.74, size: 'M' },
      { id: 11, col: 2, y0: 0.74, y1: 1.0, size: 'G' },
      // Coluna 3 (4 portas: M, P, P, G)
      { id: 12, col: 3, y0: 0.0, y1: 0.28, size: 'M' },
      { id: 13, col: 3, y0: 0.28, y1: 0.46, size: 'P' },
      { id: 14, col: 3, y0: 0.46, y1: 0.64, size: 'P' },
      { id: 15, col: 3, y0: 0.64, y1: 1.0, size: 'G' },
      // Coluna 4 (3 portas: G, M, G)
      { id: 16, col: 4, y0: 0.0, y1: 0.36, size: 'G' },
      { id: 17, col: 4, y0: 0.36, y1: 0.64, size: 'M' },
      { id: 18, col: 4, y0: 0.64, y1: 1.0, size: 'G' }
    ];
    return {
      doors,
      qrScanned: false,
      collected: 0,
      target: this.stageConfig.lockerTarget || 12,
      timeLeft: this.stageConfig.lockerTimeLimit || 45,
      activeDoorId: null,
      redDoorIds: [],
      doorTimer: 0,
      doorMaxTime: 3.4,
      aimX: this.logicalWidth / 2,
      aimY: 245,
      screenStatus: 'ESCANEE O QR CODE',
      handAnim: null,
      openFlashDoorId: null,
      openFlashTimer: 0
    };
  }

  getLockerLayout() {
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const lockerW = Math.min(820, w - 56);
    const lockerH = 384;
    const lockerX = (w - lockerW) / 2;
    const lockerY = 98;
    const pad = 10;
    const innerW = lockerW - pad * 2;
    const innerH = lockerH - pad * 2;
    const colGap = 6;
    const colW = (innerW - colGap * 4) / 5;

    const colX = (col) => lockerX + pad + col * (colW + colGap);
    const panelX = colX(2);
    const panelY = lockerY + pad;
    const panelH = innerH * 0.50;

    return {
      lockerRect: { x: lockerX, y: lockerY, w: lockerW, h: lockerH },
      screenRect: { x: panelX + 6, y: panelY + 6, w: colW - 12, h: panelH * 0.56 },
      qrRect: { x: panelX + 14, y: panelY + panelH * 0.66, w: colW - 28, h: panelH * 0.28 },
      doorRects: (this.lockerState?.doors || []).map((d) => ({
        ...d,
        x: colX(d.col),
        y: lockerY + pad + d.y0 * innerH + 2,
        w: colW,
        h: (d.y1 - d.y0) * innerH - 4
      }))
    };
  }

  pickNextLockerDoor() {
    if (!this.lockerState) return;
    const prev = this.lockerState.activeDoorId;
    let nextId = Math.floor(Math.random() * 18) + 1;
    if (nextId === prev) {
      nextId = (nextId % 18) + 1;
    }
    this.lockerState.activeDoorId = nextId;

    // Sorteia 1 ou 2 portas com encomenda VERMELHA (armadilha: clicar perde vida!)
    const redCount = this.lockerState.collected >= 4 ? 2 : 1;
    const reds = [];
    let guard = 0;
    while (reds.length < redCount && guard < 40) {
      guard += 1;
      const cand = Math.floor(Math.random() * 18) + 1;
      if (cand !== nextId && !reds.includes(cand)) {
        reds.push(cand);
      }
    }
    this.lockerState.redDoorIds = reds;

    const speedFactor = Math.max(2.0, 3.4 - this.lockerState.collected * 0.1);
    this.lockerState.doorMaxTime = speedFactor;
    this.lockerState.doorTimer = speedFactor;
    this.lockerState.screenStatus = `PORTA ${String(nextId).padStart(2, '0')} ACESA!`;
    this.audio.playScannerBeep();
  }

  updateLockerAim(sx, sy) {
    if (!this.lockerState) return;
    this.lockerState.aimX = Math.max(16, Math.min(this.logicalWidth - 16, sx));
    this.lockerState.aimY = Math.max(64, Math.min(this.logicalHeight - 16, sy));
  }

  handleLockerClick(sx, sy) {
    if (!this.lockerState || this.state !== 'playing') return;
    const x = sx ?? this.lockerState.aimX;
    const y = sy ?? this.lockerState.aimY;
    const geom = this.getLockerLayout();

    // Dispara animação da mão do Pirulito em 1ª pessoa alcançando o ponto clicado
    this.lockerState.handAnim = {
      targetX: x,
      targetY: y,
      timer: 0.34,
      maxTimer: 0.34
    };

    // 1. Antes de destravar, precisa clicar no Leitor de QR Code (ou na tela digital)
    if (!this.lockerState.qrScanned) {
      const qr = geom.qrRect;
      const scr = geom.screenRect;
      const hitQr = x >= qr.x - 12 && x <= qr.x + qr.w + 12 && y >= qr.y - 12 && y <= qr.y + qr.h + 12;
      const hitScr = x >= scr.x - 8 && x <= scr.x + scr.w + 8 && y >= scr.y - 8 && y <= scr.y + scr.h + 8;
      if (hitQr || hitScr) {
        this.lockerState.qrScanned = true;
        this.audio.playScannerBeep();
        this.floatingEffects.push({
          type: 'text',
          x: qr.x + qr.w / 2,
          y: qr.y - 10,
          text: '✅ QR CODE LIDO! Pegue as encomendas!',
          color: '#4ade80',
          timer: 1.5,
          maxTimer: 1.5
        });
        this.pickNextLockerDoor();
      } else {
        this.audio.playLockerError();
        this.floatingEffects.push({
          type: 'text',
          x,
          y: y - 16,
          text: '📱 Escaneie o QR Code no centro!',
          color: '#fde047',
          timer: 1.1,
          maxTimer: 1.1
        });
      }
      return;
    }

    // 2. Verifica qual das 18 portas foi clicada
    for (const door of geom.doorRects) {
      if (x >= door.x && x <= door.x + door.w && y >= door.y && y <= door.y + door.h) {
        if (door.id === this.lockerState.activeDoorId) {
          this.lockerState.collected += 1;
          this.lockerState.openFlashDoorId = door.id;
          this.lockerState.openFlashTimer = 0.5;
          const pts = Math.round(150 * this.stageConfig.scoreMultiplier);
          this.score += pts;
          this.audio.playCollectTrash();
          this.floatingEffects.push({
            type: 'text',
            x: door.x + door.w / 2,
            y: door.y + 12,
            text: `📦 Porta ${String(door.id).padStart(2, '0')}! +${pts}`,
            color: '#4ade80',
            timer: 1.0,
            maxTimer: 1.0
          });
          this.emitHud();

          if (this.lockerState.collected >= this.lockerState.target) {
            this.lockerState.activeDoorId = null;
            this.lockerState.redDoorIds = [];
            this.lockerState.completed = true;
            this.lockerState.screenStatus =
              this.mpRoom && this.mpRoom.inGame ? 'TUDO RETIRADO! ⏳ Aguardando colegas...' : 'TUDO RETIRADO! ✅';
            this.completeStage();
          } else {
            this.pickNextLockerDoor();
          }
        } else if (Array.isArray(this.lockerState.redDoorIds) && this.lockerState.redDoorIds.includes(door.id)) {
          this.audio.playLockerError();
          this.floatingEffects.push({
            type: 'text',
            x: door.x + door.w / 2,
            y: door.y + 12,
            text: '🚫 ENCOMENDA VERMELHA! -1 Vida!',
            color: '#fca5a5',
            timer: 1.35,
            maxTimer: 1.35
          });
          this.handlePlayerHit();
          if (this.state === 'playing' && this.lockerState) {
            this.pickNextLockerDoor();
          }
        } else {
          this.audio.playLockerError();
          this.floatingEffects.push({
            type: 'text',
            x: door.x + door.w / 2,
            y: door.y + 12,
            text: '🔒 Porta fechada!',
            color: '#fca5a5',
            timer: 0.75,
            maxTimer: 0.75
          });
        }
        return;
      }
    }
  }

  updateLockerStage(dt) {
    if (!this.lockerState) return;
    if (this.lockerState.completed) return;

    // Cronômetro regressivo da fase do armário de encomendas
    const prevSec = Math.ceil(this.lockerState.timeLeft);
    this.lockerState.timeLeft = Math.max(0, this.lockerState.timeLeft - dt);
    if (Math.ceil(this.lockerState.timeLeft) !== prevSec) {
      this.emitHud();
    }
    if (this.lockerState.timeLeft <= 0) {
      this.lockerState.timeLeft = this.stageConfig.lockerTimeLimit || 45;
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth / 2,
        y: 165,
        text: '⏰ TEMPO ESGOTADO! -1 Vida',
        color: '#fca5a5',
        timer: 1.5,
        maxTimer: 1.5
      });
      this.handlePlayerHit();
      return;
    }

    // Permite também mover a mira pelas setas do teclado
    const dx = this.input.getDirection();
    const dy = this.input.getVerticalDirection();
    if (dx !== 0 || dy !== 0) {
      this.updateLockerAim(
        this.lockerState.aimX + dx * 430 * dt,
        this.lockerState.aimY + dy * 430 * dt
      );
    }

    if (this.lockerState.handAnim) {
      this.lockerState.handAnim.timer -= dt;
      if (this.lockerState.handAnim.timer <= 0) {
        this.lockerState.handAnim = null;
      }
    }
    if (this.lockerState.openFlashTimer > 0) {
      this.lockerState.openFlashTimer = Math.max(0, this.lockerState.openFlashTimer - dt);
      if (this.lockerState.openFlashTimer === 0) this.lockerState.openFlashDoorId = null;
    }

    if (this.lockerState.qrScanned && this.lockerState.activeDoorId !== null) {
      this.lockerState.doorTimer -= dt;
      if (this.lockerState.doorTimer <= 0) {
        // Tempo da porta acabou — acende o LED em outra porta aleatória!
        this.pickNextLockerDoor();
      }
    }
  }

  triggerHandAction() {
    if (this.tetrisGame && this.tetrisGame.open) {
      this.rotateTetrisPiece();
      return;
    }
    if (this.arcadeGame && this.arcadeGame.open) {
      this.fireArcadeBullet();
      return;
    }
    if (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode)) {
      this.handleFirstPersonConfirm();
      return;
    }
    if (this.barMazola && this.barMazola.inside) {
      this.interactInsideBarMazola();
      return;
    }
    if (this.stageConfig.isFireplaceStage && this.fireplaceState) {
      this.handleFireplaceHandAction();
      return;
    }
    if (this.stageConfig.isFindLuaStage && this.findLuaState) {
      if (this.handleFindLuaHandAction()) return;
    }
    if (this.stageConfig.isFindCatStage && this.findCatState) {
      this.handleFindCatHandAction();
      return;
    }
    if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      this.handlePumpRoomHandAction();
      return;
    }
    // Fase 6 (Sala do Armário em 1ª Pessoa): tecla Q clica onde a mira está apontando
    if (this.stageConfig.isLockerStage && this.lockerState) {
      this.handleLockerClick(this.lockerState.aimX, this.lockerState.aimY);
      return;
    }
    // Se o Pirulito estiver segurando a lata de cerveja do Agnello ou o salgadinho do Renato, arremessa ao apertar a mãozinha!
    if (this.player.holdingBeer && !this.boss && !this.stageConfig.isRiverStage && !this.stageConfig.isBikeStage) {
      this.player.holdingBeer = false;
      this.throwBeerCan();
      return;
    }
    if (this.player.holdingSnack && !this.boss && !this.stageConfig.isRiverStage && !this.stageConfig.isBikeStage) {
      this.player.holdingSnack = false;
      this.throwSnackBag();
      return;
    }

    this.player.actionType = 'hand';
    this.player.actionTimer = 0.36;

    // Chefão Urso de Cachecol Rosa e Chefão Rato-Aranha aceitam golpe de Mão também!
    if (this.boss && (this.boss.id === 'pinkScarfBear' || this.boss.id === 'spiderRat' || this.boss.id === 'mingal')) {
      this.hitBoss('hand');
      return;
    }
    // Dentro de qualquer arena de Chefão, não existe NPC/lixeira da rua anterior!
    if (this.boss) {
      return;
    }

    // Fase 9 (A Casa do Rato-Aranha): limpar sujeira do chão com a mãozinha ou bater em Morcegos / falar com NPC Skincare!
    if (this.stageConfig.isSpiderRatStage && !this.boss) {
      let nearestMess = null;
      let nearestMessDist = Infinity;
      for (const mess of this.houseMessItems) {
        if (mess.collected) continue;
        const dist = Math.abs(this.player.x - mess.x);
        if (dist <= 105 && dist < nearestMessDist) {
          nearestMess = mess;
          nearestMessDist = dist;
        }
      }
      if (nearestMess) {
        this.collectHouseMess(nearestMess);
        return;
      }

      let nearestBat = null;
      let nearestBatDist = Infinity;
      for (const enemy of this.enemies) {
        if (enemy.state !== 'active' || enemy.type !== 'bat') continue;
        const dist = Math.hypot(this.player.x - enemy.x, (this.player.y - 46) - enemy.y);
        if (dist <= 135 && dist < nearestBatDist) {
          nearestBat = enemy;
          nearestBatDist = dist;
        }
      }
      if (nearestBat) {
        this.defeatHouseEnemy(nearestBat);
        return;
      }

      if (this.skincareNpc && Math.abs(this.player.x - this.skincareNpc.x) <= 135) {
        this.interactWithNpc(this.skincareNpc);
      }
      return;
    }

    // 0a. Fase 7 (Trilha de Bike): pegar diamantes próximos com a mão!
    if (this.stageConfig.isBikeStage && !this.boss) {
      let nearestDiamond = null;
      let nearestDist = Infinity;
      for (const dia of this.forestDiamonds) {
        if (dia.collected) continue;
        const dist = Math.hypot(this.player.x - dia.x, (this.player.y - 40) - dia.y);
        if (dist <= 115 && dist < nearestDist) {
          nearestDiamond = dia;
          nearestDist = dist;
        }
      }
      if (nearestDiamond) {
        this.collectForestDiamond(nearestDiamond);
      }
      return;
    }

    // 0. Fase do Rio: remar mais rápido + pegar pedra de ouro próxima com a mão!
    if (this.stageConfig.isRiverStage && !this.boss) {
      this.paddleBoostTimer = 0.65;
      this.audio.playPaddleSplash();
      let nearestGold = null;
      let nearestDist = Infinity;
      for (const gold of this.riverGolds) {
        if (gold.collected) continue;
        const dist = Math.hypot(this.player.x - gold.x, this.player.y - gold.y);
        if (dist <= 105 && dist < nearestDist) {
          nearestGold = gold;
          nearestDist = dist;
        }
      }
      if (nearestGold) {
        this.collectRiverGold(nearestGold);
      }
      return;
    }

    // 1. Na fase de entrega na portaria: parar crianças de bicicleta ou pegar a encomenda amarela
    if (this.stageConfig.isDeliveryStage) {
      if (this.deliveryGoal && !this.deliveryGoal.collected && Math.abs(this.player.x - this.deliveryGoal.packageX) <= 95) {
        this.collectDeliveryPackage();
        return;
      }

      let nearestKid = null;
      let nearestKidDist = Infinity;
      for (const enemy of this.enemies) {
        if (enemy.state !== 'active' || (enemy.type !== 'kidBike' && enemy.type !== 'cow')) continue;
        const dist = Math.abs(this.player.x - enemy.x);
        if (dist <= 115 && dist < nearestKidDist) {
          nearestKid = enemy;
          nearestKidDist = dist;
        }
      }
      if (nearestKid) {
        if (nearestKid.type === 'cow') {
          this.shooCow(nearestKid);
        } else {
          this.stopKidBike(nearestKid);
        }
        return;
      }
    }

    // 2. Lixeira suja mais próxima
    let nearestHouse = null;
    let nearestTrashDist = Infinity;
    for (const house of this.houses) {
      if (house.collected) continue;
      const dist = Math.abs(this.player.x - house.trashX);
      if (dist <= 75 && dist < nearestTrashDist) {
        nearestHouse = house;
        nearestTrashDist = dist;
      }
    }
    if (nearestHouse) {
      this.collectTrash(nearestHouse);
      return;
    }

    // 3. Se não houver lixeira perto, permite falar com o morador mais próximo
    let nearestNpc = null;
    let nearestNpcDist = Infinity;
    for (const house of this.houses) {
      for (const npc of house.npcs || []) {
        const dist = Math.abs(this.player.x - npc.x);
        if (dist <= 160 && dist < nearestNpcDist) {
          nearestNpc = npc;
          nearestNpcDist = dist;
        }
      }
    }
    if (nearestNpc) {
      this.interactWithNpc(nearestNpc);
      return;
    }
  }

  stopKidBike(enemy) {
    if (enemy.state !== 'active' || enemy.type !== 'kidBike') return;
    this.player.facing = enemy.x >= this.player.x ? 1 : -1;
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.36;
    enemy.state = 'stopped';
    enemy.vx = 0;
    enemy.effectTimer = 2.0;

    const pts = Math.round(120 * this.stageConfig.scoreMultiplier);
    this.score += pts;
    this.audio.playCollectTrash();
    this.floatingEffects.push({
      type: 'text',
      x: enemy.x,
      y: enemy.y - 84,
      text: `Opa! Parei! +${pts}`,
      color: '#7dff9b',
      timer: 1.1,
      maxTimer: 1.1
    });
    this.emitHud();
  }

  shooCow(enemy) {
    if (enemy.state !== 'active' || enemy.type !== 'cow') return;
    this.player.facing = enemy.x >= this.player.x ? 1 : -1;
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.36;
    enemy.state = 'stopped';
    enemy.vx = 0;
    enemy.effectTimer = 2.4;

    const pts = Math.round(100 * this.stageConfig.scoreMultiplier);
    this.score += pts;
    this.audio.playCollectTrash();
    this.floatingEffects.push({
      type: 'text',
      x: enemy.x,
      y: enemy.y - 78,
      text: `Muuu! 🐄 +${pts}`,
      color: '#7dff9b',
      timer: 1.1,
      maxTimer: 1.1
    });
    this.emitHud();
  }

  collectDeliveryPackage() {
    if (!this.deliveryGoal || this.deliveryGoal.collected) return;
    this.deliveryGoal.collected = true;
    const timeBonus = Math.round(this.deliveryTimer * 15);
    const baseBonus = Math.round(800 * this.stageConfig.scoreMultiplier);
    this.score += baseBonus + timeBonus;
    this.floatingEffects.push({
      type: 'text',
      x: this.deliveryGoal.packageX,
      y: GROUND_Y - 110,
      text: `ENCOMENDA PEGA! +${baseBonus + timeBonus}`,
      color: '#ffe066',
      timer: 1.8,
      maxTimer: 1.8
    });
    this.enemies = [];
    const portalX = Math.min(this.stageConfig.worldWidth - 95, this.deliveryGoal.packageX + 40);
    this.spawnStagePortal(portalX, 138, 'completeStage');
  }

  collectRiverGold(gold, fromRemote = false) {
    if (!gold || gold.collected) return;
    gold.collected = true;
    if (!fromRemote && this.isMpGuest() && Array.isArray(this.riverGolds)) {
      const idx = this.riverGolds.indexOf(gold);
      if (idx >= 0) this.mpCallbacks.onWorldAction?.({ action: 'collectGold', index: idx });
    }
    this.riverGoldCollected += 1;
    const pts = Math.round(90 * this.stageConfig.scoreMultiplier);
    this.score += pts;
    this.audio.playSfx('sfx-pegapedra', 0.55);
    this.floatingEffects.push({
      type: 'text',
      x: gold.x,
      y: gold.y - 26,
      text: `🪙 Ouro! +${pts}`,
      color: '#fde047',
      timer: 0.95,
      maxTimer: 0.95
    });
    this.emitHud();

    if (this.riverGoldCollected === 15) {
      this.audio.playNpcVoice('rodolfo-rio-15');
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 115,
        text: '🗣️ Rodolfilho: "Pirulito, já pegamos 15 pedras de ouro! Vamos embora!"',
        color: '#fde047',
        timer: 3.6,
        maxTimer: 3.6
      });
    }

    if (this.riverGoldCollected >= (this.stageConfig.riverGoldTarget || 30) && !this.stagePortal) {
      this.enemies = [];
      // Portal da Fase do Rio abre SEMPRE no final do rio!
      const portalX = Math.max(260, (this.stageConfig.worldWidth || 2600) - 150);
      this.spawnStagePortal(portalX, 138, 'startBoss');
    }
  }

  defeatRiverCreature(enemy, fromRemote = false) {
    if (!enemy || enemy.state !== 'active') return;
    enemy.state = 'defeatedRiver';
    enemy.vx = 0;
    enemy.effectTimer = 0.45;
    if (!fromRemote && this.isMpGuest() && enemy.id != null) {
      this.mpCallbacks.onWorldAction?.({ action: 'enemyRiver', enemyId: enemy.id });
    }
    const pts = this.addScore(160, true);
    this.audio.playBossHit();
    this.floatingEffects.push({
      type: 'text',
      x: enemy.x,
      y: enemy.y - 34,
      text: pts > 0 ? `${enemy.type === 'alligator' ? 'Jacaré' : 'Cobra'} K.O.! +${pts}` : `${enemy.type === 'alligator' ? 'Jacaré' : 'Cobra'} K.O.!`,
      color: '#7dff9b',
      timer: 1.0,
      maxTimer: 1.0
    });
    this.emitHud();
  }

  attackNearestForestEnemy(actionType) {
    let nearest = null;
    let bestDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      if (enemy.type !== 'rat' && enemy.type !== 'bear' && enemy.type !== 'veioSaco') continue;
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist <= 125 && dist < bestDist) {
        nearest = enemy;
        bestDist = dist;
      }
    }
    if (nearest) {
      this.player.facing = nearest.x >= this.player.x ? 1 : -1;
      this.player.actionType = actionType;
      this.player.actionTimer = 0.4;
      this.defeatForestEnemy(nearest);
    }
  }

  collectForestDiamond(dia, fromRemote = false) {
    if (!dia || dia.collected) return;
    dia.collected = true;
    if (!fromRemote && this.isMpGuest() && Array.isArray(this.forestDiamonds)) {
      const idx = this.forestDiamonds.indexOf(dia);
      if (idx >= 0) this.mpCallbacks.onWorldAction?.({ action: 'collectDiamond', index: idx });
    }
    this.forestDiamondsCollected += 1;
    const pts = Math.round(100 * this.stageConfig.scoreMultiplier);
    this.score += pts;
    this.audio.playSfx('sfx-pegapedra', 0.55);
    this.floatingEffects.push({
      type: 'text',
      x: dia.x,
      y: dia.y - 26,
      text: `💎 +${pts}`,
      color: '#7dd3fc',
      timer: 0.95,
      maxTimer: 0.95
    });
    this.emitHud();

    if (this.forestDiamondsCollected >= (this.stageConfig.diamondTarget || 30) && !this.stagePortal) {
      this.enemies = [];
      const portalX = Math.min(this.stageConfig.worldWidth - 110, this.player.x + 160);
      this.spawnStagePortal(portalX, 138, 'startBoss');
    }
  }

  defeatForestEnemy(enemy, fromRemote = false) {
    if (!enemy || enemy.state !== 'active') return;
    enemy.state = 'defeatedRiver';
    enemy.vx = 0;
    enemy.effectTimer = 0.45;
    if (!fromRemote && this.isMpGuest() && enemy.id != null) {
      this.mpCallbacks.onWorldAction?.({ action: 'enemyForest', enemyId: enemy.id });
    }
    const pts = this.addScore(170, true);
    this.audio.playBossHit();
    const label = enemy.type === 'rat' ? 'Rato' : enemy.type === 'bear' ? 'Urso' : 'Véio do Saco';
    this.floatingEffects.push({
      type: 'text',
      x: enemy.x,
      y: enemy.y - 54,
      text: pts > 0 ? `${label} K.O.! +${pts}` : `${label} K.O.!`,
      color: '#7dff9b',
      timer: 1.0,
      maxTimer: 1.0
    });
    this.emitHud();
  }

  collectHouseMess(mess, fromRemote = false) {
    if (!mess || mess.collected) return;
    mess.collected = true;
    if (!fromRemote && this.isMpGuest() && Array.isArray(this.houseMessItems)) {
      const idx = this.houseMessItems.indexOf(mess);
      if (idx >= 0) this.mpCallbacks.onWorldAction?.({ action: 'collectMess', index: idx });
    }
    this.houseMessCollected += 1;
    this.capybaraCoins += 1;
    const pts = Math.round(130 * this.stageConfig.scoreMultiplier);
    this.score += pts;
    this.audio.playCollectTrash();
    const label = mess.kind === 'can' ? '🥫 Latinha' : mess.kind === 'chips' ? '🍟 Batata' : '🪣 Balde';
    this.floatingEffects.push({
      type: 'text',
      x: mess.x,
      y: mess.y - 44,
      text: `${label} limpa! +1 🪙 +${pts}`,
      color: '#fde047',
      timer: 1.05,
      maxTimer: 1.05
    });
    this.emitHud();

    if (this.houseMessCollected >= (this.stageConfig.messTarget || 22) && !this.houseCleaned) {
      this.houseCleaned = true;
      this.enemies = [];
      this.audio.playStageClear();
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 120,
        text: '✨🏠 CASA 100% LIMPA! Vá debaixo do Portal!',
        color: '#86efac',
        timer: 2.8,
        maxTimer: 2.8
      });
      const portalX = Math.min(this.stageConfig.worldWidth - 110, Math.max(120, this.player.x + 150));
      this.spawnStagePortal(portalX, 138);
    }
  }

  defeatHouseEnemy(enemy, fromRemote = false) {
    if (!enemy || enemy.state !== 'active') return;
    enemy.state = 'soulRising';
    enemy.vx = 0;
    enemy.vy = -125;
    enemy.effectTimer = 0;
    if (!fromRemote && this.isMpGuest() && enemy.id != null) {
      this.mpCallbacks.onWorldAction?.({ action: 'enemyHouse', enemyId: enemy.id });
    }
    this.capybaraCoins += 1;
    this.addScore(160, true);
    this.audio.playCapybaraAngel();
    const label = enemy.type === 'bat' ? 'Morcego' : 'Rato-Aranha';
    this.floatingEffects.push({
      type: 'text',
      x: enemy.x,
      y: enemy.y - 46,
      text: `👻 ${label} virou alma! +1 🪙`,
      color: '#e0f2fe',
      timer: 1.1,
      maxTimer: 1.1
    });
    this.emitHud();
  }

  triggerKickAction() {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) {
      return;
    }
    if (this.backpackUi.open) {
      this.handleFirstPersonClearSlots();
      return;
    }
    if (this.barMazola && this.barMazola.shelfMode) {
      return;
    }
    this.player.actionType = 'kick';
    this.player.actionTimer = 0.4;

    if (this.boss) {
      this.hitBoss('kick');
      return;
    }

    // Fase 11 (Casa de Máquinas da Piscina): chute mata ratos e aranhas no chão!
    if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      this.attackPumpRoomCritters(125);
      return;
    }

    // Fase 9 (A Casa do Rato-Aranha): chute mata Rato-Aranha
    if (this.stageConfig.isSpiderRatStage) {
      let nearest = null;
      let nearestDist = Infinity;
      for (const enemy of this.enemies) {
        if (enemy.state !== 'active' || enemy.type !== 'spiderRat') continue;
        const dist = Math.abs(this.player.x - enemy.x);
        if (dist <= 120 && dist < nearestDist) {
          nearest = enemy;
          nearestDist = dist;
        }
      }
      if (nearest) {
        this.defeatHouseEnemy(nearest);
      }
      return;
    }

    // Fase 7 (Trilha de Bike): pé mata Rato, Urso ou Véio do Saco
    if (this.stageConfig.isBikeStage) {
      this.attackNearestForestEnemy('kick');
      return;
    }

    let nearestCap = null;
    let nearestDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active' || enemy.type !== 'capybara') continue;
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist <= 105 && dist < nearestDist) {
        nearestCap = enemy;
        nearestDist = dist;
      }
    }
    if (nearestCap) {
      this.convertEnemy(nearestCap);
    }
  }

  triggerBatonAction() {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) {
      return;
    }
    if (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode)) {
      this.handleFirstPersonBack();
      return;
    }
    this.player.actionType = 'baton';
    this.player.actionTimer = 0.44;

    if (this.boss) {
      this.hitBoss('baton');
      return;
    }

    // Fase 11 (Casa de Máquinas da Piscina): porrete mata ratos e aranhas no chão!
    if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      this.attackPumpRoomCritters(140);
      return;
    }

    // Fase 5 (Entrega): usar porrete contra criança de bicicleta tira 1 vida!
    if (this.stageConfig.isDeliveryStage) {
      const hitKid = this.enemies.find(
        (e) => e.state === 'active' && e.type === 'kidBike' && Math.abs(this.player.x - e.x) <= 125
      );
      if (hitKid) {
        this.penalizeKidBikeWeaponHit(hitKid);
        return;
      }
    }

    // Fase 9 (A Casa do Rato-Aranha): porrete mata Ratos-Aranha e Morcegos!
    if (this.stageConfig.isSpiderRatStage) {
      let nearest = null;
      let nearestDist = Infinity;
      for (const enemy of this.enemies) {
        if (enemy.state !== 'active') continue;
        if (enemy.type !== 'spiderRat' && enemy.type !== 'bat') continue;
        const dist = Math.hypot(this.player.x - enemy.x, (this.player.y - 40) - (enemy.type === 'bat' ? enemy.y : enemy.y - 20));
        if (dist <= 140 && dist < nearestDist) {
          nearest = enemy;
          nearestDist = dist;
        }
      }
      if (nearest) {
        this.defeatHouseEnemy(nearest);
      }
      return;
    }

    // Fase 7 (Trilha de Bike): porrete mata Rato, Urso ou Véio do Saco
    if (this.stageConfig.isBikeStage) {
      this.attackNearestForestEnemy('baton');
      return;
    }

    // Fase do Rio: porrete mata Jacarés e Cobras próximos!
    if (this.stageConfig.isRiverStage) {
      let nearestRiverEnemy = null;
      let nearestDist = Infinity;
      for (const enemy of this.enemies) {
        if (enemy.state !== 'active') continue;
        if (enemy.type !== 'alligator' && enemy.type !== 'snake') continue;
        const dist = Math.hypot(this.player.x - enemy.x, this.player.y - enemy.y);
        if (dist <= 135 && dist < nearestDist) {
          nearestRiverEnemy = enemy;
          nearestDist = dist;
        }
      }
      if (nearestRiverEnemy) {
        this.defeatRiverCreature(nearestRiverEnemy);
      }
      return;
    }

    let nearestThief = null;
    let nearestDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active' || enemy.type !== 'thief') continue;
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist <= 105 && dist < nearestDist) {
        nearestThief = enemy;
        nearestDist = dist;
      }
    }
    if (nearestThief) {
      this.convertEnemy(nearestThief);
    }
  }

  triggerActionKey() {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) {
      return;
    }
    // 0. Se estiver na luta contra o Chefão Fábio no Salão de Festas
    if (this.boss) {
      this.hitBoss();
      return;
    }

    // 1. Verifica inimigo ativo mais próximo dentro do alcance (105px)
    let nearestEnemy = null;
    let nearestEnemyDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist <= 105 && dist < nearestEnemyDist) {
        nearestEnemy = enemy;
        nearestEnemyDist = dist;
      }
    }

    // 2. Verifica lixeira suja mais próxima dentro do alcance (75px)
    let nearestHouse = null;
    let nearestTrashDist = Infinity;
    for (const house of this.houses) {
      if (house.collected) continue;
      const dist = Math.abs(this.player.x - house.trashX);
      if (dist <= 75 && dist < nearestTrashDist) {
        nearestHouse = house;
        nearestTrashDist = dist;
      }
    }

    // Executa o alvo mais próximo (priorizando inimigo se estiver próximo)
    if (nearestEnemy && (!nearestHouse || nearestEnemyDist <= nearestTrashDist + 30)) {
      this.convertEnemy(nearestEnemy);
      return;
    }

    if (nearestHouse) {
      this.collectTrash(nearestHouse);
      return;
    }

    // 3. Se não houver inimigo/lixeira no alcance, verifica se há um morador (NPC) próximo para falar
    let nearestNpc = null;
    let nearestNpcDist = Infinity;
    for (const house of this.houses) {
      if (!house.npc) continue;
      const dist = Math.abs(this.player.x - house.npc.x);
      if (dist <= 160 && dist < nearestNpcDist) {
        nearestNpc = house.npc;
        nearestNpcDist = dist;
      }
    }
    if (nearestNpc) {
      this.interactWithNpc(nearestNpc);
    }
  }

  hitTestNpc(screenX, screenY, extraPad = 0) {
    const worldX = screenX + this.cameraX;
    const worldY = screenY;
    const pad = 24 + extraPad;

    // NPC do Skincare no início da Fase 9 (A Casa do Rato-Aranha)
    if (this.stageConfig.isSpiderRatStage && !this.boss && this.skincareNpc) {
      const sn = this.skincareNpc;
      if (
        worldX >= sn.x - 28 - pad &&
        worldX <= sn.x + 28 + pad &&
        worldY >= sn.y - 86 - pad &&
        worldY <= sn.y + 18
      ) {
        return sn;
      }
    }

    let bestNpc = null;
    let bestDist = Infinity;
    for (const house of this.houses) {
      for (const npc of house.npcs || []) {
        const baseY = GROUND_Y - 38;
        if (
          worldX >= npc.x - 32 - pad &&
          worldX <= npc.x + 32 + pad &&
          worldY >= baseY - 96 - pad &&
          worldY <= baseY + 28
        ) {
          const d = Math.abs(worldX - npc.x);
          if (d < bestDist) {
            bestDist = d;
            bestNpc = npc;
          }
        }
      }
    }
    return bestNpc;
  }

  hitTestDog(screenX, screenY, extraPad = 0) {
    if (this.boss || this.stageConfig.isRiverStage || this.stageConfig.isBikeStage || this.stageConfig.isLockerStage) {
      return null;
    }
    const worldX = screenX + this.cameraX;
    const worldY = screenY;
    const baseY = GROUND_Y - 70;
    const pad = 16 + extraPad;

    for (const house of this.houses) {
      let dogs = null;
      if (house.number === 4) {
        dogs = [
          { x: house.x - 26, y: baseY + 36, r: 22, pitch: 1.0, label: 'Au au!! 🐶' },
          { x: house.x + 16, y: baseY + 38, r: 24, pitch: 0.78, label: 'Woof!! 🐶' }
        ];
      } else if (house.number === 25) {
        dogs = [
          { x: house.x - 28, y: baseY + 36, r: 22, pitch: 1.25, label: 'Au au!! 🐶' },
          { x: house.x + 16, y: baseY + 38, r: 20, pitch: 1.42, label: 'Au au! 🐶' }
        ];
      } else if (house.number === 30) {
        dogs = [{ x: house.x + 118, y: baseY + 28, r: 26, pitch: 0.92, label: 'Au au!! (Mel) 🐶' }];
      }
      if (!dogs) continue;
      for (const dog of dogs) {
        if (Math.hypot(worldX - dog.x, worldY - (dog.y - 14)) <= dog.r + pad) {
          return dog;
        }
      }
    }
    return null;
  }

  barkAtDog(dog) {
    if (this.state !== 'playing' || !dog) return;
    this.audio.playDogBark(dog.pitch || 1.0);
    this.floatingEffects.push({
      type: 'text',
      x: dog.x,
      y: dog.y - 44,
      text: dog.label || 'Au au!! 🐶',
      color: '#fef08a',
      timer: 1.25,
      maxTimer: 1.25
    });
  }

  interactWithNpc(npc) {
    if (this.state !== 'playing' || this.boss) return;
    const dist = Math.abs(this.player.x - npc.x);
    if (dist > 160) {
      this.floatingEffects.push({
        type: 'text',
        x: npc.x,
        y: GROUND_Y - 140,
        text: 'Chegue mais perto!',
        color: '#fff3a1',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    // Fase 11 (Procura Meu Gato!): Pirulito pergunta aos NPCs onde está a gata da Manu; o Mario revela a Casa 25 (Karina)!
    if (this.stageConfig.isFindCatStage && this.findCatState) {
      const fc = this.findCatState;
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 108,
        text: '🐱 Viu a gata da Manu?',
        color: '#fef08a',
        timer: 1.8,
        maxTimer: 1.8
      });

      if (npc.name === 'Mario') {
        npc.speechText = 'A gata tá lá na casa da Karina (Casa 25)!! 🐱';
        npc.speechTimer = 4.6;
        if (!fc.marioSpoke) {
          fc.marioSpoke = true;
          fc.phase = 'foundHint';
          this.addScore(200, false);
          this.audio.playStageClear();
          this.floatingEffects.push({
            type: 'text',
            x: npc.x,
            y: GROUND_Y - 150,
            text: '💡 A gata apareceu na grama da Casa 25 (Karina)!',
            color: '#86efac',
            timer: 2.6,
            maxTimer: 2.6
          });
          this.emitHud();
        } else {
          this.audio.playNpcTalk();
        }
        return;
      }

      const replies = [
        'Não vi a gata da Manu por aqui!',
        'Passou correndo na chuva, não vi pra onde foi!',
        'Aqui não tá, Pirulito! Pergunte aos outros vizinhos!',
        'Com esse temporal ela deve ter se escondido!'
      ];
      const idx = Math.abs(Math.round(npc.x)) % replies.length;
      npc.speechText = fc.marioSpoke
        ? 'O Mario falou que tá na Casa 25 (Karina)!'
        : replies[idx];
      npc.speechTimer = 3.4;
      this.audio.playNpcTalk();
      return;
    }

    // Fase 10 (A Procura da Lua!): moradores NÃO falam áudios padrões e NÃO disparam conquistas — apenas dão dicas da Lua!
    if (this.stageConfig.isFindLuaStage && this.findLuaState) {
      const fl = this.findLuaState;
      const ownerHouse = (this.houses || []).find((h) => h.npc === npc || (h.npcs && h.npcs.includes(npc)));
      const houseNum = ownerHouse ? ownerHouse.number : 0;
      const clueQuotes = {
        1: 'Vi um rabinho branco correndo pro meio da rua, Pirulito!',
        4: 'Meus cachorros latiram! A Lua passou correndo por aqui!',
        6: 'Vi a Lua se escondendo atrás de uma casa aqui perto!',
        10: 'Ela passou correndo aqui! Fica de olho atrás das casas!'
      };
      npc.speechText = clueQuotes[houseNum] || 'Fica de olho atrás das casas, a Lua adora se esconder lá!';
      npc.speechTimer = 4.2;
      this.audio.playNpcTalk();
      if (fl.clueHouses && fl.clueHouses.includes(houseNum) && !fl.cluesFound.includes(houseNum)) {
        fl.cluesFound.push(houseNum);
        this.audio.playCollectTrash();
        const count = fl.cluesFound.length;
        const doneClues = count >= 4;
        this.floatingEffects.push({
          type: 'text',
          x: npc.x,
          y: GROUND_Y - 135,
          text: doneClues
            ? '🔍 4/4 Pistas! Agora clique na Lua quando ela espiar atrás das casas!'
            : `🗣️ Pista ${count}/4 com ${npc.name}!`,
          color: doneClues ? '#4ade80' : '#fde047',
          timer: doneClues ? 3.4 : 2.2,
          maxTimer: doneClues ? 3.4 : 2.2
        });
        if (doneClues && fl.hiago) {
          fl.hiago.speechText = 'Boa! Agora fica de olho atrás das casas e clica na Lua!';
          fl.hiago.speechTimer = 4.2;
          fl.lua.hiddenTimer = Math.min(fl.lua.hiddenTimer || 1.5, 1.5);
        }
        this.emitHud();
      }
      return;
    }

    const isFirstClickThisVisit = !npc.clickedThisVisit;
    npc.clickedThisVisit = true;

    if (isFirstClickThisVisit) {
      npc.speechText = npc.quote || 'Hahaha!';
      npc.speechTimer = 3.2;
      npc.laughTimer = 0;
    }

    // Ao clicar/tocar na NPC do Skincare (início da Fase 9), ela fala "Chegou meu skincare!!" com voz feminina!
    if (npc.name === 'SkincareNpc') {
      if (isFirstClickThisVisit) {
        npc.speechText = 'Chegou meu skincare!! 🧴✨';
        npc.speechTimer = 3.2;
        this.audio.playNpcVoice('skincare-npc');
      }
      return;
    }

    // Ao clicar/tocar na Milena (ou apertar Mãozinha perto dela), Pirulito dá um beijo na bochecha!
    // Com 5 cliques, ela entrega os 2 cachorrinhos na coleira para passear por 20s mordendo capivaras!
    if (npc.name === 'Milena') {
      this.triggerMilenaKiss();
      if (isFirstClickThisVisit) {
        this.audio.playNpcVoice('milena', (d) => {
          npc.speechTimer = Math.max(npc.speechTimer || 0, d);
        });
      }
      if (!npc.secretClaimed && !this.hasClaimedSecret('milena_dogs') && !this.dogWalkState) {
        npc.secretClicks = (npc.secretClicks || 0) + 1;
        if (npc.secretClicks >= 5) {
          npc.secretClaimed = true;
          this.markSecretClaimed('milena_dogs');
          npc.speechText = 'Leva o Chico e o Bento para passear!! 🐶❤️';
          npc.speechTimer = 3.8;
          this.audio.playDogBark(1.15);
          this.audio.playNpcVoice('milena-passear', (d) => {
            npc.speechTimer = Math.max(d, 3.4);
          });
          const dir = this.player.facing || 1;
          const milenaHouse = this.houses.find((h) => h.number === 4) || { x: npc.x - 40 };
          const lawnBaseY = GROUND_Y - 36;
          this.dogWalkState = {
            phase: 'leashing', // 'leashing' | 'walking' | 'leaving'
            timer: 1.9,
            leashesAttached: false,
            dogs: [
              {
                name: 'Golden',
                breed: 'golden',
                collar: '#dc2626',
                homeX: milenaHouse.x - 26,
                homeY: lawnBaseY + 14,
                x: milenaHouse.x - 26,
                y: lawnBaseY + 14,
                offset: 52,
                facing: dir,
                walkCycle: 0,
                biteTimer: 0,
                pitch: 1.05
              },
              {
                name: 'Bernese',
                breed: 'bernese',
                collar: '#2563eb',
                homeX: milenaHouse.x + 16,
                homeY: lawnBaseY + 16,
                x: milenaHouse.x + 16,
                y: lawnBaseY + 16,
                offset: 88,
                facing: dir,
                walkCycle: 1.8,
                biteTimer: 0,
                pitch: 0.92
              }
            ]
          };
        }
      }
      return;
    }

    // Ao clicar/tocar no Ale (Casa 25), ele toma Sprite no canudo do copo Stanley!
    if (npc.name === 'Ale') {
      if (isFirstClickThisVisit) {
        npc.drinkTimer = 3.3;
        npc.speechText = 'Que delícia, Sprite geladinha!! 🥤';
        npc.speechTimer = 3.3;
        this.audio.playSip();
        this.audio.playNpcVoice('ale', (d) => {
          npc.speechTimer = d;
          npc.drinkTimer = d;
        });
        this.floatingEffects.push({
          type: 'text',
          x: npc.x,
          y: GROUND_Y - 142,
          text: '🥤 Que delícia, Sprite geladinha!',
          color: '#86efac',
          timer: 1.6,
          maxTimer: 1.6
        });
      }
      return;
    }

    // Ao clicar/tocar na Gatinha (Casa 24), ela mia fofo no 1º clique! Na Fase 2, 5 cliques desbloqueiam a Bazuca Lendária (3 mísseis)!
    if (npc.isCat) {
      npc.purrTimer = 2.4;
      if (isFirstClickThisVisit) {
        npc.speechText = 'Miau!! 🐱';
        npc.speechTimer = 2.6;
        this.audio.playMeow();
      }

      if (this.stageConfig.stageNumber === 2 && !this.cat24BazookaClaimed && !this.hasClaimedSecret('cat24_bazooka', 'bazooka')) {
        this.cat24Clicks = (this.cat24Clicks || 0) + 1;
        if (this.cat24Clicks >= 5) {
          this.cat24BazookaClaimed = true;
          this.markSecretClaimed('cat24_bazooka');
          this.addItemToBackpack('bazooka');
          this.audio.playStageClear();
          this.audio.playExplosion();
          npc.speechText = 'Miau!! Presente secreto!! 🚀';
          npc.speechTimer = 4.0;
          this.unlockShowcase = {
            badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
            title: 'BAZUCA LENDÁRIA',
            subtitle: '🚀 3 Mísseis Explosivos • Guardada na Mochila (S)!',
            footer: '🐱 Segredo da Gatinha da Casa 24 descoberto!',
            spriteKey: 'itemBazooka',
            timer: 3.8,
            maxTimer: 3.8
          };
          this.emitHud();
        }
      }
      return;
    }

    // Ao clicar/tocar no Mario (Casa 10), ele fala no 1º clique! Com 3 cliques, ele dá 3 Granadas na mochila!
    if (npc.name === 'Mario') {
      npc.angryTimer = 2.8;
      npc.laughTimer = 0;
      if (isFirstClickThisVisit) {
        npc.speechText = 'Sai logo daqui!! 😠';
        npc.speechTimer = 2.6;
        this.audio.playNpcVoice('mario', (d) => {
          npc.speechTimer = d;
          npc.angryTimer = d;
        });
      }

      if (!npc.secretClaimed && !this.hasClaimedSecret('mario_grenades', 'grenade')) {
        npc.secretClicks = (npc.secretClicks || 0) + 1;
        if (npc.secretClicks >= 3) {
          npc.secretClaimed = true;
          this.markSecretClaimed('mario_grenades');
          this.addWeaponToBackpack('grenade', 3);
          this.audio.playStageClear();
          this.audio.playExplosion();
          npc.speechText = 'Toma umas granadas, Pirulito! 💣';
          npc.speechTimer = 3.2;
          this.audio.playNpcVoice('mario-granadas', (d) => {
            npc.speechTimer = Math.max(d, 2.4);
          });
          this.unlockShowcase = {
            badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
            title: '3 GRANADAS DO MARIO!',
            subtitle: '💣 3 Granadas Explosivas • Guardadas na Mochila (S)!',
            footer: '😠 Segredo do Mario descoberto!',
            spriteKey: 'itemGrenade',
            timer: 3.8,
            maxTimer: 3.8
          };
          this.emitHud();
        }
      }
      return;
    }

    // Ao clicar/tocar na Miriam (Casa 10), ela dá risada no 1º clique!
    if (npc.name === 'Miriam') {
      if (isFirstClickThisVisit) {
        npc.laughTimer = 2.2;
        npc.speechText = 'Hahahaha!! 😂';
        npc.speechTimer = 2.2;
        this.audio.playNpcVoice('miriam', (d) => {
          npc.speechTimer = d;
          npc.laughTimer = d;
        });
      }
      return;
    }

    // Aniversário da NPC Dani (08/12 ou flag de aniversariantes no Ctrl+Shift+5): somente 1x por sessão!
    if (npc.birthdayGiftAnim) {
      return;
    }
    if (!this.birthdayGiftsGiven) {
      this.birthdayGiftsGiven = new Set();
    }
    if (
      npc.name === 'Dani' &&
      this.isNpcBirthdayToday(npc) &&
      !this.birthdayGiftsGiven.has(npc.name) &&
      !this.hasClaimedSecret('bday_Dani')
    ) {
      this.birthdayGiftsGiven.add(npc.name);
      this.markSecretClaimed('bday_Dani');
      this.player.actionType = 'hand';
      this.player.actionTimer = 0.7;
      this.audio.playCollectTrash();
      npc.birthdayGiftAnim = {
        timer: 0,
        maxTimer: 5.4,
        voicePlayed: false,
        fromX: this.player.x,
        fromY: this.player.y - 54
      };
      npc.speechText = 'Oba!! Um presente de aniversário?! 🎁';
      npc.speechTimer = 1.9;
      return;
    }

    if (isFirstClickThisVisit) {
      const voiceMap = {
        Dorivaa: 'dorivaa',
        Gringo: 'gringo',
        Dani: 'dani',
        Guina: 'guina',
        Nato: 'nato',
        Karina: 'karina',
        Hiago: 'hiago'
      };
      const voiceKey = voiceMap[npc.name];
      if (voiceKey) {
        this.audio.playNpcVoice(voiceKey, (d) => {
          npc.speechTimer = d;
        });
      } else if (npc.isCat) {
        this.audio.playPositionalSfx('sfx-gato', npc.x, this.player.x, { maxVolume: 0.58, minVolume: 0.08, maxDist: 900 });
      } else {
        this.audio.playNpcTalk();
      }
    }

    // Guina (Casa 15): com 3 cliques desbloqueia 10 Latinhas arremessáveis na mochila! Também entrega lata na mão.
    if (npc.name === 'Guina' && !npc.secretClaimed && !this.hasClaimedSecret('guina_cans', 'guinaBeerCan')) {
      npc.secretClicks = (npc.secretClicks || 0) + 1;
      if (npc.secretClicks >= 3) {
        npc.secretClaimed = true;
        this.markSecretClaimed('guina_cans');
        this.addWeaponToBackpack('guinaBeerCan', 10);
        this.audio.playStageClear();
        this.audio.playSip();
        npc.speechText = 'Toma 10 latinhas pra arremessar!! 🍺';
        npc.speechTimer = 3.8;
        this.unlockShowcase = {
          badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
          title: '10 LATINHAS DO GUINA!',
          subtitle: '🍺 10 Latinhas Arremessáveis • Guardadas na Mochila (S)!',
          footer: '🍻 Segredo do Guina descoberto!',
          spriteKey: 'itemGuinaCan',
          timer: 3.8,
          maxTimer: 3.8
        };
        this.emitHud();
      }
    }

    // Dani: garante que sempre fale "Eu sou artesã!!!!" com voz dani.mp3 quando clicada sem estar falando;
    // com 6 cliques entrega a Vassoura de Bruxa Voadora (10s de voo livre!) na mochila!
    if (npc.name === 'Dani') {
      if (!isFirstClickThisVisit && npc.speechTimer <= 0) {
        npc.speechText = npc.quote || 'Eu sou artesã!!!!';
        npc.speechTimer = 3.2;
        npc.laughTimer = 0;
        this.audio.playNpcVoice('dani', (d) => {
          npc.speechTimer = d;
        });
      }
      if (!npc.secretClaimed && !this.hasClaimedSecret('dani_broom', 'witchBroom')) {
        npc.secretClicks = (npc.secretClicks || 0) + 1;
        if (npc.secretClicks >= 6) {
          npc.secretClaimed = true;
          this.markSecretClaimed('dani_broom');
          this.addItemToBackpack('witchBroom');
          this.audio.playStageClear();
          npc.speechText = 'Vou te emprestar minha vassoura, Pirulito! Com ela você vai longe!! 🧹✨';
          npc.speechTimer = 4.6;
          this.audio.playNpcVoice('dani-vassoura', (d) => {
            npc.speechTimer = Math.max(d, 3.8);
          });
          this.unlockShowcase = {
            badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
            title: 'VASSOURA VOADORA!',
            subtitle: '🧹 10s de Voo Livre • Guardada na Mochila (S)!',
            footer: '🧙‍♀️ Segredo da Dani descoberto!',
            spriteKey: 'itemWitchBroom',
            timer: 3.8,
            maxTimer: 3.8
          };
          this.emitHud();
        }
      }
    }

    // Karina: com 5 cliques chama o Harry Potter andando até o Pirulito para entregar a Varinha do Sumiço (20s)!
    if (npc.name === 'Karina' && !npc.secretClaimed && !this.hasClaimedSecret('karina_wand', 'vanishWand') && !this.harryCutscene) {
      npc.secretClicks = (npc.secretClicks || 0) + 1;
      if (npc.secretClicks >= 5) {
        npc.secretClaimed = true;
        this.markSecretClaimed('karina_wand');
        npc.speechText = 'Olha quem veio te visitar!! ⚡🪄';
        npc.speechTimer = 3.6;
        const spawnFromRight = this.player.x + 260 < this.stageConfig.worldWidth - 60;
        const startX = spawnFromRight
          ? Math.min(this.stageConfig.worldWidth - 40, this.cameraX + this.logicalWidth + 55)
          : Math.max(40, this.cameraX - 55);
        this.harryCutscene = {
          phase: 'walkIn', // 'walkIn' | 'deliver' | 'vanish'
          x: startX,
          y: GROUND_Y,
          facing: spawnFromRight ? -1 : 1,
          walkCycle: 0,
          timer: 0,
          speechText: '',
          wandHanded: false
        };
      }
    }

    // Hiago: com 5 cliques abre o Quiz do Descobrimento do Brasil! Acertando as 3 ganha o Tanque de Guerra (5 mísseis)!
    if (npc.name === 'Hiago' && !npc.secretClaimed && !this.hasClaimedSecret('hiago_tank', 'warTank') && !this.hiagoQuizOpen) {
      npc.secretClicks = (npc.secretClicks || 0) + 1;
      if (npc.secretClicks >= 5) {
        this.hiagoQuizOpen = true;
        this.input.reset();
        if (this.ui && this.ui.onOpenHiagoQuiz) {
          this.ui.onOpenHiagoQuiz(npc);
        }
      }
    }

    // Dorivaa: com 5 cliques fala "Pega no meu TACO!!!!.......calma é brincadeira." e entrega o Taco de Sinuca permanente (∞)!
    if (npc.name === 'Dorivaa' && !npc.secretClaimed && !this.hasClaimedSecret('dorivaa_poolcue', 'poolCue')) {
      npc.secretClicks = (npc.secretClicks || 0) + 1;
      if (npc.secretClicks >= 5) {
        npc.secretClaimed = true;
        this.markSecretClaimed('dorivaa_poolcue');
        this.addItemToBackpack('poolCue');
        this.audio.playStageClear();
        this.audio.playNpcVoice('dorivaa-taco');
        npc.speechText = 'Pega no meu TACO!!!!.......calma é brincadeira. 🎱';
        npc.speechTimer = 4.5;
        this.unlockShowcase = {
          badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
          title: 'TACO DE SINUCA!',
          subtitle: '🎱 Permanente em Armas (∞) • Nunca some da Mochila (S)!',
          footer: '🎱 Segredo do Dorivaa descoberto!',
          spriteKey: 'itemPoolCue',
          timer: 4.0,
          maxTimer: 4.0
        };
        this.emitHud();
      }
    }

    // Guina (Casa 15) entrega uma lata de cerveja: Pirulito segura até apertar a Mãozinha (Q/✋) para arremessar!
    if (npc.name === 'Guina' && (!npc.beerCooldown || npc.beerCooldown <= 0)) {
      npc.beerCooldown = 3.0;
      this.player.actionType = 'drinkBeer';
      this.player.actionTimer = 0.55;
      this.player.holdingBeer = true;
      this.player.holdingSnack = false;
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 112,
        text: '🍺 Peguei! Aperte Q/✋ p/ jogar!',
        color: '#fde047',
        timer: 1.5,
        maxTimer: 1.5
      });
    }

    // Nato (Casa 17) entrega um saco de salgadinho: Pirulito segura até apertar a Mãozinha (Q/✋) para arremessar!
    if (npc.name === 'Nato' && (!npc.snackCooldown || npc.snackCooldown <= 0)) {
      npc.snackCooldown = 3.0;
      this.player.actionType = 'eatSnack';
      this.player.actionTimer = 0.55;
      this.player.holdingSnack = true;
      this.player.holdingBeer = false;
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 112,
        text: '🥨 Peguei! Aperte Q/✋ p/ jogar!',
        color: '#fde047',
        timer: 1.5,
        maxTimer: 1.5
      });
    }
  }

  throwSnackBag() {
    // Mira na Capivara ou Ladrão ativo mais próximo na frente (ou joga na direção que Pirulito está olhando)
    let targetEnemy = null;
    let bestDist = 420;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      if (enemy.type !== 'capybara' && enemy.type !== 'thief') continue;
      const dist = Math.abs(enemy.x - this.player.x);
      if (dist < bestDist) {
        bestDist = dist;
        targetEnemy = enemy;
      }
    }

    const dir = targetEnemy ? (targetEnemy.x >= this.player.x ? 1 : -1) : this.player.facing;
    this.player.facing = dir;
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.28;
    this.audio.playJump();

    this.playerProjectiles.push({
      type: 'snackBag',
      x: this.player.x + dir * 24,
      y: this.player.y - 46,
      vx: dir * 440,
      vy: -75,
      rotation: 0,
      life: 2.2
    });
  }

  throwBeerCan() {
    // Mira na Capivara ou Ladrão ativo mais próximo na frente (ou joga na direção que Pirulito está olhando)
    let targetEnemy = null;
    let bestDist = 420;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      if (enemy.type !== 'capybara' && enemy.type !== 'thief') continue;
      const dist = Math.abs(enemy.x - this.player.x);
      if (dist < bestDist) {
        bestDist = dist;
        targetEnemy = enemy;
      }
    }

    const dir = targetEnemy ? (targetEnemy.x >= this.player.x ? 1 : -1) : this.player.facing;
    this.player.facing = dir;
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.28;
    this.audio.playJump();

    this.playerProjectiles.push({
      type: 'beerCan',
      x: this.player.x + dir * 24,
      y: this.player.y - 46,
      vx: dir * 450,
      vy: -70,
      rotation: 0,
      life: 2.2
    });
  }

  hitTestEnemy(screenX, screenY, extraPad = 0) {
    const worldX = screenX + this.cameraX;
    const worldY = screenY;
    const pad = 28 + extraPad;

    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const e = this.enemies[i];
      if (e.state !== 'active') continue;
      const left = e.x - e.width / 2 - pad;
      const right = e.x + e.width / 2 + pad;
      const top = e.y - e.height - pad;
      const bottom = e.y + 18 + extraPad;
      if (worldX >= left && worldX <= right && worldY >= top && worldY <= bottom) {
        return e;
      }
    }
    return null;
  }

  hitTestTrash(screenX, screenY, extraPad = 0) {
    const worldX = screenX + this.cameraX;
    const worldY = screenY;
    const pad = 28 + extraPad;

    for (const house of this.houses) {
      if (house.collected) continue;
      const left = house.trashX - 28 - pad;
      const right = house.trashX + 28 + pad;
      const top = house.trashY - 78 - pad;
      const bottom = house.trashY + 24 + extraPad;
      if (worldX >= left && worldX <= right && worldY >= top && worldY <= bottom) {
        return house;
      }
    }
    return null;
  }

  collectTrash(house) {
    if (house.collected) return;
    const dist = Math.abs(this.player.x - house.trashX);
    if (dist > 75) {
      this.floatingEffects.push({
        type: 'text',
        x: house.trashX,
        y: house.trashY - 82,
        text: 'Chegue mais perto!',
        color: '#fff3a1',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    house.collected = true;
    house.cleanFlash = 1.0;
    if (this.mpRoom && this.mpRoom.inGame) {
      this.mpCallbacks.onHouseCollected?.(house.number, this.stageNumber);
    }
    this.player.facing = house.trashX >= this.player.x ? 1 : -1;
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.36;
    this.totalTrashCollected += 1;

    const points = Math.round(100 * this.stageConfig.scoreMultiplier);
    this.score += points;
    this.audio.playCollectTrash();

    this.floatingEffects.push({
      type: 'text',
      x: house.trashX,
      y: house.trashY - 84,
      text: `+${points}`,
      color: '#7dff9b',
      timer: 1.0,
      maxTimer: 1.0
    });

    this.emitHud();

    const remaining = this.houses.filter((h) => !h.collected).length;
    if (remaining === 0) {
      if (this.ironGate && !this.ironGate.isOpen) {
        if (this.mpRoom && this.mpRoom.inGame) {
          this.openIronGateForRoom(false);
        } else if (!this.player.hasGateKey) {
          this.player.hasGateKey = true;
          this.audio.playStageClear();
          this.floatingEffects.push({
            type: 'text',
            x: this.player.x,
            y: this.player.y - 126,
            text: '🔑 CHAVE CONQUISTADA! Vá abrir o portão! ➡',
            color: '#fde047',
            timer: 2.8,
            maxTimer: 2.8
          });
        }
      } else if (!this.ironGate) {
        if (this.stageConfig.bossType) {
          this.startBossBattle();
        } else {
          this.completeStage();
        }
      }
    }
  }

  triggerPedroBeforeBoss(fromRemote = false) {
    if (this.barMazola && this.barMazola.inside) {
      this.exitBarMazola();
    }
    this.stagePortal = null;
    if (this.ironGate) this.ironGate.passed = true;
    this.state = 'pedroBossIntro';
    this.enemies = [];
    this.input.reset();
    this.player.vx = 0;
    this.player.y = GROUND_Y;
    this.player.abducted = false;
    if (!fromRemote && this.mpRoom && this.mpRoom.inGame) {
      this.mpCallbacks.onWorldAction?.({ action: 'startPedroBoss' });
    }

    const screenRight = this.cameraX + this.logicalWidth;
    const spawnFromRight = this.player.x + 150 < screenRight;
    const startX = spawnFromRight ? screenRight + 45 : Math.max(20, this.cameraX - 45);
    const targetX = spawnFromRight ? this.player.x + 88 : this.player.x - 88;
    this.player.facing = spawnFromRight ? 1 : -1;

    const isTomTom = this.stageConfig.bossType === 'tomtom';
    const isMingal = this.stageConfig.bossType === 'mingal';
    this.pedroCutscene = {
      x: startX,
      y: GROUND_Y,
      targetX,
      facing: spawnFromRight ? -1 : 1,
      speed: 205,
      walkCycle: 0,
      phase: 'walking',
      talkTimer: isMingal ? 5.8 : isTomTom ? 4.8 : 7.3,
      voiceKey: isMingal ? 'pedro-chefaomingau' : isTomTom ? 'pedro-ctomtom' : 'pedro-cfabio',
      speechLines: isMingal
        ? [
          'Agora o próximo chefão é muito forte!',
          'Toma cuidado, porque ele sabe',
          'lutar capoeira!!'
        ]
        : isTomTom
          ? [
            'Oi, eu sou o Pedro, o zelador!',
            'Corre para a piscina — o Chefão TomTom',
            'está jogando cloro pra todo lado!'
          ]
          : [
            'Oi, eu sou o Pedro, o zelador!',
            'O Chefão Fábio trancou o Salão de Festas!',
            'Vai lá derrotar ele e pegar a chave!'
          ]
    };
  }

  startBossBattle() {
    this.enemies = [];
    this.bossProjectiles = [];
    this.rodolfo = null;
    this.cameraX = 0;
    let bossSpawnX = 120;
    if (this.mpRoom && this.mpRoom.inGame && Array.isArray(this.mpRoom.members)) {
      const me = this.mpRoom.members.find((m) => m.id === this.mpClientId);
      const mySlot =
        me && Number.isInteger(me.slotIndex)
          ? me.slotIndex
          : Math.max(0, this.mpRoom.members.findIndex((m) => m.id === this.mpClientId));
      bossSpawnX = 95 + Math.max(0, mySlot) * 65;
    }
    this.player.x = bossSpawnX;
    this.player.y = GROUND_Y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 1;
    this.player.onGround = true;
    this.player.abducted = false;

    const isTomTom = this.stageConfig.bossType === 'tomtom';
    const isBarba = this.stageConfig.bossType === 'barba';
    const isPinkBear = this.stageConfig.bossType === 'pinkScarfBear';
    const isSpiderRat = this.stageConfig.bossType === 'spiderRat';
    const isMingal = this.stageConfig.bossType === 'mingal';
    const startX = Math.max(520, this.logicalWidth - 130);
    this.milenaRescue = null;
    this.sewerCritters = [];

    if (isMingal) {
      this.boss = {
        id: 'mingal',
        name: 'Mingau',
        x: startX,
        y: GROUND_Y,
        vx: 0,
        vy: 0,
        width: 82,
        height: 118,
        facing: -1,
        hp: 5,
        maxHp: 5,
        hurtTimer: 0,
        introTimer: 4.8,
        defeatTimer: 0,
        deathAnimTimer: 0,
        defeated: false,
        actionState: 'idle', // 'idle' | 'walk' | 'jump' | 'punch' | 'combo' | 'capoeiraWindup' | 'capoeira' | 'hurt' | 'defeat' | 'victory'
        actionTimer: 0,
        animTimer: 0,
        animPhase: 0,
        jumpCooldown: 2.8,
        attackCooldown: 1.4,
        capoeiraCooldown: 4.2,
        throwCooldown: 99,
        speechText: 'Olá, Pirulito! Você por aqui? Eu não vou te dar a chave secreta para o ouro do rio! Hahaha!',
        speechTimer: 5.5,
        keyDropped: false,
        keyCollected: false,
        keyX: startX,
        keyY: GROUND_Y - 26,
        victoryPlayed: false
      };
      this.audio.startMusic(this.stageConfig.season, true, true, false, this.stageNumber, 'mingal');
      this.audio.playNpcVoice('mingal-inicio', (d) => {
        if (this.boss && this.boss.id === 'mingal') {
          this.boss.introTimer = Math.max(2.6, d + 0.25);
          this.boss.speechTimer = Math.max(2.6, d + 0.3);
        }
      });
      this.emitHud();
      return;
    }

    if (isSpiderRat) {
      this.boss = {
        id: 'spiderRat',
        name: 'Chefão Rato-Aranha',
        x: startX,
        y: GROUND_Y,
        vx: -155,
        vy: 0,
        width: 84,
        height: 78,
        facing: -1,
        hp: 5,
        maxHp: 5,
        hurtTimer: 0,
        introTimer: 2.8,
        defeatTimer: 0,
        deathAnimTimer: 0,
        defeated: false,
        jumpCooldown: 2.1,
        throwCooldown: 1.6,
        animPhase: 0,
        speechText: 'HIHIHI! A Milena é minha prisioneira no esgoto!! 🕷️🐀'
      };
      this.milenaRescue = {
        x: 92,
        y: GROUND_Y,
        state: 'tied', // tied | breakingRopes | runningToKiss | kissing
        cheerToggleTimer: 2.2,
        cheerIndex: 0,
        ropeBreakTimer: 0,
        kissTimer: 0,
        walkCycle: 0,
        ropePieces: [],
        speechText: 'Pirulito, me salva!! 😰'
      };
      // Poucos ratinhos passando às vezes + sapos simpáticos no esgoto
      this.sewerCritters = [
        { kind: 'frog', x: 260, y: GROUND_Y + 6, vx: 0, vy: 0, jumpTimer: 1.4, facing: 1 },
        { kind: 'frog', x: 740, y: GROUND_Y + 6, vx: 0, vy: 0, jumpTimer: 2.8, facing: -1 },
        { kind: 'rat', x: -80, y: GROUND_Y - 2, vx: 115, cooldown: 3.5, active: false }
      ];
    } else if (isPinkBear) {
      this.boss = {
        id: 'pinkScarfBear',
        name: 'Urso do Cachecol Rosa',
        x: startX,
        y: GROUND_Y,
        vx: -150 - Math.min(this.stageConfig.cycleIndex, 6) * 18,
        vy: 0,
        width: 78,
        height: 112,
        facing: -1,
        hp: 5,
        maxHp: 5,
        hurtTimer: 0,
        introTimer: 2.8,
        defeatTimer: 0,
        defeated: false,
        jumpCooldown: 2.0,
        animPhase: 0,
        speechText: 'GRRRR! Ninguém passa na minha caverna com esses diamantes!! 🐻🧣'
      };
    } else if (isBarba) {
      this.boss = {
        id: 'barba',
        name: 'Barba',
        x: startX,
        y: GROUND_Y,
        vx: -155 - Math.min(this.stageConfig.cycleIndex, 6) * 18,
        vy: 0,
        width: 58,
        height: 94,
        facing: -1,
        hp: 5,
        maxHp: 5,
        hurtTimer: 0,
        introTimer: 2.8,
        defeatTimer: 0,
        defeated: false,
        jumpCooldown: 2.1,
        animPhase: 0,
        speechText: 'HAHAHA! Esse ouro do rio é da obra do BARBA!! 🧢'
      };
    } else if (isTomTom) {
      this.boss = {
        id: 'tomtom',
        name: 'TomTom',
        x: startX,
        y: GROUND_Y,
        vx: -115 - Math.min(this.stageConfig.cycleIndex, 6) * 15,
        vy: 0,
        width: 58,
        height: 92,
        facing: -1,
        hp: 5,
        maxHp: 5,
        hurtTimer: 0,
        introTimer: 2.8,
        defeatTimer: 0,
        defeated: false,
        jumpCooldown: 2.6,
        throwCooldown: 1.5,
        animPhase: 0,
        speechText: 'HAHAHA! Toma caneca de cloro de piscina!! 🪣'
      };

      this.rodolfo = {
        name: 'Rodolfilho',
        x: 92,
        y: GROUND_Y - 56,
        state: 'cheering', // cheering | runningToHug | hugging
        hugTimer: 0,
        cheerToggleTimer: 2.2,
        cheerIndex: 0,
        walkCycle: 0,
        speechText: 'Pega ele, Pirulito!!'
      };
    } else {
      this.boss = {
        id: 'fabio',
        name: 'Fábio',
        x: startX,
        y: GROUND_Y,
        vx: -145 - Math.min(this.stageConfig.cycleIndex, 6) * 20,
        vy: 0,
        width: 56,
        height: 92,
        facing: -1,
        hp: 5,
        maxHp: 5,
        hurtTimer: 0,
        introTimer: 3.0,
        defeatTimer: 0,
        defeated: false,
        jumpCooldown: 2.2,
        animPhase: 0,
        speechText: 'HAHAHA, eu não vou entregar o salão de festa kkkkk, venha me pegar!'
      };
    }

    this.audio.startMusic(
      this.stageConfig.season,
      true,
      true,
      false,
      this.stageNumber,
      this.boss ? this.boss.id : this.stageConfig.bossType
    );

    if (this.boss) {
      const introVoiceMap = {
        fabio: 'chefao-fabio-inicio',
        tomtom: 'chefao-tomtom-inicio',
        spiderRat: 'rato-aranha-inicio'
      };
      const introVoice = introVoiceMap[this.boss.id];
      if (introVoice) {
        this.boss.speechTimer = 2.6;
        this.audio.playNpcVoice(introVoice, (d) => {
          if (this.boss) {
            this.boss.introTimer = Math.max(this.boss.introTimer, d);
            this.boss.speechTimer = Math.max(0.5, d);
          }
          if (this.boss && this.boss.id === 'spiderRat' && this.milenaRescue) {
            this.pendingMilenaRatoVoiceTimer = Math.max(0.4, d + 0.25);
          }
        });
      } else {
        this.boss.speechTimer = this.boss.introTimer || 2.0;
      }
    }
    this.emitHud();
  }

  hitTestBoss(screenX, screenY, extraPad = 0) {
    if (!this.boss || this.boss.defeated) return false;
    const pad = 28 + extraPad;
    const b = this.boss;
    return (
      screenX >= b.x - b.width / 2 - pad &&
      screenX <= b.x + b.width / 2 + pad &&
      screenY >= b.y - b.height - pad &&
      screenY <= b.y + 18 + extraPad
    );
  }

  hitBoss(attackType = 'baton') {
    if (!this.boss || this.boss.defeated) return;
    if (this.boss.introTimer > 0) return;
    if (this.boss.hurtTimer > 0) return;

    const maxRange = attackType === 'ak47' ? Infinity : attackType === 'fart' ? 190 : 110;
    const dist = Math.abs(this.player.x - this.boss.x);
    if (dist > maxRange) {
      this.floatingEffects.push({
        type: 'text',
        x: this.boss.x,
        y: this.boss.y - this.boss.height - 20,
        text: 'Chegue mais perto!',
        color: '#fff3a1',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    if (attackType !== 'fart' && attackType !== 'ak47') {
      this.player.facing = this.boss.x >= this.player.x ? 1 : -1;
      this.player.actionType = attackType;
      this.player.actionTimer = attackType === 'kick' ? 0.4 : 0.42;
    }

    this.boss.hp = Math.max(0, this.boss.hp - 1);
    this.boss.hurtTimer = 0.55;
    this.boss.vx = (this.boss.x >= this.player.x ? 1 : -1) * (175 + (5 - this.boss.hp) * 16);
    this.audio.playBossHit();
    if (this.mpRoom && this.mpRoom.inGame) {
      this.mpCallbacks.onBossDamage?.(1, this.boss.hp, this.boss.maxHp);
    }

    const hitPoints = Math.round(150 * this.stageConfig.scoreMultiplier);
    this.score += hitPoints;
    if (this.boss.id === 'mingal') {
      this.audio.playPositionalSfx('sfx/soco_na_cara', this.boss.x, this.player.x, {
        maxVolume: 0.72,
        minVolume: 0.25,
        maxDist: 900
      });
    }
    if (this.boss.id === 'mingal' && this.boss.hp > 0) {
      this.boss.actionState = 'hurt';
      this.boss.actionTimer = 0.55;
      this.boss.animTimer = 0;
      this.boss.vx = (this.boss.x >= this.player.x ? 1 : -1) * 140;
    }

    if (this.boss.hp <= 0) {
      this.handleBossDefeated(this.playerName);
    } else {
      this.boss.speechText =
        attackType === 'fart'
          ? 'QUE PODRE!! 🤢💨'
          : this.boss.hp === 1
            ? 'Ai!! Só mais um não!!'
            : this.boss.id === 'tomtom'
              ? 'Toma cloro!! 🪣'
              : 'Ai! Essa doeu! kkkkk';
      this.floatingEffects.push({
        type: 'text',
        x: this.boss.x,
        y: this.boss.y - 110,
        text: `GOLPE ${5 - this.boss.hp}/5! +${hitPoints}`,
        color: '#7dff9b',
        timer: 1.0,
        maxTimer: 1.0
      });
    }

    this.emitHud();
  }

  handleBossDefeated(byName = '') {
    if (!this.boss || this.boss.defeated) return;
    this.boss.hp = 0;
    this.boss.defeated = true;
    this.boss.vx = 0;
    this.bossProjectiles = [];
    const isTomTom = this.boss.id === 'tomtom';
    const isBarba = this.boss.id === 'barba';
    const isPinkBear = this.boss.id === 'pinkScarfBear';
    const isSpiderRat = this.boss.id === 'spiderRat';
    const isMingal = this.boss.id === 'mingal';
    this.boss.defeatTimer = isMingal ? 3.8 : isSpiderRat ? 2.6 : isTomTom ? 4.2 : 2.2;
    this.boss.deathAnimTimer = 0;
    if (isMingal) {
      this.boss.actionState = 'defeat';
      this.boss.animTimer = 0;
      this.boss.keyDropped = true;
      this.boss.keyCollected = false;
      this.boss.keyHandoverState = 'waiting';
      this.boss.keyHandoverProgress = 0;
      this.boss.keyStartX = this.boss.x;
      this.boss.keyStartY = GROUND_Y - 46;
      this.boss.keyX = this.boss.x;
      this.boss.keyY = GROUND_Y - 46;
      this.boss.keyCelebrationTimer = 0;
    }
    this.boss.speechText = isMingal
      ? 'Você me derrotou... Pode levar a chave. 🔑'
      : isSpiderRat
        ? 'Tchau Pirulito seu safado!!'
        : isPinkBear
          ? 'Uuuuh! Me rendo, os diamantes são seus!! 💎🐻'
          : isBarba
            ? 'Aaaah! Pode ficar com o ouro do rio!! 🪙'
            : isTomTom
              ? 'Aaaah! Derrubei meu balde de cloro!! 🪣'
              : 'Aaaah! Toma a chave do salão de festas!! 🔑';

    const defeatVoiceMap = {
      fabio: 'chefao-fabio-derrota',
      barba: 'chefao-barba-derrota',
      spiderRat: 'rato-aranha-morte',
      mingal: 'mingal-derrota',
      pinkScarfBear: 'chefao-urso-derrota'
    };
    const defeatVoice = defeatVoiceMap[this.boss.id];
    if (defeatVoice) {
      this.boss.speechTimer = 2.6;
      this.audio.playNpcVoice(defeatVoice, (d) => {
        if (this.boss) {
          this.boss.defeatTimer = Math.max(this.boss.defeatTimer, d + 0.35);
          this.boss.speechTimer = Math.max(0.5, d);
        }
      });
    } else {
      this.boss.speechTimer = 2.2;
    }

    if (isSpiderRat && this.milenaRescue) {
      this.milenaRescue.state = 'breakingRopes';
      this.milenaRescue.ropeBreakTimer = 1.8;
      this.milenaRescue.speechText = 'Estou me soltando!! 💪';
    }

    if (isTomTom && this.rodolfo) {
      this.rodolfo.state = 'runningToHug';
      this.rodolfo.speechText = 'Aeee Pirulito!!';
    }

    const bossBonus = Math.round(
      (isSpiderRat ? 2500 : isPinkBear ? 1800 : isBarba ? 1500 : isTomTom ? 1200 : 1000) * this.stageConfig.scoreMultiplier
    );
    this.score += bossBonus;
    this.audio.playBossDefeat();

    if (this.boss.id === 'fabio') {
      this.addWeaponToBackpack('ak47', 50);
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 135,
        text: '🎒 AK-47 (+50 balas) foi para a MOCHILA!',
        color: '#7dd3fc',
        timer: 2.8,
        maxTimer: 2.8
      });
      if (this.isPlayerBirthdayToday || this.forceAllBirthdays) {
        this.addWeaponToBackpack('laserGun', 20);
        this.audio.playLaserShot();
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 168,
          text: '🎂⚡ ANIVERSARIANTE! ARMA LASER (+20 tiros) na MOCHILA!',
          color: '#22d3ee',
          timer: 3.4,
          maxTimer: 3.4
        });
        this.unlockShowcase = {
          badge: '🎂 PRESENTE DE ANIVERSÁRIO!',
          title: 'ARMA LASER (20 TIROS)!',
          subtitle: '⚡ 20 Tiros de Raio Laser • Guardada em Armas na Mochila (S)!',
          footer: '🎉 Chefão Fábio derrotado no dia do seu aniversário!',
          spriteKey: null,
          icon: '⚡',
          timer: 4.2,
          maxTimer: 4.2
        };
      }
    } else if (this.boss.id === 'tomtom') {
      this.addWeaponToBackpack('grenade', 5);
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 135,
        text: '🎒 +5 GRANADAS foram para a MOCHILA!',
        color: '#86efac',
        timer: 2.8,
        maxTimer: 2.8
      });
    }
    const label = byName && this.mpRoom && this.mpRoom.inGame
      ? `🏆 ${byName} DERROTOU O CHEFÃO! +${bossBonus}`
      : `CHEFÃO DERROTADO! +${bossBonus}`;
    this.floatingEffects.push({
      type: 'text',
      x: this.boss.x,
      y: this.boss.y - 125,
      text: label,
      color: '#ffe066',
      timer: 2.2,
      maxTimer: 2.2
    });
    this.emitHud();
  }

  convertEnemy(enemy) {
    if (enemy.state !== 'active') return;

    if (enemy.type === 'rat' || enemy.type === 'bear' || enemy.type === 'veioSaco') {
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist > 125) {
        this.floatingEffects.push({
          type: 'text',
          x: enemy.x,
          y: enemy.y - enemy.height - 20,
          text: 'Chegue mais perto!',
          color: '#fff3a1',
          timer: 0.9,
          maxTimer: 0.9
        });
        return;
      }
      this.defeatForestEnemy(enemy);
      return;
    }

    if (enemy.type === 'alligator' || enemy.type === 'snake') {
      const dist = Math.hypot(this.player.x - enemy.x, this.player.y - enemy.y);
      if (dist > 135) {
        this.floatingEffects.push({
          type: 'text',
          x: enemy.x,
          y: enemy.y - 36,
          text: 'Chegue mais perto!',
          color: '#fff3a1',
          timer: 0.9,
          maxTimer: 0.9
        });
        return;
      }
      this.defeatRiverCreature(enemy);
      return;
    }

    if (enemy.type === 'ball') {
      this.floatingEffects.push({
        type: 'text',
        x: enemy.x,
        y: enemy.y - 54,
        text: 'Pule a bola! ⬆',
        color: '#fff3a1',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    if (enemy.type === 'cow') {
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist > 115) {
        this.floatingEffects.push({
          type: 'text',
          x: enemy.x,
          y: enemy.y - enemy.height - 20,
          text: 'Chegue mais perto ou pule!',
          color: '#fff3a1',
          timer: 0.9,
          maxTimer: 0.9
        });
        return;
      }
      this.shooCow(enemy);
      return;
    }

    if (enemy.type === 'kidBike') {
      const dist = Math.abs(this.player.x - enemy.x);
      if (dist > 115) {
        this.floatingEffects.push({
          type: 'text',
          x: enemy.x,
          y: enemy.y - enemy.height - 20,
          text: 'Chegue mais perto!',
          color: '#fff3a1',
          timer: 0.9,
          maxTimer: 0.9
        });
        return;
      }
      this.stopKidBike(enemy);
      return;
    }

    const dist = Math.abs(this.player.x - enemy.x);
    if (dist > 105) {
      this.floatingEffects.push({
        type: 'text',
        x: enemy.x,
        y: enemy.y - enemy.height - 20,
        text: 'Chegue mais perto!',
        color: '#fff3a1',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    this.player.facing = enemy.x >= this.player.x ? 1 : -1;

    if (enemy.type === 'capybara') {
      this.player.actionType = 'kick';
      this.player.actionTimer = 0.4;
    } else {
      this.player.actionType = 'baton';
      this.player.actionTimer = 0.44;
    }

    this.finishEnemyConversion(enemy);
  }

  finishEnemyConversion(enemy, fromRemote = false) {
    if (!enemy) return;
    if (!fromRemote && this.isMpGuest() && enemy.id != null) {
      this.mpCallbacks.onWorldAction?.({ action: 'enemyConvert', enemyId: enemy.id });
    }
    if (enemy.type === 'capybara') {
      enemy.state = 'angel';
      enemy.vx = 0;
      enemy.vy = -145;
      enemy.effectTimer = 0;
      const mult = enemy.isGolden ? 10 : 1;
      this.capybaraCoins += mult;
      const points = this.addScore(150 * mult, !enemy.isGolden);
      this.audio.playCapybaraAngel();
      if (enemy.isGolden) {
        this.audio.playStageClear();
        this.audio.playPositionalSfx('sfx-pegapedra', enemy.x, this.player.x, { maxVolume: 0.60, minVolume: 0.12, maxDist: 900 });
      }

      this.floatingEffects.push({
        type: enemy.isGolden ? 'text' : 'coin',
        coinType: 'capybara',
        x: enemy.x,
        y: enemy.y - (enemy.isGolden ? 72 : 54),
        text: enemy.isGolden ? `✨ CAPIVARA DE OURO! +10 🪙 +${points}` : points > 0 ? `+${points}` : '😇',
        color: '#fde047',
        timer: enemy.isGolden ? 2.1 : 1.25,
        maxTimer: enemy.isGolden ? 2.1 : 1.25
      });
    } else {
      enemy.state = 'devil';
      enemy.vx = 0;
      enemy.vy = 135;
      enemy.effectTimer = 0;
      enemy.holeX = enemy.x;
      this.thiefCoins += 1;
      const points = this.addScore(200, true);
      this.audio.playThiefDevil();
      this.audio.playPositionalSfx('sfx-mataladrao', enemy.x, this.player.x, { maxVolume: 0.58, minVolume: 0.12, maxDist: 900 });

      // Se o ladrão estava com a carteira roubada do Pirulito na mão, recupera com animação + 5 Moedas Capivara!
      if (enemy.hasStolenWallet) {
        enemy.hasStolenWallet = false;
        this.capybaraCoins += 5;
        this.audio.playCollectTrash();
        if (!this.player.actionTimer || this.player.actionTimer <= 0.05) {
          this.player.actionType = 'hand';
          this.player.actionTimer = 0.36;
        }
        this.floatingEffects.push({
          type: 'walletReturn',
          x: enemy.x,
          y: enemy.y - 78,
          startX: enemy.x,
          startY: enemy.y - 78,
          targetX: this.player.x,
          targetY: this.player.y - 44,
          timer: 0.78,
          maxTimer: 0.78
        });
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 118,
          text: '👛 Carteira recuperada! +5 🪙',
          color: '#fde047',
          timer: 1.7,
          maxTimer: 1.7
        });
      }

      this.floatingEffects.push({
        type: 'coin',
        coinType: 'thief',
        x: enemy.x,
        y: enemy.y - 68,
        text: points > 0 ? `+${points}` : '😈',
        timer: 1.25,
        maxTimer: 1.25
      });
    }

    this.emitHud();
  }

  setDifficulty(difficultyId) {
    this.difficulty = getDifficultyConfig(difficultyId);
    this.difficultyId = this.difficulty.id;
    this.stageConfig = getStageConfig(this.stageNumber || 1, this.difficultyId);
    if (this.difficulty.immortal) {
      this.score = 0;
    }
    this.emitHud();
  }

  handlePlayerHit() {
    // Enquanto a janela de conquista, a cutscene do Harry Potter, o Quiz do Hiago ou a colocação das coleiras estiver ativa, nenhum inimigo pode tirar vida!
    if (
      (this.unlockShowcase && this.unlockShowcase.timer > 0) ||
      this.harryCutscene ||
      this.hiagoQuizOpen ||
      (this.dogWalkState && this.dogWalkState.phase === 'leashing') ||
      (this.findLuaState && (this.findLuaState.phase === 'comingToLeash' || this.findLuaState.phase === 'leashing'))
    ) {
      return;
    }

    // Modo História: personagem NÃO morre e NÃO perde vidas!
    if (this.difficulty && this.difficulty.immortal) {
      this.player.invulnTimer = 2.0;
      this.hitFlashTimer = 0.25;
      this.mpHitSeq = (this.mpHitSeq || 0) + 1;
      this.mpSyncAccum = 1;
      this.audio.playHit();
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 115,
        text: '📖 Modo História — Imortal!',
        color: '#7dd3fc',
        timer: 1.2,
        maxTimer: 1.2
      });
      return;
    }

    if (this.isSpectating) return;
    this.lives -= 1;
    this.hitFlashTimer = 0.55;
    this.mpHitSeq = (this.mpHitSeq || 0) + 1;
    this.mpSyncAccum = 1;
    this.audio.playHit();
    this.emitHud();

    if (this.lives <= 0) {
      if (this.mpRoom && this.mpRoom.inGame) {
        this.isSpectating = true;
        this.player.abducted = true;
        this.player.vx = 0;
        this.player.vy = 0;
        this.spawnPartnerAngel({
          x: this.player.x,
          y: this.player.y,
          initials: this.mpLocalInitials || 'JG',
          color: this.mpLocalColor || '#38bdf8'
        });
        this.cycleSpectateTarget();
        this.mpCallbacks.onPlayerDied?.(this.player.x, this.player.y);
        return;
      }
      if (this.boss && this.boss.id === 'mingal' && !this.boss.victoryPlayed) {
        this.boss.victoryPlayed = true;
        this.boss.actionState = 'victory';
        this.boss.animTimer = 0;
        this.boss.speechText = 'Eu te venci, Pirulito! Você não é de nada! Hahaha!';
        this.boss.speechTimer = 4.5;
        this.audio.playNpcVoice('mingal-venceu');
      }
      this.state = 'gameover';
      this.input.reset();
      this.audio.stopMusic();
      this.audio.playGameOver();
      this.ui.onGameOver({
        playerName: this.playerName,
        score: this.score,
        capybaraCoins: this.capybaraCoins,
        thiefCoins: this.thiefCoins,
        trashCollected: this.totalTrashCollected,
        phaseReached: this.stageNumber
      });
      return;
    }

    // Perde 1 vida, permanece onde parou e fica protegido com auréola de anjo por 5 segundos
    this.player.invulnTimer = 5.0;
    this.floatingEffects.push({
      type: 'text',
      x: this.player.x,
      y: this.player.y - 115,
      text: '-1 Vida! Protegido 5s 😇',
      color: '#ffe066',
      timer: 1.5,
      maxTimer: 1.5
    });
  }

  completeStage() {
    const bonus = Math.round(300 * this.stageConfig.scoreMultiplier);
    this.score += bonus;
    this.lives += 1;
    this.state = 'stageClear';
    this.enemies = [];
    this.input.reset();
    this.audio.playStageClear();
    this.emitHud();

    // Zelador Pedro aparece anunciando a próxima fase no final do Jardim Europa e da Lareira (Fase 9 -> 10)
    if (this.stageConfig.isPhaseOne || this.stageConfig.isFireplaceStage) {
      const screenRight = this.cameraX + this.logicalWidth;
      const spawnFromRight = this.player.x + 180 < screenRight;
      const startX = spawnFromRight ? screenRight + 45 : Math.max(20, this.cameraX - 45);
      const targetX = spawnFromRight ? this.player.x + 92 : this.player.x - 92;

      this.player.facing = spawnFromRight ? 1 : -1;
      this.player.vx = 0;

      let voiceKey = 'pedro-fase1';
      let speechLines = [
        'Oi, eu sou o Pedro, o zelador!',
        'A próxima fase será em uma rua super perigosa',
        '— tem que tomar muito cuidado da carteira!'
      ];
      let talkTimer = 8.5;

      if (this.stageConfig.isFireplaceStage) {
        voiceKey = 'pedro-lua';
        speechLines = [
          'Próxima fase: O Hiago precisa procurar',
          'sua linda cachorrinha e companheira.',
          'Pirulito, ajude ele!'
        ];
        talkTimer = 7.5;
      } else if (this.stageConfig.isFindLuaStage) {
        voiceKey = null;
        speechLines = [
          'Boa, Pirulito! A Lua voltou pro Hiago!',
          'Mas olha essa tempestade chegando...',
          'Tem gente procurando o gato sumido!'
        ];
        talkTimer = 6.0;
      }

      this.pedroCutscene = {
        x: startX,
        y: GROUND_Y,
        targetX,
        facing: spawnFromRight ? -1 : 1,
        speed: 195,
        walkCycle: 0,
        phase: 'walking', // walking | talking
        talkTimer,
        voiceKey,
        speechLines
      };
      this.stageClearTimer = 0;
    } else {
      this.pedroCutscene = null;
      this.harryCutscene = null;
      this.dogWalkState = null;
      this.michaelGuinaEvent = null;
      this.fallingAirTargets = [];
      this.skyAirplaneDestroyed = false;
      this.stageClearTimer = 4.5;
    }

    this.floatingEffects.push({
      type: 'text',
      x: this.player.x,
      y: this.player.y - 115,
      text: `+${bonus} pts • ❤️ +1 Vida!`,
      color: '#7dff9b',
      timer: 2.0,
      maxTimer: 2.0
    });

    // Sincroniza a pontuação no Ranking ao concluir qualquer fase
    if (this.ui.onSyncRanking && this.playerName) {
      this.ui.onSyncRanking(this.getRankingPayload());
    }

    // Fim da campanha (sem loop): após vencer o Chefão Urso na última fase, abre história final + vídeo!
    if (this.stageNumber >= TOTAL_CAMPAIGN_STAGES || this.stageConfig.isFinalStage) {
      this.state = 'campaignEnd';
      this.audio.stopMusic();
      if (this.ui.onGameComplete) {
        this.ui.onGameComplete(this.getRankingPayload());
      }
      return;
    }

    const nextConfig = getStageConfig(this.stageNumber + 1);
    const unlockedAk47 = this.stageConfig.bossType === 'fabio';
    const unlockedGrenades = this.stageConfig.bossType === 'tomtom';
    if (this.mpRoom && this.mpRoom.inGame) {
      // No modo multiplayer, a próxima fase só inicia quando TODOS os participantes vivos entrarem no portal!
      this.stageClearTimer = 0;
      this.mpCallbacks.onStageClear?.(this.stageNumber);
      return;
    }
    this.ui.onStageClear({
      completedTitle: this.stageConfig.title,
      bonus,
      lives: this.lives,
      unlockedAk47,
      ak47Ammo: this.ak47Ammo,
      unlockedGrenades,
      grenadesCount: this.grenadesCount,
      nextTitle: nextConfig.title,
      nextSeasonLabel: nextConfig.seasonLabel
    });
  }

  getRankingPayload() {
    const isStory = Boolean(this.difficulty && this.difficulty.immortal);
    return {
      playerName: this.playerName,
      score: isStory ? 0 : this.score,
      capybaraCoins: this.capybaraCoins,
      thiefCoins: this.thiefCoins,
      trashCollected: this.totalTrashCollected,
      phaseReached: this.stageNumber,
      difficulty: this.difficultyId,
      isStoryMode: isStory
    };
  }

  advanceToNextStage() {
    if (this.state !== 'stageClear') return;
    this.pedroCutscene = null;
    this.harryCutscene = null;
    this.dogWalkState = null;
    this.michaelGuinaEvent = null;
    this.fallingAirTargets = [];
    this.skyAirplaneDestroyed = false;
    this.ui.onHideStageClear();
    const nextStage = this.stageNumber + 1;
    const storyKey = this.getStoryKeyForStage(nextStage);
    if (this.ui.onShowStory) {
      this.ui.onShowStory(storyKey);
      this.loadStage(nextStage, false);
      this.state = 'storyIntro';
    } else {
      this.loadStage(nextStage, true);
      this.state = 'playing';
    }
  }

  startAfterStory() {
    if (this.state !== 'storyIntro') return;
    this.state = 'playing';
    const isAdventure = this.stageConfig.isRiverStage || this.stageConfig.isBikeStage;
    this.audio.startMusic(this.stageConfig.season, this.stageConfig.hasThieves, false, isAdventure, this.stageNumber, null);
    this.emitHud();
  }

  jumpToStage(stageNumber, startBossImmediately = false, playerName = 'Dev') {
    if (!this.playerName) {
      this.playerName = playerName || 'Dev';
    }
    this.lives = Math.max(20, this.lives);
    this.input.reset();
    this.audio.unlock();
    const cfg = getStageConfig(stageNumber);

    if (startBossImmediately && cfg.bossType) {
      this.loadStage(stageNumber, true);
      this.state = 'playing';
      this.startBossBattle();
      return;
    }

    if (this.ui.onShowStory) {
      this.loadStage(stageNumber, false);
      this.state = 'storyIntro';
      this.ui.onShowStory(this.getStoryKeyForStage(stageNumber));
    } else {
      this.loadStage(stageNumber, true);
      this.state = 'playing';
    }
    this.emitHud();
  }

  getTimeOfDay() {
    if (this.stageConfig.forceNight || this.stageConfig.season === 'halloween') return 'night';
    if (this.stageConfig.forceDay) return 'day';
    const cycle = this.dayTime % 1;
    if (cycle < 0.52) return 'day';
    if (cycle < 0.68) return 'sunset';
    return 'night';
  }

  getTimeOfDayLabel() {
    const tod = this.getTimeOfDay();
    if (tod === 'day') return 'Dia';
    if (tod === 'sunset') return 'Entardecer';
    return 'Noite';
  }

  getCampaignProgressPct() {
    const totalStages = TOTAL_CAMPAIGN_STAGES;
    const completedStages = Math.max(0, this.stageNumber - 1);
    let stageFrac = 0;

    if (this.boss) {
      const bossHits = Math.max(0, (this.boss.maxHp || 5) - Math.max(0, this.boss.hp || 0));
      stageFrac = 0.72 + (bossHits / (this.boss.maxHp || 5)) * 0.28;
    } else if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      stageFrac = Math.max(0, Math.min(1, (100 - this.pumpRoomState.waterLevel) / 100));
    } else if (this.stageConfig.isFindCatStage && this.findCatState) {
      const fc = this.findCatState;
      stageFrac = fc.phase === 'reunited' ? 1 : fc.catPicked ? 0.85 : fc.marioSpoke ? 0.55 : 0.15;
    } else if (this.stageConfig.isFindLuaStage && this.findLuaState) {
      const fl = this.findLuaState;
      const clueFrac = Math.min(1, ((fl.cluesFound && fl.cluesFound.length) || 0) / 4);
      stageFrac =
        fl.phase === 'done'
          ? 1
          : fl.phase === 'returningHome'
            ? 0.88
            : fl.phase === 'leashing' || fl.phase === 'comingToLeash'
              ? 0.75
              : 0.1 + clueFrac * 0.5;
    } else if (this.stageConfig.isFireplaceStage && this.fireplaceState) {
      const totalT = this.stageConfig.fireplaceTimeLimit || 120;
      stageFrac = Math.max(0, Math.min(1, (totalT - this.fireplaceState.timeLeft) / totalT));
    } else if (this.stageConfig.isSpiderRatStage) {
      stageFrac = (this.houseMessCollected / Math.max(1, this.stageConfig.messTarget || 22)) * 0.72;
    } else if (this.stageConfig.isBikeStage) {
      stageFrac = (this.forestDiamondsCollected / Math.max(1, this.stageConfig.diamondTarget || 30)) * 0.72;
    } else if (this.stageConfig.isRiverStage) {
      stageFrac = (this.riverGoldCollected / Math.max(1, this.stageConfig.riverGoldTarget || 30)) * 0.72;
    } else if (this.stageConfig.isLockerStage) {
      const col = this.lockerState ? this.lockerState.collected : 0;
      stageFrac = col / Math.max(1, this.stageConfig.lockerTarget || 12);
    } else if (this.stageConfig.isDeliveryStage) {
      stageFrac = Math.min(1, Math.max(0, this.player.x / Math.max(1, this.stageConfig.worldWidth - 260)));
    } else {
      const col = this.houses.filter((h) => h.collected).length;
      const hasBoss = Boolean(this.stageConfig.bossType);
      stageFrac = (col / Math.max(1, this.houses.length)) * (hasBoss ? 0.72 : 1.0);
    }

    const raw = ((completedStages + Math.max(0, Math.min(1, stageFrac))) / totalStages) * 100;
    return Math.max(0, Math.min(100, Math.round(raw)));
  }

  emitHud() {
    if (this.difficulty && this.difficulty.immortal) {
      this.score = 0;
    }
    const collectedInStage = this.houses.filter((h) => h.collected).length;
    this.ui.onHudUpdate({
      playerName: this.playerName,
      hasBoss: Boolean(this.boss),
      difficulty: this.difficultyId,
      difficultyLabel: this.difficulty ? this.difficulty.shortLabel : 'Médio',
      isStoryMode: Boolean(this.difficulty && this.difficulty.immortal),
      lives: this.lives,
      score: this.difficulty && this.difficulty.immortal ? 0 : this.score,
      capybaraCoins: this.capybaraCoins,
      thiefCoins: this.thiefCoins,
      stageTitle: this.boss
        ? this.boss.id === 'mingal'
          ? '🥋 CHEFÃO MINGAU — Escritório'
          : this.boss.id === 'spiderRat'
          ? 'CHEFÃO RATO-ARANHA — Esgoto da Rua'
          : this.boss.id === 'pinkScarfBear'
            ? 'CHEFÃO URSO DO CACHECOL ROSA — Caverna'
            : this.boss.id === 'barba'
              ? 'CHEFÃO BARBA — Margem do Rio'
              : this.boss.id === 'tomtom'
                ? 'CHEFÃO TOMTOM — Área da Piscina'
                : 'CHEFÃO FÁBIO — Salão de Festas'
        : this.stageConfig.title,
      seasonLabel: this.boss && this.boss.id === 'mingal' ? '' : this.stageConfig.seasonLabel,
      timeLabel: this.getTimeOfDayLabel(),
      collectedInStage,
      totalInStage: this.houses.length,
      isDeliveryStage: this.stageConfig.isDeliveryStage,
      deliveryTimeLeft: Math.ceil(this.deliveryTimer),
      isLockerStage: this.stageConfig.isLockerStage,
      lockerCollected: this.lockerState ? this.lockerState.collected : 0,
      lockerTarget: this.stageConfig.lockerTarget || 12,
      lockerTimeLeft: this.lockerState ? Math.ceil(this.lockerState.timeLeft) : 0,
      isRiverStage: this.stageConfig.isRiverStage && !this.boss,
      riverGoldCollected: this.riverGoldCollected,
      riverGoldTarget: this.stageConfig.riverGoldTarget || 30,
      isBikeStage: this.stageConfig.isBikeStage && !this.boss,
      forestDiamondsCollected: this.forestDiamondsCollected,
      diamondTarget: this.stageConfig.diamondTarget || 30,
      isSpiderRatStage: this.stageConfig.isSpiderRatStage && !this.boss,
      houseMessCollected: this.houseMessCollected,
      messTarget: this.stageConfig.messTarget || 22,
      isFireplaceStage: Boolean(this.stageConfig.isFireplaceStage && this.fireplaceState),
      fireplaceTimeLeft: this.fireplaceState ? Math.ceil(this.fireplaceState.timeLeft) : 0,
      fireplaceCleaned: this.fireplaceState ? this.fireplaceState.cleanedCount : 0,
      isFindLuaStage: Boolean(this.stageConfig.isFindLuaStage && this.findLuaState),
      findLuaStatusLabel: this.findLuaState
        ? this.findLuaState.phase === 'done' || this.findLuaState.phase === 'returningHome'
          ? '🔑 Chave de Ouro! Vá ao Portão!'
          : this.findLuaState.phase === 'keyHandover'
            ? '🔑 Recebendo Chave de Ouro!'
            : this.findLuaState.phase === 'comingToLeash' || this.findLuaState.phase === 'leashing'
              ? '💖 Lua vindo para a coleira!'
              : (this.findLuaState.cluesFound || []).length < 4
                ? `🗣️ Moradores: ${(this.findLuaState.cluesFound || []).length}/4`
                : '👀 Clique na Lua atrás das casas!'
        : '',
      isFindCatStage: Boolean(this.stageConfig.isFindCatStage && this.findCatState),
      findCatStatusLabel: this.findCatState
        ? this.findCatState.phase === 'reunited' || this.findCatState.catPicked
          ? '💖 Manu chegou!'
          : this.findCatState.marioSpoke
            ? '🐱 Casa 25 (Karina)!'
            : '🐱 Pergunte aos NPCs'
        : '',
      isPumpRoomStage: Boolean(this.stageConfig.isPumpRoomStage && this.pumpRoomState),
      pumpRoomWaterLevel: this.pumpRoomState ? this.pumpRoomState.waterLevel : 0,
      campaignProgressPct: this.getCampaignProgressPct(),
      fartsLeft: this.fartsLeft,
      ak47Ammo: this.ak47Ammo,
      grenadesCount: this.grenadesCount,
      arcadeOpen: Boolean((this.arcadeGame && this.arcadeGame.open) || (this.tetrisGame && this.tetrisGame.open)),
      equippedSlots: this.getEquippedSlotsSummary(),
      hasBackpackItems: this.hasBackpackItems(),
      backpackOpen: this.backpackUi.open,
      barMazolaTv: {
        insideBar: Boolean(this.barMazola && this.barMazola.inside),
        visible: Boolean(
          this.state === 'playing' &&
          this.barMazola &&
          this.barMazola.inside &&
          !this.barMazola.shelfMode &&
          !this.backpackUi.open &&
          !(this.arcadeGame && this.arcadeGame.open) &&
          !(this.tetrisGame && this.tetrisGame.open)
        ),
        xPct: (346 / Math.max(960, this.logicalWidth)) * 100,
        yPct: (110 / Math.max(1, this.logicalHeight || WORLD_HEIGHT)) * 100,
        wPct: (128 / Math.max(960, this.logicalWidth)) * 100,
        hPct: (70 / Math.max(1, this.logicalHeight || WORLD_HEIGHT)) * 100
      },
      jukeboxYoutubeTrack: (() => {
        if (
          this.isMobileDevice() ||
          this.state !== 'playing' ||
          !(this.barMazola && this.barMazola.inside) ||
          (this.arcadeGame && this.arcadeGame.open) ||
          (this.tetrisGame && this.tetrisGame.open)
        ) {
          return null;
        }
        const activeId = this.barMazola.jukeboxTrack || (this.mpRoom && this.mpRoom.inGame ? this.mpRoomJukeboxTrack || null : null);
        if (!activeId) return null;
        const cfg = (gameConf?.jukebox || []).find((t) => t.id === activeId);
        // Se a faixa possui MP3 local no servidor, toca direto pelo AudioEngine (sem YouTube!)
        if (cfg && cfg.audioUrl) return null;
        return activeId;
      })()
    });
  }

  isMobileDevice() {
    if (typeof window === 'undefined') return false;
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    return coarse || /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  }

  hasClaimedSecret(secretKey, itemId = null) {
    if (!this.claimedSecrets) this.claimedSecrets = new Set();
    if (this.claimedSecrets.has(secretKey)) return true;
    if (itemId && this.inventory) {
      if (this.inventory.weapons && this.inventory.weapons[itemId]) return true;
      if (this.inventory.consumables && this.inventory.consumables[itemId]) return true;
      if (this.inventory.outfits && this.inventory.outfits[itemId]) return true;
    }
    return false;
  }

  markSecretClaimed(secretKey, fromRemote = false) {
    if (!this.claimedSecrets) this.claimedSecrets = new Set();
    this.claimedSecrets.add(secretKey);
    if (!fromRemote && this.mpRoom && this.mpRoom.inGame) {
      const npcLabels = {
        milena_dogs: 'Milena',
        cat24_bazooka: 'Gatinha (Casa 24)',
        mario_grenades: 'Mário',
        guina_cans: 'Guina',
        dani_broom: 'Dani',
        bday_Dani: 'Dani',
        karina_wand: 'Karina',
        hiago_tank: 'Hiago',
        dorivaa_poolcue: 'Dorivaa'
      };
      this.mpCallbacks.onNpcExtraClaimed?.(secretKey, npcLabels[secretKey] || '');
    }
  }

  applyRemoteNpcExtraClaimed({ secretKey, npcName = '', byName = '', silent = false } = {}) {
    if (!secretKey) return;
    this.markSecretClaimed(secretKey, true);
    if (secretKey === 'bday_Dani') {
      if (!this.birthdayGiftsGiven) this.birthdayGiftsGiven = new Set();
      this.birthdayGiftsGiven.add('Dani');
    }
    if (secretKey === 'hiago_tank' && this.hiagoQuizOpen) {
      this.hiagoQuizOpen = false;
    }
    const keyToNpcName = {
      milena_dogs: 'Milena',
      cat24_bazooka: 'Gatinha',
      mario_grenades: 'Mário',
      guina_cans: 'Guina',
      dani_broom: 'Dani',
      karina_wand: 'Karina',
      hiago_tank: 'Hiago',
      dorivaa_poolcue: 'Dorivaa'
    };
    const targetName = keyToNpcName[secretKey];
    if (targetName && Array.isArray(this.npcs)) {
      for (const npc of this.npcs) {
        if (!npc) continue;
        if (npc.name === targetName || (secretKey === 'cat24_bazooka' && npc.houseNumber === 24)) {
          npc.secretClaimed = true;
        }
      }
    }
    if (!silent && byName) {
      this.floatingEffects.push({
        type: 'text',
        x: this.barMazola && this.barMazola.inside ? this.logicalWidth * 0.5 : this.cameraX + this.logicalWidth * 0.5,
        y: 122,
        text: `🎁 ${byName} já pegou o extra de ${npcName || targetName || 'NPC'}!`,
        color: '#fde047',
        timer: 2.6,
        maxTimer: 2.6
      });
    }
  }

  applyRemoteUnlockShowcase(msg) {
    if (!msg || !msg.title) return;
    const who = String(msg.byName || 'Parceiro').trim();
    const initials = String(msg.initials || '').trim();
    const isBirthday = String(msg.badge || '').includes('🎂');
    this.unlockShowcase = {
      badge: isBirthday ? `🎂 PRESENTE DE ${who.toUpperCase()}!` : `🏆 CONQUISTA DE ${who.toUpperCase()}!`,
      title: msg.title,
      subtitle: msg.subtitle || '',
      footer: initials ? `🎮 Conquistado por ${who} (${initials})!` : `🎮 Conquistado por ${who}!`,
      spriteKey: msg.spriteKey || null,
      icon: msg.icon || null,
      timer: 4.0,
      maxTimer: 4.0,
      fromRemote: true,
      _mpSent: true
    };
    if (this.audio && typeof this.audio.playStageClear === 'function') {
      this.audio.playStageClear();
    }
  }

  startLoop() {
    const tick = (timestamp) => {
      if (!this.lastFrameTime) this.lastFrameTime = timestamp;
      const dt = Math.min(0.05, (timestamp - this.lastFrameTime) / 1000);
      this.lastFrameTime = timestamp;

      this.update(dt);
      this.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  update(dt) {
    if (this.state === 'playing' && this.mpWaitingStart) {
      this.updateMultiplayer(dt);
      return;
    }
    this.elapsedTime += dt;
    this.updateMultiplayer(dt);
    this.input.pollGamepad();
    if (this.revolverCooldown > 0) this.revolverCooldown = Math.max(0, this.revolverCooldown - dt);
    if (this.laserCooldown > 0) this.laserCooldown = Math.max(0, this.laserCooldown - dt);
    if (this.ufoSpeechTimer > 0) this.ufoSpeechTimer = Math.max(0, this.ufoSpeechTimer - dt);
    if (this.ufoExplosion) {
      this.ufoExplosion.timer -= dt;
      if (this.ufoExplosion.timer <= 0) this.ufoExplosion = null;
    }
    this.player.aimingUp = Boolean(
      this.state === 'playing' &&
      !this.stageConfig.isRiverStage &&
      this.input.isAimingUp() &&
      (this.equippedSlots[0] || this.equippedSlots[1])
    );
    if (this.barMazola && this.barMazola.fernando && this.barMazola.fernando.speechTimer > 0) {
      this.barMazola.fernando.speechTimer = Math.max(0, this.barMazola.fernando.speechTimer - dt);
    }
    if (this.skincareNpc && this.skincareNpc.speechTimer > 0) {
      this.skincareNpc.speechTimer = Math.max(0, this.skincareNpc.speechTimer - dt);
    }
    // Quando o Fliperama Tetris está aberto em 1ª pessoa, roda só o minigame
    if (this.state === 'playing' && this.tetrisGame && this.tetrisGame.open) {
      this.audio.setFootstepLoopVolume(0);
      this.audio.setBossFootstepLoopVolume(0, 0);
      this.audio.setArcadeAmbientMusic(0, 0);
      this.updateTetrisArcade(dt);
      this.updateEffects(dt);
      return;
    }

    // Quando o Fliperama Space Invaders está aberto em 1ª pessoa, roda só o minigame
    if (this.state === 'playing' && this.arcadeGame && this.arcadeGame.open) {
      this.audio.setFootstepLoopVolume(0);
      this.audio.setBossFootstepLoopVolume(0, 0);
      this.audio.setArcadeAmbientMusic(0.11, 0);
      this.updateSpaceInvadersArcade(dt);
      this.updateEffects(dt);
      return;
    }

    // Quando a Mochila 1ª pessoa ou uma prateleira 1ª pessoa do Bar Mazola está aberta, pausa física do mundo
    if (this.state === 'playing' && (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode))) {
      this.updateEffects(dt);
      return;
    }

    if (this.state === 'pedroBossIntro') {
      this.updateEffects(dt);
      this.updateParticles(dt);
      if (this.pedroCutscene) {
        const p = this.pedroCutscene;
        if (p.phase === 'walking') {
          const dx = p.targetX - p.x;
          const step = p.speed * dt;
          if (Math.abs(dx) <= step) {
            p.x = p.targetX;
            p.phase = 'talking';
            if (p.voiceKey) {
              this.audio.playNpcVoice(p.voiceKey, (d) => {
                if (this.pedroCutscene) this.pedroCutscene.talkTimer = Math.max(0.8, d + 0.35);
              });
            } else {
              this.audio.playNpcTalk();
            }
          } else {
            p.x += Math.sign(dx) * step;
            p.walkCycle += dt * 11;
          }
        } else {
          p.talkTimer -= dt;
          if (p.talkTimer <= 0) {
            this.pedroCutscene = null;
            this.harryCutscene = null;
            this.dogWalkState = null;
            this.michaelGuinaEvent = null;
            this.fallingAirTargets = [];
            this.skyAirplaneDestroyed = false;
            this.state = 'playing';
            this.startBossBattle();
          }
        }
      }
      return;
    }

    if (this.state === 'stageClear') {
      this.updateEffects(dt);
      this.updateParticles(dt);
      if (this.pedroCutscene) {
        const p = this.pedroCutscene;
        if (p.phase === 'walking') {
          const dx = p.targetX - p.x;
          const step = p.speed * dt;
          if (Math.abs(dx) <= step) {
            p.x = p.targetX;
            p.phase = 'talking';
            if (p.voiceKey) {
              this.audio.playNpcVoice(p.voiceKey, (d) => {
                if (this.pedroCutscene) this.pedroCutscene.talkTimer = Math.max(0.8, d + 0.35);
              });
            } else {
              this.audio.playNpcTalk();
            }
          } else {
            p.x += Math.sign(dx) * step;
            p.walkCycle += dt * 11;
          }
        } else {
          p.talkTimer -= dt;
          if (p.talkTimer <= 0) {
            this.advanceToNextStage();
          }
        }
      } else {
        this.stageClearTimer -= dt;
        if (this.stageClearTimer <= 0) {
          this.advanceToNextStage();
        }
      }
      return;
    }

    if (this.state !== 'playing') {
      this.updateParticles(dt);
      return;
    }

    // Enquanto a janela de Conquista estiver aberta, pausa todo o jogo atrás até fechar!
    if (this.unlockShowcase && this.unlockShowcase.timer > 0) {
      this.audio.setBikeLoopVolume(0);
      this.audio.setFliesLoopVolume(0, 0);
      this.audio.setRainLoopVolume(0);
      if (!this.unlockShowcase._sfxPlayed) {
        this.unlockShowcase._sfxPlayed = true;
        this.audio.playSfx('sfx-conquista', 0.58);
      }
      this.unlockShowcase.timer = Math.max(0, this.unlockShowcase.timer - dt);
      if (this.unlockShowcase.timer <= 0) this.unlockShowcase = null;
      return;
    }

    // Enquanto a janela da Mochila estiver aberta, pausa todo o jogo atrás até o jogador fechar!
    if (this.backpackUi && this.backpackUi.open) {
      this.audio.setBikeLoopVolume(0);
      this.audio.setFliesLoopVolume(0, 0);
      this.audio.setRainLoopVolume(0);
      return;
    }

    // Enquanto a janela do Quiz do Hiago estiver aberta, pausa todo o jogo atrás até fechar!
    if (this.hiagoQuizOpen) {
      this.audio.setBikeLoopVolume(0);
      this.audio.setFliesLoopVolume(0, 0);
      this.audio.setRainLoopVolume(0);
      return;
    }

    // Decrementa cooldowns globais (pum, armas, flash de dano) em TODAS as fases antes de qualquer return antecipado!
    const inOutdoorStreet =
      !(this.barMazola && this.barMazola.inside) &&
      !this.boss &&
      !this.stageConfig.isLockerStage &&
      !this.stageConfig.isSpiderRatStage &&
      !this.stageConfig.isFireplaceStage &&
      !this.stageConfig.isPumpRoomStage;

    if (inOutdoorStreet) {
      // Papai Noel + Trenó voando no céu da Fase de Natal
      if (this.stageConfig.season === 'natal') {
        const santaSpan = this.logicalWidth + 460;
        const santaDist = this.elapsedTime * 74;
        const santaCycle = Math.floor(santaDist / santaSpan);
        const santaX = (santaDist % santaSpan) - 230;
        if (santaX >= 20 && santaX < this.logicalWidth * 0.35 && santaCycle !== this.lastSantaVoiceCycle) {
          this.lastSantaVoiceCycle = santaCycle;
          this.audio.playSpatialSfx('sfx-treno', 0.36, -0.85, 0.85);
          this.audio.playSantaSkyVoice();
        }
      }

      // Nave do ET (OVNI) passando no céu da Fase 2
      if (this.stageConfig.hasUfo && !this.ufoDestroyed) {
        const ufoCycleIdx = Math.floor(this.elapsedTime / 14.5);
        const ufoCycle = this.elapsedTime % 14.5;
        if (ufoCycle >= 0.15 && ufoCycle < 1.8 && ufoCycleIdx !== this.lastUfoSfxCycle) {
          this.lastUfoSfxCycle = ufoCycleIdx;
          this.audio.playSpatialSfx('sfx-nave-et', 0.36, -0.85, 0.85);
        }
      }

      // Avião passando no céu nas fases externas diurnas (sem chuva/tempestade/rio/bike)
      const hasSkyAirplane =
        !this.airplaneDestroyed &&
        !this.stageConfig.isRiverStage &&
        !this.stageConfig.isBikeStage &&
        !this.stageConfig.isFindCatStage &&
        this.stageConfig.season !== 'halloween' &&
        this.getTimeOfDay() !== 'night';
      if (hasSkyAirplane) {
        const planeSpan = this.logicalWidth + 260;
        const planeDist = this.elapsedTime * 68;
        const planeCycle = Math.floor(planeDist / planeSpan);
        const planeX = (planeDist % planeSpan) - 130;
        if (planeX >= 10 && planeX < this.logicalWidth * 0.25 && planeCycle !== this.lastAirplaneSfxCycle) {
          this.lastAirplaneSfxCycle = planeCycle;
          this.audio.playSpatialSfx('sfx-aviao', 0.28, -0.8, 0.8);
        }
      }

      // Cometa cruzando o céu noturno / Halloween (ciclo de 9.5s sincronizado com o renderer)
      const isNightForComet =
        this.stageConfig.season === 'halloween' ||
        this.stageConfig.isFindCatStage ||
        this.getTimeOfDay() === 'night';
      if (isNightForComet && !this.stageConfig.isSpiderRatStage) {
        const cometCycleIdx = Math.floor(this.elapsedTime / 9.5);
        const cometCycle = this.elapsedTime % 9.5;
        if (cometCycle >= 0.05 && cometCycle < 0.5 && cometCycleIdx !== this.lastCometSfxCycle) {
          this.lastCometSfxCycle = cometCycleIdx;
          this.audio.playSpatialSfx('sfx-cometa', 0.28, -0.75, 0.75);
        }
      }
    }

    // Resposta atrasada do Pirulito (0,55s após o "Peguei!" do ladrão para não embolar)
    if (this.pendingThiefVoiceTimer > 0) {
      this.pendingThiefVoiceTimer = Math.max(0, this.pendingThiefVoiceTimer - dt);
      if (this.pendingThiefVoiceTimer === 0) {
        this.player.talkTimer = 2.3;
        this.player.eyesClosedTimer = 2.3;
        this.audio.playNpcVoice('pirulito-roubo', (d) => {
          this.player.talkTimer = d;
          this.player.eyesClosedTimer = d;
        }, true);
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 120,
          text: '💸 Caceta, me roubaram a carteira de novo!',
          color: '#fca5a5',
          timer: 2.4,
          maxTimer: 2.4
        });
      }
    }

    // Fala da Milena no início do duelo do Rato-Aranha (logo após a intro do Rato-Aranha)
    if (this.pendingMilenaRatoVoiceTimer > 0) {
      this.pendingMilenaRatoVoiceTimer = Math.max(0, this.pendingMilenaRatoVoiceTimer - dt);
      if (this.pendingMilenaRatoVoiceTimer === 0 && this.boss && this.boss.id === 'spiderRat' && !this.boss.defeated && this.milenaRescue) {
        this.milenaRescue.speechText = 'Acaba com o Rato-Aranha! Cuidado com as teias!! 💪🕸️';
        this.milenaRescue.cheerToggleTimer = 4.2;
        this.audio.playNpcVoice('milena-rato');
      }
    }

    // Véio do Saco sussurrando baixinho na Fase da Bike (só 1 fala quando há mais de um + cooldown 11-17s)
    if (this.veioSacoVoiceCooldown > 0) this.veioSacoVoiceCooldown = Math.max(0, this.veioSacoVoiceCooldown - dt);
    if (this.stageConfig.isBikeStage && !this.boss && this.veioSacoVoiceCooldown <= 0) {
      const nearVeio = this.enemies.find(
        (e) => e.state === 'active' && e.type === 'veioSaco' && !e.spoke && Math.abs(e.x - this.player.x) <= 340
      );
      if (nearVeio) {
        for (const e of this.enemies) {
          if (e.type === 'veioSaco' && Math.abs(e.x - this.player.x) <= 520) {
            e.spoke = true;
          }
        }
        this.veioSacoVoiceCooldown = 11 + Math.random() * 6;
        const nearestVeio = this.enemies.find((e) => e.state === 'active' && e.type === 'veioDoSaco');
        this.audio.playPositionalSfx('veio-do-saco', nearestVeio ? nearestVeio.x : this.player.x, this.player.x, {
          maxVolume: 0.42,
          minVolume: 0.08,
          maxDist: 1000
        });
        this.floatingEffects.push({
          type: 'text',
          x: nearVeio.x,
          y: nearVeio.y - 95,
          text: '🗣️ Eu vou te pegar, Pirulito...',
          color: '#fca5a5',
          timer: 2.2,
          maxTimer: 2.2
        });
      }
    }

    // Mugido da Vaca ao se aproximar (Fase 5 — Entrega de Natal)
    if (this.cowMooCooldown > 0) this.cowMooCooldown = Math.max(0, this.cowMooCooldown - dt);
    if (this.stageConfig.isDeliveryStage && this.enemies && this.enemies.length > 0) {
      for (const cow of this.enemies) {
        if (cow.type === 'cow' && cow.mooCooldown > 0) {
          cow.mooCooldown = Math.max(0, cow.mooCooldown - dt);
        }
      }
      if (this.cowMooCooldown <= 0) {
        const nearCow = this.enemies.find(
          (e) =>
            e.state === 'active' &&
            e.type === 'cow' &&
            !(e.mooCooldown > 0) &&
            Math.abs(e.x - this.player.x) <= 360
        );
        if (nearCow) {
          nearCow.mooCooldown = 8.0;
          this.cowMooCooldown = 3.2;
          this.audio.playPositionalSfx('sfx-vaca', nearCow.x, this.player.x, { maxVolume: 0.82, minVolume: 0.3, maxDist: 780 });
        }
      }
    }

    // Miado real do gatinho ao passar em frente à casa do gatinho (Casa 24 / Casa 23 na Fase 10)
    if (this.catMeowCooldown > 0) this.catMeowCooldown = Math.max(0, this.catMeowCooldown - dt);
    if (this.kombiVoiceCooldown > 0) this.kombiVoiceCooldown = Math.max(0, this.kombiVoiceCooldown - dt);
    if (inOutdoorStreet && this.houses && this.houses.length > 0) {
      const catHouse = this.houses.find((h) => (h.npc && h.npc.isCat) || (this.stageConfig.isFindCatStage && h.number === 23));
      const nearCatHouse = Boolean(catHouse && Math.abs(this.player.x - catHouse.x) <= 165);
      if (nearCatHouse && !this.wasNearCatHouse && this.catMeowCooldown <= 0) {
        this.catMeowCooldown = 6.0;
        this.audio.playPositionalSfx('sfx-gato', catHouse.x, this.player.x, { maxVolume: 0.55, minVolume: 0.1, maxDist: 900 });
      }
      this.wasNearCatHouse = nearCatHouse;

      // Fala do Filipinho ao passar em frente à Kombi dele (Casa 23)
      const kombiHouse = this.houses.find((h) => h.number === 23);
      const nearKombi = Boolean(kombiHouse && Math.abs(this.player.x - (kombiHouse.x + 94)) <= 160);
      if (nearKombi && !this.wasNearKombi && this.kombiVoiceCooldown <= 0) {
        this.kombiVoiceCooldown = 8.0;
        this.audio.playNpcVoice('filipinho-kombi');
      }
      this.wasNearKombi = nearKombi;
    } else {
      this.wasNearCatHouse = false;
      this.wasNearKombi = false;
    }

    // Efeito sonoro de ratos passando na tela (Trilha de Bike e Casa do Rato-Aranha)
    if (this.ratSfxCooldown > 0) this.ratSfxCooldown = Math.max(0, this.ratSfxCooldown - dt);
    if (this.batSfxCooldown > 0) this.batSfxCooldown = Math.max(0, this.batSfxCooldown - dt);
    if (this.duckSfxCooldown > 0) this.duckSfxCooldown = Math.max(0, this.duckSfxCooldown - dt);
    if (this.boss && this.boss.speechTimer > 0) {
      this.boss.speechTimer = Math.max(0, this.boss.speechTimer - dt);
    }
    if (this.batSfxCooldown <= 0 && !this.boss && this.enemies && this.enemies.length > 0) {
      let nearestBat = null;
      let nearestBatDist = Infinity;
      for (const e of this.enemies) {
        if (e.state !== 'active' || e.type !== 'bat') continue;
        const d = Math.abs(e.x - this.player.x);
        if (d <= 480 && d < nearestBatDist) {
          nearestBatDist = d;
          nearestBat = e;
        }
      }
      if (nearestBat) {
        const prox = Math.max(0, 1 - nearestBatDist / 480);
        const batVol = 0.16 + prox * prox * 0.28;
        const batPan = Math.max(-0.8, Math.min(0.8, (nearestBat.x - this.player.x) / 380));
        this.batSfxCooldown = 3.5 + Math.random() * 1.5;
        this.audio.playSfx('sfx-morcego', batVol, batPan);
      }
    }
    if (this.ratSfxCooldown <= 0 && !this.boss && this.enemies && this.enemies.length > 0) {
      let nearestRat = null;
      let nearestRatDist = Infinity;
      for (const e of this.enemies) {
        if (e.state !== 'active') continue;
        if (e.type !== 'rat' && e.type !== 'spiderRat') continue;
        const d = Math.abs(e.x - this.player.x);
        if (d <= 460 && d < nearestRatDist) {
          nearestRatDist = d;
          nearestRat = e;
        }
      }
      if (nearestRat) {
        const prox = Math.max(0, 1 - nearestRatDist / 460);
        const ratVol = 0.18 + prox * prox * 0.24;
        const ratPan = Math.max(-0.8, Math.min(0.8, (nearestRat.x - this.player.x) / 380));
        this.ratSfxCooldown = 3.2 + Math.random() * 1.3;
        this.audio.playSfx('sfx-ratos', ratVol, ratPan);
      }
    }

    // Som contínuo da Bike andando (Fase 12 quando Pirulito pedala + Fase 5 quando criança de bike pedala visível)
    let bikeVol = 0;
    if (this.stageConfig.isBikeStage && !this.boss) {
      if (Math.abs(this.player.vx) > 15 && this.player.onGround) {
        bikeVol = 0.45;
      }
    } else if (this.stageConfig.isDeliveryStage) {
      let minDist = Infinity;
      for (const e of this.enemies) {
        if (e.state === 'active' && e.type === 'kidBike' && Math.abs(e.vx) > 10) {
          const d = Math.abs(e.x - this.player.x);
          if (d < minDist) minDist = d;
        }
      }
      const maxRange = this.logicalWidth * 0.65;
      if (minDist < maxRange) {
        bikeVol = Math.max(0.08, (1 - minDist / maxRange) * 0.38);
      }
    }
    this.audio.setBikeLoopVolume(bikeVol);

    // Zumbido sutil de moscas ao chegar perto de latas de lixo ainda sujas (nunca sobressai aos demais sons!)
    let fliesVol = 0;
    let fliesPan = 0;
    const hasTrashCans =
      inOutdoorStreet &&
      !this.stageConfig.isDeliveryStage &&
      !this.stageConfig.isFindCatStage &&
      !this.stageConfig.isRiverStage &&
      !this.stageConfig.isBikeStage &&
      this.houses &&
      this.houses.length > 0;
    if (hasTrashCans) {
      let minTrashDist = Infinity;
      let nearestDelta = 0;
      for (const h of this.houses) {
        if (h.collected) continue;
        const tx = h.trashX ?? h.x;
        const delta = tx - this.player.x;
        const d = Math.abs(delta);
        if (d < minTrashDist) {
          minTrashDist = d;
          nearestDelta = delta;
        }
      }
      if (minTrashDist <= 260) {
        const prox = Math.max(0, 1 - minTrashDist / 260);
        fliesVol = 0.02 + prox * prox * 0.14;
        fliesPan = Math.max(-0.75, Math.min(0.75, nearestDelta / 220));
      }
    }
    this.audio.setFliesLoopVolume(fliesVol, fliesPan);
    this.audio.setRainLoopVolume(
      this.stageConfig.isFindCatStage && !(this.barMazola && this.barMazola.inside) && !this.boss ? 0.22 : 0
    );

    const isPirulitoWalkingOnFoot =
      this.state === 'playing' &&
      !this.boss &&
      !(this.barMazola && this.barMazola.inside) &&
      !this.stageConfig.isRiverStage &&
      !this.stageConfig.isBikeStage &&
      !this.stageConfig.isLockerStage &&
      this.player &&
      this.player.onGround &&
      !this.player.broomFlyTimer &&
      !(this.equippedOutfit && (this.equippedOutfit.vehicle === 'electricScooter' || this.equippedOutfit.shoes === 'rollerSkates')) &&
      Math.abs(this.player.vx || 0) > 20;
    this.audio.setFootstepLoopVolume(isPirulitoWalkingOnFoot ? 0.22 : 0);

    let dogVol = 0;
    let dogPan = 0;
    if (this.state === 'playing') {
      if (
        this.dogWalkState &&
        (this.dogWalkState.phase === 'walking' || this.dogWalkState.phase === 'returning') &&
        Math.abs(this.player.vx || 0) > 12
      ) {
        dogVol = 0.24;
        dogPan = 0;
      } else if (
        this.findLuaState &&
        this.findLuaState.lua &&
        (this.findLuaState.phase === 'comingToLeash' || this.findLuaState.phase === 'returningHome')
      ) {
        const delta = this.findLuaState.lua.x - this.player.x;
        const dist = Math.abs(delta);
        const norm = Math.max(0, Math.min(1, 1 - dist / 950));
        dogVol = 0.03 + norm * norm * 0.23;
        dogPan = Math.max(-0.85, Math.min(0.85, delta / 460));
      }
    }
    this.audio.setDogWalkLoopVolume(dogVol, dogPan);

    let birdsVol = 0;
    let birdsPan = 0;
    if (this.state === 'playing' && !(this.barMazola && this.barMazola.inside)) {
      const birdList =
        (this.fireplaceState && this.fireplaceState.birds && this.fireplaceState.birds.length > 0
          ? this.fireplaceState.birds
          : this.findLuaState && this.findLuaState.birds && this.findLuaState.birds.length > 0
            ? this.findLuaState.birds
            : null);
      if (birdList) {
        let minDist = Infinity;
        let nearestDelta = 0;
        for (const b of birdList) {
          const delta = b.x - this.player.x;
          const d = Math.abs(delta);
          if (d < minDist) {
            minDist = d;
            nearestDelta = delta;
          }
        }
        const norm = Math.max(0, Math.min(1, 1 - minDist / 900));
        birdsVol = norm > 0.02 ? 0.02 + norm * norm * 0.18 : 0;
        birdsPan = Math.max(-0.85, Math.min(0.85, nearestDelta / 440));
      }
    }
    this.audio.setBirdsLoopVolume(birdsVol, birdsPan);

    // Passos posicionais do Chefão Mingal andando no Escritório (distância + pan estéreo)
    let bossStepVol = 0;
    let bossStepPan = 0;
    if (
      this.state === 'playing' &&
      this.boss &&
      this.boss.id === 'mingal' &&
      !this.boss.defeated &&
      this.boss.introTimer <= 0 &&
      this.boss.actionState === 'walk'
    ) {
      const deltaB = this.boss.x - this.player.x;
      const distB = Math.abs(deltaB);
      const normB = Math.max(0, Math.min(1, 1 - distB / 850));
      bossStepVol = 0.05 + normB * normB * 0.24;
      bossStepPan = Math.max(-0.85, Math.min(0.85, deltaB / 420));
    }
    this.audio.setBossFootstepLoopVolume(bossStepVol, bossStepPan);

    // Música 8-bit do Fliperama Space Invaders + Jukebox espacial (mobile) + fala do Pirulito olhando para a TV de LED dentro do Bar do Mazola
    if (this.state === 'playing' && this.barMazola && this.barMazola.inside) {
      if (this.barMazola.jukeboxTrack && this.audio.jukeboxTrack) {
        this.audio.updateJukeboxSpatial(152, this.player.x);
      }
      if ((this.barMazola.tvVoiceCooldown || 0) > 0) {
        this.barMazola.tvVoiceCooldown = Math.max(0, this.barMazola.tvVoiceCooldown - dt);
      }
      if (
        !this.barMazola.shelfMode &&
        !this.backpackUi.open &&
        !(this.arcadeGame && this.arcadeGame.open) &&
        !(this.tetrisGame && this.tetrisGame.open) &&
        Math.abs(this.player.x - 410) <= 105 &&
        (this.input.getVerticalDirection() < 0 || this.input.isAimingUp()) &&
        (this.barMazola.tvVoiceCooldown || 0) <= 0
      ) {
        this.barMazola.tvVoiceCooldown = 10;
        this.player.talkTimer = 2.4;
        this.audio.playNpcVoice('pirulito-videobacana', (d) => {
          if (this.player) this.player.talkTimer = Math.max(1.2, d);
        });
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 114,
          text: '🗣️ Nossa, que vídeo bacana! 📺',
          color: '#fde047',
          timer: 2.6,
          maxTimer: 2.6
        });
      }

      if (this.barMazola.jukeboxTrack) {
        this.audio.setArcadeAmbientMusic(0, 0);
      } else {
        const arcadeX = 826;
        const deltaA = arcadeX - this.player.x;
        const distA = Math.abs(deltaA);
        const normA = Math.max(0, Math.min(1, 1 - distA / 900));
        const arcVol = 0.025 + normA * normA * 0.095;
        const arcPan = Math.max(-0.85, Math.min(0.85, deltaA / 420));
        this.audio.setArcadeAmbientMusic(arcVol, arcPan);
      }
    } else {
      this.audio.setArcadeAmbientMusic(0, 0);
      if (this.audio.jukeboxTrack) {
        this.audio.stopJukebox();
      }
    }

    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.fartCooldown > 0) this.fartCooldown = Math.max(0, this.fartCooldown - dt);
    if (this.ak47Cooldown > 0) this.ak47Cooldown = Math.max(0, this.ak47Cooldown - dt);
    if (this.grenadeCooldown > 0) this.grenadeCooldown = Math.max(0, this.grenadeCooldown - dt);
    if (this.revolverCooldown > 0) this.revolverCooldown = Math.max(0, this.revolverCooldown - dt);
    if (this.laserCooldown > 0) this.laserCooldown = Math.max(0, this.laserCooldown - dt);
    if (this.bazookaCooldown > 0) this.bazookaCooldown = Math.max(0, this.bazookaCooldown - dt);
    if (this.natoSnackCooldown > 0) this.natoSnackCooldown = Math.max(0, this.natoSnackCooldown - dt);
    if (this.guinaCanCooldown > 0) this.guinaCanCooldown = Math.max(0, this.guinaCanCooldown - dt);
    if (this.vanishWandCooldown > 0) this.vanishWandCooldown = Math.max(0, this.vanishWandCooldown - dt);
    if (this.warTankCooldown > 0) this.warTankCooldown = Math.max(0, this.warTankCooldown - dt);
    if (this.player && this.player.stonedTimer > 0) {
      this.player.stonedTimer = Math.max(0, this.player.stonedTimer - dt);
    }
    if (this.player && (this.player.drunkTimer || 0) > 0) {
      this.player.drunkTimer = Math.max(0, this.player.drunkTimer - dt);
      if (this.barMazola && this.barMazola.inside) {
        this.player.x = Math.max(45, Math.min(this.logicalWidth - 45, this.player.x + Math.sin(this.elapsedTime * 7.5) * 42 * dt));
      }
    }

    // Atualiza animações de presente de aniversário dos NPCs (ex.: Dani em 08/12)
    for (const h of this.houses || []) {
      for (const npc of h.npcs || (h.npc ? [h.npc] : [])) {
        if (!npc.birthdayGiftAnim) continue;
        npc.birthdayGiftAnim.timer += dt;
        if (npc.birthdayGiftAnim.timer >= 2.0 && !npc.birthdayGiftAnim.voicePlayed) {
          npc.birthdayGiftAnim.voicePlayed = true;
          npc.speechText = 'Obrigado, Pirulito, pelo presente! 🎂🎁';
          npc.speechTimer = 3.4;
          this.audio.playStageClear();
          this.audio.playNpcVoice('dani-presente', (d) => {
            npc.speechTimer = Math.max(2.2, d + 0.35);
          });
          const confettiCols = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#ec4899'];
          if (Array.isArray(this.particles)) {
            for (let i = 0; i < 18; i += 1) {
              const ang = (Math.PI * 2 * i) / 18;
              const spd = 45 + Math.random() * 85;
              this.particles.push({
                x: npc.x,
                y: npc.y - 64,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 55,
                size: 4,
                color: confettiCols[i % confettiCols.length],
                life: 0.9,
                maxLife: 0.9
              });
            }
          }
        }
        if (npc.birthdayGiftAnim.timer >= npc.birthdayGiftAnim.maxTimer) {
          npc.birthdayGiftAnim = null;
        }
      }
    }
    if (this.player && this.player.broomFlyTimer > 0) {
      this.player.broomFlyTimer = Math.max(0, this.player.broomFlyTimer - dt);
      if (this.player.broomFlyTimer === 0) {
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 105,
          text: '🧹 A magia da vassoura acabou!',
          color: '#e9d5ff',
          timer: 1.8,
          maxTimer: 1.8
        });
      }
    }
    if (this.player && this.player.vanishWandTimer > 0) {
      this.player.vanishWandTimer = Math.max(0, this.player.vanishWandTimer - dt);
      if (this.player.vanishWandTimer === 0) {
        if (this.inventory.weapons.vanishWand) {
          delete this.inventory.weapons.vanishWand;
        }
        for (let s = 0; s < this.equippedSlots.length; s += 1) {
          if (this.equippedSlots[s] === 'vanishWand') {
            this.equippedSlots[s] = null;
          }
        }
        this.emitHud();
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 105,
          text: '🪄 A magia da varinha acabou!',
          color: '#7dd3fc',
          timer: 1.8,
          maxTimer: 1.8
        });
      }
    }
    if (this.harryCutscene) {
      this.updateHarryCutscene(dt);
    }
    if (this.dogWalkState) {
      this.updateDogWalk(dt);
    }
    this.updateMichaelGuinaDoor(dt);
    this.updateHalloweenTrickOrTreaters(dt);
    this.updateIdleReminder(dt);
    if (this.fallingAirTargets && this.fallingAirTargets.length > 0) {
      this.updateFallingAirTargets(dt);
    }
    if (this.unlockShowcase) {
      this.unlockShowcase.timer = Math.max(0, this.unlockShowcase.timer - dt);
      if (this.unlockShowcase.timer <= 0) this.unlockShowcase = null;
    }

    // Avança tempo do dia (~75s por ciclo completo)
    const prevLabel = this.getTimeOfDayLabel();
    this.dayTime = (this.dayTime + dt / 75) % 1;
    if (this.getTimeOfDayLabel() !== prevLabel) {
      this.emitHud();
    }

    // Fase 6 (Sala do Armário de Encomendas em 1ª Pessoa)
    if (this.stageConfig.isLockerStage) {
      this.updateLockerStage(dt);
      this.updateEffects(dt);
      return;
    }

    // Portal de Abdução ativo (TODAS as fases exceto Armário): se estiver abduzindo, anima levitação!
    if (this.stagePortal && this.stagePortal.abducting) {
      this.player.vx = 0;
      this.player.vy = 0;
      this.updateStagePortal(dt);
      this.updateEffects(dt);
      return;
    }

    // Fase 9 (A Lareira Alagada — Casa do Luiz Felipe)
    if (this.stageConfig.isFireplaceStage && this.fireplaceState) {
      this.updatePlayer(dt);
      this.cameraX = 0;
      this.player.x = Math.max(54, Math.min(this.logicalWidth - 54, this.player.x));
      this.updateFireplaceStage(dt);
      if (this.stagePortal) this.updateStagePortal(dt);
      this.updateEffects(dt);
      this.updatePlayerProjectiles(dt);
      return;
    }

    // Fase 11 (Casa de Máquinas da Piscina): bombear água com mangueira + Guina rei das minas!
    if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      if (this.pumpRoomState.phase === 'pumping' || this.pumpRoomState.phase === 'portalReady') {
        this.updatePlayer(dt);
        this.player.x = this.pumpRoomState.phase === 'portalReady'
          ? Math.max(54, Math.min(this.logicalWidth - 54, this.player.x))
          : Math.max(360, Math.min(580, this.player.x));
      } else {
        this.player.vx = 0;
        this.player.facing = 1;
        if (this.player.actionTimer > 0) this.player.actionTimer = Math.max(0, this.player.actionTimer - dt);
      }
      this.cameraX = 0;
      this.updatePumpRoomStage(dt);
      if (this.stagePortal) this.updateStagePortal(dt);
      this.updateEffects(dt);
      return;
    }

    // Fase 11 (Procura Meu Gato!): chuva/trovões, fuga da Casa 23 e chegada da NPC Manu!
    if (this.stageConfig.isFindCatStage && this.findCatState) {
      const locked = this.findCatState.phase === 'catPicked' || this.findCatState.phase === 'reunited';
      if (!locked) {
        this.updatePlayer(dt);
      } else {
        this.player.vx = 0;
        if (this.player.actionTimer > 0) this.player.actionTimer = Math.max(0, this.player.actionTimer - dt);
      }
      this.updateFindCatStage(dt);
      if (this.stagePortal) {
        this.updateStagePortal(dt);
      }
      const targetCam = this.player.x - this.logicalWidth * 0.38;
      this.cameraX = Math.max(0, Math.min(this.stageConfig.worldWidth - this.logicalWidth, targetCam));
      for (const house of this.houses) {
        for (const npc of house.npcs || []) {
          if (npc.speechTimer > 0) npc.speechTimer = Math.max(0, npc.speechTimer - dt);
        }
      }
      this.updateEffects(dt);
      return;
    }

    // Cronômetro da fase de Entrega na Portaria
    if (this.stageConfig.isDeliveryStage && this.deliveryGoal && !this.deliveryGoal.collected) {
      const prevSec = Math.ceil(this.deliveryTimer);
      this.deliveryTimer = Math.max(0, this.deliveryTimer - dt);
      if (Math.ceil(this.deliveryTimer) !== prevSec) {
        this.emitHud();
      }

      // Pegar pacote automaticamente ao encostar nele na portaria
      if (Math.abs(this.player.x - this.deliveryGoal.packageX) <= 55) {
        this.collectDeliveryPackage();
        return;
      }

      if (this.deliveryTimer <= 0) {
        this.deliveryTimer = this.stageConfig.deliveryTimeLimit;
        this.handlePlayerHit();
        return;
      }
    }

    this.updatePlayer(dt);
    if (this.barMazola && this.barMazola.inside) {
      this.cameraX = 0;
      const barMaxW = Math.max(960, this.logicalWidth);
      this.player.x = Math.max(54, Math.min(barMaxW - 54, this.player.x));
    } else if (this.boss) {
      this.cameraX = 0;
      this.updateBoss(dt);
    } else {
      this.updateCamera();
      this.updateHousesAndNpcs(dt);
      this.updateEnemies(dt);
    }
    this.updateEffects(dt);
    this.updatePlayerProjectiles(dt);
    this.updateParticles(dt);

    if (this.equippedSlots[0] === 'ak47' && this.ak47Ammo > 0 && this.input.isAk47Held()) {
      this.triggerSlotWeapon(0);
    }
    if (this.equippedSlots[1] === 'ak47' && this.ak47Ammo > 0 && this.input.isSlot2Held()) {
      this.triggerSlotWeapon(1);
    }
  }

  updatePlayer(dt) {
    if (this.stageConfig.isRiverStage && !this.boss) {
      const dirX = this.input.getDirection();
      const dirY = this.input.getVerticalDirection();
      if (this.paddleBoostTimer > 0) {
        this.paddleBoostTimer = Math.max(0, this.paddleBoostTimer - dt);
      }
      const boost = this.paddleBoostTimer > 0 ? 1.65 : 1.0;
      const moveSpeedX = 240 * boost;
      const moveSpeedY = 185 * boost;

      this.player.vx = dirX * moveSpeedX + (dirX === 0 ? 32 : 0);
      this.player.vy = dirY * moveSpeedY;
      if (dirX !== 0) {
        this.player.facing = dirX;
      }
      this.player.walkCycle += dt * (this.paddleBoostTimer > 0 ? 18 : 9);

      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;
      this.player.x = Math.max(60, Math.min(this.stageConfig.worldWidth - 80, this.player.x));
      this.player.y = Math.max(275, Math.min(448, this.player.y));

      // Colisão física suave com as pedras de obstáculo no rio (precisa desviar!)
      for (const rock of this.riverRocks) {
        const dx = this.player.x - rock.x;
        const dy = this.player.y - rock.y;
        const minX = rock.rx + 36;
        const minY = rock.ry + 16;
        if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
          if (Math.abs(dx) / minX > Math.abs(dy) / minY) {
            this.player.x = rock.x + (dx >= 0 ? minX : -minX);
          } else {
            this.player.y = rock.y + (dy >= 0 ? minY : -minY);
          }
        }
      }

      // Atualiza patos de rio pacíficos (fazem "Quá quá!" quando o caiaque passa perto)
      for (const duck of this.riverDucks) {
        duck.x += duck.vx * dt;
        duck.phase += dt * 5;
        if (duck.x < 80) duck.vx = Math.abs(duck.vx);
        if (duck.x > this.stageConfig.worldWidth - 80) duck.vx = -Math.abs(duck.vx);
        if (duck.quackTimer > 0) duck.quackTimer = Math.max(0, duck.quackTimer - dt);
        if (duck.quackCooldown > 0) duck.quackCooldown = Math.max(0, duck.quackCooldown - dt);

        const duckDist = Math.hypot(this.player.x - duck.x, this.player.y - duck.y);
        if (duck.quackCooldown <= 0 && duckDist <= 180) {
          duck.quackTimer = 1.6;
          duck.quackCooldown = 6.5;
          if (this.duckSfxCooldown <= 0) {
            const prox = Math.max(0, 1 - duckDist / 180);
            const duckVol = 0.22 + prox * 0.22;
            const duckPan = Math.max(-0.8, Math.min(0.8, (duck.x - this.player.x) / 220));
            this.duckSfxCooldown = 6.5;
            this.audio.playSfx('sfx-patos', duckVol, duckPan);
          }
        }
      }

      // Barquinho com motor de popa que passa de vez em quando cumprimentando o Pirulito
      if (!this.riverMotorboat) {
        this.riverMotorboatTimer -= dt;
        if (this.riverMotorboatTimer <= 0) {
          const dir = this.riverMotorboatDir;
          this.riverMotorboatDir = -dir;
          const startX = dir < 0 ? this.cameraX + this.logicalWidth + 130 : this.cameraX - 130;
          // Escolhe uma faixa no rio ao lado do Pirulito para passar bonito sem atrapalhar
          const targetY = this.player.y > 360 ? 295 + Math.random() * 35 : 395 + Math.random() * 35;
          this.riverMotorboat = {
            x: startX,
            y: targetY,
            vx: dir * (165 + Math.random() * 25),
            phase: Math.random() * Math.PI * 2,
            greeted: false,
            speechTimer: 0
          };
        }
      } else {
        const boat = this.riverMotorboat;
        boat.x += boat.vx * dt;
        boat.phase += dt * 5.2;
        if (boat.speechTimer > 0) {
          boat.speechTimer = Math.max(0, boat.speechTimer - dt);
        }

        if (!boat.greeted && Math.abs(boat.x - this.player.x) <= 185) {
          boat.greeted = true;
          boat.speechTimer = 3.4;
          this.audio.playNpcVoice('barqueiro');
        }

        const outRight = boat.vx > 0 && boat.x > this.cameraX + this.logicalWidth + 200;
        const outLeft = boat.vx < 0 && boat.x < this.cameraX - 200;
        if (outRight || outLeft) {
          this.riverMotorboat = null;
          this.riverMotorboatTimer = 13 + Math.random() * 6;
        }
      }

      if (this.player.actionTimer > 0) {
        this.player.actionTimer = Math.max(0, this.player.actionTimer - dt);
        if (this.player.actionTimer === 0) this.player.actionType = null;
      }
      if (this.player.invulnTimer > 0) {
        this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
      }
      if (this.stagePortal) {
        this.updateStagePortal(dt);
      }
      return;
    }

    const dir = this.input.getDirection();
    const vertDir = this.input.getVerticalDirection();
    this.player.lookingUp = vertDir < 0;
    this.player.lookingDown = vertDir > 0;

    // Quando o Tanque de Guerra está equipado, o canhão aponta para TODAS as direções seguindo joystick/setas/Xbox!
    const isDrivingTank = Boolean(
      this.equippedSlots &&
      this.equippedSlots.includes('warTank') &&
      (this.inventory.weapons.warTank?.ammo || 0) > 0
    );
    if (isDrivingTank) {
      const analog = this.input.getJoystickState()?.analog;
      if (analog && analog.active && Math.hypot(analog.nx, analog.ny) > 0.25) {
        this.player.tankTurretAngle = Math.atan2(analog.ny, analog.nx);
      } else if (dir !== 0 || vertDir !== 0) {
        this.player.tankTurretAngle = Math.atan2(vertDir, dir);
      } else if (typeof this.player.tankTurretAngle !== 'number') {
        this.player.tankTurretAngle = this.player.facing >= 0 ? 0 : Math.PI;
      }
    }
    const isStoned = (this.player.stonedTimer || 0) > 0;
    const isBroomFlying = (this.player.broomFlyTimer || 0) > 0;

    if (isBroomFlying) {
      // Voo livre 2D na Vassoura de Bruxa (10 segundos)!
      const dirY = this.input.getVerticalDirection();
      const flySpeedX = isStoned ? 240 : 430;
      const flySpeedY = isStoned ? 180 : 290;
      this.player.vx = dir * flySpeedX;
      this.player.vy = dirY * flySpeedY;
      if (dir !== 0) {
        this.player.facing = dir;
        this.player.walkCycle += dt * 8;
      }
      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;
      this.player.y = Math.max(115, Math.min(GROUND_Y - 12, this.player.y));
      this.player.onGround = false;
    } else {
      const baseMoveSpeed =
        this.equippedOutfit && this.equippedOutfit.vehicle === 'electricScooter'
          ? 510
          : this.equippedOutfit && this.equippedOutfit.shoes === 'rollerSkates'
            ? 390
            : 275;
      const moveSpeed = isStoned
        ? baseMoveSpeed * (0.54 + Math.sin(this.elapsedTime * 5.2) * 0.08)
        : baseMoveSpeed;
      this.player.vx = dir * moveSpeed;

      if (dir !== 0) {
        this.player.facing = dir;
        this.player.walkCycle += dt * (isStoned ? 4.6 : 11);
      } else {
        this.stepSoundTimer = 0.08;
      }

      // Física vertical (mais lenta e flutuante quando Pirulito usa Cigarro de Chocolate!)
      this.player.vy += (isStoned ? 840 : 1380) * dt;
      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;

      if (this.player.y >= GROUND_Y) {
        this.player.y = GROUND_Y;
        this.player.vy = 0;
        this.player.onGround = true;
      }
    }

    // Limites da rua ou da arena do chefão
    const minX = 48;
    let maxX = this.boss ? this.logicalWidth - 48 : this.stageConfig.worldWidth - 60;
    if (this.ironGate && !this.boss) {
      if (this.gateLockedWarnCooldown > 0) {
        this.gateLockedWarnCooldown = Math.max(0, this.gateLockedWarnCooldown - dt);
      }
      if (this.ironGate.unlockingTimer > 0) {
        // Animação do Pirulito girando a chave no cadeado do Portão de Ferro!
        this.ironGate.unlockingTimer = Math.max(0, this.ironGate.unlockingTimer - dt);
        this.player.facing = 1;
        this.player.vx = 0;
        this.player.x = this.ironGate.x - 30;
        if (this.ironGate.unlockingTimer === 0) {
          if (this.mpRoom && this.mpRoom.inGame) {
            this.openIronGateForRoom(false);
          } else {
            this.player.hasGateKey = false;
            this.ironGate.isOpen = true;
            this.audio.playStageClear();
            this.floatingEffects.push({
              type: 'text',
              x: this.ironGate.x,
              y: GROUND_Y - 140,
              text: this.barMazola
                ? '🔓 PORTÃO ABERTO! Bar do Mazola liberado à frente! ➡'
                : '🔓 CADEADO ABERTO! Passe pelo portão! ➡',
              color: '#4ade80',
              timer: 2.2,
              maxTimer: 2.2
            });
          }
        }
      } else if (this.ironGate.isOpen) {
        this.ironGate.openProgress = Math.min(1, this.ironGate.openProgress + dt * 1.4);
      } else {
        if (
          this.mpRoom &&
          this.mpRoom.inGame &&
          !this.stageConfig.isFindLuaStage &&
          this.houses &&
          this.houses.length > 0 &&
          this.houses.every((h) => h.collected)
        ) {
          this.openIronGateForRoom(false);
        }
        const gateStopX = this.ironGate.x - 28;
        if (this.player.x >= gateStopX - 6 && this.player.hasGateKey) {
          // Chegou no portão com a chave na mão -> inicia animação abrindo o cadeado!
          this.ironGate.unlockingTimer = 1.05;
          this.player.actionType = 'unlockGate';
          this.player.actionTimer = 1.05;
          this.player.facing = 1;
          this.player.x = this.ironGate.x - 30;
          this.audio.playPositionalSfx('sfx-cadeado', this.ironGate.x, this.player.x, { maxVolume: 0.65, minVolume: 0.15, maxDist: 700 });
        } else if (this.player.x >= gateStopX && this.player.vx > 0 && this.gateLockedWarnCooldown <= 0) {
          this.gateLockedWarnCooldown = 1.6;
          this.audio.playLockerError();
          const left = this.houses.filter((h) => !h.collected).length;
          this.floatingEffects.push({
            type: 'text',
            x: this.ironGate.x - 24,
            y: GROUND_Y - 135,
            text: this.stageConfig.isFindLuaStage
              ? '🔒 Portão fechado! Ajude o Hiago a pegar a Lua primeiro!'
              : `🔒 Portão fechado! Faltam ${left} lixeira(s)!`,
            color: '#fde047',
            timer: 1.5,
            maxTimer: 1.5
          });
        }
        maxX = Math.min(maxX, gateStopX);
      }
    }
    this.player.x = Math.max(minX, Math.min(maxX, this.player.x));

    // Fase 10 (A Procura da Lua): atualiza Lua, Hiago acompanhante, Crianças jogando bola, balões e pássaros
    if (this.stageConfig.isFindLuaStage && this.findLuaState && !this.boss && !(this.barMazola && this.barMazola.inside)) {
      this.updateFindLuaStage(dt);
    }

    // Ao abrir o Portão de Ferro: Fases 1, 2, 3 (Inverno), 4 (Halloween) e 10 (Procura da Lua) abrem o Portal de Abdução no final da rua!
    if (this.ironGate && this.ironGate.isOpen && !this.boss) {
      if ([1, 2, 3, 4, 10].includes(this.stageConfig.stageNumber) && !this.ironGate.passed) {
        if (!this.stagePortal) {
          this.spawnStagePortal(this.stageConfig.worldWidth - 110, 138);
        }
        this.updateStagePortal(dt);
      } else if (!this.ironGate.passed) {
        const passX = this.barMazola ? this.stageConfig.worldWidth - 82 : this.ironGate.x + 26;
        if (this.player.x >= passX) {
          this.ironGate.passed = true;
          if (this.stageConfig.bossType) {
            this.triggerPedroBeforeBoss();
          } else {
            this.completeStage();
          }
          return;
        }
      }
    }
    if (this.stagePortal) {
      this.updateStagePortal(dt);
    }

    // Fase 7 (Trilha de Bike): obstáculos (buracos e pedras -> 3 batidas amassa a roda e volta do início) + corujas pacíficas
    if (this.stageConfig.isBikeStage && !this.boss) {
      if (this.bikeObstacleCooldown > 0) {
        this.bikeObstacleCooldown = Math.max(0, this.bikeObstacleCooldown - dt);
      }

      if (this.bikeBentResetTimer > 0) {
        this.player.vx = 0;
        this.bikeBentResetTimer -= dt;
        if (this.bikeBentResetTimer <= 0) {
          this.loadStage(this.stageNumber, false);
        }
        return;
      }

      if (this.player.onGround && this.bikeObstacleCooldown <= 0) {
        for (const obs of this.forestObstacles) {
          if (Math.abs(this.player.x - obs.x) < 26) {
            this.bikeWheelHits += 1;
            this.bikeObstacleCooldown = 1.2;
            this.hitFlashTimer = 0.35;
            this.audio.playHit();

            if (this.bikeWheelHits >= 3) {
              this.bikeBentResetTimer = 1.65;
              this.player.vx = 0;
              this.floatingEffects.push({
                type: 'text',
                x: this.player.x,
                y: this.player.y - 122,
                text: '💥 RODA AMASSOU (3/3)! Voltando do início!',
                color: '#fca5a5',
                timer: 1.6,
                maxTimer: 1.6
              });
            } else {
              this.floatingEffects.push({
                type: 'text',
                x: this.player.x,
                y: this.player.y - 118,
                text: `⚠️ ${obs.type === 'hole' ? 'Buraco' : 'Pedra'}! Roda ${this.bikeWheelHits}/3`,
                color: '#fde047',
                timer: 1.2,
                maxTimer: 1.2
              });
            }
            return;
          }
        }
      }

      for (const owl of this.forestOwls) {
        if (owl.hootTimer > 0) owl.hootTimer = Math.max(0, owl.hootTimer - dt);
        if (owl.hootCooldown > 0) owl.hootCooldown = Math.max(0, owl.hootCooldown - dt);
        const owlDist = Math.abs(this.player.x - owl.x);
        if (owl.hootCooldown <= 0 && owlDist <= 520) {
          owl.hootTimer = 1.8;
          owl.hootCooldown = 5.5;
          const proximity = Math.max(0, 1 - owlDist / 520);
          const owlVol = 0.10 + proximity * proximity * 0.52;
          const owlPan = Math.max(-0.85, Math.min(0.85, (owl.x - this.player.x) / 420));
          this.audio.playSfx('sfx-coruja', owlVol, owlPan);
        }
        // Coruja solta cocô periodicamente quando está próxima da tela
        if (Math.abs(this.player.x - owl.x) <= 520) {
          owl.poopCooldown -= dt;
          if (owl.poopCooldown <= 0) {
            owl.poopCooldown = 2.6 + Math.random() * 3.2;
            this.owlDroppings.push({
              x: owl.x,
              y: owl.y + 16,
              vy: 95
            });
          }
        }
      }

      // Atualiza os cocôs caindo das corujas (se cair na cabeça do Pirulito, perde 1 vida!)
      for (let i = this.owlDroppings.length - 1; i >= 0; i -= 1) {
        const drop = this.owlDroppings[i];
        drop.vy += 320 * dt;
        drop.y += drop.vy * dt;

        if (this.player.invulnTimer <= 0) {
          const dx = Math.abs(drop.x - this.player.x);
          const dy = Math.abs(drop.y - (this.player.y - 78));
          if (dx < 26 && dy < 34) {
            this.owlDroppings.splice(i, 1);
            this.floatingEffects.push({
              type: 'text',
              x: this.player.x,
              y: this.player.y - 135,
              text: '💩 Eca! Cocô de coruja!',
              color: '#fef08a',
              timer: 1.3,
              maxTimer: 1.3
            });
            this.handlePlayerHit();
            return;
          }
        }

        if (drop.y >= GROUND_Y + 4) {
          this.owlDroppings.splice(i, 1);
        }
      }
    }

    if (this.player.beerThrowTimer > 0) {
      this.player.beerThrowTimer = Math.max(0, this.player.beerThrowTimer - dt);
      if (this.player.beerThrowTimer === 0) {
        this.throwBeerCan();
      }
    }
    if (this.player.snackThrowTimer > 0) {
      this.player.snackThrowTimer = Math.max(0, this.player.snackThrowTimer - dt);
      if (this.player.snackThrowTimer === 0) {
        this.throwSnackBag();
      }
    }
    if (this.player.actionTimer > 0) {
      this.player.actionTimer = Math.max(0, this.player.actionTimer - dt);
      if (this.player.actionTimer === 0) {
        this.player.actionType = null;
      }
    }
    if (this.player.talkTimer > 0) {
      this.player.talkTimer = Math.max(0, this.player.talkTimer - dt);
    }
    if (this.player.eyesClosedTimer > 0) {
      this.player.eyesClosedTimer = Math.max(0, this.player.eyesClosedTimer - dt);
    }
    if (this.player.invulnTimer > 0) {
      this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    }
  }

  updateCamera() {
    const targetX = this.player.x - this.logicalWidth * 0.36;
    const maxCamera = Math.max(0, this.stageConfig.worldWidth - this.logicalWidth);
    this.cameraX += (Math.max(0, Math.min(maxCamera, targetX)) - this.cameraX) * 0.14;
  }

  updateHousesAndNpcs(dt) {
    for (const house of this.houses) {
      if (house.cleanFlash > 0) {
        house.cleanFlash = Math.max(0, house.cleanFlash - dt * 1.4);
      }
      for (const npc of house.npcs || []) {
        if (npc.beerCooldown > 0) {
          npc.beerCooldown = Math.max(0, npc.beerCooldown - dt);
        }
        if (npc.snackCooldown > 0) {
          npc.snackCooldown = Math.max(0, npc.snackCooldown - dt);
        }
        if (npc.disgustTimer > 0) {
          npc.disgustTimer = Math.max(0, npc.disgustTimer - dt);
        }
        if (npc.kissTimer > 0) {
          npc.kissTimer = Math.max(0, npc.kissTimer - dt);
        }
        if (npc.drinkTimer > 0) {
          npc.drinkTimer = Math.max(0, npc.drinkTimer - dt);
        }
        if (npc.purrTimer > 0) {
          npc.purrTimer = Math.max(0, npc.purrTimer - dt);
        }
        if (npc.angryTimer > 0) {
          npc.angryTimer = Math.max(0, npc.angryTimer - dt);
        }
        if (npc.speechTimer > 0) {
          npc.speechTimer = Math.max(0, npc.speechTimer - dt);
        }
        if (npc.laughTimer > 0) {
          npc.laughTimer = Math.max(0, npc.laughTimer - dt);
        }
        if (npc.laughCooldown > 0) {
          npc.laughCooldown = Math.max(0, npc.laughCooldown - dt);
        }

        // Se o jogador andar para frente ou para trás até o NPC sumir da tela, zera cliques e permite falar novamente no 1º clique!
        const isOffScreen = npc.x < this.cameraX - 65 || npc.x > this.cameraX + this.logicalWidth + 65;
        if (isOffScreen && (npc.clickedThisVisit || npc.secretClicks > 0 || (npc.isCat && this.cat24Clicks > 0))) {
          npc.clickedThisVisit = false;
          npc.secretClicks = 0;
          if (npc.isCat) {
            this.cat24Clicks = 0;
          }
        }

        const dist = Math.abs(this.player.x - npc.x);
        // Hiago fala na primeira vez que Pirulito passa na frente dele (Guina só fala quando clicar em cima dele!)
        if (npc.name === 'Hiago' && !npc.spokenOnce && dist < 135) {
          npc.spokenOnce = true;
          npc.speechText = 'Cadê a barriguinha da Lua?';
          npc.speechTimer = 3.2;
          npc.laughTimer = 0;
          npc.laughCooldown = 7.0;
          this.audio.playNpcVoice('hiago');
        } else if (dist < 105 && npc.laughCooldown <= 0 && npc.speechTimer <= 0 && !(npc.drinkTimer > 0)) {
          npc.laughTimer = 1.9;
          npc.laughCooldown = 7.0;
          this.audio.playNpcLaugh();
        }
      }
    }
  }

  updateEnemies(dt) {
    const activeCount = this.enemies.filter((e) => e.state === 'active').length;
    const pastIronGate = Boolean(this.ironGate && this.player.x >= this.ironGate.x - 10);
    this.spawnTimer -= dt;
    if (!this.houseCleaned && !pastIronGate && this.spawnTimer <= 0 && activeCount < this.stageConfig.maxEnemies) {
      const maxAllowedSpawnX = this.ironGate ? this.ironGate.x - 45 : this.stageConfig.worldWidth - 60;
      const spawnRight = this.cameraX + this.logicalWidth + 90;
      const spawnLeft = this.cameraX - 90;
      let spawnX = spawnRight;
      if (spawnRight > maxAllowedSpawnX) {
        spawnX = Math.max(80, Math.min(maxAllowedSpawnX, spawnLeft));
      }
      if (spawnX <= maxAllowedSpawnX) {
        this.spawnEnemyAt(spawnX);
      }
      this.spawnTimer = this.stageConfig.spawnInterval;
    }

    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const e = this.enemies[i];
      e.animPhase += dt * 7.5;
      if (e.tapHighlight > 0) e.tapHighlight = Math.max(0, e.tapHighlight - dt);

      if (e.state === 'active') {
        if (this.isMpGuest() && typeof e.targetX === 'number') {
          const blend = Math.min(1, dt * 15);
          e.x += (e.targetX - e.x) * blend;
          if (typeof e.targetY === 'number') {
            e.y += (e.targetY - e.y) * blend;
          }
        } else {
          e.x += e.vx * dt;
        }
        // Depois do Portão de Ferro não pode haver nenhum inimigo!
        if (this.ironGate && e.x >= this.ironGate.x - 24) {
          e.x = this.ironGate.x - 24;
          e.vx = -Math.abs(e.vx || 95);
        }
        if (e.type === 'ball') {
          e.y = GROUND_Y - Math.abs(Math.sin(e.animPhase * 1.1)) * 26;
          if (e.x < this.cameraX - 120) {
            this.enemies.splice(i, 1);
            continue;
          }
        } else if (e.type === 'kidBike') {
          if (e.x < this.cameraX - 140) {
            this.enemies.splice(i, 1);
            continue;
          }
        } else if (e.type === 'alligator' || e.type === 'snake') {
          if (e.x < 40) {
            e.x = 40;
            e.vx = Math.abs(e.vx);
          } else if (e.x > this.stageConfig.worldWidth - 40) {
            e.x = this.stageConfig.worldWidth - 40;
            e.vx = -Math.abs(e.vx);
          }
          // Colisão 2D (x e y) no rio
          if (this.player.invulnTimer <= 0) {
            const dx = Math.abs(this.player.x - e.x);
            const dy = Math.abs(this.player.y - e.y);
            if (dx < (e.width * 0.45 + 30) && dy < 28) {
              this.handlePlayerHit();
              return;
            }
          }
          continue;
        } else if (e.type === 'bat') {
          // Morcego voa no alto e mergulha em cima do Pirulito quando ele chega perto!
          const distToPlayer = Math.abs(this.player.x - e.x);
          if (distToPlayer < 260) {
            e.swooping = true;
          }
          if (e.swooping) {
            const targetX = this.player.x;
            const targetY = this.player.y - 46;
            const dx = targetX - e.x;
            const dy = targetY - e.y;
            const d = Math.max(1, Math.hypot(dx, dy));
            const swoopSpeed = 168;
            e.vx = (dx / d) * swoopSpeed;
            e.y += (dy / d) * swoopSpeed * dt;
          } else {
            e.y = (e.baseY || 240) + Math.sin(e.animPhase * 1.4) * 18;
          }
          if (e.x < 50) {
            e.x = 50;
            e.vx = Math.abs(e.vx);
          } else if (e.x > this.stageConfig.worldWidth - 50) {
            e.x = this.stageConfig.worldWidth - 50;
            e.vx = -Math.abs(e.vx);
          }
        } else if (e.type === 'cow') {
          const leftBound = Math.max(80, (e.homeX || e.x) - 140);
          const rightBound = Math.min(this.stageConfig.worldWidth - 260, (e.homeX || e.x) + 140);
          if (e.x <= leftBound) {
            e.x = leftBound;
            e.vx = Math.abs(e.vx);
          } else if (e.x >= rightBound) {
            e.x = rightBound;
            e.vx = -Math.abs(e.vx);
          }
        } else if (e.x < 50) {
          e.x = 50;
          e.vx = Math.abs(e.vx);
        } else if (e.x > this.stageConfig.worldWidth - 50) {
          e.x = this.stageConfig.worldWidth - 50;
          e.vx = -Math.abs(e.vx);
        }

        // Colisão com Pirulito
        if (e.stealTimer > 0) {
          e.stealTimer = Math.max(0, e.stealTimer - dt);
          if (e.stealTimer === 0) {
            const normalSpd = e.baseSpeed || this.stageConfig.enemyBaseSpeed || 105;
            e.vx = Math.sign(e.vx || 1) * normalSpd;
          }
        }

        // Pular em cima da Capivara ou do Rato-Aranha (estilo Mario): derrota e dá rebote sem perder vida!
        if ((e.type === 'capybara' || e.type === 'spiderRat') && !this.player.onGround && this.player.vy > 0) {
          const dxStomp = Math.abs(this.player.x - e.x);
          const playerBottom = this.player.y;
          const capTop = e.y - e.height;
          if (dxStomp < (this.player.width + e.width) * 0.45 && playerBottom >= capTop - 8 && playerBottom <= e.y - e.height * 0.22) {
            if (e.type === 'spiderRat') {
              this.defeatHouseEnemy(e);
              this.player.vy = -440;
              this.player.onGround = false;
              continue;
            }
            this.finishEnemyConversion(e);
            this.player.vy = -410;
            this.audio.playJump();
            continue;
          }
        }

        if (this.player.invulnTimer <= 0) {
          const dx = Math.abs(this.player.x - e.x);
          const playerBottom = this.player.y;
          const enemyTop = e.y - e.height + 10;
          if (dx < (this.player.width + e.width) * 0.36 && playerBottom > enemyTop) {
            if (e.type === 'thief') {
              e.stealTimer = 2.0;
              e.hasStolenWallet = true;
              const escapeDir = e.x >= this.player.x ? 1 : -1;
              const baseSpd = e.baseSpeed || this.stageConfig.enemyBaseSpeed || 105;
              e.vx = escapeDir * Math.min(185, baseSpd * 1.32);
              this.floatingEffects.push({
                type: 'walletSteal',
                x: this.player.x,
                y: this.player.y - 36,
                startX: this.player.x,
                startY: this.player.y - 36,
                targetX: e.x + escapeDir * 36,
                targetY: e.y - 78,
                timer: 0.72,
                maxTimer: 0.72
              });
              this.audio.playPositionalSfx('ladrao', e.x, this.player.x, { maxVolume: 0.62, minVolume: 0.1, maxDist: 900 });
              this.floatingEffects.push({
                type: 'text',
                x: e.x,
                y: e.y - 96,
                text: '😈 Peguei!',
                color: '#fde047',
                timer: 1.2,
                maxTimer: 1.2
              });
              if (!e.isGangster) {
                this.pendingThiefVoiceTimer = 0.55;
              }
            } else if (e.type === 'capybara') {
              this.player.talkTimer = 1.4;
              this.player.eyesClosedTimer = 1.4;
              this.audio.playNpcVoice('pirulito-sai', (d) => {
                this.player.talkTimer = d;
                this.player.eyesClosedTimer = d;
              }, true);
              this.floatingEffects.push({
                type: 'text',
                x: this.player.x,
                y: this.player.y - 118,
                text: '🗣️ Sai!!!!',
                color: '#fde047',
                timer: 1.6,
                maxTimer: 1.6
              });
            }
            this.handlePlayerHit();
            return;
          }
        }
      } else if (e.state === 'stopped' || e.state === 'defeatedRiver') {
        e.effectTimer -= dt;
        if (e.effectTimer <= 0) {
          this.enemies.splice(i, 1);
        }
      } else if (e.state === 'fleeing') {
        e.x += e.vx * dt;
        e.x = Math.max(50, Math.min(this.stageConfig.worldWidth - 50, e.x));
        e.effectTimer -= dt;
        if (e.effectTimer <= 0) {
          e.state = 'fainted';
          e.vx = 0;
          e.effectTimer = 0.75;
        }
      } else if (e.state === 'fainted') {
        e.effectTimer -= dt;
        if (e.effectTimer <= 0) {
          this.finishEnemyConversion(e);
        }
      } else if (e.state === 'soulRising') {
        e.effectTimer += dt;
        e.y += e.vy * dt;
        e.x += Math.sin(e.effectTimer * 7) * 26 * dt;
        if (e.y < -110 || e.effectTimer > 1.85) {
          this.enemies.splice(i, 1);
        }
      } else if (e.state === 'angel') {
        e.effectTimer += dt;
        e.y += e.vy * dt;
        e.x += Math.sin(e.effectTimer * 6) * 28 * dt;
        if (e.y < -120) {
          this.enemies.splice(i, 1);
        }
      } else if (e.state === 'devil') {
        e.effectTimer += dt;
        e.y += e.vy * dt;
        if (e.effectTimer > 1.35) {
          this.enemies.splice(i, 1);
        }
      }
    }
  }

  updateBoss(dt) {
    const b = this.boss;
    if (!b) return;
    b.animPhase += dt * 9;

    if (b.id === 'mingal') {
      this.updateMingalBoss(dt);
      return;
    }

    if (b.defeated) {
      b.deathAnimTimer = (b.deathAnimTimer || 0) + dt;
      if (this.sewerCritters.length > 0) {
        this.updateSewerCritters(dt);
      }
      if (this.milenaRescue) {
        this.updateMilenaRescue(dt);
        if (this.milenaRescue.state === 'kissing' && this.milenaRescue.kissTimer <= 0) {
          this.milenaRescue = null;
          this.sewerCritters = [];
          this.bossProjectiles = [];
          if (!this.stagePortal) {
            this.spawnStagePortal(this.logicalWidth / 2, 138, 'completeStage');
          }
        }
      } else if (this.rodolfo) {
        this.updateRodolfo(dt);
        if (this.rodolfo.state === 'hugging' && this.rodolfo.hugTimer <= 0) {
          this.rodolfo = null;
          this.bossProjectiles = [];
          if (!this.stagePortal) {
            this.spawnStagePortal(this.logicalWidth / 2, 138, 'completeStage');
          }
        }
      } else {
        b.defeatTimer -= dt;
        if (b.defeatTimer <= 0) {
          if (!this.stagePortal) {
            this.spawnStagePortal(this.logicalWidth / 2, 138, 'completeStage');
          }
        }
      }
      return;
    }

    if (this.rodolfo) {
      this.updateRodolfo(dt);
    }
    if (this.milenaRescue) {
      this.updateMilenaRescue(dt);
    }
    if (this.sewerCritters.length > 0) {
      this.updateSewerCritters(dt);
    }

    if (b.introTimer > 0) {
      b.introTimer = Math.max(0, b.introTimer - dt);
      return;
    }

    if (b.hurtTimer > 0) {
      b.hurtTimer = Math.max(0, b.hurtTimer - dt);
    }

    // No multiplayer, o Líder (Host) controla o único Chefão; convidados recebem posição/projéteis via mp:worldSync e checam apenas colisão local!
    if (this.isMpGuest()) {
      if (this.player.invulnTimer <= 0 && !this.isSpectating) {
        const dxB = Math.abs(this.player.x - b.x);
        const dyB = Math.abs(this.player.y - b.y);
        if (dxB < 46 && dyB < 58) {
          this.handlePlayerHit();
          return;
        }
        for (const bp of this.bossProjectiles || []) {
          if (Math.hypot(this.player.x - bp.x, this.player.y - 44 - bp.y) < (bp.radius || 14) + 22) {
            this.handlePlayerHit();
            return;
          }
        }
      }
      return;
    }

    // Movimento na arena
    b.x += b.vx * dt;
    b.facing = b.id === 'tomtom' ? (this.player.x < b.x ? -1 : 1) : b.vx >= 0 ? 1 : -1;

    const minX = b.id === 'tomtom' ? Math.min(260, this.logicalWidth * 0.35) : 56;
    const maxX = this.logicalWidth - 56;
    if (b.x <= minX) {
      b.x = minX;
      b.vx = Math.abs(b.vx);
    } else if (b.x >= maxX) {
      b.x = maxX;
      b.vx = -Math.abs(b.vx);
    }

    // TomTom joga canecas de cloro, Barba joga ferramentas, Urso joga potes de mel e Rato-Aranha joga bolinhas de teia!
    if (b.id === 'tomtom' || b.id === 'barba' || b.id === 'pinkScarfBear' || b.id === 'spiderRat') {
      if (typeof b.throwCooldown !== 'number') {
        b.throwCooldown = 1.5;
      }
      b.throwCooldown -= dt;
      if (b.throwCooldown <= 0) {
        const dir = this.player.x < b.x ? -1 : 1;
        const kind =
          b.id === 'spiderRat'
            ? 'webBall'
            : b.id === 'barba'
              ? Math.random() < 0.5
                ? 'wrench'
                : 'hammer'
              : b.id === 'pinkScarfBear'
                ? 'honeyPot'
                : 'chlorineMug';
        const speed = b.id === 'spiderRat' ? 280 : b.id === 'pinkScarfBear' ? 275 : b.id === 'barba' ? 265 : 250;
        this.bossProjectiles.push({
          kind,
          x: b.x + dir * 24,
          y: GROUND_Y - 26,
          vx: dir * (speed + Math.min(this.stageConfig.cycleIndex, 6) * 18),
          rotation: 0
        });
        b.throwCooldown = Math.max(1.15, (b.id === 'pinkScarfBear' ? 1.95 : 2.1) - (5 - b.hp) * 0.14);
      }

      for (let i = this.bossProjectiles.length - 1; i >= 0; i -= 1) {
        const p = this.bossProjectiles[i];
        p.x += p.vx * dt;
        p.rotation += dt * (p.kind === 'honeyPot' ? 11 : 10);

        if (p.x < -40 || p.x > this.logicalWidth + 40) {
          this.bossProjectiles.splice(i, 1);
          continue;
        }

        if (this.player.invulnTimer <= 0) {
          const dx = Math.abs(this.player.x - p.x);
          const dy = Math.abs((this.player.y - 26) - p.y);
          if (dx < 28 && dy < 30) {
            this.bossProjectiles.splice(i, 1);
            this.handlePlayerHit();
            return;
          }
        }
      }
    }

    // Saltos ocasionais do Chefão
    b.jumpCooldown -= dt;
    if (b.jumpCooldown <= 0 && b.y >= GROUND_Y) {
      b.vy = -440;
      b.jumpCooldown = 2.0 + Math.random() * 1.4;
    }

    b.vy += 1280 * dt;
    b.y += b.vy * dt;
    if (b.y >= GROUND_Y) {
      b.y = GROUND_Y;
      b.vy = 0;
    }

    // Colisão Chefão <-> Pirulito
    if (this.player.invulnTimer <= 0 && b.hurtTimer <= 0) {
      const dx = Math.abs(this.player.x - b.x);
      const dy = Math.abs(this.player.y - b.y);
      if (dx < 42 && dy < 68) {
        this.handlePlayerHit();
      }
    }
  }

  updateRodolfo(dt) {
    const r = this.rodolfo;
    if (!r) return;

    if (r.state === 'cheering') {
      r.cheerToggleTimer -= dt;
      if (r.cheerToggleTimer <= 0) {
        r.cheerIndex = (r.cheerIndex + 1) % 2;
        r.speechText = r.cheerIndex === 0 ? 'Pega ele, Pirulito!!' : 'Acaba com ele!!';
        r.cheerToggleTimer = 2.4;
      }
    } else if (r.state === 'runningToHug') {
      const targetX = this.player.x + (this.player.x > this.logicalWidth / 2 ? -24 : 24);
      const targetY = GROUND_Y;
      const dx = targetX - r.x;
      const dy = targetY - r.y;
      const dist = Math.hypot(dx, dy);
      const speed = 260;

      if (dist <= speed * dt + 6) {
        r.x = targetX;
        r.y = targetY;
        r.state = 'hugging';
        r.hugTimer = 3.8;
        r.speechText = 'Obrigado, Pirulito! Agora eu posso usar minha piscina!';
        this.audio.playNpcVoice('rodolfo-finalpiscina', (d) => {
          r.hugTimer = Math.max(3.2, d + 0.5);
        });
      } else {
        r.x += (dx / dist) * speed * dt;
        r.y += (dy / dist) * speed * dt;
        r.walkCycle += dt * 13;
      }
    } else if (r.state === 'hugging') {
      r.hugTimer = Math.max(0, r.hugTimer - dt);
    }
  }

  updateSewerCritters(dt) {
    for (const c of this.sewerCritters) {
      if (c.kind === 'frog') {
        c.jumpTimer -= dt;
        if (c.jumpTimer <= 0 && c.y >= GROUND_Y + 6) {
          c.vy = -210;
          c.vx = (Math.random() < 0.5 ? -1 : 1) * 42;
          c.facing = c.vx >= 0 ? 1 : -1;
          c.jumpTimer = 2.0 + Math.random() * 2.4;
        }
        c.vy += 760 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.y >= GROUND_Y + 6) {
          c.y = GROUND_Y + 6;
          c.vy = 0;
          c.vx = 0;
        }
        c.x = Math.max(150, Math.min(this.logicalWidth - 110, c.x));
      } else if (c.kind === 'rat') {
        if (!c.active) {
          c.cooldown -= dt;
          if (c.cooldown <= 0) {
            const fromLeft = Math.random() < 0.5;
            c.x = fromLeft ? -50 : this.logicalWidth + 50;
            c.vx = fromLeft ? 135 : -135;
            c.active = true;
            if (this.ratSfxCooldown <= 0) {
              this.ratSfxCooldown = 3.5;
              this.audio.playSfx('sfx-ratos', 0.32, fromLeft ? -0.6 : 0.6);
            }
          }
        } else {
          c.x += c.vx * dt;
          if ((c.vx > 0 && c.x > this.logicalWidth + 70) || (c.vx < 0 && c.x < -70)) {
            c.active = false;
            c.cooldown = 4.5 + Math.random() * 4.5;
          }
        }
      }
    }
  }

  updateMilenaRescue(dt) {
    const m = this.milenaRescue;
    if (!m) return;

    // Atualiza pedaços de corda caindo após arrebentar
    for (let i = m.ropePieces.length - 1; i >= 0; i -= 1) {
      const rp = m.ropePieces[i];
      rp.x += rp.vx * dt;
      rp.y += rp.vy * dt;
      rp.vy += 620 * dt;
      rp.rot += rp.vrot * dt;
      rp.life -= dt;
      if (rp.life <= 0) m.ropePieces.splice(i, 1);
    }

    if (m.state === 'tied') {
      m.cheerToggleTimer -= dt;
      if (m.cheerToggleTimer <= 0) {
        m.cheerIndex = (m.cheerIndex + 1) % 3;
        m.speechText =
          m.cheerIndex === 0
            ? 'Pirulito, me salva!! 😰'
            : m.cheerIndex === 1
              ? 'Acaba com o Rato-Aranha!! 💪'
              : 'Cuidado com as teias!! 🕸️';
        m.cheerToggleTimer = 2.4;
      }
    } else if (m.state === 'breakingRopes') {
      m.ropeBreakTimer -= dt;
      if (m.ropeBreakTimer <= 0) {
        // Arrebenta as cordas com pedaços voando!
        for (let k = 0; k < 6; k += 1) {
          m.ropePieces.push({
            x: m.x,
            y: m.y - 42,
            vx: (k % 2 === 0 ? -1 : 1) * (65 + Math.random() * 85),
            vy: -130 - Math.random() * 110,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 12,
            life: 1.4
          });
        }
        m.state = 'runningToKiss';
        m.speechText = 'Consegui me soltar!! ❤️';
      }
    } else if (m.state === 'runningToKiss') {
      const targetX = this.player.x + (this.player.x > this.logicalWidth / 2 ? -34 : 34);
      const dx = targetX - m.x;
      const speed = 250;
      if (Math.abs(dx) <= speed * dt + 6) {
        m.x = targetX;
        m.state = 'kissing';
        m.kissTimer = 2.8;
        m.speechText = 'Obrigado, gatinho! 💋❤️';
        this.player.facing = m.x >= this.player.x ? 1 : -1;
        this.audio.playKiss();
        this.audio.playNpcVoice('milena-obrigado', (d) => {
          m.kissTimer = Math.max(2.6, d + 0.4);
        });
        for (let h = 0; h < 6; h += 1) {
          this.floatingEffects.push({
            type: 'text',
            x: this.player.x + (Math.random() - 0.5) * 44,
            y: this.player.y - 90 - h * 10,
            text: h % 2 === 0 ? '💋' : '❤️',
            color: '#fb7185',
            timer: 1.5 + h * 0.14,
            maxTimer: 1.5 + h * 0.14
          });
        }
      } else {
        m.x += Math.sign(dx) * speed * dt;
        m.walkCycle += dt * 13;
      }
    } else if (m.state === 'kissing') {
      m.kissTimer = Math.max(0, m.kissTimer - dt);
    }
  }

  updatePlayerProjectiles(dt) {
    for (let i = this.playerProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.playerProjectiles[i];
      p.life -= dt;

      // Projétil remoto de um colega multiplayer: apenas visual (sem duplicar dano!)
      if (p.fromRemote) {
        p.x += (p.vx || 0) * dt;
        p.y += (p.vy || 0) * dt;
        if (p.type === 'grenade' || p.type === 'guinaBeerCan' || p.type === 'natoSnack') {
          p.vy = (p.vy || 0) + (p.type === 'grenade' ? 680 : 260) * dt;
          p.rotation = (p.rotation || 0) + dt * 12;
        } else if (p.type === 'thorHammer') {
          p.rotation = (p.rotation || 0) + dt * 18;
        }
        if (p.life <= 0 || (p.type !== 'ak47Bullet' && p.type !== 'laserBeam' && p.type !== 'vanishSpell' && p.y > GROUND_Y + 14)) {
          this.playerProjectiles.splice(i, 1);
        }
        continue;
      }

      // Míssil da Bazuca Lendária: voa rápido com fogo/fumaça e gera super explosão em área!
      if (p.type === 'bazookaRocket') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Acerta OVNI do ET na Fase 2 -> despenca em espiral pegando fogo até explodir no chão!
        if (this.stageConfig.hasUfo && !this.boss && !this.ufoDestroyed && !(this.barMazola && this.barMazola.inside)) {
          const ufoCycle = this.elapsedTime % 14.5;
          if (ufoCycle < 6.4) {
            const ux = -90 + (ufoCycle / 6.4) * (this.logicalWidth + 180);
            const uy = 86 + Math.sin(this.elapsedTime * 3.2) * 14;
            if (Math.hypot(p.x - this.cameraX - ux, p.y - uy) <= 76) {
              this.playerProjectiles.splice(i, 1);
              this.explodeUfo(ux, uy);
              this.spawnFallingAirTarget('ufo', this.cameraX + ux, uy, 1);
              continue;
            }
          }
        }

        // Acerta Aviões no céu (Fases 1, 2 de dia e 3) -> despencam pegando fogo com fumaça até explodir no chão!
        if (!this.boss && !this.skyAirplaneDestroyed && !(this.barMazola && this.barMazola.inside)) {
          const planes = [];
          if (this.stageConfig.isPhaseOne) {
            const planeCycle = this.elapsedTime % 16;
            if (planeCycle < 9.5) {
              planes.push({
                sx: -120 + (planeCycle / 9.5) * (this.logicalWidth + 260),
                sy: 68 + Math.sin(this.elapsedTime * 1.4) * 6,
                dir: 1
              });
            }
          }
          if (this.stageConfig.hasThieves && this.getTimeOfDay() === 'day') {
            planes.push({
              sx: ((this.elapsedTime * 68) % (this.logicalWidth + 260)) - 130,
              sy: 74,
              dir: 1
            });
            planes.push({
              sx: this.logicalWidth + 120 - ((this.elapsedTime * 46 + 300) % (this.logicalWidth + 260)),
              sy: 118,
              dir: -1
            });
          }
          let hitPlane = false;
          for (const pl of planes) {
            if (Math.hypot(p.x - this.cameraX - pl.sx, p.y - pl.sy) <= 74) {
              this.playerProjectiles.splice(i, 1);
              this.skyAirplaneDestroyed = true;
              if (this.mpRoom && this.mpRoom.inGame) {
                this.mpCallbacks.onWorldAction?.({
                  action: 'airplaneDestroy',
                  x: Math.round(this.cameraX + pl.sx),
                  y: Math.round(pl.sy),
                  kind: pl.dir
                });
              }
              const planePts = this.addScore(400, false);
              this.audio.playExplosion();
              this.spawnFallingAirTarget('airplane', this.cameraX + pl.sx, pl.sy, pl.dir);
              this.floatingEffects.push({
                type: 'text',
                x: this.cameraX + pl.sx,
                y: pl.sy + 18,
                text: planePts > 0 ? `✈️🔥 AVIÃO ABATIDO! +${planePts}` : '✈️🔥 AVIÃO ABATIDO!',
                color: '#fbbf24',
                timer: 1.6,
                maxTimer: 1.6
              });
              this.emitHud();
              hitPlane = true;
              break;
            }
          }
          if (hitPlane) continue;
        }

        // Acerta Corujas voando na Floresta -> caem pegando fogo até explodir no chão!
        if (this.forestOwls && this.forestOwls.length > 0) {
          let hitOwl = false;
          for (let oIdx = this.forestOwls.length - 1; oIdx >= 0; oIdx -= 1) {
            const owl = this.forestOwls[oIdx];
            if (Math.hypot(p.x - owl.x, p.y - owl.y) <= 58) {
              this.forestOwls.splice(oIdx, 1);
              this.playerProjectiles.splice(i, 1);
              const owlPts = this.addScore(250, true);
              this.audio.playExplosion();
              this.spawnFallingAirTarget('owl', owl.x, owl.y, owl.vx >= 0 ? 1 : -1);
              this.floatingEffects.push({
                type: 'text',
                x: owl.x,
                y: owl.y - 16,
                text: owlPts > 0 ? `🦉🔥 CORUJA ABATIDA! +${owlPts}` : '🦉🔥 CORUJA ABATIDA!',
                color: '#fbbf24',
                timer: 1.4,
                maxTimer: 1.4
              });
              this.emitHud();
              hitOwl = true;
              break;
            }
          }
          if (hitOwl) continue;
        }

        // Acerta Morcegos voando -> caem pegando fogo até explodir no chão!
        let hitBat = false;
        for (let bIdx = this.enemies.length - 1; bIdx >= 0; bIdx -= 1) {
          const enemy = this.enemies[bIdx];
          if (!enemy || enemy.state !== 'active' || enemy.type !== 'bat') continue;
          if (Math.hypot(p.x - enemy.x, p.y - (enemy.y - 24)) <= 56) {
            this.enemies.splice(bIdx, 1);
            this.playerProjectiles.splice(i, 1);
            const batPts = this.addScore(200, true);
            this.audio.playExplosion();
            this.spawnFallingAirTarget('bat', enemy.x, enemy.y - 24, enemy.vx >= 0 ? 1 : -1);
            this.floatingEffects.push({
              type: 'text',
              x: enemy.x,
              y: enemy.y - 44,
              text: batPts > 0 ? `🦇🔥 MORCEGO ABATIDO! +${batPts}` : '🦇🔥 MORCEGO ABATIDO!',
              color: '#fbbf24',
              timer: 1.4,
              maxTimer: 1.4
            });
            this.emitHud();
            hitBat = true;
            break;
          }
        }
        if (hitBat) continue;

        let exploded = p.life <= 0 || p.y <= 20;
        if (!exploded && this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
          if (Math.abs(p.x - this.boss.x) < 52 && Math.abs(p.y - (this.boss.y - 48)) < 64) {
            this.hitBoss('ak47');
            exploded = true;
          }
        }
        if (!exploded) {
          for (const enemy of this.enemies) {
            if (enemy.state !== 'active') continue;
            const ey = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - enemy.height * 0.45;
            if (Math.hypot(p.x - enemy.x, p.y - ey) < 46) {
              exploded = true;
              break;
            }
          }
        }
        if (exploded) {
          this.playerProjectiles.splice(i, 1);
          this.explodeGrenade(p.x, Math.min(GROUND_Y - 12, p.y));
        }
        continue;
      }

      // Marreta do Thor (Mjölnir): voa girando para frente, mata inimigos no caminho e volta para a mão do Pirulito!
      if (p.type === 'thorHammer') {
        p.rotation += dt * 19 * (p.dir || 1);
        if (p.phase === 'out') {
          const stepX = p.vx * dt;
          const stepY = p.vy * dt;
          p.x += stepX;
          p.y += stepY;
          p.traveled += Math.hypot(stepX, stepY);
          const minBound = 24;
          const maxBound = this.boss ? this.logicalWidth - 24 : this.stageConfig.worldWidth - 24;
          if (p.traveled >= p.maxDist || p.x <= minBound || p.x >= maxBound || p.y <= 36) {
            p.phase = 'return';
          }
        } else {
          const targetX = this.player.x + (this.player.facing || 1) * 12;
          const targetY = this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 24 : 48);
          const dx = targetX - p.x;
          const dy = targetY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 34 || p.life <= 0) {
            this.playerProjectiles.splice(i, 1);
            continue;
          }
          p.x += (dx / dist) * p.returnSpeed * dt;
          p.y += (dy / dist) * p.returnSpeed * dt;
        }

        // Acerta OVNI do ET na Fase 2 se estiver mirando para cima!
        if (this.stageConfig.hasUfo && !this.boss && !this.ufoDestroyed && !(this.barMazola && this.barMazola.inside)) {
          const ufoCycle = this.elapsedTime % 14.5;
          if (ufoCycle < 6.4) {
            const ux = -90 + (ufoCycle / 6.4) * (this.logicalWidth + 180);
            const uy = 86 + Math.sin(this.elapsedTime * 3.2) * 14;
            if (Math.hypot(p.x - this.cameraX - ux, p.y - uy) <= 68) {
              this.explodeUfo(ux, uy);
              p.phase = 'return';
            }
          }
        }

        // Acerta o Chefão (1 golpe por arremesso e já inicia a volta)
        if (!p.hitBoss && this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
          if (Math.abs(p.x - this.boss.x) < 48 && Math.abs(p.y - (this.boss.y - 48)) < 58) {
            p.hitBoss = true;
            p.phase = 'return';
            this.hitBoss('baton');
            this.floatingEffects.push({
              type: 'text',
              x: this.boss.x,
              y: this.boss.y - 108,
              text: '⚡🔨 MARRETADA!',
              color: '#38bdf8',
              timer: 1.0,
              maxTimer: 1.0
            });
          }
        }

        // Acerta e mata qualquer inimigo ativo tanto na ida quanto na volta!
        for (const enemy of this.enemies) {
          if (enemy.state !== 'active') continue;
          const ey = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - (enemy.height || 46) * 0.48;
          if (Math.hypot(p.x - enemy.x, p.y - ey) < 48) {
            if (enemy.type === 'kidBike') {
              this.penalizeKidBikeWeaponHit(enemy);
              p.phase = 'return';
              continue;
            }
            if (enemy.type === 'capybara' || enemy.type === 'thief') {
              this.finishEnemyConversion(enemy);
            } else if (enemy.type === 'alligator' || enemy.type === 'snake') {
              this.defeatRiverCreature(enemy);
            } else if (enemy.type === 'rat' || enemy.type === 'bear' || enemy.type === 'veioSaco') {
              this.defeatForestEnemy(enemy);
            } else if (enemy.type === 'spiderRat' || enemy.type === 'bat') {
              this.defeatHouseEnemy(enemy);
            }
          }
        }

        // Também derruba passarinhos na Fase da Lareira!
        if (this.fireplaceState && this.fireplaceState.birds.length > 0) {
          for (let bIdx = this.fireplaceState.birds.length - 1; bIdx >= 0; bIdx -= 1) {
            const b = this.fireplaceState.birds[bIdx];
            if (Math.hypot(p.x - b.x, p.y - b.y) <= 46) {
              this.fireplaceState.birds.splice(bIdx, 1);
              this.addScore(150, true);
              this.capybaraCoins += 1;
              this.audio.playBossHit();
              this.emitHud();
            }
          }
        }

        if (p.life <= 0) {
          this.playerProjectiles.splice(i, 1);
        }
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'grenade') {
        p.vy += 680 * dt;
        p.rotation += dt * 10;
        const hitGround = p.y >= (this.stageConfig.isRiverStage && !this.boss ? this.player.y + 12 : GROUND_Y - 6);
        let hitTarget = false;
        if (this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
          if (Math.abs(p.x - this.boss.x) < 42 && Math.abs(p.y - (this.boss.y - 45)) < 54) {
            hitTarget = true;
          }
        }
        if (!hitTarget) {
          for (const enemy of this.enemies) {
            if (enemy.state !== 'active') continue;
            const ey = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - enemy.height * 0.45;
            if (Math.hypot(p.x - enemy.x, p.y - ey) < 40) {
              hitTarget = true;
              break;
            }
          }
        }
        if (hitGround || hitTarget || p.life <= 0) {
          this.playerProjectiles.splice(i, 1);
          this.explodeGrenade(p.x, Math.min(GROUND_Y - 8, p.y));
        }
        continue;
      }

      if (p.type !== 'ak47Bullet' && p.type !== 'vanishSpell' && p.type !== 'laserBeam') {
        p.vy += 260 * dt;
        p.rotation += dt * 14;
      }

      if (p.life <= 0 || (p.type !== 'ak47Bullet' && p.type !== 'vanishSpell' && p.type !== 'laserBeam' && p.y > GROUND_Y + 10)) {
        this.playerProjectiles.splice(i, 1);
        continue;
      }

      // Feitiço mágico da Varinha do Sumiço: faz sumir APENAS o inimigo atingido!
      if (p.type === 'vanishSpell') {
        if (this.stageConfig.hasUfo && !this.boss && !this.ufoDestroyed && !(this.barMazola && this.barMazola.inside)) {
          const ufoCycle = this.elapsedTime % 14.5;
          if (ufoCycle < 6.4) {
            const ux = -90 + (ufoCycle / 6.4) * (this.logicalWidth + 180);
            const uy = 86 + Math.sin(this.elapsedTime * 3.2) * 14;
            if (Math.hypot(p.x - this.cameraX - ux, p.y - uy) <= 66) {
              this.playerProjectiles.splice(i, 1);
              this.explodeUfo(ux, uy);
              continue;
            }
          }
        }

        if (this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
          if (Math.abs(p.x - this.boss.x) < 48 && Math.abs(p.y - (this.boss.y - this.boss.height * 0.5)) < 64) {
            this.playerProjectiles.splice(i, 1);
            this.hitBoss('ak47');
            this.floatingEffects.push({
              type: 'text',
              x: this.boss.x,
              y: this.boss.y - 102,
              text: '🪄✨ FEITIÇO!',
              color: '#7dd3fc',
              timer: 1.0,
              maxTimer: 1.0
            });
            continue;
          }
        }

        let hitVanish = false;
        for (let eIdx = this.enemies.length - 1; eIdx >= 0; eIdx -= 1) {
          const enemy = this.enemies[eIdx];
          if (!enemy || enemy.state !== 'active') continue;
          const dx = Math.abs(p.x - enemy.x);
          const ey = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - (enemy.height || 46) * 0.45;
          const dy = Math.abs(p.y - ey);
          if (dx < Math.max(40, (enemy.width || 44) * 0.6) && dy < Math.max(46, (enemy.height || 46) * 0.7)) {
            this.playerProjectiles.splice(i, 1);
            if (enemy.type === 'kidBike') {
              this.penalizeKidBikeWeaponHit(enemy);
              hitVanish = true;
              break;
            }
            this.enemies.splice(eIdx, 1);
            const pts = this.addScore(140, true);
            this.audio.playCollectTrash();
            this.floatingEffects.push({
              type: 'text',
              x: enemy.x,
              y: (enemy.y || GROUND_Y) - 56,
              text: pts > 0 ? `🪄✨ SUMIU! +${pts}` : '🪄✨ SUMIU!',
              color: '#7dd3fc',
              timer: 1.0,
              maxTimer: 1.0
            });
            this.emitHud();
            hitVanish = true;
            break;
          }
        }
        if (hitVanish) continue;
        continue;
      }

      // Bala de AK-47 / Revólver .38 / Raio da Arma Laser: acerta OVNI no céu da Fase 2, Chefão e TODOS os inimigos!
      if (p.type === 'ak47Bullet' || p.type === 'laserBeam') {
        // Verifica acerto na Nave Espacial (OVNI) do ET na Fase 2!
        if (this.stageConfig.hasUfo && !this.boss && !this.ufoDestroyed && !(this.barMazola && this.barMazola.inside)) {
          const ufoCycle = this.elapsedTime % 14.5;
          if (ufoCycle < 6.4) {
            const ux = -90 + (ufoCycle / 6.4) * (this.logicalWidth + 180);
            const uy = 86 + Math.sin(this.elapsedTime * 3.2) * 14;
            const bulletScreenX = p.x - this.cameraX;
            if (Math.hypot(bulletScreenX - ux, p.y - uy) <= 64) {
              this.playerProjectiles.splice(i, 1);
              this.explodeUfo(ux, uy);
              continue;
            }
          }
        }

        if (this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
          const dx = Math.abs(p.x - this.boss.x);
          const dy = Math.abs(p.y - (this.boss.y - this.boss.height * 0.5));
          if (dx < 44 && dy < 60) {
            this.playerProjectiles.splice(i, 1);
            this.hitBoss('ak47');
            if (p.type === 'laserBeam') {
              this.floatingEffects.push({
                type: 'text',
                x: this.boss.x,
                y: this.boss.y - 102,
                text: '⚡ LASER!',
                color: '#22d3ee',
                timer: 0.8,
                maxTimer: 0.8
              });
            }
            continue;
          }
        }

        let hit = false;
        for (const enemy of this.enemies) {
          if (enemy.state !== 'active') continue;
          const dx = Math.abs(p.x - enemy.x);
          const enemyCenterY = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - enemy.height * 0.45;
          const dy = Math.abs(p.y - enemyCenterY);
          if (dx < Math.max(36, enemy.width * 0.55) && dy < Math.max(42, enemy.height * 0.65)) {
            this.playerProjectiles.splice(i, 1);
            if (enemy.type === 'kidBike') {
              this.penalizeKidBikeWeaponHit(enemy);
              hit = true;
              break;
            }
            if (enemy.type === 'capybara' || enemy.type === 'thief') {
              this.finishEnemyConversion(enemy);
            } else if (enemy.type === 'alligator' || enemy.type === 'snake') {
              this.defeatRiverCreature(enemy);
            } else if (enemy.type === 'rat' || enemy.type === 'bear' || enemy.type === 'veioSaco') {
              this.defeatForestEnemy(enemy);
            } else if (enemy.type === 'spiderRat' || enemy.type === 'bat') {
              this.defeatHouseEnemy(enemy);
            } else {
              enemy.state = 'defeatedRiver';
              enemy.vx = 0;
              enemy.effectTimer = 0.35;
              const pts = this.addScore(140, true);
              this.floatingEffects.push({
                type: 'text',
                x: enemy.x,
                y: enemy.y - 48,
                text: pts > 0 ? `🔫 K.O.! +${pts}` : '🔫 K.O.!',
                color: '#7dff9b',
                timer: 0.9,
                maxTimer: 0.9
              });
              this.emitHud();
            }
            hit = true;
            break;
          }
        }
        if (hit) continue;
        continue;
      }

      // Saco de Salgadinho Caramelizado do Nato (Balcão 3) e Latinha do Guina (10x): atacam chefões, OVNI e inimigos!
      if (p.type === 'natoCaramelSnack' || p.type === 'guinaBeerCan') {
        const isGuinaCan = p.type === 'guinaBeerCan';
        if (this.stageConfig.hasUfo && !this.boss && !this.ufoDestroyed && !(this.barMazola && this.barMazola.inside)) {
          const ufoCycle = this.elapsedTime % 14.5;
          if (ufoCycle < 6.4) {
            const ux = -90 + (ufoCycle / 6.4) * (this.logicalWidth + 180);
            const uy = 86 + Math.sin(this.elapsedTime * 3.2) * 14;
            if (Math.hypot(p.x - this.cameraX - ux, p.y - uy) <= 66) {
              this.playerProjectiles.splice(i, 1);
              this.explodeUfo(ux, uy);
              continue;
            }
          }
        }

        if (this.boss && !this.boss.defeated && this.boss.introTimer <= 0) {
          if (Math.abs(p.x - this.boss.x) < 46 && Math.abs(p.y - (this.boss.y - this.boss.height * 0.5)) < 62) {
            this.playerProjectiles.splice(i, 1);
            this.hitBoss('ak47');
            this.floatingEffects.push({
              type: 'text',
              x: this.boss.x,
              y: this.boss.y - 102,
              text: isGuinaCan ? '🍺 LATINHA NA CABEÇA!' : '🍿 CARAMELIZOU!',
              color: '#fbbf24',
              timer: 1.0,
              maxTimer: 1.0
            });
            continue;
          }
        }

        let hitSnackEnemy = false;
        for (const enemy of this.enemies) {
          if (enemy.state !== 'active') continue;
          const dx = Math.abs(p.x - enemy.x);
          const ey = enemy.type === 'alligator' || enemy.type === 'snake' ? enemy.y : enemy.y - (enemy.height || 46) * 0.45;
          const dy = Math.abs(p.y - ey);
          if (dx < Math.max(38, (enemy.width || 44) * 0.58) && dy < Math.max(44, (enemy.height || 46) * 0.68)) {
            this.playerProjectiles.splice(i, 1);
            if (enemy.type === 'kidBike') {
              this.penalizeKidBikeWeaponHit(enemy);
              hitSnackEnemy = true;
              break;
            }
            if (enemy.type === 'capybara' || enemy.type === 'thief') {
              this.finishEnemyConversion(enemy);
            } else if (enemy.type === 'alligator' || enemy.type === 'snake') {
              this.defeatRiverCreature(enemy);
            } else if (enemy.type === 'rat' || enemy.type === 'bear' || enemy.type === 'veioSaco') {
              this.defeatForestEnemy(enemy);
            } else if (enemy.type === 'spiderRat' || enemy.type === 'bat') {
              this.defeatHouseEnemy(enemy);
            } else {
              enemy.state = 'defeatedRiver';
              enemy.vx = 0;
              enemy.effectTimer = 0.35;
              this.addScore(140, true);
              this.emitHud();
            }
            this.floatingEffects.push({
              type: 'text',
              x: enemy.x,
              y: enemy.y - 68,
              text: isGuinaCan ? '🍺 LATINHA DO GUINA!' : '🍿 SALGADINHO DO NATO!',
              color: '#fde047',
              timer: 0.95,
              maxTimer: 0.95
            });
            hitSnackEnemy = true;
            break;
          }
        }
        if (hitSnackEnemy) continue;
        continue;
      }

      // Lata de cerveja e saco de salgadinho acertam tanto Capivara quanto Ladrão!
      for (const enemy of this.enemies) {
        if (enemy.state !== 'active') continue;
        const canHit = enemy.type === 'capybara' || enemy.type === 'thief';
        if (!canHit) continue;
        const dx = Math.abs(p.x - enemy.x);
        const dy = Math.abs(p.y - (enemy.y - 30));
        if (dx < 38 && dy < 40) {
          this.playerProjectiles.splice(i, 1);
          this.finishEnemyConversion(enemy);
          break;
        }
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.floatingEffects.length - 1; i >= 0; i -= 1) {
      const fx = this.floatingEffects[i];
      fx.timer -= dt;
      fx.y -= 42 * dt;
      if (fx.timer <= 0) {
        this.floatingEffects.splice(i, 1);
      }
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.speedX * dt;
      p.y += p.speedY * dt;
      p.phase += dt * 4;
      if (p.y > GROUND_Y) {
        p.y = -10;
        p.x = Math.random() * this.logicalWidth;
      }
      if (p.x < -30) p.x = this.logicalWidth + 20;
      if (p.x > this.logicalWidth + 30) p.x = -20;
    }
  }

  // =========================================================================
  // BAR MAZOLA (FASE 2) + MOCHILA EM 1ª PESSOA + 2 SLOTS LIVRES + OVNI ET
  // =========================================================================

  hasBackpackItems() {
    for (const qty of Object.values(this.inventory.consumables || {})) {
      if (qty > 0) return true;
    }
    for (const owned of Object.values(this.inventory.clothing || {})) {
      if (owned) return true;
    }
    for (const w of Object.values(this.inventory.weapons || {})) {
      if (w && (w.infinite || (w.ammo || 0) > 0)) return true;
    }
    return false;
  }

  addWeaponToBackpack(weaponId, ammoToAdd = 0) {
    const def = ITEM_CATALOG[weaponId];
    if (!def) return;
    if (def.infinite) {
      this.inventory.weapons[weaponId] = { infinite: true };
    } else {
      const prev = this.inventory.weapons[weaponId]?.ammo || 0;
      this.inventory.weapons[weaponId] = { ammo: prev + (ammoToAdd || def.ammoDefault || 0) };
    }
    this.syncLegacyWeaponCounters();
    this.emitHud();
  }

  addItemToBackpack(itemId) {
    const def = ITEM_CATALOG[itemId];
    if (!def) return;
    if (def.category === 'consumable') {
      this.inventory.consumables[itemId] = (this.inventory.consumables[itemId] || 0) + 1;
    } else if (def.category === 'clothing') {
      this.inventory.clothing[itemId] = true;
    } else if (def.category === 'weapon') {
      this.addWeaponToBackpack(itemId, def.ammoDefault || 0);
      return;
    }
    this.emitHud();
  }

  syncLegacyWeaponCounters() {
    this.ak47Ammo = this.inventory.weapons.ak47 ? this.inventory.weapons.ak47.ammo || 0 : 0;
    this.grenadesCount = this.inventory.weapons.grenade ? this.inventory.weapons.grenade.ammo || 0 : 0;
  }

  getEquippedSlotsSummary() {
    return this.equippedSlots.map((weaponId) => {
      if (!weaponId) return null;
      const def = ITEM_CATALOG[weaponId];
      const state = this.inventory.weapons[weaponId];
      if (!def || !state) return null;
      return {
        id: weaponId,
        name: def.name,
        icon: def.icon,
        spriteKey: def.spriteKey || null,
        infinite: Boolean(state.infinite),
        ammo: state.infinite ? null : state.ammo || 0
      };
    });
  }

  togglePirulito3D() {
    this.usePirulito3D = !this.usePirulito3D;
    return this.usePirulito3D;
  }

  toggleTouchControls() {
    return this.input.toggleTouchControls();
  }

  addCapybaraCoins(amount = 50) {
    const qty = Math.max(0, Number(amount) || 0);
    if (qty <= 0) return;
    this.capybaraCoins += qty;
    this.audio.playCollectTrash();
    this.emitHud();
  }

  toggleBackpack() {
    if (this.state !== 'playing') return;
    if (this.tetrisGame && this.tetrisGame.open) {
      this.closeTetrisArcade('exit');
      return;
    }
    if (this.arcadeGame && this.arcadeGame.open) {
      this.closeSpaceInvadersArcade('exit');
      return;
    }
    if (this.barMazola && this.barMazola.shelfMode) {
      this.barMazola.shelfMode = null;
    }
    this.backpackUi.open = !this.backpackUi.open;
    this.backpackUi.selectedSlot = null;
    this.backpackUi.cursorIndex = 0;
    this.emitHud();
  }

  enterBarMazola() {
    if (!this.barMazola || this.barMazola.inside) return;
    this.barMazola.inside = true;
    this.barMazola.shelfMode = null;
    this.barMazola.savedPlayerX = this.player.x;
    this.barMazola.savedCameraX = this.cameraX;
    this.player.x = 115;
    this.player.y = GROUND_Y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 1;
    this.cameraX = 0;
    const activeMpTrack = this.mpRoom && this.mpRoom.inGame ? (this.mpRoomJukeboxTrack || this.mpRoom.jukeboxTrack || null) : null;
    if (activeMpTrack) {
      this.applyRemoteJukeboxTrack(activeMpTrack, '', true, this.mpRoomJukeboxStartedAt || this.mpRoom?.jukeboxStartedAt || null);
    } else {
      this.audio.startMusic('bolero', false, false, false);
    }
    this.emitHud();
  }

  exitBarMazola() {
    if (!this.barMazola || !this.barMazola.inside) return;
    if (this.arcadeGame && this.arcadeGame.open) {
      this.arcadeGame.open = false;
    }
    if (this.tetrisGame && this.tetrisGame.open) {
      this.tetrisGame.open = false;
    }
    this.audio.stopTetrisMusic();
    this.audio.setArcadeAmbientMusic(0, 0);
    // Ao sair do Bar, para a Jukebox apenas para este jogador (mantém mpRoomJukeboxTrack salvo caso volte ao Bar)
    this.audio.stopJukebox();
    this.barMazola.jukeboxTrack = null;
    this.barMazola.inside = false;
    this.barMazola.shelfMode = null;
    this.player.x = this.barMazola.savedPlayerX || this.barMazola.doorX;
    this.player.y = GROUND_Y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.cameraX = this.barMazola.savedCameraX || 0;
    this.audio.startMusic(this.stageConfig.season, this.stageConfig.hasThieves, false, false, this.stageNumber, null);
    this.emitHud();
  }

  eatCoxinhaAndCoca() {
    this.player.actionType = 'eatCoxinhaCoca';
    this.player.actionTimer = 2.8;
    this.player.talkTimer = 3.2;
    this.audio.playEatBite();
    window.setTimeout(() => this.audio.playSip(), 650);
    this.audio.playNpcVoice('pirulito-coca', (d) => {
      if (this.player) {
        this.player.talkTimer = Math.max(1.2, d);
      }
    });
    this.floatingEffects.push({
      type: 'text',
      x: this.player.x,
      y: this.player.y - 114,
      text: '🗣️ Hmm, uma coxinha e uma coca geladinha cai muito bem! 😋',
      color: '#fde047',
      timer: 3.0,
      maxTimer: 3.0
    });
  }

  drinkPingaCaveira() {
    if (!this.barMazola || !this.barMazola.inside) return;
    if (this.player.actionType === 'drinkPingaCaveira' && this.player.actionTimer > 0) return;
    this.player.actionType = 'drinkPingaCaveira';
    this.player.actionTimer = 3.6;
    this.audio.playCollectTrash();
    window.setTimeout(() => {
      if (this.barMazola && this.barMazola.inside) {
        this.audio.playSip();
      }
    }, 1150);
    window.setTimeout(() => {
      if (!this.barMazola || !this.barMazola.inside) return;
      this.audio.playGlassBreak();
      const dropX = this.player.x + (this.player.facing || 1) * 30;
      for (let i = 0; i < 12; i += 1) {
        const ang = -Math.PI * Math.random();
        const spd = 40 + Math.random() * 90;
        this.particles.push({
          x: dropX,
          y: GROUND_Y - 4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#e0f2fe' : '#ffffff',
          life: 0.55,
          maxLife: 0.55
        });
      }
      this.player.drunkTimer = 5.0;
      this.player.talkTimer = 2.6;
      this.audio.playNpcVoice('pirulito-cachaca', (d) => {
        if (this.player) this.player.talkTimer = Math.max(1.2, d);
      });
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 118,
        text: '🗣️ Eita, que cachaça brava! ☠️🔥',
        color: '#fb923c',
        timer: 3.0,
        maxTimer: 3.0
      });
    }, 2200);
  }

  talkToFernando() {
    if (!this.barMazola || !this.barMazola.fernando) return;
    const f = this.barMazola.fernando;
    f.speechText = 'Fala Pirulitão!!';
    f.speechTimer = 1.6;
    this.audio.playNpcVoice('fernando', (d) => {
      if (this.barMazola && this.barMazola.fernando) {
        this.barMazola.fernando.speechTimer = Math.max(0.4, d);
      }
    });
  }

  interactInsideBarMazola() {
    if (!this.barMazola || !this.barMazola.inside) return;
    const px = this.player.x;
    if (px < 115) {
      this.exitBarMazola();
      return;
    }
    if (px >= 115 && px <= 190) {
      this.barMazola.shelfMode = 'jukebox';
      this.barMazola.shelfCursor = 0;
      this.emitHud();
      return;
    }
    if (px > 190 && px <= 295) {
      this.eatCoxinhaAndCoca();
      return;
    }
    if (px > 295 && px <= 348) {
      this.drinkPingaCaveira();
      return;
    }
    if (px > 348 && px <= 425) {
      this.talkToFernando();
      return;
    }
    if (px > 425 && px <= 555) {
      if (this.mpCallbacks.onTrucoSit) {
        this.mpCallbacks.onTrucoSit();
      }
      return;
    }
    if (px > 555 && px <= 655) {
      this.barMazola.shelfMode = 2;
      this.barMazola.shelfCursor = 0;
      this.emitHud();
      return;
    }
    if (px > 655 && px <= 775) {
      this.barMazola.shelfMode = 3;
      this.barMazola.shelfCursor = 0;
      this.emitHud();
      return;
    }
    if (px > 775 && px <= 866) {
      this.openSpaceInvadersArcade();
      return;
    }
    if (px > 866) {
      this.openTetrisArcade();
    }
  }

  getJukeboxTracks() {
    const confTracks = Array.isArray(gameConf?.jukebox) ? gameConf.jukebox : [];
    return [
      ...confTracks.map((t) => ({
        id: t.id,
        icon: t.icon || '🎵',
        title: t.title,
        subtitle: t.subtitle || '',
        audioUrl: t.audioUrl || null,
        startSeconds: Math.max(0, Number(t.startSeconds) || 0)
      })),
      { id: 'stop', icon: '⏹️', title: 'Parar Jukebox', subtitle: 'Voltar para a música do Bar' }
    ];
  }

  selectJukeboxTrack(track, fromRemote = false) {
    if (!track || !this.barMazola) return;
    if (track.id === 'stop') {
      this.mpRoomJukeboxTrack = null;
      this.audio.stopJukebox();
      this.barMazola.jukeboxTrack = null;
      this.audio.startMusic('bolero', false, false, false);
      if (!fromRemote) {
        this.floatingEffects.push({
          type: 'text',
          x: this.logicalWidth * 0.5,
          y: 110,
          text: '⏹️ Jukebox pausada! Música do bar voltou.',
          color: '#fde047',
          timer: 2.0,
          maxTimer: 2.0
        });
        if (this.mpRoom && this.mpRoom.inGame) {
          this.mpCallbacks.onJukeboxTrack?.(null);
        }
      }
      this.barMazola.shelfMode = null;
      this.emitHud();
      return;
    }
    this.mpRoomJukeboxTrack = track.id;
    this.audio.stopMusic();
    this.audio.stopJukebox();
    this.barMazola.jukeboxTrack = track.id;
    const isMobile = this.isMobileDevice();
    if (track.audioUrl || isMobile) {
      this.audio.unlock();
      this.audio.startJukeboxTrack(track.id, {
        audioUrl: track.audioUrl || null,
        startSeconds: track.startSeconds || 0
      });
      this.audio.updateJukeboxSpatial(152, this.player.x);
    }
    if (!fromRemote) {
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth * 0.5,
        y: 110,
        text: `🎵 Jukebox tocando: ${track.title} — ${track.subtitle}!`,
        color: '#4ade80',
        timer: 2.8,
        maxTimer: 2.8
      });
      if (this.mpRoom && this.mpRoom.inGame) {
        this.mpCallbacks.onJukeboxTrack?.(track.id);
      }
    }
    this.barMazola.shelfMode = null;
    this.emitHud();
  }

  applyRemoteJukeboxTrack(trackId, byName = '', silent = false, startedAt = null) {
    this.mpRoomJukeboxTrack = trackId || null;
    this.mpRoomJukeboxStartedAt = trackId ? startedAt || Date.now() : null;
    // Só toca/altera a música da Jukebox para jogadores que estiverem DENTRO do Bar do Mazola!
    if (!this.barMazola || !this.barMazola.inside) return;
    if (!trackId) {
      this.audio.stopJukebox();
      this.barMazola.jukeboxTrack = null;
      if (this.state === 'playing') {
        this.audio.startMusic('bolero', false, false, false, this.stageNumber, null);
      }
      if (!silent && byName) {
        this.floatingEffects.push({
          type: 'text',
          x: this.logicalWidth * 0.5,
          y: 110,
          text: `⏹️ ${byName} desligou a Jukebox!`,
          color: '#fde047',
          timer: 2.2,
          maxTimer: 2.2
        });
      }
      this.emitHud();
      return;
    }
    const found = this.getJukeboxTracks().find((t) => t.id === trackId);
    if (!found) return;
    this.barMazola.jukeboxTrack = found.id;
    this.audio.stopMusic();
    this.audio.stopJukebox();
    const offsetSeconds = startedAt ? Math.max(0, (Date.now() - Number(startedAt)) / 1000) : 0;
    if (this.state === 'playing' && (found.audioUrl || this.isMobileDevice())) {
      this.audio.unlock();
      this.audio.startJukeboxTrack(found.id, {
        audioUrl: found.audioUrl || null,
        startSeconds: found.startSeconds || 0,
        offsetSeconds
      });
      this.audio.updateJukeboxSpatial(152, this.player.x);
    }
    if (!silent && byName) {
      this.floatingEffects.push({
        type: 'text',
        x: this.barMazola && this.barMazola.inside ? this.logicalWidth * 0.5 : this.cameraX + this.logicalWidth * 0.5,
        y: 110,
        text: `🎵 ${byName} colocou ${found.title} na Jukebox!`,
        color: '#4ade80',
        timer: 2.8,
        maxTimer: 2.8
      });
    }
    this.emitHud();
  }

  getShopItems(shelf) {
    return Object.values(ITEM_CATALOG).filter((item) => item.shopShelf === shelf);
  }

  buyShopItem(item) {
    if (!item) return;
    if (this.capybaraCoins < item.price) {
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth / 2,
        y: 120,
        text: `Faltam ${item.price - this.capybaraCoins} 🪙 Moedas Capivara!`,
        color: '#fca5a5',
        timer: 1.5,
        maxTimer: 1.5
      });
      this.audio.playLockerError();
      return;
    }
    this.capybaraCoins -= item.price;
    this.addItemToBackpack(item.id);
    this.audio.playCollectTrash();
    this.floatingEffects.push({
      type: 'text',
      x: this.logicalWidth / 2,
      y: 120,
      text: `🎒 ${item.name} guardado na mochila!`,
      color: '#86efac',
      timer: 1.6,
      maxTimer: 1.6
    });
    this.emitHud();
  }

  getBackpackEntries() {
    const entries = [];
    for (const [id, qty] of Object.entries(this.inventory.consumables || {})) {
      if (qty > 0 && ITEM_CATALOG[id]) {
        entries.push({ type: 'item', item: ITEM_CATALOG[id], qty });
      }
    }
    for (const [id, owned] of Object.entries(this.inventory.clothing || {})) {
      if (owned && ITEM_CATALOG[id]) {
        const slot = ITEM_CATALOG[id].outfitSlot || 'hat';
        entries.push({ type: 'item', item: ITEM_CATALOG[id], equipped: this.equippedOutfit[slot] === id });
      }
    }
    for (const [id, st] of Object.entries(this.inventory.weapons || {})) {
      if (st && (st.infinite || (st.ammo || 0) > 0) && ITEM_CATALOG[id]) {
        entries.push({ type: 'item', item: ITEM_CATALOG[id], ammo: st.ammo || 0, infinite: Boolean(st.infinite) });
      }
    }
    entries.push({ type: 'resetOutfit', label: 'Vestuário Inicial' });
    entries.push({ type: 'slot', slotIndex: 0 });
    entries.push({ type: 'slot', slotIndex: 1 });
    return entries;
  }

  handleFirstPersonNavigate(dx, dy) {
    if (this.barMazola && this.barMazola.shelfMode === 'jukebox') {
      const tracks = this.getJukeboxTracks();
      const step = dx !== 0 ? dx : dy;
      this.barMazola.shelfCursor = (this.barMazola.shelfCursor + step + tracks.length) % tracks.length;
      return;
    }
    if (this.barMazola && this.barMazola.shelfMode) {
      const items = this.getShopItems(this.barMazola.shelfMode);
      if (items.length === 0) return;
      const step = dx !== 0 ? dx : dy;
      this.barMazola.shelfCursor = (this.barMazola.shelfCursor + step + items.length) % items.length;
      return;
    }
    if (this.backpackUi.open) {
      const entries = this.getBackpackEntries();
      if (entries.length === 0) return;
      const step = dx !== 0 ? dx : dy;
      this.backpackUi.cursorIndex = (this.backpackUi.cursorIndex + step + entries.length) % entries.length;
    }
  }

  handleFirstPersonConfirm() {
    if (this.barMazola && this.barMazola.shelfMode === 'jukebox') {
      const tracks = this.getJukeboxTracks();
      const chosen = tracks[this.barMazola.shelfCursor];
      if (chosen) this.selectJukeboxTrack(chosen);
      return;
    }
    if (this.barMazola && this.barMazola.shelfMode) {
      const items = this.getShopItems(this.barMazola.shelfMode);
      const chosen = items[this.barMazola.shelfCursor];
      if (chosen) this.buyShopItem(chosen);
      return;
    }
    if (this.backpackUi.open) {
      const entries = this.getBackpackEntries();
      const entry = entries[this.backpackUi.cursorIndex];
      if (!entry) return;
      this.activateBackpackEntry(entry);
    }
  }

  activateBackpackEntry(entry) {
    if (entry.type === 'resetOutfit') {
      this.equippedOutfit = { hat: null, shirt: null, glasses: null, pants: null, shoes: null, vehicle: null };
      this.usePirulito3D = false;
      this.audio.playNpcTalk();
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth / 2,
        y: 110,
        text: '👕 Vestuário inicial restaurado!',
        color: '#fef08a',
        timer: 1.3,
        maxTimer: 1.3
      });
      return;
    }
    if (entry.type === 'slot') {
      this.backpackUi.selectedSlot = entry.slotIndex;
      this.audio.playScannerBeep();
      return;
    }
    const item = entry.item;
    if (item.category === 'consumable') {
      if ((this.inventory.consumables[item.id] || 0) <= 0) return;
      this.inventory.consumables[item.id] -= 1;
      if (this.inventory.consumables[item.id] <= 0) {
        delete this.inventory.consumables[item.id];
      }
      if (item.id === 'heinekenBeer' || item.id === 'bluePotion') {
        this.lives += 5;
        this.audio.playSip();
        this.audio.playStageClear();
        this.floatingEffects.push({
          type: 'text',
          x: this.logicalWidth / 2,
          y: 110,
          text: item.id === 'heinekenBeer'
            ? '🍺 Cerveja Heineken gelada! +5 ❤️ Vidas!'
            : '🧪 Poção Azul bebida! +5 ❤️ Vidas!',
          color: '#86efac',
          timer: 1.8,
          maxTimer: 1.8
        });
      } else if (item.id === 'weedJoint') {
        this.player.stonedTimer = 20;
        this.backpackUi.open = false;
        this.backpackUi.selectedSlot = null;
        this.audio.playSip();
        this.audio.playNpcLaugh();
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 115,
          text: '🍫💨 CIGARRO DE CHOCOLATE! DOIDÃO LENTO POR 20s!! 😵‍💫',
          color: '#fde047',
          timer: 2.4,
          maxTimer: 2.4
        });
      } else if (item.id === 'witchBroom') {
        this.player.broomFlyTimer = 10;
        this.player.y = Math.min(this.player.y, GROUND_Y - 68);
        this.player.vy = 0;
        this.player.onGround = false;
        this.backpackUi.open = false;
        this.backpackUi.selectedSlot = null;
        this.audio.playStageClear();
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 115,
          text: '🧹✨ VASSOURA VOADORA! VOE POR 10s!!',
          color: '#e9d5ff',
          timer: 2.4,
          maxTimer: 2.4
        });
      }
      this.backpackUi.cursorIndex = 0;
      this.emitHud();
      return;
    }
    if (item.category === 'clothing') {
      const slot = item.outfitSlot || 'hat';
      this.equippedOutfit[slot] = item.id;
      this.audio.playCollectTrash();
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth / 2,
        y: 110,
        text: `${item.icon} ${item.name} vestido no Pirulito!`,
        color: '#fde047',
        timer: 1.4,
        maxTimer: 1.4
      });
      return;
    }
    if (item.category === 'weapon') {
      let targetSlot = this.backpackUi.selectedSlot;
      if (targetSlot === null) {
        targetSlot = this.equippedSlots[0] === null ? 0 : this.equippedSlots[1] === null ? 1 : 0;
      }
      const otherSlot = targetSlot === 0 ? 1 : 0;
      if (this.equippedSlots[otherSlot] === item.id) {
        this.equippedSlots[otherSlot] = null;
      }
      this.equippedSlots[targetSlot] = item.id;
      this.backpackUi.selectedSlot = null;
      this.audio.playCollectTrash();
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth / 2,
        y: 110,
        text: `${item.icon} ${item.name} equipado no Botão ${targetSlot + 1}!`,
        color: '#86efac',
        timer: 1.5,
        maxTimer: 1.5
      });
      this.emitHud();
    }
  }

  handleFirstPersonClearSlots() {
    if (!this.backpackUi.open) return;
    this.equippedSlots = [null, null];
    this.backpackUi.selectedSlot = null;
    this.audio.playLockerError();
    this.floatingEffects.push({
      type: 'text',
      x: this.logicalWidth / 2,
      y: 110,
      text: '🦶 Botões de armas desselecionados!',
      color: '#fde047',
      timer: 1.3,
      maxTimer: 1.3
    });
    this.emitHud();
  }

  handleFirstPersonBack() {
    if (this.barMazola && this.barMazola.shelfMode) {
      this.barMazola.shelfMode = null;
      this.audio.playNpcTalk();
      this.emitHud();
      return;
    }
    if (this.backpackUi.open) {
      if (this.backpackUi.selectedSlot !== null) {
        this.backpackUi.selectedSlot = null;
        this.audio.playNpcTalk();
      } else {
        this.backpackUi.open = false;
        this.emitHud();
      }
    }
  }

  handleFirstPersonClick(sx, sy) {
    if (this.unlockShowcase && this.unlockShowcase.timer > 0) {
      const elapsed = (this.unlockShowcase.maxTimer || 3.8) - this.unlockShowcase.timer;
      if (elapsed >= 0.45) {
        this.unlockShowcase = null;
      }
      return;
    }
    const rects = this.renderer.getInteractiveFirstPersonRects();
    for (const r of rects) {
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
        if (r.action === 'close') {
          this.handleFirstPersonBack();
          return;
        }
        if (r.action === 'clearSlots') {
          this.handleFirstPersonClearSlots();
          return;
        }
        if (r.action === 'buy' && r.item) {
          this.barMazola.shelfCursor = r.index;
          this.buyShopItem(r.item);
          return;
        }
        if (r.action === 'jukebox' && r.track) {
          this.barMazola.shelfCursor = r.index;
          this.selectJukeboxTrack(r.track);
          return;
        }
        if (r.action === 'backpackEntry' && r.entry) {
          this.backpackUi.cursorIndex = r.index;
          this.activateBackpackEntry(r.entry);
          return;
        }
      }
    }
  }

  handleSpecialWorldClick(sx, sy, extraPad = 0) {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) {
      return true;
    }
    // 0. Fase 5 (Entrega de Natal): clicar/tocar em uma vaca ativa faz ela mugir!
    if (this.stageConfig.isDeliveryStage && this.enemies && this.enemies.length > 0) {
      const worldX = sx + this.cameraX;
      for (const cow of this.enemies) {
        if (cow.state === 'active' && cow.type === 'cow') {
          if (Math.abs(worldX - cow.x) <= 58 + extraPad && sy >= cow.y - 78 && sy <= cow.y + 18) {
            cow.mooCooldown = 4.0;
            this.audio.playPositionalSfx('sfx-vaca', cow.x, this.player.x, { maxVolume: 0.85, minVolume: 0.35, maxDist: 780 });
            return true;
          }
        }
      }
    }
    // 0a. Fase 10 (A Procura da Lua!): clicar perto da Lua espiando atrás da casa!
    if (this.stageConfig.isFindLuaStage && this.findLuaState && this.findLuaState.phase === 'searching') {
      const lua = this.findLuaState.lua;
      if (lua && lua.peekProgress >= 0.35) {
        const worldX = sx + this.cameraX;
        const worldY = sy;
        const luaVisualX = lua.visualX ?? (lua.houseX - 180 - lua.peekProgress * 30);
        const luaVisualY = (lua.visualY ?? 352) - 18;
        if (Math.hypot(worldX - luaVisualX, worldY - luaVisualY) <= 82 + extraPad) {
          this.callLuaToLeash();
          return true;
        }
      }
    }

    // 0. Fase 10 (Casa do Luiz Felipe): clicar no Luiz Felipe (voz 40 anos) ou na Criança de 2 anos (chora sem áudio!)
    if (this.stageConfig.isFireplaceStage && this.fireplaceState) {
      const lf = this.fireplaceState.luizFelipe;
      if (lf && Math.abs(sx - lf.x) <= 38 + extraPad && sy >= lf.y - 108 && sy <= lf.y + 18) {
        lf.speechText = 'Ah, eu não acredito! Entrou água de novo!! 💧';
        lf.speechTimer = 5.5;
        if (this.audio.activeVoiceKey !== 'luiz-felipe') {
          this.audio.playNpcVoice('luiz-felipe', (d) => {
            lf.speechTimer = d;
          });
        }
        return true;
      }
      const kid = this.fireplaceState.toddler;
      if (kid && Math.abs(sx - kid.x) <= 44 + extraPad && sy >= kid.y - 78 && sy <= kid.y + 18) {
        kid.cryTimer = 3.2; // Chora visualmente SEM ÁUDIO!
        return true;
      }
      return false;
    }

    // 1. Clique na nave espacial (OVNI) na Fase 2 -> ET fala "Sai fora moleque!!!" com voz robotizada!
    if (this.stageConfig.hasUfo && !this.boss && !(this.barMazola && this.barMazola.inside)) {
      const ufoCycle = this.elapsedTime % 14.5;
      if (ufoCycle < 6.4) {
        const ufoProgress = ufoCycle / 6.4;
        const ux = -90 + ufoProgress * (this.logicalWidth + 180);
        const uy = 86 + Math.sin(this.elapsedTime * 3.2) * 14;
        if (Math.hypot(sx - ux, sy - uy) <= 68 + extraPad) {
          this.ufoSpeechTimer = 3.2;
          this.audio.playNpcVoice('et-ovni');
          return true;
        }
      }
    }

    // 2. Cliques dentro do Bar Mazola (Mesa de Truco 3D + NPC Fernando + 3 Balcões + Porta de saída)
    if (this.barMazola && this.barMazola.inside && !this.barMazola.shelfMode) {
      const trucoM = typeof document !== 'undefined' ? document.getElementById('trucoModal') : null;
      if (trucoM && !trucoM.classList.contains('hidden')) return false;
      // Mesa de Truco 3D no corredor aberto do Bar do Mazola (tx=495, ty=446 — faixa exclusiva x=425..562)
      if (sx >= 425 && sx <= 562 && sy >= 360 && sy <= 490) {
        if (this.mpCallbacks.onTrucoSit) {
          this.mpCallbacks.onTrucoSit();
        }
        return true;
      }
      const f = this.barMazola.fernando;
      if (f && Math.abs(sx - f.x) <= 34 + extraPad && sy >= f.y - 108 && sy <= f.y + 18) {
        this.talkToFernando();
        return true;
      }
      if (sx <= 115 && sy >= 240) {
        this.exitBarMazola();
        return true;
      }
      if (sx > 115 && sx <= 192 && sy >= 210) {
        this.barMazola.shelfMode = 'jukebox';
        this.barMazola.shelfCursor = 0;
        this.emitHud();
        return true;
      }
      if (sx > 192 && sx <= 295 && sy >= 260) {
        this.eatCoxinhaAndCoca();
        return true;
      }
      if (sx > 295 && sx <= 348 && sy >= 240) {
        this.drinkPingaCaveira();
        return true;
      }
      if (sx >= 563 && sx <= 655 && sy >= 230) {
        this.barMazola.shelfMode = 2;
        this.barMazola.shelfCursor = 0;
        this.emitHud();
        return true;
      }
      if (sx >= 660 && sx <= 775 && sy >= 230) {
        this.barMazola.shelfMode = 3;
        this.barMazola.shelfCursor = 0;
        this.emitHud();
        return true;
      }
      if (sx > 775 && sx <= 866 && sy >= 200) {
        this.openSpaceInvadersArcade();
        return true;
      }
      if (sx > 866 && sy >= 200) {
        this.openTetrisArcade();
        return true;
      }
    }
    return false;
  }

  triggerSlotWeapon(slotIndex) {
    if ((this.tetrisGame && this.tetrisGame.open) || (this.arcadeGame && this.arcadeGame.open)) return;
    if (this.backpackUi.open || (this.barMazola && this.barMazola.shelfMode)) return;
    const weaponId = this.equippedSlots[slotIndex];
    if (!weaponId) return;

    if (weaponId === 'ak47') {
      if ((this.inventory.weapons.ak47?.ammo || 0) <= 0) return;
      const before = this.ak47Ammo;
      this.triggerAk47Fire();
      if (this.ak47Ammo < before) {
        this.inventory.weapons.ak47.ammo = this.ak47Ammo;
        if (this.ak47Ammo <= 0) {
          delete this.inventory.weapons.ak47;
          this.equippedSlots[slotIndex] = null;
        }
        this.emitHud();
      }
    } else if (weaponId === 'grenade') {
      if ((this.inventory.weapons.grenade?.ammo || 0) <= 0) return;
      const before = this.grenadesCount;
      this.triggerGrenadeThrow();
      if (this.grenadesCount < before) {
        this.inventory.weapons.grenade.ammo = this.grenadesCount;
        if (this.grenadesCount <= 0) {
          delete this.inventory.weapons.grenade;
          this.equippedSlots[slotIndex] = null;
        }
        this.emitHud();
      }
    } else if (weaponId === 'revolver38') {
      this.triggerRevolverShot(slotIndex);
    } else if (weaponId === 'laserGun') {
      this.triggerLaserShot(slotIndex);
    } else if (weaponId === 'baseballBat') {
      this.triggerBaseballBatAttack();
    } else if (weaponId === 'captainShield') {
      this.triggerCaptainShieldAttack();
    } else if (weaponId === 'thorHammer') {
      this.triggerThorHammerAttack();
    } else if (weaponId === 'bazooka') {
      this.triggerBazookaShot(slotIndex);
    } else if (weaponId === 'natoCaramelSnack') {
      this.triggerNatoSnackThrow(slotIndex);
    } else if (weaponId === 'guinaBeerCan') {
      this.triggerGuinaCanThrow(slotIndex);
    } else if (weaponId === 'vanishWand') {
      this.triggerVanishWandCast();
    } else if (weaponId === 'warTank') {
      this.triggerWarTankShot(slotIndex);
    } else if (weaponId === 'poolCue') {
      this.triggerPoolCueAttack();
    }
  }

  completeHiagoQuizWin(npc) {
    this.hiagoQuizOpen = false;
    this.markSecretClaimed('hiago_tank');
    if (npc) {
      npc.secretClaimed = true;
      npc.speechText = 'Isso garoto!!! Toma o Tanque!! 🪖';
      npc.speechTimer = 4.2;
    }
    this.addWeaponToBackpack('warTank', 5);
    this.audio.playStageClear();
    this.audio.playExplosion();
    this.audio.playNpcVoice('hiago-tanque', (d) => {
      if (npc) npc.speechTimer = Math.max(d, 3.2);
    });
    this.unlockShowcase = {
      badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
      title: 'TANQUE DE GUERRA!',
      subtitle: '🪖 5 Mísseis Pesados (360°) • Guardado em Armas na Mochila (S)!',
      footer: '🎓 Desafio do Hiago concluído!',
      spriteKey: 'itemWarTank',
      timer: 4.0,
      maxTimer: 4.0
    };
    this.emitHud();
  }

  cancelHiagoQuiz(npc) {
    this.hiagoQuizOpen = false;
    if (npc) {
      npc.secretClicks = 0;
    }
  }

  triggerWarTankShot(slotIndex) {
    if (this.warTankCooldown > 0) return;
    const st = this.inventory.weapons.warTank;
    if (!st || (st.ammo || 0) <= 0) return;
    this.warTankCooldown = 0.52;
    st.ammo -= 1;
    if (st.ammo <= 0) {
      delete this.inventory.weapons.warTank;
      this.equippedSlots[slotIndex] = null;
    }
    this.player.actionType = 'warTank';
    this.player.actionTimer = 0.36;
    this.audio.playExplosion();
    const angle =
      typeof this.player.tankTurretAngle === 'number'
        ? this.player.tankTurretAngle
        : this.player.facing >= 0
          ? 0
          : Math.PI;
    const muzzleX = this.player.x + Math.cos(angle) * 46;
    const muzzleY = this.player.y - 40 + Math.sin(angle) * 46;
    this.playerProjectiles.push({
      type: 'bazookaRocket',
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(angle) * 680,
      vy: Math.sin(angle) * 680,
      rotation: angle,
      life: 1.5
    });
    this.emitHud();
  }

  triggerVanishWandCast() {
    if (this.vanishWandCooldown > 0) return;
    if (!this.inventory.weapons.vanishWand) return;
    this.vanishWandCooldown = 0.26;
    if (!(this.player.vanishWandTimer > 0)) {
      this.player.vanishWandTimer = 20;
    }
    this.player.actionType = 'vanishWand';
    this.player.actionTimer = 0.28;
    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.player.aimingUp = aimUp;
    this.audio.playCollectTrash();
    this.playerProjectiles.push({
      type: 'vanishSpell',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 34,
      y: aimUp ? this.player.y - 84 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 26 : 52),
      vx: aimUp ? 0 : dir * 660,
      vy: aimUp ? -660 : 0,
      rotation: 0,
      life: 1.15
    });
  }

  triggerGuinaCanThrow(slotIndex) {
    if (this.guinaCanCooldown > 0) return;
    const st = this.inventory.weapons.guinaBeerCan;
    if (!st || (st.ammo || 0) <= 0) return;
    this.guinaCanCooldown = 0.3;
    st.ammo -= 1;
    if (st.ammo <= 0) {
      delete this.inventory.weapons.guinaBeerCan;
      this.equippedSlots[slotIndex] = null;
    }
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.28;
    this.audio.playJump();
    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.playerProjectiles.push({
      type: 'guinaBeerCan',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 24,
      y: aimUp ? this.player.y - 82 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 26 : 52),
      vx: aimUp ? dir * 40 : dir * 580,
      vy: aimUp ? -620 : -105,
      rotation: 0,
      life: 1.35
    });
    this.emitHud();
  }

  triggerNatoSnackThrow(slotIndex) {
    if (this.natoSnackCooldown > 0) return;
    const st = this.inventory.weapons.natoCaramelSnack;
    if (!st || (st.ammo || 0) <= 0) return;
    this.natoSnackCooldown = 0.32;
    st.ammo -= 1;
    if (st.ammo <= 0) {
      delete this.inventory.weapons.natoCaramelSnack;
      this.equippedSlots[slotIndex] = null;
    }
    this.player.actionType = 'hand';
    this.player.actionTimer = 0.28;
    this.audio.playJump();
    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.playerProjectiles.push({
      type: 'natoCaramelSnack',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 24,
      y: aimUp ? this.player.y - 82 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 26 : 52),
      vx: aimUp ? dir * 40 : dir * 560,
      vy: aimUp ? -620 : -110,
      rotation: 0,
      life: 1.35
    });
    this.emitHud();
  }

  triggerBazookaShot(slotIndex) {
    if (this.bazookaCooldown > 0) return;
    const st = this.inventory.weapons.bazooka;
    if (!st || (st.ammo || 0) <= 0) return;
    this.bazookaCooldown = 0.55;
    st.ammo -= 1;
    if (st.ammo <= 0) {
      delete this.inventory.weapons.bazooka;
      this.equippedSlots[slotIndex] = null;
    }
    this.player.actionType = 'bazooka';
    this.player.actionTimer = 0.46;
    this.audio.playExplosion();
    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.player.aimingUp = aimUp;
    this.playerProjectiles.push({
      type: 'bazookaRocket',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 36,
      y: aimUp ? this.player.y - 86 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 26 : 54),
      vx: aimUp ? 0 : dir * 640,
      vy: aimUp ? -640 : 0,
      rotation: aimUp ? -Math.PI / 2 : dir >= 0 ? 0 : Math.PI,
      life: 1.4
    });
    this.emitHud();
  }

  triggerRevolverShot(slotIndex) {
    if (this.revolverCooldown > 0) return;
    const st = this.inventory.weapons.revolver38;
    if (!st || (st.ammo || 0) <= 0) return;
    this.revolverCooldown = 0.28;
    st.ammo -= 1;
    if (st.ammo <= 0) {
      delete this.inventory.weapons.revolver38;
      this.equippedSlots[slotIndex] = null;
    }
    this.player.actionType = 'revolver38';
    this.player.actionTimer = 0.24;
    this.audio.playRevolverShot();
    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.player.aimingUp = aimUp;
    this.playerProjectiles.push({
      type: 'ak47Bullet',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 32,
      y: aimUp ? this.player.y - 84 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 22 : 50),
      vx: aimUp ? 0 : dir * 760,
      vy: aimUp ? -760 : 0,
      rotation: aimUp ? -Math.PI / 2 : 0,
      life: 1.15
    });
    this.emitHud();
  }

  triggerLaserShot(slotIndex) {
    if (this.laserCooldown > 0) return;
    const st = this.inventory.weapons.laserGun;
    if (!st || (st.ammo || 0) <= 0) return;
    this.laserCooldown = 0.22;
    st.ammo -= 1;
    if (st.ammo <= 0) {
      delete this.inventory.weapons.laserGun;
      this.equippedSlots[slotIndex] = null;
    }
    this.player.actionType = 'laserGun';
    this.player.actionTimer = 0.26;
    this.audio.playLaserShot();
    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    this.player.aimingUp = aimUp;
    this.playerProjectiles.push({
      type: 'laserBeam',
      x: aimUp ? this.player.x + dir * 6 : this.player.x + dir * 36,
      y: aimUp ? this.player.y - 86 : this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 22 : 50),
      vx: aimUp ? 0 : dir * 940,
      vy: aimUp ? -940 : 0,
      rotation: aimUp ? -Math.PI / 2 : dir >= 0 ? 0 : Math.PI,
      life: 1.25
    });
    this.emitHud();
  }

  explodeUfo(screenX, screenY, fromRemote = false) {
    if (this.ufoDestroyed) return;
    this.ufoDestroyed = true;
    if (!fromRemote && this.mpRoom && this.mpRoom.inGame) {
      this.mpCallbacks.onWorldAction?.({ action: 'ufoDestroy', x: Math.round(screenX || 480), y: Math.round(screenY || 90) });
    }
    this.ufoSpeechTimer = 0;
    this.ufoExplosion = {
      x: screenX,
      y: screenY,
      timer: 1.65,
      maxTimer: 1.65
    };
    this.audio.playExplosion();
    this.hitFlashTimer = Math.max(this.hitFlashTimer, 0.22);
    const ufoPts = this.addScore(500, false);
    this.capybaraCoins += 100;
    this.floatingEffects.push({
      type: 'text',
      x: screenX + this.cameraX,
      y: screenY + 24,
      text: ufoPts > 0 ? `💥🛸 NAVE DO ET EXPLODIDA! +100 🪙 +${ufoPts}` : '💥🛸 NAVE DO ET EXPLODIDA! +100 🪙',
      color: '#fde047',
      timer: 2.4,
      maxTimer: 2.4
    });
    this.emitHud();
  }

  triggerPoolCueAttack() {
    this.player.actionType = 'poolCue';
    this.player.actionTimer = 0.36;
    this.audio.playBaseballSwing();
    if (this.boss) {
      this.hitBoss('baton');
      this.floatingEffects.push({
        type: 'text',
        x: this.boss.x,
        y: this.boss.y - 102,
        text: '🎱 TACADA!',
        color: '#38bdf8',
        timer: 0.9,
        maxTimer: 0.9
      });
      return;
    }

    if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      this.attackPumpRoomCritters(165);
      return;
    }

    if (this.stageConfig.isDeliveryStage) {
      const hitKid = this.enemies.find(
        (e) => e.state === 'active' && e.type === 'kidBike' && Math.abs(this.player.x - e.x) <= 155
      );
      if (hitKid) {
        this.penalizeKidBikeWeaponHit(hitKid);
        return;
      }
    }

    let nearest = null;
    let nearestDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      const dist = Math.hypot(this.player.x - enemy.x, (this.player.y - 35) - (enemy.y - 20));
      if (dist <= 178 && dist < nearestDist) {
        nearest = enemy;
        nearestDist = dist;
      }
    }
    if (nearest) {
      if (nearest.type === 'kidBike') {
        this.penalizeKidBikeWeaponHit(nearest);
        return;
      }
      if (nearest.type === 'capybara' || nearest.type === 'thief') {
        this.finishEnemyConversion(nearest);
      } else if (nearest.type === 'alligator' || nearest.type === 'snake') {
        this.defeatRiverCreature(nearest);
      } else if (nearest.type === 'rat' || nearest.type === 'bear' || nearest.type === 'veioSaco') {
        this.defeatForestEnemy(nearest);
      } else if (nearest.type === 'spiderRat' || nearest.type === 'bat') {
        this.defeatHouseEnemy(nearest);
      }
      this.floatingEffects.push({
        type: 'text',
        x: nearest.x,
        y: (nearest.y || GROUND_Y) - 64,
        text: '🎱 TACADA!',
        color: '#38bdf8',
        timer: 0.85,
        maxTimer: 0.85
      });
    }
  }

  triggerBaseballBatAttack() {
    this.player.actionType = 'baseballBat';
    this.player.actionTimer = 0.44;
    this.audio.playBaseballSwing();
    if (this.boss) {
      this.hitBoss('baton');
      return;
    }

    // Fase 11 (Casa de Máquinas da Piscina): porrete mata ratos e aranhas no chão!
    if (this.stageConfig.isPumpRoomStage && this.pumpRoomState) {
      this.attackPumpRoomCritters(140);
      return;
    }

    // Fase 5 (Entrega): usar porrete contra criança de bicicleta tira 1 vida!
    if (this.stageConfig.isDeliveryStage) {
      const hitKid = this.enemies.find(
        (e) => e.state === 'active' && e.type === 'kidBike' && Math.abs(this.player.x - e.x) <= 125
      );
      if (hitKid) {
        this.penalizeKidBikeWeaponHit(hitKid);
        return;
      }
    }
    let nearest = null;
    let nearestDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      const dist = Math.hypot(this.player.x - enemy.x, (this.player.y - 35) - (enemy.y - 20));
      if (dist <= 155 && dist < nearestDist) {
        nearest = enemy;
        nearestDist = dist;
      }
    }
    if (nearest) {
      if (nearest.type === 'kidBike') {
        this.penalizeKidBikeWeaponHit(nearest);
        return;
      }
      if (nearest.type === 'capybara' || nearest.type === 'thief') {
        this.finishEnemyConversion(nearest);
      } else if (nearest.type === 'alligator' || nearest.type === 'snake') {
        this.defeatRiverCreature(nearest);
      } else if (nearest.type === 'rat' || nearest.type === 'bear' || nearest.type === 'veioSaco') {
        this.defeatForestEnemy(nearest);
      } else if (nearest.type === 'spiderRat' || nearest.type === 'bat') {
        this.defeatHouseEnemy(nearest);
      }
    }
  }

  triggerCaptainShieldAttack() {
    this.player.actionType = 'captainShield';
    this.player.actionTimer = 0.52;
    this.audio.playBaseballSwing();
    const dir = this.player.facing || 1;
    let pushedAny = false;

    if (this.boss) {
      const pushDir = this.boss.x >= this.player.x ? 1 : -1;
      this.boss.x = Math.max(90, Math.min(this.logicalWidth - 90, this.boss.x + pushDir * 150));
      this.boss.vx = pushDir * Math.max(Math.abs(this.boss.vx || 140), 190);
      this.hitBoss('kick');
      pushedAny = true;
    }

    for (const enemy of this.enemies) {
      if (enemy.state !== 'active') continue;
      const dist = Math.hypot(this.player.x - enemy.x, (this.player.y - 35) - (enemy.y - 20));
      if (dist <= 185) {
        if (enemy.type === 'kidBike') {
          this.penalizeKidBikeWeaponHit(enemy);
          return;
        }
        const pushDir = enemy.x >= this.player.x ? 1 : -1;
        enemy.x = Math.max(60, Math.min(this.stageConfig.worldWidth - 60, enemy.x + pushDir * 135));
        enemy.vx = pushDir * Math.max(Math.abs(enemy.vx || 120), 215);
        enemy.facing = pushDir;
        enemy.direction = pushDir;
        enemy.patrolDir = pushDir;
        pushedAny = true;
        this.floatingEffects.push({
          type: 'text',
          x: enemy.x,
          y: enemy.y - 72,
          text: '🛡️ REBATIDO!!',
          color: '#60a5fa',
          timer: 1.0,
          maxTimer: 1.0
        });
      }
    }

    if (this.fireplaceState && this.fireplaceState.birds.length > 0) {
      for (const b of this.fireplaceState.birds) {
        const dist = Math.hypot(this.player.x - b.x, (this.player.y - 44) - b.y);
        if (dist <= 165) {
          const pushDir = b.x >= this.player.x ? 1 : -1;
          b.vx = pushDir * Math.max(Math.abs(b.vx), 210);
          b.x += pushDir * 60;
          pushedAny = true;
        }
      }
    }

    if (!pushedAny) {
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x + dir * 24,
        y: this.player.y - 96,
        text: '🛡️ ESCUDO!',
        color: '#93c5fd',
        timer: 0.7,
        maxTimer: 0.7
      });
    }
  }

  triggerThorHammerAttack() {
    // Impede lançar outra marreta enquanto o Mjölnir ainda está voando/voltando!
    if (this.playerProjectiles.some((p) => p.type === 'thorHammer')) return;

    this.player.actionType = 'thorHammer';
    this.player.actionTimer = 0.34;
    this.audio.playBaseballSwing();
    this.audio.playThunder();

    const dir = this.player.facing || 1;
    const aimUp = this.input.isAimingUp();
    const startY = this.player.y - (this.stageConfig.isRiverStage && !this.boss ? 24 : 48);

    this.playerProjectiles.push({
      type: 'thorHammer',
      x: this.player.x + dir * 24,
      y: startY,
      vx: aimUp ? 0 : dir * 640,
      vy: aimUp ? -620 : 0,
      dir,
      aimUp,
      phase: 'out',
      traveled: 0,
      maxDist: aimUp ? 340 : 370,
      speed: 640,
      returnSpeed: 720,
      rotation: 0,
      hitBoss: false,
      life: 4.0
    });
  }

  // =========================================================================
  // FASE 10 — A LAREIRA ALAGADA (CASA DO LUIZ FELIPE — 2 MINUTOS)
  // =========================================================================

  handleFireplaceHandAction() {
    const fs = this.fireplaceState;
    if (!fs) return;

    this.player.actionType = fs.hasMop ? 'mopWipe' : 'hand';
    this.player.actionTimer = 0.44;

    // 1. Perto do Luiz Felipe: pega o rodo com pano e ele fala "De novo água na lareira!!!" (mesmo já estando com o rodo!)
    if (Math.abs(this.player.x - fs.luizFelipe.x) <= 125) {
      fs.luizFelipe.speechText = 'Ah, eu não acredito! Entrou água de novo!! 💧';
      fs.luizFelipe.speechTimer = 5.5;
      if (this.audio.activeVoiceKey !== 'luiz-felipe') {
        this.audio.playNpcVoice('luiz-felipe', (d) => {
          fs.luizFelipe.speechTimer = d;
        });
      }
      if (!fs.hasMop) {
        fs.hasMop = true;
        this.audio.playCollectTrash();
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 105,
          text: '🧹 Rodo com pano pego! Enxugue a água!',
          color: '#86efac',
          timer: 2.0,
          maxTimer: 2.0
        });
        return;
      }
    }

    // 2. Matar passarinho com a mãozinha
    let nearestBirdIdx = -1;
    let nearestBirdDist = Infinity;
    for (let i = 0; i < fs.birds.length; i += 1) {
      const b = fs.birds[i];
      const d = Math.hypot(this.player.x - b.x, (this.player.y - 46) - b.y);
      if (d <= 128 && d < nearestBirdDist) {
        nearestBirdDist = d;
        nearestBirdIdx = i;
      }
    }
    if (nearestBirdIdx >= 0) {
      const b = fs.birds[nearestBirdIdx];
      fs.birds.splice(nearestBirdIdx, 1);
      const birdPts = this.addScore(150, true);
      this.capybaraCoins += 1;
      this.audio.playBossHit();
      this.floatingEffects.push({
        type: 'text',
        x: b.x,
        y: b.y - 24,
        text: birdPts > 0 ? `🐦 Passarinho K.O.! +1 🪙 +${birdPts}` : '🐦 Passarinho K.O.! +1 🪙',
        color: '#fde047',
        timer: 1.1,
        maxTimer: 1.1
      });
      this.emitHud();
      return;
    }

    // 3. Enxugar poça d'água com o rodo com pano
    let nearestPuddleIdx = -1;
    let nearestPuddleDist = Infinity;
    for (let i = 0; i < fs.puddles.length; i += 1) {
      const p = fs.puddles[i];
      const d = Math.abs(this.player.x - p.x);
      if (d <= 105 && d < nearestPuddleDist) {
        nearestPuddleDist = d;
        nearestPuddleIdx = i;
      }
    }
    if (nearestPuddleIdx >= 0) {
      if (!fs.hasMop) {
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 100,
          text: 'Pegue o rodo com o Luiz Felipe! 🧹',
          color: '#fca5a5',
          timer: 1.3,
          maxTimer: 1.3
        });
        return;
      }
      const p = fs.puddles[nearestPuddleIdx];
      fs.puddles.splice(nearestPuddleIdx, 1);
      fs.cleanedCount += 1;
      const puddlePts = this.addScore(100, false);
      this.capybaraCoins += 1;
      this.audio.playMopWipe();
      this.floatingEffects.push({
        type: 'text',
        x: p.x,
        y: p.y - 38,
        text: puddlePts > 0 ? `🧹 Enxugado! +1 🪙 +${puddlePts}` : '🧹 Enxugado! +1 🪙',
        color: '#7dd3fc',
        timer: 1.0,
        maxTimer: 1.0
      });
      this.emitHud();
    }
  }

  updateFireplaceStage(dt) {
    const fs = this.fireplaceState;
    if (!fs) return;

    const prevSec = Math.ceil(fs.timeLeft);
    fs.timeLeft = Math.max(0, fs.timeLeft - dt);
    if (Math.ceil(fs.timeLeft) !== prevSec) {
      this.emitHud();
    }
    if (fs.timeLeft <= 0) {
      fs.puddles = [];
      fs.birds = [];
      if (!this.stagePortal) {
        this.spawnStagePortal(Math.round(this.logicalWidth * 0.68), 138, 'completeStage');
      }
      return;
    }

    if (fs.luizFelipe.speechTimer > 0) fs.luizFelipe.speechTimer = Math.max(0, fs.luizFelipe.speechTimer - dt);
    if (fs.toddler.cryTimer > 0) fs.toddler.cryTimer = Math.max(0, fs.toddler.cryTimer - dt);
    if (fs.lightningFlash > 0) fs.lightningFlash = Math.max(0, fs.lightningFlash - dt);
    if (fs.floodWarnCooldown > 0) fs.floodWarnCooldown = Math.max(0, fs.floodWarnCooldown - dt);

    // Trovões e relâmpagos na janela!
    fs.thunderTimer -= dt;
    if (fs.thunderTimer <= 0) {
      fs.lightningFlash = 0.45;
      this.audio.playThunder();
      fs.thunderTimer = 6.5 + Math.random() * 6.5;
    }

    // Helper para recomeçar a Fase da Lareira ao atingir 3 poças ou 4 passarinhos
    const restartFireplaceStage = (luizSpeech, bannerText) => {
      this.handlePlayerHit();
      if (this.state === 'playing') {
        fs.timeLeft = this.stageConfig.fireplaceTimeLimit || 120;
        fs.puddles = [];
        fs.birds = [];
        fs.cleanedCount = 0;
        fs.puddleSpawnTimer = 2.0;
        fs.birdSpawnTimer = 5.5;
        fs.floodWarnCooldown = 0;
        fs.luizFelipe.speechText = luizSpeech;
        fs.luizFelipe.speechTimer = 3.0;
        this.floatingEffects.push({
          type: 'text',
          x: this.logicalWidth / 2,
          y: 170,
          text: bannerText,
          color: '#fca5a5',
          timer: 2.2,
          maxTimer: 2.2
        });
        this.emitHud();
      }
    };

    // Água vazando pela lareira formando poças na área central livre dos botões virtuais (3 poças = recomeça a fase!)
    fs.puddleSpawnTimer -= dt;
    if (fs.puddleSpawnTimer <= 0 && fs.puddles.length < 3) {
      const minX = 290;
      const maxX = Math.max(minX + 80, this.logicalWidth - 370);
      const px = minX + Math.random() * (maxX - minX);
      fs.puddles.push({
        id: fs.puddleId++,
        x: px,
        y: GROUND_Y,
        rx: 34 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2
      });
      fs.puddleSpawnTimer = 2.6 + Math.random() * 1.4;
    }

    if (fs.puddles.length >= 3) {
      restartFireplaceStage('3 poças! Alagou tudo! Começa de novo!! 💧', '💧 3 POÇAS D\'ÁGUA! Recomeçando...');
      return;
    }

    // Alerta preventivo quando houver 2 poças
    if (fs.puddles.length === 2 && fs.floodWarnCooldown <= 0) {
      fs.floodWarnCooldown = 4.5;
      fs.luizFelipe.speechText = 'Cuidado! Mais 1 poça e alaga tudo!! 💧';
      fs.luizFelipe.speechTimer = 2.6;
    }

    // Passarinhos caindo da lareira de vez em quando (4 passarinhos = recomeça a fase!)
    if (this.fireplaceBirdVoiceCooldown > 0) {
      this.fireplaceBirdVoiceCooldown = Math.max(0, this.fireplaceBirdVoiceCooldown - dt);
    }
    fs.birdSpawnTimer -= dt;
    if (fs.birdSpawnTimer <= 0 && fs.birds.length < 4) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      fs.birds.push({
        id: fs.birdId++,
        x: Math.round(this.logicalWidth * 0.525),
        y: 325,
        vx: dir * (115 + Math.random() * 45),
        vy: 85,
        phase: Math.random() * Math.PI * 2
      });
      if (this.fireplaceBirdVoiceCooldown <= 0) {
        this.fireplaceBirdVoiceCooldown = 8.0;
        this.audio.playNpcVoice('filipinho-lareira');
      }
      fs.birdSpawnTimer = 6.8 + Math.random() * 4.2;
    }

    if (fs.birds.length >= 4) {
      restartFireplaceStage('4 passarinhos na sala! Começa de novo!! 🐦', '🐦 4 PASSARINHOS NA SALA! Recomeçando...');
      return;
    }

    for (let i = fs.birds.length - 1; i >= 0; i -= 1) {
      const b = fs.birds[i];
      b.phase += dt * 12;
      b.x += b.vx * dt;
      if (b.y < GROUND_Y - 54) {
        b.y += b.vy * dt;
      } else {
        b.y = GROUND_Y - 54 + Math.sin(b.phase) * 16;
      }
      if (b.x < 70) b.vx = Math.abs(b.vx);
      if (b.x > this.logicalWidth - 70) b.vx = -Math.abs(b.vx);

      if (this.player.invulnTimer <= 0) {
        if (Math.hypot(this.player.x - b.x, (this.player.y - 44) - b.y) < 34) {
          fs.birds.splice(i, 1);
          this.handlePlayerHit();
        }
      }
    }
  }

  // =========================================================================
  // FASE 11 — PROCURA MEU GATO! (FUGA CASA 23 -> MARIO -> CASA 25 -> MANU!)
  // =========================================================================

  handleFindCatHandAction() {
    const fc = this.findCatState;
    if (!fc || fc.phase === 'catPicked' || fc.phase === 'reunited') return;

    this.player.actionType = 'hand';
    this.player.actionTimer = 0.36;

    // 1. Se o Mario já deu a dica e o Pirulito está perto da gata na grama da Casa 25 -> PEGA A GATA!
    if (fc.marioSpoke && !fc.catPicked && Math.abs(this.player.x - fc.catPos.x) <= 135) {
      fc.catPicked = true;
      fc.phase = 'catPicked';
      this.addScore(350, false);
      this.capybaraCoins += 10;
      this.audio.playStageClear();
      const manuStartX = Math.max(60, this.player.x - 320);
      this.player.facing = -1;
      fc.manu = {
        name: 'Manu',
        x: manuStartX,
        y: GROUND_Y,
        facing: 1,
        holdingCat: false,
        walkPhase: 0,
        speechText: 'Minha gatinha!! Já tô indo!! 🐱',
        speechTimer: 3.5
      };
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 115,
        text: '🐱 Gata resgatada! Olha a Manu chegando!!',
        color: '#f9a8d4',
        timer: 2.4,
        maxTimer: 2.4
      });
      this.emitHud();
      return;
    }

    // 2. Perguntar ao NPC mais próximo do condomínio
    let nearestNpc = null;
    let nearestDist = Infinity;
    for (const house of this.houses) {
      for (const npc of house.npcs || []) {
        const dist = Math.abs(this.player.x - npc.x);
        if (dist <= 165 && dist < nearestDist) {
          nearestNpc = npc;
          nearestDist = dist;
        }
      }
    }
    if (nearestNpc) {
      this.interactWithNpc(nearestNpc);
    }
  }

  updateFindCatStage(dt) {
    const fc = this.findCatState;
    if (!fc) return;

    // Relâmpagos e trovões durante toda a fase
    if (fc.lightningFlash > 0) {
      fc.lightningFlash = Math.max(0, fc.lightningFlash - dt);
    }
    fc.thunderTimer -= dt;
    if (fc.thunderTimer <= 0) {
      fc.lightningFlash = 0.48;
      this.audio.playThunder();
      fc.thunderTimer = 5.5 + Math.random() * 6.0;
    }

    // Abertura: gata fugindo correndo da Casa 23
    if (fc.phase === 'fleeing' && fc.fleeCat && fc.fleeCat.active) {
      fc.fleeCat.x += fc.fleeCat.vx * dt;
      fc.fleeCat.timer -= dt;
      if (fc.fleeCat.timer <= 0) {
        fc.fleeCat.active = false;
        fc.phase = 'searching';
      }
    }

    // Animação da Manu vindo pegar a gata no colo!
    if (fc.phase === 'catPicked' && fc.manu) {
      const targetX = this.player.x - 52;
      const dx = targetX - fc.manu.x;
      fc.manu.walkPhase += dt * 11;
      if (Math.abs(dx) > 6) {
        const dir = dx >= 0 ? 1 : -1;
        fc.manu.facing = dir;
        fc.manu.x += dir * 145 * dt;
      } else {
        fc.manu.x = targetX;
        fc.manu.holdingCat = true;
        fc.manu.speechText = 'Minha gatinha!! Muito obrigada, Pirulito!! ❤️';
        fc.manu.speechTimer = 3.8;
        fc.phase = 'reunited';
        fc.finishTimer = 4.0;
        this.audio.playStageClear();
        this.audio.playNpcVoice('manu', (d) => {
          if (this.findCatState && this.findCatState.manu) {
            this.findCatState.manu.speechTimer = Math.max(0.5, d);
            this.findCatState.finishTimer = Math.max(this.findCatState.finishTimer, d + 0.4);
          }
        });
        const catBonus = this.addScore(500, false);
        this.floatingEffects.push({
          type: 'text',
          x: fc.manu.x + 22,
          y: GROUND_Y - 132,
          text: catBonus > 0 ? `💖🐱 Gata devolvida para a Manu! +${catBonus}` : '💖🐱 Gata devolvida para a Manu!',
          color: '#f9a8d4',
          timer: 2.6,
          maxTimer: 2.6
        });
        this.emitHud();
      }
    } else if (fc.phase === 'reunited') {
      fc.finishTimer -= dt;
      if (fc.finishTimer <= 0) {
        fc.phase = 'portalReady';
        const portalX = Math.min(this.stageConfig.worldWidth - 110, this.player.x + 125);
        this.spawnStagePortal(portalX, 138);
      }
    }
  }

  // =========================================================================
  // PORTAL DE ABDUÇÃO (FASES 1, 2, INVERNO, HALLOWEEN E PROCURA MEU GATO!)
  // =========================================================================

  spawnStagePortal(x, y = 138, onCompleteAction = 'completeStage') {
    if (this.stagePortal) return;
    this.stagePortal = {
      x,
      y,
      onCompleteAction,
      openProgress: 0,
      abducting: false,
      abductProgress: 0,
      startY: GROUND_Y,
      enteredPlayers: this.mpPortalPlayers || []
    };
    this.audio.playScannerBeep();
    this.floatingEffects.push({
      type: 'text',
      x,
      y: y + 90,
      text: '🌀 PORTAL ABERTO! Vá debaixo dele!',
      color: '#67e8f9',
      timer: 2.6,
      maxTimer: 2.6
    });
  }

  updateStagePortal(dt) {
    const p = this.stagePortal;
    if (!p || p.waitingPeers) return;

    p.openProgress = Math.min(1, p.openProgress + dt * 2.2);

    if (!p.abducting) {
      const isRiver = Boolean(this.stageConfig.isRiverStage && !this.boss);
      const yOk = isRiver || Math.abs(this.player.y - GROUND_Y) <= 65;
      const xTol = isRiver ? 72 : 48;
      if (p.openProgress >= 0.65 && Math.abs(this.player.x - p.x) <= xTol && yOk) {
        p.abducting = true;
        p.abductProgress = 0;
        p.startY = this.player.y;
        this.player.vx = 0;
        this.player.vy = 0;
        this.audio.playStageClear();
        this.audio.playPositionalSfx('sfx-portal', p.x, this.player.x, { maxVolume: 0.58, minVolume: 0.15, maxDist: 800, maxDuration: 1.45 });
        this.floatingEffects.push({
          type: 'text',
          x: p.x,
          y: Math.min(GROUND_Y - 125, this.player.y - 90),
          text: '🛸🌀 ABDUZIDO PARA A PRÓXIMA FASE!!',
          color: '#a5f3fc',
          timer: 1.8,
          maxTimer: 1.8
        });
      }
      return;
    }

    p.abductProgress = Math.min(1, p.abductProgress + dt * 0.68);
    this.player.x += (p.x - this.player.x) * Math.min(1, dt * 8);
    const ease = p.abductProgress * p.abductProgress;
    this.player.y = p.startY + (p.y + 18 - p.startY) * ease;

    if (p.abductProgress >= 1) {
      const action = p.onCompleteAction || 'completeStage';
      const isMpWait = Boolean(this.mpRoom && this.mpRoom.inGame);
      this.player.abducted = true;
      // Portal leva diretamente para o Chefão (Rio, Bike, Casa Limpa da Skincare)
      if (!this.boss && (action === 'startBoss' || this.stageConfig.isSpiderRatStage)) {
        if (isMpWait) {
          p.abducting = false;
          p.waitingPeers = true;
          p.enteredPlayers = this.mpPortalPlayers || [];
          this.mpCallbacks.onBossPortalEnter?.('direct');
          return;
        }
        this.stagePortal = null;
        this.player.y = GROUND_Y;
        this.startBossBattle();
        return;
      }
      // Se foi abduzido no final da rua de uma fase com Chefão (Fases 2, 4 e 10), entra o Pedro chamando o Chefão!
      if (!this.boss && this.stageConfig.bossType && this.ironGate && !this.ironGate.passed) {
        if (isMpWait) {
          p.abducting = false;
          p.waitingPeers = true;
          p.enteredPlayers = this.mpPortalPlayers || [];
          this.mpCallbacks.onBossPortalEnter?.('pedro');
          return;
        }
        this.stagePortal = null;
        this.ironGate.passed = true;
        this.player.y = GROUND_Y;
        this.triggerPedroBeforeBoss();
        return;
      }
      // Segurança multiplayer: se o Chefão ainda está vivo, nunca pula para a próxima fase!
      if (this.boss && !this.boss.defeated) {
        this.stagePortal = null;
        this.player.abducted = false;
        this.player.y = GROUND_Y;
        return;
      }
      if (isMpWait) {
        p.abducting = false;
        p.waitingPeers = true;
        p.enteredPlayers = this.mpPortalPlayers || [];
      } else {
        this.stagePortal = null;
      }
      this.boss = null;
      this.rodolfo = null;
      this.milenaRescue = null;
      this.bossProjectiles = [];
      this.completeStage();
    }
  }

  // =========================================================================
  // FASE 12 — CASA DE MÁQUINAS DA PISCINA (MANGUEIRA + GUINA REI DAS MINAS)
  // =========================================================================

  handlePumpRoomHandAction() {
    const pr = this.pumpRoomState;
    if (!pr || pr.phase !== 'pumping') return;

    this.player.actionType = 'pumpHose';
    this.player.actionTimer = 0.24;
    this.player.facing = -1;
    pr.pumpPulseTimer = 0.28;
    pr.pumpCount += 1;
    pr.waterLevel = Math.max(0, pr.waterLevel - 5.4);
    this.audio.playMopWipe();

    if (pr.waterLevel <= 0) {
      pr.waterLevel = 0;
      pr.phase = 'guinaWalk';
      this.capybaraCoins += 100;
      this.addScore(600, false);
      this.audio.playStageClear();
      pr.guina.speechText = 'Eu sou Guina rei das minas!!!!!';
      pr.guina.speechTimer = 4.2;
      this.audio.playNpcVoice('guina-rei-das-minas', (d) => {
        pr.guina.speechTimer = d;
      });
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth / 2,
        y: 165,
        text: '💧 ÁGUA ZERADA! +100 🪙 MOEDAS CAPIVARA!',
        color: '#4ade80',
        timer: 2.6,
        maxTimer: 2.6
      });
      this.emitHud();
    }
  }

  updatePumpRoomStage(dt) {
    const pr = this.pumpRoomState;
    if (!pr) return;

    if (pr.pumpPulseTimer > 0) pr.pumpPulseTimer = Math.max(0, pr.pumpPulseTimer - dt);
    if (pr.lightningFlash > 0) pr.lightningFlash = Math.max(0, pr.lightningFlash - dt);
    if (pr.guina.speechTimer > 0) pr.guina.speechTimer = Math.max(0, pr.guina.speechTimer - dt);

    // Trovões e relâmpagos na janela
    pr.thunderTimer -= dt;
    if (pr.thunderTimer <= 0) {
      pr.lightningFlash = 0.48;
      this.audio.playThunder();
      pr.thunderTimer = 5.5 + Math.random() * 5.5;
    }

    if (pr.phase === 'pumping') {
      const prevPct = Math.round(pr.waterLevel);
      const waterRate = 10.8 * (this.difficulty ? this.difficulty.pumpWaterMult : 1);
      pr.waterLevel = Math.min(100, pr.waterLevel + waterRate * dt);
      if (Math.round(pr.waterLevel) !== prevPct) {
        this.emitHud();
      }

      // Ratos e aranhas passando no chão da Casa de Máquinas (quantidade escala com a dificuldade!)
      const maxCritters = Math.max(2, Math.round(3 * (this.difficulty ? this.difficulty.maxEnemiesMult : 1)));
      pr.critterSpawnTimer = (pr.critterSpawnTimer ?? 2.2) - dt;
      if (pr.critterSpawnTimer <= 0 && pr.critters.length < maxCritters) {
        const fromLeft = Math.random() < 0.5;
        const kind = Math.random() < 0.52 ? 'rat' : 'spider';
        const baseSpd = kind === 'rat' ? 145 : 110;
        const spd = baseSpd * (this.difficulty ? this.difficulty.enemySpeedMult : 1);
        pr.critters.push({
          id: pr.critterId++,
          kind,
          x: fromLeft ? -24 : this.logicalWidth + 24,
          y: GROUND_Y,
          vx: fromLeft ? spd : -spd,
          phase: Math.random() * Math.PI * 2
        });
        if (kind === 'rat' && this.ratSfxCooldown <= 0) {
          this.ratSfxCooldown = 3.2 + Math.random() * 1.2;
          this.audio.playSfx('sfx-ratos', 0.32, fromLeft ? -0.6 : 0.6);
        }
        const baseInt = 2.4 + Math.random() * 1.8;
        pr.critterSpawnTimer = Math.max(0.85, baseInt * (this.difficulty ? this.difficulty.spawnIntervalMult : 1));
      }

      for (let i = pr.critters.length - 1; i >= 0; i -= 1) {
        const c = pr.critters[i];
        c.x += c.vx * dt;
        c.phase += dt * 14;
        if (c.x < -60 || c.x > this.logicalWidth + 60) {
          pr.critters.splice(i, 1);
          continue;
        }
        // Pular em cima mata o rato/aranha!
        if (this.player.vy > 0 && this.player.y < GROUND_Y - 8 && Math.abs(this.player.x - c.x) <= 36) {
          this.killPumpRoomCritter(i);
          this.player.vy = -340;
          continue;
        }
        if (this.player.invulnTimer <= 0 && Math.abs(this.player.x - c.x) <= 28 && Math.abs(this.player.y - GROUND_Y) <= 26) {
          pr.critters.splice(i, 1);
          this.handlePlayerHit();
        }
      }

      if (pr.waterLevel >= 100) {
        this.handlePlayerHit();
        if (this.state === 'playing') {
          pr.waterLevel = 48;
          pr.guina.speechText = 'Alagou tudo! Começa de novo!!';
          pr.guina.speechTimer = 2.8;
          this.floatingEffects.push({
            type: 'text',
            x: this.logicalWidth / 2,
            y: 170,
            text: '💧 NÍVEL MÁXIMO ATINGIDO! Recomeçando...',
            color: '#fca5a5',
            timer: 2.0,
            maxTimer: 2.0
          });
          this.emitHud();
        }
      }
    } else if (pr.phase === 'guinaWalk') {
      const targetX = this.player.x + 28;
      const dx = targetX - pr.guina.x;
      pr.guina.walkPhase += dt * 10;
      if (Math.abs(dx) > 5) {
        const dir = dx >= 0 ? 1 : -1;
        pr.guina.facing = dir;
        pr.guina.x += dir * 135 * dt;
      } else {
        pr.guina.x = targetX;
        pr.guina.hugging = true;
        pr.phase = 'guinaHug';
        pr.cutsceneTimer = 2.1;
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x + 14,
          y: GROUND_Y - 125,
          text: '🤗 Abraço do Guina!!',
          color: '#fde047',
          timer: 2.0,
          maxTimer: 2.0
        });
      }
    } else if (pr.phase === 'guinaHug') {
      pr.cutsceneTimer -= dt;
      if (pr.cutsceneTimer <= 0) {
        pr.phase = 'guinaBye';
        pr.cutsceneTimer = 4.2;
        pr.guina.speechText = 'Não volta tarde hein!!!!';
        pr.guina.speechTimer = 4.2;
        this.audio.playNpcVoice('guina-nao-volta-tarde', (d) => {
          pr.guina.speechTimer = d;
          pr.cutsceneTimer = Math.max(2.8, d + 0.5);
        });
      }
    } else if (pr.phase === 'guinaBye') {
      pr.cutsceneTimer -= dt;
      if (pr.cutsceneTimer <= 0) {
        pr.phase = 'portalReady';
        pr.guina.hugging = false;
        this.spawnStagePortal(280, 138, 'completeStage');
      }
    }
  }

  killPumpRoomCritter(idx) {
    const pr = this.pumpRoomState;
    if (!pr || !pr.critters || !pr.critters[idx]) return;
    const c = pr.critters[idx];
    pr.critters.splice(idx, 1);
    this.addScore(100, true);
    this.capybaraCoins += 1;
    this.audio.playBossHit();
    this.floatingEffects.push({
      type: 'text',
      x: c.x,
      y: c.y - 38,
      text: c.kind === 'rat' ? `🐀 Rato K.O.! +1 🪙` : `🕷️ Aranha K.O.! +1 🪙`,
      color: '#fde047',
      timer: 1.0,
      maxTimer: 1.0
    });
    this.emitHud();
  }

  attackPumpRoomCritters(range = 130) {
    const pr = this.pumpRoomState;
    if (!pr || !pr.critters || pr.critters.length === 0) return false;
    let nearestIdx = -1;
    let nearestDist = Infinity;
    for (let i = 0; i < pr.critters.length; i += 1) {
      const d = Math.abs(this.player.x - pr.critters[i].x);
      if (d <= range && d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }
    if (nearestIdx >= 0) {
      this.killPumpRoomCritter(nearestIdx);
      return true;
    }
    return false;
  }

  updateHarryCutscene(dt) {
    const h = this.harryCutscene;
    if (!h) return;
    if (h.phase === 'walkIn') {
      const targetX = this.player.x + (h.x >= this.player.x ? 58 : -58);
      const dx = targetX - h.x;
      h.facing = dx >= 0 ? 1 : -1;
      const step = 250 * dt;
      if (Math.abs(dx) <= step + 4) {
        h.x = targetX;
        h.facing = this.player.x >= h.x ? 1 : -1;
        this.player.facing = h.x >= this.player.x ? 1 : -1;
        h.phase = 'deliver';
        h.timer = 2.6;
        h.speechText = 'Use com sabedoria!!! ⚡🪄';
        this.audio.playNpcVoice('harry-use-sabedoria');
      } else {
        h.x += Math.sign(dx) * step;
        h.walkCycle += dt * 11;
      }
    } else if (h.phase === 'deliver') {
      h.facing = this.player.x >= h.x ? 1 : -1;
      h.timer -= dt;
      if (h.timer <= 0) {
        h.wandHanded = true;
        this.addItemToBackpack('vanishWand');
        this.audio.playStageClear();
        this.unlockShowcase = {
          badge: '🏆 CONQUISTA SECRETA DESBLOQUEADA!',
          title: 'VARINHA DO SUMIÇO!',
          subtitle: '🪄 Faz sumir todos os inimigos por 20s • Guardada na Mochila (S)!',
          footer: '⚡ Segredo da Karina & Harry Potter descoberto!',
          spriteKey: 'itemVanishWand',
          timer: 3.8,
          maxTimer: 3.8
        };
        this.emitHud();
        h.phase = 'vanish';
        h.timer = 0.75;
      }
    } else if (h.phase === 'vanish') {
      h.timer -= dt;
      if (h.timer <= 0) {
        this.harryCutscene = null;
        this.dogWalkState = null;
        this.michaelGuinaEvent = null;
        this.fallingAirTargets = [];
        this.skyAirplaneDestroyed = false;
      }
    }
  }

  applyVanishWandMagic() {
    if (!this.enemies || this.enemies.length === 0) return;
    let vanishedAny = false;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (!enemy || enemy.state !== 'active') continue;
      if (enemy.type === 'kidBike') continue;
      // Faz sumir inimigos visíveis na tela (ou bem próximos do Pirulito) com efeito mágico!
      const inView =
        (enemy.x >= this.cameraX - 40 && enemy.x <= this.cameraX + this.logicalWidth + 40) ||
        Math.abs(enemy.x - this.player.x) <= 460;
      if (!inView) continue;

      this.enemies.splice(i, 1);
      vanishedAny = true;
      const pts = this.addScore(120, true);
      this.floatingEffects.push({
        type: 'text',
        x: enemy.x,
        y: (enemy.y || GROUND_Y) - 56,
        text: pts > 0 ? `🪄✨ SUMIU! +${pts}` : '🪄✨ SUMIU!',
        color: '#7dd3fc',
        timer: 1.0,
        maxTimer: 1.0
      });
    }
    if (vanishedAny) {
      this.audio.playCollectTrash();
      this.emitHud();
    }
  }

  updateDogWalk(dt) {
    const dw = this.dogWalkState;
    if (!dw) return;
    const dir = this.player.facing || 1;

    if (dw.phase === 'leashing') {
      dw.timer -= dt;
      // Os 2 cachorros (Golden e Bernese) saem da grama da Casa 4 e descem até a calçada onde está o Pirulito!
      for (const dog of dw.dogs) {
        const targetX = this.player.x + dir * dog.offset;
        const dx = targetX - dog.x;
        const dy = GROUND_Y - dog.y;
        if (Math.abs(dx) > 4) {
          dog.facing = dx >= 0 ? 1 : -1;
          dog.x += Math.sign(dx) * Math.min(Math.abs(dx), 230 * dt);
          dog.walkCycle += dt * 15;
        } else {
          dog.facing = dir;
        }
        if (Math.abs(dy) > 1) {
          dog.y += Math.sign(dy) * Math.min(Math.abs(dy), 90 * dt);
        } else {
          dog.y = GROUND_Y;
        }
      }
      if (!dw.leashesAttached && dw.timer <= 0.95) {
        dw.leashesAttached = true;
        this.player.actionType = 'hand';
        this.player.actionTimer = 0.55;
        this.audio.playCollectTrash();
        this.audio.playDogBark(1.25);
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x + dir * 48,
          y: this.player.y - 98,
          text: '🐾 Coleiras presas! Passeio de 20s! 🐶',
          color: '#fde047',
          timer: 1.8,
          maxTimer: 1.8
        });
      }
      if (dw.timer <= 0) {
        dw.phase = 'walking';
        dw.timer = 20;
      }
      return;
    }

    if (dw.phase === 'walking') {
      dw.timer = Math.max(0, dw.timer - dt);
      for (const dog of dw.dogs) {
        if (dog.biteTimer > 0) dog.biteTimer = Math.max(0, dog.biteTimer - dt);

        // Procura Capivara próxima para avançar e morder!
        let targetCap = null;
        let bestDist = Infinity;
        for (const enemy of this.enemies) {
          if (!enemy || enemy.state !== 'active' || enemy.type !== 'capybara') continue;
          const d = Math.abs(enemy.x - dog.x);
          const dPlayer = Math.abs(enemy.x - this.player.x);
          if ((d <= 125 || dPlayer <= 155) && d < bestDist) {
            bestDist = d;
            targetCap = enemy;
          }
        }

        if (targetCap) {
          const dx = targetCap.x - dog.x;
          dog.facing = dx >= 0 ? 1 : -1;
          dog.x += Math.sign(dx) * Math.min(Math.abs(dx), 380 * dt);
          dog.walkCycle += dt * 20;
          if (Math.abs(targetCap.x - dog.x) <= 44) {
            dog.biteTimer = 0.45;
            this.audio.playDogBark(dog.pitch || 1.2);
            this.finishEnemyConversion(targetCap);
            this.floatingEffects.push({
              type: 'text',
              x: targetCap.x,
              y: GROUND_Y - 72,
              text: '🐶💥 NHAC! MORDIDA!',
              color: '#fde047',
              timer: 1.0,
              maxTimer: 1.0
            });
          }
        } else {
          // Trota alegre na frente do Pirulito preso na coleira
          const desiredX = this.player.x + dir * dog.offset;
          const dx = desiredX - dog.x;
          if (Math.abs(dx) > 5) {
            dog.facing = dx >= 0 ? 1 : -1;
            dog.x += dx * Math.min(1, dt * 7.5);
            dog.walkCycle += dt * 14;
          } else {
            dog.facing = dir;
            if (Math.abs(this.player.vx) > 8) {
              dog.walkCycle += dt * 13;
            }
          }
        }
        dog.y = GROUND_Y;
      }

      if (dw.timer <= 0) {
        dw.phase = 'leaving';
        dw.timer = 2.6;
        dw.leashesAttached = false;
        this.audio.playDogBark(1.1);
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 110,
          text: '🐶 Passeio acabou! Voltando pra grama da Milena!',
          color: '#fef08a',
          timer: 1.8,
          maxTimer: 1.8
        });
      }
      return;
    }

    if (dw.phase === 'leaving') {
      dw.timer -= dt;
      let allHome = true;
      for (const dog of dw.dogs) {
        const dx = (dog.homeX ?? this.player.x - 160) - dog.x;
        const dy = (dog.homeY ?? GROUND_Y - 22) - dog.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 8) {
          allHome = false;
          dog.facing = dx >= 0 ? 1 : -1;
          const speed = Math.min(dist, 340 * dt);
          dog.x += (dx / dist) * speed;
          dog.y += (dy / dist) * speed;
          dog.walkCycle += dt * 17;
        }
      }
      if (allHome || dw.timer <= 0) {
        this.dogWalkState = null;
      }
    }
  }

  spawnFallingAirTarget(kind, x, y, dir = 1) {
    this.fallingAirTargets.push({
      kind, // 'airplane' | 'ufo' | 'owl' | 'bat'
      x,
      y,
      vx: dir * (75 + Math.random() * 45),
      vy: -65,
      rotation: 0,
      rotSpeed: dir * (4.2 + Math.random() * 2.5),
      dir,
      smokeTrail: []
    });
  }

  updateFallingAirTargets(dt) {
    for (let i = this.fallingAirTargets.length - 1; i >= 0; i -= 1) {
      const f = this.fallingAirTargets[i];
      f.vy += 440 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rotation += f.rotSpeed * dt;
      f.smokeTrail.push({ x: f.x, y: f.y, age: 0 });
      if (f.smokeTrail.length > 18) f.smokeTrail.shift();
      for (const s of f.smokeTrail) s.age += dt;

      if (f.y >= GROUND_Y - 10) {
        this.fallingAirTargets.splice(i, 1);
        this.audio.playExplosion();
        this.explodeGrenade(f.x, GROUND_Y - 12);
      }
    }
  }

  render() {
    this.renderer.render({
      elapsedTime: this.elapsedTime,
      voiceMouthLevel: this.audio.getVoiceMouthLevel(),
      isVoicePlaying: this.audio.isVoicePlaying(),
      activeVoiceKey: this.audio.activeVoiceKey || null,
      cameraX: this.cameraX,
      stageConfig: this.stageConfig,
      capybaraCoins: this.capybaraCoins,
      backpackEntries: this.backpackUi.open ? this.getBackpackEntries() : [],
      shopItems:
        this.barMazola && this.barMazola.shelfMode && this.barMazola.shelfMode !== 'jukebox'
          ? this.getShopItems(this.barMazola.shelfMode)
          : [],
      jukeboxTracks: this.barMazola && this.barMazola.shelfMode === 'jukebox' ? this.getJukeboxTracks() : [],
      dayTime: this.dayTime,
      timeOfDay: this.getTimeOfDay(),
      houses: this.houses,
      player: this.player,
      enemies: this.enemies,
      boss: this.boss,
      bossProjectiles: this.bossProjectiles,
      playerProjectiles: this.playerProjectiles,
      rodolfo: this.rodolfo,
      milenaRescue: this.milenaRescue,
      sewerCritters: this.sewerCritters,
      skincareNpc: this.skincareNpc,
      houseMessItems: this.houseMessItems,
      houseCleaned: this.houseCleaned,
      barMazola: this.barMazola,
      arcadeGame: this.arcadeGame,
      tetrisGame: this.tetrisGame,
      fireplaceState: this.fireplaceState,
      findLuaState: this.findLuaState,
      findCatState: this.findCatState,
      pumpRoomState: this.pumpRoomState,
      ufoSpeechTimer: this.ufoSpeechTimer,
      ufoDestroyed: this.ufoDestroyed,
      ufoExplosion: this.ufoExplosion,
      inventory: this.inventory,
      equippedSlots: this.equippedSlots,
      equippedSlotsSummary: this.getEquippedSlotsSummary(),
      equippedOutfit: this.equippedOutfit,
      usePirulito3D: Boolean(this.usePirulito3D),
      backpackUi: this.backpackUi,
      hasBackpackItems: this.hasBackpackItems(),
      itemCatalog: ITEM_CATALOG,
      deliveryGoal: this.deliveryGoal,
      ironGate: this.ironGate,
      stagePortal: this.stagePortal,
      lockerState: this.lockerState,
      lockerLayout: this.stageConfig.isLockerStage ? this.getLockerLayout() : null,
      riverGolds: this.riverGolds,
      riverRocks: this.riverRocks,
      riverDucks: this.riverDucks,
      riverMotorboat: this.riverMotorboat,
      forestDiamonds: this.forestDiamonds,
      forestObstacles: this.forestObstacles,
      forestOwls: this.forestOwls,
      owlDroppings: this.owlDroppings,
      bikeWheelHits: this.bikeWheelHits,
      paddleBoostTimer: this.paddleBoostTimer,
      pedroCutscene: this.pedroCutscene,
      harryCutscene: this.harryCutscene,
      dogWalkState: this.dogWalkState,
      milenaDogsClaimed: this.hasClaimedSecret('milena_dogs'),
      anyRemoteWalkingDogs: Array.from(this.remotePlayers.values()).some(
        (rp) => rp && rp.dogWalk && Array.isArray(rp.dogWalk.dogs) && rp.dogWalk.dogs.length > 0
      ),
      michaelGuinaEvent: this.michaelGuinaEvent,
      halloweenTrickOrTreaters: this.halloweenTrickOrTreaters || [],
      remotePlayers: Array.from(this.remotePlayers.values()),
      partnerAngels: this.partnerAngels || [],
      isSpectating: Boolean(this.isSpectating),
      spectateTargetName: this.getSpectateTargetName(),
      mpLocalInitials: this.mpRoom && this.mpRoom.inGame ? this.mpLocalInitials : '',
      mpLocalColor: this.mpLocalColor || '#38bdf8',
      mpHostId: this.mpRoom && this.mpRoom.inGame ? this.mpRoom.hostId : null,
      mpLocalIsHost: this.isMpHost(),
      trucoSeatsCount: this.mpRoom && Array.isArray(this.mpRoom.trucoSeats) ? this.mpRoom.trucoSeats.length : 0,
      fallingAirTargets: this.fallingAirTargets,
      skyAirplaneDestroyed: this.skyAirplaneDestroyed,
      floatingEffects: this.floatingEffects,
      particles: this.particles,
      forceAllBirthdays: Boolean(this.forceAllBirthdays),
      hitFlashTimer: this.hitFlashTimer,
      unlockShowcase: this.unlockShowcase,
      pressedButtons: this.input.getPressedButtons(),
      joystickState: this.input.getJoystickState(),
      ak47Ammo: this.ak47Ammo,
      grenadesCount: this.grenadesCount,
      isPlaying: this.state === 'playing',
      showTouchControls: this.state === 'playing' && !this.stageConfig.isLockerStage && this.input.shouldShowTouchControls()
    });
  }

  updateMichaelGuinaDoor(dt) {
    // Dispara APENAS na Fase Halloween, na primeira vez que o Pirulito passa em frente à Casa 15 (Casa do Guina)
    if (
      !this.michaelGuinaTriggered &&
      this.stageConfig &&
      this.stageConfig.season === 'halloween' &&
      !this.boss &&
      !(this.barMazola && this.barMazola.inside) &&
      this.houses &&
      this.houses.length > 0
    ) {
      const guinaHouse = this.houses.find((h) => h.number === 15);
      if (guinaHouse && Math.abs(this.player.x - guinaHouse.x) <= 190) {
        this.michaelGuinaTriggered = true;
        this.michaelGuinaEvent = {
          houseX: guinaHouse.x,
          phase: 'opening', // 'opening' | 'talking' | 'closing'
          timer: 0.55,
          doorOpen: 0,
          talkElapsed: 0
        };
      }
    }

    const ev = this.michaelGuinaEvent;
    if (!ev) return;

    if (ev.phase === 'opening') {
      ev.timer -= dt;
      ev.doorOpen = Math.min(1, 1 - Math.max(0, ev.timer) / 0.55);
      if (ev.timer <= 0) {
        ev.phase = 'talking';
        ev.doorOpen = 1;
        ev.timer = 2.85;
        ev.talkElapsed = 0;
        this.audio.playPositionalSfx('micke', ev.houseX ?? this.player.x, this.player.x, { maxVolume: 0.82, minVolume: 0.12, maxDist: 1000 });
      }
    } else if (ev.phase === 'talking') {
      ev.timer -= dt;
      ev.talkElapsed += dt;
      ev.doorOpen = 1;
      if (ev.timer <= 0) {
        ev.phase = 'closing';
        ev.timer = 0.55;
      }
    } else if (ev.phase === 'closing') {
      ev.timer -= dt;
      ev.doorOpen = Math.max(0, ev.timer / 0.55);
      if (ev.timer <= 0) {
        this.michaelGuinaEvent = null;
      }
    }
  }

  spawnHalloweenTrickOrTreaters() {
    const worldW = (this.stageConfig && this.stageConfig.worldWidth) || 5200;
    const minX = 240;
    const maxX = Math.max(minX + 600, worldW - 260);
    const span = maxX - minX;

    const list = [];
    const kidCostumes = ['ghost', 'witch', 'vampire', 'pumpkin', 'skeleton', 'mummy', 'devil'];
    for (let i = 0; i < 7; i += 1) {
      // Distribui em faixas com deslocamento aleatório para cobrir toda a fase sem amontoar
      const base = minX + ((i + 0.15 + Math.random() * 0.7) / 7) * span;
      const dir = Math.random() < 0.5 ? 1 : -1;
      list.push({
        kind: 'kid',
        costume: kidCostumes[i % kidCostumes.length],
        x: Math.round(base),
        y: GROUND_Y - 12 + (i % 3) * 4,
        vx: dir * (46 + Math.random() * 24),
        facing: dir,
        walkCycle: Math.random() * Math.PI * 2,
        turnTimer: 5 + Math.random() * 8
      });
    }

    const familyPairs = [
      { parentCostume: 'dracula', kidCostume: 'pumpkin' },
      { parentCostume: 'witchMom', kidCostume: 'ghost' },
      { parentCostume: 'frankenstein', kidCostume: 'vampire' },
      { parentCostume: 'skeletonDad', kidCostume: 'witch' }
    ];
    for (let i = 0; i < 4; i += 1) {
      const base = minX + ((i + 0.2 + Math.random() * 0.6) / 4) * span;
      const dir = Math.random() < 0.5 ? 1 : -1;
      list.push({
        kind: 'family',
        parentCostume: familyPairs[i].parentCostume,
        kidCostume: familyPairs[i].kidCostume,
        x: Math.round(base),
        y: GROUND_Y - 15 + (i % 2) * 5,
        vx: dir * (36 + Math.random() * 18),
        facing: dir,
        walkCycle: Math.random() * Math.PI * 2,
        turnTimer: 7 + Math.random() * 9
      });
    }

    return list;
  }

  updateHalloweenTrickOrTreaters(dt) {
    if (!this.halloweenTrickOrTreaters || this.halloweenTrickOrTreaters.length === 0) return;
    if (this.boss || (this.barMazola && this.barMazola.inside)) return;

    const minX = 120;
    const maxX = Math.max(400, ((this.stageConfig && this.stageConfig.worldWidth) || 5200) - 160);

    for (const npc of this.halloweenTrickOrTreaters) {
      npc.x += npc.vx * dt;
      npc.walkCycle += dt * (Math.abs(npc.vx) * 0.16);
      npc.turnTimer -= dt;

      if (npc.x <= minX) {
        npc.x = minX;
        npc.vx = Math.abs(npc.vx);
        npc.facing = 1;
        npc.turnTimer = 6 + Math.random() * 8;
      } else if (npc.x >= maxX) {
        npc.x = maxX;
        npc.vx = -Math.abs(npc.vx);
        npc.facing = -1;
        npc.turnTimer = 6 + Math.random() * 8;
      } else if (npc.turnTimer <= 0) {
        npc.vx = -npc.vx;
        npc.facing = npc.vx >= 0 ? 1 : -1;
        npc.turnTimer = 6 + Math.random() * 9;
      }
    }
  }

  updateIdleReminder(dt) {
    // Não conta tempo se estiver em pausa, vendo a mochila, em cutscenes ou modais
    if (
      this.state !== 'playing' ||
      (this.backpackUi && this.backpackUi.open) ||
      this.hiagoQuizOpen ||
      this.harryCutscene ||
      this.pedroCutscene ||
      (this.unlockShowcase && this.unlockShowcase.timer > 0) ||
      (this.dogWalkState && this.dogWalkState.phase === 'leashing') ||
      (this.barMazola && this.barMazola.inside) ||
      (this.stagePortal && this.stagePortal.abducting)
    ) {
      this.playerIdleTimer = 0;
      return;
    }

    const pressed = this.input && this.input.getPressedButtons ? this.input.getPressedButtons() : null;
    const hasPressed = pressed && pressed.size > 0;
    const hasJoy = this.input && this.input.getJoystickState ? this.input.getJoystickState().active : false;
    const isMovingOrActing =
      Math.abs(this.player.vx || 0) > 2 ||
      Math.abs(this.player.vy || 0) > 2 ||
      (this.player.actionTimer || 0) > 0 ||
      hasPressed ||
      hasJoy;

    if (isMovingOrActing) {
      this.playerIdleTimer = 0;
      return;
    }

    this.playerIdleTimer = (this.playerIdleTimer || 0) + dt;
    if (this.playerIdleTimer >= 20) {
      this.playerIdleTimer = 0;
      this.player.talkTimer = 1.9;
      this.audio.playNpcVoice('pirulito-bora-jogar', (d) => {
        this.player.talkTimer = d;
      }, true);
      this.floatingEffects.push({
        type: 'text',
        x: this.player.x,
        y: this.player.y - 122,
        text: '🗣️ Bora joga mestre!!!',
        color: '#fde047',
        timer: 2.4,
        maxTimer: 2.4
      });
    }
  }

  // =========================================================================
  // FASE 10 — A PROCURA DA LUA! (SÃO JOÃO + HIAGO ACOMPANHANTE + CRIANÇAS COM BOLA)
  // =========================================================================

  createFindLuaState() {
    if (this.houses && this.houses.length > 0) {
      for (const h of this.houses) {
        h.collected = true;
        if (h.number === 30) {
          h.npc = null;
          h.npcs = [];
        }
      }
    }

    const validHouses = (this.houses || []).filter((h) => h.number !== 30);
    const initialCandidates = validHouses.filter((h) => h.number >= 3);
    const firstHouse =
      (initialCandidates.length > 0
        ? initialCandidates[Math.floor(Math.random() * initialCandidates.length)]
        : validHouses[0]) || { number: 5, x: START_PADDING + 4 * HOUSE_SPACING };

    const peekDuration = this.stageConfig.luaPeekDuration || 8.5;

    // 3 duplas de crianças jogando bola pela rua (perto das casas 3, 8 e 13)
    const kidAnchors = [3, 8, 13];
    const soccerKids = kidAnchors.map((houseNum, idx) => {
      const h = (this.houses || []).find((it) => it.number === houseNum);
      const cx = h ? h.x + 175 : START_PADDING + (idx * 4 + 2) * HOUSE_SPACING + 160;
      return {
        id: `kids-${idx}`,
        centerX: cx,
        leftX: cx - 72,
        rightX: cx + 72,
        ballX: cx - 42,
        ballY: GROUND_Y - 12,
        ballDir: 1,
        ballArcPhase: idx * 1.1,
        kickCycle: 0,
        state: 'playing', // 'playing' | 'leaving' | 'gone'
        leaveTimer: 0,
        speechText: '',
        speechTimer: 0,
        shirtA: idx === 0 ? '#ef4444' : idx === 1 ? '#2563eb' : '#16a34a',
        shirtB: idx === 0 ? '#f59e0b' : idx === 1 ? '#9333ea' : '#0ea5e9'
      };
    });

    // Objetos de São João ao longo da rua (fogueiras, barraca do arraiá e barraca do beijo entre as casas)
    const saoJoaoProps = [];
    const totalH = (this.houses || []).length;
    let stallCount = 0;
    for (let i = 0; i < totalH; i += 3) {
      const h = this.houses[i];
      if (!h) continue;
      let propType = 'fogueira';
      if (i % 6 === 0) {
        propType = stallCount % 2 === 0 ? 'barraca' : 'barraca_beijo';
        stallCount += 1;
      }
      saoJoaoProps.push({
        type: propType,
        x: h.x + 225,
        y: GROUND_Y,
        speechText: '',
        speechTimer: 0,
        voiceCooldown: 0
      });
    }

    // Balões juninos no céu
    const balloonColors = [
      ['#ef4444', '#facc15'],
      ['#3b82f6', '#f97316'],
      ['#22c55e', '#ec4899'],
      ['#a855f7', '#fde047']
    ];
    const balloons = Array.from({ length: 7 }, (_, i) => ({
      x: 240 + i * 950 + Math.random() * 260,
      y: 75 + (i % 3) * 42,
      vy: 7 + (i % 3) * 2.5,
      vx: 10 + (i % 2) * 6,
      phase: i * 1.3,
      colors: balloonColors[i % balloonColors.length],
      scale: 0.85 + (i % 3) * 0.14
    }));

    // Pássaros voando no céu (acionam passaros.mp3 suavemente)
    const birds = Array.from({ length: 4 }, (_, i) => ({
      x: 180 + i * 420,
      y: 72 + (i % 3) * 34,
      vx: 62 + (i % 3) * 18,
      wingPhase: i * 1.7,
      color: i % 2 === 0 ? '#334155' : '#475569'
    }));

    return {
      phase: 'searching', // 'searching' | 'comingToLeash' | 'leashing' | 'returningHome' | 'done'
      phaseTimer: 0,
      rewardClaimed: false,
      cluesFound: [],
      clueHouses: [1, 4, 6, 10],
      lua: {
        houseNumber: firstHouse.number,
        houseX: firstHouse.x,
        x: firstHouse.x - 136,
        y: 368,
        facing: -1,
        peekState: 'hidden', // 'hidden' | 'peekingIn' | 'peekingHold' | 'peekingOut'
        peekProgress: 0,
        peekTimer: 0,
        hiddenTimer: 1.4,
        peekDuration,
        runTargetX: firstHouse.x - 136,
        runTargetHouse: firstHouse.number,
        runSpeed: 320,
        walkCycle: 0,
        barkTimer: 0,
        speechText: '',
        speechTimer: 0
      },
      hiago: {
        ...(NPCS_BY_HOUSE[30] || {
          name: 'Hiago',
          skin: '#f1c29f',
          hair: '#9d7635',
          hairStyle: 'spiky',
          glasses: null,
          beard: false,
          shirt: '#6ec447',
          pants: '#3c678a',
          build: 'regular',
          prop: null
        }),
        x: 92,
        y: GROUND_Y,
        facing: 1,
        walkCycle: 0,
        isMoving: false,
        isVoiceActive: false,
        laughTimer: 0,
        laughCooldown: 0,
        disgustTimer: 0,
        drinkTimer: 0,
        speechText: 'Pirulito! Pergunta pros 4 vizinhos onde a Lua foi!',
        speechTimer: 4.8,
        voiceCooldown: 8.5,
        hasLeash: true,
        leashAttached: false,
        leashProgress: 0
      },
      soccerKids,
      saoJoaoProps,
      balloons,
      birds
    };
  }

  pickNextLuaHouse(currentHouseNum) {
    const valid = (this.houses || []).filter((h) => h.number !== 30 && h.number !== currentHouseNum);
    if (valid.length === 0) return null;
    // Prioriza casas visíveis na tela atual (ou bem próximas) para o jogador realmente conseguir ver a cabecinha e clicar!
    const camLeft = (this.cameraX || 0) + 70;
    const camRight = (this.cameraX || 0) + (this.logicalWidth || 960) - 70;
    const visible = valid.filter((h) => h.x - 110 >= camLeft && h.x - 90 <= camRight);
    if (visible.length > 0) {
      return visible[Math.floor(Math.random() * visible.length)];
    }
    const nearby = valid.filter((h) => Math.abs(h.x - this.player.x) <= 720);
    const pool = nearby.length > 0 ? nearby : valid;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  callLuaToLeash() {
    const fl = this.findLuaState;
    if (!fl || fl.phase !== 'searching' || !fl.lua) return;

    const lua = fl.lua;
    const hiago = fl.hiago;

    // Antes de consultar os 4 moradores, a Lua se assusta e foge!
    if ((fl.cluesFound || []).length < 4) {
      lua.peekState = 'peekingOut';
      lua.peekTimer = 0;
      lua.hiddenTimer = 2.4 + Math.random() * 2.2;
      lua.speechText = 'Au! 💨';
      lua.speechTimer = 1.1;
      hiago.speechText = `Ela se assustou! Pergunta pros vizinhos (${fl.cluesFound.length}/4)!`;
      hiago.speechTimer = 3.2;
      this.audio.playLockerError();
      this.floatingEffects.push({
        type: 'text',
        x: lua.x - 20,
        y: GROUND_Y - 115,
        text: `🐾 A Lua se assustou e fugiu! Fale com os 4 moradores (${fl.cluesFound.length}/4)!`,
        color: '#fda4af',
        timer: 2.4,
        maxTimer: 2.4
      });
      return;
    }

    fl.phase = 'comingToLeash';
    fl.phaseTimer = 0;
    lua.x = lua.visualX ?? (lua.houseX - 205);
    lua.y = lua.visualY ?? 352;
    lua.peekProgress = 1;
    lua.peekState = 'peekingHold';
    lua.speechText = 'Au au!! 💖🐶';
    lua.speechTimer = 2.8;
    hiago.speechText = 'Vem cá, Lua!! Vem pra coleira!';
    hiago.speechTimer = 3.0;
    hiago.isVoiceActive = true;
    this.audio.playPositionalSfx('sfx/cachorrolatindo', lua.x, this.player.x, {
      maxVolume: 0.65,
      minVolume: 0.15,
      maxDist: 1200,
      maxDuration: 1.2
    });
    this.audio.playNpcVoice('hiago-isso-garoto', (d) => {
      hiago.speechTimer = Math.max(1.2, d + 0.25);
    });
    this.audio.playCollectTrash();

    // Limpa inimigos ativos para curtir a animação da Lua vindo para a coleira
    this.enemies = [];

    this.floatingEffects.push({
      type: 'text',
      x: lua.x,
      y: GROUND_Y - 120,
      text: '🐶✨ A Lua te viu e está vindo para a coleira!',
      color: '#fde047',
      timer: 2.4,
      maxTimer: 2.4
    });
    this.emitHud();
  }

  handleFindLuaHandAction() {
    const fl = this.findLuaState;
    if (!fl) return false;

    // 1. Conversar com os 4 moradores do Jardim Europa (Casas 1, 4, 6 e 10) para coletar pistas!
    if (fl.phase === 'searching') {
      const clueQuotes = {
        1: 'Vi um rabinho branco correndo pro meio da rua, Pirulito!',
        4: 'Meus cachorros latiram! A Lua passou correndo por aqui!',
        6: 'Vi a Lua se escondendo atrás de uma casa aqui perto!',
        10: 'Ela passou correndo aqui! Fica de olho atrás das casas!'
      };
      for (const h of this.houses || []) {
        if (!fl.clueHouses.includes(h.number) || !h.npc) continue;
        if (Math.abs(this.player.x - h.npc.x) <= 125) {
          this.player.actionType = 'hand';
          this.player.actionTimer = 0.42;
          const alreadyFound = fl.cluesFound.includes(h.number);
          h.npc.speechText = clueQuotes[h.number] || 'A Lua passou por aqui!';
          h.npc.speechTimer = 4.2;
          this.audio.playNpcTalk();

          if (!alreadyFound) {
            fl.cluesFound.push(h.number);
            this.audio.playCollectTrash();
            const count = fl.cluesFound.length;
            const doneClues = count >= 4;
            this.floatingEffects.push({
              type: 'text',
              x: h.npc.x,
              y: GROUND_Y - 135,
              text: doneClues
                ? '🔍 4/4 Pistas! Agora clique na Lua quando ela espiar atrás das casas!'
                : `🗣️ Pista ${count}/4 com ${h.npc.name}!`,
              color: doneClues ? '#4ade80' : '#fde047',
              timer: doneClues ? 3.4 : 2.2,
              maxTimer: doneClues ? 3.4 : 2.2
            });
            if (doneClues && fl.hiago) {
              fl.hiago.speechText = 'Boa! Agora fica de olho atrás das casas e clica na Lua!';
              fl.hiago.speechTimer = 4.2;
              fl.lua.hiddenTimer = Math.min(fl.lua.hiddenTimer || 1.5, 1.5);
            }
            this.emitHud();
          }
          return true;
        }
      }
    }

    // 2. Também permite chamar a Lua com a Mãozinha (Q/✋) se estiver espiando perto
    if (fl.phase === 'searching' && fl.lua && fl.lua.peekProgress >= 0.35) {
      const luaVisualX = fl.lua.visualX ?? (fl.lua.houseX - 200);
      if (Math.abs(this.player.x - luaVisualX) <= 165) {
        this.player.actionType = 'hand';
        this.player.actionTimer = 0.42;
        this.callLuaToLeash();
        return true;
      }
    }

    if (!fl.soccerKids) return false;
    let stoppedAny = false;
    for (const grp of fl.soccerKids) {
      if (grp.state !== 'playing') continue;
      if (Math.abs(this.player.x - grp.centerX) <= 185) {
        grp.state = 'leaving';
        grp.leaveTimer = 2.4;
        grp.speechText = 'Foi mal, Pirulito! ⚽';
        grp.speechTimer = 2.2;
        stoppedAny = true;

        this.player.actionType = 'hand';
        this.player.actionTimer = 0.42;
        this.audio.playCollectTrash();

        const pts = Math.round(150 * (this.stageConfig.scoreMultiplier || 1));
        if (!(this.difficulty && this.difficulty.immortal)) {
          this.score += pts;
        }
        this.floatingEffects.push({
          type: 'text',
          x: grp.centerX,
          y: GROUND_Y - 120,
          text: pts > 0 ? `✋ Bola parada! +${pts} pts` : '✋ As crianças foram embora!',
          color: '#fde047',
          timer: 1.9,
          maxTimer: 1.9
        });
      }
    }
    if (stoppedAny) {
      this.emitHud();
    }
    return stoppedAny;
  }

  updateFindLuaStage(dt) {
    const fl = this.findLuaState;
    if (!fl) return;
    const worldW = this.stageConfig.worldWidth || 7200;

    // 1. Balões de São João subindo suavemente no céu
    for (const b of fl.balloons) {
      b.phase += dt * 1.4;
      b.x += b.vx * dt + Math.sin(b.phase) * 8 * dt;
      b.y -= b.vy * dt;
      if (b.y < -60) {
        b.y = 220 + Math.random() * 60;
        b.x = Math.max(120, this.cameraX - 100 + Math.random() * (this.logicalWidth + 400));
      }
      if (b.x > worldW + 120) b.x = 80;
    }

    // 1b. NPCs das barraquinhas (Menina Caipira no Arraiá e Mulher Morena na Barraca do Beijo) falam ao passar perto
    for (const prop of fl.saoJoaoProps || []) {
      if (prop.type !== 'barraca' && prop.type !== 'barraca_beijo') continue;
      if (prop.speechTimer > 0) prop.speechTimer = Math.max(0, prop.speechTimer - dt);
      if (prop.voiceCooldown > 0) prop.voiceCooldown = Math.max(0, prop.voiceCooldown - dt);
      if (this.player && Math.abs(this.player.x - prop.x) <= 135 && prop.voiceCooldown <= 0) {
        prop.voiceCooldown = 12;
        if (prop.type === 'barraca') {
          prop.speechText = 'Oi Thiago! Quer um quentão? Milho com manteiga?';
          prop.speechTimer = 3.8;
          this.audio.playNpcVoice('npc-arraial', (d) => {
            prop.speechTimer = Math.max(1.8, d + 0.25);
          });
        } else {
          prop.speechText = 'Oi Pirulito! Que tal um beijinho?';
          prop.speechTimer = 3.4;
          this.audio.playNpcVoice('npc-beijo-arraial', (d) => {
            prop.speechTimer = Math.max(1.8, d + 0.25);
          });
        }
      }
    }

    // 2. Pássaros voando pelo céu
    for (const bird of fl.birds) {
      bird.wingPhase += dt * 11;
      bird.x += bird.vx * dt;
      bird.y += Math.sin(bird.wingPhase * 0.25) * 14 * dt;
      if (bird.x > worldW + 180) {
        bird.x = -80;
        bird.y = 65 + Math.random() * 95;
      }
    }

    // 3. Crianças jogando bola
    for (const grp of fl.soccerKids) {
      if (grp.speechTimer > 0) grp.speechTimer = Math.max(0, grp.speechTimer - dt);
      if (grp.state === 'playing') {
        grp.kickCycle += dt * 5.2;
        grp.ballArcPhase += dt * 4.4;
        const speed = 150 * (this.difficulty ? this.difficulty.enemySpeedMult || 1 : 1);
        grp.ballX += grp.ballDir * speed * dt;
        if (grp.ballX >= grp.rightX - 18) {
          grp.ballX = grp.rightX - 18;
          grp.ballDir = -1;
        } else if (grp.ballX <= grp.leftX + 18) {
          grp.ballX = grp.leftX + 18;
          grp.ballDir = 1;
        }
        grp.ballY = GROUND_Y - 12 - Math.abs(Math.sin(grp.ballArcPhase)) * 34;

        // Colisão da bola com Pirulito (só enquanto busca a Lua e Pirulito não está invulnerável)
        if (
          (fl.phase === 'searching' || fl.phase === 'runningToHouse') &&
          this.player.invulnTimer <= 0 &&
          Math.abs(grp.ballX - this.player.x) < 26 &&
          Math.abs(grp.ballY - (this.player.y - 30)) < 34
        ) {
          this.player.invulnTimer = 1.6;
          this.handlePlayerHit();
        }
      } else if (grp.state === 'leaving') {
        grp.leaveTimer -= dt;
        grp.leftX -= 160 * dt;
        grp.rightX -= 160 * dt;
        grp.ballX = grp.leftX + 16;
        grp.ballY = GROUND_Y - 34;
        if (grp.leaveTimer <= 0) {
          grp.state = 'gone';
        }
      }
    }

    const lua = fl.lua;
    const hiago = fl.hiago;
    if (lua.speechTimer > 0) lua.speechTimer = Math.max(0, lua.speechTimer - dt);
    if (hiago.speechTimer > 0) {
      hiago.speechTimer = Math.max(0, hiago.speechTimer - dt);
      if (hiago.speechTimer === 0) hiago.isVoiceActive = false;
    }
    hiago.isMoving = false;

    // 4. Máquina de estados da Lua + Hiago acompanhante
    if (fl.phase === 'searching') {
      // Hiago acompanha o Pirulito com a coleira na mão
      const desiredHiagoX = this.player.x - this.player.facing * 76;
      const dxH = desiredHiagoX - hiago.x;
      if (Math.abs(dxH) > 10) {
        const moveH = Math.sign(dxH) * Math.min(Math.abs(dxH), 255 * dt);
        hiago.x += moveH;
        hiago.facing = Math.sign(dxH) || 1;
        hiago.walkCycle += dt * 11;
        hiago.isMoving = true;
      } else {
        hiago.facing = this.player.facing;
      }

      hiago.voiceCooldown -= dt;
      if (hiago.voiceCooldown <= 0) {
        hiago.voiceCooldown = 12.5 + Math.random() * 4;
        hiago.speechText = 'Lua, cadê você, danadinha?';
        hiago.speechTimer = 3.2;
        hiago.isVoiceActive = true;
        this.audio.playNpcVoice('hiago-procura-lua', (d) => {
          hiago.speechTimer = Math.max(1.2, d + 0.25);
        });
      }

      // Esconde-esconde da Lua: fica escondida atrás das casas, bota a cabecinha para fora e recolhe aleatoriamente!
      lua.y = 368;
      lua.facing = -1;
      const allCluesDone = (fl.cluesFound || []).length >= 4;

      if (lua.peekState === 'hidden') {
        lua.peekProgress = 0;
        lua.hiddenTimer -= dt;
        if (lua.hiddenTimer <= 0) {
          const nextHouse = this.pickNextLuaHouse(lua.houseNumber);
          if (nextHouse) {
            lua.houseNumber = nextHouse.number;
            lua.houseX = nextHouse.x;
            lua.x = nextHouse.x - 136;
          }
          lua.peekState = 'peekingIn';
          lua.peekProgress = 0;
        }
      } else if (lua.peekState === 'peekingIn') {
        lua.peekProgress = Math.min(1, lua.peekProgress + dt * 3.0);
        if (lua.peekProgress >= 1) {
          lua.peekState = 'peekingHold';
          // Antes das 4 pistas ela espia rapidinho só provocando; após 4/4 dá a janela da dificuldade para clicar!
          lua.peekTimer = allCluesDone ? lua.peekDuration : 1.35 + Math.random() * 0.55;
          lua.speechText = 'Au! 🐾';
          lua.speechTimer = 0.9;
          // Latido com experiência de distância (alto quando perto, baixinho quando longe + estéreo)
          this.audio.playPositionalSfx('sfx/cachorrolatindo', lua.visualX ?? lua.x, this.player.x, {
            maxVolume: 0.62,
            minVolume: 0.06,
            maxDist: 1400,
            maxDuration: 1.4
          });
        }
      } else if (lua.peekState === 'peekingHold') {
        lua.peekTimer -= dt;
        if (lua.peekTimer <= 0) {
          lua.peekState = 'peekingOut';
        }
      } else if (lua.peekState === 'peekingOut') {
        lua.peekProgress = Math.max(0, lua.peekProgress - dt * 3.4);
        if (lua.peekProgress <= 0) {
          lua.peekState = 'hidden';
          lua.hiddenTimer = allCluesDone ? 2.0 + Math.random() * 2.8 : 2.2 + Math.random() * 2.6;
        }
      }
    } else if (fl.phase === 'comingToLeash') {
      // Lua sai de trás da casa e vem correndo alegre até o Hiago para colocar a coleira!
      const targetLuaX = hiago.x + (lua.x >= hiago.x ? 40 : -40);
      const dxL = targetLuaX - lua.x;
      const dyL = GROUND_Y - lua.y;
      lua.y += Math.sign(dyL) * Math.min(Math.abs(dyL), 140 * dt);
      lua.walkCycle += dt * 14;
      hiago.facing = lua.x >= hiago.x ? 1 : -1;

      if (Math.abs(dxL) > 8) {
        lua.x += Math.sign(dxL) * Math.min(Math.abs(dxL), 280 * dt);
        lua.facing = Math.sign(dxL) || 1;
      } else {
        lua.x = targetLuaX;
        lua.y = GROUND_Y;
        fl.phase = 'leashing';
        fl.phaseTimer = 1.6;
        hiago.leashProgress = 0;
        hiago.speechText = 'Pronto! Coleira colocada! Vamos pra Casa 30!';
        hiago.speechTimer = 2.8;
        this.audio.playStageClear();

        if (!fl.rewardClaimed) {
          fl.rewardClaimed = true;
          this.capybaraCoins += 50;
          const bonusPts = Math.round(800 * (this.stageConfig.scoreMultiplier || 1));
          if (!(this.difficulty && this.difficulty.immortal)) {
            this.score += bonusPts;
          }
          this.floatingEffects.push({
            type: 'text',
            x: lua.x,
            y: GROUND_Y - 125,
            text: '🐶🎉 LUA NA COLEIRA!! +50 🪙 Moedas Capivara!',
            color: '#fde047',
            timer: 3.2,
            maxTimer: 3.2
          });
          for (let i = 0; i < 16; i += 1) {
            const ang = (Math.PI * 2 * i) / 16;
            const spd = 70 + Math.random() * 110;
            this.particles.push({
              x: lua.x,
              y: GROUND_Y - 26,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 60,
              size: 4 + Math.random() * 4,
              color: i % 2 === 0 ? '#facc15' : '#f472b6',
              life: 0.7 + Math.random() * 0.4,
              maxLife: 1.1
            });
          }
          this.emitHud();
        }
      }
    } else if (fl.phase === 'leashing') {
      fl.phaseTimer -= dt;
      hiago.leashProgress = Math.min(1, 1 - fl.phaseTimer / 1.6);
      hiago.facing = lua.x >= hiago.x ? 1 : -1;
      lua.facing = -hiago.facing;
      lua.y = GROUND_Y;
      if (fl.phaseTimer <= 0) {
        hiago.leashAttached = true;
        hiago.facing = this.player.x < hiago.x ? -1 : 1;
        fl.phase = 'keyHandover';
        fl.keyHandoverProgress = 0;
        fl.keyStartX = hiago.x + hiago.facing * 16;
        fl.keyStartY = GROUND_Y - 52;
        fl.keyX = fl.keyStartX;
        fl.keyY = fl.keyStartY;
        fl.keyCelebrationTimer = 0;
        hiago.speechText = 'Peguei a Lua! Toma a Chave de Ouro do Portão, Pirulito! 🔑';
        hiago.speechTimer = 4.2;
        lua.speechText = 'Au au! 💖';
        lua.speechTimer = 3.0;
        this.audio.playCollectTrash();
        this.floatingEffects.push({
          type: 'text',
          x: hiago.x,
          y: GROUND_Y - 125,
          text: '🔑 Hiago está te entregando a Chave de Ouro!',
          color: '#fde047',
          timer: 2.2,
          maxTimer: 2.2
        });
        this.emitHud();
      }
    } else if (fl.phase === 'keyHandover') {
      hiago.facing = this.player.x < hiago.x ? -1 : 1;
      fl.keyHandoverProgress = Math.min(1, (fl.keyHandoverProgress || 0) + dt / 1.25);
      const u = fl.keyHandoverProgress;
      const ease = u * (2 - u);
      const targetX = this.player.x;
      const targetY = this.player.y - 58;
      fl.keyX = fl.keyStartX + (targetX - fl.keyStartX) * ease;
      fl.keyY = fl.keyStartY + (targetY - fl.keyStartY) * ease - Math.sin(u * Math.PI) * 110;

      if (Math.random() < 0.65) {
        this.particles.push({
          x: fl.keyX + (Math.random() - 0.5) * 10,
          y: fl.keyY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 35,
          vy: -20 - Math.random() * 35,
          size: 3 + Math.random() * 3,
          color: Math.random() < 0.5 ? '#facc15' : '#fef08a',
          life: 0.45,
          maxLife: 0.45
        });
      }

      if (fl.keyHandoverProgress >= 1) {
        fl.phase = 'returningHome';
        fl.keyCelebrationTimer = 2.0;
        this.player.hasGateKey = true;
        hiago.speechText = 'Valeu, Pirulito! Vou levar a Lua pra Casa 30!';
        hiago.speechTimer = 3.4;
        this.audio.playStageClear();
        this.floatingEffects.push({
          type: 'text',
          x: this.player.x,
          y: this.player.y - 130,
          text: '🔑✨ CHAVE DE OURO RECEBIDA! Vá abrir o Portão! ➡',
          color: '#fde047',
          timer: 3.2,
          maxTimer: 3.2
        });
        for (let i = 0; i < 16; i += 1) {
          const ang = (Math.PI * 2 * i) / 16;
          this.particles.push({
            x: this.player.x,
            y: this.player.y - 68,
            vx: Math.cos(ang) * 90,
            vy: Math.sin(ang) * 90 - 40,
            size: 4,
            color: i % 2 === 0 ? '#facc15' : '#4ade80',
            life: 0.7,
            maxLife: 0.7
          });
        }
        this.emitHud();
      }
    } else if (fl.phase === 'returningHome') {
      if ((fl.keyCelebrationTimer || 0) > 0) {
        fl.keyCelebrationTimer = Math.max(0, fl.keyCelebrationTimer - dt);
      }
      const house30 = (this.houses || []).find((h) => h.number === 30);
      const homeX = house30 ? house30.x + 64 : worldW - 760;
      const dx = homeX - hiago.x;
      const step = 220 * dt;
      if (Math.abs(dx) <= step) {
        hiago.x = homeX;
        hiago.facing = this.player.x < hiago.x ? -1 : 1;
        lua.x = homeX + 36;
        lua.y = GROUND_Y;
        lua.facing = -1;
        fl.phase = 'done';
        hiago.speechText = 'Lua segura na Casa 30! Boa sorte no portão, Pirulito!';
        hiago.speechTimer = 3.2;
        this.emitHud();
      } else {
        const dir = Math.sign(dx) || 1;
        hiago.x += dir * step;
        hiago.facing = dir;
        hiago.walkCycle += dt * 11;
        hiago.isMoving = true;
        lua.x = hiago.x + dir * 36;
        lua.y = GROUND_Y;
        lua.facing = dir;
        lua.walkCycle += dt * 13;
      }
    } else if (fl.phase === 'done') {
      if ((fl.keyCelebrationTimer || 0) > 0) {
        fl.keyCelebrationTimer = Math.max(0, fl.keyCelebrationTimer - dt);
      }
    }
  }

  updateMingalBoss(dt) {
    const b = this.boss;
    if (!b) return;
    b.animTimer = (b.animTimer || 0) + dt;
    if (b.speechTimer > 0) b.speechTimer = Math.max(0, b.speechTimer - dt);

    // Gravidade contínua: se o Mingal estiver no ar (ao tomar golpe ou ser derrotado durante o pulo), cai de volta ao chão
    if (b.actionState !== 'jump' && b.y < GROUND_Y) {
      b.vy = Math.max(0, b.vy || 0) + 1350 * dt;
      b.y = Math.min(GROUND_Y, b.y + b.vy * dt);
      if (b.y >= GROUND_Y) {
        b.y = GROUND_Y;
        b.vy = 0;
      }
    }

    // Atualiza ondas de energia de capoeira (mesmo se o Mingal estiver em outro estado)
    for (let i = this.bossProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.bossProjectiles[i];
      p.x += p.vx * dt;
      p.rotation = (p.rotation || 0) + dt * 12;
      if (p.x < -60 || p.x > this.logicalWidth + 60) {
        this.bossProjectiles.splice(i, 1);
        continue;
      }
      if (!b.defeated && this.player.invulnTimer <= 0) {
        const dx = Math.abs(this.player.x - p.x);
        const dy = Math.abs((this.player.y - 24) - p.y);
        if (dx < 32 && dy < 32) {
          this.bossProjectiles.splice(i, 1);
          this.audio.playPositionalSfx('sfx/soco_na_cara', p.x, this.player.x, { maxVolume: 0.72, minVolume: 0.25, maxDist: 900 });
          this.handlePlayerHit();
          return;
        }
      }
    }

    // Derrotado: animação falling_down + entrega completa da Chave Secreta do Rio (Mingal -> Pirulito) -> Portal!
    if (b.defeated) {
      b.deathAnimTimer = (b.deathAnimTimer || 0) + dt;
      b.defeatTimer -= dt;
      if (b.keyDropped && !b.keyCollected) {
        if (b.keyHandoverState === 'waiting') {
          b.keyX = b.x + (b.facing || -1) * 18;
          b.keyY = GROUND_Y - 42;
          if (b.deathAnimTimer >= 1.15) {
            b.keyHandoverState = 'flying';
            b.keyHandoverProgress = 0;
            b.keyStartX = b.keyX;
            b.keyStartY = b.keyY;
            this.audio.playCollectTrash();
            this.floatingEffects.push({
              type: 'text',
              x: b.x,
              y: GROUND_Y - 125,
              text: '🔑 Mingau entregou a Chave Secreta do Rio!',
              color: '#fde047',
              timer: 2.2,
              maxTimer: 2.2
            });
          }
        } else if (b.keyHandoverState === 'flying') {
          b.keyHandoverProgress = Math.min(1, (b.keyHandoverProgress || 0) + dt / 1.35);
          const u = b.keyHandoverProgress;
          const ease = u * (2 - u);
          const targetX = this.player.x;
          const targetY = this.player.y - 62;
          b.keyX = b.keyStartX + (targetX - b.keyStartX) * ease;
          const arcLift = Math.sin(u * Math.PI) * 115;
          b.keyY = b.keyStartY + (targetY - b.keyStartY) * ease - arcLift;

          // Rastro brilhante dourado enquanto a chave voa do Mingal para o Pirulito
          if (Math.random() < 0.65) {
            this.particles.push({
              x: b.keyX + (Math.random() - 0.5) * 10,
              y: b.keyY + (Math.random() - 0.5) * 10,
              vx: (Math.random() - 0.5) * 40,
              vy: -20 - Math.random() * 40,
              size: 3 + Math.random() * 3,
              color: Math.random() < 0.5 ? '#facc15' : '#fef08a',
              life: 0.45,
              maxLife: 0.45
            });
          }

          if (b.keyHandoverProgress >= 1) {
            b.keyHandoverState = 'received';
            b.keyCollected = true;
            b.keyCelebrationTimer = 2.0;
            this.audio.playStageClear();
            this.floatingEffects.push({
              type: 'text',
              x: this.player.x,
              y: this.player.y - 128,
              text: '🔑✨ CHAVE SECRETA DO RIO RECEBIDA!!',
              color: '#4ade80',
              timer: 3.0,
              maxTimer: 3.0
            });
            for (let i = 0; i < 16; i += 1) {
              const ang = (Math.PI * 2 * i) / 16;
              this.particles.push({
                x: this.player.x,
                y: this.player.y - 68,
                vx: Math.cos(ang) * 95,
                vy: Math.sin(ang) * 95 - 40,
                size: 4,
                color: i % 2 === 0 ? '#facc15' : '#4ade80',
                life: 0.7,
                maxLife: 0.7
              });
            }
            if (!this.stagePortal) {
              this.spawnStagePortal(this.logicalWidth / 2, 138, 'completeStage');
            }
          }
        }
      } else {
        if (b.keyCelebrationTimer > 0) {
          b.keyCelebrationTimer = Math.max(0, b.keyCelebrationTimer - dt);
        }
        if (b.defeatTimer <= 0 && !this.stagePortal) {
          this.spawnStagePortal(this.logicalWidth / 2, 138, 'completeStage');
        }
      }
      return;
    }

    if (b.introTimer > 0) {
      b.introTimer = Math.max(0, b.introTimer - dt);
      b.actionState = 'idle';
      b.vx = 0;
      b.facing = this.player.x < b.x ? -1 : 1;
      if (b.introTimer <= 0) {
        b.actionState = 'walk';
        b.animTimer = 0;
      }
      return;
    }

    if (b.hurtTimer > 0) {
      b.hurtTimer = Math.max(0, b.hurtTimer - dt);
    }

    const minX = 64;
    const maxX = this.logicalWidth - 64;
    const distX = this.player.x - b.x;
    const absDist = Math.abs(distX);
    const dirToPlayer = distX >= 0 ? 1 : -1;
    const speedMult = this.difficulty ? this.difficulty.enemySpeedMult || 1 : 1;

    b.jumpCooldown = Math.max(0, (b.jumpCooldown || 0) - dt);
    b.attackCooldown = Math.max(0, (b.attackCooldown || 0) - dt);
    b.capoeiraCooldown = Math.max(0, (b.capoeiraCooldown || 0) - dt);

    if (b.actionState === 'idle') {
      b.actionTimer -= dt;
      b.vx = 0;
      b.facing = dirToPlayer;
      if (b.actionTimer <= 0) {
        b.actionState = 'walk';
        b.animTimer = 0;
      }
    } else if (b.actionState === 'hurt') {
      b.actionTimer -= dt;
      b.x += b.vx * dt;
      b.vx *= Math.max(0, 1 - dt * 5);
      if (b.actionTimer <= 0) {
        b.actionState = 'idle';
        b.actionTimer = 0.25;
        b.animTimer = 0;
      }
    } else if (b.actionState === 'capoeiraWindup') {
      b.actionTimer -= dt;
      b.vx = 0;
      b.facing = dirToPlayer;
      if (b.actionTimer <= 0) {
        b.actionState = 'capoeira';
        b.actionTimer = 1.45;
        b.animTimer = 0;
        b.vx = dirToPlayer * 270 * speedMult;
        // Lança onda rasteira de capoeira para o Pirulito pular!
        this.bossProjectiles.push({
          kind: 'capoeiraWave',
          x: b.x + dirToPlayer * 34,
          y: GROUND_Y - 22,
          vx: dirToPlayer * (295 * speedMult),
          rotation: 0
        });
        this.audio.playPositionalSfx('sfx-pegapedra', b.x, this.player.x, { maxVolume: 0.45, minVolume: 0.1, maxDist: 900 });
      }
    } else if (b.actionState === 'capoeira') {
      b.actionTimer -= dt;
      b.x += b.vx * dt;
      b.vx *= Math.max(0, 1 - dt * 1.6);
      if (b.actionTimer <= 0) {
        b.actionState = 'idle';
        b.actionTimer = 0.65;
        b.vx = 0;
        b.animTimer = 0;
        b.capoeiraCooldown = Math.max(3.8, 5.6 - (5 - b.hp) * 0.35);
      }
    } else if (b.actionState === 'punch' || b.actionState === 'combo') {
      b.actionTimer -= dt;
      b.facing = dirToPlayer;
      b.vx = dirToPlayer * 52;
      b.x += b.vx * dt;
      if (b.actionTimer <= 0) {
        b.actionState = 'idle';
        b.actionTimer = 0.45;
        b.vx = 0;
        b.animTimer = 0;
        b.attackCooldown = 1.35;
      }
    } else if (b.actionState === 'jump') {
      b.x += b.vx * dt;
      b.vy += 1250 * dt;
      b.y += b.vy * dt;
      if (b.y >= GROUND_Y) {
        b.y = GROUND_Y;
        b.vy = 0;
        b.vx = 0;
        b.actionState = 'idle';
        b.actionTimer = 0.32;
        b.animTimer = 0;
        b.jumpCooldown = 3.4;
      }
    } else {
      // Estado 'walk': persegue Pirulito de forma cadenciada e decide o melhor golpe 3D
      b.facing = dirToPlayer;
      const walkSpeed = (135 + (5 - b.hp) * 14) * speedMult;
      b.vx = dirToPlayer * walkSpeed;
      b.x += b.vx * dt;

      if (b.capoeiraCooldown <= 0 && absDist >= 120 && absDist <= 420) {
        b.actionState = 'capoeiraWindup';
        b.actionTimer = 0.75;
        b.vx = 0;
        b.animTimer = 0;
        b.speechText = 'Pirulito, agora vou te mostrar meu golpe de capoeira!';
        b.speechTimer = 3.2;
        this.audio.playNpcVoice('mingal-capoeira', (d) => {
          if (this.boss && this.boss.id === 'mingal') {
            this.boss.speechTimer = Math.max(1.5, d + 0.2);
          }
        });
      } else if (b.attackCooldown <= 0 && absDist <= 105) {
        b.actionState = b.hp <= 3 && Math.random() < 0.5 ? 'combo' : 'punch';
        b.actionTimer = b.actionState === 'combo' ? 0.95 : 0.65;
        b.animTimer = 0;
      } else if (b.jumpCooldown <= 0 && absDist >= 170 && Math.random() < dt * 1.1) {
        b.actionState = 'jump';
        b.animTimer = 0;
        b.vx = dirToPlayer * 245 * speedMult;
        b.vy = -515;
      }
    }

    b.x = Math.max(minX, Math.min(maxX, b.x));

    // Colisão corpo a corpo do Mingal com o Pirulito
    if (this.player.invulnTimer <= 0 && b.actionState !== 'hurt') {
      const hitReach = b.actionState === 'capoeira' ? 66 : b.actionState === 'combo' || b.actionState === 'punch' ? 58 : 42;
      if (Math.abs(this.player.x - b.x) < hitReach && Math.abs(this.player.y - b.y) < 62) {
        this.audio.playPositionalSfx('sfx/soco_na_cara', b.x, this.player.x, { maxVolume: 0.72, minVolume: 0.25, maxDist: 900 });
        this.handlePlayerHit();
      }
    }
  }

  // =========================================================================
  // FLIPERAMA SPACE INVADERS NO BAR DO MAZOLA (1 MINUTO • +1 MOEDA POR NAVE)
  // =========================================================================

  createArcadeWave(wave = 1) {
    const invaders = [];
    const rows = 4;
    const cols = 8;
    const colors = ['#f43f5e', '#facc15', '#38bdf8', '#4ade80'];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        invaders.push({
          x: 0.14 + c * 0.102,
          y: 0.14 + r * 0.095,
          row: r,
          color: colors[r % colors.length],
          alive: true
        });
      }
    }
    return invaders;
  }

  openSpaceInvadersArcade() {
    if (!this.barMazola || !this.barMazola.inside) return;
    this.barMazola.shelfMode = null;
    this.barMazola.jukeboxTrack = null;
    this.backpackUi.open = false;
    this.audio.stopJukebox();
    this.audio.stopMusic();
    this.arcadeGame = {
      open: true,
      timeLeft: 60,
      wave: 1,
      coinsEarned: 0,
      kills: 0,
      shipX: 0.5,
      shootCooldown: 0,
      bullets: [],
      enemyBullets: [],
      explosions: [],
      invaders: this.createArcadeWave(1),
      invaderDir: 1,
      invaderSpeed: 0.13,
      marchTimer: 0,
      marchStep: 0,
      enemyFireTimer: 1.4,
      hitFlash: 0
    };
    this.audio.playArcadeStart();
    this.emitHud();
  }

  closeSpaceInvadersArcade(reason = 'exit') {
    if (!this.arcadeGame || !this.arcadeGame.open) return;
    const earned = this.arcadeGame.coinsEarned || 0;
    this.arcadeGame.open = false;
    if (reason === 'timeup' || reason === 'killed') {
      this.audio.playArcadeTimeUp();
    }
    if (this.barMazola && this.barMazola.inside) {
      this.audio.startMusic('bolero', false, false, false);
    }
    this.floatingEffects.push({
      type: 'text',
      x: this.player.x,
      y: this.player.y - 118,
      text:
        reason === 'killed'
          ? `💥 Nave destruída! Saiu do Fliperama (+${earned} 🪙)`
          : reason === 'timeup'
            ? `⏱️ Tempo esgotado! Você ganhou +${earned} 🪙 Moedas Capivara!`
            : `👾 Saiu do Fliperama! +${earned} 🪙 Moedas Capivara!`,
      color: reason === 'killed' ? '#f87171' : '#fde047',
      timer: 2.6,
      maxTimer: 2.6
    });
    this.emitHud();
  }

  fireArcadeBullet() {
    const ag = this.arcadeGame;
    if (!ag || !ag.open || ag.shootCooldown > 0) return;
    ag.shootCooldown = 0.24;
    ag.bullets.push({ x: ag.shipX, y: 0.86 });
    this.audio.playArcadeLaser();
  }

  updateSpaceInvadersArcade(dt) {
    const ag = this.arcadeGame;
    if (!ag || !ag.open) return;

    ag.timeLeft = Math.max(0, ag.timeLeft - dt);
    if (ag.timeLeft <= 0) {
      this.closeSpaceInvadersArcade('timeup');
      return;
    }

    if (ag.shootCooldown > 0) ag.shootCooldown = Math.max(0, ag.shootCooldown - dt);
    if (ag.hitFlash > 0) ag.hitFlash = Math.max(0, ag.hitFlash - dt);

    // Movimento da nave pelo joystick / setas esquerda e direita
    const moveAxis = this.input.getDirection();
    if (moveAxis !== 0) {
      ag.shipX = Math.max(0.08, Math.min(0.92, ag.shipX + moveAxis * 0.68 * dt));
    }

    // Atualiza explosões
    for (let i = ag.explosions.length - 1; i >= 0; i -= 1) {
      ag.explosions[i].timer -= dt;
      if (ag.explosions[i].timer <= 0) ag.explosions.splice(i, 1);
    }

    // Tiros do jogador
    for (let i = ag.bullets.length - 1; i >= 0; i -= 1) {
      const b = ag.bullets[i];
      b.y -= 1.05 * dt;
      if (b.y < 0.04) {
        ag.bullets.splice(i, 1);
        continue;
      }
      for (const inv of ag.invaders) {
        if (!inv.alive) continue;
        if (Math.abs(b.x - inv.x) < 0.042 && Math.abs(b.y - inv.y) < 0.042) {
          inv.alive = false;
          ag.bullets.splice(i, 1);
          ag.kills += 1;
          ag.coinsEarned += 1;
          this.capybaraCoins += 1;
          ag.explosions.push({ x: inv.x, y: inv.y, color: inv.color, timer: 0.28 });
          this.audio.playArcadeExplosion();
          this.emitHud();
          break;
        }
      }
    }

    // Movimento dos invasores + marcha clássica 8-bit
    const alive = ag.invaders.filter((inv) => inv.alive);
    if (alive.length === 0) {
      ag.wave += 1;
      ag.invaders = this.createArcadeWave(ag.wave);
      ag.invaderDir = 1;
      ag.invaderSpeed = Math.min(0.28, 0.13 + (ag.wave - 1) * 0.035);
      this.audio.playArcadeStart();
      return;
    }

    const speedBoost = 1 + (32 - alive.length) * 0.035;
    let hitEdge = false;
    for (const inv of alive) {
      inv.x += ag.invaderDir * ag.invaderSpeed * speedBoost * dt;
      if (inv.x <= 0.07 || inv.x >= 0.93) hitEdge = true;
    }
    if (hitEdge) {
      ag.invaderDir *= -1;
      for (const inv of alive) {
        inv.y += 0.042;
        if (inv.y >= 0.84) {
          this.audio.playArcadeExplosion();
          this.closeSpaceInvadersArcade('killed');
          this.handlePlayerHit();
          return;
        }
      }
    }

    // Verifica contato direto de qualquer nave invasora com a navinha do Pirulito
    for (const inv of alive) {
      if (inv.y >= 0.84 || (Math.abs(inv.x - ag.shipX) < 0.055 && Math.abs(inv.y - 0.88) < 0.055)) {
        this.audio.playArcadeExplosion();
        this.closeSpaceInvadersArcade('killed');
        this.handlePlayerHit();
        return;
      }
    }

    const marchInterval = Math.max(0.18, 0.55 - (32 - alive.length) * 0.011);
    ag.marchTimer += dt;
    if (ag.marchTimer >= marchInterval) {
      ag.marchTimer = 0;
      ag.marchStep = (ag.marchStep + 1) % 4;
      this.audio.playArcadeMarchStep(ag.marchStep);
    }

    // Tiros dos invasores
    ag.enemyFireTimer -= dt;
    if (ag.enemyFireTimer <= 0 && alive.length > 0) {
      ag.enemyFireTimer = Math.max(0.55, 1.35 - ag.wave * 0.12);
      const shooter = alive[Math.floor(Math.random() * alive.length)];
      ag.enemyBullets.push({ x: shooter.x, y: shooter.y + 0.03 });
    }

    for (let i = ag.enemyBullets.length - 1; i >= 0; i -= 1) {
      const eb = ag.enemyBullets[i];
      eb.y += 0.55 * dt;
      if (eb.y > 0.95) {
        ag.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.abs(eb.x - ag.shipX) < 0.045 && Math.abs(eb.y - 0.88) < 0.045) {
        ag.enemyBullets.splice(i, 1);
        this.audio.playArcadeExplosion();
        this.closeSpaceInvadersArcade('killed');
        this.handlePlayerHit();
        return;
      }
    }
  }

  // =========================================================================
  // FLIPERAMA TETRIS NO BAR DO MAZOLA (+5 MOEDAS CAPIVARA POR LINHA!)
  // =========================================================================

  getTetrisShapes() {
    return [
      { color: '#22d3ee', matrix: [[1, 1, 1, 1]] }, // I
      { color: '#facc15', matrix: [[1, 1], [1, 1]] }, // O
      { color: '#c084fc', matrix: [[0, 1, 0], [1, 1, 1]] }, // T
      { color: '#4ade80', matrix: [[0, 1, 1], [1, 1, 0]] }, // S
      { color: '#f43f5e', matrix: [[1, 1, 0], [0, 1, 1]] }, // Z
      { color: '#3b82f6', matrix: [[1, 0, 0], [1, 1, 1]] }, // J
      { color: '#fb923c', matrix: [[0, 0, 1], [1, 1, 1]] } // L
    ];
  }

  createRandomTetrisPiece() {
    const shapes = this.getTetrisShapes();
    const pick = shapes[Math.floor(Math.random() * shapes.length)];
    const matrix = pick.matrix.map((row) => [...row]);
    return {
      color: pick.color,
      matrix,
      x: Math.floor((10 - matrix[0].length) / 2),
      y: 0
    };
  }

  openTetrisArcade() {
    if (!this.barMazola || !this.barMazola.inside) return;
    this.barMazola.shelfMode = null;
    this.barMazola.jukeboxTrack = null;
    this.backpackUi.open = false;
    if (this.arcadeGame) this.arcadeGame.open = false;
    this.audio.stopJukebox();
    this.audio.stopMusic();
    this.audio.setArcadeAmbientMusic(0, 0);

    const board = Array.from({ length: 20 }, () => Array(10).fill(null));
    this.tetrisGame = {
      open: true,
      cols: 10,
      rows: 20,
      board,
      current: this.createRandomTetrisPiece(),
      next: this.createRandomTetrisPiece(),
      lines: 0,
      coinsEarned: 0,
      timeLeft: 60,
      dropTimer: 0,
      moveCooldown: 0,
      rotateCooldown: 0,
      prevUp: false,
      flashTimer: 0
    };
    this.audio.playArcadeStart();
    this.audio.startTetrisMusic();
    this.emitHud();
  }

  closeTetrisArcade(reason = 'exit') {
    if (!this.tetrisGame || !this.tetrisGame.open) return;
    const earned = this.tetrisGame.coinsEarned || 0;
    const lines = this.tetrisGame.lines || 0;
    this.tetrisGame.open = false;
    this.audio.stopTetrisMusic();
    if (reason === 'timeup' || reason === 'gameover') {
      this.audio.playArcadeTimeUp();
    }
    if (this.barMazola && this.barMazola.inside) {
      this.audio.startMusic('bolero', false, false, false);
    }
    this.floatingEffects.push({
      type: 'text',
      x: this.player.x,
      y: this.player.y - 118,
      text:
        reason === 'gameover'
          ? `🧱 Fim de jogo no Tetris! ${lines} linha(s) • +${earned} 🪙!`
          : reason === 'timeup'
            ? `⏱️ Tempo esgotado no Tetris! ${lines} linha(s) • +${earned} 🪙!`
            : `🧱 Saiu do Tetris! ${lines} linha(s) • +${earned} 🪙!`,
      color: '#fde047',
      timer: 2.8,
      maxTimer: 2.8
    });
    this.emitHud();
  }

  tetrisCollides(board, piece, offX = 0, offY = 0, testMatrix = null) {
    const mat = testMatrix || piece.matrix;
    for (let r = 0; r < mat.length; r += 1) {
      for (let c = 0; c < mat[r].length; c += 1) {
        if (!mat[r][c]) continue;
        const nx = piece.x + c + offX;
        const ny = piece.y + r + offY;
        if (nx < 0 || nx >= 10 || ny >= 20) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  rotateTetrisPiece() {
    const tg = this.tetrisGame;
    if (!tg || !tg.open || !tg.current || tg.rotateCooldown > 0) return;
    const m = tg.current.matrix;
    const rows = m.length;
    const cols = m[0].length;
    const rotated = Array.from({ length: cols }, (_, c) =>
      Array.from({ length: rows }, (_, r) => m[rows - 1 - r][c])
    );
    const kicks = [0, -1, 1, -2, 2];
    for (const k of kicks) {
      if (!this.tetrisCollides(tg.board, tg.current, k, 0, rotated)) {
        tg.current.matrix = rotated;
        tg.current.x += k;
        tg.rotateCooldown = 0.12;
        this.audio.playTetrisRotate();
        return;
      }
    }
  }

  hardDropTetrisPiece() {
    const tg = this.tetrisGame;
    if (!tg || !tg.open || !tg.current) return;
    while (!this.tetrisCollides(tg.board, tg.current, 0, 1)) {
      tg.current.y += 1;
    }
    this.lockTetrisPiece();
  }

  lockTetrisPiece() {
    const tg = this.tetrisGame;
    if (!tg || !tg.open || !tg.current) return;
    const p = tg.current;
    for (let r = 0; r < p.matrix.length; r += 1) {
      for (let c = 0; c < p.matrix[r].length; c += 1) {
        if (!p.matrix[r][c]) continue;
        const ny = p.y + r;
        const nx = p.x + c;
        if (ny >= 0 && ny < 20 && nx >= 0 && nx < 10) {
          tg.board[ny][nx] = p.color;
        }
      }
    }

    // Verifica linhas completas (+5 Moedas Capivara por linha!)
    let cleared = 0;
    for (let r = 19; r >= 0; r -= 1) {
      if (tg.board[r].every((cell) => cell !== null)) {
        tg.board.splice(r, 1);
        tg.board.unshift(Array(10).fill(null));
        cleared += 1;
        r += 1;
      }
    }

    if (cleared > 0) {
      const reward = cleared * 5;
      tg.lines += cleared;
      tg.coinsEarned += reward;
      this.capybaraCoins += reward;
      tg.flashTimer = 0.28;
      this.audio.playTetrisLineClear(cleared);
      this.floatingEffects.push({
        type: 'text',
        x: this.logicalWidth * 0.5,
        y: 96,
        text: `🧱 ${cleared} LINHA${cleared > 1 ? 'S' : ''}! +${reward} 🪙 MOEDAS CAPIVARA!`,
        color: '#4ade80',
        timer: 1.8,
        maxTimer: 1.8
      });
      this.emitHud();
    } else {
      this.audio.playTetrisLock();
    }

    tg.current = tg.next;
    tg.next = this.createRandomTetrisPiece();
    tg.dropTimer = 0;
    if (this.tetrisCollides(tg.board, tg.current, 0, 0)) {
      this.closeTetrisArcade('gameover');
    }
  }

  updateTetrisArcade(dt) {
    const tg = this.tetrisGame;
    if (!tg || !tg.open) return;

    if (tg.moveCooldown > 0) tg.moveCooldown = Math.max(0, tg.moveCooldown - dt);
    if (tg.rotateCooldown > 0) tg.rotateCooldown = Math.max(0, tg.rotateCooldown - dt);
    if (tg.flashTimer > 0) tg.flashTimer = Math.max(0, tg.flashTimer - dt);

    const dirX = this.input.getDirection();
    if (dirX !== 0 && tg.moveCooldown <= 0) {
      if (!this.tetrisCollides(tg.board, tg.current, dirX, 0)) {
        tg.current.x += dirX;
      }
      tg.moveCooldown = 0.12;
    }

    const dirY = this.input.getVerticalDirection();
    if (dirY < 0 && !tg.prevUp) {
      this.rotateTetrisPiece();
    }
    tg.prevUp = dirY < 0;

    const baseInterval = Math.max(0.22, 0.58 - tg.lines * 0.025);
    const dropInterval = dirY > 0 ? 0.055 : baseInterval;
    tg.dropTimer += dt;
    if (tg.dropTimer >= dropInterval) {
      tg.dropTimer = 0;
      if (!this.tetrisCollides(tg.board, tg.current, 0, 1)) {
        tg.current.y += 1;
      } else {
        this.lockTetrisPiece();
      }
    }
  }

  setForceAllBirthdays(enabled) {
    this.forceAllBirthdays = Boolean(enabled);
  }

  setPlayerBirthdayToday(isToday) {
    this.isPlayerBirthdayToday = Boolean(isToday);
  }

  setMultiplayerCallbacks(cbs = {}) {
    this.mpCallbacks = cbs || {};
  }

  isMpHost() {
    return Boolean(this.mpRoom && this.mpRoom.inGame && this.mpRoom.hostId === this.mpClientId);
  }

  isMpGuest() {
    return Boolean(this.mpRoom && this.mpRoom.inGame && this.mpRoom.hostId && this.mpRoom.hostId !== this.mpClientId);
  }

  buildWorldSyncSnapshot() {
    const snap = {
      stageNumber: this.stageNumber,
      elapsedTime: Number((this.elapsedTime || 0).toFixed(3)),
      dayTime: Number((this.dayTime || 0).toFixed(4)),
      ironGateOpen: Boolean(this.ironGate && this.ironGate.isOpen),
      ufoDestroyed: Boolean(this.ufoDestroyed),
      skyAirplaneDestroyed: Boolean(this.skyAirplaneDestroyed),
      houseCleaned: Boolean(this.houseCleaned),
      collectedHouses: Array.isArray(this.houses) ? this.houses.filter((h) => h.collected).map((h) => h.number) : [],
      fallingAirTargets: (this.fallingAirTargets || []).slice(0, 6).map((ft) => ({
        kind: ft.kind || 'airplane',
        x: Math.round(ft.x || 0),
        y: Math.round(ft.y || 0),
        vx: Math.round(ft.vx || 0),
        vy: Math.round(ft.vy || 0),
        dir: ft.dir || 1,
        rotation: Number((ft.rotation || 0).toFixed(2)),
        crashed: Boolean(ft.crashed),
        timer: Number((ft.timer || 0).toFixed(2))
      })),
      enemies: (this.enemies || []).slice(0, 28).map((e) => ({
        id: e.id,
        type: e.type,
        state: e.state,
        x: Math.round(e.x || 0),
        y: Math.round(e.y || GROUND_Y),
        vx: Math.round(e.vx || 0),
        vy: Math.round(e.vy || 0),
        width: e.width || 48,
        height: e.height || 48,
        isGolden: Boolean(e.isGolden),
        hasStolenWallet: Boolean(e.hasStolenWallet),
        swooping: Boolean(e.swooping),
        baseY: e.baseY ? Math.round(e.baseY) : undefined,
        holeX: e.holeX ? Math.round(e.holeX) : undefined
      })),
      boss: this.boss
        ? {
            id: this.boss.id,
            x: Math.round(this.boss.x || 0),
            y: Math.round(this.boss.y || GROUND_Y),
            vx: Math.round(this.boss.vx || 0),
            vy: Math.round(this.boss.vy || 0),
            hp: this.boss.hp,
            maxHp: this.boss.maxHp,
            facing: this.boss.facing || -1,
            defeated: Boolean(this.boss.defeated),
            introTimer: Number((this.boss.introTimer || 0).toFixed(2)),
            actionState: this.boss.actionState || 'idle'
          }
        : null,
      bossProjectiles: (this.bossProjectiles || []).slice(0, 16).map((bp) => ({
        x: Math.round(bp.x || 0),
        y: Math.round(bp.y || 0),
        vx: Math.round(bp.vx || 0),
        vy: Math.round(bp.vy || 0),
        type: bp.type || 'stone',
        radius: bp.radius || 12,
        rotation: Number((bp.rotation || 0).toFixed(2))
      }))
    };

    if (Array.isArray(this.riverGolds) && this.riverGolds.length > 0) {
      snap.riverGoldsCollected = this.riverGolds.reduce((acc, g, idx) => {
        if (g && g.collected) acc.push(idx);
        return acc;
      }, []);
    }
    if (Array.isArray(this.forestDiamonds) && this.forestDiamonds.length > 0) {
      snap.forestDiamondsCollected = this.forestDiamonds.reduce((acc, d, idx) => {
        if (d && d.collected) acc.push(idx);
        return acc;
      }, []);
    }
    if (Array.isArray(this.houseMessItems) && this.houseMessItems.length > 0) {
      snap.houseMessCollected = this.houseMessItems.reduce((acc, m, idx) => {
        if (m && m.collected) acc.push(idx);
        return acc;
      }, []);
    }
    if (Array.isArray(this.sewerCritters) && this.sewerCritters.length > 0) {
      snap.sewerCritters = this.sewerCritters.slice(0, 20).map((c) => ({
        x: Math.round(c.x || 0),
        y: Math.round(c.y || 0),
        vx: Math.round(c.vx || 0),
        alive: c.alive !== false
      }));
    }
    if (this.stagePortal) {
      snap.stagePortal = {
        x: Math.round(this.stagePortal.x || 0),
        y: Math.round(this.stagePortal.y || 138),
        onCompleteAction: this.stagePortal.onCompleteAction || 'completeStage'
      };
    }
    return snap;
  }

  applyRemoteWorldSync(snap) {
    if (!snap || !this.isMpGuest()) return;
    if (snap.stageNumber && snap.stageNumber !== this.stageNumber) return;

    if (typeof snap.elapsedTime === 'number') {
      const diffT = snap.elapsedTime - this.elapsedTime;
      if (Math.abs(diffT) > 0.35) {
        this.elapsedTime = snap.elapsedTime;
      } else {
        this.elapsedTime += diffT * 0.28;
      }
    }
    if (typeof snap.dayTime === 'number') this.dayTime = snap.dayTime;
    if (Array.isArray(snap.fallingAirTargets)) {
      this.fallingAirTargets = snap.fallingAirTargets.map((ft) => ({ ...ft }));
    }
    if (this.ironGate && snap.ironGateOpen && !this.ironGate.isOpen) {
      this.openIronGateForRoom(true, '');
    }
    if (snap.ufoDestroyed && !this.ufoDestroyed) {
      this.ufoDestroyed = true;
    }
    if (snap.skyAirplaneDestroyed && !this.skyAirplaneDestroyed) {
      this.skyAirplaneDestroyed = true;
    }
    if (snap.houseCleaned && !this.houseCleaned) {
      this.houseCleaned = true;
    }
    if (Array.isArray(snap.collectedHouses) && Array.isArray(this.houses)) {
      const colSet = new Set(snap.collectedHouses);
      for (const h of this.houses) {
        if (colSet.has(h.number) && !h.collected) {
          h.collected = true;
        }
      }
    }

    // Reconcilia inimigos por ID (interpolação suave a 60 FPS na tela dos convidados!)
    if (Array.isArray(snap.enemies)) {
      const byId = new Map();
      for (const e of this.enemies) {
        if (e && e.id != null) byId.set(e.id, e);
      }
      const nextEnemies = [];
      for (const se of snap.enemies) {
        const existing = byId.get(se.id);
        if (existing) {
          if (Math.hypot((se.x || 0) - existing.x, (se.y || 0) - existing.y) > 190) {
            existing.x = se.x;
            existing.y = se.y;
          }
          existing.targetX = se.x;
          existing.targetY = se.y;
          existing.vx = se.vx;
          existing.vy = se.vy;
          existing.state = se.state;
          existing.isGolden = Boolean(se.isGolden);
          existing.hasStolenWallet = Boolean(se.hasStolenWallet);
          existing.swooping = Boolean(se.swooping);
          if (se.holeX != null) existing.holeX = se.holeX;
          nextEnemies.push(existing);
        } else {
          nextEnemies.push({
            id: se.id,
            type: se.type,
            state: se.state || 'active',
            x: se.x,
            y: se.y,
            targetX: se.x,
            targetY: se.y,
            vx: se.vx || 0,
            vy: se.vy || 0,
            width: se.width || 48,
            height: se.height || 48,
            isGolden: Boolean(se.isGolden),
            hasStolenWallet: Boolean(se.hasStolenWallet),
            swooping: Boolean(se.swooping),
            baseY: se.baseY || se.y,
            holeX: se.holeX || se.x,
            animPhase: Math.random() * Math.PI * 2,
            tapHighlight: 0,
            effectTimer: 0
          });
        }
      }
      this.enemies = nextEnemies;
    }

    // Sincroniza Chefão e seus projéteis (aguarda fim da cutscene do Pedro se estiver rodando!)
    if (snap.boss) {
      if (!this.boss && !this.pedroCutscene && typeof this.startBossBattle === 'function') {
        this.startBossBattle();
      }
      if (this.boss) {
        this.boss.x += (snap.boss.x - this.boss.x) * 0.45;
        this.boss.y += (snap.boss.y - this.boss.y) * 0.45;
        this.boss.vx = snap.boss.vx;
        this.boss.vy = snap.boss.vy;
        this.boss.hp = Math.min(this.boss.hp, snap.boss.hp);
        this.boss.maxHp = snap.boss.maxHp || this.boss.maxHp;
        this.boss.facing = snap.boss.facing || this.boss.facing;
        if (snap.boss.defeated && !this.boss.defeated) {
          this.handleBossDefeated();
        }
        this.boss.introTimer = snap.boss.introTimer || 0;
        if (snap.boss.actionState) this.boss.actionState = snap.boss.actionState;
      }
    }
    if (Array.isArray(snap.bossProjectiles)) {
      this.bossProjectiles = snap.bossProjectiles.map((bp) => ({ ...bp }));
    }

    // Sincroniza objetos coletáveis do cenário (Ouro do Rio, Diamantes da Bike, Bagunça da Casa, Esgoto)
    if (Array.isArray(snap.riverGoldsCollected) && Array.isArray(this.riverGolds)) {
      const s = new Set(snap.riverGoldsCollected);
      let count = 0;
      for (let i = 0; i < this.riverGolds.length; i += 1) {
        if (s.has(i)) this.riverGolds[i].collected = true;
        if (this.riverGolds[i].collected) count += 1;
      }
      this.riverGoldCollected = count;
    }
    if (snap.stagePortal && !this.stagePortal && !this.boss) {
      this.spawnStagePortal(snap.stagePortal.x, snap.stagePortal.y || 138, snap.stagePortal.onCompleteAction || 'completeStage');
    }
    if (Array.isArray(snap.forestDiamondsCollected) && Array.isArray(this.forestDiamonds)) {
      const s = new Set(snap.forestDiamondsCollected);
      let count = 0;
      for (let i = 0; i < this.forestDiamonds.length; i += 1) {
        if (s.has(i)) this.forestDiamonds[i].collected = true;
        if (this.forestDiamonds[i].collected) count += 1;
      }
      this.forestDiamondsCollected = count;
    }
    if (Array.isArray(snap.houseMessCollected) && Array.isArray(this.houseMessItems)) {
      const s = new Set(snap.houseMessCollected);
      let count = 0;
      for (let i = 0; i < this.houseMessItems.length; i += 1) {
        if (s.has(i)) this.houseMessItems[i].collected = true;
        if (this.houseMessItems[i].collected) count += 1;
      }
      this.houseMessCollected = count;
    }
    if (Array.isArray(snap.sewerCritters) && Array.isArray(this.sewerCritters)) {
      for (let i = 0; i < Math.min(snap.sewerCritters.length, this.sewerCritters.length); i += 1) {
        const sc = snap.sewerCritters[i];
        this.sewerCritters[i].x = sc.x;
        this.sewerCritters[i].y = sc.y;
        this.sewerCritters[i].vx = sc.vx;
        this.sewerCritters[i].alive = sc.alive;
      }
    }
  }

  openIronGateForRoom(fromRemote = false, byName = '') {
    if (!this.ironGate || this.ironGate.isOpen) return;
    this.ironGate.isOpen = true;
    this.ironGate.unlockingTimer = 0;
    if (this.player) this.player.hasGateKey = false;
    this.audio.playStageClear();
    const actor = byName ? `${byName} abriu o portão!` : 'PORTÃO ABERTO PARA TODOS!';
    this.floatingEffects.push({
      type: 'text',
      x: this.player ? this.player.x : this.ironGate.x,
      y: (this.player ? this.player.y : GROUND_Y) - 126,
      text: this.barMazola
        ? `🔓 ${actor} Bar do Mazola e saída liberados! ➡`
        : `🔓 ${actor} Todos podem passar! ➡`,
      color: '#4ade80',
      timer: 3.0,
      maxTimer: 3.0
    });
    if (!fromRemote && this.mpRoom && this.mpRoom.inGame) {
      this.mpCallbacks.onWorldAction?.({ action: 'openIronGate' });
      if (this.isMpHost()) {
        this.mpWorldSyncAccum = 1;
      }
    }
  }

  applyRemoteWorldAction(msg) {
    if (!msg || !msg.action) return;
    if (msg.action === 'openIronGate') {
      this.openIronGateForRoom(true, msg.byName || '');
    } else if (msg.action === 'startPedroBoss') {
      if (!this.boss && !this.pedroCutscene && this.stageConfig && this.stageConfig.bossType) {
        this.triggerPedroBeforeBoss(true);
      }
    } else if (msg.action === 'ufoDestroy') {
      if (!this.ufoDestroyed) {
        this.explodeUfo(Number(msg.x) || 480, Number(msg.y) || 90, true);
      }
    } else if (msg.action === 'airplaneDestroy') {
      if (!this.skyAirplaneDestroyed) {
        this.skyAirplaneDestroyed = true;
        this.audio.playExplosion();
        this.spawnFallingAirTarget('airplane', Number(msg.x) || 480, Number(msg.y) || 110, Number(msg.kind) || 1);
      }
    } else if (msg.action === 'collectGold' && Array.isArray(this.riverGolds)) {
      const gold = this.riverGolds[msg.index];
      if (gold && !gold.collected) this.collectRiverGold(gold, true);
    } else if (msg.action === 'collectDiamond' && Array.isArray(this.forestDiamonds)) {
      const dia = this.forestDiamonds[msg.index];
      if (dia && !dia.collected) this.collectForestDiamond(dia, true);
    } else if (msg.action === 'collectMess' && Array.isArray(this.houseMessItems)) {
      const mess = this.houseMessItems[msg.index];
      if (mess && !mess.collected) this.collectHouseMess(mess, true);
    } else if (msg.enemyId != null && Array.isArray(this.enemies)) {
      const target = this.enemies.find((e) => e && e.id === msg.enemyId);
      if (target && target.state === 'active') {
        if (msg.action === 'enemyConvert') this.finishEnemyConversion(target, true);
        else if (msg.action === 'enemyRiver') this.defeatRiverCreature(target, true);
        else if (msg.action === 'enemyForest') this.defeatForestEnemy(target, true);
        else if (msg.action === 'enemyHouse') this.defeatHouseEnemy(target, true);
      }
    }
    if (this.isMpHost()) {
      this.mpWorldSyncAccum = 1;
    }
  }

  applyRemoteNpcEvent(msg) {
    if (!msg || !msg.npcName || !Array.isArray(this.houses)) return;
    for (const h of this.houses) {
      if (msg.houseNumber != null && h.number !== msg.houseNumber) continue;
      const list = Array.isArray(h.npcs) ? h.npcs : h.npc ? [h.npc] : [];
      for (const npc of list) {
        if (!npc || npc.name !== msg.npcName) continue;
        if (msg.speechText) npc.speechText = msg.speechText;
        if (msg.speechTimer > 0) {
          npc.speechTimer = Math.max(npc.speechTimer || 0, msg.speechTimer);
          npc._mpPrevSpeechTimer = npc.speechTimer;
        }
        if (msg.drinkTimer > 0) npc.drinkTimer = Math.max(npc.drinkTimer || 0, msg.drinkTimer);
        if (msg.laughTimer > 0) npc.laughTimer = Math.max(npc.laughTimer || 0, msg.laughTimer);
        if (msg.disgustTimer > 0) npc.disgustTimer = Math.max(npc.disgustTimer || 0, msg.disgustTimer);
        return;
      }
    }
  }

  applyRemotePlayerProjectile(msg) {
    if (!msg || !msg.proj) return;
    const pr = msg.proj;
    this.playerProjectiles.push({
      type: pr.type || 'ak47Bullet',
      x: Number(pr.x) || 0,
      y: Number(pr.y) || 0,
      vx: Number(pr.vx) || 0,
      vy: Number(pr.vy) || 0,
      rotation: Number(pr.rotation) || 0,
      life: Number(pr.life) || 1.2,
      fromRemote: true,
      _mpSent: true
    });
    if (this.audio) {
      if (pr.type === 'laserBeam' && typeof this.audio.playLaserShot === 'function') this.audio.playLaserShot();
      else if (pr.type === 'ak47Bullet' && typeof this.audio.playAk47Shot === 'function') this.audio.playAk47Shot();
      else if ((pr.type === 'bazookaRocket' || pr.type === 'warTankShell') && typeof this.audio.playExplosion === 'function') {
        this.audio.playExplosion();
      }
    }
  }

  setMultiplayerRoom(room, localClientId = null) {
    this.mpRoom = room || null;
    if (localClientId) this.mpClientId = localClientId;
    if (!room) {
      this.remotePlayers.clear();
      this.partnerAngels = [];
      this.isSpectating = false;
      this.spectateTargetId = null;
      this.mpLocalInitials = '';
      this.mpPortalPlayers = [];
      this.mpRoomJukeboxTrack = null;
      this.mpRoomJukeboxStartedAt = null;
      this.mpWaitingStart = false;
      // Ao sair da sala multiplayer, zera o bloqueio de extras dos NPCs para jogar solo normalmente!
      this.claimedSecrets = new Set();
      this.birthdayGiftsGiven = new Set();
      if (Array.isArray(this.houses)) {
        for (const h of this.houses) {
          const list = Array.isArray(h?.npcs) ? h.npcs : h?.npc ? [h.npc] : [];
          for (const npc of list) {
            if (npc) {
              npc.secretClaimed = false;
              npc.secretClicks = 0;
            }
          }
        }
      }
      if (this.player) this.player.abducted = false;
      return;
    }
    const me = (room.members || []).find((m) => m.id === this.mpClientId);
    if (me) {
      this.mpLocalInitials = me.initials || '';
      this.mpLocalColor = me.color || '#38bdf8';
    }
    const validIds = new Set((room.members || []).map((m) => m.id));
    for (const key of this.remotePlayers.keys()) {
      if (!validIds.has(key) || key === this.mpClientId) {
        this.remotePlayers.delete(key);
      }
    }
  }

  applyRemotePartnerState(data) {
    if (!data || !data.clientId || data.clientId === this.mpClientId) return;
    const prev = this.remotePlayers.get(data.clientId);
    if (!prev) {
      this.remotePlayers.set(data.clientId, {
        clientId: data.clientId,
        playerName: data.playerName || 'Parceiro',
        initials: data.initials || 'JG',
        color: data.color || '#f59e0b',
        x: Number(data.x) || 140,
        y: Number(data.y) || GROUND_Y,
        targetX: Number(data.x) || 140,
        targetY: Number(data.y) || GROUND_Y,
        vx: Number(data.vx) || 0,
        vy: Number(data.vy) || 0,
        facing: data.facing === -1 ? -1 : 1,
        walkCycle: Number(data.walkCycle) || 0,
        actionType: data.actionType || null,
        actionTimer: Number(data.actionTimer) || 0,
        onGround: data.onGround !== false,
        outfit: data.outfit || {},
        equippedSlots: Array.isArray(data.equippedSlots) ? data.equippedSlots.slice(0, 2) : [null, null],
        hasBackpackItems: Boolean(data.hasBackpackItems),
        lives: Number(data.lives) || 0,
        alive: data.alive !== false,
        score: Number(data.score) || 0,
        insideBar: Boolean(data.insideBar),
        inPortal: Boolean(data.inPortal),
        invulnTimer: Number(data.invulnTimer) || 0,
        hitSeq: Number(data.hitSeq) || 0,
        hitFlashTimer: 0,
        dogWalk: data.dogWalk || null,
        stageNumber: Number(data.stageNumber) || this.stageNumber
      });
    } else {
      const nextInsideBar = Boolean(data.insideBar);
      const changedScene = Boolean(prev.insideBar) !== nextInsideBar;
      const prevLives = Number(prev.lives) || 0;
      const nextLives = Number(data.lives) || 0;
      const prevHitSeq = Number(prev.hitSeq) || 0;
      const nextHitSeq = Number(data.hitSeq) || 0;
      const gotHit = nextHitSeq > prevHitSeq || (prev.alive && nextLives < prevLives && nextLives >= 0);

      prev.playerName = data.playerName || prev.playerName;
      prev.initials = data.initials || prev.initials;
      prev.color = data.color || prev.color;
      prev.targetX = Number(data.x) || prev.targetX;
      prev.targetY = Number(data.y) || prev.targetY;
      if (changedScene) {
        prev.x = prev.targetX;
        prev.y = prev.targetY;
      }
      prev.insideBar = nextInsideBar;
      if (typeof data.inPortal === 'boolean') prev.inPortal = data.inPortal;
      prev.vx = Number(data.vx) || 0;
      prev.vy = Number(data.vy) || 0;
      prev.facing = data.facing === -1 ? -1 : 1;
      prev.walkCycle = Number(data.walkCycle) || prev.walkCycle;
      prev.actionType = data.actionType || null;
      prev.actionTimer = Number(data.actionTimer) || 0;
      prev.onGround = data.onGround !== false;
      if (data.outfit) prev.outfit = data.outfit;
      if (Array.isArray(data.equippedSlots)) prev.equippedSlots = data.equippedSlots.slice(0, 2);
      prev.hasBackpackItems = Boolean(data.hasBackpackItems);
      prev.lives = nextLives;
      prev.alive = data.alive !== false;
      prev.score = Number(data.score) || 0;
      prev.hitSeq = Math.max(prevHitSeq, nextHitSeq);
      prev.dogWalk = data.dogWalk || null;
      if (Number(data.invulnTimer) > 0) {
        prev.invulnTimer = Math.max(prev.invulnTimer || 0, Number(data.invulnTimer));
      }
      if (gotHit) {
        prev.hitFlashTimer = 0.65;
        prev.invulnTimer = Math.max(prev.invulnTimer || 0, 1.8);
        const lostLife = nextLives < prevLives;
        this.floatingEffects.push({
          type: 'text',
          x: prev.x,
          y: prev.y - 138,
          text: `💥 ${prev.playerName} foi acertado!${lostLife ? ' -1 ❤️' : ''}`,
          color: '#fb7185',
          timer: 1.9,
          maxTimer: 1.9
        });
        if (this.audio && typeof this.audio.playHit === 'function') {
          this.audio.playHit();
        }
      }
      prev.stageNumber = Number(data.stageNumber) || this.stageNumber;
    }
  }

  removeRemotePartner(clientId) {
    if (!clientId) return;
    this.remotePlayers.delete(clientId);
    if (this.spectateTargetId === clientId) {
      this.cycleSpectateTarget();
    }
  }

  spawnPartnerAngel({ x, y, initials = 'JG', color = '#f59e0b', clientId = null } = {}) {
    if (clientId && this.remotePlayers.has(clientId)) {
      const rp = this.remotePlayers.get(clientId);
      rp.alive = false;
      rp.lives = 0;
    }
    this.partnerAngels.push({
      x: Number(x) || 200,
      y: Number(y) || GROUND_Y,
      initials,
      color,
      age: 0,
      maxAge: 4.2,
      phase: Math.random() * Math.PI * 2
    });
    if (this.audio && typeof this.audio.playCollectTrash === 'function') {
      this.audio.playCollectTrash();
    }
  }

  applyRemoteHouseCollected(houseNumber) {
    if (!this.houses || !this.houses.length) return;
    const house = this.houses.find((h) => h.number === houseNumber);
    if (!house || house.collected) return;
    house.collected = true;
    this.trashCollectedInStage = (this.trashCollectedInStage || 0) + 1;
    this.totalTrashCollected = (this.totalTrashCollected || 0) + 1;
    this.emitHud();

    const remaining = this.houses.filter((h) => !h.collected).length;
    if (remaining === 0) {
      if (this.ironGate && !this.ironGate.isOpen) {
        this.ironGate.isOpen = true;
        this.player.hasGateKey = false;
        this.audio.playStageClear();
        this.floatingEffects.push({
          type: 'text',
          x: this.player ? this.player.x : this.ironGate.x,
          y: (this.player ? this.player.y : GROUND_Y) - 126,
          text: this.barMazola
            ? '🔓 PORTÃO ABERTO PARA TODOS! Bar do Mazola e saída liberados! ➡'
            : '🔓 PORTÃO ABERTO PARA TODOS! Todos podem passar! ➡',
          color: '#4ade80',
          timer: 3.0,
          maxTimer: 3.0
        });
      } else if (!this.ironGate) {
        if (this.stageConfig.bossType) {
          this.startBossBattle();
        } else {
          this.completeStage();
        }
      }
    }
  }

  applyRemoteBossDamage(data) {
    if (!this.boss || this.boss.defeated) return;
    const dmg = Math.max(1, Number(data?.damage) || 1);
    const nextHp = Number.isFinite(data?.bossHp)
      ? Math.min(this.boss.hp - dmg, Math.max(0, data.bossHp))
      : this.boss.hp - dmg;
    this.boss.hp = Math.max(0, nextHp);
    this.boss.hurtTimer = 0.45;
    if (this.audio && typeof this.audio.playBossHit === 'function') {
      this.audio.playBossHit();
    }
    if (data?.byName) {
      this.floatingEffects.push({
        type: 'text',
        x: this.boss.x,
        y: this.boss.y - this.boss.height - 16,
        text: `💥 ${data.byName} acertou!`,
        color: '#fde047',
        timer: 0.9,
        maxTimer: 0.9
      });
    }
    if (this.boss.hp <= 0) {
      this.handleBossDefeated(data?.byName || 'Colega');
    } else {
      this.emitHud();
    }
    if (this.isMpHost()) {
      this.mpWorldSyncAccum = 1;
    }
  }

  applyRemotePortalProgress(info) {
    const list = Array.isArray(info?.enteredPlayers) ? info.enteredPlayers : [];
    const ids = new Set(Array.isArray(info?.enteredIds) ? info.enteredIds : list.map((p) => p.clientId));
    this.mpPortalPlayers = list;
    if (this.stagePortal) {
      this.stagePortal.enteredPlayers = list;
    }
    for (const [cid, rp] of this.remotePlayers.entries()) {
      rp.inPortal = ids.has(cid);
    }
  }

  applyRemoteStartBossPortal(info) {
    const mode = info?.mode || 'pedro';
    this.mpPortalPlayers = [];
    this.stagePortal = null;
    if (this.ironGate) this.ironGate.passed = true;
    this.player.abducted = false;
    this.player.y = GROUND_Y;
    for (const rp of this.remotePlayers.values()) {
      if (rp) rp.inPortal = false;
    }
    if (mode === 'direct') {
      if (!this.boss) this.startBossBattle();
    } else if (!this.boss && !this.pedroCutscene) {
      this.triggerPedroBeforeBoss(true);
    }
  }

  releaseMultiplayerStageStart() {
    this.mpWaitingStart = false;
  }

  startMultiplayerStage(stageNumber, playerName, collectedHouses = [], difficulty = null, claimedExtras = [], waitForAllReady = false) {
    this.isSpectating = false;
    this.spectateTargetId = null;
    this.partnerAngels = [];
    this.mpPortalPlayers = [];
    this.mpRoomJukeboxTrack = null;
    this.mpWaitingStart = Boolean(waitForAllReady);
    if (difficulty && typeof this.setDifficulty === 'function') {
      this.setDifficulty(difficulty);
    }
    this.lives = Math.max(3, this.lives || 5);
    this.jumpToStage(stageNumber, false, playerName || this.playerName || 'Jogador');
    if (Array.isArray(claimedExtras)) {
      for (const key of claimedExtras) {
        this.applyRemoteNpcExtraClaimed({ secretKey: key, silent: true });
      }
    }

    // Posiciona cada jogador da sala lado a lado com 95px de espaçamento (x = 110, 205, 300, 395)
    const members = this.mpRoom?.members || [];
    const me = members.find((m) => m.id === this.mpClientId);
    const mySlot = me && Number.isInteger(me.slotIndex) ? me.slotIndex : Math.max(0, members.findIndex((m) => m.id === this.mpClientId));
    const spawnX = 110 + Math.max(0, mySlot) * 95;
    if (this.player) {
      this.player.abducted = false;
      this.player.x = spawnX;
      this.player.y = GROUND_Y;
    }

    // Já cria/posiciona visualmente todos os colegas da sala desde o 1º frame!
    for (let i = 0; i < members.length; i += 1) {
      const m = members[i];
      if (!m || m.id === this.mpClientId) continue;
      const slot = Number.isInteger(m.slotIndex) ? m.slotIndex : i;
      const px = 110 + Math.max(0, slot) * 95;
      this.applyRemotePartnerState({
        clientId: m.id,
        playerName: m.playerName,
        initials: m.initials,
        color: m.color,
        x: px,
        y: GROUND_Y,
        vx: 0,
        vy: 0,
        facing: 1,
        walkCycle: 0,
        onGround: true,
        lives: m.lives || 5,
        alive: true,
        score: m.score || 0,
        stageNumber
      });
    }

    if (Array.isArray(collectedHouses)) {
      for (const hNum of collectedHouses) {
        this.applyRemoteHouseCollected(hNum);
      }
    }
  }

  triggerMultiplayerGameOver() {
    if (this.state === 'gameover') return;
    this.isSpectating = false;
    this.state = 'gameover';
    this.input.reset();
    this.audio.stopMusic();
    this.audio.playGameOver();
    this.ui.onGameOver({
      playerName: this.playerName,
      score: this.score,
      capybaraCoins: this.capybaraCoins,
      thiefCoins: this.thiefCoins,
      trashCollected: this.totalTrashCollected,
      phaseReached: this.stageNumber
    });
  }

  cycleSpectateTarget() {
    const aliveList = Array.from(this.remotePlayers.values()).filter((p) => p.alive);
    if (aliveList.length === 0) {
      this.spectateTargetId = null;
      return;
    }
    const curIdx = aliveList.findIndex((p) => p.clientId === this.spectateTargetId);
    const next = aliveList[(curIdx + 1) % aliveList.length];
    this.spectateTargetId = next.clientId;
  }

  getSpectateTargetName() {
    if (!this.isSpectating) return '';
    const target = this.spectateTargetId ? this.remotePlayers.get(this.spectateTargetId) : null;
    if (target && target.alive) return target.playerName;
    const firstAlive = Array.from(this.remotePlayers.values()).find((p) => p.alive);
    return firstAlive ? firstAlive.playerName : 'equipe';
  }

  updateMultiplayer(dt) {
    // 1. Interpola posição e animação independente de cada parceiro remoto
    const lerp = Math.min(1, dt * 15);
    for (const rp of this.remotePlayers.values()) {
      const prevX = rp.x;
      rp.x += (rp.targetX - rp.x) * lerp;
      rp.y += (rp.targetY - rp.y) * lerp;
      const movedX = (rp.x - prevX) / Math.max(0.008, dt);
      if (Math.abs(movedX) > 12) {
        rp.walkCycle = (rp.walkCycle || 0) + dt * 11;
        if (Math.abs(rp.vx || 0) < 12) rp.vx = movedX;
      } else if (Math.abs(rp.targetX - rp.x) < 1.5 && Math.abs(rp.vx || 0) < 12) {
        rp.vx = 0;
      }
      if (rp.actionTimer > 0) {
        rp.actionTimer = Math.max(0, rp.actionTimer - dt);
        if (rp.actionTimer <= 0) rp.actionType = null;
      }
      if ((rp.invulnTimer || 0) > 0) {
        rp.invulnTimer = Math.max(0, rp.invulnTimer - dt);
      }
      if ((rp.hitFlashTimer || 0) > 0) {
        rp.hitFlashTimer = Math.max(0, rp.hitFlashTimer - dt);
      }
    }

    // 2. Anima anjinhos dos parceiros subindo ao céu
    if (this.partnerAngels && this.partnerAngels.length > 0) {
      for (const angel of this.partnerAngels) {
        angel.age += dt;
        angel.y -= 78 * dt;
      }
      this.partnerAngels = this.partnerAngels.filter((a) => a.age < a.maxAge);
    }

    // 3. Câmera do Modo Espectador seguindo um parceiro vivo
    if (this.isSpectating && this.state === 'playing') {
      let target = this.spectateTargetId ? this.remotePlayers.get(this.spectateTargetId) : null;
      if (!target || !target.alive) {
        this.cycleSpectateTarget();
        target = this.spectateTargetId ? this.remotePlayers.get(this.spectateTargetId) : null;
      }
      if (target && this.stageConfig) {
        const desiredCam = Math.max(
          0,
          Math.min((this.stageConfig.worldWidth || 3000) - this.logicalWidth, target.x - this.logicalWidth * 0.45)
        );
        this.cameraX += (desiredCam - this.cameraX) * Math.min(1, dt * 6);
      }
    }

    // 4. Transmite conquista desbloqueada (unlockShowcase) e estado do jogador local (~15Hz) no multiplayer
    if (this.mpRoom && this.mpRoom.inGame && this.unlockShowcase && !this.unlockShowcase._mpSent && !this.unlockShowcase.fromRemote) {
      this.unlockShowcase._mpSent = true;
      const myName = this.playerName || 'Jogador';
      const myInit = this.mpLocalInitials ? ` (${this.mpLocalInitials})` : '';
      this.unlockShowcase.footer = `🎮 Conquistado por ${myName}${myInit}!`;
      this.mpCallbacks.onUnlockShowcase?.({
        badge: this.unlockShowcase.badge || '',
        title: this.unlockShowcase.title || '',
        subtitle: this.unlockShowcase.subtitle || '',
        footer: this.unlockShowcase.footer || '',
        spriteKey: this.unlockShowcase.spriteKey || null,
        icon: this.unlockShowcase.icon || null
      });
    }

    if (this.mpRoom && this.mpRoom.inGame && this.state === 'playing') {
      // Transmite projéteis disparados localmente para todos os colegas verem em tempo real
      if (Array.isArray(this.playerProjectiles)) {
        for (const p of this.playerProjectiles) {
          if (!p || p._mpSent || p.fromRemote) continue;
          p._mpSent = true;
          this.mpCallbacks.onPlayerProjectile?.({
            type: p.type || 'ak47Bullet',
            x: Math.round(p.x || 0),
            y: Math.round(p.y || 0),
            vx: Math.round(p.vx || 0),
            vy: Math.round(p.vy || 0),
            rotation: Number((p.rotation || 0).toFixed(2)),
            life: Number((p.life || 1.2).toFixed(2))
          });
        }
      }

      // Transmite falas e reações de NPCs acionadas localmente para todos os colegas
      if (Array.isArray(this.houses)) {
        for (const h of this.houses) {
          const list = Array.isArray(h.npcs) ? h.npcs : h.npc ? [h.npc] : [];
          for (const npc of list) {
            if (!npc) continue;
            const prevT = npc._mpPrevSpeechTimer || 0;
            const curT = npc.speechTimer || 0;
            if (curT > prevT + 0.15 && npc.speechText) {
              this.mpCallbacks.onNpcEvent?.({
                npcName: npc.name,
                houseNumber: h.number,
                speechText: npc.speechText,
                speechTimer: Number(curT.toFixed(2)),
                drinkTimer: Number((npc.drinkTimer || 0).toFixed(2)),
                laughTimer: Number((npc.laughTimer || 0).toFixed(2)),
                disgustTimer: Number((npc.disgustTimer || 0).toFixed(2)),
                birthdayGift: Boolean(npc.birthdayGiftAnim)
              });
            }
            npc._mpPrevSpeechTimer = curT;
          }
        }
      }

      if (this.isMpHost()) {
        this.mpWorldSyncAccum = (this.mpWorldSyncAccum || 0) + dt;
        if (this.mpWorldSyncAccum >= 0.08) {
          this.mpWorldSyncAccum = 0;
          this.mpCallbacks.onWorldSync?.(this.buildWorldSyncSnapshot());
        }
      }
      this.mpSyncAccum += dt;
      if (this.mpSyncAccum >= 0.065) {
        this.mpSyncAccum = 0;
        this.mpCallbacks.onSendState?.({
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          vx: Math.round(this.player.vx || 0),
          vy: Math.round(this.player.vy || 0),
          facing: this.player.facing || 1,
          walkCycle: Number((this.player.walkCycle || 0).toFixed(2)),
          actionType: this.player.actionType || null,
          actionTimer: Number((this.player.actionTimer || 0).toFixed(2)),
          onGround: Boolean(this.player.onGround),
          outfit: this.equippedOutfit || {},
          equippedSlots: Array.isArray(this.equippedSlots) ? this.equippedSlots.slice(0, 2) : [null, null],
          hasBackpackItems: this.hasBackpackItems(),
          lives: this.lives,
          alive: !this.isSpectating && this.lives > 0,
          score: this.score,
          insideBar: Boolean(this.barMazola && this.barMazola.inside),
          invulnTimer: Number((this.player.invulnTimer || 0).toFixed(2)),
          hitSeq: this.mpHitSeq || 0,
          dogWalk: this.dogWalkState
            ? {
                phase: this.dogWalkState.phase,
                leashesAttached: Boolean(this.dogWalkState.leashesAttached),
                dogs: (this.dogWalkState.dogs || []).map((d) => ({
                  breed: d.breed,
                  collar: d.collar,
                  offset: d.offset || 52,
                  x: Math.round(d.x || 0),
                  y: Math.round(d.y || GROUND_Y),
                  facing: d.facing === -1 ? -1 : 1,
                  walkCycle: Number((d.walkCycle || 0).toFixed(2)),
                  biteTimer: Number((d.biteTimer || 0).toFixed(2))
                }))
              }
            : null,
          stageNumber: this.stageNumber
        });
      }
    }
  }

  isNpcBirthdayToday(npc) {
    if (!npc || !npc.birthday) return false;
    if (this.forceAllBirthdays) return true;
    const now = new Date();
    return now.getDate() === npc.birthday.day && now.getMonth() + 1 === npc.birthday.month;
  }

  destroy() {
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.boundResize);
    this.input.destroy();
    this.audio.stopTetrisMusic();
    this.audio.stopJukebox();
    this.audio.stopMusic();
  }
}
