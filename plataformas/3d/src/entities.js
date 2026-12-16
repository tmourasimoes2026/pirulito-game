import * as THREE from 'three';
import { WORLD, normalizeModelHeight } from './scene.js';

function createFallbackBin() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.05, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 })
  );
  body.position.y = 0.52;
  body.castShadow = true;
  g.add(body);
  const bag = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  bag.position.y = 1.08;
  g.add(bag);
  return g;
}

function createArticulatedCapybara(isGolden = false) {
  const root = new THREE.Group();

  const furMat = isGolden
    ? new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35, metalness: 0.72, roughness: 0.25 })
    : new THREE.MeshStandardMaterial({ color: 0x9c5a2d, roughness: 0.82 });
  const bellyMat = isGolden
    ? new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.25, metalness: 0.65, roughness: 0.3 })
    : new THREE.MeshStandardMaterial({ color: 0xc98b55, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x291810, roughness: 0.65 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Grupo do corpo (para balanço waddle suave sem deformar nada)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.56;
  root.add(bodyGroup);

  // Tronco gordinho característico de capivara (eixo +Z = frente)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), furMat);
  torso.scale.set(0.86, 0.78, 1.38);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Barriga mais clara
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), bellyMat);
  belly.scale.set(0.82, 0.55, 1.2);
  belly.position.set(0, -0.14, 0.04);
  bodyGroup.add(belly);

  // Cabeça com focinho quadradão arredondado de capivara
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.22, 0.52);
  bodyGroup.add(headGroup);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.48), furMat);
  skull.position.set(0, 0.04, 0.1);
  skull.castShadow = true;
  headGroup.add(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.26), bellyMat);
  snout.position.set(0, -0.02, 0.38);
  snout.castShadow = true;
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.08), darkMat);
  nose.position.set(0, 0.05, 0.51);
  headGroup.add(nose);

  // Olhinhos expressivos
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), darkMat);
    eye.position.set(sx * 0.19, 0.12, 0.22);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), eyeWhiteMat);
    glint.position.set(sx * 0.215, 0.14, 0.24);
    headGroup.add(eye, glint);
  }

  // Orelhinhas fofas no topo da cabeça
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), furMat);
  earL.scale.set(0.6, 1.0, 0.85);
  earL.position.set(-0.17, 0.25, -0.02);
  const earR = earL.clone();
  earR.position.x = 0.17;
  headGroup.add(earL, earR);

  // 4 Patas independentes com pivô exato nos ombros e quadris (0% distorção!)
  const makeLeg = (px, pz) => {
    const pivot = new THREE.Group();
    pivot.position.set(px, 0.38, pz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.32, 10), furMat);
    upper.position.y = -0.16;
    upper.castShadow = true;
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.2), darkMat);
    paw.position.set(0, -0.34, 0.03);
    paw.castShadow = true;
    pivot.add(upper, paw);
    root.add(pivot);
    return pivot;
  };

  const legs = {
    frontLeft: makeLeg(-0.22, 0.34),
    frontRight: makeLeg(0.22, 0.34),
    backLeft: makeLeg(-0.24, -0.32),
    backRight: makeLeg(0.24, -0.32)
  };

  if (isGolden) root.scale.setScalar(1.12);

  return { root, bodyGroup, headGroup, earL, earR, legs };
}

function createAngelAccessories() {
  const g = new THREE.Group();
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.05, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.65;
  g.add(halo);

  const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 0.35 });
  const wL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.9), wingMat);
  wL.position.set(-0.55, 0.95, 0);
  wL.rotation.z = 0.45;
  const wR = wL.clone();
  wR.position.x = 0.55;
  wR.rotation.z = -0.45;
  g.add(wL, wR);
  return g;
}

function createDevilAccessories() {
  const g = new THREE.Group();
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 });
  const hL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.38, 8), hornMat);
  hL.position.set(-0.2, 1.85, 0);
  hL.rotation.z = 0.25;
  const hR = hL.clone();
  hR.position.x = 0.2;
  hR.rotation.z = -0.25;
  g.add(hL, hR);
  return g;
}

export class EntityManager {
  constructor(scene, models, housePositions, sound = null) {
    this.scene = scene;
    this.models = models;
    this.housePositions = housePositions;
    this.sound = sound;
    this.bins = [];
    this.enemies = [];
    this.particles = [];
    this.clickableMeshes = [];
    this.globalSoundCooldown = 1.5;

    this._spawnAll();
  }

