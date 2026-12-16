import * as THREE from 'three';
import { WORLD, normalizeModelHeight } from './scene.js';

export const JUKEBOX_TRACKS = [
  { id: 'elvis', icon: '🎸', title: 'Elvis Presley — Jailhouse Rock', file: '/audio/jukebox/elvis.mp3' },
  { id: 'thriller', icon: '🧟', title: 'Michael Jackson — Thriller', file: '/audio/jukebox/thriller.mp3' },
  { id: 'eduardo', icon: '🚲', title: 'Renato Russo — Eduardo e Mônica', file: '/audio/jukebox/eduardo.mp3' }
];

function createLabelSprite(text, bg = 'rgba(15,23,42,0.85)', fg = '#fde047') {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 344, 48, 16);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 180, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(2.3, 0.42, 1);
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
  return new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.2),
    new THREE.MeshBasicMaterial({ map: tex })
  );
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
  tex.repeat.set(16, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class BarMazolaManager {
  constructor(scene, models, sound) {
    this.scene = scene;
    this.models = models;
    this.sound = sound;
    this.inside = false;
    this.savedOutdoorPos = new THREE.Vector3();
    this.jukeboxAudio = null;
    this.tvLight = null;

    // Ambiente interno posicionado bem afastado em X (ex: X = 500) para transição instantânea 3D sem recriar cena!
    this.interiorOriginX = 500;
    this.doorX = WORLD.barX;

    this._buildFacade();
    this._buildInterior();
  }

  _buildFacade() {
    const g = new THREE.Group();
    g.position.set(this.doorX, 0.04, -7.0);
    this.scene.add(g);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.75 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.4, 5.0), wallMat);
    body.position.y = 2.2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Letreiro luminoso BAR DO MAZOLA
    const sign = createBarSignMesh('🍺 BAR DO MAZOLA 🍺');
    sign.position.set(0, 3.7, 2.55);
    g.add(sign);

    // Toldo listrado
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.25, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
    );
    awning.position.set(0, 2.85, 3.2);
    awning.rotation.x = 0.2;
    awning.castShadow = true;
    g.add(awning);

    // Porta aberta convidativa
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 2.5, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1c1917, emissive: 0x78350f, emissiveIntensity: 0.5 })
    );
    door.position.set(0, 1.25, 2.52);
    g.add(door);

    const hint = createLabelSprite('Q / Clique: Entrar no Bar 🍺');
    hint.position.set(0, 2.9, 3.9);
    g.add(hint);

    // Mesinha externa de boteco
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 12), trimMat);
    table.position.set(2.9, 0.85, 3.4);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    leg.position.set(2.9, 0.42, 3.4);
    g.add(table, leg);

    this.facadeGroup = g;
  }

  _buildInterior() {
    const ox = this.interiorOriginX;
    const g = new THREE.Group();
    g.position.set(ox, 0, 0);
    this.scene.add(g);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 11),
      new THREE.MeshStandardMaterial({ map: createCheckeredFloorTexture(), roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(12, 0, 0);
    floor.receiveShadow = true;
    g.add(floor);

    // Parede traseira quente de boteco
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(32, 6.5, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 })
    );
    backWall.position.set(12, 3.25, -4.4);
    backWall.receiveShadow = true;
    g.add(backWall);

    // Iluminação quente aconchegante interna
    const barLight1 = new THREE.PointLight(0xfde68a, 2.4, 24);
    barLight1.position.set(6, 4.6, 0.5);
    const barLight2 = new THREE.PointLight(0xfdba74, 2.4, 24);
    barLight2.position.set(18, 4.6, 0.5);
    g.add(barLight1, barLight2);

    // 1. Porta de Saída (X = 1)
    const exitDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.6, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.4 })
    );
    exitDoor.position.set(1.2, 1.3, -4.1);
    const exitLabel = createLabelSprite('🚪 Saída (Q)');
    exitLabel.position.set(1.2, 3.0, -3.7);
    g.add(exitDoor, exitLabel);

    // 2. Jukebox 3D (X = 4.5)
    const jukeWrap = new THREE.Group();
    if (this.models.jukebox) {
      const clone = this.models.jukebox.clone(true);
      normalizeModelHeight(clone, 2.1);
      jukeWrap.add(clone);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.9), new THREE.MeshStandardMaterial({ color: 0xdb2777, emissive: 0x9d174d, emissiveIntensity: 0.5 }));
      box.position.y = 1.0;
      jukeWrap.add(box);
    }
    jukeWrap.position.set(4.5, 0, -3.2);
    const jukeLabel = createLabelSprite('🎵 Jukebox (Q)');
    jukeLabel.position.set(4.5, 2.65, -3.2);
    g.add(jukeWrap, jukeLabel);

    // 3. Balcão Principal (Coxinha/Coca X = 8.2, Pinga X = 10.6, Fernando X = 12.6)
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.25, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
    );
    counter.position.set(10.6, 0.62, -2.9);
    counter.castShadow = true;
    counter.receiveShadow = true;
    g.add(counter);

    const coxinhaLabel = createLabelSprite('🍗 Coxinha & Coca (+3 ❤️)');
    coxinhaLabel.position.set(8.2, 2.25, -2.9);
    const pingaLabel = createLabelSprite('☠️ Pinga da Caveira');
    pingaLabel.position.set(10.8, 2.65, -2.9);
    g.add(coxinhaLabel, pingaLabel);

    // NPC Fernando atrás do balcão
    const fernando = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.48, 6, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    fBody.position.y = 1.25;
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe0a883 }));
    fHead.position.y = 1.85;
    fernando.add(fBody, fHead);
    fernando.position.set(12.8, 0, -3.7);
    const fernandoLabel = createLabelSprite('🧑 Fernando (Q)');
    fernandoLabel.position.set(12.8, 2.6, -3.6);
    g.add(fernando, fernandoLabel);

    // TV na parede acima do balcão
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.14), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    tvFrame.position.set(10.6, 4.1, -4.12);
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 1.28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    tvScreen.position.set(10.6, 4.1, -4.04);
    g.add(tvFrame, tvScreen);

    // 4. Mesa de Truco 3D (X = 16.0)
    const trucoTable = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.12, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 })
    );
    trucoTable.position.set(16.0, 0.9, -2.2);
    const trucoLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x5c3314 }));
    trucoLeg.position.set(16.0, 0.45, -2.2);
    const trucoLabel = createLabelSprite('🃏 Mesa de Truco (Q)');
    trucoLabel.position.set(16.0, 1.9, -2.2);
    g.add(trucoTable, trucoLeg, trucoLabel);

    // 5. Prateleira 3 — Loja de Armas 3D (X = 19.6)
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.8, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
    );
    shelf.position.set(19.6, 1.4, -3.8);
    const shopLabel = createLabelSprite('🔫 Loja de Armas 3D (Q)');
    shopLabel.position.set(19.6, 3.25, -3.6);
    g.add(shelf, shopLabel);

    // 6. Fliperamas 3D (X = 23.0 e 24.8)
    for (const [idx, fx] of [[0, 22.8], [1, 24.6]]) {
      const arcWrap = new THREE.Group();
      if (this.models.fliperama) {
        const clone = this.models.fliperama.clone(true);
        normalizeModelHeight(clone, 2.15);
        arcWrap.add(clone);
      } else {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.9), new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x1d4ed8 : 0x7e22ce }));
        cab.position.y = 1.05;
        arcWrap.add(cab);
      }
      arcWrap.position.set(fx, 0, -3.3);
      g.add(arcWrap);
    }
    const arcLabel = createLabelSprite('🕹️ Fliperamas (Q)');
    arcLabel.position.set(23.7, 2.7, -3.3);
    g.add(arcLabel);

    this.interiorGroup = g;
  }

  enter(player) {
    this.inside = true;
    this.savedOutdoorPos.copy(player.root.position);
    player.root.position.set(this.interiorOriginX + 2.2, 0, 0.6);
    player.setBounds({
      minX: this.interiorOriginX + 0.5,
      maxX: this.interiorOriginX + 25.2,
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

  playJukeboxTrack(track) {
    this.stopJukebox();
    this.sound.stopMusic();
    const audio = new Audio(track.file);
    audio.loop = true;
    audio.volume = 0.42;
    audio.muted = this.sound.muted;
    audio.play().catch(() => {});
    this.jukeboxAudio = audio;
  }

  stopJukebox() {
    if (this.jukeboxAudio) {
      this.jukeboxAudio.pause();
      this.jukeboxAudio = null;
    }
  }

  interactInside(player, callbacks) {
    const lx = player.root.position.x - this.interiorOriginX;
    if (lx < 2.6) {
      callbacks.onExit();
    } else if (lx < 6.4) {
      callbacks.onOpenJukebox();
    } else if (lx < 9.5) {
      this.sound.playVoice('pirulito-coca');
      callbacks.onCoxinha();
    } else if (lx < 11.8) {
      this.sound.playVoice('pirulito-cachaca');
      callbacks.onPinga();
    } else if (lx < 14.3) {
      this.sound.playVoice('fernando');
      callbacks.onFernando();
    } else if (lx < 17.8) {
      callbacks.onTruco();
    } else if (lx < 21.3) {
      callbacks.onOpenBarShop();
    } else {
      callbacks.onArcade();
    }
  }
}
