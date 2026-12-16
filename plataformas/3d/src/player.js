import * as THREE from 'three';
import { WORLD } from './scene.js';

function createFallbackPirulito() {
  const g = new THREE.Group();
  const shirt = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.65, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65 })
  );
  shirt.position.y = 1.05;
  shirt.castShadow = true;
  g.add(shirt);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.7 })
  );
  head.position.y = 1.75;
  head.castShadow = true;
  g.add(head);

  const pants = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.32, 0.65, 10),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 })
  );
  pants.position.y = 0.42;
  pants.castShadow = true;
  g.add(pants);

  return g;
}

export class PirulitoPlayer {
  constructor(scene, pirulitoData) {
    this.root = new THREE.Group();
    this.root.position.set(2, 0, 0.4);
    scene.add(this.root);

    this.facing = 1;
    this.velY = 0;
    this.grounded = true;
    this.speedX = 7.6;
    this.speedZ = 4.8;
    this.jumpForce = 9.8;
    this.gravity = 26;

    this.minX = WORLD.minX;
    this.maxX = WORLD.gateX - 1.2; // Travado no portão até ganhar a chave!
    this.minZ = WORLD.minZ;
    this.maxZ = WORLD.maxZ;

    this.actionLockTimer = 0;
    this.lungeTimer = 0;
    this.lungeDir = 1;
    this.invulnTimer = 0;
    this.drunkTimer = 0;
    this.currentAnim = 'parado';
    this.mixer = null;
    this.actions = {};
    this.bones = {};
    this.boneNameMap = new Map();
    this.rightHandBone = null;
    this.leftHandBone = null;
    this.modelScale = 1;
    this.speedMultiplier = 1.0;

    // Auréola de proteção (5s de invulnerabilidade ao levar dano)
    this.halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.06, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xfacc15,
        emissiveIntensity: 0.8
      })
    );
    this.halo.rotation.x = Math.PI / 2;
    this.halo.position.y = 2.45;
    this.halo.visible = false;
    this.root.add(this.halo);

    // Modelo visual
    this.visual = new THREE.Group();
    this.root.add(this.visual);

    if (pirulitoData && pirulitoData.model) {
      const model = pirulitoData.model;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      if (size.y > 0.001) {
        this.modelScale = 2.05 / size.y;
        model.scale.multiplyScalar(this.modelScale);
      }
      const box2 = new THREE.Box3().setFromObject(model);
      const center = new THREE.Vector3();
      box2.getCenter(center);
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box2.min.y;

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
        if (child.isBone) {
          const clean = child.name.replace(/^mixamo(rig)?[:_]?/i, '').toLowerCase();
          if (!this.bones[clean]) this.bones[clean] = child;
          if (!this.boneNameMap.has(clean)) this.boneNameMap.set(clean, child.name);
          if (!this.rightHandBone && /righthand$/i.test(clean)) {
            this.rightHandBone = child;
          }
          if (!this.leftHandBone && /lefthand$/i.test(clean)) {
            this.leftHandBone = child;
          }
        }
      });

      this.visual.add(model);
      this.mixer = new THREE.AnimationMixer(model);

      for (const [name, clip] of Object.entries(pirulitoData.clips || {})) {
        if (!clip) continue;
        let finalClip = clip;
        if (name.startsWith('weapon_')) {
          const tracks = [];
          for (const tr of clip.tracks) {
            if (!tr.name.endsWith('.quaternion')) continue;
            const rawBone = tr.name.slice(0, -'.quaternion'.length);
            const clean = rawBone.replace(/^mixamo(rig)?[:_]?/i, '').replace(/_\d+$/, '').toLowerCase();
            const targetName = this.boneNameMap.get(clean);
            if (!targetName) continue;
            const cloned = tr.clone();
            cloned.name = `${targetName}.quaternion`;
            tracks.push(cloned);
          }
          if (tracks.length === 0) continue;
          finalClip = new THREE.AnimationClip(name, clip.duration, tracks);
        }
        const action = this.mixer.clipAction(finalClip);
        if (name === 'pular' || name === 'chute' || name === 'soco' || name.startsWith('weapon_')) {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          if (name.startsWith('weapon_')) action.timeScale = 1.45;
        }
        this.actions[name] = action;
      }

      if (this.actions.parado) {
        this.actions.parado.play();
      }
    } else {
      this.visual.add(createFallbackPirulito());
    }

    // Porrete preto: fica no espaço de player.visual (+Z = frente) mas cola frame a frame na posição do osso RightHand!
    this.batPivot = new THREE.Group();
    this.batPivot.visible = false;
    this.batMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.036, 0.96, 8),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 })
    );
    this.batMesh.castShadow = true;
    // Cabo na origem (palma da mão) e haste apontando para +Z (frente) e levemente para cima!
    this.batMesh.rotation.x = Math.PI / 2 - 0.35;
    this.batMesh.position.set(0, 0.16, 0.42);
    this.batPivot.add(this.batMesh);
    this.visual.add(this.batPivot);
    this._handWorldTmp = new THREE.Vector3();
    this._handQuatTmp = new THREE.Quaternion();
    this._visQuatTmp = new THREE.Quaternion();
    this._restHandQuatInv = null;

    // Anel de estrelinhas/bolhas tontas 3D quando o Pirulito está bêbado (Pinga da Caveira / Cigarro)
    this.drunkRing = new THREE.Group();
    this.drunkRing.position.set(0, 2.32, 0);
    this.drunkRing.visible = false;
    const starColors = [0xfacc15, 0xa855f7, 0x38bdf8, 0x4ade80];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: starColors[i],
          emissive: starColors[i],
          emissiveIntensity: 0.75
        })
      );
      star.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
      this.drunkRing.add(star);
    }
    this.root.add(this.drunkRing);

    // Animação 3D de consumir Coxinha ou Pinga da Caveira no balcão do Bar
    this.consumePivot = new THREE.Group();
    this.consumePivot.visible = false;
    this.visual.add(this.consumePivot);
    this.consumeAnim = null;
    this.consumeParticles = [];
    this.scene = scene;

    // Chave Dourada 3D na mão esquerda (visível ao coletar a 15ª lixeira!)
    this.keyPivot = new THREE.Group();
    this.keyPivot.visible = false;
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.2
    });
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 16), goldMat);
    const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), goldMat);
    keyShaft.rotation.x = Math.PI / 2;
    keyShaft.position.z = 0.24;
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.045), goldMat);
    tooth1.position.set(0, -0.055, 0.32);
    const tooth2 = tooth1.clone();
    tooth2.position.set(0, -0.045, 0.39);
    this.keyPivot.add(keyRing, keyShaft, tooth1, tooth2);
    this.visual.add(this.keyPivot);

    // Acessórios vestíveis da Loja Prateleira 2 (Boné Amarelo / Capacete / Óculos)
    this.accessoryGroup = new THREE.Group();
    this.accessoryGroup.position.set(0, 1.88, 0);
    this.visual.add(this.accessoryGroup);

    this.visual.rotation.y = Math.PI / 2;
  }

  setBounds({ minX, maxX, minZ, maxZ }) {
    if (minX !== undefined) this.minX = minX;
    if (maxX !== undefined) this.maxX = maxX;
    if (minZ !== undefined) this.minZ = minZ;
    if (maxZ !== undefined) this.maxZ = maxZ;
  }

  playAnim(name, fade = 0.12) {
    if (!this.actions[name]) return;
    const isOneShot = name === 'chute' || name === 'soco' || name === 'pular' || name.startsWith('weapon_');
    if (this.currentAnim === name && !isOneShot) return;

    const prev = this.actions[this.currentAnim];
    const next = this.actions[name];
    next.reset();
    next.fadeIn(fade);
    next.play();
    if (prev && prev !== next) {
      prev.fadeOut(fade);
    }
    this.currentAnim = name;
  }

  jump() {
    if (!this.grounded) return false;
    this.grounded = false;
    this.velY = this.jumpForce;
    this.playAnim('pular', 0.08);
    return true;
  }

  getRightHandLocalPos(outVec) {
    if (this.rightHandBone) {
      this.rightHandBone.getWorldPosition(this._handWorldTmp);
      outVec.copy(this._handWorldTmp);
      this.visual.worldToLocal(outVec);
      return outVec;
    }
    return outVec.set(0.45, 1.12, 0.36);
  }

  getLeftHandLocalPos(outVec) {
    if (this.leftHandBone) {
      this.leftHandBone.getWorldPosition(this._handWorldTmp);
      outVec.copy(this._handWorldTmp);
      this.visual.worldToLocal(outVec);
      return outVec;
    }
    return outVec.set(-0.45, 1.12, 0.36);
  }

  getRightHandLocalDeltaQuat(outQuat) {
    if (!this.rightHandBone) {
      return outQuat.identity();
    }
    this.rightHandBone.getWorldQuaternion(this._handQuatTmp);
    this.visual.getWorldQuaternion(this._visQuatTmp);
    this._visQuatTmp.invert();
    // Rotação da mão direita no espaço local de player.visual
    outQuat.copy(this._visQuatTmp).multiply(this._handQuatTmp);
    if (!this._restHandQuatInv) {
      this._restHandQuatInv = outQuat.clone().invert();
    }
    outQuat.multiply(this._restHandQuatInv);
    return outQuat;
  }

  triggerConsume(kind) {
    while (this.consumePivot.children.length > 0) {
      this.consumePivot.remove(this.consumePivot.children[0]);
    }
    if (kind === 'coxinha') {
      const cox = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 })
      );
      cox.position.y = 0.08;
      const base = new THREE.Mesh(
        new THREE.SphereGeometry(0.105, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 })
      );
      base.position.y = -0.02;
      this.consumePivot.add(cox, base);
      this.consumeAnim = { kind: 'coxinha', timer: 0, duration: 1.45, spawnedFx: false };
    } else {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.075, 0.28, 10),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.3, metalness: 0.2 })
      );
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.04, 0.12, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.3 })
      );
      neck.position.y = 0.19;
      const cork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.04, 8),
        new THREE.MeshStandardMaterial({ color: 0xfacc15 })
      );
      cork.position.y = 0.26;
      this.consumePivot.add(bottle, neck, cork);
      this.consumeAnim = { kind: 'pinga', timer: 0, duration: 1.55, spawnedFx: false };
      this.drunkTimer = 12;
    }
    this.consumePivot.visible = true;
    this.actionLockTimer = Math.max(this.actionLockTimer, 0.4);
  }

  _spawnConsumeParticles(color, count = 6) {
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 6, 6),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
      );
      p.position.set(
        this.root.position.x + (Math.random() - 0.5) * 0.9,
        1.55 + Math.random() * 0.4,
        this.root.position.z + (Math.random() - 0.5) * 0.6
      );
      this.scene.add(p);
      this.consumeParticles.push({ mesh: p, life: 0.9, maxLife: 0.9, vy: 1.1 + Math.random() * 0.6 });
    }
  }

  setHoldingKey(flag) {
    this.keyPivot.visible = Boolean(flag);
  }

  equipAccessory(itemId) {
    if (itemId === 'rollerSkates') {
      this.speedMultiplier = Math.max(this.speedMultiplier, 1.35);
      return;
    }
    if (itemId === 'electricScooter') {
      this.speedMultiplier = 1.65;
      return;
    }
    while (this.accessoryGroup.children.length > 0) {
      this.accessoryGroup.remove(this.accessoryGroup.children[0]);
    }
    if (itemId === 'yellowCap') {
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.29, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 })
      );
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.25), new THREE.MeshStandardMaterial({ color: 0xeab308 }));
      brim.position.set(0, -0.02, 0.25);
      this.accessoryGroup.add(cap, brim);
    } else if (itemId === 'motoHelmet') {
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4, roughness: 0.25 })
      );
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.14), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.15 }));
      visor.position.set(0, -0.02, 0.28);
      this.accessoryGroup.add(helm, visor);
    } else if (itemId === 'sunglasses') {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.11, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.7, roughness: 0.2 })
      );
      frame.position.set(0, -0.22, 0.32);
      this.accessoryGroup.add(frame);
    } else if (itemId === 'hawaiianShirt') {
      const lei = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.055, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.6 })
      );
      lei.rotation.x = Math.PI / 2;
      lei.position.set(0, -0.52, 0.04);
      this.accessoryGroup.add(lei);
    }
  }

  isUsingBat() {
    return Boolean(this.batPivot && this.batPivot.visible);
  }

  triggerWeaponAnim(type) {
    const map = {
      swing: 'weapon_slash',
      thrust: 'weapon_thrust',
      slam: 'weapon_hammer',
      revolver: 'weapon_shoot',
      missile: 'weapon_shoot',
      throw: 'weapon_throw',
      snack: 'weapon_throw',
      boomerang: 'weapon_throw'
    };
    const clipName = map[type] || 'soco';
    const act = this.actions[clipName];
    const dur = act ? Math.min(0.68, act.getClip().duration / (act.timeScale || 1)) : 0.4;
    this.actionLockTimer = dur;
    this.playAnim(act ? clipName : 'soco', 0.06);
  }

  triggerAttack(type) {
    if (type === 'kick') {
      this.actionLockTimer = 0.46;
      this.lungeTimer = 0.24;
      this.lungeDir = this.facing;
      this.playAnim('chute', 0.05);
    } else if (type === 'bat') {
      this.batPivot.visible = true;
      const act = this.actions.weapon_slash;
      this.actionLockTimer = act ? Math.min(0.55, act.getClip().duration / (act.timeScale || 1)) : 0.4;
      this.playAnim(act ? 'weapon_slash' : 'soco', 0.05);
    } else if (type === 'hand') {
      this.actionLockTimer = 0.28;
      this.playAnim('soco', 0.06);
    }
  }

  damage(immortal = false) {
    if (immortal || this.invulnTimer > 0) return false;
    this.invulnTimer = 5.0;
    this.halo.visible = true;
    return true;
  }

  reset() {
    this.root.position.set(2, 0, 0.4);
    this.minX = WORLD.minX;
    this.maxX = WORLD.gateX - 1.2;
    this.minZ = WORLD.minZ;
    this.maxZ = WORLD.maxZ;
    this.velY = 0;
    this.grounded = true;
    this.invulnTimer = 0;
    this.drunkTimer = 0;
    this.actionLockTimer = 0;
    this.lungeTimer = 0;
    this.halo.visible = false;
    this.drunkRing.visible = false;
    this.consumePivot.visible = false;
    this.consumeAnim = null;
    for (const p of this.consumeParticles) this.scene.remove(p.mesh);
    this.consumeParticles = [];
    this.batPivot.visible = false;
    this.keyPivot.visible = false;
    this.speedMultiplier = 1.0;
    while (this.accessoryGroup.children.length > 0) {
      this.accessoryGroup.remove(this.accessoryGroup.children[0]);
    }
    this.facing = 1;
    this.visual.rotation.set(0, Math.PI / 2, 0);
    this.visual.visible = true;
    this.playAnim('parado', 0.1);
  }

  update(dt, moveVec) {
    const moving = Math.hypot(moveVec.x, moveVec.z) > 0.08;
    const speedFactor = this.actionLockTimer > 0 ? 0.32 : 1.0;

    if (this.drunkTimer > 0) {
      this.drunkTimer = Math.max(0, this.drunkTimer - dt);
      const tNow = performance.now() * 0.006;
      this.drunkRing.visible = true;
      this.drunkRing.rotation.y += dt * 4.2;
      this.drunkRing.position.y = 2.3 + Math.sin(tNow * 1.4) * 0.07;
      this.visual.rotation.z = Math.sin(tNow) * 0.14;
    } else {
      this.drunkRing.visible = false;
      this.visual.rotation.z *= Math.max(0, 1 - dt * 8);
    }

    if (moving) {
      let mx = moveVec.x;
      let mz = moveVec.z;
      if (this.drunkTimer > 0) {
        mz += Math.sin(performance.now() * 0.0085) * 0.45;
      }
      this.root.position.x += mx * this.speedX * this.speedMultiplier * speedFactor * dt;
      this.root.position.z += mz * this.speedZ * this.speedMultiplier * speedFactor * dt;
      if (Math.abs(moveVec.x) > 0.1) {
        this.facing = moveVec.x >= 0 ? 1 : -1;
      }
    }

    // Avanço do chute (lunge ~0.78m total em 0.24s)
    if (this.lungeTimer > 0) {
      this.lungeTimer -= dt;
      this.root.position.x += this.lungeDir * 3.25 * dt;
    }

    this.root.position.x = THREE.MathUtils.clamp(this.root.position.x, this.minX, this.maxX);
    this.root.position.z = THREE.MathUtils.clamp(this.root.position.z, this.minZ, this.maxZ);

    const targetRotY = moving
      ? Math.atan2(moveVec.x, moveVec.z)
      : this.facing >= 0
        ? Math.PI / 2
        : -Math.PI / 2;
    let diff = targetRotY - this.visual.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.visual.rotation.y += diff * Math.min(1, dt * 14);

    if (!this.grounded) {
      this.velY -= this.gravity * dt;
      this.root.position.y += this.velY * dt;
      if (this.root.position.y <= 0) {
        this.root.position.y = 0;
        this.velY = 0;
        this.grounded = true;
      }
    }

    if (this.actionLockTimer > 0) {
      this.actionLockTimer -= dt;
      if (this.actionLockTimer <= 0) {
        this.batPivot.visible = false;
      }
    } else if (this.grounded) {
      this.playAnim(moving ? 'andar' : 'parado', 0.14);
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
      this.halo.rotation.z += dt * 4;
      this.visual.visible = Math.floor(this.invulnTimer * 14) % 2 === 0;
      if (this.invulnTimer <= 0) {
        this.invulnTimer = 0;
        this.halo.visible = false;
        this.visual.visible = true;
      }
    }

    if (this.mixer) {
      this.mixer.update(dt);
    }
    // Garante matrizes dos ossos 100% atualizadas neste frame antes de colar armas/chave!
    this.visual.updateMatrixWorld(true);

    // Animação 3D de comer Coxinha ou virar Pinga da Caveira levando à boca
    if (this.consumeAnim) {
      this.consumeAnim.timer += dt;
      const p = Math.min(1, this.consumeAnim.timer / this.consumeAnim.duration);
      const lift = p < 0.25 ? p / 0.25 : p > 0.8 ? (1 - p) / 0.2 : 1;
      if (this.consumeAnim.kind === 'coxinha') {
        const chew = Math.sin(p * Math.PI * 6) * 0.05;
        this.consumePivot.position.set(0.18 * (1 - lift * 0.7), 1.05 + lift * 0.56 + chew, 0.38);
        this.consumePivot.rotation.set(-0.4 * lift, 0, 0.25);
        this.visual.rotation.x = -0.05 * lift;
        if (p > 0.45 && !this.consumeAnim.spawnedFx) {
          this.consumeAnim.spawnedFx = true;
          this._spawnConsumeParticles(0x4ade80, 7);
        }
      } else {
        this.consumePivot.position.set(0.12 * (1 - lift * 0.8), 1.08 + lift * 0.6, 0.36);
        this.consumePivot.rotation.set(-1.35 * lift, 0, 0);
        this.visual.rotation.x = -0.22 * lift;
        if (p > 0.5 && !this.consumeAnim.spawnedFx) {
          this.consumeAnim.spawnedFx = true;
          this._spawnConsumeParticles(0xa855f7, 8);
        }
      }
      if (p >= 1) {
        this.consumeAnim = null;
        this.consumePivot.visible = false;
        this.visual.rotation.x = 0;
      }
    } else if (Math.abs(this.visual.rotation.x) > 0.001) {
      this.visual.rotation.x *= Math.max(0, 1 - dt * 8);
    }

    for (let i = this.consumeParticles.length - 1; i >= 0; i--) {
      const fx = this.consumeParticles[i];
      fx.life -= dt;
      fx.mesh.position.y += fx.vy * dt;
      fx.mesh.material.opacity = Math.max(0, fx.life / fx.maxLife);
      if (fx.life <= 0) {
        this.scene.remove(fx.mesh);
        this.consumeParticles.splice(i, 1);
      }
    }

    // Cola a Chave Dourada 3D na mão esquerda enquanto o Pirulito carrega a chave do portão!
    if (this.keyPivot.visible) {
      this.getLeftHandLocalPos(this.keyPivot.position);
      this.keyPivot.rotation.set(0, 0, Math.sin(performance.now() * 0.006) * 0.25);
    }

    // Cola o Porrete Preto na posição real da palma da mão direita, mantendo sempre apontado à frente (+Z)
    if (this.batPivot.visible) {
      this.getRightHandLocalPos(this.batPivot.position);
      const t = Math.max(0, Math.min(1, 1 - this.actionLockTimer / 0.45));
      this.batPivot.rotation.set(-0.4 + Math.sin(t * Math.PI) * 1.15, -0.45 + t * 0.9, 0);
    }
  }
}
