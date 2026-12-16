export const WORLD_HEIGHT = 540;
export const GROUND_Y = 446;
export const HOUSE_SPACING = 460;
export const START_PADDING = 260;
export const END_PADDING = 300;

export const PHASE_1_HOUSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 29, 30];
export const PHASE_2_HOUSES = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];

export const NPCS_BY_HOUSE = {
  1: {
    name: 'Dorivaa',
    quote: 'Bora jogar uma sinuca!!!',
    skin: '#9d6847',
    hair: '#2b2019',
    hairStyle: 'shortSaltPepper',
    glasses: 'dark',
    beard: true,
    shirt: '#c7aa82',
    pants: '#4a647d',
    build: 'regular',
    prop: null
  },
  4: {
    name: 'Milena',
    quote: 'Oi gatinho!!',
    skin: '#d99e77',
    hair: '#18181b',
    hairHighlight: null,
    hairStyle: 'tiedBackSaltPepper',
    glasses: 'catEye',
    beard: false,
    shirt: '#f1f5f9',
    shirtBadge: 'BEM',
    pants: '#3b5878',
    build: 'regular',
    earrings: false,
    prop: null
  },
  6: {
    name: 'Gringo',
    quote: 'Hello boy!!!',
    skin: '#eab999',
    hair: '#6b5b4d',
    hairStyle: 'shortFringe',
    glasses: null,
    beard: true,
    beardColor: '#9ca3af',
    beardStyle: 'stubble',
    shirt: '#161b26',
    shirtBadge: 'TOMMY',
    jacket: '#dfd6bc',
    pants: '#181a20',
    build: 'regular',
    prop: null
  },
  10: {
    name: 'Mario',
    quote: 'Sai logo daqui!! 😠',
    skin: '#e0a883',
    hair: '#1f1f24',
    hairStyle: 'short',
    glasses: null,
    beard: true,
    beardColor: '#232328',
    shirt: '#c62828',
    pants: '#262b36',
    build: 'stocky',
    prop: null
  },
  30: {
    name: 'Hiago',
    quote: 'Cadê a barriguinha da Lua?',
    skin: '#f1c29f',
    hair: '#9d7635',
    hairStyle: 'spiky',
    glasses: null,
    beard: false,
    shirt: '#6ec447',
    pants: '#3c678a',
    build: 'regular',
    prop: null
  },
  14: {
    name: 'Dani',
    quote: 'Eu sou artesã!!!!',
    birthday: { day: 8, month: 12 },
    skin: '#ebb795',
    hair: '#2b2321',
    hairStyle: 'pixie',
    glasses: 'clear',
    beard: false,
    shirt: '#2e333c',
    pants: '#3a3f4a',
    build: 'regular',
    prop: 'craftPlate'
  },
  15: {
    name: 'Guina',
    quote: 'Faucista, seu negaciunista!!!',
    skin: '#e0a680',
    hair: '#4f5359',
    hairStyle: 'short',
    glasses: null,
    beard: false,
    shirt: '#f6e78b',
    pants: '#5d6b7a',
    build: 'stocky',
    prop: 'bananaBeer'
  },
  17: {
    name: 'Nato',
    quote: 'Fiz mais biscoitos caramelizados.',
    skin: '#c78b65',
    hair: null,
    hairStyle: 'bald',
    glasses: null,
    beard: false,
    shirt: '#c78b65',
    shirtless: true,
    chestHair: true,
    pants: '#45596e',
    build: 'regular',
    prop: 'snackBag'
  },
  24: {
    name: 'Gatinha',
    quote: 'Miau!! 🐱',
    isCat: true,
    skin: '#b86b35',
    hair: null,
    hairStyle: 'bald',
    glasses: null,
    beard: false,
    shirt: '#b86b35',
    pants: '#b86b35',
    build: 'regular',
    prop: null
  },
  25: {
    name: 'Karina',
    quote: 'Uall Pirulito',
    skin: '#f3c3a4',
    hair: '#f2d26d',
    hairStyle: 'blondeWaves',
    glasses: null,
    beard: false,
    shirt: '#599ae6',
    pants: '#40536b',
    build: 'curvy',
    prop: null
  }
};

export const EXTRA_NPCS_BY_HOUSE = {
  10: [
    {
      name: 'Miriam',
      quote: 'Hahahaha!! 😂',
      offsetX: 56,
      skin: '#e9b793',
      hair: '#24161a',
      hairHighlight: '#b91c48',
      hairStyle: 'longWineRed',
      glasses: null,
      beard: false,
      earrings: true,
      shirt: '#1c1d22',
      pants: '#3b5878',
      build: 'regular',
      prop: null
    }
  ],
  25: [
    {
      name: 'Ale',
      quote: 'Slurp! Sprite geladinha! 🥤',
      offsetX: 60,
      skin: '#c98c65',
      hair: '#1f1b18',
      hairStyle: 'buzzReceding',
      glasses: 'navy',
      beard: true,
      beardColor: '#171514',
      shirt: '#141519',
      shirtBadge: 'STARWARS',
      pants: '#3b6998',
      shorts: true,
      flipFlops: '#f97316',
      bellyForward: true,
      build: 'stocky',
      prop: 'stanleySprite'
    }
  ]
};

