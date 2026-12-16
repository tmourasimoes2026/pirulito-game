import * as THREE from 'three';

export const PHASE_1_HOUSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 29, 30];
const LAST_HOUSE_X = 12 + (PHASE_1_HOUSES.length - 1) * 12.2;

export const WORLD = {
  houseNumbers: PHASE_1_HOUSES,
  houseCount: PHASE_1_HOUSES.length,
  houseSpacing: 12.2,
  firstHouseX: 12,
  gateX: LAST_HOUSE_X + 12,
  barX: LAST_HOUSE_X + 25,
  portalX: LAST_HOUSE_X + 38,
  minX: -4,
  maxX: LAST_HOUSE_X + 42,
  minZ: -2.9, // Calçada próxima às lixeiras/casas/NPCs
  maxZ: 3.4   // Borda frontal da rua
};

function createPaverTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8beae';
  ctx.fillRect(0, 0, 256, 256);

  const brickW = 32;
  const brickH = 16;
  for (let row = 0; row < 256 / brickH; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < 256 / brickW + 1; col++) {
      const shade = ((row * 7 + col * 13) % 5) * 4 - 8;
      ctx.fillStyle = `rgb(${198 + shade}, ${188 + shade}, ${170 + shade})`;
      ctx.fillRect(col * brickW + offset + 1, row * brickH + 1, brickW - 2, brickH - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(95, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#4c9c3e';
  ctx.fillRect(0, 0, 256, 256);

  // Manchas orgânicas suaves de variação de gramado
  for (let i = 0; i < 90; i++) {
    const cx = (i * 73) % 256;
    const cy = (i * 119) % 256;
    const r = 18 + (i % 5) * 8;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(104, 190, 74, 0.35)' : 'rgba(54, 128, 46, 0.32)');
    grad.addColorStop(1, 'rgba(76, 156, 62, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fios finos sutis de grama
  for (let i = 0; i < 420; i++) {
    const x = (i * 41) % 256;
    const y = (i * 67) % 256;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(132, 212, 92, 0.45)' : 'rgba(46, 114, 40, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 3) - 1) * 2, y - 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(55, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildInstancedWindGrass(scene, grassModel, housePositions) {
  if (!grassModel) return null;

  let srcMesh = null;
  grassModel.traverse((obj) => {
    if (!srcMesh && obj.isMesh && obj.geometry) srcMesh = obj;
  });
  if (!srcMesh) return null;

  const geom = srcMesh.geometry.clone();
  srcMesh.updateWorldMatrix(true, false);
  geom.applyMatrix4(srcMesh.matrixWorld);
  geom.computeBoundingBox();
  const bb = geom.boundingBox;
  const h = Math.max(0.01, bb.max.y - bb.min.y);
  const scale = 0.44 / h;
  const cx = (bb.min.x + bb.max.x) / 2;
  const cz = (bb.min.z + bb.max.z) / 2;
  geom.translate(-cx, -bb.min.y, -cz);
  geom.scale(scale, scale, scale);

  const windUniform = { value: 0 };
  const mat = (Array.isArray(srcMesh.material) ? srcMesh.material[0] : srcMesh.material).clone();
  mat.roughness = 0.85;
  mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniform;
    shader.vertexShader = `uniform float uWindTime;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float swayFactor = smoothstep(0.02, 0.42, transformed.y);
      vec4 instWorld = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        instWorld = instanceMatrix * instWorld;
      #endif
      float wave = sin(uWindTime * 2.2 + instWorld.x * 0.45 + instWorld.z * 0.65) * 0.095;
      float gust = cos(uWindTime * 3.7 + instWorld.x * 0.9) * 0.035;
      transformed.x += (wave + gust) * swayFactor;
      transformed.z += (wave * 0.55) * swayFactor;
      `
    );
  };

  const placements = [];
  // Jardins frontais das 15 casas (sem cobrir os pisantes x - 2.2 nem a piscina x - 5.25!)
  for (const { x } of housePositions) {
    for (let k = 0; k < 14; k++) {
      const gx = x - 3.4 + ((k * 1.73) % 7.2);
      const gz = -4.95 + ((k * 0.89) % 1.85);
      // Evita exatamente o caminho dos pisantes de concreto (x - 2.2 +- 0.9)
      if (Math.abs(gx - (x - 2.2)) < 0.95) continue;
      placements.push([gx, 0.05, gz, 0.75 + (k % 4) * 0.16, (k * 1.1) % (Math.PI * 2)]);
    }
  }

  // Faixa verde frontal da rua (dá profundidade 2.5D viva!)
  for (let fx = 0; fx < WORLD.maxX; fx += 1.9) {
    const fz = 4.95 + ((fx * 0.37) % 2.1);
    placements.push([fx, 0.0, fz, 0.85 + ((Math.floor(fx) % 3) * 0.18), fx * 0.7]);
  }

  // Gramado ao fundo atrás das casas
  for (let bx = 4; bx < WORLD.gateX; bx += 3.2) {
    const bz = -11.4 - ((bx * 0.53) % 3.6);
    placements.push([bx, 0.0, bz, 1.0 + ((Math.floor(bx) % 3) * 0.2), bx * 0.9]);
  }

  const instMesh = new THREE.InstancedMesh(geom, mat, placements.length);
  instMesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  placements.forEach(([px, py, pz, s, rotY], idx) => {
    dummy.position.set(px, py, pz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    instMesh.setMatrixAt(idx, dummy.matrix);
  });
  instMesh.instanceMatrix.needsUpdate = true;
  scene.add(instMesh);

  return windUniform;
}

function createWoodSlatsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9a5b2c';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 12) {
    ctx.fillStyle = '#b46f38';
    ctx.fillRect(x + 1, 0, 9, 128);
    ctx.fillStyle = '#5c3314';
    ctx.fillRect(x, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHouseSign(number) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(4, 4, 120, 56, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 64, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), mat);
}

// Casa Oficial do Condomínio Carpe Diem Village (fiel ao 2D: térrea moderna branca, platibanda reta, ripado madeira, porta pivotante, pergolado preto e pisantes)
function createCarpeDiemHouse(houseNum, woodTex) {
  const group = new THREE.Group();

  const whiteWall = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.72 });
  const roofTrim = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.55, opacity: 0.85, transparent: true });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe0e3e8, roughness: 0.85 });

  // Volume principal da casa (lado esquerdo/central)
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 4.6), whiteWall);
  mainBody.position.set(-1.1, 1.8, -0.5);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // Platibanda reta superior (moldura moderna branca)
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.52, 5.0), roofTrim);
  parapet.position.set(-1.1, 3.75, -0.45);
  parapet.castShadow = true;
  group.add(parapet);

  // Parede/muro lateral da garagem (lado direito)
  const garageBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 0.45), whiteWall);
  garageBack.position.set(3.2, 1.6, -2.5);
  garageBack.castShadow = true;
  garageBack.receiveShadow = true;
  group.add(garageBack);

  // Painel ripado de madeira na fachada (entrada da porta)
  const woodPanel = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.25, 0.22), woodMat);
  woodPanel.position.set(-2.2, 1.62, 1.84);
  woodPanel.castShadow = true;
  group.add(woodPanel);

  // Porta pivotante escura com puxador inox
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.45, 0.26), darkMetal);
  door.position.set(-2.2, 1.22, 1.9);
  group.add(door);
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.9, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
  );
  handle.position.set(-1.8, 1.22, 2.07);
  group.add(handle);

  // Janela grande moderna com esquadria preta (sala)
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.65, 0.16), darkMetal);
  winFrame.position.set(0.35, 1.85, 1.82);
  group.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.48), glassMat);
  winGlass.position.set(0.35, 1.85, 1.91);
  group.add(winGlass);

  // Arandela / spot de parede
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.28, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.4 })
  );
  lamp.position.set(-1.05, 2.35, 1.88);
  group.add(lamp);

  // Pergolado metálico preto na garagem (lado direito, com vigas vazadas reais!)
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.15, 0.18), darkMetal);
  pillarL.position.set(1.75, 1.58, 1.8);
  pillarL.castShadow = true;
  const pillarR = pillarL.clone();
  pillarR.position.set(4.55, 1.58, 1.8);
  const pillarBackR = pillarL.clone();
  pillarBackR.position.set(4.55, 1.58, -2.3);
  group.add(pillarL, pillarR, pillarBackR);

  // Viga frontal e traseira do pergolado
  const beamFront = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.22, 0.2), darkMetal);
  beamFront.position.set(3.15, 3.12, 1.8);
  beamFront.castShadow = true;
  const beamBack = beamFront.clone();
  beamBack.position.z = -2.3;
  group.add(beamFront, beamBack);

  // Ripas paralelas do pergolado
  for (let s = 0; s < 8; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 4.2), darkMetal);
    slat.position.set(1.85 + s * 0.37, 3.18, -0.25);
    slat.castShadow = true;
    group.add(slat);
  }

  // Piso da garagem sob o pergolado
  const garageFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 4.4), concreteMat);
  garageFloor.position.set(3.15, 0.05, -0.2);
  garageFloor.receiveShadow = true;
  group.add(garageFloor);

  // 3 Pisantes de concreto no jardim (levando da porta até a calçada)
  for (let p = 0; p < 3; p++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.52), concreteMat);
    step.position.set(-2.2, 0.06, 2.35 + p * 0.8);
    step.receiveShadow = true;
    group.add(step);
  }

  // Jardim frontal bem demarcado (gramado elevado + borda de pedras + plantas ornamentais)
  const frontGarden = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.06, 2.55),
    new THREE.MeshStandardMaterial({ color: 0x4ca640, roughness: 0.9 })
  );
  frontGarden.position.set(0.3, 0.03, 3.05);
  frontGarden.receiveShadow = true;
  group.add(frontGarden);

  const gardenBorder = new THREE.Mesh(
    new THREE.BoxGeometry(8.7, 0.1, 0.14),
    concreteMat
  );
  gardenBorder.position.set(0.3, 0.06, 4.3);
  group.add(gardenBorder);

  // Arbustos ornamentais e canteiro no jardim da frente
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2f9e44, roughness: 0.85 });
  for (const bx of [0.1, 0.9, -3.5, -0.8]) {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), bushMat);
    bush.position.set(bx, 0.34, 2.25);
    bush.castShadow = true;
    group.add(bush);
  }

  // Piscina na lateral (atrás do jardim da frente, ao lado esquerdo da casa)
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xded5c5, roughness: 0.8 });
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 3.9), deckMat);
  poolDeck.position.set(-5.25, 0.05, 0.15);
  poolDeck.receiveShadow = true;
  group.add(poolDeck);

  // Borda branca da piscina
  const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 3.35), roofTrim);
  poolBorder.position.set(-5.25, 0.08, 0.15);
  group.add(poolBorder);

  // Água azul-turquesa brilhante da piscina
  const poolWaterMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    metalness: 0.35
  });
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 3.05), poolWaterMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(-5.25, 0.16, 0.15);
  poolWater.userData.isPoolWater = true;
  group.add(poolWater);

  // Escadinha inox na lateral da piscina
  const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const rail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 6), railMat);
  rail1.position.set(-4.35, 0.32, 1.15);
  const rail2 = rail1.clone();
  rail2.position.z = 1.45;
  group.add(rail1, rail2);

  // Placa numérica da casa bem visível na fachada
  const sign = createHouseSign(houseNum);
  sign.position.set(-0.9, 2.85, 1.85);
  group.add(sign);

  return { group, poolWater };
}

