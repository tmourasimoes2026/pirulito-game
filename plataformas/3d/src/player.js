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
    this.modelScale = 1;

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

    // Porrete preto acoplado diretamente na mão direita (para a tecla E base)
    this.batMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.036, 0.92, 8),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 })
    );
    this.batMesh.castShadow = true;
    this.batMesh.visible = false;
    if (this.rightHandBone) {
      const inv = 1 / (this.modelScale || 1);
      this.batMesh.scale.setScalar(inv);
      this.batMesh.position.set(0, 0.32 * inv, -0.05 * inv);
      this.batMesh.rotation.set(-Math.PI / 2, 0, 0);
      this.rightHandBone.add(this.batMesh);
    } else {
      this.batMesh.position.set(0.45, 1.15, 0.35);
      this.batMesh.rotation.z = -Math.PI / 3;
      this.visual.add(this.batMesh);
    }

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

  isUsingBat() {
    return Boolean(this.batMesh && this.batMesh.visible);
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
      this.batMesh.visible = true;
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
    this.batMesh.visible = false;
    this.facing = 1;
    this.visual.rotation.y = Math.PI / 2;
    this.visual.visible = true;
    this.playAnim('parado', 0.1);
  }

  update(dt, moveVec) {
    const moving = Math.hypot(moveVec.x, moveVec.z) > 0.08;
    const speedFactor = this.actionLockTimer > 0 ? 0.32 : 1.0;

    if (moving) {
      let mx = moveVec.x;
      let mz = moveVec.z;
      if (this.drunkTimer > 0) {
        this.drunkTimer -= dt;
        mz += Math.sin(performance.now() * 0.01) * 0.35;
      }
      this.root.position.x += mx * this.speedX * speedFactor * dt;
      this.root.position.z += mz * this.speedZ * speedFactor * dt;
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
        this.batMesh.visible = false;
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
  }
}
