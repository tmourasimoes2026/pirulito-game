import * as THREE from 'three';

// Mesmos dados oficiais de src/client/game/config.js para as casas da Fase 1
export const STAGE1_NPC_DEFS = [
  {
    house: 1,
    offsetX: -1.8,
    name: 'Dorivaa',
    voiceKey: 'dorivaa',
    quote: 'Bora jogar uma sinuca!!!',
    skin: '#9d6847',
    hair: '#2b2019',
    hairStyle: 'shortSaltPepper',
    glasses: 'dark',
    beard: true,
    beardColor: '#5c5550',
    shirt: '#c7aa82',
    pants: '#4a647d',
    build: 'regular',
    secretClicksNeeded: 5,
    secretId: 'dorivaa_poolcue'
  },
  {
    house: 4,
    offsetX: -1.8,
    name: 'Milena',
    voiceKey: 'milena',
    quote: 'Oi gatinho!!',
    skin: '#d99e77',
    hair: '#18181b',
    hairStyle: 'tiedBackSaltPepper',
    glasses: 'catEye',
    beard: false,
    shirt: '#f1f5f9',
    shirtBadge: 'BEM',
    pants: '#3b5878',
    build: 'regular',
    secretClicksNeeded: 5,
    secretId: 'milena_dogs'
  },
  {
    house: 6,
    offsetX: -1.8,
    name: 'Gringo',
    voiceKey: 'gringo',
    quote: 'Hello boy!!!',
    skin: '#eab999',
    hair: '#6b5b4d',
    hairStyle: 'shortFringe',
    glasses: null,
    beard: true,
    beardColor: '#9ca3af',
    shirt: '#161b26',
    shirtBadge: 'TOMMY',
    jacket: '#dfd6bc',
    pants: '#181a20',
    build: 'regular'
  },
  {
    house: 10,
    offsetX: -2.1,
    name: 'Mario',
    voiceKey: 'mario',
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
    secretClicksNeeded: 3,
    secretId: 'mario_grenades'
  },
  {
    house: 10,
    offsetX: -0.7,
    name: 'Miriam',
    voiceKey: 'miriam',
    quote: 'Hahahaha!! 😂',
    skin: '#e9b793',
    hair: '#24161a',
    hairHighlight: '#b91c48',
    hairStyle: 'longWineRed',
    glasses: null,
    beard: false,
    earrings: true,
    shirt: '#1c1d22',
    pants: '#3b5878',
    build: 'regular'
  },
  {
    house: 30,
    offsetX: -1.8,
    name: 'Hiago',
    voiceKey: 'hiago',
    quote: 'Cadê a barriguinha da Lua?',
    skin: '#f1c29f',
    hair: '#9d7635',
    hairStyle: 'spiky',
    glasses: null,
    beard: false,
    shirt: '#6ec447',
    pants: '#3c678a',
    build: 'regular',
    secretClicksNeeded: 5,
    secretId: 'hiago_tank'
  }
];

function createSpeechSprite(name, text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');

  // Balão arredondado
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(12, 10, 488, 106, 22);
  ctx.fill();
  ctx.stroke();

  // Pontinha inferior do balão
  ctx.beginPath();
  ctx.moveTo(236, 114);
  ctx.lineTo(256, 142);
  ctx.lineTo(276, 114);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 256, 44);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  const trimmed = text.length > 34 ? `${text.slice(0, 33)}…` : text;
  ctx.fillText(trimmed, 256, 86);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.2, 0.92, 1);
  return sprite;
}

function createNameTag(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 6, 224, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 128, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(1.5, 0.34, 1);
  return sprite;
}

function createBadgePlane(label, color = '#0f172a') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, 0, 128, 48);
  ctx.fillStyle = color;
  ctx.font = 'bold 28px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 24);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.14),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
}