function createFallbackPoolTable() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x5c3314, roughness: 0.55 });
  const felt = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });

  // 4 pernas
  for (const [lx, lz] of [[-0.95, -0.52], [0.95, -0.52], [-0.95, 0.52], [0.95, 0.52]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.14), wood);
    leg.position.set(lx, 0.39, lz);
    leg.castShadow = true;
    g.add(leg);
  }
  // Caixa e tampo verde
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 1.3), wood);
  frame.position.y = 0.84;
  frame.castShadow = true;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 1.06), felt);
  top.position.y = 0.96;
  g.add(frame, top);

  // Bolas de sinuca + bola 8
  const colors = [0xffffff, 0xfacc15, 0x2563eb, 0xef4444, 0x111827, 0xf97316];
  colors.forEach((c, idx) => {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 })
    );
    b.position.set(-0.45 + idx * 0.18, 1.03, (idx % 2 === 0 ? 0.12 : -0.1));
    g.add(b);
  });

  // Taco apoiado sobre a mesa
  const cue = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.028, 1.5, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.45 })
  );
  cue.rotation.z = Math.PI / 2;
  cue.rotation.y = 0.35;
  cue.position.set(0.1, 1.04, 0.28);
  g.add(cue);

  return g;
}

function createHouse4Motorcycles() {
  const g = new THREE.Group();
  const makeBike = (color, offsetX) => {
    const b = new THREE.Group();
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 14), wheelMat);
    w1.position.set(-0.52, 0.34, 0);
    const w2 = w1.clone();
    w2.position.x = 0.52;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.36, 0.28),
      new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.35 })
    );
    body.position.set(0, 0.62, 0);
    body.castShadow = true;
    b.add(w1, w2, body);
    b.position.set(offsetX, 0.08, 0);
    return b;
  };
  g.add(makeBike(0xdc2626, -0.55), makeBike(0x1e293b, 0.65));
  return g;
}

