import * as THREE from 'three';
import { WORLD } from './scene.js';

function createSpeechSprite(name, lines) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(12, 10, 616, 152, 22);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(300, 160);
  ctx.lineTo(320, 192);
  ctx.lineTo(340, 160);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 320, 42);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px Segoe UI, sans-serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 320, 78 + idx * 30);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(4.6, 1.44, 1);
  return sprite;
}

function buildPedroMesh() {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdba57e, roughness: 0.72 });
  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.65 });

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.75, 10), pantsMat);
  legL.position.set(-0.14, 0.42, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.14;
  root.add(legL, legR);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.5, 6, 12), uniformMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  root.add(torso);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.44, 4, 8), uniformMat);
  armL.position.set(-0.38, 1.12, 0);
  const armR = armL.clone();
  armR.position.x = 0.38;
  root.add(armL, armR);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), skinMat);
  head.position.y = 1.8;
  head.castShadow = true;
  root.add(head);

  // Boné de zelador
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
  cap.position.y = 1.86;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.24), capMat);
  visor.position.set(0, 1.84, 0.24);
  root.add(cap, visor);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeL.position.set(-0.09, 1.82, 0.24);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  root.add(eyeL, eyeR);

  return { root, legL, legR, armL, armR };
}

export class EndgameManager {
  constructor(scene, sound) {
    this.scene = scene;
    this.sound = sound;

    this.hasKey = false;
    this.unlockingAnim = null;
    this.gateOpened = false;
    this.gateOpenProgress = 0;
    this.portalTriggered = false;
    this.pedroState = null;
    this.lockSparks = [];

    this._buildIronGate();
    this._buildPortal();
    this._buildPedro();
  }