function buildNpcMesh(def) {
  const root = new THREE.Group();
  const isStocky = def.build === 'stocky';
  const torsoRadius = isStocky ? 0.36 : 0.28;

  const skinMat = new THREE.MeshStandardMaterial({ color: def.skin, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: def.shirt, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: def.pants, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  // Pernas
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.72, 10), pantsMat);
  legL.position.set(-0.14, 0.42, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.14;
  root.add(legL, legR);

  // Sapatos
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), shoeMat);
  shoeL.position.set(-0.14, 0.05, 0.05);
  const shoeR = shoeL.clone();
  shoeR.position.x = 0.14;
  root.add(shoeL, shoeR);

  // Tronco (camisa)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(torsoRadius, 0.46, 6, 12), shirtMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  root.add(torso);

  // Jaqueta aberta (Gringo)
  if (def.jacket) {
    const jacketMat = new THREE.MeshStandardMaterial({ color: def.jacket, roughness: 0.75 });
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.74, 0.44), jacketMat);
    sideL.position.set(-torsoRadius * 0.72, 1.12, 0);
    const sideR = sideL.clone();
    sideR.position.x = torsoRadius * 0.72;
    root.add(sideL, sideR);
  }

  // Badge na camisa (BEM / TOMMY)
  if (def.shirtBadge) {
    const badge = createBadgePlane(def.shirtBadge, def.shirt === '#f1f5f9' ? '#1e3a8a' : '#f8fafc');
    badge.position.set(0, 1.24, torsoRadius + 0.02);
    root.add(badge);
  }

  // Braços (esquerdo e direito para animar aceno / mão na cara)
  const armMat = def.jacket ? new THREE.MeshStandardMaterial({ color: def.jacket, roughness: 0.75 }) : shirtMat;
  const armL = new THREE.Group();
  armL.position.set(-(torsoRadius + 0.08), 1.38, 0);
  const armLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 4, 8), armMat);
  armLMesh.position.y = -0.24;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
  handL.position.y = -0.48;
  armL.add(armLMesh, handL);

  const armR = new THREE.Group();
  armR.position.set(torsoRadius + 0.08, 1.38, 0);
  const armRMesh = armLMesh.clone();
  const handR = handL.clone();
  armR.add(armRMesh, handR);
  root.add(armL, armR);

  // Cabeça
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.78, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Olhos
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeL.position.set(-0.09, 0.03, 0.24);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  headGroup.add(eyeL, eyeR);

  // Cabelo conforme estilo oficial
  const hairMat = new THREE.MeshStandardMaterial({ color: def.hair || '#222222', roughness: 0.85 });
  if (def.hairStyle === 'longWineRed') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    cap.position.y = 0.04;
    headGroup.add(cap);
    const backHair = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.65, 0.22),
      new THREE.MeshStandardMaterial({ color: def.hairHighlight || def.hair, roughness: 0.75 })
    );
    backHair.position.set(0, -0.22, -0.15);
    headGroup.add(backHair);
  } else if (def.hairStyle === 'spiky') {
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6), hairMat);
      spike.position.set(i * 0.08, 0.28, (i % 2) * 0.04);
      spike.rotation.z = -i * 0.14;
      headGroup.add(spike);
    }
  } else if (def.hairStyle === 'tiedBackSaltPepper') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    cap.position.y = 0.03;
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), hairMat);
    bun.position.set(0, 0.02, -0.28);
    headGroup.add(cap, bun);
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    cap.position.y = 0.04;
    headGroup.add(cap);
  }

  // Óculos (Dorivaa dark, Milena catEye)
  if (def.glasses) {
    const glassColor = def.glasses === 'dark' ? 0x0f172a : 0x7c2d12;
    const glassMat = new THREE.MeshStandardMaterial({ color: glassColor, roughness: 0.2, metalness: 0.4 });
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.04), glassMat);
    lensL.position.set(-0.095, 0.03, 0.265);
    const lensR = lensL.clone();
    lensR.position.x = 0.095;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.03), glassMat);
    bridge.position.set(0, 0.04, 0.265);
    headGroup.add(lensL, lensR, bridge);
  }

  // Barba
  if (def.beard) {
    const beardMat = new THREE.MeshStandardMaterial({ color: def.beardColor || '#3f3f46', roughness: 0.9 });
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), beardMat);
    beard.position.set(0, -0.05, 0.09);
    headGroup.add(beard);
  }

  // Brincos (Miriam)
  if (def.earrings) {
    const earMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 });
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), earMat);
    eL.position.set(-0.27, -0.04, 0);
    const eR = eL.clone();
    eR.position.x = 0.27;
    headGroup.add(eL, eR);
  }

  root.add(headGroup);

  const nameTag = createNameTag(def.name);
  nameTag.position.set(0, 2.32, 0);
  root.add(nameTag);

  return { root, headGroup, armL, armR, nameTag };
}