function createHouse10Flowers() {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a });
  const colors = [0xf43f5e, 0xfacc15, 0xa855f7, 0xf97316, 0x38bdf8, 0xec4899];
  for (let i = 0; i < 10; i++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.42, 6), stemMat);
    const fx = (i % 5) * 0.35 - 0.7;
    const fz = Math.floor(i / 5) * 0.35;
    stem.position.set(fx, 0.21, fz);
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.6 })
    );
    petal.position.set(fx, 0.45, fz);
    g.add(stem, petal);
  }
  return g;
}

function createEnglandFlag() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7 })
  );
  pole.position.y = 1.2;
  g.add(pole);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 80);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(54, 0, 20, 80);
  ctx.fillRect(0, 30, 128, 20);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.68),
    new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide })
  );
  cloth.position.set(0.56, 2.0, 0);
  g.add(cloth);
  return { group: g, cloth };
}

function createWhitePitbullLua() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 6, 10), whiteMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.28;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), whiteMat);
  head.position.set(0.38, 0.42, 0.08);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  nose.position.set(0.54, 0.4, 0.14);
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.035, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xec4899 })
  );
  collar.rotation.y = Math.PI / 2;
  collar.position.set(0.28, 0.36, 0.05);
  g.add(body, head, nose, collar);
  return g;
}

function createTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 1.4 * scale, 7),
    new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 })
  );
  trunk.position.y = 0.7 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const crownMat = new THREE.MeshStandardMaterial({ color: 0x2f9e44, roughness: 0.75 });
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * scale, 1), crownMat);
  c1.position.y = 2.0 * scale;
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72 * scale, 1), crownMat);
  c2.position.set(0.55 * scale, 1.75 * scale, 0.2 * scale);
  g.add(c2);

  return g;
}

function createCloud(x, y, z, scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const spheres = [
    [0, 0, 0, 1.4],
    [1.2, -0.15, 0.1, 1.05],
    [-1.15, -0.2, -0.1, 1.0],
    [0.45, 0.55, 0, 0.95]
  ];
  for (const [sx, sy, sz, r] of spheres) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 10, 8), mat);
    m.position.set(sx * scale, sy * scale, sz * scale);
    g.add(m);
  }
  g.position.set(x, y, z);
  return g;
}

export function normalizeModelHeight(model, targetHeight) {
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);
  if (size.y > 0.001) {
    const factor = targetHeight / size.y;
    model.scale.multiplyScalar(factor);
  }
  const boxAfter = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  boxAfter.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= boxAfter.min.y;
  model.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

export function buildCondoScene(scene, models) {
  scene.background = new THREE.Color(0x69c2ff);
  scene.fog = new THREE.Fog(0x8fd3ff, 58, 125);

  const hemi = new THREE.HemisphereLight(0xdff4ff, 0x5d8c46, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff6dd, 1.65);
  sun.position.set(22, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 90;
  sun.shadow.camera.left = -22;
  sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -16;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);
  scene.add(sun.target);

  // Sol brilhante com halo no céu
  const sunVisual = new THREE.Group();
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  const sunHalo = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.25 })
  );
  sunVisual.add(sunCore, sunHalo);
  sunVisual.position.set(20, 22, -40);
  scene.add(sunVisual);

  const totalLen = WORLD.maxX + 40;
  const centerX = WORLD.maxX / 2;

  // Rua principal em paver (Z: -2.2 a +3.8)
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(totalLen, 6.2),
    new THREE.MeshStandardMaterial({ map: createPaverTexture(), roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(centerX, 0, 0.9);
  road.receiveShadow = true;
  scene.add(road);

  // Calçada traseira das casas (Z: -4.4 a -2.2)
  const backWalk = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen, 0.14, 2.3),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.85 })
  );
  backWalk.position.set(centerX, 0.04, -3.35);
  backWalk.receiveShadow = true;
  scene.add(backWalk);

  // Gramado ao fundo (onde ficam as 15 casas do condomínio)
  const grassTex = createGrassTexture();
  const backGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(totalLen, 24),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 })
  );
  backGrass.rotation.x = -Math.PI / 2;
  backGrass.position.set(centerX, -0.01, -15.5);
  backGrass.receiveShadow = true;
  scene.add(backGrass);

  // Calçada + faixa verde frontal
  const frontCurb = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen, 0.16, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.85 })
  );
  frontCurb.position.set(centerX, 0.06, 4.25);
  frontCurb.receiveShadow = true;
  scene.add(frontCurb);

  const frontGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(totalLen, 10),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 })
  );
  frontGrass.rotation.x = -Math.PI / 2;
  frontGrass.position.set(centerX, -0.01, 9.5);
  frontGrass.receiveShadow = true;
  scene.add(frontGrass);

  // Portaria do Condomínio no início da rua
  if (models.portaria) {
    const portariaWrap = new THREE.Group();
    const clone = models.portaria.clone(true);
    normalizeModelHeight(clone, 4.4);
    portariaWrap.add(clone);
    portariaWrap.position.set(-2.2, 0.08, -6.5);
    scene.add(portariaWrap);
  }

  // Faixa de pedestres na frente da Portaria
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let s = 0; s < 5; s++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(1.5, 0.02, -1.2 + s * 1.1);
    scene.add(stripe);
  }

  // Postes de iluminação do condomínio ao longo da calçada
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.4 });
  for (let px = 6; px < WORLD.gateX; px += 24) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.4, 8), poleMat);
    pole.position.set(px, 2.2, -3.9);
    pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), poleMat);
    arm.position.set(px, 4.35, -3.5);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bulbMat);
    lamp.position.set(px, 4.22, -3.1);
    scene.add(pole, arm, lamp);
  }

  // 15 Casas oficiais da Fase 1 (Jardim Europa: 1..13, 29, 30) — arquitetura fiel do condomínio Carpe Diem!
  const woodTex = createWoodSlatsTexture();
  const housePositions = [];
  const poolWaters = [];
  let englandFlag = null;

  for (let i = 0; i < WORLD.houseNumbers.length; i++) {
    const houseNum = WORLD.houseNumbers[i];
    const x = WORLD.firstHouseX + i * WORLD.houseSpacing;
    housePositions.push({ houseNum, x });

    const { group: houseGroup, poolWater } = createCarpeDiemHouse(houseNum, woodTex);
    houseGroup.position.set(x, 0.04, -7.2);
    scene.add(houseGroup);
    poolWaters.push(poolWater);

    // Detalhes exclusivos de cada casa da Fase 1 (iguais ao 2D!)
    if (houseNum === 1) {
      // Mesa de Sinuca sob o pergolado do Dorivaa (Casa 1)
      const tableWrap = new THREE.Group();
      if (models.mesaSinuca) {
        const clone = models.mesaSinuca.clone(true);
        normalizeModelHeight(clone, 1.05);
        tableWrap.add(clone);
      } else {
        tableWrap.add(createFallbackPoolTable());
      }
      tableWrap.position.set(x + 3.1, 0.1, -6.7);
      scene.add(tableWrap);
    } else if (houseNum === 4) {
      // BMW R 1250 GS + Suzuki GSX 1000 sob o pergolado da Casa 4 (Milena) — dentro de Group próprio para preservar a altura dos pneus!
      if (models.bmwGs1250 || models.suzukiGsx1000) {
        if (models.bmwGs1250) {
          const bmwWrap = new THREE.Group();
          const bmw = models.bmwGs1250.clone(true);
          normalizeModelHeight(bmw, 1.38);
          bmwWrap.add(bmw);
          bmwWrap.rotation.y = Math.PI / 5;
          bmwWrap.position.set(x + 3.65, 0.14, -7.25);
          scene.add(bmwWrap);
        }
        if (models.suzukiGsx1000) {
          const suzukiWrap = new THREE.Group();
          const suzuki = models.suzukiGsx1000.clone(true);
          normalizeModelHeight(suzuki, 1.18);
          suzukiWrap.add(suzuki);
          suzukiWrap.rotation.y = Math.PI / 5;
          suzukiWrap.position.set(x + 2.35, 0.14, -6.35);
          scene.add(suzukiWrap);
        }
      } else {
        const bikes = createHouse4Motorcycles();
        bikes.position.set(x + 3.1, 0.12, -6.8);
        scene.add(bikes);
      }
    } else if (houseNum === 10) {
      // Flores coloridas no jardim da Casa 10 (Mario & Miriam)
      const flowers = createHouse10Flowers();
      flowers.position.set(x - 3.6, 0.04, -4.6);
      scene.add(flowers);
    } else if (houseNum === 13) {
      // Bandeira da Inglaterra na Casa 13 (Mari)
      englandFlag = createEnglandFlag();
      englandFlag.group.position.set(x + 3.6, 0.04, -4.6);
      scene.add(englandFlag.group);
    } else if (houseNum === 30) {
      // Pitbull branco Lua deitado no gramado da Casa 30 (Hiago)
      const lua = createWhitePitbullLua();
      lua.position.set(x + 3.2, 0.04, -5.0);
      scene.add(lua);
    }

    // Árvore no gramado atrás das casas e piscinas (nunca em cima das piscinas!)
    if (i % 2 === 0) {
      const tree = createTree(1.05 + (i % 3) * 0.18);
      tree.position.set(x + 2.5, 0, -13.2 - (i % 3) * 1.4);
      scene.add(tree);
    }

    // Arbustos ocasionais no primeiro plano para profundidade 2.5D
    if (i % 3 === 1) {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.62, 1),
        new THREE.MeshStandardMaterial({ color: 0x37b24d, roughness: 0.8 })
      );
      bush.position.set(x + 2.2, 0.42, 5.1);
      bush.castShadow = true;
      scene.add(bush);
    }
  }

  // Tufos de grama 3D da Meshy com movimento de vento em GPU (InstancedMesh)
  const grassWindUniform = buildInstancedWindGrass(scene, models.gramaTufo, housePositions);

  // Nuvens animadas no céu
  const clouds = [];
  for (let i = 0; i < 20; i++) {
    const cloud = createCloud(i * 14 - 10, 12 + (i % 3) * 2.5, -18 - (i % 4) * 4, 0.9 + (i % 3) * 0.25);
    scene.add(cloud);
    clouds.push(cloud);
  }

  return {
    sun,
    clouds,
    housePositions,
    update(dt, playerX) {
      sun.position.x = playerX + 14;
      sun.target.position.set(playerX, 0, 0);
      sunVisual.position.x = playerX + 18;
      for (const c of clouds) {
        c.position.x += dt * 0.35;
        if (c.position.x > WORLD.maxX + 35) c.position.x = -25;
      }
      if (englandFlag) {
        englandFlag.cloth.rotation.y = Math.sin(performance.now() * 0.004) * 0.22;
      }
      const shimmer = 0.22 + Math.sin(performance.now() * 0.0035) * 0.08;
      for (const pw of poolWaters) {
        pw.material.emissiveIntensity = shimmer;
      }
      if (grassWindUniform) {
        grassWindUniform.value = performance.now() * 0.001;
      }
    }
  };
}