  _buildIronGate() {
    this.gateGroup = new THREE.Group();
    this.gateGroup.position.set(WORLD.gateX, 0, 0.8);
    this.scene.add(this.gateGroup);

    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.38 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });

    // Colunas laterais do portão
    const postBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.6, 0.55), postMat);
    postBack.position.set(0, 1.8, -3.5);
    postBack.castShadow = true;
    const postFront = postBack.clone();
    postFront.position.z = 3.2;
    this.gateGroup.add(postBack, postFront);

    // Arco superior do portão
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 7.2), postMat);
    arch.position.set(0, 3.65, -0.15);
    arch.castShadow = true;
    this.gateGroup.add(arch);

    // Folhas do portão (pivô nas colunas para abrir em 3D!)
    const makeLeaf = (pivotZ, dirZ) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, 0, pivotZ);
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.2), ironMat);
      railTop.position.set(0, 2.8, dirZ * 1.6);
      const railBot = railTop.clone();
      railBot.position.y = 0.45;
      pivot.add(railTop, railBot);
      for (let b = 0; b < 8; b++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 6), ironMat);
        bar.position.set(0, 1.6, dirZ * (0.3 + b * 0.38));
        bar.castShadow = true;
        pivot.add(bar);
      }
      return pivot;
    };

    this.leafBack = makeLeaf(-3.2, 1);
    this.leafFront = makeLeaf(2.9, -1);
    this.gateGroup.add(this.leafBack, this.leafFront);

    // Cadeado Dourado 3D no centro do portão
    this.padlock = new THREE.Group();
    const lockBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.58, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25, emissive: 0xca8a04, emissiveIntensity: 0.25 })
    );
    lockBody.castShadow = true;
    const shackle = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.055, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    shackle.rotation.y = Math.PI / 2;
    shackle.position.y = 0.32;
    this.padlockShackle = shackle;
    this.padlock.add(lockBody, shackle);
    this.padlock.position.set(-0.22, 1.55, -0.15);
    this.gateGroup.add(this.padlock);

    this.lockKey = new THREE.Group();
    const kGold = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.2
    });
    const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), kGold);
    const kShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), kGold);
    kShaft.rotation.z = Math.PI / 2;
    kShaft.position.x = 0.26;
    this.lockKey.add(kRing, kShaft);
    this.lockKey.visible = false;
    this.gateGroup.add(this.lockKey);
  }

  _buildPortal() {
    this.portalGroup = new THREE.Group();
    this.portalGroup.position.set(WORLD.portalX, 1.85, 0.3);
    this.scene.add(this.portalGroup);

    const outerMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.85,
      roughness: 0.2
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.0,
      roughness: 0.15
    });

    this.portalRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 12, 32), outerMat);
    this.portalRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.1, 10, 28), innerMat);
    const core = new THREE.Mesh(
      new THREE.CircleGeometry(1.02, 24),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    this.portalLight = new THREE.PointLight(0x38bdf8, 2.2, 10);
    this.portalGroup.add(this.portalRing1, this.portalRing2, core, this.portalLight);
  }

  _buildPedro() {
    this.pedro = buildPedroMesh();
    this.pedro.root.visible = false;
    this.scene.add(this.pedro.root);
    this.pedroSpeech = null;
  }

  grantKey() {
    this.hasKey = true;
  }

  _spawnLockSparks() {
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.1, 0),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 1 })
      );
      m.position.set(WORLD.gateX - 0.3, 1.55, 0.65);
      this.scene.add(m);
      this.lockSparks.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 4.5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4.5),
        life: 0.75,
        maxLife: 0.75
      });
    }
  }

  tryOpenGate(player, onUnlocked) {
    if (this.gateOpened || this.unlockingAnim || !this.hasKey) return false;
    if (player.root.position.x >= WORLD.gateX - 2.6) {
      player.facing = 1;
      player.setHoldingKey(false);
      player.triggerAttack('hand');
      this.lockKey.visible = true;
      this.lockKey.position.set(-1.35, 1.55, -0.15);
      this.lockKey.rotation.set(0, 0, 0);
      this.sound.playSfxFile('sfx-cadeado', 0.8);
      this.unlockingAnim = { timer: 0, sparked: false, onUnlocked };
      return true;
    }
    return false;
  }

  startPedroCutscene(playerPos, onComplete) {
    if (this.portalTriggered) return;
    this.portalTriggered = true;
    this.sound.playSfxFile('sfx-portal', 0.7);

    this.pedro.root.visible = true;
    this.pedro.root.position.set(playerPos.x + 8.5, 0, playerPos.z);
    this.pedro.root.rotation.y = -Math.PI / 2;

    this.pedroState = {
      phase: 'walking',
      targetX: playerPos.x + 2.4,
      talkTimer: 8.5,
      onComplete
    };
  }

  reset() {
    this.hasKey = false;
    this.unlockingAnim = null;
    this.gateOpened = false;
    this.gateOpenProgress = 0;
    this.portalTriggered = false;
    this.pedroState = null;

    this.leafBack.rotation.y = 0;
    this.leafFront.rotation.y = 0;
    this.padlock.visible = true;
    this.padlock.position.set(-0.22, 1.55, -0.15);
    this.padlockShackle.position.y = 0.32;
    this.padlockShackle.rotation.z = 0;
    this.lockKey.visible = false;
    this.pedro.root.visible = false;
    if (this.pedroSpeech) {
      this.pedro.root.remove(this.pedroSpeech);
      this.pedroSpeech = null;
    }
  }

  update(dt, elapsed, playerPos) {
    if (this.unlockingAnim) {
      this.unlockingAnim.timer += dt;
      const t = this.unlockingAnim.timer;
      if (t < 0.42) {
        const p = t / 0.42;
        this.lockKey.position.x = -1.35 + p * 0.78;
      } else if (t < 0.85) {
        const p = (t - 0.42) / 0.43;
        this.lockKey.position.x = -0.57;
        this.lockKey.rotation.x = p * (Math.PI * 0.65);
        this.padlockShackle.position.y = 0.32 + p * 0.16;
        this.padlockShackle.rotation.z = p * 0.5;
        if (!this.unlockingAnim.sparked) {
          this.unlockingAnim.sparked = true;
          this._spawnLockSparks();
        }
      } else {
        this.lockKey.visible = false;
        this.gateOpened = true;
        const cb = this.unlockingAnim.onUnlocked;
        this.unlockingAnim = null;
        if (cb) cb();
      }
    }

    for (let i = this.lockSparks.length - 1; i >= 0; i--) {
      const s = this.lockSparks[i];
      s.life -= dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.material.opacity = Math.max(0, s.life / s.maxLife);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        this.lockSparks.splice(i, 1);
      }
    }
    // Abertura animada do Portão e queda do cadeado
    if (this.gateOpened && this.gateOpenProgress < 1) {
      this.gateOpenProgress = Math.min(1, this.gateOpenProgress + dt * 1.6);
      this.leafBack.rotation.y = -this.gateOpenProgress * (Math.PI * 0.52);
      this.leafFront.rotation.y = this.gateOpenProgress * (Math.PI * 0.52);
      this.padlock.position.y -= dt * 4.5;
      if (this.padlock.position.y < 0.2) this.padlock.visible = false;
    } else if (!this.gateOpened) {
      // Balanço sutil no cadeado dourado
      this.padlock.rotation.z = Math.sin(elapsed * 2.6) * 0.08;
    }

    // Animação do Portal Dimensional 3D
    this.portalRing1.rotation.z += dt * 1.8;
    this.portalRing2.rotation.z -= dt * 2.8;
    this.portalRing2.rotation.x = Math.sin(elapsed * 2) * 0.35;
    this.portalGroup.position.y = 1.85 + Math.sin(elapsed * 2.4) * 0.14;

    // Cutscene 3D do Zelador Pedro
    if (this.pedroState) {
      if (this.pedroState.phase === 'walking') {
        this.pedro.root.position.x -= dt * 3.8;
        const step = Math.sin(elapsed * 12) * 0.45;
        this.pedro.legL.rotation.x = step;
        this.pedro.legR.rotation.x = -step;
        if (this.pedro.root.position.x <= this.pedroState.targetX) {
          this.pedro.root.position.x = this.pedroState.targetX;
          this.pedro.legL.rotation.x = 0;
          this.pedro.legR.rotation.x = 0;
          this.pedroState.phase = 'talking';

          this.pedroSpeech = createSpeechSprite('Zelador Pedro', [
            'Oi, eu sou o Pedro, o zelador!',
            'A próxima fase será em uma rua super perigosa',
            '— tem que tomar muito cuidado da carteira!'
          ]);
          this.pedroSpeech.position.set(0, 3.1, 0);
          this.pedro.root.add(this.pedroSpeech);

          this.sound.playVoice('pedro-fase1', (dur) => {
            if (this.pedroState) this.pedroState.talkTimer = Math.max(2.5, dur + 0.6);
          });
        }
      } else if (this.pedroState.phase === 'talking') {
        this.pedro.armR.rotation.x = -0.8 + Math.sin(elapsed * 8) * 0.25;
        this.pedroState.talkTimer -= dt;
        if (this.pedroState.talkTimer <= 0) {
          const cb = this.pedroState.onComplete;
          this.pedroState = null;
          if (cb) cb();
        }
      }
    }

    // Checa entrada no Portal
    if (this.gateOpened && !this.portalTriggered) {
      const d = Math.hypot(playerPos.x - WORLD.portalX, playerPos.z - 0.3);
      if (d < 1.9) {
        return 'enterPortal';
      }
    }
    return null;
  }
}