function createDogMesh(breed) {
  const g = new THREE.Group();
  const mainColor = breed === 'golden' ? 0xd9a05b : 0x1e1e24;
  const bellyColor = breed === 'golden' ? 0xf3d29c : 0xf8fafc;
  const collarColor = breed === 'golden' ? 0xdc2626 : 0x2563eb;

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, 0.46, 5, 10),
    new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.8 })
  );
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.42;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 8),
    new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.8 })
  );
  head.position.set(0.38, 0.58, 0);
  g.add(head);

  const chest = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.8 })
  );
  chest.position.set(0.24, 0.42, 0);
  g.add(chest);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.035, 8, 16),
    new THREE.MeshStandardMaterial({ color: collarColor })
  );
  collar.rotation.y = Math.PI / 2;
  collar.position.set(0.27, 0.52, 0);
  g.add(collar);

  const tail = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.055, 0.24, 4, 6),
    new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.8 })
  );
  tail.position.set(-0.36, 0.52, 0);
  tail.rotation.z = 0.65;
  g.add(tail);
  g.userData.tail = tail;

  return g;
}

export class NpcManager {
  constructor(scene, housePositions, sound, onSecretUnlocked) {
    this.scene = scene;
    this.sound = sound;
    this.onSecretUnlocked = onSecretUnlocked;
    this.npcs = [];
    this.clickableMeshes = [];
    this.house4Dogs = null;
    this.dogWalk = null;
    this.hearts = [];

    this._spawnNpcs(housePositions);
    this._spawnHouse4Dogs(housePositions);
  }

  _spawnHouse4Dogs(housePositions) {
    const house4 = housePositions.find((h) => h.houseNum === 4);
    if (!house4) return;
    const container = new THREE.Group();
    const chico = createDogMesh('golden');
    chico.position.set(house4.x - 0.55, 0.06, -3.55);
    chico.rotation.y = Math.PI / 2;

    const bento = createDogMesh('bernese');
    bento.position.set(house4.x + 0.45, 0.06, -3.45);
    bento.rotation.y = Math.PI / 2 - 0.3;

    container.add(chico, bento);
    this.scene.add(container);
    this.house4Dogs = { container, chico, bento };
  }

  _spawnNpcs(housePositions) {
    const houseMap = new Map(housePositions.map((h) => [h.houseNum, h.x]));

    for (const def of STAGE1_NPC_DEFS) {
      const houseX = houseMap.get(def.house);
      if (houseX === undefined) continue;

      const rig = buildNpcMesh(def);
      rig.root.position.set(houseX + def.offsetX, 0.08, -3.15);
      this.scene.add(rig.root);

      const npc = {
        type: 'npc',
        ...def,
        ...rig,
        speechSprite: null,
        speechTimer: 0,
        greetedThisVisit: false,
        secretClicks: 0,
        secretClaimed: false,
        reactTimer: 0,
        fartCoverTimer: 0,
        baseX: houseX + def.offsetX
      };

      rig.root.traverse((obj) => {
        if (obj.isMesh) {
          obj.userData.entity = npc;
          this.clickableMeshes.push(obj);
        }
      });

      this.npcs.push(npc);
    }
  }

  say(npc, text, duration = 3.0) {
    if (npc.speechSprite) {
      npc.root.remove(npc.speechSprite);
      npc.speechSprite.material.map.dispose();
      npc.speechSprite.material.dispose();
    }
    const sprite = createSpeechSprite(npc.name, text);
    sprite.position.set(0, 3.05, 0);
    npc.root.add(sprite);
    npc.speechSprite = sprite;
    npc.speechTimer = duration;
  }