  _spawnAll() {
    // 30 Lixeiras (1 por casa, na calçada Z = -2.45)
    for (const { houseNum, x } of this.housePositions) {
      const group = new THREE.Group();
      if (this.models.lixeira) {
        const clone = this.models.lixeira.clone(true);
        normalizeModelHeight(clone, 1.25);
        group.add(clone);
      } else {
        group.add(createFallbackBin());
      }
      group.position.set(x + 2.35, 0.08, -2.45);
      this.scene.add(group);

      // Fumaça verde de cheiro ruim (3 esferas translúcidas animadas)
      const stinkGroup = new THREE.Group();
      const stinkMat = new THREE.MeshBasicMaterial({
        color: 0x84cc16,
        transparent: true,
        opacity: 0.55
      });
      for (let s = 0; s < 3; s++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 + s * 0.05, 8, 6), stinkMat);
        puff.position.set((s - 1) * 0.2, 1.25 + s * 0.35, 0);
        stinkGroup.add(puff);
      }
      group.add(stinkGroup);

      // Aro indicador no chão (verde brilhante quando suja)
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.82, 20),
        new THREE.MeshBasicMaterial({ color: 0x84cc16, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      group.add(ring);

      const bin = {
        type: 'bin',
        houseNum,
        group,
        stinkGroup,
        ring,
        collected: false,
        bounceTime: 0
      };

      group.traverse((obj) => {
        if (obj.isMesh) {
          obj.userData.entity = bin;
          this.clickableMeshes.push(obj);
        }
      });

      this.bins.push(bin);
    }

    // Fase 1 (Jardim Europa): SOMENTE Capivaras (sem ladrões!) — 10% chance de Capivara Dourada!
    for (let i = 0; i < 12; i++) {
      const startX = 18 + i * 13.5;
      const baseZ = -1.1 + ((i * 1.37) % 3.8);
      const isGolden = i === 4 || i === 10 || Math.random() < 0.1;
      this._spawnEnemy('capybara', startX, baseZ, i, isGolden);
    }
  }

  _spawnEnemy(kind, x, z, seed, isGolden = false) {
    const group = new THREE.Group();
    const visual = new THREE.Group();
    const capyRig = createArticulatedCapybara(isGolden);
    visual.add(capyRig.root);
    group.add(visual);
    group.position.set(x, 0, z);
    this.scene.add(group);

    const enemy = {
      type: 'enemy',
      kind,
      isGolden,
      group,
      visual,
      capyRig,
      homeX: x,
      baseZ: z,
      vx: (seed % 2 === 0 ? 1 : -1) * (1.8 + (seed % 3) * 0.4) * (isGolden ? 1.25 : 1),
      vz: ((seed % 3 === 0 ? 1 : -1) * (1.15 + (seed % 4) * 0.32)) * (isGolden ? 1.2 : 1),
      patrolRange: 7 + (seed % 4) * 2,
      phase: seed * 1.1,
      walkCycle: seed * 1.7,
      soundTimer: 2.0 + (seed % 5) * 1.3,
      dirChangeTimer: 1.5 + (seed % 4) * 0.8,
      knockbackX: 0,
      state: 'alive', // 'alive' | 'angel' | 'done'
      stateTime: 0
    };

    group.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.entity = enemy;
        this.clickableMeshes.push(obj);
      }
    });

    this.enemies.push(enemy);
  }

  spawnFartCloud(pos) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xa3e635,
      transparent: true,
      opacity: 0.75
    });
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.32 + Math.random() * 0.25, 10, 8), mat.clone());
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 1.2,
        pos.y + 0.7 + Math.random() * 0.5,
        pos.z + (Math.random() - 0.5) * 1.0
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 4.5, 1.4 + Math.random() * 1.5, (Math.random() - 0.5) * 3.5),
        life: 0.85,
        maxLife: 0.85
      });
    }
  }

  spawnSparkles(pos, color = 0xfde047) {
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
      );
      mesh.position.set(pos.x, pos.y + 1.0, pos.z);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 4, 2.5 + Math.random() * 2.5, (Math.random() - 0.5) * 3),
        life: 0.65,
        maxLife: 0.65
      });
    }
  }

  collectBin(bin) {
    if (!bin || bin.collected) return false;
    bin.collected = true;
    bin.stinkGroup.visible = false;
    bin.ring.visible = false;
    bin.bounceTime = 0.45;
    this.spawnSparkles(bin.group.position, 0x4ade80);
    return true;
  }

  defeatEnemy(enemy, knockDir = 0) {
    if (!enemy || enemy.state !== 'alive') return false;
    enemy.stateTime = 0;
    enemy.knockbackX = knockDir * 6.5;
    if (enemy.kind === 'capybara') {
      enemy.state = 'angel';
      enemy.group.add(createAngelAccessories());
      this.spawnSparkles(enemy.group.position, 0xfef08a);
    } else {
      enemy.state = 'devil';
      enemy.group.add(createDevilAccessories());
      this.spawnSparkles(enemy.group.position, 0xf87171);
    }
    return true;
  }

  findKickTarget(pos, facing) {
    let best = null;
    let bestScore = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'alive') continue;
      const forwardDx = (enemy.group.position.x - pos.x) * facing;
      const dz = Math.abs(enemy.group.position.z - pos.z);
      // Alcance calibrado com o avanço (lunge) do chute: pega de forma natural na capivara na frente!
      if (forwardDx >= -0.35 && forwardDx <= 2.45 && dz <= 1.25) {
        const score = Math.hypot(forwardDx, dz);
        if (score < bestScore) {
          bestScore = score;
          best = enemy;
        }
      }
    }
    return best;
  }

  findNearestBin(pos, maxDist = 3.2) {
    let best = null;
    let bestDist = maxDist;
    for (const bin of this.bins) {
      if (bin.collected) continue;
      const d = Math.hypot(bin.group.position.x - pos.x, bin.group.position.z - pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = bin;
      }
    }
    return best;
  }

  findNearestEnemy(pos, kind, maxDist = 3.6) {
    let best = null;
    let bestDist = maxDist;
    for (const enemy of this.enemies) {
      if (enemy.state !== 'alive') continue;
      if (kind && enemy.kind !== kind) continue;
      const d = Math.hypot(enemy.group.position.x - pos.x, enemy.group.position.z - pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = enemy;
      }
    }
    return best;
  }

  reset() {
    for (const b of this.bins) this.scene.remove(b.group);
    for (const e of this.enemies) this.scene.remove(e.group);
    for (const p of this.particles) this.scene.remove(p.mesh);
    this.bins = [];
    this.enemies = [];
    this.particles = [];
    this.clickableMeshes = [];
    this._spawnAll();
  }

  update(dt, elapsed, playerPos, onPlayerHit, speedMult = 1.0) {
    // Animação das lixeiras (fumaça verde ou bounce ao coletar)
    for (const bin of this.bins) {
      if (!bin.collected) {
        bin.stinkGroup.children.forEach((puff, idx) => {
          puff.position.y = 1.2 + ((elapsed * 0.9 + idx * 0.35) % 1.1);
          puff.position.x = Math.sin(elapsed * 2.5 + idx) * 0.22;
        });
      } else if (bin.bounceTime > 0) {
        bin.bounceTime -= dt;
        const s = 1 + Math.sin(bin.bounceTime * Math.PI * 4) * 0.12;
        bin.group.scale.set(s, s, s);
        if (bin.bounceTime <= 0) bin.group.scale.set(1, 1, 1);
      }
    }

    // Atualização dos inimigos (Capivaras andando na horizontal X e vertical Z!)
    if (this.globalSoundCooldown > 0) this.globalSoundCooldown -= dt;
    for (const enemy of this.enemies) {
      if (enemy.state === 'alive') {
        enemy.dirChangeTimer -= dt;
        if (enemy.dirChangeTimer <= 0) {
          enemy.dirChangeTimer = 1.6 + Math.random() * 2.2;
          // Alterna entre andar mais na vertical (Z), diagonal ou horizontal (X)
          const speed = Math.hypot(enemy.vx, enemy.vz) || 2.3;
          const angle = Math.random() * Math.PI * 2;
          enemy.vx = Math.cos(angle) * speed;
          enemy.vz = Math.sin(angle) * speed * 0.85;
        }

        enemy.group.position.x += enemy.vx * speedMult * dt;
        enemy.group.position.z += enemy.vz * speedMult * dt;

        // Rebate suavemente nos limites da patrulha em X e nas bordas da rua em Z
        if (enemy.group.position.x > enemy.homeX + enemy.patrolRange) {
          enemy.group.position.x = enemy.homeX + enemy.patrolRange;
          enemy.vx = -Math.abs(enemy.vx);
        } else if (enemy.group.position.x < enemy.homeX - enemy.patrolRange) {
          enemy.group.position.x = enemy.homeX - enemy.patrolRange;
          enemy.vx = Math.abs(enemy.vx);
        }

        const minZ = WORLD.minZ + 0.35;
        const maxZ = WORLD.maxZ - 0.2;
        if (enemy.group.position.z > maxZ) {
          enemy.group.position.z = maxZ;
          enemy.vz = -Math.abs(enemy.vz);
        } else if (enemy.group.position.z < minZ) {
          enemy.group.position.z = minZ;
          enemy.vz = Math.abs(enemy.vz);
        }

        // Passo quadrúpede limpo e fluido nas 4 patas independentes (0% distorção!)
        const curSpeed = Math.hypot(enemy.vx, enemy.vz) * speedMult;
        enemy.walkCycle += curSpeed * dt * 4.5;
        if (enemy.capyRig) {
          const { legs, bodyGroup, headGroup, earL, earR } = enemy.capyRig;
          const swingA = Math.sin(enemy.walkCycle) * 0.58;
          const swingB = Math.sin(enemy.walkCycle + Math.PI) * 0.58;
          legs.frontLeft.rotation.x = swingA;
          legs.backRight.rotation.x = swingA;
          legs.frontRight.rotation.x = swingB;
          legs.backLeft.rotation.x = swingB;

          bodyGroup.position.y = 0.56 + Math.abs(Math.sin(enemy.walkCycle)) * 0.04;
          bodyGroup.rotation.z = Math.sin(enemy.walkCycle) * 0.06;
          headGroup.rotation.x = Math.sin(enemy.walkCycle * 2) * 0.05;
          earL.rotation.z = Math.sin(elapsed * 5 + enemy.phase) * 0.15;
          earR.rotation.z = -Math.sin(elapsed * 5 + enemy.phase) * 0.15;
        }

        const targetRot = Math.atan2(enemy.vx, enemy.vz);
        let diff = targetRot - enemy.visual.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        enemy.visual.rotation.y += diff * Math.min(1, dt * 8);

        // Som posicional de capivara andando (mais alto perto do Pirulito)
        enemy.soundTimer -= dt;
        const distPlayer = Math.hypot(enemy.group.position.x - playerPos.x, enemy.group.position.z - playerPos.z);
        if (this.sound && enemy.soundTimer <= 0 && this.globalSoundCooldown <= 0 && distPlayer < 16) {
          enemy.soundTimer = 4.2 + Math.random() * 3.8;
          this.globalSoundCooldown = 2.0;
          this.sound.playCapybaraSound(distPlayer);
        }

        // Colisão com o Pirulito (ignora se Pirulito pulou alto por cima!)
        const dx = Math.abs(enemy.group.position.x - playerPos.x);
        const dz = Math.abs(enemy.group.position.z - playerPos.z);
        if (dx < 0.85 && dz < 0.72 && playerPos.y < 0.95) {
          onPlayerHit(enemy);
        }
      } else if (enemy.state === 'angel') {
        enemy.stateTime += dt;
        // Empurrão inicial do chute antes de subir como anjo
        if (enemy.stateTime < 0.25) {
          enemy.group.position.x += enemy.knockbackX * dt;
          enemy.group.position.y += dt * 2.2;
        } else {
          enemy.group.position.y += dt * 4.5;
        }
        enemy.visual.rotation.y += dt * 5;
        if (enemy.stateTime > 1.8) {
          enemy.state = 'done';
          enemy.group.visible = false;
        }
      } else if (enemy.state === 'devil') {
        enemy.stateTime += dt;
        enemy.group.position.y -= dt * 3.8;
        enemy.visual.rotation.y -= dt * 6;
        if (enemy.stateTime > 1.2) {
          enemy.state = 'done';
          enemy.group.visible = false;
        }
      }
    }

    // Partículas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }
}
