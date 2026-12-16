import * as THREE from 'three';
import { WORLD, normalizeModelHeight } from './scene.js';

export const JUKEBOX_TRACKS = [
  { id: 'elvis', icon: '🎸', title: 'Elvis Presley — Jailhouse Rock', file: '/audio/jukebox/elvis.mp3', startSeconds: 45 },
  { id: 'thriller', icon: '🧟', title: 'Michael Jackson — Thriller', file: '/audio/jukebox/thriller.mp3', startSeconds: 170 },
  { id: 'eduardo', icon: '🚲', title: 'Renato Russo — Eduardo e Mônica', file: '/audio/jukebox/eduardo.mp3', startSeconds: 30 }
];

// Prateleira 2 oficial do 2D (Roupas, Acessórios & Consumíveis)
export const SHELF2_ITEMS = [
  { id: 'heinekenBeer', icon: '🍺', name: 'Cerveja Heineken', desc: '+5 Vidas imediatas', price: 10, type: 'consumable' },
  { id: 'weedJoint', icon: '🍫', name: 'Cigarro de Chocolate', desc: '20s Doidão!', price: 15, type: 'consumable' },
  { id: 'yellowCap', icon: '🧢', name: 'Boné Amarelo', desc: 'Boné estiloso 3D', price: 10, type: 'clothing' },
  { id: 'sunglasses', icon: '🕶️', name: 'Óculos Escuro', desc: 'Estilo patrão', price: 10, type: 'clothing' },
  { id: 'hawaiianShirt', icon: '🌺', name: 'Camisa Havaiana', desc: 'Estampa tropical', price: 10, type: 'clothing' },
  { id: 'motoHelmet', icon: '⛑️', name: 'Capacete de Moto', desc: 'Proteção radical 3D', price: 15, type: 'clothing' },
  { id: 'rollerSkates', icon: '🛼', name: 'Patins 4 Rodas', desc: 'Anda 35% mais rápido!', price: 20, type: 'clothing' },
  { id: 'electricScooter', icon: '🛵', name: 'Motinho Elétrica', desc: 'Super velocidade (+65%)!', price: 150, type: 'clothing' }
];

function createLabelSprite(text, bg = 'rgba(15,23,42,0.85)', fg = '#fde047') {
  const canvas = document.createElement('canvas');
  canvas.width = 380;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 364, 48, 16);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = 'bold 23px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 190, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(2.4, 0.42, 1);
  return sp;
}

function createBarSignMesh(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(0, 0, 512, 112);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 100);
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 46px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 58);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.25), new THREE.MeshBasicMaterial({ map: tex }));
}

function createCheckeredFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3f2e21';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#5c402c';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillRect(64, 64, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOutdoorDoorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  // Céu azul ensolarado lá fora
  const sky = ctx.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 240);
  // Sol + nuvem
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(200, 62, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(76, 86, 24, 0, Math.PI * 2);
  ctx.arc(102, 82, 28, 0, Math.PI * 2);
  ctx.arc(128, 88, 20, 0, Math.PI * 2);
  ctx.fill();
  // Gramado + calçada + rua de paver lá fora
  ctx.fillStyle = '#4ca640';
  ctx.fillRect(0, 232, 256, 52);
  ctx.fillStyle = '#e6dfd2';
  ctx.fillRect(0, 284, 256, 26);
  ctx.fillStyle = '#c8beae';
  ctx.fillRect(0, 310, 256, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCardTexture(label, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 64, 96);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 60, 92);
  ctx.fillStyle = color;
  ctx.font = 'bold 28px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 32, 48);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkullLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('☠️', 64, 54);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 20px Segoe UI, sans-serif';
  ctx.fillText('PINGA', 64, 102);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOpenShelf(woodMat) {
  const g = new THREE.Group();
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 0.72), woodMat);
  sideL.position.set(-1.35, 1.4, 0);
  const sideR = sideL.clone();
  sideR.position.x = 1.35;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 0.08), new THREE.MeshStandardMaterial({ color: 0x3b1d0c, roughness: 0.9 }));
  back.position.set(0, 1.4, -0.34);
  g.add(sideL, sideR, back);

  for (const py of [0.1, 0.95, 1.8, 2.72]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.72), woodMat);
    board.position.set(0, py, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    g.add(board);
  }
  return g;
}

