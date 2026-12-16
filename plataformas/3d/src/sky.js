import * as THREE from 'three';
import { normalizeModelHeight } from './scene.js';

function createFallbackAirplane() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 2.2, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  body.rotation.z = Math.PI / 2;
  g.add(body);

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.1, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  g.add(wing);

  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.9, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 })
  );
  tail.position.set(-1.35, 0.45, 0);
  g.add(tail);
  return g;
}

function createBird() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat);
  g.add(body);

  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.42), mat);
  wingL.position.set(0, 0.02, -0.22);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.42), mat);
  wingR.position.set(0, 0.02, 0.22);
  g.add(wingL, wingR);

  return { group: g, wingL, wingR };
}

export class SkyManager {
  constructor(scene, models, sound) {
    this.scene = scene;
    this.sound = sound;

    // Avião 3D (passa a cada 16s e pode ser abatido por armas!)
    this.planeGroup = new THREE.Group();
    if (models.aviao) {
      const clone = models.aviao.clone(true);
      normalizeModelHeight(clone, 1.9);
      this.planeGroup.add(clone);
    } else {
      this.planeGroup.add(createFallbackAirplane());
    }
    this.planeGroup.position.set(-40, 9.8, -9.5);
    scene.add(this.planeGroup);

    this.planeDestroyed = false;
    this.planeFalling = false;
    this.planeVel = new THREE.Vector3();
    this.lastPlaneCycle = -1;

    // Pássaros 3D voando
    this.birds = [];
    for (let i = 0; i < 6; i++) {
      const b = createBird();
      b.group.position.set(10 + i * 18, 7.2 + (i % 3) * 1.1, -6 - (i % 4) * 2.2);
      scene.add(b.group);
      this.birds.push({
        ...b,
        speed: 3.4 + (i % 3) * 0.9,
        phase: i * 1.3
      });
    }

    // Cometa / Estrela cadente 3D
    this.comet = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    this.comet.visible = false;
    scene.add(this.comet);
    this.lastCometCycle = -1;

    this.smokeParticles = [];
  }

  _spawnSmoke(pos, fire = false) {
    const mat = new THREE.MeshBasicMaterial({
      color: fire ? (Math.random() > 0.5 ? 0xf97316 : 0xfacc15) : 0x475569,
      transparent: true,
      opacity: 0.85
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(fire ? 0.32 : 0.42, 8, 6), mat);
    m.position.copy(pos);
    this.scene.add(m);
    this.smokeParticles.push({ mesh: m, life: 0.75, maxLife: 0.75 });
  }

  checkProjectileHit(projPos) {
    if (this.planeDestroyed || this.planeFalling || !this.planeGroup.visible) return false;
    const dist = projPos.distanceTo(this.planeGroup.position);
    if (dist < 2.6) {
      this.planeFalling = true;
      this.planeVel.set(6.5, -2.5, 1.5);
      this.sound.explosion();
      return true;
    }
    return false;
  }

  reset() {
    this.planeDestroyed = false;
    this.planeFalling = false;
    this.planeGroup.visible = true;
    this.planeGroup.rotation.set(0, 0, 0);
    this.lastPlaneCycle = -1;
    this.lastCometCycle = -1;
  }

  update(dt, elapsed, playerX) {
    // Ciclo do Avião (a cada 16s cruza o céu na frente do jogador)
    if (this.planeFalling) {
      this.planeVel.y -= 9.8 * dt;
      this.planeGroup.position.addScaledVector(this.planeVel, dt);
      this.planeGroup.rotation.z -= dt * 2.2;
      this.planeGroup.rotation.x += dt * 1.8;
      this._spawnSmoke(this.planeGroup.position, true);
      if (this.planeGroup.position.y <= 0.4) {
        this.planeFalling = false;
        this.planeDestroyed = true;
        this.planeGroup.visible = false;
        this.sound.explosion();
        for (let i = 0; i < 8; i++) this._spawnSmoke(this.planeGroup.position, true);
      }
    } else if (!this.planeDestroyed) {
      const cycleIdx = Math.floor(elapsed / 16);
      const t = (elapsed % 16) / 10;
      if (t < 1) {
        this.planeGroup.visible = true;
        this.planeGroup.position.set(
          playerX - 24 + t * 52,
          9.6 + Math.sin(elapsed * 1.6) * 0.35,
          -9.5
        );
        this.planeGroup.rotation.set(0, Math.PI / 2, Math.sin(elapsed * 2) * 0.06);
        if (cycleIdx !== this.lastPlaneCycle && t > 0.08) {
          this.lastPlaneCycle = cycleIdx;
          this.sound.playSfxFile('sfx-aviao', 0.35);
        }
      } else {
        this.planeGroup.visible = false;
      }
    }

    // Pássaros batendo asas
    for (const b of this.birds) {
      b.group.position.x += b.speed * dt;
      b.group.position.y += Math.sin(elapsed * 2.5 + b.phase) * dt * 0.4;
      const flap = Math.sin(elapsed * 14 + b.phase) * 0.65;
      b.wingL.rotation.x = flap;
      b.wingR.rotation.x = -flap;
      if (b.group.position.x > playerX + 35) {
        b.group.position.x = playerX - 32;
      }
    }

    // Cometa ocasional (a cada 26s)
    const cometCycle = Math.floor(elapsed / 26);
    const ct = (elapsed % 26) / 2.2;
    if (ct < 1 && elapsed > 6) {
      this.comet.visible = true;
      this.comet.position.set(playerX + 26 - ct * 56, 13.5 - ct * 4.5, -16);
      this._spawnSmoke(this.comet.position, true);
      if (cometCycle !== this.lastCometCycle) {
        this.lastCometCycle = cometCycle;
        this.sound.playSfxFile('sfx-cometa', 0.35);
      }
    } else {
      this.comet.visible = false;
    }

    // Fumaça / fogo do avião e cometa
    for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
      const p = this.smokeParticles[i];
      p.life -= dt;
      p.mesh.position.y += dt * 1.2;
      p.mesh.scale.multiplyScalar(1 + dt * 0.8);
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.smokeParticles.splice(i, 1);
      }
    }
  }
}