export const SEASON_LABELS = {
  normal: '',
  natal: 'Natal',
  inverno: 'Inverno',
  halloween: 'Halloween',
  saoJoao: 'São João 🎆'
};

export const TOTAL_CAMPAIGN_STAGES = 13;

export const DIFFICULTY_LEVELS = {
  story: {
    id: 'story',
    label: '📖 História',
    shortLabel: 'História',
    lives: 99,
    enemySpeedMult: 0.72,
    maxEnemiesMult: 0.5,
    spawnIntervalMult: 1.5,
    scoreMult: 0,
    pumpWaterMult: 0.65,
    immortal: true,
    allowRanking: false,
    desc: '📖 Modo História: Pirulito NÃO morre, menos inimigos (0.5×), NÃO pontua e NÃO entra no ranking.'
  },
  easy: {
    id: 'easy',
    label: '😊 Fácil',
    shortLabel: 'Fácil',
    lives: 25,
    enemySpeedMult: 0.78,
    maxEnemiesMult: 0.65,
    spawnIntervalMult: 1.35,
    scoreMult: 0.85,
    pumpWaterMult: 0.78,
    immortal: false,
    allowRanking: true,
    desc: '😊 Fácil: 25 vidas, menos inimigos (0.65×), ritmo mais calmo e pontuação 0.85× no ranking.'
  },
  medium: {
    id: 'medium',
    label: '⚖️ Médio',
    shortLabel: 'Médio',
    lives: 20,
    enemySpeedMult: 1.0,
    maxEnemiesMult: 1.0,
    spawnIntervalMult: 1.0,
    scoreMult: 1.0,
    pumpWaterMult: 1.0,
    immortal: false,
    allowRanking: true,
    desc: '⚖️ Médio: 20 vidas, quantidade padrão de inimigos (1.0×) e pontuação normal no ranking.'
  },
  hard: {
    id: 'hard',
    label: '🔥 Difícil',
    shortLabel: 'Difícil',
    lives: 10,
    enemySpeedMult: 1.28,
    maxEnemiesMult: 1.45,
    spawnIntervalMult: 0.72,
    scoreMult: 1.35,
    pumpWaterMult: 1.22,
    immortal: false,
    allowRanking: true,
    desc: '🔥 Difícil: 10 vidas, +45% mais inimigos rápidos e pontuação 1.35× no ranking!'
  },
  superMassa: {
    id: 'superMassa',
    label: '💀 Super Massa',
    shortLabel: 'Super Massa',
    lives: 5,
    enemySpeedMult: 1.55,
    maxEnemiesMult: 1.9,
    spawnIntervalMult: 0.55,
    scoreMult: 2.0,
    pumpWaterMult: 1.42,
    immortal: false,
    allowRanking: true,
    desc: '💀 Super Massa: 5 vidas, quase o dobro de inimigos (1.9×) super rápidos e DOBRO DE PONTOS (2.0×)!'
  }
};

export function getDifficultyConfig(difficultyId) {
  return DIFFICULTY_LEVELS[difficultyId] || DIFFICULTY_LEVELS.medium;
}

