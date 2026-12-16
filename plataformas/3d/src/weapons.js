import * as THREE from 'three';
import { normalizeModelHeight } from './scene.js';

// Catálogo oficial com preços e regras exatas do 2D (src/client/game/engine.js)
export const WEAPON_CATALOG = {
  poolCue: {
    id: 'poolCue',
    name: 'Taco de Sinuca',
    icon: '🎱',
    type: 'thrust',
    range: 5.2,
    infinite: true,
    price: 0,
    shopShelf: null,
    source: 'Segredo: Dorivaa (Casa 1, 5 cliques)'
  },
  grenade: {
    id: 'grenade',
    name: 'Granada',
    icon: '💣',
    type: 'throw',
    ammoDefault: 3,
    price: 0,
    shopShelf: null,
    source: 'Segredo: Mario (Casa 10, 3 cliques)'
  },
  warTank: {
    id: 'warTank',
    name: 'Tanque de Guerra',
    icon: '🪖',
    type: 'missile',
    ammoDefault: 5,
    price: 0,
    shopShelf: null,
    source: 'Segredo: Hiago (Casa 30, 5 cliques)'
  },
  revolver38: {
    id: 'revolver38',
    name: 'Revólver .38',
    icon: '🔫',
    type: 'revolver',
    ammoDefault: 40,
    price: 25,
    shopShelf: 3,
    source: 'Bar do Mazola (25 🪙)'
  },
  baseballBat: {
    id: 'baseballBat',
    name: 'Taco de Baseball',
    icon: '⚾',
    type: 'swing',
    range: 4.3,
    infinite: true,
    price: 25,
    shopShelf: 3,
    source: 'Bar do Mazola (25 🪙)'
  },
  captainShield: {
    id: 'captainShield',
    name: 'Escudo do Capitão',
    icon: '🛡️',
    type: 'boomerang',
    infinite: true,
    price: 30,
    shopShelf: 3,
    source: 'Bar do Mazola (30 🪙)'
  },
  thorHammer: {
    id: 'thorHammer',
    name: 'Marreta do Thor',
    icon: '🔨',
    type: 'slam',
    range: 5.8,
    infinite: true,
    price: 35,
    shopShelf: 3,
    source: 'Bar do Mazola (35 🪙)'
  },
  natoCaramelSnack: {
    id: 'natoCaramelSnack',
    name: 'Salgadinho do Nato',
    icon: '🍿',
    type: 'snack',
    ammoDefault: 10,
    price: 20,
    shopShelf: 3,
    source: 'Bar do Mazola (20 🪙)'
  }
};

// Offsets calibrados no espaço limpo de player.visual (+Z = SEMPRE à frente do Pirulito, +Y = cima!)
const HAND_TRANSFORMS = {
  poolCue: { pos: [0, 0.04, 0.08], rot: [Math.PI / 2 - 0.14, 0, 0], height: 1.85 },
  baseballBat: { pos: [0, 0.06, 0.08], rot: [Math.PI / 2 - 0.55, 0, 0.12], height: 1.15 },
  captainShield: { pos: [0.1, 0.02, 0.16], rot: [0, 0, 0], height: 0.85 },
  thorHammer: { pos: [0, 0.06, 0.1], rot: [Math.PI / 2 - 0.45, 0, 0], height: 0.88 },
  revolver38: { pos: [0, 0.04, 0.18], rot: [0, 0, 0], height: 0.36 },
  grenade: { pos: [0, 0.04, 0.08], rot: [0, 0, 0], height: 0.24 },
  warTank: { pos: [0.06, 0.14, 0.15], rot: [Math.PI / 2, 0, 0], height: 1.1 },
  natoCaramelSnack: { pos: [0, 0.04, 0.08], rot: [0, 0, 0], height: 0.32 }
};