  spawnHearts(pos) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 1 });
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat.clone());
      m.position.set(pos.x + (Math.random() - 0.5) * 0.9, pos.y + 1.8, pos.z + 0.2);
      this.scene.add(m);
      this.hearts.push({ mesh: m, life: 1.1, maxLife: 1.1 });
    }
  }

  reactToFart(playerPos) {
    for (const npc of this.npcs) {
      const d = Math.hypot(npc.root.position.x - playerPos.x, npc.root.position.z - playerPos.z);
      if (d < 8.5) {
        npc.fartCoverTimer = 3.2;
        this.say(npc, 'Meu Deus!!! 🤢', 3.0);
      }
    }
  }

  interact(npc, playerPos) {
    if (!npc) return;
    npc.reactTimer = 2.5;

    // 1º clique / fala principal
    if (!npc.greetedThisVisit || npc.speechTimer <= 0) {
      npc.greetedThisVisit = true;
      this.say(npc, npc.quote, 3.0);
      if (npc.voiceKey) {
        this.sound.playVoice(npc.voiceKey, (dur) => {
          npc.speechTimer = Math.max(npc.speechTimer, dur);
        });
      }
      if (npc.name === 'Milena') {
        this.spawnHearts(npc.root.position);
      }
    }

    // Segredos oficiais da Fase 1
    if (npc.secretClicksNeeded && !npc.secretClaimed) {
      npc.secretClicks += 1;
      if (npc.secretClicks >= npc.secretClicksNeeded) {
        npc.secretClaimed = true;
        this.sound.unlockSecret();

        if (npc.secretId === 'dorivaa_poolcue') {
          this.say(npc, 'Pega no meu TACO!!!!... calma é brincadeira. 🎱', 4.5);
          this.sound.playVoice('dorivaa-taco');
          this.onSecretUnlocked('poolCue', '🎱 Taco de Sinuca desbloqueado no Dorivaa! (∞)');
        } else if (npc.secretId === 'mario_grenades') {
          this.say(npc, 'Toma umas granadas, Pirulito! 💣', 3.8);
          this.sound.playVoice('mario-granadas');
          this.onSecretUnlocked('grenade', '💣 3 Granadas desbloqueadas no Mario!');
        } else if (npc.secretId === 'hiago_tank') {
          this.say(npc, 'Toma o Tanque de Guerra, Pirulito! 🪖🚀', 4.2);
          this.sound.playVoice('hiago-tanque');
          this.onSecretUnlocked('warTank', '🪖 Tanque de Guerra (5 mísseis) desbloqueado no Hiago!');
        } else if (npc.secretId === 'milena_dogs') {
          this.say(npc, 'Leva o Chico e o Bento para passear!! 🐶❤️', 4.2);
          this.sound.playVoice('milena-passear');
          this.sound.playSfxFile('cachorrolatindo', 0.6);
          this._startDogWalk(playerPos);
          this.onSecretUnlocked('dogs', '🐶 Chico & Bento passeando por 20s mordendo Capivaras!');
        }
      }
    }
  }

  _startDogWalk(playerPos) {
    this._clearDogs();
    if (this.house4Dogs) this.house4Dogs.container.visible = false;
    const golden = createDogMesh('golden');
    const bernese = createDogMesh('bernese');
    golden.position.set(playerPos.x + 1.4, 0, playerPos.z + 0.5);
    bernese.position.set(playerPos.x + 2.2, 0, playerPos.z - 0.4);
    this.scene.add(golden, bernese);
    this.dogWalk = {
      timer: 20,
      dogs: [
        { mesh: golden, offsetX: 1.5, offsetZ: 0.65, phase: 0 },
        { mesh: bernese, offsetX: 2.3, offsetZ: -0.45, phase: 1.8 }
      ]
    };
  }

  _clearDogs() {
    if (this.house4Dogs) this.house4Dogs.container.visible = true;
    if (!this.dogWalk) return;
    for (const d of this.dogWalk.dogs) this.scene.remove(d.mesh);
    this.dogWalk = null;
  }

  findNearestNpc(pos, maxDist = 4.2) {
    let best = null;
    let bestDist = maxDist;
    for (const npc of this.npcs) {
      const d = Math.hypot(npc.root.position.x - pos.x, npc.root.position.z - pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = npc;
      }
    }
    return best;
  }

  reset() {
    this._clearDogs();
    for (const npc of this.npcs) {
      npc.greetedThisVisit = false;
      npc.secretClicks = 0;
      npc.secretClaimed = false;
      npc.fartCoverTimer = 0;
      npc.reactTimer = 0;
      if (npc.speechSprite) {
        npc.root.remove(npc.speechSprite);
        npc.speechSprite = null;
      }
    }
  }

  update(dt, elapsed, playerPos, playerFacing, enemies, onDogDefeatEnemy) {
    for (const npc of this.npcs) {
      const dx = playerPos.x - npc.root.position.x;
      const dz = playerPos.z - npc.root.position.z;
      const dist = Math.hypot(dx, dz);

      // Cumprimento automático quando Pirulito passa perto pela 1ª vez na visita
      if (dist < 4.5 && !npc.greetedThisVisit) {
        npc.greetedThisVisit = true;
        npc.reactTimer = 2.6;
        this.say(npc, npc.quote, 3.0);
        if (npc.voiceKey) {
          this.sound.playVoice(npc.voiceKey, (dur) => {
            npc.speechTimer = Math.max(npc.speechTimer, dur);
          });
        }
      } else if (dist > 9.5) {
        npc.greetedThisVisit = false;
      }

      // Vira suavemente olhando para o Pirulito
      if (dist < 10) {
        const targetRot = Math.atan2(dx, dz);
        npc.root.rotation.y += (targetRot - npc.root.rotation.y) * Math.min(1, dt * 5);
      }

      // Respiração idle + animações
      npc.root.position.y = 0.08 + Math.sin(elapsed * 2.4 + npc.baseX) * 0.025;

      if (npc.fartCoverTimer > 0) {
        npc.fartCoverTimer -= dt;
        npc.armL.rotation.x = -2.1;
        npc.armR.rotation.x = -2.1;
      } else if (npc.reactTimer > 0) {
        npc.reactTimer -= dt;
        npc.armR.rotation.x = -2.3 + Math.sin(elapsed * 14) * 0.35;
        npc.armL.rotation.x = 0;
      } else {
        npc.armL.rotation.x = Math.sin(elapsed * 2 + npc.baseX) * 0.06;
        npc.armR.rotation.x = -Math.sin(elapsed * 2 + npc.baseX) * 0.06;
      }

      // Timer do balão de fala
      if (npc.speechTimer > 0) {
        npc.speechTimer -= dt;
        if (npc.speechTimer <= 0 && npc.speechSprite) {
          npc.root.remove(npc.speechSprite);
          npc.speechSprite.material.map.dispose();
          npc.speechSprite.material.dispose();
          npc.speechSprite = null;
        }
      }
    }

    // Animação idle de Chico & Bento na porta da Casa 4 (abanando o rabinho!)
    if (this.house4Dogs && this.house4Dogs.container.visible) {
      const { chico, bento } = this.house4Dogs;
      if (chico.userData.tail) chico.userData.tail.rotation.x = Math.sin(elapsed * 9) * 0.45;
      if (bento.userData.tail) bento.userData.tail.rotation.x = Math.sin(elapsed * 8 + 1.2) * 0.45;
      chico.position.y = 0.06 + Math.sin(elapsed * 3) * 0.015;
      bento.position.y = 0.06 + Math.sin(elapsed * 2.8 + 1) * 0.015;
    }

    // Passeio dos cachorrinhos Chico & Bento (Milena 5 cliques)
    if (this.dogWalk) {
      this.dogWalk.timer -= dt;
      for (const dog of this.dogWalk.dogs) {
        const tx = playerPos.x + playerFacing * dog.offsetX;
        const tz = playerPos.z + dog.offsetZ;
        dog.mesh.position.x += (tx - dog.mesh.position.x) * Math.min(1, dt * 6);
        dog.mesh.position.z += (tz - dog.mesh.position.z) * Math.min(1, dt * 6);
        dog.mesh.position.y = Math.abs(Math.sin(elapsed * 10 + dog.phase)) * 0.16;
        dog.mesh.rotation.y = playerFacing >= 0 ? 0 : Math.PI;

        // Cachorrinhos mordem capivaras próximas!
        for (const enemy of enemies) {
          if (enemy.state !== 'alive') continue;
          const d = Math.hypot(enemy.group.position.x - dog.mesh.position.x, enemy.group.position.z - dog.mesh.position.z);
          if (d < 1.8) {
            this.sound.playSfxFile('cachorrolatindo', 0.45);
            onDogDefeatEnemy(enemy);
          }
        }
      }
      if (this.dogWalk.timer <= 0) {
        this._clearDogs();
      }
    }

    // Corações do beijo da Milena
    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const h = this.hearts[i];
      h.life -= dt;
      h.mesh.position.y += dt * 1.4;
      h.mesh.material.opacity = Math.max(0, h.life / h.maxLife);
      if (h.life <= 0) {
        this.scene.remove(h.mesh);
        this.hearts.splice(i, 1);
      }
    }
  }
}