function createArcadeScreenCanvas(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex, kind };
}

export class BarMazolaManager {
  constructor(scene, models, sound) {
    this.scene = scene;
    this.models = models;
    this.sound = sound;
    this.inside = false;
    this.savedOutdoorPos = new THREE.Vector3();
    this.jukeboxAudio = null;
    this.currentTrackId = null;

    this.interiorOriginX = 500;
    this.doorX = WORLD.barX;
    this.tvScreenMesh = null;
    this.arcadeScreens = [];

    this._buildFacade();
    this._buildInterior();
  }

  // Item 1: Fachada com porta aberta e vitrine transparente mostrando o interior iluminado do Bar!
  _buildFacade() {
    const g = new THREE.Group();
    g.position.set(this.doorX, 0.04, -7.0);
    this.scene.add(g);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.75 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });

    // Parede traseira interna da fachada (recuada para criar profundidade real vista pela porta/vitrine!)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.4, 0.4), darkWood);
    backWall.position.set(0, 2.2, -2.3);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.35, 5.2), wallMat);
    roof.position.set(0, 4.35, 0);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.4, 5.0), wallMat);
    sideL.position.set(-4.1, 2.2, 0);
    const sideR = sideL.clone();
    sideR.position.x = 4.1;
    // Parede frontal com vão aberto para porta e vitrine!
    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.75, 0.35), wallMat);
    frontTop.position.set(0, 3.55, 2.35);
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.7, 0.35), wallMat);
    frontLeft.position.set(-3.75, 1.35, 2.35);
    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.7, 0.35), wallMat);
    frontRight.position.set(3.75, 1.35, 2.35);
    const frontMidPillar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.7, 0.35), wallMat);
    frontMidPillar.position.set(1.1, 1.35, 2.35);
    g.add(backWall, roof, sideL, sideR, frontTop, frontLeft, frontRight, frontMidPillar);

    // Interior visível de fora através da porta aberta e vitrine!
    const innerFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 4.6),
      new THREE.MeshStandardMaterial({ map: createCheckeredFloorTexture(), roughness: 0.85 })
    );
    innerFloor.rotation.x = -Math.PI / 2;
    innerFloor.position.set(0, 0.04, 0);
    const miniCounter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 0.9), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    miniCounter.position.set(-0.6, 0.55, -0.9);
    const miniJuke = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.8, 0.7),
      new THREE.MeshStandardMaterial({ color: 0xdb2777, emissive: 0xec4899, emissiveIntensity: 0.7 })
    );
    miniJuke.position.set(2.3, 0.9, -1.1);
    // Garrafas coloridas brilhando lá dentro
    [0x22c55e, 0xfacc15, 0xef4444, 0x38bdf8].forEach((col, i) => {
      const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.36, 8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 }));
      bt.position.set(-1.8 + i * 0.45, 1.28, -0.9);
      g.add(bt);
    });
    const innerGlow = new THREE.PointLight(0xfde68a, 2.6, 9);
    innerGlow.position.set(0, 2.6, 0.4);
    g.add(innerFloor, miniCounter, miniJuke, innerGlow);

    // Vitrine de vidro transparente à direita da porta
    const glassWin = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.4 })
    );
    glassWin.position.set(2.2, 1.45, 2.35);
    g.add(glassWin);

    // Letreiro luminoso BAR DO MAZOLA
    const sign = createBarSignMesh('🍺 BAR DO MAZOLA 🍺');
    sign.position.set(0, 3.7, 2.58);
    g.add(sign);

    // Toldo
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.22, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
    );
    awning.position.set(0, 2.85, 3.15);
    awning.rotation.x = 0.2;
    awning.castShadow = true;
    g.add(awning);

    const hint = createLabelSprite('Q / Clique: Entrar no Bar 🍺');
    hint.position.set(0, 4.65, 2.8);
    g.add(hint);

    // Mesinha externa de boteco
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 12), trimMat);
    table.position.set(3.2, 0.85, 3.4);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    leg.position.set(3.2, 0.42, 3.4);
    g.add(table, leg);

    this.facadeGroup = g;
  }

  _buildInterior() {
    const ox = this.interiorOriginX;
    const g = new THREE.Group();
    g.position.set(ox, 0, 0);
    this.scene.add(g);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 11),
      new THREE.MeshStandardMaterial({ map: createCheckeredFloorTexture(), roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(15, 0, 0);
    floor.receiveShadow = true;
    g.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(38, 6.8, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 })
    );
    backWall.position.set(15, 3.4, -4.4);
    backWall.receiveShadow = true;
    g.add(backWall);

    // Iluminação quente aconchegante interna
    for (const lx of [5, 13, 21, 28]) {
      const l = new THREE.PointLight(0xfde68a, 2.1, 18);
      l.position.set(lx, 4.7, 0.8);
      g.add(l);
    }

    // Item 9: Porta de Saída mostrando a vista ensolarada lá de fora!
    const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.25), doorFrameMat);
    frameTop.position.set(1.2, 2.72, -4.12);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 0.25), doorFrameMat);
    frameL.position.set(0.32, 1.35, -4.12);
    const frameR = frameL.clone();
    frameR.position.x = 2.08;
    const outdoorView = new THREE.Mesh(
      new THREE.PlaneGeometry(1.62, 2.62),
      new THREE.MeshBasicMaterial({ map: createOutdoorDoorTexture() })
    );
    outdoorView.position.set(1.2, 1.32, -4.16);
    const exitLabel = createLabelSprite('🚪 Saída p/ Rua (Q)');
    exitLabel.position.set(1.2, 3.2, -3.7);
    g.add(frameTop, frameL, frameR, outdoorView, exitLabel);

    // 2. Jukebox 3D (X = 4.6)
    const jukeWrap = new THREE.Group();
    if (this.models.jukebox) {
      const clone = this.models.jukebox.clone(true);
      normalizeModelHeight(clone, 2.15);
      jukeWrap.add(clone);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.9), new THREE.MeshStandardMaterial({ color: 0xdb2777, emissive: 0x9d174d, emissiveIntensity: 0.5 }));
      box.position.y = 1.0;
      jukeWrap.add(box);
    }
    jukeWrap.position.set(4.6, 0, -3.2);
    const jukeLabel = createLabelSprite('🎵 Jukebox (Q)');
    jukeLabel.position.set(4.6, 2.75, -3.2);
    g.add(jukeWrap, jukeLabel);

    // 3. Balcão Principal com Coxinhas 3D, Coca-Cola 3D, Pinga da Caveira 3D e Fernando detalhado!
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 1.22, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
    );
    counter.position.set(10.6, 0.61, -2.9);
    counter.castShadow = true;
    counter.receiveShadow = true;
    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.08, 1.44),
      new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.45 })
    );
    counterTop.position.set(10.6, 1.24, -2.9);
    g.add(counter, counterTop);

    // Item 3A: Estufa de vidro com Coxinhas Douradas 3D + Garrafa/Lata de Coca-Cola 3D (X = 8.2)
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.72), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 }));
    tray.position.set(8.0, 1.31, -2.85);
    const glassCase = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.55, 0.74),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.26, roughness: 0.1 })
    );
    glassCase.position.set(8.0, 1.6, -2.85);
    g.add(tray, glassCase);

    const coxinhaMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
    for (let c = 0; c < 6; c++) {
      const cx = 7.68 + (c % 3) * 0.32;
      const cz = -3.02 + Math.floor(c / 3) * 0.34;
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), coxinhaMat);
      base.position.set(cx, 1.42, cz);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 10), coxinhaMat);
      tip.position.set(cx, 1.56, cz);
      g.add(base, tip);
    }

    // Lata/Garrafa de Coca-Cola 3D ao lado da estufa
    const coca = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.36, 12),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.3 })
    );
    coca.position.set(8.85, 1.46, -2.85);
    const cocaCap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    cocaCap.position.set(8.85, 1.68, -2.85);
    g.add(coca, cocaCap);

    // Item 3B: Garrafa de Pinga da Caveira 3D + copinho de dose (X = 10.8)
    const bottleGlass = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.18, metalness: 0.25, transparent: true, opacity: 0.92 });
    const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.44, 12), bottleGlass);
    bottleBody.position.set(10.8, 1.5, -2.85);
    const bottleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.22, 10), bottleGlass);
    bottleNeck.position.set(10.8, 1.82, -2.85);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.07, 8), new THREE.MeshStandardMaterial({ color: 0xd9a05b }));
    cork.position.set(10.8, 1.95, -2.85);
    const skullLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshBasicMaterial({ map: createSkullLabelTexture() })
    );
    skullLabel.position.set(10.8, 1.5, -2.7);
    const shotGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.05, 0.15, 10),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65, roughness: 0.1 })
    );
    shotGlass.position.set(11.15, 1.36, -2.8);
    g.add(bottleBody, bottleNeck, cork, skullLabel, shotGlass);

    const coxinhaLabel = createLabelSprite('🍗 Coxinha & Coca (+3 ❤️)');
    coxinhaLabel.position.set(8.2, 2.35, -2.85);
    const pingaLabel = createLabelSprite('☠️ Pinga da Caveira');
    pingaLabel.position.set(10.8, 2.55, -2.85);
    g.add(coxinhaLabel, pingaLabel);

    // NPC Fernando detalhado atrás do balcão (cabelo, olhos, sorriso, avental!)
    const fernando = new THREE.Group();
    const fShirt = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.48, 6, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    fShirt.position.y = 1.25;
    const fApron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.12), new THREE.MeshStandardMaterial({ color: 0x7f1d1d }));
    fApron.position.set(0, 1.12, 0.24);
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe0a883 }));
    fHead.position.y = 1.85;
    const fHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.265, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0x292524 })
    );
    fHair.position.y = 1.88;
    const fEyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const fEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), fEyeMat);
    fEyeL.position.set(-0.08, 1.87, 0.22);
    const fEyeR = fEyeL.clone();
    fEyeR.position.x = 0.08;
    fernando.add(fShirt, fApron, fHead, fHair, fEyeL, fEyeR);
    fernando.position.set(13.0, 0, -3.7);
    const fernandoLabel = createLabelSprite('🧑 Fernando (Q)');
    fernandoLabel.position.set(13.0, 2.65, -3.6);
    g.add(fernando, fernandoLabel);

    // Item 4: TV 3D na parede (o vídeo real do YouTube será projetado exatamente sobre tvScreenMesh!)
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.85, 0.16), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
    tvFrame.position.set(10.6, 4.15, -4.12);
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.92, 1.62),
      new THREE.MeshBasicMaterial({ color: 0x090d16 })
    );
    tvScreen.position.set(10.6, 4.15, -4.03);
    g.add(tvFrame, tvScreen);
    this.tvScreenMesh = tvScreen;

    // Item 5: Mesa de Truco 3D com monte de baralho, cartas abertas, fichas e 4 cadeiras!
    const trucoTable = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.12, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 })
    );
    trucoTable.position.set(16.2, 0.9, -2.1);
    trucoTable.castShadow = true;
    const trucoRim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.14, 2.24), new THREE.MeshStandardMaterial({ color: 0x5c3314 }));
    trucoRim.position.set(16.2, 0.87, -2.1);
    const trucoLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.88, 8), new THREE.MeshStandardMaterial({ color: 0x5c3314 }));
    trucoLeg.position.set(16.2, 0.44, -2.1);
    g.add(trucoRim, trucoTable, trucoLeg);

    // Monte de baralho + cartas abertas (4♣ Zap, 7♥ Copas, A♠ Espadilha) + fichas
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.34), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
    deck.position.set(16.2, 1.02, -2.1);
    g.add(deck);
    const cards = [
      ['4♣', '#111827', 15.72, -1.85, 0.2],
      ['7♥', '#dc2626', 16.65, -2.0, -0.35],
      ['A♠', '#111827', 16.1, -1.55, 0.12],
      ['7♦', '#dc2626', 15.85, -2.45, -0.2]
    ];
    for (const [lbl, col, cx, cz, rot] of cards) {
      const cardMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.26, 0.38),
        new THREE.MeshBasicMaterial({ map: createCardTexture(lbl, col) })
      );
      cardMesh.rotation.x = -Math.PI / 2;
      cardMesh.rotation.z = rot;
      cardMesh.position.set(cx, 0.975, cz);
      g.add(cardMesh);
    }
    // Cadeiras de madeira em volta da mesa
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
    for (const [cx, cz] of [[14.9, -2.1], [17.5, -2.1], [16.2, -3.35]]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), chairMat);
      seat.position.set(cx, 0.52, cz);
      const legC = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), chairMat);
      legC.position.set(cx, 0.25, cz);
      g.add(seat, legC);
    }
    const trucoLabel = createLabelSprite('🃏 Mesa de Truco (Q)');
    trucoLabel.position.set(16.2, 2.05, -2.1);
    g.add(trucoLabel);

    // Item 7: Prateleira 2 — Loja de Roupas, Acessórios & Consumíveis 3D (X = 19.8)
    const woodShelfMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    const shelf2 = createOpenShelf(woodShelfMat);
    shelf2.position.set(19.8, 0, -3.75);
    g.add(shelf2);
    // Itens 3D expostos na Prateleira 2 (Heineken, Boné Amarelo, Capacete Vermelho, Óculos, Patins)
    const heineken = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x16a34a, metalness: 0.3 }));
    heineken.position.set(19.05, 2.02, -3.65);
    const capMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    capMesh.position.set(19.8, 1.9, -3.65);
    const helmMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4 }));
    helmMesh.position.set(20.55, 2.05, -3.65);
    const skateMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.18), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    skateMesh.position.set(19.35, 1.15, -3.65);
    const scooterMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.22), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    scooterMesh.position.set(20.3, 1.18, -3.65);
    g.add(heineken, capMesh, helmMesh, skateMesh, scooterMesh);

    const shelf2Label = createLabelSprite('👕 Roupas & Acessórios (Q)');
    shelf2Label.position.set(19.8, 3.25, -3.6);
    g.add(shelf2Label);

    // Item 6: Prateleira 3 — Estante Vazada com Armas 3D Reais expostas! (X = 23.4)
    const shelf3 = createOpenShelf(woodShelfMat);
    shelf3.position.set(23.4, 0, -3.75);
    g.add(shelf3);

    // Expõe as armas 3D reais nas prateleiras
    if (this.models.revolver38) {
      const rWrap = new THREE.Group();
      const rc = this.models.revolver38.clone(true);
      normalizeModelHeight(rc, 0.42);
      rWrap.add(rc);
      rWrap.position.set(22.65, 1.88, -3.62);
      g.add(rWrap);
    }
    if (this.models.marretaThor) {
      const mWrap = new THREE.Group();
      const mc = this.models.marretaThor.clone(true);
      normalizeModelHeight(mc, 0.62);
      mWrap.add(mc);
      mWrap.position.set(23.4, 1.88, -3.62);
      g.add(mWrap);
    }
    // Escudo do Capitão 3D na prateleira
    const shieldDisp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.06, 18),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5 })
    );
    shieldDisp.rotation.x = Math.PI / 2;
    shieldDisp.position.set(24.15, 2.15, -3.62);
    // Taco de Baseball 3D na prateleira do meio
    const batDisp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.028, 0.95, 10),
      new THREE.MeshStandardMaterial({ color: 0xc28b52 })
    );
    batDisp.rotation.z = Math.PI / 2.2;
    batDisp.position.set(23.0, 1.12, -3.62);
    // Salgadinho do Nato 3D
    const snackDisp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.12), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    snackDisp.position.set(24.1, 1.18, -3.62);
    g.add(shieldDisp, batDisp, snackDisp);

    const shopLabel = createLabelSprite('🔫 Loja de Armas 3D (Q)');
    shopLabel.position.set(23.4, 3.25, -3.6);
    g.add(shopLabel);

    // Item 8: Fliperamas 3D com telas animadas em tempo real (Space Invaders X = 27.0, Tetris X = 29.0)
    const arcadeConfigs = [
      { x: 27.0, kind: 'invaders', label: '👾 Space Invaders (Q)' },
      { x: 29.0, kind: 'tetris', label: '🧱 Tetris (Q)' }
    ];
    for (const cfg of arcadeConfigs) {
      const arcWrap = new THREE.Group();
      if (this.models.fliperama) {
        const clone = this.models.fliperama.clone(true);
        normalizeModelHeight(clone, 2.2);
        arcWrap.add(clone);
      } else {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.9), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
        cab.position.y = 1.05;
        arcWrap.add(cab);
      }
      arcWrap.position.set(cfg.x, 0, -3.3);
      g.add(arcWrap);

      // Tela luminosa animada encaixada exatamente dentro do visor CRT do gabinete 3D
      const scr = createArcadeScreenCanvas(cfg.kind);
      const scrPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.54, 0.40),
        new THREE.MeshBasicMaterial({ map: scr.tex })
      );
      scrPlane.position.set(cfg.x - 0.04, 1.48, -3.02);
      scrPlane.rotation.x = -0.10;
      g.add(scrPlane);
      this.arcadeScreens.push(scr);

      const lbl = createLabelSprite(cfg.label);
      lbl.position.set(cfg.x, 2.75, -3.3);
      g.add(lbl);
    }

    this.interiorGroup = g;
  }

  enter(player) {
    this.inside = true;
    this.savedOutdoorPos.copy(player.root.position);
    player.root.position.set(this.interiorOriginX + 2.2, 0, 0.6);
    player.setBounds({
      minX: this.interiorOriginX + 0.5,
      maxX: this.interiorOriginX + 30.2,
      minZ: -1.8,
      maxZ: 2.6
    });
  }

  exit(player, gateOpened) {
    this.inside = false;
    this.stopJukebox();
    player.root.position.set(this.doorX, 0, 0.5);
    player.setBounds({
      minX: WORLD.minX,
      maxX: gateOpened ? WORLD.maxX : WORLD.gateX - 1.2,
      minZ: WORLD.minZ,
      maxZ: WORLD.maxZ
    });
  }

  playJukeboxTrack(track, onError) {
    this.sound.unlock();
    this.sound.stopMusic();
    if (!this.jukeboxAudio) {
      this.jukeboxAudio = new Audio();
      this.jukeboxAudio.loop = true;
      this.jukeboxAudio.preload = 'auto';
    }
    const audio = this.jukeboxAudio;
    const startAt = Number(track.startSeconds) || 0;
    audio.pause();
    audio.src = track.file;
    audio.volume = 0.65;
    audio.muted = this.sound.muted;
    this.currentTrackId = track.id;

    const seekToStart = () => {
      try {
        if (startAt > 0 && Number.isFinite(audio.duration) && audio.duration > startAt + 2) {
          audio.currentTime = startAt;
        }
      } catch {
        // Ignora seek se ainda não pronto
      }
    };
    audio.addEventListener('loadedmetadata', seekToStart, { once: true });
    audio.load();
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (onError) onError(err);
      });
    }
  }

  setMuted(muted) {
    if (this.jukeboxAudio) {
      this.jukeboxAudio.muted = Boolean(muted);
    }
  }

  stopJukebox() {
    if (this.jukeboxAudio) {
      this.jukeboxAudio.pause();
      try {
        this.jukeboxAudio.currentTime = 0;
      } catch {
        // Ignora
      }
    }
    this.currentTrackId = null;
  }

  // Som ambiente 8-bit dos fliperamas com atenuação por distância e pan estéreo espacial!
  updateSpatialArcadeAudio(dt, playerX) {
    if (!this.inside || this.sound.muted) return;
    this._spatialTimer = (this._spatialTimer || 0) - dt;
    if (this._spatialTimer > 0) return;
    this._spatialTimer = 0.36 + Math.random() * 0.28;

    const arcadeCenterX = this.interiorOriginX + 28.0;
    const dx = arcadeCenterX - playerX;
    const dist = Math.abs(dx);
    if (dist > 22) return;

    this.sound.unlock();
    const ctx = this.sound.ctx;
    if (!ctx || ctx.state !== 'running') return;

    const norm = Math.max(0, 1 - dist / 22);
    const vol = (0.012 + norm * norm * 0.085) * (this.currentTrackId ? 0.55 : 1.0);
    const pan = THREE.MathUtils.clamp(dx / 10, -0.9, 0.9);

    const notes = [262, 330, 392, 523, 659, 784, 440, 587];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = Math.random() < 0.6 ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (Math.random() < 0.35) {
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.11);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, now);
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // Projeta a tela 3D da TV para o <iframe> do YouTube se encaixar exatamente dentro da moldura!
  projectTvToScreen(camera, viewportW, viewportH) {
    if (!this.inside || !this.tvScreenMesh) return null;
    this.tvScreenMesh.updateWorldMatrix(true, false);
    const halfW = 1.46;
    const halfH = 0.81;
    const corners = [
      new THREE.Vector3(-halfW, halfH, 0),
      new THREE.Vector3(halfW, halfH, 0),
      new THREE.Vector3(-halfW, -halfH, 0),
      new THREE.Vector3(halfW, -halfH, 0)
    ];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const c of corners) {
      c.applyMatrix4(this.tvScreenMesh.matrixWorld).project(camera);
      if (c.z > 1) return null;
      const sx = (c.x * 0.5 + 0.5) * viewportW;
      const sy = (-c.y * 0.5 + 0.5) * viewportH;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }
    const w = maxX - minX;
    const h = maxY - minY;
    if (w < 40 || h < 25 || maxX < 0 || minX > viewportW) return null;
    return { left: minX, top: minY, width: w, height: h };
  }

  // Anima em tempo real as telas dos 2 fliperamas 3D (Space Invaders e Tetris!)
  updateArcadeScreens(elapsed) {
    if (!this.inside) return;
    for (const scr of this.arcadeScreens) {
      const { ctx, tex, kind } = scr;
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, 160, 128);

      if (kind === 'invaders') {
        const shift = Math.sin(elapsed * 2.5) * 16;
        for (let r = 0; r < 3; r++) {
          ctx.fillStyle = r === 0 ? '#f43f5e' : r === 1 ? '#facc15' : '#4ade80';
          for (let c = 0; c < 5; c++) {
            ctx.fillRect(26 + c * 24 + shift, 16 + r * 18, 14, 10);
          }
        }
        const shipX = 72 + Math.cos(elapsed * 3.1) * 42;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(shipX, 108, 18, 8);
        const bulletY = 104 - ((elapsed * 95) % 92);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(shipX + 8, bulletY, 3, 10);
      } else {
        const cols = ['#38bdf8', '#facc15', '#a855f7', '#22c55e', '#f97316'];
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = cols[c % cols.length];
          ctx.fillRect(16 + c * 16, 112 - ((c * 11) % 26), 14, 14);
        }
        const fallY = ((elapsed * 42) % 88);
        const pieceX = 48 + Math.floor(elapsed % 4) * 16;
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(pieceX, fallY, 14, 14);
        ctx.fillRect(pieceX + 14, fallY, 14, 14);
        ctx.fillRect(pieceX, fallY + 14, 14, 14);
      }
      tex.needsUpdate = true;
    }
  }

  interactInside(player, callbacks) {
    const lx = player.root.position.x - this.interiorOriginX;
    if (lx < 2.8) {
      callbacks.onExit();
    } else if (lx < 6.4) {
      callbacks.onOpenJukebox();
    } else if (lx < 9.5) {
      this.sound.playVoice('pirulito-coca');
      callbacks.onCoxinha();
    } else if (lx < 11.8) {
      this.sound.playVoice('pirulito-cachaca');
      callbacks.onPinga();
    } else if (lx < 14.5) {
      this.sound.playVoice('fernando');
      callbacks.onFernando();
    } else if (lx < 18.0) {
      callbacks.onTruco();
    } else if (lx < 21.6) {
      callbacks.onOpenShelf2();
    } else if (lx < 25.2) {
      callbacks.onOpenBarShop();
    } else if (lx < 28.0) {
      callbacks.onOpenArcade('invaders');
    } else {
      callbacks.onOpenArcade('tetris');
    }
  }
}