function buildProceduralWeaponMesh(id) {
  const g = new THREE.Group();
  if (id === 'poolCue') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.034, 1.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.45 })
    );
    shaft.position.y = 0.65;
    shaft.castShadow = true;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.038, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    handle.position.y = -0.1;
    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.07, 8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 })
    );
    tip.position.y = 1.6;
    g.add(shaft, handle, tip);
  } else if (id === 'baseballBat') {
    const bat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.03, 1.12, 10),
      new THREE.MeshStandardMaterial({ color: 0xc28b52, roughness: 0.5 })
    );
    bat.position.y = 0.48;
    bat.castShadow = true;
    g.add(bat);
  } else if (id === 'captainShield') {
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.07, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.25 })
    );
    outer.rotation.x = Math.PI / 2;
    outer.castShadow = true;
    const mid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.45, roughness: 0.3 })
    );
    mid.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.09, 20),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.55, roughness: 0.25 })
    );
    core.rotation.x = Math.PI / 2;
    g.add(outer, mid, core);
  } else if (id === 'warTank') {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 1.15, 10),
      new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.55, metalness: 0.35 })
    );
    tube.position.y = 0.3;
    tube.castShadow = true;
    g.add(tube);
  } else if (id === 'natoCaramelSnack') {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.3, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
    );
    bag.position.y = 0.14;
    bag.castShadow = true;
    g.add(bag);
  } else {
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.14), new THREE.MeshStandardMaterial({ color: 0x334155 })));
  }
  return g;
}

export class WeaponSystem {
  constructor(scene, models, player, sound) {
    this.scene = scene;
    this.models = models;
    this.player = player;
    this.sound = sound;

    this.owned = {};
    this.equippedSlots = [null, null]; // Slot 0 = R, Slot 1 = T
    this.activeVisualId = null;

    // Suporte fica em player.visual (+Z = SEMPRE à frente!), mas a posição cola frame a frame no osso RightHand!
    this.handRoot = new THREE.Group();
    this.player.visual.add(this.handRoot);

    this.handMount = new THREE.Group();
    this.handRoot.add(this.handMount);

    this.weaponAnim = null;
    this.shieldOut = false;
    this.projectiles = [];
    this.effects = [];
    this._handDeltaQuat = new THREE.Quaternion();
    this._identityQuat = new THREE.Quaternion();
  }

  grant(id, amount) {
    const def = WEAPON_CATALOG[id];
    if (!def) return;
    if (def.infinite) {
      this.owned[id] = Infinity;
    } else {
      const add = amount || def.ammoDefault || 5;
      this.owned[id] = (this.owned[id] || 0) + add;
    }
    // Auto-equipa no primeiro slot livre (Slot 1 = R ou Slot 2 = T) igual ao 2D
    if (!this.equippedSlots.includes(id)) {
      if (!this.equippedSlots[0]) this.equipSlot(0, id);
      else if (!this.equippedSlots[1]) this.equipSlot(1, id);
    } else {
      this.showInHand(id);
    }
  }

  equipSlot(slotIdx, id) {
    if (slotIdx !== 0 && slotIdx !== 1) return;
    if (id && !this.hasWeapon(id)) return;
    const otherIdx = slotIdx === 0 ? 1 : 0;
    if (id && this.equippedSlots[otherIdx] === id) {
      this.equippedSlots[otherIdx] = null;
    }
    this.equippedSlots[slotIdx] = id || null;
    this.showInHand(this.equippedSlots[0] || this.equippedSlots[1] || null);
  }

  hasWeapon(id) {
    const def = WEAPON_CATALOG[id];
    if (!def) return false;
    const val = this.owned[id] || 0;
    return def.infinite ? val === Infinity : val > 0;
  }