export function getStageConfig(stageNumber, difficultyId = 'medium') {
  const diff = getDifficultyConfig(difficultyId);
  const clampedStage = Math.max(1, Math.min(TOTAL_CAMPAIGN_STAGES, Number(stageNumber) || 1));
  const isDeliveryStage = clampedStage === 5;
  const isLockerStage = clampedStage === 6;
  const isRiverStage = clampedStage === 7;
  const isSpiderRatStage = clampedStage === 8;
  const isFireplaceStage = clampedStage === 9;
  const isFindLuaStage = clampedStage === 10;
  const isFindCatStage = clampedStage === 11;
  const isPumpRoomStage = clampedStage === 12;
  const isBikeStage = clampedStage === 13;
  const isPhaseOne = clampedStage === 1 || clampedStage === 3;
  const isFinalStage = clampedStage === TOTAL_CAMPAIGN_STAGES;

  const bossType =
    clampedStage === 2
      ? 'fabio'
      : clampedStage === 4
        ? 'tomtom'
        : clampedStage === 7
          ? 'barba'
          : clampedStage === 8
            ? 'spiderRat'
            : clampedStage === 10
    ? 'mingal'
    : clampedStage === 13
      ? 'pinkScarfBear'
      : null;

  const cycleIndex = Math.floor((clampedStage - 1) / 2);
  const superCycle = 0;

  // Clima fixo por fase conforme roteiro da campanha (sem loop infinito)
  let season = 'normal';
  if (clampedStage === 3) season = 'inverno';
  else if (clampedStage === 4) season = 'halloween';
  else if (clampedStage === 5) season = 'natal';
  else if (clampedStage === 10) season = 'saoJoao';

  const forceNight = clampedStage === 2 || clampedStage === 4 || clampedStage === 10;
  const forceDay = clampedStage === 1 || clampedStage === 3 || clampedStage === 5 || clampedStage === 6 || clampedStage === 8 || clampedStage === 9;
  const hasUfo = clampedStage === 2 || clampedStage === 10;
  const hasGangsterThieves = clampedStage === 2;

  const baseName = isPumpRoomStage
    ? 'Casa de Máquinas da Piscina!'
    : isFindCatStage
      ? 'Procura Meu Gato!'
      : isFindLuaStage
        ? 'A Procura da Lua!'
        : isFireplaceStage
          ? 'A Lareira do Luiz Felipe!'
          : isSpiderRatStage
            ? 'A Casa do Rato-Aranha!'
            : isBikeStage
              ? 'Trilha de Bike na Floresta!'
              : isRiverStage
                ? 'Aventura no Rio!'
                : isLockerStage
                  ? 'Armário de Encomendas!'
                  : isDeliveryStage
                    ? 'Entrega na Portaria!'
                    : isPhaseOne
                      ? 'Jardim Europa'
                      : 'Jardim Juçara II';
  const houseNumbers = isRiverStage || isBikeStage || isLockerStage || isSpiderRatStage || isFireplaceStage || isPumpRoomStage
    ? []
    : isDeliveryStage || isFindCatStage
      ? [...PHASE_1_HOUSES, ...PHASE_2_HOUSES]
      : isPhaseOne || isFindLuaStage
        ? PHASE_1_HOUSES
        : PHASE_2_HOUSES;

  const speedScale = (1 + (clampedStage - 1) * 0.1) * diff.enemySpeedMult;
  const baseMaxEnemies = Math.min(4 + Math.floor(clampedStage * 1.15), 14);
  const maxEnemies = isFindCatStage || isPumpRoomStage ? 0 : isFindLuaStage ? Math.max(2, Math.round(5 * diff.maxEnemiesMult)) : Math.max(2, Math.round(baseMaxEnemies * diff.maxEnemiesMult));
  const spawnInterval = Math.max(0.55, Math.max(1.15, 3.2 - (clampedStage - 1) * 0.17) * diff.spawnIntervalMult);
  const scoreMultiplier = diff.immortal
    ? 0
    : (1 + (isDeliveryStage || isLockerStage || isRiverStage || isBikeStage || isSpiderRatStage || isFireplaceStage || isFindLuaStage || isFindCatStage || isPumpRoomStage ? 0.25 : 0)) * diff.scoreMult;
  const deliveryTimeLimit = isDeliveryStage ? 118 : 0;
  const houseStep = isDeliveryStage || isFindCatStage ? 410 : HOUSE_SPACING;
  const hasPostGateBar = [1, 2, 4, 10].includes(clampedStage);
  const luaPeekDuration =
    diff.id === 'story' || diff.id === 'easy'
      ? 3.2
      : diff.id === 'hard'
        ? 1.8
        : diff.id === 'superMassa'
          ? 1.3
          : 2.4;
  const worldWidth = isLockerStage || isFireplaceStage || isPumpRoomStage
    ? 960
    : isSpiderRatStage
      ? START_PADDING + PHASE_1_HOUSES.length * HOUSE_SPACING + END_PADDING
      : isRiverStage || isBikeStage
        ? 6600
        : START_PADDING + houseNumbers.length * houseStep + (isDeliveryStage ? 360 : hasPostGateBar ? END_PADDING + 380 : END_PADDING);

  return {
    stageNumber: clampedStage,
    cycleIndex,
    superCycle,
    isPhaseOne,
    isDeliveryStage,
    isLockerStage,
    isRiverStage,
    isBikeStage,
    isSpiderRatStage,
    isFireplaceStage,
    isFindLuaStage,
    isFindCatStage,
    isPumpRoomStage,
    isFinalStage,
    forceNight,
    forceDay,
    hasUfo,
    hasGangsterThieves,
    bossType,
    baseName,
    title: `Fase ${clampedStage}: ${baseName}`,
    season,
    seasonLabel: isFindCatStage || isPumpRoomStage ? 'Tempestade ⛈️' : SEASON_LABELS[season],
    houseNumbers,
    houseStep,
    hasThieves: !isPhaseOne && !isFindLuaStage && !isDeliveryStage && !isLockerStage && !isRiverStage && !isBikeStage && !isSpiderRatStage && !isFireplaceStage && !isFindCatStage && !isPumpRoomStage,
    enemyBaseSpeed: 88 * speedScale,
    maxEnemies,
    spawnInterval,
    scoreMultiplier,
    deliveryTimeLimit,
    lockerTarget: isLockerStage ? 12 : 0,
    lockerTimeLimit: isLockerStage ? 45 : 0,
    riverGoldTarget: isRiverStage ? 30 : 0,
    diamondTarget: isBikeStage ? 30 : 0,
    messTarget: isSpiderRatStage ? 22 : 0,
    fireplaceTimeLimit: isFireplaceStage ? 120 : 0,
    luaPeekDuration,
    worldWidth
  };
}