  showInHand(id) {
    this.activeVisualId = id;
    this.handMount.visible = Boolean(id) && !(id === 'captainShield' && this.shieldOut);
    this.handMount.position.set(0, 0, 0);
    this.handMount.rotation.set(0, 0, 0);

    while (this.handMount.children.length > 0) {
      this.handMount.remove(this.handMount.children[0]);
    }
    if (!id) return;

    const cfg = HAND_TRANSFORMS[id] || { pos: [0, 0.08, 0.04], rot: [0, 0, 0], height: 0.45 };
    const glbMap = {
      revolver38: this.models.revolver38,
      grenade: this.models.grenade,
      thorHammer: this.models.marretaThor
    };

    const holder = new THREE.Group();
    const src = glbMap[id];
    if (src) {
      const clone = src.clone(true);
      normalizeModelHeight(clone, cfg.height);
      holder.add(clone);
    } else {
      holder.add(buildProceduralWeaponMesh(id));
    }
    holder.position.set(...cfg.pos);
    holder.rotation.set(...cfg.rot);
    this.handMount.add(holder);
  }

  _startWeaponAnim(type, duration) {
    this.weaponAnim = { type, timer: 0, duration };
  }

  _spawnMuzzleFlash(pos) {
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 })
    );
    flash.position.copy(pos);
    this.scene.add(flash);
    this.effects.push({ mesh: flash, life: 0.12, maxLife: 0.12, grow: true });
  }

  _spawnChalkDust(pos) {
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
      );
      puff.position.set(pos.x + (Math.random() - 0.5) * 0.7, pos.y + 1.0 + Math.random() * 0.3, pos.z + (Math.random() - 0.5) * 0.5);
      this.scene.add(puff);
      this.effects.push({ mesh: puff, life: 0.4, maxLife: 0.4, grow: true });
    }
  }

  _spawnSwingArc(pos, dir) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.08, 6, 18, Math.PI * 0.85),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
    );
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = dir >= 0 ? -0.7 : Math.PI - 0.7;
    arc.position.set(pos.x, pos.y + 1.1, pos.z);
    this.scene.add(arc);
    this.effects.push({ mesh: arc, life: 0.25, maxLife: 0.25, grow: true });
  }

  _spawnLightningAndShockwave(pos) {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.28, 13, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 })
    );
    bolt.position.set(pos.x, 6.5, pos.z);
    this.scene.add(bolt);
    this.effects.push({ mesh: bolt, life: 0.38, maxLife: 0.38 });

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 1.1, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.12, pos.z);
    this.scene.add(ring);
    this.effects.push({ mesh: ring, life: 0.42, maxLife: 0.42, grow: true });
  }

  _spawnExplosion(pos) {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.85, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 })
    );
    sphere.position.copy(pos);
    this.scene.add(sphere);
    this.effects.push({ mesh: sphere, life: 0.48, maxLife: 0.48, grow: true });
    this.sound.explosion();
  }

  useSlot(slotIdx, entities, sky, onHitEnemy, onHitPlane) {
    const weaponId = this.equippedSlots[slotIdx];
    if (!weaponId) {
      return { used: false, reason: `Slot ${slotIdx + 1} (${slotIdx === 0 ? 'R' : 'T'}) vazio! Abra a Mochila (S) para equipar.` };
    }
    if (weaponId === 'captainShield' && this.shieldOut) {
      return { used: false, reason: '🛡️ Aguarde o Escudo voltar!' };
    }
    if (!this.hasWeapon(weaponId)) {
      this.equipSlot(slotIdx, null);
      return { used: false, reason: 'Munição esgotada!' };
    }

    this.showInHand(weaponId);
    const def = WEAPON_CATALOG[weaponId];
    const pPos = this.player.root.position;
    const dir = this.player.facing >= 0 ? 1 : -1;

    if (def.type === 'thrust') {
      this.player.triggerWeaponAnim('thrust');
      this._startWeaponAnim('thrust', 0.42);
      this.sound.kick();
      this._spawnChalkDust(new THREE.Vector3(pPos.x + dir * 2.4, pPos.y, pPos.z));
      let hits = 0;
      for (const e of entities.enemies) {
        if (e.state !== 'alive') continue;
        const dx = (e.group.position.x - pPos.x) * dir;
        const dz = Math.abs(e.group.position.z - pPos.z);
        if (dx > -0.5 && dx <= def.range && dz < 1.8 && entities.defeatEnemy(e, dir)) {
          hits += 1;
          onHitEnemy(e);
        }
      }
      return { used: true, msg: hits > 0 ? `🎱 Tacada certeira em ${hits} capivara(s)!` : '🎱 Estocada de Sinuca!' };
    }

    if (def.type === 'swing') {
      this.player.triggerWeaponAnim('swing');
      this._startWeaponAnim('swing', 0.44);
      this.sound.kick();
      this._spawnSwingArc(pPos, dir);
      let hits = 0;
      for (const e of entities.enemies) {
        if (e.state !== 'alive') continue;
        const d = Math.hypot(e.group.position.x - pPos.x, e.group.position.z - pPos.z);
        if (d <= def.range && entities.defeatEnemy(e, dir)) {
          hits += 1;
          onHitEnemy(e);
        }
      }
      return { used: true, msg: hits > 0 ? `⚾ Home Run em ${hits} capivara(s)!` : '⚾ Tacada de Baseball!' };
    }

    if (def.type === 'slam') {
      this.player.triggerWeaponAnim('slam');
      this._startWeaponAnim('slam', 0.5);
      this.sound.thunder();
      this._spawnLightningAndShockwave(new THREE.Vector3(pPos.x + dir * 2.2, 0, pPos.z));
      let hits = 0;
      for (const e of entities.enemies) {
        if (e.state !== 'alive') continue;
        const d = Math.hypot(e.group.position.x - pPos.x, e.group.position.z - pPos.z);
        if (d <= def.range && entities.defeatEnemy(e, dir)) {
          hits += 1;
          onHitEnemy(e);
        }
      }
      return { used: true, msg: hits > 0 ? `🔨⚡ Trovão do Thor acertou ${hits}!` : '🔨⚡ Martelada do Thor!' };
    }

    if (def.type === 'boomerang') {
      this.player.triggerWeaponAnim('boomerang');
      this.sound.kick();
      this.shieldOut = true;
      this.handMount.visible = false;
      const mesh = buildProceduralWeaponMesh('captainShield');
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(pPos.x + dir * 0.9, pPos.y + 1.18, pPos.z);
      this.scene.add(mesh);
      this.projectiles.push({
        mesh,
        vel: new THREE.Vector3(dir * 18, 0, 0),
        gravity: 0,
        boomerang: true,
        returning: false,
        life: 1.5,
        onHitEnemy,
        onHitPlane
      });
      return { used: true, msg: '🛡️ Escudo do Capitão arremessado!' };
    }

    if (def.type === 'revolver') {
      this.owned[weaponId] -= 1;
      this.player.triggerWeaponAnim('revolver');
      this.sound.gunshot();
      const origin = new THREE.Vector3(pPos.x + dir * 1.0, pPos.y + 1.25, pPos.z);
      this._spawnMuzzleFlash(origin);
      this._fireBullet(origin, dir * 26, 1.8, false, onHitEnemy, onHitPlane);
      if (this.owned[weaponId] <= 0) this.equipSlot(slotIdx, null);
      return { used: true, msg: '🔫 Bang! (.38)' };
    }

    if (def.type === 'throw' || def.type === 'snack') {
      this.owned[weaponId] -= 1;
      this.player.triggerWeaponAnim(def.type);
      this.sound.jump();
      const isGrenade = def.type === 'throw';
      const mesh = isGrenade && this.models.grenade
        ? this.models.grenade.clone(true)
        : buildProceduralWeaponMesh(isGrenade ? 'grenade' : 'natoCaramelSnack');
      if (isGrenade && this.models.grenade) normalizeModelHeight(mesh, 0.36);
      mesh.position.set(pPos.x + dir * 0.85, pPos.y + 1.35, pPos.z);
      this.scene.add(mesh);
      this.projectiles.push({
        mesh,
        vel: new THREE.Vector3(dir * (isGrenade ? 11 : 15), isGrenade ? 6.8 : 4.2, 0),
        gravity: 18,
        explosive: isGrenade,
        life: 2.2,
        onHitEnemy,
        onHitPlane
      });
      if (this.owned[weaponId] <= 0) this.equipSlot(slotIdx, null);
      return { used: true, msg: isGrenade ? '💣 Granada lançada!' : '🍿 Salgadinho do Nato arremessado!' };
    }

    if (def.type === 'missile') {
      this.owned[weaponId] -= 1;
      this.player.triggerWeaponAnim('missile');
      this.sound.explosion();
      const origin = new THREE.Vector3(pPos.x + dir * 1.15, pPos.y + 1.25, pPos.z);
      this._spawnMuzzleFlash(origin);
      this._fireBullet(origin, dir * 19, 3.4, true, onHitEnemy, onHitPlane);
      if (this.owned[weaponId] <= 0) this.equipSlot(slotIdx, null);
      return { used: true, msg: '🪖🚀 Míssil do Tanque disparado!' };
    }

    return { used: false };
  }

  _fireBullet(origin, vx, vy, explosive, onHitEnemy, onHitPlane) {
    const mesh = explosive
      ? new THREE.Mesh(
          new THREE.CapsuleGeometry(0.14, 0.65, 6, 10),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 })
        )
      : new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
    mesh.castShadow = true;
    if (explosive) mesh.rotation.z = Math.PI / 2;
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      vel: new THREE.Vector3(vx, vy, 0),
      gravity: 0,
      explosive,
      life: 2.0,
      onHitEnemy,
      onHitPlane
    });
  }

  serialize() {
    const ownedCopy = {};
    for (const [k, v] of Object.entries(this.owned)) {
      ownedCopy[k] = v === Infinity ? 'INF' : v;
    }
    return { owned: ownedCopy, equippedSlots: [...this.equippedSlots] };
  }

  restore(data) {
    this.reset();
    if (!data) return;
    for (const [k, v] of Object.entries(data.owned || {})) {
      this.owned[k] = v === 'INF' ? Infinity : Number(v) || 0;
    }
    if (Array.isArray(data.equippedSlots)) {
      this.equippedSlots = [data.equippedSlots[0] || null, data.equippedSlots[1] || null];
    }
    this.showInHand(this.equippedSlots[0] || this.equippedSlots[1] || null);
  }

  reset() {
    this.owned = {};
    this.equippedSlots = [null, null];
    this.shieldOut = false;
    this.weaponAnim = null;
    this.showInHand(null);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    for (const e of this.effects) this.scene.remove(e.mesh);
    this.projectiles = [];
    this.effects = [];
  }

  update(dt, entities, sky, insideBar = false) {
    // Cola a empunhadura na posição E no balanço/rotação real da mão direita a cada frame (respirando, andando e atacando!)
    this.player.getRightHandLocalPos(this.handRoot.position);
    this.player.getRightHandLocalDeltaQuat(this._handDeltaQuat);
    // Mistura suave com identidade para acompanhar a respiração/andar sem nunca virar a arma para trás
    this.handRoot.quaternion.copy(this._identityQuat).slerp(this._handDeltaQuat, this.weaponAnim ? 0.35 : 0.72);

    // Oculta temporariamente a arma especial na mão enquanto o Porrete Preto (E) estiver batendo ou consumindo item no bar
    if (this.activeVisualId) {
      const hideForShield = this.activeVisualId === 'captainShield' && this.shieldOut;
      const hideForConsume = Boolean(this.player.consumeAnim);
      this.handMount.visible = !hideForShield && !this.player.isUsingBat() && !hideForConsume;
    }

    if (this.weaponAnim) {
      this.weaponAnim.timer += dt;
      const t = Math.min(1, this.weaponAnim.timer / this.weaponAnim.duration);
      const { type } = this.weaponAnim;

      if (type === 'thrust') {
        const thrust = Math.sin(t * Math.PI) * 0.65;
        this.handMount.position.set(0, 0, thrust);
      } else if (type === 'swing') {
        this.handMount.rotation.set(0, -1.1 + t * 2.4, 0);
      } else if (type === 'slam') {
        this.handMount.rotation.set(t < 0.45 ? -1.4 * (t / 0.45) : -1.4 + 2.4 * ((t - 0.45) / 0.55), 0, 0);
      } else if (type === 'recoil') {
        const kick = Math.sin(t * Math.PI);
        this.handMount.rotation.set(-kick * 0.45, 0, 0);
      } else if (type === 'throw') {
        this.handMount.rotation.set(-0.9 + t * 1.9, 0, 0);
      }

      if (t >= 1) {
        this.weaponAnim = null;
        this.handMount.position.set(0, 0, 0);
        this.handMount.rotation.set(0, 0, 0);
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;

      if (p.boomerang) {
        p.mesh.rotation.z += dt * 16;
        if (!p.returning && p.life < 0.85) p.returning = true;
        if (p.returning) {
          const target = new THREE.Vector3(this.player.root.position.x, this.player.root.position.y + 1.15, this.player.root.position.z);
          const toPlayer = target.sub(p.mesh.position);
          if (toPlayer.length() < 1.1) {
            this.shieldOut = false;
            if (this.activeVisualId === 'captainShield') this.handMount.visible = true;
            this.scene.remove(p.mesh);
            this.projectiles.splice(i, 1);
            continue;
          }
          p.vel.copy(toPlayer.normalize().multiplyScalar(20));
        }
        p.mesh.position.addScaledVector(p.vel, dt);
      } else {
        p.vel.y -= p.gravity * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.y += dt * 8;
      }

      let remove = p.life <= 0;

      if (!insideBar && sky.checkProjectileHit(p.mesh.position)) {
        this._spawnExplosion(p.mesh.position);
        p.onHitPlane();
        if (!p.boomerang) remove = true;
      }

      if (!remove && p.gravity > 0 && p.mesh.position.y <= 0.25) {
        if (p.explosive) {
          this._spawnExplosion(p.mesh.position);
          if (!insideBar) {
            for (const e of entities.enemies) {
              if (e.state !== 'alive') continue;
              const d = Math.hypot(e.group.position.x - p.mesh.position.x, e.group.position.z - p.mesh.position.z);
              if (d < 4.5 && entities.defeatEnemy(e, this.player.facing)) p.onHitEnemy(e);
            }
          }
        }
        remove = true;
      }

      if (!remove && !insideBar) {
        for (const e of entities.enemies) {
          if (e.state !== 'alive') continue;
          const d = Math.hypot(e.group.position.x - p.mesh.position.x, e.group.position.z - p.mesh.position.z);
          if (d < 1.4 && p.mesh.position.y < 2.2) {
            if (p.explosive) {
              this._spawnExplosion(p.mesh.position);
              for (const other of entities.enemies) {
                if (other.state !== 'alive') continue;
                if (Math.hypot(other.group.position.x - p.mesh.position.x, other.group.position.z - p.mesh.position.z) < 4.5) {
                  if (entities.defeatEnemy(other, this.player.facing)) p.onHitEnemy(other);
                }
              }
            } else if (entities.defeatEnemy(e, this.player.facing)) {
              p.onHitEnemy(e);
            }
            if (!p.boomerang) {
              remove = true;
              break;
            }
          }
        }
      }

      if (remove) {
        if (p.boomerang) {
          this.shieldOut = false;
          if (this.activeVisualId === 'captainShield') this.handMount.visible = true;
        }
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      fx.life -= dt;
      if (fx.grow) fx.mesh.scale.multiplyScalar(1 + dt * 2.8);
      fx.mesh.material.opacity = Math.max(0, fx.life / fx.maxLife);
      if (fx.life <= 0) {
        this.scene.remove(fx.mesh);
        this.effects.splice(i, 1);
      }
    }
  }
}
