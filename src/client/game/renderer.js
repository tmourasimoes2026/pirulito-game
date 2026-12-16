import { GROUND_Y } from './config.js';
import { GameInput } from './input.js';
import { GameAssets } from './assets.js';

const OUTLINE = '#1e1b24';

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 960;
    this.height = 540;
    this.dpr = 1;
    this.assets = new GameAssets();
    this.pirulitoSprites3D = this.loadPirulitoSprites3D();
  }

  loadPirulitoSprites3D() {
    const defs = {
      idle: { src: './sprites/pirulito/idle.png', frames: 8, frameW: 192, frameH: 192 },
      walk: { src: './sprites/pirulito/walk.png', frames: 10, frameW: 192, frameH: 192 },
      jump: { src: './sprites/pirulito/jump.png', frames: 8, frameW: 192, frameH: 192 },
      punch: { src: './sprites/pirulito/punch.png', frames: 8, frameW: 192, frameH: 192 },
      kick: { src: './sprites/pirulito/kick.png', frames: 8, frameW: 192, frameH: 192 }
    };
    const sheets = {};
    if (typeof Image === 'undefined') return sheets;
    for (const [key, cfg] of Object.entries(defs)) {
      const img = new Image();
      const entry = { ...cfg, img, ready: false };
      img.onload = () => {
        entry.ready = true;
      };
      img.src = cfg.src;
      sheets[key] = entry;
    }
    return sheets;
  }

  drawPirulitoSprite3D(ctx, player, scene, flags) {
    const sheets = this.pirulitoSprites3D;
    if (!sheets) return false;
    let animKey = 'idle';
    let frameIdx = 0;

    if (flags.isDrivingTank && sheets.idle && sheets.idle.ready) {
      animKey = 'idle';
      frameIdx = Math.floor((scene.elapsedTime || 0) * 1.8) % sheets.idle.frames;
    } else if (flags.isBroomFlying && sheets.jump && sheets.jump.ready) {
      animKey = 'jump';
      frameIdx = 2;
    } else if (flags.isRidingScooter && sheets.idle && sheets.idle.ready) {
      animKey = 'idle';
      frameIdx = 0;
    } else if (flags.isKicking && sheets.kick && sheets.kick.ready) {
      animKey = 'kick';
      const p = 1 - Math.max(0, Math.min(1, (player.actionTimer || 0) / 0.34));
      frameIdx = Math.min(sheets.kick.frames - 1, Math.floor(p * sheets.kick.frames));
    } else if ((flags.isHandGrab || flags.isBatonHit) && sheets.punch && sheets.punch.ready) {
      animKey = 'punch';
      const p = 1 - Math.max(0, Math.min(1, (player.actionTimer || 0) / 0.32));
      frameIdx = Math.min(sheets.punch.frames - 1, Math.floor(p * sheets.punch.frames));
    } else if (flags.isJumping && sheets.jump && sheets.jump.ready) {
      animKey = 'jump';
      const vy = player.vy || 0;
      if (vy < -220) frameIdx = 1;
      else if (vy < -80) frameIdx = 2;
      else if (vy <= 80) frameIdx = 4;
      else if (vy <= 220) frameIdx = 5;
      else frameIdx = 6;
    } else if (flags.isMoving && sheets.walk && sheets.walk.ready) {
      animKey = 'walk';
      frameIdx = Math.floor(Math.abs(player.walkCycle || 0) * 1.55) % sheets.walk.frames;
    } else if (sheets.idle && sheets.idle.ready) {
      animKey = 'idle';
      frameIdx = Math.floor((scene.elapsedTime || 0) * 2.4) % sheets.idle.frames;
    } else {
      return false;
    }

    const sheet = sheets[animKey];
    if (!sheet || !sheet.ready) return false;

    const sx = frameIdx * sheet.frameW;
    const drawW = 132;
    const drawH = 132;
    const extraY = flags.isDrivingTank ? 6 : flags.isBroomFlying ? -8 : 0;

    // Mochila marrom atrás das costas do Pirulito 3D
    if (scene.hasBackpackItems && !flags.isDrivingTank) {
      ctx.save();
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-27, -64 + extraY, 15, 28, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.roundRect(-25, -51 + extraY, 10, 11, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.drawImage(sheet.img, sx, 0, sheet.frameW, sheet.frameH, -drawW * 0.5, -drawH + 24 + extraY, drawW, drawH);

    // Mantém a nuvem verde do pum atrás do Pirulito 3D
    if (flags.isFarting) {
      ctx.save();
      ctx.fillStyle = 'rgba(132, 204, 22, 0.72)';
      ctx.beginPath();
      ctx.arc(-30, -28 + extraY, 12, 0, Math.PI * 2);
      ctx.arc(-42, -22 + extraY, 9, 0, Math.PI * 2);
      ctx.arc(-36, -38 + extraY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Overlays de Acessórios, Alimentos, Armas e Efeitos por cima do Pirulito 3D
    this.drawPirulito3DOverlays(ctx, player, scene, flags, extraY);
    return true;
  }

  drawPirulito3DOverlays(ctx, player, scene, flags, extraY = 0) {
    const outfit = scene.equippedOutfit || {};
    const t = scene.elapsedTime || 0;
    const headY = -82 + extraY;

    // Patins nos pés (quando a pé)
    if (outfit.shoes === 'rollerSkates' && !flags.isDrivingTank && !flags.isBroomFlying && !flags.isRidingScooter) {
      const stride = flags.isMoving && player.onGround ? Math.sin(player.walkCycle || 0) : 0;
      this.drawRollerSkate(ctx, -6 - stride * 8, 1, 0);
      this.drawRollerSkate(ctx, 8 + stride * 8, 1, 0);
    }

    // Óculos Escuros alinhados na cabeça 3D
    if (outfit.glasses === 'sunglasses' && outfit.hat !== 'motoHelmet') {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(1, headY - 4, 10, 8.5, 2.5);
      ctx.roundRect(11.5, headY - 4, 9.5, 8.5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(3, headY + 2);
      ctx.lineTo(7, headY - 2);
      ctx.moveTo(13, headY + 2);
      ctx.lineTo(17, headY - 2);
      ctx.stroke();
      ctx.restore();
    }

    // Faixa vermelha do Rambo + Bazuca no ombro
    const hasBazooka = Boolean(scene.equippedSlots && scene.equippedSlots.includes('bazooka'));
    if (hasBazooka) {
      const flutter = Math.sin(t * 11) * 3;
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, headY - 8);
      ctx.quadraticCurveTo(-22, headY - 11 + flutter, -29, headY - 5 + flutter);
      ctx.lineTo(-25, headY - 1 + flutter);
      ctx.quadraticCurveTo(-19, headY - 6 + flutter, -11, headY - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-13, headY - 11, 30, 5, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const isFiringBazooka = player.actionType === 'bazooka' && player.actionTimer > 0;
      ctx.save();
      ctx.translate(4, -56 + extraY);
      if (player.aimingUp) ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#3f6212';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-24, -7, 54, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1a2e05';
      ctx.fillRect(24, -8, 7, 15);
      ctx.strokeRect(24, -8, 7, 15);
      if (isFiringBazooka && player.actionTimer > 0.16) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(36, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(34, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Capacete de Moto ou Boné Amarelo na cabeça 3D
    if (outfit.hat === 'motoHelmet') {
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(2, headY - 1, 21.5, Math.PI * 0.72, Math.PI * 2.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(2, headY - 1, 18.2, Math.PI * 1.15, Math.PI * 1.82);
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(6, headY + 6, 17, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(6, headY - 8, 17.5, 14, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, headY - 5);
      ctx.lineTo(19, headY + 2);
      ctx.stroke();
      ctx.restore();
    } else if (outfit.hat === 'yellowCap') {
      ctx.save();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(1, headY - 7, 18.2, Math.PI * 1.02, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.ellipse(16, headY - 7, 12, 4.2, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(1, headY - 25, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // AK-47 disparando na mão do Pirulito 3D
    if (flags.isAk47Firing) {
      ctx.save();
      if (player.aimingUp) {
        ctx.translate(10, -74 + extraY);
        ctx.rotate(-Math.PI / 2);
      } else {
        ctx.translate(18, -48 + extraY);
      }
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(0, -4);
      ctx.lineTo(0, 5);
      ctx.lineTo(-14, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, -5, 22, 8);
      ctx.strokeRect(0, -5, 22, 8);
      ctx.fillStyle = '#374151';
      ctx.fillRect(22, -4, 15, 4);
      ctx.strokeRect(22, -4, 15, 4);
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(10, 3);
      ctx.quadraticCurveTo(14, 14, 19, 16);
      ctx.lineTo(13, 17);
      ctx.quadraticCurveTo(8, 13, 6, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (player.actionTimer > 0.14) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(37, -2);
        ctx.lineTo(50, -9);
        ctx.lineTo(46, -2);
        ctx.lineTo(54, 0);
        ctx.lineTo(46, 2);
        ctx.lineTo(50, 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (flags.isDrinkingBeer) {
      ctx.save();
      ctx.translate(22, -70 + extraY);
      ctx.rotate(-0.42);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-5, -9, 10, 17, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-4, -3, 8, 5);
      ctx.restore();
    } else if (flags.isEatingSnack) {
      ctx.save();
      ctx.translate(25, -60 + extraY);
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-7, -10, 14, 20, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7, -10, 14, 4);
      ctx.fillRect(-7, 6, 14, 4);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-4, -15, 2.2, 0, Math.PI * 2);
      ctx.arc(3, -17, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (flags.isBatonHit) {
      const swing = Math.sin((1 - (player.actionTimer || 0) / 0.44) * Math.PI);
      const handX = 28 + swing * 8;
      const handY = -56 + extraY + swing * 14;
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(-0.9 + swing * 1.45);
      ctx.fillStyle = '#181a20';
      ctx.strokeStyle = '#090a0d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-4, -34, 9, 36, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3f4450';
      ctx.fillRect(-3, -6, 7, 8);
      ctx.restore();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(handX + 12, handY - 6, 20, -1.1, 0.5);
      ctx.stroke();
    } else if (player.actionType === 'unlockGate' && player.actionTimer > 0) {
      const turn = Math.sin(t * 22) * 0.45;
      ctx.save();
      ctx.translate(34, -56 + extraY);
      ctx.rotate(turn);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(4, -2, 12, 4);
      ctx.strokeRect(4, -2, 12, 4);
      ctx.restore();
    }

    // Efeito visual do Brownie Doidão (bolinhas coloridas + contador)
    if (flags.isStoned) {
      ctx.save();
      const orbitColors = ['#c084fc', '#4ade80', '#facc15', '#38bdf8'];
      for (let i = 0; i < 4; i += 1) {
        const ang = t * 4.2 + (i * Math.PI) / 2;
        const ox = Math.cos(ang) * 24;
        const oy = headY - 22 + Math.sin(ang) * 7;
        ctx.fillStyle = orbitColors[i];
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.scale(player.facing, 1);
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      const stonedLabel = `🍫 ${Math.ceil(player.stonedTimer)}s`;
      ctx.strokeText(stonedLabel, 0, headY - 36);
      ctx.fillStyle = '#fde047';
      ctx.fillText(stonedLabel, 0, headY - 36);
      ctx.restore();
    }
  }

  setViewport(width, height, dpr) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
  }

  getInteractiveFirstPersonRects() {
    return this.firstPersonRects || [];
  }

  render(scene) {
    const ctx = this.ctx;
    this.firstPersonRects = [];
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (scene.barMazola && scene.barMazola.inside) {
      const barScaleX = this.width < 960 ? this.width / 960 : 1;
      ctx.save();
      if (barScaleX < 1) {
        ctx.scale(barScaleX, 1);
      }
      this.drawBarMazolaInterior(ctx, scene);
      this.drawBarMazolaJukebox(ctx, scene);
      this.drawSpaceInvadersCabinet(ctx, scene);
      this.drawTetrisCabinet(ctx, scene);
      this.drawFernandoNpc(ctx, scene.barMazola.fernando, scene.elapsedTime, false, null, scene);
      if (scene.remotePlayers && scene.remotePlayers.length > 0) {
        this.drawRemotePlayers(ctx, scene, true);
      }
      this.drawPirulito(ctx, scene.player, scene);
      // Mesa de Truco 3D em primeiro plano para os Pirulitos passarem atrás da mesa!
      this.drawBarTrucoTable(ctx, scene);
      if (scene.mpLocalInitials && !scene.player.abducted) {
        this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
      }
      this.drawFloatingEffects(ctx, scene.floatingEffects);
      ctx.restore();
    } else if (scene.stageConfig.isFireplaceStage && scene.fireplaceState) {
      this.drawLuizHouseScene(ctx, scene);
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      if (scene.remotePlayers && scene.remotePlayers.length > 0) {
        this.drawRemotePlayers(ctx, scene, false);
      }
      this.drawPirulito(ctx, scene.player, scene);
      if (scene.mpLocalInitials && !scene.player.abducted) {
        this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
      }
      this.drawFloatingEffects(ctx, scene.floatingEffects);
    } else if (scene.stageConfig.isPumpRoomStage && scene.pumpRoomState) {
      this.drawPumpRoomBackground(ctx, scene);
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      if (scene.remotePlayers && scene.remotePlayers.length > 0) {
        this.drawRemotePlayers(ctx, scene, false);
      }
      this.drawPirulito(ctx, scene.player, scene);
      if (scene.mpLocalInitials && !scene.player.abducted) {
        this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
      }
      this.drawPumpRoomForeground(ctx, scene);
      this.drawFloatingEffects(ctx, scene.floatingEffects);
    } else if (scene.boss) {
      if (scene.boss.id === 'mingal') {
        this.drawMingalOfficeBackground(ctx, scene);
        this.drawBossMingal(ctx, scene.boss, scene);
        this.drawBossProjectiles(ctx, scene.bossProjectiles || []);
        this.drawPirulito(ctx, scene.player, scene);
      } else if (scene.boss.id === 'spiderRat') {
        this.drawSewerBossBackground(ctx, scene);
        this.drawSewerCritters(ctx, scene.sewerCritters || [], scene.elapsedTime);
        if (scene.milenaRescue && scene.milenaRescue.state !== 'kissing') {
          this.drawMilenaRescue(ctx, scene.milenaRescue, scene.elapsedTime);
        }
        this.drawBossSpiderRat(ctx, scene.boss, scene);
        this.drawBossProjectiles(ctx, scene.bossProjectiles || []);
        this.drawPirulito(ctx, scene.player, scene);
        if (scene.milenaRescue && scene.milenaRescue.state === 'kissing') {
          this.drawMilenaRescue(ctx, scene.milenaRescue, scene.elapsedTime);
        }
      } else if (scene.boss.id === 'pinkScarfBear') {
        this.drawCaveBackground(ctx, scene);
        this.drawBossPinkScarfBear(ctx, scene.boss, scene);
        this.drawBossProjectiles(ctx, scene.bossProjectiles || []);
        this.drawPirulito(ctx, scene.player, scene);
      } else if (scene.boss.id === 'barba') {
        this.drawRiverBankBossBackground(ctx, scene);
        this.drawBossBarba(ctx, scene.boss, scene);
        this.drawBossProjectiles(ctx, scene.bossProjectiles || []);
        this.drawPirulito(ctx, scene.player, scene);
      } else if (scene.boss.id === 'tomtom') {
        this.drawPoolBackyardBackground(ctx, scene);
        if (scene.rodolfo && scene.rodolfo.state === 'cheering') {
          this.drawRodolfo(ctx, scene.rodolfo, scene);
        }
        this.drawBossTomTom(ctx, scene.boss, scene);
        this.drawBossProjectiles(ctx, scene.bossProjectiles || []);
        this.drawPirulito(ctx, scene.player, scene);
        if (scene.rodolfo && scene.rodolfo.state !== 'cheering') {
          this.drawRodolfo(ctx, scene.rodolfo, scene);
        }
      } else {
        this.drawPartyHallBackground(ctx, scene);
        this.drawBossFabio(ctx, scene.boss, scene);
        this.drawPirulito(ctx, scene.player, scene);
      }
      if (scene.remotePlayers && scene.remotePlayers.length > 0) {
        this.drawRemotePlayers(ctx, scene, false);
      }
      if (scene.mpLocalInitials && !scene.player.abducted) {
        this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
      }
      if (scene.partnerAngels && scene.partnerAngels.length > 0) {
        this.drawPartnerAngels(ctx, scene.partnerAngels, scene.elapsedTime);
      }
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      if (scene.pedroCutscene) {
        this.drawPedroJanitor(ctx, scene.pedroCutscene, scene);
      }
      if (scene.harryCutscene) {
        this.drawHarryPotterCutscene(ctx, scene.harryCutscene, scene);
      }
      if (scene.dogWalkState) {
        this.drawDogWalkCompanion(ctx, scene.dogWalkState, scene.player, scene);
      }
      if (scene.fallingAirTargets && scene.fallingAirTargets.length > 0) {
        this.drawFallingAirTargets(ctx, scene.fallingAirTargets, scene.elapsedTime);
      }
      if (scene.playerProjectiles && scene.playerProjectiles.length > 0) {
        this.drawPlayerProjectiles(ctx, scene.playerProjectiles);
      }
      this.drawFloatingEffects(ctx, scene.floatingEffects);
      if (!(scene.boss.defeated && scene.pedroCutscene)) {
        this.drawBossHudBar(ctx, scene.boss);
      }
    } else if (scene.stageConfig.isSpiderRatStage) {
      this.drawHouseInteriorBackground(ctx, scene);
      ctx.save();
      ctx.translate(-scene.cameraX, 0);
      if (scene.skincareNpc) {
        this.drawSkincareNpc(ctx, scene.skincareNpc, scene.elapsedTime);
      }
      this.drawHouseMessItems(ctx, scene.houseMessItems || [], scene.player, scene.elapsedTime);
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      for (const enemy of scene.enemies) {
        this.drawEnemy(ctx, enemy, scene);
      }
      if (scene.remotePlayers && scene.remotePlayers.length > 0) {
        this.drawRemotePlayers(ctx, scene, false);
      }
      this.drawPirulito(ctx, scene.player, scene);
      if (scene.mpLocalInitials && !scene.player.abducted) {
        this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
      }
      if (scene.playerProjectiles && scene.playerProjectiles.length > 0) {
        this.drawPlayerProjectiles(ctx, scene.playerProjectiles);
      }
      this.drawFloatingEffects(ctx, scene.floatingEffects);
      ctx.restore();
    } else if (scene.stageConfig.isLockerStage && scene.lockerState && scene.lockerLayout) {
      this.drawLockerRoomScene(ctx, scene);
      this.drawFloatingEffects(ctx, scene.floatingEffects);
    } else if (scene.stageConfig.isBikeStage) {
      this.drawForestTrailBackground(ctx, scene);
      ctx.save();
      ctx.translate(-scene.cameraX, 0);
      this.drawForestOwls(ctx, scene.forestOwls || [], scene.elapsedTime);
      this.drawOwlDroppings(ctx, scene.owlDroppings || []);
      this.drawForestObstacles(ctx, scene.forestObstacles || []);
      this.drawForestDiamonds(ctx, scene.forestDiamonds || [], scene.player, scene.elapsedTime);
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      for (const enemy of scene.enemies) {
        this.drawEnemy(ctx, enemy, scene);
      }
      if (Array.isArray(scene.remotePlayers) && scene.remotePlayers.length > 0) {
        for (const rp of scene.remotePlayers) {
          if (!rp || rp.alive === false || rp.inPortal) continue;
          const remoteBikeScene = {
            ...scene,
            equippedOutfit: rp.outfit || {},
            equippedSlots: Array.isArray(rp.equippedSlots) ? rp.equippedSlots : [null, null],
            hasBackpackItems: Boolean(rp.hasBackpackItems)
          };
          this.drawPirulitoOnYellowBike(ctx, rp, remoteBikeScene);
          this.drawPlayerInitialsBubble(ctx, rp.x, rp.y - 118, rp.initials || 'JG', rp.color || '#f59e0b');
        }
      }
      this.drawPirulitoOnYellowBike(ctx, scene.player, scene);
      if (scene.mpLocalInitials && !scene.player.abducted) {
        this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
      }
      if (scene.playerProjectiles && scene.playerProjectiles.length > 0) {
        this.drawPlayerProjectiles(ctx, scene.playerProjectiles);
      }
      this.drawFloatingEffects(ctx, scene.floatingEffects);
      ctx.restore();
    } else if (scene.stageConfig.isRiverStage) {
      this.drawRiverBackground(ctx, scene);
      ctx.save();
      ctx.translate(-scene.cameraX, 0);

      // Profundidade 2.5D (Y-sorting): ordena pedras, patos, inimigos e caiaque pela coordenada Y
      // Assim o caiaque passa realmente ATRÁS das pedras que estão abaixo dele e NA FRENTE das que estão acima!
      const riverDrawList = [];
      for (const rock of scene.riverRocks || []) {
        riverDrawList.push({ y: rock.y, kind: 'rock', item: rock });
      }
      for (const duck of scene.riverDucks || []) {
        riverDrawList.push({ y: duck.y, kind: 'duck', item: duck });
      }
      if (scene.riverMotorboat) {
        riverDrawList.push({ y: scene.riverMotorboat.y, kind: 'motorboat', item: scene.riverMotorboat });
      }
      for (const enemy of scene.enemies) {
        riverDrawList.push({ y: enemy.y, kind: 'enemy', item: enemy });
      }
      if (Array.isArray(scene.remotePlayers) && scene.remotePlayers.length > 0) {
        for (const rp of scene.remotePlayers) {
          if (!rp || rp.alive === false || rp.inPortal) continue;
          riverDrawList.push({ y: rp.y, kind: 'remotePlayer', item: rp });
        }
      }
      riverDrawList.push({ y: scene.player.y, kind: 'player', item: scene.player });
      riverDrawList.sort((a, b) => a.y - b.y);

      for (const entry of riverDrawList) {
        if (entry.kind === 'rock') {
          this.drawRiverRocks(ctx, [entry.item], scene.elapsedTime);
        } else if (entry.kind === 'duck') {
          this.drawRiverDucks(ctx, [entry.item], scene.elapsedTime);
        } else if (entry.kind === 'motorboat') {
          this.drawRiverMotorboat(ctx, entry.item, scene.elapsedTime);
        } else if (entry.kind === 'enemy') {
          this.drawEnemy(ctx, entry.item, scene);
        } else if (entry.kind === 'remotePlayer') {
          const rp = entry.item;
          const remoteKayakScene = {
            ...scene,
            equippedOutfit: rp.outfit || {},
            equippedSlots: Array.isArray(rp.equippedSlots) ? rp.equippedSlots : [null, null],
            hasBackpackItems: Boolean(rp.hasBackpackItems)
          };
          const remoteHasRodolfo = Boolean(scene.mpHostId && rp.clientId === scene.mpHostId);
          this.drawKayakDuo(ctx, rp, remoteKayakScene, remoteHasRodolfo);
          this.drawPlayerInitialsBubble(ctx, rp.x, rp.y - 78, rp.initials || 'JG', rp.color || '#f59e0b');
        } else {
          const localHasRodolfo = !scene.mpHostId || Boolean(scene.mpLocalIsHost);
          this.drawKayakDuo(ctx, entry.item, scene, localHasRodolfo);
          if (scene.mpLocalInitials && !scene.player.abducted) {
            this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 78, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
          }
        }
      }

      this.drawGoldNuggets(ctx, scene.riverGolds || [], scene.player, scene.elapsedTime);

      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      if (scene.playerProjectiles && scene.playerProjectiles.length > 0) {
        this.drawPlayerProjectiles(ctx, scene.playerProjectiles);
      }
      this.drawFloatingEffects(ctx, scene.floatingEffects);
      ctx.restore();
    } else {
      this.drawSkyAndBackground(ctx, scene);
      this.drawRoadAndSidewalk(ctx, scene);

      ctx.save();
      ctx.translate(-scene.cameraX, 0);

      if (scene.stageConfig.isFindLuaStage && scene.findLuaState) {
        this.drawFindLuaSkyAndBunting(ctx, scene);
        this.drawFindLuaBehindHouses(ctx, scene);
      }

      for (const house of scene.houses) {
        if (house.x + 300 < scene.cameraX || house.x - 300 > scene.cameraX + this.width) {
          continue;
        }
        this.drawHouse(ctx, house, scene);
      }

      // Fase 10 (A Procura da Lua!): barracas e fogueiras no FUNDO de TODOS os NPCs (atrás dos moradores, Hiago, Pirulito e crianças)
      if (scene.stageConfig.isFindLuaStage && scene.findLuaState) {
        this.drawFindLuaBackgroundProps(ctx, scene);
      }

      for (const house of scene.houses) {
        if (house.x + 300 < scene.cameraX || house.x - 300 > scene.cameraX + this.width) {
          continue;
        }
        for (const npc of house.npcs || (house.npc ? [house.npc] : [])) {
          this.drawNpc(ctx, npc, scene);
        }
        if (!scene.stageConfig.isDeliveryStage && !scene.stageConfig.isFindCatStage && !scene.stageConfig.isFindLuaStage) {
          this.drawTrashBin(ctx, house, scene);
        }
      }

      // Fase 10: Hiago acompanhante no chão junto do Pirulito
      if (scene.stageConfig.isFindLuaStage && scene.findLuaState && scene.findLuaState.hiago) {
        this.drawHiagoCompanion(ctx, scene.findLuaState.hiago, scene.findLuaState.lua, scene.findLuaState, scene);
      }

      // Portaria e pacote amarelo no final da fase de Entrega
      if (scene.deliveryGoal) {
        this.drawPortariaAndPackage(ctx, scene.deliveryGoal, scene);
      }

      // Bar Mazola (Fase 2, antes do Portão de Ferro)
      if (scene.barMazola && !scene.barMazola.inside) {
        this.drawBarMazolaFacade(ctx, scene.barMazola, scene.player, scene.elapsedTime);
      }

      // Portão de Ferro no final das Fases 1, 2, 3 (Inverno) e 4 (Halloween)
      if (scene.ironGate) {
        this.drawIronGate(ctx, scene.ironGate, scene);
      }

      // Portal Dimensional de Abdução (Fases 1, 3 Inverno e 10 Procura Meu Gato)
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }

      // Crianças fantasiadas e famílias passeando no Halloween (100% pacíficos e invulneráveis)
      if (scene.halloweenTrickOrTreaters && scene.halloweenTrickOrTreaters.length > 0 && !scene.boss) {
        this.drawHalloweenTrickOrTreaters(ctx, scene);
      }

      // Inimigos ativos no chão e Diabinhos descendo
      for (const enemy of scene.enemies) {
        if (enemy.state !== 'angel') {
          this.drawEnemy(ctx, enemy, scene);
        }
      }

      // Pirulito (oculto na transição de fase quando o Zelador Pedro entra gritando para o céu!)
      if (!(scene.pedroCutscene && scene.pedroCutscene.mode !== 'beforeBoss')) {
        if (scene.remotePlayers && scene.remotePlayers.length > 0) {
          this.drawRemotePlayers(ctx, scene);
        }
        this.drawPirulito(ctx, scene.player, scene);
        if (scene.mpLocalInitials && !scene.player.abducted) {
          this.drawPlayerInitialsBubble(ctx, scene.player.x, scene.player.y - 118, scene.mpLocalInitials, scene.mpLocalColor || '#38bdf8');
        }
      }

      if (scene.partnerAngels && scene.partnerAngels.length > 0) {
        this.drawPartnerAngels(ctx, scene.partnerAngels, scene.elapsedTime);
      }

      // Fase 10 (A Procura da Lua!): Crianças jogando bola, Lua na rua (após chamada) e balões de fala
      if (scene.stageConfig.isFindLuaStage && scene.findLuaState) {
        this.drawFindLuaForegroundElements(ctx, scene);
      }

      // Fase 11 (Procura Meu Gato!): gata fugindo da Casa 23, gata na grama da Casa 25, no colo do Pirulito e NPC Manu!
      if (scene.stageConfig.isFindCatStage && scene.findCatState) {
        this.drawFindCatWorldElements(ctx, scene);
      }

      // Latas de cerveja jogadas pelo Pirulito
      if (scene.playerProjectiles && scene.playerProjectiles.length > 0) {
        this.drawPlayerProjectiles(ctx, scene.playerProjectiles);
      }

      // Zelador Pedro entrando andando no final da fase
      if (scene.stagePortal) {
        this.drawStagePortal(ctx, scene.stagePortal, scene.elapsedTime);
      }
      if (scene.pedroCutscene) {
        this.drawPedroJanitor(ctx, scene.pedroCutscene, scene);
      }
      if (scene.harryCutscene) {
        this.drawHarryPotterCutscene(ctx, scene.harryCutscene, scene);
      }
      if (scene.dogWalkState) {
        this.drawDogWalkCompanion(ctx, scene.dogWalkState, scene.player, scene);
      }
      if (scene.fallingAirTargets && scene.fallingAirTargets.length > 0) {
        this.drawFallingAirTargets(ctx, scene.fallingAirTargets, scene.elapsedTime);
      }

      // Capivaras Anjo voando por cima do cenário
      for (const enemy of scene.enemies) {
        if (enemy.state === 'angel') {
          this.drawEnemy(ctx, enemy, scene);
        }
      }

      this.drawFloatingEffects(ctx, scene.floatingEffects);
      ctx.restore();

      this.drawWeatherParticles(ctx, scene);

      if (scene.stageConfig.isFindLuaStage && scene.findLuaState) {
        this.drawFindLuaHudIndicator(ctx, scene);
      }

      if (scene.stageConfig.isFindCatStage && scene.findCatState) {
        this.drawFindCatStormAndHud(ctx, scene);
      }
    }

    if (scene.hitFlashTimer > 0) {
      ctx.fillStyle = `rgba(255, 60, 60, ${Math.min(0.45, scene.hitFlashTimer * 0.7)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    if (scene.barMazola && scene.barMazola.shelfMode === 'jukebox') {
      this.drawJukeboxFirstPerson(ctx, scene);
    } else if (scene.barMazola && scene.barMazola.shelfMode) {
      this.drawBarMazolaShelfFirstPerson(ctx, scene);
    }
    if (scene.tetrisGame && scene.tetrisGame.open) {
      this.drawTetrisFirstPerson(ctx, scene);
    } else if (scene.arcadeGame && scene.arcadeGame.open) {
      this.drawSpaceInvadersFirstPerson(ctx, scene);
    } else if (scene.backpackUi && scene.backpackUi.open) {
      this.drawBackpackFirstPerson(ctx, scene);
    }

    const overlayOpen = Boolean(
      (scene.backpackUi && scene.backpackUi.open) || (scene.barMazola && scene.barMazola.shelfMode)
    );
    if (scene.showTouchControls && !overlayOpen) {
      this.drawTouchButtons(
        ctx,
        scene.pressedButtons,
        scene.equippedSlotsSummary || [null, null],
        scene.joystickState
      );
    }

    // Botões PAUSA e MOCHILA (ou SAIR DO JOGO no fliperama) sempre visíveis na tela
    if (scene.isPlaying && !scene.stageConfig.isLockerStage && !overlayOpen) {
      this.drawBottomPauseAndBackpackButtons(
        ctx,
        Boolean((scene.arcadeGame && scene.arcadeGame.open) || (scene.tetrisGame && scene.tetrisGame.open))
      );
    }

    // Faixa discreta de Modo Espectador no Multiplayer
    if (scene.isSpectating) {
      this.drawSpectatorBanner(ctx, scene);
    }

    // Tela épica de conquista desbloqueada (ex.: Bazuca Lendária da Gatinha da Casa 24!)
    if (scene.unlockShowcase && scene.unlockShowcase.timer > 0) {
      this.drawUnlockShowcase(ctx, scene.unlockShowcase, scene.elapsedTime);
    }

    ctx.restore();
  }

  drawSkyAndBackground(ctx, scene) {
    const { timeOfDay, stageConfig, elapsedTime, cameraX } = scene;
    const season = stageConfig.season;
    const backdrop = this.assets.get('condoBackdrop');

    if (backdrop) {
      // Panorama Cartoon 2D ilustrado em parallax horizontal contínuo (espelhado para emenda invisível)
      const bgH = 368;
      const tileW = Math.max(480, Math.round((backdrop.naturalWidth / backdrop.naturalHeight) * bgH));
      const scroll = (cameraX * 0.24) % (tileW * 2);
      const startIdx = Math.floor(scroll / tileW) - 1;

      ctx.save();
      for (let i = startIdx; i <= startIdx + Math.ceil(this.width / tileW) + 2; i += 1) {
        const drawX = i * tileW - scroll;
        const mirrored = Math.abs(i) % 2 === 1;
        ctx.save();
        if (mirrored) {
          ctx.translate(drawX + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(backdrop, 0, 0, tileW + 1, bgH);
        } else {
          ctx.drawImage(backdrop, drawX, 0, tileW + 1, bgH);
        }
        ctx.restore();
      }

      // Atmosfera dinâmica (Entardecer, Noite, Inverno, Halloween) sobre o panorama ilustrado
      if (season === 'halloween') {
        ctx.fillStyle = 'rgba(54, 18, 78, 0.56)';
        ctx.fillRect(0, 0, this.width, bgH);
      } else if (timeOfDay === 'night') {
        ctx.fillStyle = 'rgba(10, 22, 56, 0.62)';
        ctx.fillRect(0, 0, this.width, bgH);
      } else if (timeOfDay === 'sunset') {
        const sunTint = ctx.createLinearGradient(0, 0, 0, bgH);
        sunTint.addColorStop(0, 'rgba(67, 95, 168, 0.28)');
        sunTint.addColorStop(0.55, 'rgba(222, 122, 84, 0.36)');
        sunTint.addColorStop(1, 'rgba(251, 208, 124, 0.22)');
        ctx.fillStyle = sunTint;
        ctx.fillRect(0, 0, this.width, bgH);
      } else if (season === 'inverno') {
        ctx.fillStyle = 'rgba(186, 228, 255, 0.26)';
        ctx.fillRect(0, 0, this.width, bgH);
      }
      ctx.restore();

      // Estrelas, Lua e Cometa à noite / Halloween
      if (timeOfDay === 'night' || season === 'halloween') {
        ctx.fillStyle = '#fff9c4';
        for (let i = 0; i < 36; i += 1) {
          const sx = (i * 97 + 31) % this.width;
          const sy = 20 + ((i * 53) % 135);
          const twinkle = 0.5 + 0.5 * Math.sin(elapsedTime * 3 + i);
          ctx.globalAlpha = 0.35 + twinkle * 0.65;
          ctx.beginPath();
          ctx.arc(sx, sy, i % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (season === 'halloween') {
          ctx.fillStyle = '#fff0a8';
          ctx.beginPath();
          ctx.arc(this.width * 0.66, 110, 60, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const moonX = this.width * 0.48;
          ctx.fillStyle = '#f8f9d2';
          ctx.beginPath();
          ctx.arc(moonX, 74, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#142650';
          ctx.beginPath();
          ctx.arc(moonX + 9, 68, 20, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cometa cruzando o céu noturno periodicamente
        const cometCycle = elapsedTime % 9.5;
        if (cometCycle < 2.2) {
          const progress = cometCycle / 2.2;
          const cx = this.width + 60 - progress * (this.width + 180);
          const cy = 36 + progress * 110;
          ctx.save();
          const tailGrad = ctx.createLinearGradient(cx, cy, cx + 110, cy - 38);
          tailGrad.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
          tailGrad.addColorStop(0.4, 'rgba(125, 211, 252, 0.55)');
          tailGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + 110, cy - 38);
          ctx.stroke();

          ctx.shadowColor = '#fef08a';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Nave espacial (OVNI) com ET na janela passando ocasionalmente à noite na Fase 2
        if (stageConfig.hasUfo && !scene.ufoDestroyed) {
          const ufoCycle = elapsedTime % 14.5;
          if (ufoCycle < 6.4) {
            const ufoProgress = ufoCycle / 6.4;
            const ux = -90 + ufoProgress * (this.width + 180);
            const uy = 86 + Math.sin(elapsedTime * 3.2) * 14;
            this.drawNightUfo(ctx, ux, uy, elapsedTime);
            if (scene.ufoSpeechTimer > 0) {
              ctx.save();
              ctx.fillStyle = '#dcfce7';
              ctx.strokeStyle = OUTLINE;
              ctx.lineWidth = 2.2;
              const bw = 158;
              const bh = 28;
              ctx.beginPath();
              ctx.roundRect(ux - bw / 2, uy - 62, bw, bh, 10);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = OUTLINE;
              ctx.font = 'bold 12px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('Sai fora moleque!!! 👽', ux, uy - 48);
              ctx.restore();
            }
          }
        }

        // Explosão da nave espacial do ET quando atingida por tiro para cima!
        if (scene.ufoExplosion) {
          const ex = scene.ufoExplosion;
          const p = 1 - ex.timer / ex.maxTimer;
          ctx.save();
          ctx.translate(ex.x, ex.y);
          // Bola de fogo + onda de choque
          const r = 24 + p * 88;
          const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
          grad.addColorStop(0, `rgba(254, 249, 195, ${(1 - p).toFixed(2)})`);
          grad.addColorStop(0.45, `rgba(249, 115, 22, ${(0.95 - p * 0.85).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();

          // Destroços metálicos da nave voando
          ctx.fillStyle = '#94a3b8';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          for (let d = 0; d < 7; d += 1) {
            const ang = (d / 7) * Math.PI * 2 + 0.3;
            const dist = p * (95 + (d % 3) * 35);
            ctx.save();
            ctx.translate(Math.cos(ang) * dist, Math.sin(ang) * dist + p * p * 60);
            ctx.rotate(p * 8 + d);
            ctx.fillRect(-7, -3, 14, 6);
            ctx.strokeRect(-7, -3, 14, 6);
            ctx.restore();
          }
          ctx.restore();
        }
      }

      // Avião passando de vez em quando no céu nas fases Jardim Europa (Fases 1 e 3)
      if (stageConfig.isPhaseOne && !scene.skyAirplaneDestroyed) {
        const planeCycle = elapsedTime % 16;
        if (planeCycle < 9.5) {
          const px = -120 + (planeCycle / 9.5) * (this.width + 260);
          const py = 68 + Math.sin(elapsedTime * 1.4) * 6;
          this.drawSkyAirplane(ctx, px, py, 1.0);
        }
      }

      // Aviões passando no céu quando está de dia na Fase 2 (Jardim Juçara II)
      if (stageConfig.hasThieves && timeOfDay === 'day' && !scene.skyAirplaneDestroyed) {
        this.drawSkyAirplane(ctx, ((elapsedTime * 68) % (this.width + 260)) - 130, 74, 1.0);
        this.drawSkyAirplane(
          ctx,
          this.width + 120 - ((elapsedTime * 46 + 300) % (this.width + 260)),
          118,
          -0.75
        );
      }

      // Papai Noel no trenó com renas passando pelo céu na Fase de Natal!
      if (season === 'natal') {
        this.drawSantaSleighInSky(ctx, elapsedTime);
      }

      return;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);

    if (season === 'halloween') {
      grad.addColorStop(0, '#271347');
      grad.addColorStop(0.55, '#592363');
      grad.addColorStop(1, '#d96932');
    } else if (timeOfDay === 'night') {
      grad.addColorStop(0, '#0d1a3a');
      grad.addColorStop(0.65, '#1d3768');
      grad.addColorStop(1, '#2b4d82');
    } else if (timeOfDay === 'sunset') {
      grad.addColorStop(0, '#435fa8');
      grad.addColorStop(0.5, '#de7a54');
      grad.addColorStop(1, '#fbd07c');
    } else if (season === 'inverno') {
      grad.addColorStop(0, '#72b6e6');
      grad.addColorStop(1, '#d8eefc');
    } else if (season === 'natal') {
      grad.addColorStop(0, '#1e88c9');
      grad.addColorStop(1, '#84e0f0');
    } else {
      grad.addColorStop(0, '#3da9fc');
      grad.addColorStop(1, '#b5e8ff');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, GROUND_Y);

    // Estrelas e Lua à noite / Halloween
    if (timeOfDay === 'night' || season === 'halloween') {
      ctx.fillStyle = '#fff9c4';
      for (let i = 0; i < 36; i += 1) {
        const sx = ((i * 97 + 31) % this.width);
        const sy = 24 + ((i * 53) % 150);
        const twinkle = 0.5 + 0.5 * Math.sin(elapsedTime * 3 + i);
        ctx.globalAlpha = 0.35 + twinkle * 0.65;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 2.2 : 1.3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (season === 'halloween') {
        const moonX = this.width * 0.66;
        ctx.fillStyle = '#fff0a8';
        ctx.beginPath();
        ctx.arc(moonX, 118, 66, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const moonX = this.width * 0.48;
        ctx.fillStyle = '#f8f9d2';
        ctx.beginPath();
        ctx.arc(moonX, 78, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#142650';
        ctx.beginPath();
        ctx.arc(moonX + 10, 72, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cometa cruzando o céu noturno periodicamente (em qualquer fase à noite)
      const cometCycle = elapsedTime % 9.5;
      if (cometCycle < 2.2) {
        const progress = cometCycle / 2.2;
        const cx = this.width + 60 - progress * (this.width + 180);
        const cy = 38 + progress * 115;
        ctx.save();
        const tailGrad = ctx.createLinearGradient(cx, cy, cx + 110, cy - 38);
        tailGrad.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
        tailGrad.addColorStop(0.4, 'rgba(125, 211, 252, 0.55)');
        tailGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + 110, cy - 38);
        ctx.stroke();

        ctx.shadowColor = '#fef08a';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Aviões passando no céu quando está de dia na Fase 2 (Jardim Juçara II)
    if (stageConfig.hasThieves && timeOfDay === 'day') {
      this.drawSkyAirplane(ctx, ((elapsedTime * 68) % (this.width + 260)) - 130, 74, 1.0);
      this.drawSkyAirplane(
        ctx,
        this.width + 120 - ((elapsedTime * 46 + 300) % (this.width + 260)),
        118,
        -0.75
      );
    }

    // Papai Noel no trenó com renas passando pelo céu na Fase de Natal!
    if (season === 'natal') {
      this.drawSantaSleighInSky(ctx, elapsedTime);
    }

    // Nuvens em parallax
    const cloudColor =
      season === 'halloween'
        ? '#452463'
        : timeOfDay === 'night'
          ? '#243c6b'
          : timeOfDay === 'sunset'
            ? '#ffe0b5'
            : '#ffffff';

    for (let i = 0; i < 6; i += 1) {
      const cx = (((i * 230 - cameraX * 0.14) % (this.width + 240)) + (this.width + 240)) % (this.width + 240) - 120;
      const cy = 58 + (i % 3) * 34;
      this.drawCloud(ctx, cx, cy, 0.85 + (i % 2) * 0.25, cloudColor);
    }

    // Copas de árvores ao fundo do condomínio (parallax)
    const treeColor =
      season === 'halloween'
        ? '#1d5948'
        : timeOfDay === 'night'
          ? '#223663'
          : season === 'inverno'
            ? '#529e67'
            : '#49a845';
    const treeHighlight =
      season === 'halloween'
        ? '#287a60'
        : timeOfDay === 'night'
          ? '#2f4980'
          : season === 'inverno'
            ? '#7bc48b'
            : '#69c958';

    const treeShadow =
      season === 'halloween'
        ? '#143f33'
        : timeOfDay === 'night'
          ? '#172647'
          : season === 'inverno'
            ? '#3c7a4d'
            : '#2f822b';

    const treeStep = 130;
    const offset = -(cameraX * 0.35) % treeStep;
    for (let x = offset - treeStep; x < this.width + treeStep; x += treeStep) {
      // Sombra traseira da copa (profundidade cel-shading)
      ctx.fillStyle = treeShadow;
      ctx.beginPath();
      ctx.arc(x + 42, 232, 56, 0, Math.PI * 2);
      ctx.arc(x + 92, 224, 62, 0, Math.PI * 2);
      ctx.fill();

      // Copa principal com contorno preto limpo
      ctx.fillStyle = treeColor;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x + 36, 222, 54, 0, Math.PI * 2);
      ctx.arc(x + 82, 212, 62, 0, Math.PI * 2);
      ctx.arc(x + 122, 228, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Highlights iluminados no topo das folhas (estilo Cartoon HQ)
      ctx.fillStyle = treeHighlight;
      ctx.beginPath();
      ctx.arc(x + 32, 202, 24, 0, Math.PI * 2);
      ctx.arc(x + 76, 192, 34, 0, Math.PI * 2);
      ctx.arc(x + 114, 212, 20, 0, Math.PI * 2);
      ctx.fill();

      if (season === 'inverno') {
        ctx.fillStyle = '#eef8ff';
        ctx.beginPath();
        ctx.ellipse(x + 78, 168, 38, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawCloud(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.arc(24, -8, 28, 0, Math.PI * 2);
    ctx.arc(54, -2, 22, 0, Math.PI * 2);
    ctx.arc(26, 8, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSantaSleighInSky(ctx, elapsedTime) {
    // Ciclo contínuo atravessando o céu da esquerda para a direita em trajetória mágica ondulada
    const span = this.width + 460;
    const x = ((elapsedTime * 74) % span) - 230;
    const y = 78 + Math.sin(elapsedTime * 2.1) * 14;
    const tilt = Math.cos(elapsedTime * 2.1) * 0.06;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // 1. Poeira mágica dourada cintilando atrás do trenó
    for (let i = 0; i < 12; i += 1) {
      const tx = -38 - i * 13;
      const ty = 8 + Math.sin(elapsedTime * 6 + i * 0.9) * 8;
      const alpha = Math.max(0.1, 0.92 - i * 0.075);
      const r = i % 2 === 0 ? 2.8 : 1.8;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 255, 255, ${alpha})` : `rgba(253, 224, 71, ${alpha})`;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Rédeas douradas ligando o trenó às 3 renas
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(138, -2);
    ctx.moveTo(14, 2);
    ctx.lineTo(138, 3);
    ctx.stroke();

    // 3. Três Renas galopando no céu (a da frente é o Rudolph com nariz vermelho brilhante!)
    const reindeerOffsets = [56, 98, 140];
    for (let idx = 0; idx < reindeerOffsets.length; idx += 1) {
      const rx = reindeerOffsets[idx];
      const ry = Math.sin(elapsedTime * 8 + idx * 1.4) * 3.5;
      const leg = Math.sin(elapsedTime * 11 + idx * 1.6) * 5;
      const isRudolph = idx === reindeerOffsets.length - 1;

      ctx.save();
      ctx.translate(rx, ry);

      // Pernas galopando
      ctx.strokeStyle = '#5c3317';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 4);
      ctx.lineTo(-10 - leg * 0.7, 14);
      ctx.moveTo(-3, 4);
      ctx.lineTo(-2 + leg * 0.6, 14);
      ctx.moveTo(6, 4);
      ctx.lineTo(9 + leg * 0.7, 14);
      ctx.moveTo(9, 4);
      ctx.lineTo(7 - leg * 0.6, 14);
      ctx.stroke();

      // Corpo da rena
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#1e1b24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, 13, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Coleira vermelha com guizo dourado
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(8, -4);
      ctx.lineTo(11, 3);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(11, 4, 2, 0, Math.PI * 2);
      ctx.fill();

      // Pescoço e cabeça
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#1e1b24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(13, -7, 6.2, 4.6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Galhadas / chifres
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(11, -11);
      ctx.lineTo(8, -19);
      ctx.moveTo(9.5, -15);
      ctx.lineTo(5, -17);
      ctx.moveTo(13, -11);
      ctx.lineTo(14, -19);
      ctx.moveTo(13.5, -15);
      ctx.lineTo(17, -17);
      ctx.stroke();

      // Olho
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(15, -8, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Nariz vermelho brilhante do Rudolph na rena da frente!
      if (isRudolph) {
        const glow = 0.65 + 0.35 * Math.sin(elapsedTime * 10);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.38 * glow})`;
        ctx.beginPath();
        ctx.arc(19.5, -6.5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(19.5, -6.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#1e1b24';
        ctx.beginPath();
        ctx.arc(19, -6.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 4. Trenó vermelho e dourado do Papai Noel
    // Patins dourados
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, 15);
    ctx.lineTo(16, 15);
    ctx.quadraticCurveTo(25, 15, 27, 7);
    ctx.moveTo(-22, 15);
    ctx.lineTo(-22, 8);
    ctx.moveTo(6, 15);
    ctx.lineTo(6, 8);
    ctx.stroke();

    // Saco gigante de presentes atrás do Papai Noel
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#1e1b24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-20, -6, 13, 12, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Caixinhas de presente saindo do saco
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-27, -18, 9, 8);
    ctx.strokeRect(-27, -18, 9, 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-19, -20, 8, 9);
    ctx.strokeRect(-19, -20, 8, 9);

    // Papai Noel sentado no trenó acenando!
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-8, -16, 17, 17, 5);
    ctx.fill();
    ctx.stroke();
    // Cabeça + Barba branca fofa
    ctx.fillStyle = '#fcd5b5';
    ctx.beginPath();
    ctx.arc(1, -22, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2.5, -18.5, 6, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    // Gorro vermelho com pompom branco
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-5, -26);
    ctx.lineTo(7, -26);
    ctx.lineTo(-4, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -27.5, 14, 3);
    ctx.beginPath();
    ctx.arc(-5, -36, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Braço acenando
    const wave = Math.sin(elapsedTime * 10) * 4;
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(6, -12);
    ctx.lineTo(14, -20 + wave);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(14.5, -20.5 + wave, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Corpo do trenó vermelho com friso dourado (na frente)
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#1e1b24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, -8);
    ctx.quadraticCurveTo(-36, 10, -18, 10);
    ctx.lineTo(14, 10);
    ctx.quadraticCurveTo(24, 10, 22, -4);
    ctx.lineTo(10, -4);
    ctx.quadraticCurveTo(4, 2, -6, 2);
    ctx.lineTo(-24, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, 2);
    ctx.lineTo(18, 2);
    ctx.stroke();

    // Balãozinho "Ho Ho Ho!!" discreto
    if (Math.sin(elapsedTime * 1.6) > 0.15) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#1e1b24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-24, -56, 62, 18, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b91c1c';
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Ho Ho Ho!!', 7, -44);
    }

    ctx.restore();
  }

  drawSkyAirplane(ctx, x, y, scaleX) {
    const dir = scaleX >= 0 ? 1 : -1;
    const absScale = Math.abs(scaleX);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * absScale, absScale);

    // Rastro branco de condensação atrás do avião
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(-34, 2);
    ctx.lineTo(-118, 4);
    ctx.stroke();
    ctx.setLineDash([]);

    const planeSprite = this.assets.get('skyAirplane');
    if (planeSprite) {
      const targetW = 92;
      const targetH = Math.max(30, Math.min(54, Math.round((planeSprite.height / planeSprite.width) * targetW)));
      ctx.drawImage(planeSprite, -targetW / 2, -targetH / 2, targetW, targetH);
      ctx.restore();
      return;
    }

    // Fuselagem branca cartoon
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Faixa azul lateral e janelinha da cabine
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-16, 0, 32, 2.5);
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(14, -2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Cauda e asas
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-18, -3);
    ctx.lineTo(-24, -13);
    ctx.lineTo(-11, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-12, 12);
    ctx.lineTo(6, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawRoadAndSidewalk(ctx, scene) {
    const { cameraX, timeOfDay, stageConfig } = scene;
    const isNight = timeOfDay === 'night' || stageConfig.season === 'halloween';

    // Faixa de grama atrás da calçada com gradiente cel-shading + tufinhos
    const grassGrad = ctx.createLinearGradient(0, 354, 0, 410);
    if (stageConfig.season === 'inverno') {
      grassGrad.addColorStop(0, '#d6edf7');
      grassGrad.addColorStop(1, '#a9cfe0');
    } else if (isNight) {
      grassGrad.addColorStop(0, '#1e4535');
      grassGrad.addColorStop(1, '#2b6149');
    } else {
      grassGrad.addColorStop(0, '#4ca634');
      grassGrad.addColorStop(0.55, '#67c247');
      grassGrad.addColorStop(1, '#4f9e34');
    }
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, 354, this.width, 56);

    // Tufinhos de grama cartoon + florzinhas sutis ao longo do gramado
    ctx.strokeStyle = isNight ? '#17382a' : '#2f7a1f';
    ctx.lineWidth = 2;
    const tuftStep = 84;
    const tuftOff = -(cameraX % tuftStep);
    for (let x = tuftOff - tuftStep; x < this.width + tuftStep; x += tuftStep) {
      ctx.beginPath();
      ctx.moveTo(x + 22, 396);
      ctx.lineTo(x + 19, 387);
      ctx.moveTo(x + 22, 396);
      ctx.lineTo(x + 26, 388);
      ctx.moveTo(x + 62, 376);
      ctx.lineTo(x + 59, 369);
      ctx.moveTo(x + 62, 376);
      ctx.lineTo(x + 66, 370);
      ctx.stroke();

      if (stageConfig.season !== 'inverno' && !isNight) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(x + 42, 384, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x + 74, 392, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Calçada de paver + meio-fio
    ctx.fillStyle = isNight ? '#7c8ca8' : '#dcd1be';
    ctx.fillRect(0, 404, this.width, 22);
    ctx.fillStyle = isNight ? '#5c6b87' : '#b7ab97';
    ctx.fillRect(0, 424, this.width, 8);

    // Rua de paver claro
    ctx.fillStyle = isNight ? '#6e7e9c' : '#e5d8c3';
    ctx.fillRect(0, 432, this.width, this.height - 432);

    // Linhas do paver intertravado
    ctx.strokeStyle = isNight ? 'rgba(30, 38, 62, 0.35)' : 'rgba(130, 114, 92, 0.35)';
    ctx.lineWidth = 1.5;
    const brickW = 36;
    const offsetX = -(cameraX % brickW);
    for (let row = 0; row < 6; row += 1) {
      const y = 438 + row * 18;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();

      const stagger = (row % 2) * (brickW / 2);
      for (let x = offsetX - brickW + stagger; x < this.width + brickW; x += brickW) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 18);
        ctx.stroke();
      }
    }

    // Linha superior da calçada
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 404);
    ctx.lineTo(this.width, 404);
    ctx.stroke();
  }

  drawHouse(ctx, house, scene) {
    const x = house.x;
    const baseY = 358;
    const season = scene.stageConfig.season;
    const isNight = scene.timeOfDay === 'night' || season === 'halloween';
    const whiteWall = isNight ? '#b5c3db' : '#f4f6f9';
    const roofTrim = isNight ? '#d6e1f2' : '#ffffff';

    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;

    // Sombra suave da casa na grama
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, baseY + 5, 134, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Casa Oficial Única ilustrada do Condomínio Carpe Diem Village (todas as 30 casas iguais)
    const officialHouse = this.assets.get('houseOfficial');
    if (officialHouse) {
      const targetH = 196;
      const targetW = Math.round((officialHouse.width / officialHouse.height) * targetH);
      const drawX = x - targetW / 2;
      const drawY = baseY - targetH + 10;

      ctx.save();
      if (isNight) {
        ctx.filter = 'brightness(0.75) saturate(0.95)';
      }
      ctx.drawImage(officialHouse, drawX, drawY, targetW, targetH);
      ctx.restore();

      // Spot de luz quente aconchegante na fachada à noite
      if (isNight) {
        const spot = ctx.createRadialGradient(x - 56, baseY - 125, 4, x - 56, baseY - 82, 74);
        spot.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
        spot.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(drawX, drawY, targetW, targetH);
      }

      // Pisantes de concreto no jardim
      ctx.fillStyle = isNight ? '#9ca8bf' : '#e0e3e8';
      for (let p = 0; p < 3; p += 1) {
        ctx.fillRect(x + 56, baseY + 8 + p * 14, 46, 8);
      }

      // Mesa de sinuca sob o pergolado da casa do Dorival (Casa 1)
      if (house.number === 1) {
        this.drawDorivalPoolTable(ctx, x + 98, baseY + 16);
      }

      // Duas motos na garagem + cachorros (Golden e Bernese) à esquerda da Milena (Casa 4)
      // Quando o Pirulito pega eles para passear, eles saem da grama e só voltam quando o passeio acaba!
      if (house.number === 4) {
        this.drawMilenaMotorcycles(ctx, x + 118, baseY + 14, isNight);
        if (!scene.dogWalkState && !scene.anyRemoteWalkingDogs) {
          this.drawMilenaDogs(ctx, x - 6, baseY + 30, scene.elapsedTime);
        }
      }

      // Flores coloridas no jardim da Casa 10 (Mario & Miriam — à esquerda da lixeira!)
      if (house.number === 10) {
        this.drawHouse10Flowers(ctx, x - 126, baseY + 32, scene.elapsedTime);
      }

      // Pitbull branco deitado no gramado da casa do Thiago (Casa 30), olhando para a rua e piscando (ausente na Fase 10 pois ela fugiu!)
      if (house.number === 30 && !scene.stageConfig.isFindLuaStage) {
        this.drawThiagoWhitePitbull(ctx, x + 118, baseY + 28, scene.elapsedTime);
      }

      // Carro preto (modelo Ford Bronco Sport) na garagem da Dani (Casa 14)
      if (house.number === 14) {
        this.drawDaniBlackBronco(ctx, x + 92, baseY + 12, isNight);
      }

      // Fusca verde claro com capa preta protetora na garagem do Guina (Casa 15)
      if (house.number === 15) {
        this.drawGuinaFusca(ctx, x + 92, baseY + 14);
        if (scene.michaelGuinaEvent) {
          this.drawHouse15MichaelDoor(ctx, x, baseY, scene.michaelGuinaEvent, scene.elapsedTime);
        }
      }

      // Fiat Doblò cinza-grafite (traseira com vidro direito vermelho) na garagem do Nato (Casa 17)
      if (house.number === 17) {
        this.drawNatoDoblo(ctx, x + 92, baseY + 14, isNight);
      }

      // Bandeira da Inglaterra fincada na grama da Casa 13 (Casa da Mari)
      if (house.number === 13) {
        this.drawEnglandFlag(ctx, x + 84, baseY + 36, scene.elapsedTime);
      }

      // Tênis perdido jogado na grama da Casa 18
      if (house.number === 18) {
        this.drawLostSneaker(ctx, x + 78, baseY + 36);
      }

      // Kombi branca infantil no quintal da Casa 23 (para criança entrar e brincar!)
      if (house.number === 23) {
        this.drawKidsWhiteKombi(ctx, x + 94, baseY + 26, scene.elapsedTime);
      }

      // Dois cachorrinhos (Shih Tzu preto/branco + filhote Beagle caramelo/branco) na Casa 25
      if (house.number === 25) {
        this.drawHouse25Dogs(ctx, x - 6, baseY + 32, scene.elapsedTime);
      }

      // Placa numérica da casa bem visível
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(x - 20, baseY - 30, 40, 22, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(house.number), x, baseY - 19);
    } else {
      // Fallback vetorial padronizado
      const wallGrad = ctx.createLinearGradient(x - 125, baseY - 148, x + 125, baseY);
      wallGrad.addColorStop(0, isNight ? '#c2d0e6' : '#ffffff');
      wallGrad.addColorStop(0.65, whiteWall);
      wallGrad.addColorStop(1, isNight ? '#96a7c4' : '#dfe5ee');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(x - 125, baseY - 148, 250, 148);
      ctx.strokeRect(x - 125, baseY - 148, 250, 148);

      ctx.fillStyle = roofTrim;
      ctx.fillRect(x - 130, baseY - 166, 200, 26);
      ctx.strokeRect(x - 130, baseY - 166, 200, 26);

      ctx.fillStyle = isNight ? '#875736' : '#ba7444';
      ctx.fillRect(x - 114, baseY - 136, 98, 136);
      ctx.strokeRect(x - 114, baseY - 136, 98, 136);

      ctx.fillStyle = '#383d47';
      ctx.fillRect(x - 8, baseY - 102, 42, 102);
      ctx.strokeRect(x - 8, baseY - 102, 42, 102);

      ctx.fillStyle = isNight ? '#ffd56b' : '#9ad0ec';
      ctx.fillRect(x + 48, baseY - 98, 56, 48);
      ctx.strokeRect(x + 48, baseY - 98, 56, 48);

      ctx.fillStyle = '#262930';
      ctx.fillRect(x + 28, baseY - 116, 124, 10);
      ctx.strokeRect(x + 28, baseY - 116, 124, 10);
      ctx.fillRect(x + 36, baseY - 106, 8, 106);
      ctx.fillRect(x + 140, baseY - 106, 8, 106);

      ctx.fillStyle = isNight ? '#9ca8bf' : '#e0e3e8';
      for (let p = 0; p < 3; p += 1) {
        ctx.fillRect(x + 56, baseY + 8 + p * 14, 46, 8);
      }

      if (house.number === 14) {
        this.drawDaniBlackBronco(ctx, x + 92, baseY + 12, isNight);
      }

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(x - 42, baseY - 124, 36, 24, 5);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(house.number), x - 24, baseY - 112);
    }

    // Decorações sazonais nas casas
    if (season === 'natal') {
      this.drawHouseChristmasDecor(ctx, x, baseY, scene.elapsedTime, house.number);
    } else if (season === 'inverno') {
      ctx.fillStyle = '#f2fbff';
      ctx.beginPath();
      ctx.roundRect(x - 132, baseY - 172, 204, 11, 5);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (season === 'halloween') {
      this.drawHouseHalloweenDecor(ctx, x, baseY, scene.elapsedTime);
    }

    ctx.restore();
  }

  drawHouse10Flowers(ctx, cx, groundY, t) {
    ctx.save();

    // 1. Círculo/oval de pedrinhas brancas no gramado à esquerda da lixeira
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 1, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pedrinhas brancas arredondadas preenchendo o círculo
    const pebbles = [
      [-22, -2, 4.5, 3],
      [-13, -5, 4, 2.8],
      [-4, -6, 4.8, 3],
      [6, -5, 4.2, 2.8],
      [16, -3, 4.6, 3],
      [24, 0, 3.8, 2.6],
      [-24, 3, 4, 2.6],
      [-15, 4, 4.8, 3],
      [-5, 2, 4.5, 3],
      [5, 3, 4.6, 3],
      [15, 4, 4.2, 2.8],
      [-8, 6, 4, 2.5],
      [3, 7, 4.2, 2.5],
      [12, 0, 3.8, 2.5]
    ];
    for (const [px, py, rx, ry] of pebbles) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx + px, groundY + py, rx, ry, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 2. Rosas coloridas em volta do círculo de pedrinhas brancas
    const roses = [
      { ox: -32, oy: -4, h: 17, color: '#e11d48', inner: '#9f1239' },
      { ox: -22, oy: -9, h: 19, color: '#f472b6', inner: '#be185d' },
      { ox: -8, oy: -11, h: 20, color: '#dc2626', inner: '#7f1d1d' },
      { ox: 8, oy: -11, h: 19, color: '#facc15', inner: '#ca8a04' },
      { ox: 22, oy: -9, h: 18, color: '#ec4899', inner: '#9d174d' },
      { ox: 32, oy: -3, h: 16, color: '#e11d48', inner: '#881337' },
      { ox: -26, oy: 7, h: 14, color: '#fb7185', inner: '#be123c' },
      { ox: 0, oy: 9, h: 13, color: '#ffffff', inner: '#fda4af' },
      { ox: 26, oy: 7, h: 14, color: '#dc2626', inner: '#991b1b' }
    ];

    for (let i = 0; i < roses.length; i += 1) {
      const r = roses[i];
      const bx = cx + r.ox;
      const by = groundY + r.oy;
      const sway = Math.sin(t * 2.5 + i * 0.85) * 1.8;
      const fx = bx + sway;
      const fy = by - r.h;

      // Caule verde com folhinhas de roseira
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.4, by - r.h * 0.5, fx, fy);
      ctx.stroke();

      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.ellipse(bx - 3.5, by - r.h * 0.45, 3.8, 1.9, -0.5, 0, Math.PI * 2);
      ctx.ellipse(bx + 3.5, by - r.h * 0.35, 3.8, 1.9, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Botão de rosa arredondado + espiral interna de pétalas
      ctx.fillStyle = r.color;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(fx, fy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = r.inner;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.1, 0.2, Math.PI * 1.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx, fy, 1.4, Math.PI * 0.5, Math.PI * 2.1);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawNatoDoblo(ctx, cx, groundY, isNight) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Sombra sob a Fiat Doblò na garagem
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 44, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pneus traseiros aparecendo nas extremidades + escapamento
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(-36, -12, 13, 15, 3);
    ctx.roundRect(23, -12, 13, 15, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(16, -2, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barrinhas de rack no teto
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-26, -74, 5, 5);
    ctx.fillRect(21, -74, 5, 5);

    // Carroceria traseira alta cinza-grafite da Fiat Doblò
    const bodyGrad = ctx.createLinearGradient(-38, -70, 38, -8);
    bodyGrad.addColorStop(0, '#5a6069');
    bodyGrad.addColorStop(0.55, '#4b5058');
    bodyGrad.addColorStop(1, '#373b42');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-38, -70, 76, 60, 10);
    ctx.fill();
    ctx.stroke();

    // Divisão vertical assimétrica das duas portas traseiras
    ctx.strokeStyle = '#1e2228';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -68);
    ctx.lineTo(8, -14);
    ctx.stroke();

    // Vidro traseiro ESQUERDO (escuro + limpador)
    ctx.fillStyle = '#1e242c';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-30, -64, 34, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Limpador no vidro esquerdo
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -37);
    ctx.lineTo(2, -55);
    ctx.stroke();

    // Vidro traseiro DIREITO VERMELHO (destaque fiel à imagem anexada!)
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(12, -64, 20, 24, 4);
    ctx.fill();
    ctx.stroke();
    // Brilho sutil no vidro vermelho
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(14, -62, 7, 10);

    // Lanternas traseiras verticais nas duas laterais (brilham à noite!)
    for (const lx of [-37, 32]) {
      ctx.fillStyle = isNight ? '#ef4444' : '#991b1b';
      if (isNight) {
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 8;
      }
      ctx.fillRect(lx, -58, 5, 28);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(lx + 0.5, -47, 4, 6);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(lx, -58, 5, 28);
    }

    // Logo redondo FIAT à esquerda + maçaneta preta central
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(-25, -31, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(-25, -31, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(-2, -33, 8, 4, 1.5);
    ctx.fill();

    // Letreiro "Doblò" à direita
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 5.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Doblò', 22, -30);

    // Placa traseira cinza "Doblò"
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-24, -22, 24, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 6.5px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Doblò', -12, -17.5);

    // Para-choque traseiro largo
    ctx.fillStyle = '#2d3138';
    ctx.beginPath();
    ctx.roundRect(-39, -13, 78, 7, 3);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawLostSneaker(ctx, sx, groundY) {
    ctx.save();
    ctx.translate(sx, groundY);
    ctx.rotate(-0.24);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;

    // Sombra na grama
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 15, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Solado branco do tênis
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-13, -3, 26, 5.5, 2.5);
    ctx.fill();
    ctx.stroke();

    // Cabedal azul-esportivo do tênis perdido
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(-12, -3);
    ctx.lineTo(-10, -13);
    ctx.lineTo(-2, -13);
    ctx.quadraticCurveTo(3, -8, 12, -7);
    ctx.lineTo(12, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Detalhe lateral branco
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(5, -5.5);
    ctx.stroke();

    // Cadarço branco solto caído na grama
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(6, -15, 11, -11);
    ctx.quadraticCurveTo(15, -8, 17, -1);
    ctx.stroke();

    ctx.restore();
  }

  drawLockerRoomScene(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    const st = scene.lockerState;
    const geom = scene.lockerLayout;
    const lr = geom.lockerRect;

    // 1. Parede interna moderna da sala de encomendas
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
    wallGrad.addColorStop(0, '#e2e8f0');
    wallGrad.addColorStop(0.76, '#cbd5e1');
    wallGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, h);

    // Luminárias LED no teto
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#fef9c3';
    ctx.shadowBlur = 16;
    ctx.fillRect(w * 0.22, 12, 130, 8);
    ctx.fillRect(w * 0.62, 12, 130, 8);
    ctx.shadowBlur = 0;

    // Piso porcelanato em perspectiva na base
    const floorY = lr.y + lr.h - 6;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = -4; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + i * 95, floorY);
      ctx.lineTo(w / 2 + i * 165, h);
      ctx.stroke();
    }

    // Letreiro acima do armário + Mostrador de Tempo Regressivo
    const secsLeft = Math.max(0, Math.ceil(st.timeLeft ?? 45));
    const lowTime = secsLeft <= 10;
    const blinkLow = lowTime && Math.sin(t * 14) > 0;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 260, 56, 400, 32, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 14.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📦 SALA DO ARMÁRIO DE ENCOMENDAS • 1ª PESSOA', w / 2 - 60, 72);

    // Mostrador digital de tempo (⏱️ 45s) ao lado do letreiro
    ctx.fillStyle = blinkLow ? '#991b1b' : '#0f172a';
    ctx.strokeStyle = lowTime ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(w / 2 + 152, 56, 106, 32, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lowTime ? '#fecaca' : '#7dd3fc';
    ctx.font = '900 15px monospace';
    ctx.fillText(`⏱️ ${String(secsLeft).padStart(2, '0')}s`, w / 2 + 205, 72);

    // 2. Estrutura principal do Armário Inteligente
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(lr.x, lr.y, lr.w, lr.h, 12);
    ctx.fill();
    ctx.stroke();

    // 3. Desenho das 18 portas (pequenas, médias e grandes)
    const redDoorSet = new Set(Array.isArray(st.redDoorIds) ? st.redDoorIds : []);
    for (const door of geom.doorRects) {
      const isActive = st.qrScanned && door.id === st.activeDoorId;
      const isRedTrap = st.qrScanned && redDoorSet.has(door.id);
      const isJustOpened = door.id === st.openFlashDoorId;
      const pulse = 0.5 + 0.5 * Math.sin(t * 11);

      ctx.save();
      if (isActive || isJustOpened) {
        // Fundo escuro interno com a caixa amarela da encomenda aparecendo na porta aberta!
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(door.x, door.y, door.w, door.h, 6);
        ctx.fill();

        // Pacote amarelo dentro do compartimento
        const pkgW = Math.min(door.w * 0.54, 52);
        const pkgH = Math.min(door.h * 0.52, 42);
        const px = door.x + (door.w - pkgW) / 2;
        const py = door.y + door.h - pkgH - 8;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px, py, pkgW, pkgH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px + pkgW * 0.42, py, pkgW * 0.16, pkgH);

        // Borda verde neon brilhante indicando que esta porta está acesa!
        ctx.strokeStyle = isJustOpened ? '#fde047' : `rgba(74, 222, 128, ${0.7 + pulse * 0.3})`;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(door.x + 1.5, door.y + 1.5, door.w - 3, door.h - 3);
      } else if (isRedTrap) {
        // Porta armadilha com encomenda VERMELHA (se clicar perde vida!)
        ctx.fillStyle = '#1f0909';
        ctx.beginPath();
        ctx.roundRect(door.x, door.y, door.w, door.h, 6);
        ctx.fill();

        const pkgW = Math.min(door.w * 0.54, 52);
        const pkgH = Math.min(door.h * 0.52, 42);
        const px = door.x + (door.w - pkgW) / 2;
        const py = door.y + door.h - pkgH - 8;
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px, py, pkgW, pkgH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(px + pkgW * 0.42, py, pkgW * 0.16, pkgH);
        ctx.fillStyle = '#fef2f2';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✖', px + pkgW / 2, py + pkgH / 2 + 1);

        ctx.strokeStyle = `rgba(239, 68, 68, ${0.72 + pulse * 0.28})`;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(door.x + 1.5, door.y + 1.5, door.w - 3, door.h - 3);
      } else {
        // Porta metálica fechada
        const doorGrad = ctx.createLinearGradient(door.x, door.y, door.x, door.y + door.h);
        doorGrad.addColorStop(0, '#475569');
        doorGrad.addColorStop(1, '#334155');
        ctx.fillStyle = doorGrad;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(door.x, door.y, door.w, door.h, 6);
        ctx.fill();
        ctx.stroke();

        // Puxador discreto da porta
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(door.x + 7, door.y + door.h / 2 - 8, 4, 16);
      }

      // Número da porta (01..18) + tamanho (P/M/G)
      ctx.fillStyle = isActive ? '#bbf7d0' : isRedTrap ? '#fecaca' : '#e2e8f0';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(String(door.id).padStart(2, '0'), door.x + 7, door.y + 5);

      // LED indicador no canto superior direito da porta
      const ledX = door.x + door.w - 11;
      const ledY = door.y + 11;
      if (isActive) {
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 12 + pulse * 6;
        ctx.fillStyle = '#4ade80';
      } else if (isRedTrap) {
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12 + pulse * 6;
        ctx.fillStyle = '#ff3b30';
      } else {
        ctx.fillStyle = '#7f1d1d';
      }
      ctx.beginPath();
      ctx.arc(ledX, ledY, isActive || isRedTrap ? 5.2 : 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // 4. Painel Central: Tela Digital + Leitor de QR Code
    const scr = geom.screenRect;
    const qr = geom.qrRect;

    // Moldura da Tela Digital
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(scr.x, scr.y, scr.w, scr.h, 8);
    ctx.fill();
    ctx.stroke();

    // Conteúdo da Tela Digital
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CARPE LOCKER OS', scr.x + scr.w / 2, scr.y + 15);

    ctx.fillStyle = st.qrScanned ? '#4ade80' : '#fde047';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText(st.screenStatus, scr.x + scr.w / 2, scr.y + scr.h * 0.48);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`📦 ${st.collected}/${st.target}`, scr.x + scr.w / 2, scr.y + scr.h * 0.74);

    // Barrinha de tempo do LED aceso na tela digital
    if (st.qrScanned && st.activeDoorId !== null) {
      const ratio = Math.max(0, Math.min(1, st.doorTimer / Math.max(0.1, st.doorMaxTime)));
      const barW = scr.w - 18;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(scr.x + 9, scr.y + scr.h - 12, barW, 6);
      ctx.fillStyle = ratio > 0.35 ? '#4ade80' : '#ef4444';
      ctx.fillRect(scr.x + 9, scr.y + scr.h - 12, barW * ratio, 6);
    }

    // Leitor de QR Code abaixo da tela digital
    const qrPulse = 0.5 + 0.5 * Math.sin(t * 9);
    ctx.fillStyle = '#09090b';
    ctx.strokeStyle = !st.qrScanned ? `rgba(250, 204, 21, ${0.65 + qrPulse * 0.35})` : '#22c55e';
    ctx.lineWidth = !st.qrScanned ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(qr.x, qr.y, qr.w, qr.h, 6);
    ctx.fill();
    ctx.stroke();

    // Ícone de QR Code + linha laser vermelha/verde de leitura
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText(st.qrScanned ? 'QR OK ✅' : 'LEITOR QR', qr.x + qr.w / 2, qr.y + qr.h * 0.35);

    const laserY = qr.y + qr.h * 0.58 + Math.sin(t * 7) * (qr.h * 0.16);
    ctx.strokeStyle = st.qrScanned ? '#4ade80' : '#ef4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(qr.x + 8, laserY);
    ctx.lineTo(qr.x + qr.w - 8, laserY);
    ctx.stroke();

    if (!st.qrScanned) {
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.font = 'bold 13px sans-serif';
      const bob = Math.sin(t * 7) * 4;
      ctx.strokeText('👆 CLIQUE NO QR CODE!', qr.x + qr.w / 2, qr.y + qr.h + 18 + bob);
      ctx.fillText('👆 CLIQUE NO QR CODE!', qr.x + qr.w / 2, qr.y + qr.h + 18 + bob);
    }

    // 5. Braço e Mão do Pirulito em 1ª Pessoa (avança quando clica para pegar a encomenda!)
    const baseHandX = w * 0.78;
    const baseHandY = h + 20;
    let handX = baseHandX + (st.aimX - w / 2) * 0.22;
    let handY = h - 38 + (st.aimY - h / 2) * 0.12;
    if (st.handAnim) {
      const p = 1 - st.handAnim.timer / st.handAnim.maxTimer;
      const reach = Math.sin(p * Math.PI);
      handX = handX + (st.handAnim.targetX - handX) * reach;
      handY = handY + (st.handAnim.targetY - handY) * reach;
    }

    ctx.save();
    // Braço em perspectiva saindo da parte inferior
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseHandX, baseHandY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    ctx.strokeStyle = '#f2c2a2';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(baseHandX, baseHandY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Relógio Rolex dourado no pulso do Pirulito em 1ª pessoa!
    const wristX = handX + (baseHandX - handX) * 0.26;
    const wristY = handY + (baseHandY - handY) * 0.26;
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wristX, wristY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(wristX, wristY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Mãozinha aberta na ponta
    ctx.font = '38px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✋', handX, handY - 6);
    ctx.restore();

    // 6. Mira em 1ª Pessoa seguindo o cursor/toque/teclado
    const ax = st.aimX;
    const ay = st.aimY;
    let onTarget = false;
    let onRedTrap = false;
    if (!st.qrScanned) {
      onTarget = ax >= qr.x - 12 && ax <= qr.x + qr.w + 12 && ay >= qr.y - 12 && ay <= qr.y + qr.h + 12;
    } else {
      const activeDoor = geom.doorRects.find((d) => d.id === st.activeDoorId);
      if (activeDoor) {
        onTarget = ax >= activeDoor.x && ax <= activeDoor.x + activeDoor.w && ay >= activeDoor.y && ay <= activeDoor.y + activeDoor.h;
      }
      if (!onTarget && redDoorSet.size > 0) {
        onRedTrap = geom.doorRects.some(
          (d) => redDoorSet.has(d.id) && ax >= d.x && ax <= d.x + d.w && ay >= d.y && ay <= d.y + d.h
        );
      }
    }

    ctx.save();
    ctx.translate(ax, ay);
    ctx.strokeStyle = onTarget ? '#4ade80' : onRedTrap ? '#ef4444' : '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, onTarget ? 22 : 18, 0, Math.PI * 2);
    ctx.stroke();

    // Linhas da mira (crosshair)
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(-10, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(28, 0);
    ctx.moveTo(0, -28);
    ctx.lineTo(0, -10);
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 28);
    ctx.stroke();

    ctx.fillStyle = onTarget ? '#4ade80' : '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHouse25Dogs(ctx, cx, groundY, t) {
    // Cachorro 1: Shih Tzu peludinho preto e branco + Cachorro 2: Filhotinho Beagle caramelo e branco
    this.drawBlackWhiteShihTzu(ctx, cx - 22, groundY + 4, t);
    this.drawBeaglePuppy(ctx, cx + 22, groundY + 6, t);
  }

  drawBlackWhiteShihTzu(ctx, cx, groundY, t) {
    const isBlinking = (t % 3.4) > 3.22;
    const wag = Math.sin(t * 6.2) * 3.5;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 20, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabo bem felpudo preto e branco enrolado pra cima abanando (igual à foto!)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(14, -22 + wag * 0.4, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(16 + wag * 0.3, -24, 5.2, 0, Math.PI * 2);
    ctx.fill();

    // Patinhas brancas peludinhas
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-13, -7, 7, 9, 3);
    ctx.roundRect(-4, -7, 7, 9, 3);
    ctx.roundRect(7, -7, 7, 9, 3);
    ctx.fill();
    ctx.stroke();

    // Corpo peludinho preto com peito/barriga branca
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(1, -13, 15, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Manchinha de pelo branco fofo na lateral/peito
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-6, -9, 6.5, 5.5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça fofa preta com orelhas caídas peludas
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(-15, -18, 4.5, 8.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(-3, -18, 4.5, 8.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-9, -21, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focinho branquinho + narizinho preto
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-9, -18, 4.6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-9, -19, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Olhinhos brilhando/piscando
    if (isBlinking) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-13.5, -22);
      ctx.lineTo(-10.5, -22);
      ctx.moveTo(-7.5, -22);
      ctx.lineTo(-4.5, -22);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-12, -22, 1.7, 0, Math.PI * 2);
      ctx.arc(-6, -22, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(-12, -22, 0.9, 0, Math.PI * 2);
      ctx.arc(-6, -22, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawBeaglePuppy(ctx, cx, groundY, t) {
    const isBlinking = ((t + 1.1) % 3.2) > 3.02;
    const wag = Math.sin(t * 8.5) * 4;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.7;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabinho fino em pé com pontinha branca abanando (igual ao filhotinho da foto!)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, -11);
    ctx.quadraticCurveTo(-16, -18, -12 + wag * 0.5, -25);
    ctx.stroke();
    ctx.strokeStyle = '#b86d35';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-12 + wag * 0.5, -25, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.7;

    // Patinhas brancas fininhas de filhote
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-10, -7, 4.5, 9, 2);
    ctx.roundRect(-2, -7, 4.5, 9, 2);
    ctx.roundRect(6, -7, 4.5, 9, 2);
    ctx.fill();
    ctx.stroke();

    // Corpo caramelo com peito branco
    ctx.fillStyle = '#b86d35';
    ctx.beginPath();
    ctx.ellipse(0, -11, 12, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(6, -8.5, 5.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça caramelo e branca do Beagle filhote
    ctx.fillStyle = '#b86d35';
    ctx.beginPath();
    ctx.arc(11, -17, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Listra branca na testa + focinho branco
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(14.5, -15, 5.2, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(11.5, -23.5, 2.8, 6);

    // Orelhinha comprida caída caramelo (clássica de Beagle!)
    ctx.fillStyle = '#9c5624';
    ctx.beginPath();
    ctx.ellipse(6.5, -14.5, 4, 7.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Narizinho marrom + olho piscando
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(19, -15.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(12, -18.5);
      ctx.lineTo(15, -18.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(13.5, -18.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawKidsWhiteKombi(ctx, cx, groundY, t) {
    const wave = Math.sin(t * 5.2) * 3;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Sombra no quintal
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carroceria branca arredondada da mini-Kombi infantil de brinquedo
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-42, -52, 84, 46, 12);
    ctx.fill();
    ctx.stroke();

    // Faixa sutil creme/cinza clara no meio da carroceria branca
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(-40, -28, 80, 12);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-40, -28);
    ctx.lineTo(40, -28);
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Janelinhas abertas (traseira, lateral e cabine dianteira)
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.roundRect(-34, -46, 18, 15, 4);
    ctx.roundRect(-12, -46, 22, 15, 4);
    ctx.roundRect(15, -46, 21, 15, 4);
    ctx.fill();
    ctx.stroke();

    // Portinha lateral infantil aberta para entrar e brincar
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-12, -46, 22, 36);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(5, -24, 3.5, 2.2);

    // NPC do Felipinho feliz dentro da Kombi acenando pela janela!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    // Pijama macacão azul-bebê com estampinha amarela do Felipinho
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.roundRect(18, -36, 13, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(22, -32.5, 1.2, 0, Math.PI * 2);
    ctx.arc(27, -33, 1.2, 0, Math.PI * 2);
    ctx.fill();
    // Cabeça clarinha do Felipinho sorrindo
    ctx.fillStyle = '#fde2cc';
    ctx.beginPath();
    ctx.arc(24.5, -39.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cabelo loiro
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(24.5, -41.5, 5.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Olhos claros (azul claro) + sorrisinho fofo
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(22.6, -39.5, 1.2, 0, Math.PI * 2);
    ctx.arc(26.4, -39.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(24.5, -37.2, 1.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
    // Mãozinha clarinha do Felipinho acenando pra fora da janela!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#fde2cc';
    ctx.beginPath();
    ctx.arc(14, -36 + wave, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Emblema redondinho clássico na frente + farol redondo fofo
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(38, -22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(41, -15, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Para-choque dianteiro e traseiro brancos/cromados
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-46, -12, 9, 6, 2);
    ctx.roundRect(38, -12, 9, 6, 2);
    ctx.fill();
    ctx.stroke();

    // Rodinhas pretas com calotas brancas
    for (const wx of [-24, 24]) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, -6, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(wx, -6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawEnglandFlag(ctx, fx, groundY, t) {
    ctx.save();
    ctx.translate(fx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Tufinho de grama e sombra na base do mastro fincado no chão
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mastro metálico fincado na grama
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-2.5, -78, 5, 80);
    ctx.strokeRect(-2.5, -78, 5, 80);

    // Ponteira dourada no topo do mastro
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -81, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bandeira da Inglaterra (fundo branco + Cruz de São Jorge vermelha) ondulando ao vento
    const wave = Math.sin(t * 4.5) * 3.5;
    const wave2 = Math.cos(t * 4.5) * 2.5;
    const w = 48;
    const h = 30;
    const topY = -76;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(2.5, topY);
    ctx.quadraticCurveTo(2.5 + w * 0.5, topY + wave, 2.5 + w, topY + wave2);
    ctx.lineTo(2.5 + w, topY + h + wave2);
    ctx.quadraticCurveTo(2.5 + w * 0.5, topY + h + wave, 2.5, topY + h);
    ctx.closePath();

    // Fundo branco da bandeira
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.save();
    ctx.clip();

    // Cruz vermelha central da Inglaterra (horizontal e vertical)
    ctx.fillStyle = '#dc2626';
    // Barra horizontal acompanhando a ondulação
    ctx.beginPath();
    ctx.moveTo(2.5, topY + h * 0.37);
    ctx.quadraticCurveTo(2.5 + w * 0.5, topY + h * 0.37 + wave, 2.5 + w, topY + h * 0.37 + wave2);
    ctx.lineTo(2.5 + w, topY + h * 0.63 + wave2);
    ctx.quadraticCurveTo(2.5 + w * 0.5, topY + h * 0.63 + wave, 2.5, topY + h * 0.63);
    ctx.closePath();
    ctx.fill();

    // Barra vertical
    ctx.fillRect(2.5 + w * 0.42, topY - 4, w * 0.16, h + 10);
    ctx.restore();

    // Contorno da bandeira
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  drawMilenaDogs(ctx, cx, groundY, t) {
    // 1 Golden Retriever sentado à esquerda + 1 Bernese Mountain Dog deitado à direita (fiel à foto)
    this.drawGoldenRetriever(ctx, cx - 20, groundY + 6, t, 0.0);
    this.drawBerneseDog(ctx, cx + 22, groundY + 8, t);
  }

  drawGoldenRetriever(ctx, cx, groundY, t, phaseOffset) {
    const isBlinking = ((t + phaseOffset) % 3.6) > 3.42;
    const wag = Math.sin(t * 5.5 + phaseOffset) * 4;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabinho dourado peludo abanando
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.quadraticCurveTo(-18, -14 + wag * 0.4, -20, -20 + wag);
    ctx.stroke();
    ctx.strokeStyle = '#e5b869';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;

    // Corpo sentado dourado/creme fofo
    ctx.fillStyle = '#e8bd72';
    ctx.beginPath();
    ctx.ellipse(0, -11, 13, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Peito peludo creme mais claro
    ctx.fillStyle = '#f6dfb0';
    ctx.beginPath();
    ctx.ellipse(0, -10, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Patinhas dianteiras sentadas
    ctx.fillStyle = '#f3d498';
    ctx.beginPath();
    ctx.roundRect(-8, -4, 6, 7, 3);
    ctx.roundRect(2, -4, 6, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Orelhas caídas peludas do Golden
    ctx.fillStyle = '#d49d4c';
    ctx.beginPath();
    ctx.ellipse(-11, -24, 4.5, 8.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(11, -24, 4.5, 8.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça fofa do Golden Retriever
    ctx.fillStyle = '#f1ca82';
    ctx.beginPath();
    ctx.arc(0, -27, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focinho claro + nariz preto
    ctx.fillStyle = '#fae6be';
    ctx.beginPath();
    ctx.ellipse(0, -23, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(0, -24.5, 2.8, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Olhos piscando
    if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(-6, -29);
      ctx.lineTo(-2.5, -29);
      ctx.moveTo(2.5, -29);
      ctx.lineTo(6, -29);
      ctx.stroke();
    } else {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-4.2, -29, 1.8, 0, Math.PI * 2);
      ctx.arc(4.2, -29, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawBerneseDog(ctx, cx, groundY, t) {
    const isBlinking = ((t + 0.8) % 3.4) > 3.22;
    const wag = Math.sin(t * 4.8) * 4;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 3, 25, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabo preto peludo com PONTINHA BRANCA abanando (igual à foto!)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(20, -10);
    ctx.quadraticCurveTo(28, -16, 29, -24 + wag);
    ctx.stroke();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(29, -25 + wag, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;

    // Corpo preto peludo deitado (Bernese)
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(6, -10, 19, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Peito branco fofo
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-6, -10, 9, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Patinhas brancas longas esticadas para frente (igual à foto!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-24, -4, 15, 6, 3);
    ctx.roundRect(-14, -2, 14, 6, 3);
    ctx.fill();
    ctx.stroke();

    // Orelhas pretas caídas
    ctx.fillStyle = '#111114';
    ctx.beginPath();
    ctx.ellipse(-16, -22, 4.5, 8, 0.2, 0, Math.PI * 2);
    ctx.ellipse(4, -22, 4.5, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça preta do Bernese + listra branca no meio do rosto + marcas caramelo
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-6, -25, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Listra branca vertical na testa descendo para o focinho
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-8.5, -34);
    ctx.lineTo(-3.5, -34);
    ctx.lineTo(-1, -18);
    ctx.lineTo(-11, -18);
    ctx.closePath();
    ctx.fill();

    // Sobrancelhas caramelo/marrom típicas do Bernese
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(-10.5, -28.5, 2, 0, Math.PI * 2);
    ctx.arc(-1.5, -28.5, 2, 0, Math.PI * 2);
    ctx.fill();

    // Nariz preto
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(-6, -21, 3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Olhos piscando
    if (isBlinking) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -25.5);
      ctx.lineTo(-8.5, -25.5);
      ctx.moveTo(-3.5, -25.5);
      ctx.lineTo(0, -25.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-10.2, -25.5, 2, 0, Math.PI * 2);
      ctx.arc(-1.8, -25.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(-10.2, -25.5, 1.1, 0, Math.PI * 2);
      ctx.arc(-1.8, -25.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawMilenaMotorcycles(ctx, cx, groundY, isNight) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // 1. BMW R 1250 GS (atrás/direita — Big Trail alta, cores BMW branco/azul/vermelho, bico frontal e bauleto)
    ctx.save();
    ctx.translate(18, -8);
    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rodas raiadas big trail
    for (const wx of [-22, 22]) {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(wx, -11, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.arc(wx, -11, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Motor boxer + escapamento
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-10, -22, 20, 11);
    ctx.strokeRect(-10, -22, 20, 11);

    // Bauleto traseiro de alumínio GS
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(-34, -39, 16, 14, 2);
    ctx.fill();
    ctx.stroke();

    // Carenagem + tanque branco/azul/vermelho + "bico de pato" da GS 1250
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.lineTo(14, -34);
    ctx.lineTo(32, -28); // bico frontal GS
    ctx.lineTo(20, -20);
    ctx.lineTo(-18, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faixas BMW Motorsport (azul e vermelho)
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-4, -31, 16, 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, -27, 14, 3);

    // Banco preto alto + para-brisa translúcido + guidão
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(-18, -32, 20, 7, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.beginPath();
    ctx.moveTo(16, -34);
    ctx.lineTo(24, -48);
    ctx.lineTo(28, -46);
    ctx.lineTo(22, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Farol LED aceso à noite
    ctx.fillStyle = isNight ? '#fef08a' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(24, -32, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 2. SUZUKI GSX 1000 (na frente/esquerda — esportiva azul Suzuki com detalhes amarelo-neon e rabeta afiada)
    ctx.save();
    ctx.translate(-22, 6);
    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rodas esportivas pretas com aro azul
    for (const wx of [-22, 22]) {
      ctx.fillStyle = '#111318';
      ctx.beginPath();
      ctx.arc(wx, -10, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(wx, -10, 7.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
    }

    // Escapamento esportivo inclinado
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-26, -18);
    ctx.lineTo(-24, -22);
    ctx.lineTo(-4, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Carenagem esportiva azul Suzuki GSX 1000
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-26, -26); // rabeta esportiva alta
    ctx.lineTo(-6, -24);
    ctx.lineTo(8, -32); // tanque
    ctx.lineTo(28, -26); // frente aerodinâmica
    ctx.lineTo(20, -13);
    ctx.lineTo(-10, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Detalhe esportivo amarelo-neon & branco "GSX"
    ctx.fillStyle = '#bef264';
    ctx.beginPath();
    ctx.moveTo(2, -23);
    ctx.lineTo(20, -25);
    ctx.lineTo(16, -20);
    ctx.lineTo(0, -19);
    ctx.closePath();
    ctx.fill();

    // Banco esportivo preto + bolha dianteira fumê
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(-16, -28, 16, 6, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(14, -31);
    ctx.lineTo(25, -36);
    ctx.lineTo(28, -27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Farol esportivo
    ctx.fillStyle = isNight ? '#fef08a' : '#bae6fd';
    ctx.beginPath();
    ctx.arc(26, -25, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  drawThiagoWhitePitbull(ctx, cx, groundY, t) {
    const isBlinking = (t % 3.2) > 3.02;
    const wag = Math.sin(t * 5) * 4;
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Sombra no gramado
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabinho branco atrás balançando de leve
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(20, -10);
    ctx.quadraticCurveTo(30, -16 + wag * 0.5, 33, -22 + wag);
    ctx.stroke();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Corpo branco forte de Pitbull deitado no gramado
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(4, -10, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Patinhas dianteiras brancas esticadas para frente (olhando para a rua)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-17, -4, 12, 8, 4);
    ctx.roundRect(1, -4, 12, 8, 4);
    ctx.fill();
    ctx.stroke();

    // Coleira vermelha com medalhinha dourada
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-14, -18, 24, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-2, -12, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orelhinhas características de Pitbull (pontudas/dobradinhas)
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(-14, -30);
    ctx.lineTo(-20, -40);
    ctx.lineTo(-7, -35);
    ctx.closePath();
    ctx.moveTo(10, -30);
    ctx.lineTo(16, -40);
    ctx.lineTo(3, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cabeça larga de Pitbull branco olhando de frente para a rua
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-16, -37, 28, 22, 9);
    ctx.fill();
    ctx.stroke();

    // Focinho largo branco/rosado + narizinho escuro
    ctx.fillStyle = '#fce7f3';
    ctx.beginPath();
    ctx.ellipse(-2, -21, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(-2, -23, 4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Olhos olhando para a rua e PISCANDO periodicamente!
    if (isBlinking) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-11, -29);
      ctx.lineTo(-5, -29);
      ctx.moveTo(1, -29);
      ctx.lineTo(7, -29);
      ctx.stroke();
    } else {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-8, -29, 2.5, 0, Math.PI * 2);
      ctx.arc(4, -29, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Brilhinho simpático nos olhos
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8.7, -29.8, 0.9, 0, Math.PI * 2);
      ctx.arc(3.3, -29.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawDorivalPoolTable(ctx, cx, groundY) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Sombra no gramado
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas de madeira escura da mesa de sinuca
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(-38, -22, 8, 24);
    ctx.strokeRect(-38, -22, 8, 24);
    ctx.fillRect(30, -22, 8, 24);
    ctx.strokeRect(30, -22, 8, 24);

    // Base / caixa lateral de madeira envernizada
    ctx.fillStyle = '#7c4320';
    ctx.beginPath();
    ctx.roundRect(-44, -34, 88, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Tampo inclinado em perspectiva 2D: moldura marrom + feltro verde clássico
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(-46, -32);
    ctx.lineTo(-38, -48);
    ctx.lineTo(38, -48);
    ctx.lineTo(46, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(-38, -35);
    ctx.lineTo(-32, -45);
    ctx.lineTo(32, -45);
    ctx.lineTo(38, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 6 Caçapas pretas
    ctx.fillStyle = '#09090b';
    for (const [px, py] of [
      [-35, -45],
      [0, -45],
      [35, -45],
      [-40, -34],
      [0, -34],
      [40, -34]
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bolinhas de sinuca coloridas + bola branca + bola 8
    const balls = [
      { x: -18, y: -40, c: '#ffffff' },
      { x: 10, y: -41, c: '#ef4444' },
      { x: 16, y: -39, c: '#facc15' },
      { x: 15, y: -43, c: '#111827' },
      { x: 22, y: -41, c: '#3b82f6' }
    ];
    for (const b of balls) {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Taco de sinuca apoiado diagonalmente sobre a mesa
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-44, -46);
    ctx.lineTo(-6, -38);
    ctx.stroke();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-44, -46);
    ctx.lineTo(-30, -43);
    ctx.stroke();

    ctx.restore();
  }

  drawDaniBlackBronco(ctx, cx, groundY, isNight) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Sombra embaixo do SUV
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pneus largos de SUV
    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.roundRect(-41, -18, 16, 22, 4);
    ctx.roundRect(25, -18, 16, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Anteninha e barras de teto (rack)
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-2, -88, 4, 10);
    ctx.fillRect(-34, -82, 7, 10);
    ctx.fillRect(27, -82, 7, 10);

    // Parte superior / cabine quadrada preta
    ctx.fillStyle = '#181b22';
    ctx.beginPath();
    ctx.moveTo(-36, -46);
    ctx.lineTo(-31, -78);
    ctx.lineTo(31, -78);
    ctx.lineTo(36, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vidro traseiro escuro + brake-light vermelho
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-27, -73, 54, 24, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-10, -76, 20, 3);

    // Retrovisores laterais pretos
    ctx.fillStyle = '#181b22';
    ctx.fillRect(-43, -58, 7, 8);
    ctx.strokeRect(-43, -58, 7, 8);
    ctx.fillRect(36, -58, 7, 8);
    ctx.strokeRect(36, -58, 7, 8);

    // Corpo traseiro (porta-malas preto do Bronco Sport)
    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.roundRect(-42, -48, 84, 32, 6);
    ctx.fill();
    ctx.stroke();

    // Letreiro branco "BRONCO" no centro da tampa
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B R O N C O', 0, -37);

    // Lanternas traseiras verticais características do Bronco Sport
    if (isNight) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-39, -45, 9, 20, 3);
    ctx.roundRect(30, -45, 9, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-37, -33, 5, 5);
    ctx.fillRect(32, -33, 5, 5);

    // Para-choque traseiro escuro largo + placa clara centralizada
    ctx.fillStyle = '#272b36';
    ctx.beginPath();
    ctx.roundRect(-44, -18, 88, 12, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-13, -16, 26, 9);
    ctx.strokeRect(-13, -16, 26, 9);

    ctx.restore();
  }

  drawHouseChristmasDecor(ctx, x, baseY, t, houseNumber = 0) {
    const hasChristmasLights = houseNumber === 7 || houseNumber === 14 || houseNumber === 25;

    if (hasChristmasLights) {
      const colors = ['#ff3b3b', '#ffe642', '#3ee665', '#42c6ff', '#f472b6'];
      const drawLightStrand = (startX, endX, y, count, sag = 7, phaseOffset = 0) => {
        ctx.save();
        // Fio escuro ligando as lampadinhas em curva suave
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.quadraticCurveTo((startX + endX) / 2, y + sag, endX, y);
        ctx.stroke();

        for (let i = 0; i < count; i += 1) {
          const u = count > 1 ? i / (count - 1) : 0.5;
          const lx = startX + (endX - startX) * u;
          const ly = y + 4 * sag * u * (1 - u);
          const on = Math.sin(t * 6.5 + i * 0.9 + phaseOffset) > -0.25;
          const color = colors[(i + phaseOffset) % colors.length];

          // Soquete da lampadinha
          ctx.fillStyle = '#1f2937';
          ctx.fillRect(lx - 1.5, ly - 1, 3, 3);

          // Lampadinha em formato de gotinha com brilho colorido!
          ctx.fillStyle = color;
          ctx.globalAlpha = on ? 1 : 0.28;
          if (on) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.ellipse(lx, ly + 5.5, 3.6, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          if (on) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(lx - 1, ly + 4, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      };

      // Cordão principal na fachada/beiral superior das casas 7, 14 e 25
      drawLightStrand(x - 134, x + 136, baseY - 152, 14, 10, 0);
      // Segundo cordão no pergolado/garagem
      drawLightStrand(x + 28, x + 148, baseY - 108, 8, 8, 2);
    }

    // Guirlanda na porta
    ctx.strokeStyle = '#1f7a38';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x + 13, baseY - 68, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.arc(x + 13, baseY - 56, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Mini pinheirinho no jardim
    ctx.fillStyle = '#238a42';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 115, baseY + 6);
    ctx.lineTo(x - 95, baseY - 52);
    ctx.lineTo(x - 75, baseY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(x - 95, baseY - 56, 6, 0, Math.PI * 2);
    ctx.fill();

    // Lampadinhas piscando no pinheirinho das Casas 7, 14 e 25
    if (hasChristmasLights) {
      const treeColors = ['#ff3b3b', '#ffe642', '#42c6ff', '#f472b6'];
      for (const [idx, [ox, oy]] of [
        [-98, -36],
        [-90, -28],
        [-102, -16],
        [-92, -10],
        [-84, -4]
      ].entries()) {
        const on = Math.sin(t * 7 + idx * 1.4) > -0.2;
        const c = treeColors[idx % treeColors.length];
        ctx.save();
        ctx.fillStyle = c;
        ctx.globalAlpha = on ? 1 : 0.3;
        if (on) {
          ctx.shadowColor = c;
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(x + ox, baseY + oy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  drawHouseHalloweenDecor(ctx, x, baseY, t) {
    // Teia no pergolado
    ctx.strokeStyle = 'rgba(240, 240, 255, 0.7)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 36, baseY - 106);
      ctx.lineTo(x + 36 + 34, baseY - 106 + i * 11);
      ctx.stroke();
    }

    // Abóbora acesa no jardim
    const px = x - 96;
    const py = baseY + 2;
    ctx.fillStyle = '#f57c00';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = Math.sin(t * 9) > 0 ? '#fff176' : '#ffd54f';
    ctx.fillRect(px - 7, py - 5, 4, 4);
    ctx.fillRect(px + 3, py - 5, 4, 4);
    ctx.fillRect(px - 6, py + 2, 12, 3);
  }

  drawTrashBin(ctx, house, scene) {
    const x = house.trashX;
    const y = house.trashY;
    const t = scene.elapsedTime;
    const isNear = Math.abs(scene.player.x - x) <= 75;
    const season = scene.stageConfig.season;

    ctx.save();
    ctx.translate(x, y);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Destaque brilhante quando pendente e alcançável
    if (!house.collected && isNear) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 7);
      ctx.shadowColor = '#64ffda';
      ctx.shadowBlur = 12 + pulse * 10;
    }

    // Corpo da lixeira
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.fillStyle = house.collected ? '#45a7e5' : '#3a556e';
    ctx.beginPath();
    ctx.moveTo(-18, -50);
    ctx.lineTo(18, -50);
    ctx.lineTo(15, 4);
    ctx.lineTo(-15, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Rodinhas
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(-13, 5, 4, 0, Math.PI * 2);
    ctx.arc(13, 5, 4, 0, Math.PI * 2);
    ctx.fill();

    if (!house.collected) {
      // Manchas de sujeira escorrendo na lixeira
      ctx.fillStyle = '#5c7a38';
      ctx.beginPath();
      ctx.arc(-6, -24, 5, 0, Math.PI * 2);
      ctx.arc(7, -14, 4, 0, Math.PI * 2);
      ctx.arc(-2, -38, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Sacos de lixo pretos transbordando
      ctx.fillStyle = '#20242c';
      ctx.beginPath();
      ctx.arc(-7, -56, 11, 0, Math.PI * 2);
      ctx.arc(8, -55, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Efeito animado de CHEIRO RUIM (ondas verdes subindo + mosquinhas)
      ctx.strokeStyle = 'rgba(130, 214, 58, 0.85)';
      ctx.lineWidth = 2.6;
      for (let w = 0; w < 3; w += 1) {
        const wx = -12 + w * 12;
        const drift = ((t * 28 + house.stinkPhase * 15 + w * 14) % 36);
        ctx.globalAlpha = Math.max(0.15, 1 - drift / 36);
        ctx.beginPath();
        ctx.moveTo(wx, -66 - drift * 0.4);
        ctx.quadraticCurveTo(wx - 7, -76 - drift * 0.6, wx + 2, -86 - drift * 0.8);
        ctx.quadraticCurveTo(wx + 8, -94 - drift, wx - 2, -102 - drift);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Mosquinhas cartoon voando ao redor
      ctx.fillStyle = '#1b1b1b';
      for (let f = 0; f < 3; f += 1) {
        const angle = t * (4.5 + f) + f * 2.1 + house.stinkPhase;
        const fx = Math.cos(angle) * (18 + f * 4);
        const fy = -72 + Math.sin(angle * 1.4) * 12;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Lixeira limpa e fechada
      ctx.fillStyle = '#2d82ba';
      ctx.fillRect(-20, -56, 40, 8);
      ctx.strokeRect(-20, -56, 40, 8);

      // Brilhos de lixeira limpa
      if (house.cleanFlash > 0) {
        ctx.fillStyle = `rgba(255, 250, 160, ${house.cleanFlash})`;
        this.drawSparkle(ctx, -14, -64, 7);
        this.drawSparkle(ctx, 16, -54, 6);
      }
    }

    // Laço de Natal na lixeira
    if (season === 'natal') {
      ctx.fillStyle = '#e53935';
      ctx.fillRect(-16, -30, 32, 6);
      ctx.beginPath();
      ctx.arc(0, -27, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawPirulito(ctx, player, scene) {
    if (player.abducted) return;
    const season = scene.stageConfig.season;
    const isMoving = Math.abs(player.vx) > 5;
    const stride = isMoving && player.onGround ? Math.sin(player.walkCycle) : 0;
    const isKicking = player.actionType === 'kick' && player.actionTimer > 0;
    const isHandGrab = player.actionType === 'hand' && player.actionTimer > 0;
    const isBatonHit = player.actionType === 'baton' && player.actionTimer > 0;
    const isAk47Firing = player.actionType === 'ak47' && player.actionTimer > 0;
    const isKissing = player.actionType === 'kiss' && player.actionTimer > 0;
    const isFarting = player.actionType === 'fart' && player.actionTimer > 0;
    const isDrinkingBeer = player.actionType === 'drinkBeer' && player.actionTimer > 0;
    const isEatingSnack = player.actionType === 'eatSnack' && player.actionTimer > 0;
    const isStoned = (player.stonedTimer || 0) > 0;
    const isDrunk = (player.drunkTimer || 0) > 0;
    const isBroomFlying = (player.broomFlyTimer || 0) > 0;
    const isJukeboxDancing = Boolean(
      scene.barMazola &&
      scene.barMazola.inside &&
      scene.barMazola.jukeboxTrack &&
      !isMoving &&
      player.onGround &&
      !isDrunk &&
      !(player.actionTimer > 0)
    );

    const isJumping = !player.onGround && !isBroomFlying;
    const jumpHeight = Math.max(0, GROUND_Y - player.y);

    const isRidingScooter = !isBroomFlying && Boolean(scene.equippedOutfit && scene.equippedOutfit.vehicle === 'electricScooter');
    const isDrivingTank = !isBroomFlying && Boolean(scene.equippedSlots && scene.equippedSlots.includes('warTank'));
    const stonedBounceY = isStoned && !isJumping && !isBroomFlying ? -Math.abs(Math.sin(scene.elapsedTime * 6.5)) * 5 : 0;
    const broomHoverY = isBroomFlying ? Math.sin(scene.elapsedTime * 5.5) * 5 : 0;

    // Coreografia "Dança da Mãozinha" (Tchakabum) em 3 passos cíclicos enquanto a Jukebox toca!
    let dancePose = null;
    if (isJukeboxDancing) {
      const dtT = scene.elapsedTime;
      const cycle = dtT % 6.8;
      const wave = Math.sin(dtT * 14) * 5;
      if (cycle < 2.4) {
        const sway = Math.sin(dtT * 7.5);
        dancePose = {
          hipX: sway * 4.5,
          squatY: Math.abs(sway) * 4,
          bodyTilt: sway * 0.12,
          headTilt: sway * 0.24,
          legStep: sway * 7,
          backX: -14 + sway * 16,
          backY: -60 - Math.abs(sway) * 14,
          frontX: 14 + sway * 16,
          frontY: -60 - Math.abs(sway) * 14
        };
      } else if (cycle < 4.8) {
        const rightHigh = cycle < 3.6;
        const bounce = Math.sin(dtT * 8.5);
        dancePose = {
          hipX: bounce * 4.5,
          squatY: Math.abs(bounce) * 3.5,
          bodyTilt: (rightHigh ? 0.11 : -0.11) + bounce * 0.05,
          headTilt: (rightHigh ? -0.22 : 0.22) + bounce * 0.12,
          legStep: bounce * 8,
          backX: rightHigh ? -15 : -20 + wave,
          backY: rightHigh ? -40 : -86,
          frontX: rightHigh ? 20 + wave : 15,
          frontY: rightHigh ? -86 : -40
        };
      } else {
        const u = (cycle - 4.8) / 2.0;
        if (u < 0.55) {
          const sq = Math.sin((u / 0.55) * Math.PI);
          dancePose = {
            hipX: Math.sin(dtT * 11) * 3.5,
            squatY: sq * 13,
            bodyTilt: Math.sin(dtT * 11) * 0.1,
            headTilt: Math.sin(dtT * 12) * 0.22,
            legStep: sq * 9,
            backX: -16 + wave,
            backY: -44,
            frontX: 20 - wave,
            frontY: -44
          };
        } else {
          const up = (u - 0.55) / 0.45;
          dancePose = {
            hipX: Math.sin(dtT * 9) * 3,
            squatY: -Math.sin(up * Math.PI) * 7,
            bodyTilt: Math.sin(dtT * 9) * 0.09,
            headTilt: Math.sin(dtT * 10) * 0.2,
            legStep: Math.sin(dtT * 9) * 6,
            backX: -22 + wave,
            backY: -88,
            frontX: 22 - wave,
            frontY: -88
          };
        }
      }
    }

    ctx.save();
    ctx.translate(
      player.x + (dancePose ? dancePose.hipX : 0),
      player.y + (isFarting ? 6 : 0) + (isRidingScooter && !isDrivingTank ? -14 : 0) + stonedBounceY + (dancePose ? dancePose.squatY : 0) + broomHoverY
    );

    // Sombra realista no chão (diminui conforme o Pirulito sobe no pulo!)
    const shadowScale = Math.max(0.42, 1 - jumpHeight / 210);
    ctx.fillStyle = `rgba(0,0,0,${(0.24 * shadowScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, 6 + jumpHeight, 22 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pisca se estiver invulnerável
    if (player.invulnTimer > 0 && Math.floor(scene.elapsedTime * 14) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.scale(player.facing, 1);
    if (isDrunk) {
      ctx.rotate(Math.sin(scene.elapsedTime * 7.2) * 0.14);
    } else if (dancePose) {
      ctx.rotate(dancePose.bodyTilt);
    }
    if (scene.stagePortal && scene.stagePortal.abducting) {
      // Abdução: Pirulito gira e vai encolhendo enquanto sobe no raio do portal!
      const ap = scene.stagePortal.abductProgress || 0;
      const s = Math.max(0.08, 1 - ap * 0.92);
      ctx.translate(0, -42);
      ctx.rotate(ap * Math.PI * 5);
      ctx.scale(s, s);
      ctx.translate(0, 42);
    } else if (isBroomFlying) {
      // Inclinação suave de voo na Vassoura de Bruxa conforme sobe/desce!
      const tilt = Math.max(-0.22, Math.min(0.22, (player.vy || 0) / 900));
      ctx.rotate(tilt);
    } else if (isKissing) {
      // Inclina carinhosamente para frente dando beijo na bochecha da Milena!
      ctx.rotate(0.16);
    } else if (isStoned && isJumping) {
      // Pulo maluco/flutuante doidão balançando no ar!
      ctx.translate(0, -44);
      ctx.rotate(Math.sin(scene.elapsedTime * 11) * 0.48);
      ctx.translate(0, 44);
    } else if (isStoned) {
      // Jeito bamboleante e engraçado de andar/ficar parado doidão!
      const sway = isMoving ? Math.sin(scene.elapsedTime * 6.5) * 0.22 : Math.sin(scene.elapsedTime * 3.2) * 0.09;
      ctx.rotate(sway);
    } else if (isJumping) {
      // Inclinação dinâmica no ar (subindo vs descendo) para esquerda e direita
      ctx.rotate(player.vy < 0 ? -0.1 : 0.08);
    }

    // Pirulito 2D HD oficial por padrão; Ctrl+6 alterna para o modo Pirulito 3D
    const use3D = Boolean(
      scene.usePirulito3D && this.pirulitoSprites3D && this.pirulitoSprites3D.idle && this.pirulitoSprites3D.idle.ready
    );

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    const outfit = scene.equippedOutfit || {};
    const isJeansPants = outfit.pants === 'jeansPants';
    const isJeansShorts = outfit.pants === 'jeansShorts';
    const isBlackSneaker = outfit.shoes === 'blackSneaker';
    const isRollerSkates = outfit.shoes === 'rollerSkates';
    const pantsColor = isJeansPants || isJeansShorts ? '#2563eb' : '#262a33';
    const drawShoe = (sx, sy, ang) => {
      if (isRollerSkates) {
        this.drawRollerSkate(ctx, sx, sy, ang);
      } else if (isBlackSneaker) {
        this.drawBlackWhiteSneaker(ctx, sx, sy, ang);
      } else {
        this.drawNikeSneaker(ctx, sx, sy, ang);
      }
    };
    const drawLeg = (x1, y1, x2, y2) => {
      if (isJeansShorts) {
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5;
        this.drawLimb(ctx, mx, my, x2, y2, 9, '#f0bda0');
        this.drawLimb(ctx, x1, y1, mx, my, 12, '#2563eb');
      } else {
        this.drawLimb(ctx, x1, y1, x2, y2, 11, pantsColor);
      }
    };

    // Pernas (calça cargo preta, calça jeans ou bermuda jeans) + Tênis Nike ou Sapatênis Preto com sola branca
    if (!use3D) {
      if (isKicking) {
        drawLeg(-6, -34, -10, -2);
        drawShoe(-9, -1, 0);
        drawLeg(6, -34, 34, -22);
        drawShoe(36, -22, -0.25);

        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(38, -22, 14, -0.7, 0.7);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
      } else if (isJumping) {
        if (isStoned) {
          // Pernas soltas balançando loucamente no pulo doidão!
          const flail = Math.sin(scene.elapsedTime * 15) * 14;
          drawLeg(-6, -34, -22 + flail, -10);
          drawShoe(-23 + flail, -9, 0.45);
          drawLeg(6, -34, 22 - flail, -16);
          drawShoe(24 - flail, -16, -0.35);
        } else {
          drawLeg(-6, -34, -22, -8);
          drawShoe(-23, -7, 0.35);
          drawLeg(6, -34, 22, -14);
          drawShoe(24, -14, -0.25);
        }
      } else if (dancePose) {
        const ls = dancePose.legStep;
        const leftFootX = -7 - ls;
        const rightFootX = 7 + ls;
        const leftFootY = -2 - Math.max(0, ls) * 0.55;
        const rightFootY = -2 - Math.max(0, -ls) * 0.55;
        drawLeg(-6, -34, leftFootX, leftFootY);
        drawShoe(leftFootX + 2, leftFootY + 1, ls * 0.02);
        drawLeg(6, -34, rightFootX, rightFootY);
        drawShoe(rightFootX + 2, rightFootY + 1, -ls * 0.02);
      } else {
        const leftFootX = -6 - stride * (isStoned ? 16 : 12);
        const rightFootX = 6 + stride * (isStoned ? 16 : 12);
        const leftFootY = isStoned && isMoving ? -2 - Math.max(0, stride) * 8 : -2;
        const rightFootY = isStoned && isMoving ? -2 - Math.max(0, -stride) * 8 : -2;
        drawLeg(-6, -34, leftFootX, leftFootY);
        drawShoe(leftFootX + 2, leftFootY + 1, isStoned ? stride * 0.25 : 0);
        drawLeg(6, -34, rightFootX, rightFootY);
        drawShoe(rightFootX + 2, rightFootY + 1, isStoned ? -stride * 0.25 : 0);
      }

    }

    // Efeito bêbado e zonzo (5s após tomar cachaça): bochechas coradas + estrelinhas orbitando a cabeça!
    if (isDrunk) {
      const dtT = scene.elapsedTime;
      ctx.fillStyle = 'rgba(244, 63, 94, 0.5)';
      ctx.beginPath();
      ctx.arc(-4, -71, 3.8, 0, Math.PI * 2);
      ctx.arc(11, -71, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < 3; i += 1) {
        const ang = dtT * 5.5 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(ang) * 18;
        const sy = -98 + Math.sin(ang) * 5.5;
        ctx.fillText(i === 0 ? '💫' : '⭐', sx, sy);
      }
    }

    // Notinhas musicais flutuando quando o Pirulito está dançando ao som da Jukebox
    if (isJukeboxDancing) {
      const jt = scene.elapsedTime;
      const groove = Math.sin(jt * 8.5);
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText('🎵', -24, -96 - Math.abs(groove) * 8);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('🎶', 24, -102 - Math.abs(Math.cos(jt * 8.5)) * 8);
    }

    // Inclina carinhosamente para frente com beijinho saindo quando beija a Milena
    if (isKissing) {
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💋', 21, -72);
    }

    // Vassoura de Bruxa Voadora (10 segundos de voo livre!)
    if (isBroomFlying) {
      const broomSprite = this.assets.get('itemWitchBroom');
      const t = scene.elapsedTime;
      ctx.save();
      // Rastro mágico de estrelinhas roxas e douradas saindo das cerdas da vassoura!
      for (let i = 0; i < 6; i += 1) {
        const p = (t * 2.4 + i * 0.17) % 1;
        const sx = -42 - p * 54;
        const sy = -18 + Math.sin(t * 9 + i * 2.1) * 9;
        ctx.fillStyle = i % 2 === 0 ? `rgba(192, 132, 252, ${(0.9 * (1 - p)).toFixed(2)})` : `rgba(253, 224, 71, ${(0.9 * (1 - p)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.8 * (1 - p * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      if (broomSprite) {
        const bw = 112;
        const bh = Math.max(36, Math.min(54, Math.round((broomSprite.height / broomSprite.width) * bw)));
        ctx.shadowColor = 'rgba(192, 132, 252, 0.75)';
        ctx.shadowBlur = 12;
        ctx.drawImage(broomSprite, -bw / 2 - 4, -22 - bh / 2, bw, bh);
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-48, -20);
        ctx.lineTo(44, -24);
        ctx.stroke();
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-36, -20);
        ctx.lineTo(-64, -30);
        ctx.lineTo(-60, -10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Motinho Elétrica branca (quando equipada no Balcão 2 -> Pirulito pilota super rápido!)
    if (isRidingScooter) {
      const scooterSprite = this.assets.get('itemElectricScooter');
      const vib = isMoving ? Math.sin(scene.elapsedTime * 36) * 1.1 : 0;
      ctx.save();
      ctx.translate(0, 14 + vib);
      // Feixe suave do farol frontal ao andar
      if (isMoving) {
        const beamGrad = ctx.createLinearGradient(34, -36, 118, -22);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
        beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(34, -40);
        ctx.lineTo(118, -56);
        ctx.lineTo(118, -10);
        ctx.lineTo(34, -30);
        ctx.closePath();
        ctx.fill();
      }
      if (scooterSprite) {
        const sw = 88;
        const sh = Math.max(52, Math.min(72, Math.round((scooterSprite.height / scooterSprite.width) * sw)));
        ctx.drawImage(scooterSprite, -sw / 2 + 4, -sh + 6, sw, sh);
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-30, -30, 62, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(-18, -8, 10, 0, Math.PI * 2);
        ctx.arc(20, -8, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    let drew3D = false;
    const necklaceColor = player.mpNecklaceColor || (scene.mpLocalInitials ? (scene.mpLocalColor || '#38bdf8') : null);
    if (use3D) {
      drew3D = this.drawPirulitoSprite3D(ctx, player, scene, {
        isMoving,
        isJumping,
        isKicking,
        isHandGrab,
        isBatonHit,
        isAk47Firing,
        isDrinkingBeer,
        isEatingSnack,
        isStoned,
        isFarting,
        isDrivingTank,
        isBroomFlying,
        isRidingScooter
      });
      if (drew3D && necklaceColor) {
        this.drawMultiplayerGemNecklace(ctx, necklaceColor, scene.elapsedTime || 0, 2, -52);
      }
    }

    // Braço traseiro (levanta no pulo ou dança no ritmo da Jukebox!)
    if (!drew3D) {
      if (isJumping) {
        this.drawLimb(ctx, -10, -56, -24, -64, 8, '#f0bda0');
      } else if (dancePose) {
        this.drawLimb(ctx, -10, -56, dancePose.backX, dancePose.backY, 8, '#f0bda0');
      } else {
        this.drawLimb(ctx, -10, -56, -16 + stride * 10, -34, 8, '#f0bda0');
      }

      // Mochila marrom nas costas do Pirulito (só aparece quando há itens na mochila!)
      if (scene.hasBackpackItems) {
        ctx.save();
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-26, -60, 14, 26, 6);
        ctx.fill();
        ctx.stroke();
        // Bolso frontal da mochila marrom + fivela dourada
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.roundRect(-25, -47, 11, 11, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-21, -49, 4, 4);
        ctx.restore();
      }

      // Escudo do Capitão América pendurado atrás da mochila quando equipado (e não está no meio do ataque!)
      const hasCaptainShieldEquipped = Boolean(scene.equippedSlots && scene.equippedSlots.includes('captainShield'));
      const isUsingCaptainShield = player.actionType === 'captainShield' && player.actionTimer > 0;
      if (hasCaptainShieldEquipped && !isUsingCaptainShield) {
        const shieldSprite = this.assets.get('itemCaptainShield');
        ctx.save();
        ctx.translate(scene.hasBackpackItems ? -27 : -19, -47);
        // Alça de couro segurando o escudo pendurado na mochila
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(6, -12);
        ctx.lineTo(-1, -4);
        ctx.moveTo(6, 10);
        ctx.lineTo(-1, 5);
        ctx.stroke();
        ctx.rotate(-0.18);
        ctx.scale(0.62, 1);
        if (shieldSprite) {
          ctx.drawImage(shieldSprite, -18, -18, 36, 36);
        } else {
          ctx.fillStyle = '#dc2626';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Bazuca Lendária carregada nas costas na diagonal estilo Rambo (quando equipada e fora do disparo!)
      const hasBazookaEquipped = Boolean(scene.equippedSlots && scene.equippedSlots.includes('bazooka'));
      const isFiringBazooka = player.actionType === 'bazooka' && player.actionTimer > 0;
      if (hasBazookaEquipped && !isFiringBazooka) {
        const bazookaSprite = this.assets.get('itemBazooka');
        ctx.save();
        ctx.translate(scene.hasBackpackItems ? -18 : -13, -55);
        ctx.rotate(-0.96);
        if (bazookaSprite) {
          ctx.drawImage(bazookaSprite, -30, -17, 62, 34);
        } else {
          ctx.fillStyle = '#365314';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(-24, -6, 52, 12, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(28, -5);
          ctx.lineTo(36, 0);
          ctx.lineTo(28, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Tronco meio gordinho simpático (camiseta azul-marinho padrão com bolsinho ou Camisa Havaiana tropical!)
      ctx.save();
      if (outfit.shirt === 'hawaiianShirt') {
        ctx.fillStyle = '#06b6d4';
      } else {
        const shirtGrad = ctx.createLinearGradient(-16, -62, 20, -28);
        shirtGrad.addColorStop(0, '#264275');
        shirtGrad.addColorStop(0.65, '#1e355e');
        shirtGrad.addColorStop(1, '#152645');
        ctx.fillStyle = shirtGrad;
      }
      ctx.beginPath();
      ctx.moveTo(-14, -62);
      ctx.lineTo(13, -62);
      ctx.quadraticCurveTo(22, -52, 21, -38);
      ctx.quadraticCurveTo(19, -29, 12, -29);
      ctx.lineTo(-14, -29);
      ctx.quadraticCurveTo(-18, -45, -14, -62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dobra sutil da barriguinha + bolsinho no peito (camiseta padrão)
      if (outfit.shirt !== 'hawaiianShirt') {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, -45);
        ctx.quadraticCurveTo(9, -47, 17, -43);
        ctx.stroke();
        ctx.fillStyle = '#1b3158';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(6, -57, 7, 7.5, 1.5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      if (outfit.shirt === 'hawaiianShirt') {
        // Flores tropicais coral/amarelas e folhinhas verdes na Camisa Havaiana!
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(-7, -53, 3.6, 0, Math.PI * 2);
        ctx.arc(7, -43, 3.8, 0, Math.PI * 2);
        ctx.arc(-5, -39, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-7, -53, 1.4, 0, Math.PI * 2);
        ctx.arc(7, -43, 1.5, 0, Math.PI * 2);
        ctx.arc(6, -54, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(0, -48, 3.8, 1.8, -0.4, 0, Math.PI * 2);
        ctx.ellipse(-9, -44, 3.2, 1.6, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cinto preto
      ctx.fillStyle = '#16181d';
      ctx.fillRect(-15, -34, 30, 5);
      ctx.fillStyle = '#bfc5d2';
      ctx.fillRect(-3, -34, 6, 5);

      // Alça / Bandoleira militar estilo Rambo atravessando o peito quando a Bazuca está equipada!
      if (hasBazookaEquipped) {
        ctx.save();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, -60);
        ctx.lineTo(12, -33);
        ctx.stroke();

        ctx.strokeStyle = '#4d5d2b';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(-12, -60);
        ctx.lineTo(12, -33);
        ctx.stroke();

        // Detalhes metálicos / fivela da bandoleira estilo Rambo no peito
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-4, -50, 7, 5, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-9, -56, 3.5, 2.5);
        ctx.fillRect(3, -42, 3.5, 2.5);
        ctx.restore();
      }

      // Cordão preto (lanyard) + crachá no pescoço (ou Colar com Pedra Preciosa Colorida no Multiplayer!)
      if (necklaceColor) {
        this.drawMultiplayerGemNecklace(ctx, necklaceColor, scene.elapsedTime || 0, 1, -51);
      } else {
        ctx.strokeStyle = '#14161a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-5, -61);
        ctx.lineTo(0, -45);
        ctx.lineTo(5, -61);
        ctx.stroke();
        ctx.fillStyle = '#d9e0ea';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.5;
        ctx.fillRect(-4, -46, 8, 10);
        ctx.strokeRect(-4, -46, 8, 10);
      }

      // Braço frontal (mão estendida na lixeira / porrete preto / metralhadora AK-47)
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      if (scene.fireplaceState && scene.fireplaceState.hasMop) {
        // Pirulito segurando e passando o RODO COM PANO na Fase 10!
        const wiping = player.actionType === 'mopWipe' && player.actionTimer > 0;
        const sweep = wiping ? Math.sin(scene.elapsedTime * 28) * 14 : 0;
        this.drawLimb(ctx, 10, -56, 24 + sweep * 0.4, -44, 8, '#f0bda0');
        ctx.save();
        // Cabo do rodo
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(20 + sweep * 0.3, -64);
        ctx.lineTo(36 + sweep, -2);
        ctx.stroke();
        // Base do rodo + pano branco/azul molhado enxugando o chão
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(22 + sweep, -5, 28, 9, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (player.actionType === 'eatCoxinhaCoca' && player.actionTimer > 0) {
        // Animação comendo coxinha dourada e bebendo Coca-Cola no Bar Mazola!
        const phase = Math.sin(scene.elapsedTime * 11);
        const eatPhase = player.actionTimer > 1.3;
        this.drawLimb(ctx, 10, -56, 22, -66 + phase * 4, 8, '#f0bda0');
        ctx.save();
        ctx.translate(25, -68 + phase * 4);
        if (eatPhase) {
          // Coxinha dourada
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.quadraticCurveTo(9, 2, 0, 8);
          ctx.quadraticCurveTo(-9, 2, 0, -10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Garrafinha de Coca-Cola com canudo
          ctx.fillStyle = '#29170b';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-5, -9, 10, 18, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-5, -3, 10, 6);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -9);
          ctx.lineTo(-4, -17);
          ctx.stroke();
        }
        ctx.restore();
      } else if (player.actionType === 'drinkPingaCaveira' && player.actionTimer > 0) {
        // Animação 4 etapas: (1) servir dose da garrafa preta com caveira no copinho, (2) virar a dose, (3) jogar o copo no chão, (4) reação!
        const elapsed = Math.max(0, 3.6 - player.actionTimer);
        if (elapsed < 1.1) {
          // Etapa 1: Mão esquerda segura copinho de pinga, mão direita inclina garrafa preta com caveira servindo!
          const p = elapsed / 1.1;
          this.drawLimb(ctx, -4, -56, 16, -54, 7.5, '#f0bda0');
          this.drawLimb(ctx, 10, -56, 26, -74, 8, '#f0bda0');

          // Copinho de pinga de vidro enchendo
          ctx.save();
          ctx.translate(17, -52);
          ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.8;
          ctx.fillRect(-5, -8, 10, 13);
          ctx.strokeRect(-5, -8, 10, 13);
          const fillH = Math.min(10, p * 10);
          ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
          ctx.fillRect(-4, 5 - fillH, 8, fillH);
          ctx.restore();

          // Jorro brilhante caindo da garrafa no copinho
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(20, -70);
          ctx.lineTo(17, -54);
          ctx.stroke();

          // Garrafa preta com rótulo branco e símbolo de caveira (☠️) inclinada
          ctx.save();
          ctx.translate(29, -76);
          ctx.rotate(-1.05);
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-7, -14, 14, 24, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillRect(-3, -23, 6, 10);
          ctx.strokeRect(-3, -23, 6, 10);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(-5.5, -7, 11, 10);
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('☠', 0, 1);
          ctx.restore();
        } else if (elapsed < 2.15) {
          // Etapa 2: Virando a dose de uma vez na boca!
          const p = (elapsed - 1.1) / 1.05;
          const tilt = Math.min(1, p * 1.4);
          this.drawLimb(ctx, 10, -56, 18, -68 - tilt * 6, 8, '#f0bda0');
          ctx.save();
          ctx.translate(16, -72 - tilt * 4);
          ctx.rotate(-tilt * 1.35);
          ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.8;
          ctx.fillRect(-5, -7, 10, 12);
          ctx.strokeRect(-5, -7, 10, 12);
          const remH = Math.max(0, (1 - p) * 9);
          if (remH > 0.5) {
            ctx.fillStyle = 'rgba(254, 240, 138, 0.8)';
            ctx.fillRect(-4, 5 - remH, 8, remH);
          }
          ctx.restore();
        } else {
          // Etapa 3 & 4: Jogando o copo no chão + reação de cachaça brava!
          const throwElapsed = elapsed - 2.15;
          this.drawLimb(ctx, 10, -56, 28, -42, 8, '#f0bda0');
          if (throwElapsed < 0.35) {
            const u = throwElapsed / 0.35;
            const gx = 20 + u * 16;
            const gy = -66 + u * 64;
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(u * 9);
            ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 1.6;
            ctx.fillRect(-4.5, -6, 9, 11);
            ctx.strokeRect(-4.5, -6, 9, 11);
            ctx.restore();
          }
          // Fogos/vapor de calor saindo perto do rosto
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔥', 18 + Math.sin(scene.elapsedTime * 18) * 3, -78);
        }
      } else if (player.actionType === 'revolver38' && player.actionTimer > 0) {
        // Disparo do Revólver .38 (reto ou apontando para cima!)
        if (player.aimingUp) {
          this.drawLimb(ctx, 10, -56, 8, -82, 8, '#f0bda0');
          ctx.save();
          ctx.translate(8, -84);
          ctx.rotate(-Math.PI / 2);
        } else {
          this.drawLimb(ctx, 10, -56, 26, -50, 8, '#f0bda0');
          ctx.save();
          ctx.translate(26, -51);
        }
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.fillRect(-3, 0, 6, 10);
        ctx.strokeRect(-3, 0, 6, 10);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, -5, 18, 6);
        ctx.strokeRect(0, -5, 18, 6);
        if (player.actionTimer > 0.14) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(22, -2, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (player.actionType === 'laserGun' && player.actionTimer > 0) {
        // Disparo da Arma Laser sci-fi (reto ou apontando para cima!)
        if (player.aimingUp) {
          this.drawLimb(ctx, 10, -56, 8, -82, 8, '#f0bda0');
          ctx.save();
          ctx.translate(8, -84);
          ctx.rotate(-Math.PI / 2);
        } else {
          this.drawLimb(ctx, 10, -56, 26, -50, 8, '#f0bda0');
          ctx.save();
          ctx.translate(26, -51);
        }
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        // Cabo da Arma Laser
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(-3, 0, 7, 11, 2);
        ctx.fill();
        ctx.stroke();
        // Corpo futurista prateado + núcleo de energia ciano neon
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.roundRect(-2, -7, 24, 9, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(3, -5, 13, 4.5);
        // Flash ciano neon na ponta do cano
        if (player.actionTimer > 0.12) {
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#ecfeff';
          ctx.beginPath();
          ctx.arc(26, -2.5, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      } else if (player.actionType === 'baseballBat' && player.actionTimer > 0) {
        // Tacada potente com o Taco de Baseball!
        const swing = Math.sin((1 - player.actionTimer / 0.44) * Math.PI);
        const handX = 28 + swing * 10;
        const handY = -58 + swing * 16;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');
        ctx.save();
        ctx.translate(handX, handY);
        ctx.rotate(-1.0 + swing * 1.65);
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-3, 2);
        ctx.lineTo(-6, -42);
        ctx.quadraticCurveTo(0, -47, 6, -42);
        ctx.lineTo(3, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-3, -6, 6, 8);
        ctx.restore();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(handX + 14, handY - 8, 24, -1.2, 0.6);
        ctx.stroke();
      } else if (player.actionType === 'captainShield' && player.actionTimer > 0) {
        // Animação em 3 tempos: 1) tira o escudo de trás da mochila -> 2) empurra à frente com ondas -> 3) guarda nas costas!
        const prog = Math.max(0, Math.min(1, 1 - player.actionTimer / 0.52));
        const backX = scene.hasBackpackItems ? -26 : -18;
        const backY = -48;
        let shieldX = 28;
        let shieldY = -46;
        let shieldScaleX = 1;
        let shieldRot = 0;
        let shockWave = 0;

        if (prog < 0.28) {
          // Tempo 1: braço busca atrás da mochila e traz o escudo em arco até a frente
          const u = prog / 0.28;
          const ease = 1 - (1 - u) * (1 - u);
          shieldX = backX + (26 - backX) * ease;
          shieldY = backY - Math.sin(u * Math.PI) * 26;
          shieldScaleX = 0.65 + 0.35 * ease;
          shieldRot = -0.35 * (1 - ease);
        } else if (prog < 0.74) {
          // Tempo 2: golpe frontal firme com o escudo + ondas de choque rebatendo inimigos!
          const u = (prog - 0.28) / 0.46;
          const thrust = Math.sin(u * Math.PI);
          shieldX = 26 + thrust * 14;
          shieldY = -46;
          shieldScaleX = 1;
          shieldRot = thrust * 0.12;
          shockWave = thrust;
        } else {
          // Tempo 3: guarda o escudo em arco de volta atrás da mochila
          const u = (prog - 0.74) / 0.26;
          const ease = u * u;
          shieldX = 26 + (backX - 26) * ease;
          shieldY = -46 - Math.sin(u * Math.PI) * 22;
          shieldScaleX = 1 - 0.35 * ease;
          shieldRot = -0.25 * ease;
        }

        this.drawLimb(ctx, 8, -54, shieldX - 5, shieldY, 8, '#f0bda0');
        const shieldSprite = this.assets.get('itemCaptainShield');
        ctx.save();
        ctx.translate(shieldX, shieldY);
        ctx.rotate(shieldRot);
        ctx.scale(shieldScaleX, 1);
        if (shieldSprite) {
          ctx.drawImage(shieldSprite, -22, -22, 44, 44);
        } else {
          ctx.fillStyle = '#dc2626';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Ondas de impacto azuis empurrando o inimigo para o outro lado durante o Tempo 2
        if (shockWave > 0.05) {
          ctx.save();
          ctx.translate(shieldX, shieldY);
          ctx.strokeStyle = `rgba(96, 165, 250, ${(0.88 - shockWave * 0.3).toFixed(2)})`;
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.arc(8 + shockWave * 10, 0, 22 + shockWave * 14, -0.95, 0.95);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(16 + shockWave * 16, 0, 28 + shockWave * 16, -0.75, 0.75);
          ctx.stroke();
          ctx.restore();
        }
      } else if (player.actionType === 'thorHammer' && player.actionTimer > 0) {
        // Pose de arremesso da Marreta do Thor com faíscas elétricas na mão!
        const prog = Math.max(0, Math.min(1, 1 - player.actionTimer / 0.34));
        const handX = 18 + Math.sin(prog * Math.PI) * 16;
        const handY = -56 - Math.sin(prog * Math.PI) * 10;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(handX + 6, handY, 10 + prog * 10, -0.9, 0.9);
        ctx.stroke();
        ctx.restore();
      } else if (player.actionType === 'bazooka' && player.actionTimer > 0) {
        // Pirulito disparando a Bazuca Lendária apoiada no ombro!
        const recoil = Math.max(0, (player.actionTimer - 0.16) / 0.28) * 6;
        if (player.aimingUp) {
          this.drawLimb(ctx, 10, -56, 10, -76, 8, '#f0bda0');
          ctx.save();
          ctx.translate(10, -68 + recoil);
          ctx.rotate(-Math.PI / 2);
        } else {
          this.drawLimb(ctx, 10, -56, 22 - recoil * 0.5, -58, 8, '#f0bda0');
          ctx.save();
          ctx.translate(10 - recoil, -62);
        }

        const bazookaSprite = this.assets.get('itemBazooka');
        if (bazookaSprite) {
          ctx.drawImage(bazookaSprite, -24, -22, 66, 42);
        } else {
          ctx.fillStyle = '#365314';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(-20, -7, 54, 14, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(34, -6);
          ctx.lineTo(44, 0);
          ctx.lineTo(34, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Clarão explosivo na boca da bazuca + fumaça traseira no disparo
        if (player.actionTimer > 0.22) {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(38, -2);
          ctx.lineTo(58, -14);
          ctx.lineTo(52, -3);
          ctx.lineTo(64, 0);
          ctx.lineTo(52, 4);
          ctx.lineTo(58, 13);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(44, 0, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
          ctx.beginPath();
          ctx.arc(-28, 0, 10, 0, Math.PI * 2);
          ctx.arc(-36, -4, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (player.actionType === 'poolCue' && player.actionTimer > 0) {
        // Estocada longa de Taco de Sinuca com pó azul de giz!
        const thrust = Math.sin((1 - player.actionTimer / 0.36) * Math.PI);
        const ext = thrust * 24;
        this.drawLimb(ctx, 10, -54, 22 + ext * 0.45, -48, 8, '#f0bda0');

        ctx.save();
        ctx.translate(10 + ext, -48);
        // Cabo escuro do taco de sinuca
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-26, 2);
        ctx.lineTo(54, -2);
        ctx.stroke();

        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-26, 2);
        ctx.lineTo(4, 0.5);
        ctx.stroke();

        // Haste de madeira clara polida
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(4, 0.5);
        ctx.lineTo(48, -1.7);
        ctx.stroke();

        // Ponteira branca + giz azul na ponta
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(48, -1.7);
        ctx.lineTo(52, -1.9);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(55, -2, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Nuvenzinha azul de giz no impacto da tacada
        if (thrust > 0.35) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.beginPath();
          ctx.arc(62, -2, 8 + thrust * 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (isAk47Firing) {
        if (player.aimingUp) {
          this.drawLimb(ctx, 10, -56, 8, -80, 8, '#f0bda0');
          ctx.save();
          ctx.translate(8, -74);
          ctx.rotate(-Math.PI / 2);
        } else {
          this.drawLimb(ctx, 10, -56, 24, -46, 8, '#f0bda0');
          ctx.save();
          ctx.translate(16, -47);
        }
        // Coronha de madeira marrom
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -2);
        ctx.lineTo(0, -4);
        ctx.lineTo(0, 5);
        ctx.lineTo(-14, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Corpo metálico escuro da AK-47 + cano
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, -5, 22, 8);
        ctx.strokeRect(0, -5, 22, 8);
        ctx.fillStyle = '#374151';
        ctx.fillRect(22, -4, 15, 4);
        ctx.strokeRect(22, -4, 15, 4);

        // Carregador curvo "banana"
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(10, 3);
        ctx.quadraticCurveTo(14, 14, 19, 16);
        ctx.lineTo(13, 17);
        ctx.quadraticCurveTo(8, 13, 6, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Clarão de disparo na ponta do cano
        if (player.actionTimer > 0.14) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(37, -2);
          ctx.lineTo(50, -9);
          ctx.lineTo(46, -2);
          ctx.lineTo(54, 0);
          ctx.lineTo(46, 2);
          ctx.lineTo(50, 8);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (isDrinkingBeer) {
        // Pirulito levantando a lata de cerveja do Agnello para tomar
        this.drawLimb(ctx, 10, -56, 20, -68, 8, '#f0bda0');
        ctx.save();
        ctx.translate(22, -72);
        ctx.rotate(-0.45);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-5, -9, 10, 17, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-4, -3, 8, 5);
        ctx.restore();
      } else if (isEatingSnack) {
        // Pirulito abrindo e comendo o saco de salgadinho do Renato
        this.drawLimb(ctx, 10, -56, 22, -62, 8, '#f0bda0');
        ctx.save();
        ctx.translate(25, -62);
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-7, -10, 14, 20, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-7, -10, 14, 4);
        ctx.fillRect(-7, 6, 14, 4);
        // Migalhas/salgadinhos saindo do saco aberto
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-4, -15, 2.2, 0, Math.PI * 2);
        ctx.arc(3, -17, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isHandGrab) {
        this.drawLimb(ctx, 10, -56, 36, -44, 8, '#f0bda0');
        // Mão aberta pegando o lixo
        ctx.fillStyle = '#f2c1a2';
        ctx.beginPath();
        ctx.arc(39, -44, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (isBatonHit) {
        const swing = Math.sin((1 - player.actionTimer / 0.44) * Math.PI);
        const handX = 28 + swing * 8;
        const handY = -58 + swing * 16;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');

        // Porrete preto (cassetete cartoon)
        ctx.save();
        ctx.translate(handX, handY);
        ctx.rotate(-0.9 + swing * 1.45);
        ctx.fillStyle = '#181a20';
        ctx.strokeStyle = '#090a0d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-4, -34, 9, 36, 4);
        ctx.fill();
        ctx.stroke();
        // Empunhadura cinza escura
        ctx.fillStyle = '#3f4450';
        ctx.fillRect(-3, -6, 7, 8);
        ctx.restore();

        // Arco de impacto da porretada
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(handX + 12, handY - 6, 20, -1.1, 0.5);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
      } else if (player.actionType === 'unlockGate' && player.actionTimer > 0) {
        // Animação do Pirulito girando a chave dourada no cadeado do Portão de Ferro!
        const turn = Math.sin(scene.elapsedTime * 22) * 0.45;
        const handX = 28;
        const handY = -56;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');
        this.drawRolexWatch(ctx, 21, -56);
        ctx.save();
        ctx.translate(handX + 8, handY);
        ctx.rotate(turn);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-4, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(1, -2, 13, 4);
        ctx.strokeRect(1, -2, 13, 4);
        ctx.fillRect(9, 2, 2.5, 4);
        ctx.fillRect(12, 2, 2.5, 3);
        ctx.restore();
      } else if (player.hasGateKey) {
        // Pirulito segurando a chave dourada brilhante na mão até chegar no Portão de Ferro!
        const handX = 23 - stride * 4;
        const handY = -46;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');
        this.drawRolexWatch(ctx, handX - 4, handY - 2);
        ctx.save();
        ctx.translate(handX + 7, handY - 2);
        ctx.rotate(-0.35 + Math.sin(scene.elapsedTime * 7) * 0.12);
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-4, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(1, -2, 13, 4);
        ctx.strokeRect(1, -2, 13, 4);
        ctx.fillRect(9, 2, 2.5, 4);
        ctx.fillRect(12, 2, 2.5, 3);
        ctx.restore();
      } else if (player.holdingBeer) {
        // Pirulito segurando a lata de cerveja na mão até o jogador apertar Q / ✋ para arremessar
        const handX = 22 - stride * 4;
        const handY = -44;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');
        ctx.save();
        ctx.translate(handX + 4, handY - 4);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-5, -9, 10, 17, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-4, -3, 8, 5);
        ctx.restore();
      } else if (player.holdingSnack) {
        // Pirulito segurando o saco de salgadinho do Renato na mão até o jogador apertar Q / ✋ para arremessar
        const handX = 22 - stride * 4;
        const handY = -44;
        this.drawLimb(ctx, 10, -56, handX, handY, 8, '#f0bda0');
        ctx.save();
        ctx.translate(handX + 5, handY - 4);
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-7, -10, 14, 20, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-7, -10, 14, 4);
        ctx.fillRect(-7, 6, 14, 4);
        ctx.restore();
      } else if (isJumping) {
        // Braço frontal levantado no impulso do pulo + Relógio Rolex dourado no pulso!
        this.drawLimb(ctx, 10, -56, 24, -72, 8, '#f0bda0');
        this.drawRolexWatch(ctx, 21, -68);
      } else if (dancePose) {
        // Braço frontal na coreografia Dança da Mãozinha + Relógio acompanhando o pulso!
        this.drawLimb(ctx, 10, -56, dancePose.frontX, dancePose.frontY, 8, '#f0bda0');
        this.drawRolexWatch(ctx, dancePose.frontX * 0.85, dancePose.frontY + 4);
      } else {
        const armReach = 10 - stride * 10;
        this.drawLimb(ctx, 10, -56, 12 + armReach, -38, 8, '#f0bda0');
        this.drawRolexWatch(ctx, 11 + armReach * 0.85, -42);
      }

      // Cabeça estilo Cartoon HQ cel-shading (inclina para o céu, para baixo ou balança no ritmo da Jukebox!)
      ctx.save();
      if (player.lookingUp) {
        ctx.translate(0, -64);
        ctx.rotate(-0.38);
        ctx.translate(0, 64);
      } else if (player.lookingDown) {
        ctx.translate(0, -64);
        ctx.rotate(0.32);
        ctx.translate(0, 64);
      } else if (dancePose) {
        ctx.translate(0, -64 + Math.abs(dancePose.headTilt) * 10);
        ctx.rotate(dancePose.headTilt);
        ctx.translate(0, 64);
      }
      const faceGrad = ctx.createRadialGradient(5, -80, 3, 0, -76, 21);
      faceGrad.addColorStop(0, '#fbd3b6');
      faceGrad.addColorStop(0.72, '#f0b892');
      faceGrad.addColorStop(1, '#d99870');
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.ellipse(0, -75.5, 18.5, 17.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Barbinha rala grisalha/castanha contornando mandíbula e queixo (fiel à foto)
      ctx.save();
      ctx.fillStyle = 'rgba(110, 102, 96, 0.38)';
      ctx.beginPath();
      ctx.arc(0.5, -74.5, 17.2, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.quadraticCurveTo(3, -64, 15.5, -67.5);
      ctx.closePath();
      ctx.fill();
      // Pontinhos sutis de barba por fazer
      ctx.fillStyle = 'rgba(82, 76, 72, 0.45)';
      for (const [bx, by] of [[-9, -68], [-5, -64], [0, -62], [5, -63], [10, -66], [13, -70], [-2, -66], [8, -69]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      // Pintinha discreta na bochecha
      ctx.fillStyle = '#4a3525';
      ctx.beginPath();
      ctx.arc(-1.5, -72.5, 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Orelha lateral com detalhe
      ctx.fillStyle = '#e7a982';
      ctx.beginPath();
      ctx.arc(-16, -75, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cabelo castanho-escuro curto penteado pro lado com degradê grisalho na lateral
      ctx.fillStyle = '#4a3728';
      ctx.beginPath();
      ctx.arc(-1, -83, 17.5, Math.PI * 0.96, Math.PI * 2.02);
      ctx.quadraticCurveTo(11, -96, 16.5, -88);
      ctx.lineTo(14.5, -83);
      ctx.quadraticCurveTo(6, -88, -6, -86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Degradê grisalho suave na lateral/têmpora
      ctx.fillStyle = 'rgba(156, 163, 175, 0.52)';
      ctx.beginPath();
      ctx.roundRect(-16.5, -84, 7.5, 8.5, 3);
      ctx.fill();

      // Boné Amarelo ou Capacete de Moto vestido no Pirulito (quando equipado na mochila!)
      if (scene.equippedOutfit && scene.equippedOutfit.hat === 'motoHelmet') {
        ctx.save();
        // Casco esportivo vermelho do Capacete de Moto
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, -78, 21.5, Math.PI * 0.72, Math.PI * 2.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Faixa branca esportiva no topo
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, -78, 18.5, Math.PI * 1.15, Math.PI * 1.82);
        ctx.stroke();
        // Queixeira preta
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(4, -71, 17, 10, 4);
        ctx.fill();
        ctx.stroke();
        // Viseira escura brilhante
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(4, -85, 17.5, 14, 5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, -82);
        ctx.lineTo(17, -75);
        ctx.stroke();
        ctx.restore();
      } else if (scene.equippedOutfit && scene.equippedOutfit.hat === 'yellowCap') {
        ctx.save();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -84, 18.2, Math.PI * 1.02, Math.PI * 2.02);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Aba do boné apontando para frente
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.ellipse(15, -84, 12, 4.2, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Botãozinho no topo do boné
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -102, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Sobrancelhas expressivas
      ctx.strokeStyle = '#3b3736';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -84.5);
      ctx.lineTo(7, -85);
      ctx.moveTo(10, -85);
      ctx.lineTo(16, -84);
      ctx.stroke();

      // Faixa vermelha clássica do Rambo na testa com pontinhas esvoaçando quando a Bazuca está equipada!
      if (hasBazookaEquipped) {
        const flutter = Math.sin(scene.elapsedTime * 11) * 3;
        ctx.save();
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        // Pontinhas da faixa esvoaçando atrás da cabeça
        ctx.beginPath();
        ctx.moveTo(-15, -86);
        ctx.quadraticCurveTo(-24, -89 + flutter, -31, -83 + flutter);
        ctx.lineTo(-27, -79 + flutter);
        ctx.quadraticCurveTo(-21, -84 + flutter, -14, -83);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-15, -84);
        ctx.quadraticCurveTo(-23, -81 - flutter, -29, -74 - flutter);
        ctx.lineTo(-24, -72 - flutter);
        ctx.quadraticCurveTo(-19, -78 - flutter, -14, -81);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Faixa vermelha cruzando a testa
        ctx.beginPath();
        ctx.roundRect(-16, -89, 32, 5.2, 2.2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Olhos expressivos com esclera branca (fechados quando atingido pela Capivara/Ladrão, ou semicerrados quando está doidão!)
      const eyesClosed = (player.eyesClosedTimer || 0) > 0;
      if (!eyesClosed) {
        ctx.fillStyle = isStoned ? '#fca5a5' : '#ffffff';
        ctx.beginPath();
        ctx.ellipse(4, -77.5, 3.2, isStoned ? 2.4 : 3.6, 0, 0, Math.PI * 2);
        ctx.ellipse(13, -77.5, 3.0, isStoned ? 2.4 : 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        if (isStoned) {
          // Veiazinhas vermelhas nos olhos + pálpebras pesadas semicerradas bem engraçadas!
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(1.5, -77);
          ctx.lineTo(6.5, -77.8);
          ctx.moveTo(10.5, -77);
          ctx.lineTo(15.5, -77.8);
          ctx.stroke();

          ctx.fillStyle = '#e7a982';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.rect(0.5, -81.2, 7, 3.8);
          ctx.rect(9.8, -81.2, 6.6, 3.8);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Óculos pretos quadrados padrão ou Óculos Escuro estiloso!
      if (outfit.glasses === 'sunglasses') {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-2, -83, 11, 9.5, 2.5);
        ctx.roundRect(9.5, -83, 9.5, 9.5, 2.5);
        ctx.fill();
        ctx.stroke();
        // Reflexo branco diagonal nas lentes escuras
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -76);
        ctx.lineTo(5, -81);
        ctx.moveTo(11, -76);
        ctx.lineTo(16, -81);
        ctx.stroke();
      } else {
        // Haste do óculos até a orelha + detalhe vermelho na dobra (fiel à foto)
        ctx.strokeStyle = '#181a20';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-14, -78.5);
        ctx.lineTo(-1, -79.5);
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-3.8, -80.8, 3.2, 2.5);

        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.strokeStyle = '#181a20';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.roundRect(-1, -82, 10, 8.5, 2.5);
        ctx.roundRect(9.5, -82, 8.5, 8.5, 2.5);
        ctx.fill();
        ctx.stroke();
        if (eyesClosed) {
          // Olhos bem fechados (> <) enquanto grita "Sai!!!!" ou "me roubaram a carteira!"
          ctx.strokeStyle = '#181a20';
          ctx.lineWidth = 2.0;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(1.8, -79.4);
          ctx.lineTo(6.2, -77.5);
          ctx.lineTo(1.8, -75.6);
          ctx.moveTo(15.6, -79.4);
          ctx.lineTo(11.4, -77.5);
          ctx.lineTo(15.6, -75.6);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#181a20';
          ctx.beginPath();
          ctx.arc(4.8, isStoned ? -76.5 : -77.5, 1.8, 0, Math.PI * 2);
          ctx.arc(13, isStoned ? -76.5 : -77.5, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Boca animada falando (Lip-Sync real apenas quando o PRÓPRIO Pirulito está falando!), sorrisão bobalhão doidão, ou sorriso simpático normal
      const isOtherCharSpeaking = Boolean(
        scene.isVoicePlaying &&
        scene.activeVoiceKey &&
        !String(scene.activeVoiceKey).startsWith('pirulito')
      );
      const isPirulitoVoiceActive = Boolean(
        scene.isVoicePlaying &&
        (!scene.activeVoiceKey || String(scene.activeVoiceKey).startsWith('pirulito'))
      );
      if (player.talkTimer > 0 && !isOtherCharSpeaking) {
        const mouthOpen = isPirulitoVoiceActive
          ? 0.9 + (scene.voiceMouthLevel || 0) * 5.0
          : 1.6 + Math.abs(Math.sin(scene.elapsedTime * 19)) * 4.2;
        ctx.fillStyle = '#450a0a';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(6.5, -68.5, 4.4, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (mouthOpen > 3.4) {
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.ellipse(6.5, -66.8, 2.4, 1.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isStoned) {
        // Sorrisão bem largo bobalhão risonho + cigarrinho/fumacinha no canto!
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(6.5, -70, 6.8, 0.05, Math.PI * 0.92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(6, -70, 5, 0.1, Math.PI * 0.85);
        ctx.stroke();
      }

      // Acessórios sazonais no Pirulito
      if (season === 'natal') {
        this.drawSantaHat(ctx, 0, -90, 1.05);
      } else if (season === 'inverno') {
        this.drawWinterGear(ctx, 0, -90, -61, 1.0);
      } else if (season === 'halloween') {
        this.drawWitchHat(ctx, 0, -90, 1.05);
      }
      ctx.restore();

      // Efeito visual engraçado de doidão: fumacinhas + estrelas coloridas + contador de 20s
      if (isStoned) {
        ctx.save();
        const t = scene.elapsedTime;
        for (let i = 0; i < 3; i += 1) {
          const p = (t * 0.7 + i * 0.33) % 1;
          const sx = 12 + Math.sin(t * 4 + i * 2) * 8;
          const sy = -76 - p * 44;
          ctx.fillStyle = `rgba(220, 252, 231, ${(0.68 * (1 - p)).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 4 + p * 7, 0, Math.PI * 2);
          ctx.fill();
        }
        const orbitColors = ['#4ade80', '#facc15', '#f472b6', '#38bdf8'];
        for (let i = 0; i < 4; i += 1) {
          const ang = t * 3.6 + (i * Math.PI) / 2;
          const ox = Math.cos(ang) * 24;
          const oy = -98 + Math.sin(ang) * 7;
          ctx.fillStyle = orbitColors[i];
          ctx.beginPath();
          ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.scale(player.facing, 1);
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        const stonedLabel = `🍫 ${Math.ceil(player.stonedTimer)}s`;
        ctx.strokeText(stonedLabel, 0, -112);
        ctx.fillStyle = '#fde047';
        ctx.fillText(stonedLabel, 0, -112);
        ctx.restore();
      }
    }

    // Contador da Vassoura Voadora (10s, pisca nos últimos 3 segundos!)
    if (isBroomFlying) {
      const secsLeft = Math.ceil(player.broomFlyTimer);
      const urgent = player.broomFlyTimer <= 3;
      const blinkOn = !urgent || Math.floor(scene.elapsedTime * 10) % 2 === 0;
      if (blinkOn) {
        ctx.save();
        ctx.scale(player.facing, 1);
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.2;
        const broomY = isStoned ? -128 : -114;
        const broomLabel = `🧹 ${secsLeft}s`;
        ctx.strokeText(broomLabel, 0, broomY);
        ctx.fillStyle = urgent ? '#fca5a5' : '#e9d5ff';
        ctx.fillText(broomLabel, 0, broomY);
        ctx.restore();
      }
    }

    // Varinha do Sumiço na mão quando equipada como arma (+ clarão ao lançar feitiço + contador de 20s após o 1º uso!)
    const hasVanishWandEquipped = Boolean(scene.equippedSlots && scene.equippedSlots.includes('vanishWand'));
    const isCastingWand = player.actionType === 'vanishWand' && player.actionTimer > 0;
    if (hasVanishWandEquipped) {
      const t = scene.elapsedTime;
      ctx.save();
      // Varinha segurada na mão do Pirulito
      ctx.save();
      if (isCastingWand && player.aimingUp) {
        ctx.translate(10, -72);
        ctx.rotate(-Math.PI / 2);
      } else {
        ctx.translate(16, -48);
        ctx.rotate(isCastingWand ? -0.08 : -0.45 + Math.sin(t * 5) * 0.08);
      }
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(25, 0);
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(25, 0);
      ctx.stroke();
      // Estrela brilhante na ponta da varinha (aumenta ao lançar feitiço!)
      ctx.fillStyle = isCastingWand ? '#7dd3fc' : '#fef08a';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = isCastingWand ? 18 : 10;
      ctx.beginPath();
      ctx.arc(27, 0, isCastingWand ? 7.5 : 4.2 + Math.sin(t * 10) * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Contador de 20s quando a magia da varinha já foi ativada no 1º disparo
      if ((player.vanishWandTimer || 0) > 0) {
        const secsLeft = Math.ceil(player.vanishWandTimer);
        const urgent = player.vanishWandTimer <= 3;
        const blinkOn = !urgent || Math.floor(t * 10) % 2 === 0;
        if (blinkOn) {
          ctx.scale(player.facing, 1);
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 3.2;
          const wandY = isBroomFlying ? -132 : isStoned ? -128 : -114;
          const wandLabel = `🪄 ${secsLeft}s`;
          ctx.strokeText(wandLabel, 0, wandY);
          ctx.fillStyle = urgent ? '#fca5a5' : '#7dd3fc';
          ctx.fillText(wandLabel, 0, wandY);
        }
      }
      ctx.restore();
    }

    // Taco de Sinuca sempre visível na mão quando equipado nos botões auxiliares (fora do momento da estocada!)
    const hasPoolCueEquipped = Boolean(scene.equippedSlots && scene.equippedSlots.includes('poolCue'));
    const isThrustingPoolCue = player.actionType === 'poolCue' && player.actionTimer > 0;
    if (hasPoolCueEquipped && !isThrustingPoolCue && !isDrivingTank) {
      const sway = isMoving && player.onGround ? stride * 0.14 : Math.sin(scene.elapsedTime * 3.5) * 0.04;
      ctx.save();
      ctx.translate(16, -42);
      ctx.rotate(-0.42 + sway);

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(44, 0);
      ctx.stroke();

      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(2, 0);
      ctx.stroke();

      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(39, 0);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(39, 0);
      ctx.lineTo(42.5, 0);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(45, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Auréola de anjo brilhante durante os 5 segundos de proteção após levar dano
    if (player.invulnTimer > 0) {
      const floatY = Math.sin(scene.elapsedTime * 8) * 3;
      const haloY = season !== 'normal' ? -116 + floatY : -104 + floatY;
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.shadowColor = '#ffe066';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, haloY, 17, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Contador discreto dos segundos restantes da proteção
      ctx.scale(player.facing, 1);
      ctx.fillStyle = '#fff59d';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      const secs = `${Math.ceil(player.invulnTimer)}s`;
      ctx.strokeText(secs, 0, haloY - 12);
      ctx.fillText(secs, 0, haloY - 12);
      ctx.restore();
    }

    // Tanque de Guerra blindado (Pirulito dentro da escotilha superior + canhão apontando para todas as direções!)
    if (isDrivingTank) {
      const t = scene.elapsedTime;
      const isTankFiring = player.actionType === 'warTank' && player.actionTimer > 0;
      const recoil = isTankFiring ? Math.max(0, (player.actionTimer - 0.1) / 0.26) * 8 : 0;
      const turretAngle =
        typeof player.tankTurretAngle === 'number'
          ? player.tankTurretAngle
          : player.facing >= 0
            ? 0
            : Math.PI;

      ctx.save();
      // Desfaz o espelhamento horizontal do Pirulito para desenhar o canhão no ângulo real 360° do mundo!
      ctx.scale(player.facing, 1);

      // Fumacinha do escapamento traseiro quando anda
      if (isMoving) {
        const exhaustDir = -player.facing;
        for (let i = 0; i < 3; i += 1) {
          const p = (t * 2.2 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(148, 163, 184, ${(0.65 * (1 - p)).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(exhaustDir * (44 + p * 28), -26 - p * 18, 5 + p * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Canhão giratório apontando para TODAS as direções (360°)!
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(turretAngle);
      ctx.fillStyle = '#365314';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(6 - recoil, -6.5, 44, 13, 3);
      ctx.fill();
      ctx.stroke();
      // Boca reforçada do canhão
      ctx.fillStyle = '#1a2e05';
      ctx.beginPath();
      ctx.roundRect(44 - recoil, -8.5, 9, 17, 2.5);
      ctx.fill();
      ctx.stroke();
      // Clarão explosivo ao disparar o míssil do tanque!
      if (isTankFiring && player.actionTimer > 0.16) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(52, -3);
        ctx.lineTo(74, -15);
        ctx.lineTo(66, -3);
        ctx.lineTo(80, 0);
        ctx.lineTo(66, 4);
        ctx.lineTo(74, 15);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(57, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Torre blindada ao redor do tronco do Pirulito
      ctx.fillStyle = '#4d7c0f';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-24, -56, 48, 22, 8);
      ctx.fill();
      ctx.stroke();

      // Chassi blindado principal do Tanque de Guerra
      ctx.fillStyle = '#3f6212';
      ctx.beginPath();
      ctx.moveTo(-46, -16);
      ctx.lineTo(-38, -36);
      ctx.lineTo(38, -36);
      ctx.lineTo(48, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Estrela dourada militar na lateral
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      for (let s = 0; s < 5; s += 1) {
        const aOuter = -Math.PI / 2 + (s * Math.PI * 2) / 5;
        const aInner = aOuter + Math.PI / 5;
        const ox = Math.cos(aOuter) * 7.5;
        const oy = -26 + Math.sin(aOuter) * 7.5;
        const ix = Math.cos(aInner) * 3.4;
        const iy = -26 + Math.sin(aInner) * 3.4;
        if (s === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();

      // Esteiras pretas com 5 rodinhas giratórias!
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-48, -18, 96, 22, 11);
      ctx.fill();
      ctx.stroke();

      for (let w = -2; w <= 2; w += 1) {
        const wx = w * 18;
        const wy = -7;
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate((player.walkCycle || 0) * player.facing);
        ctx.fillStyle = '#52525b';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d4d4d8';
        ctx.fillRect(-5, -1.2, 10, 2.4);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawNpc(ctx, npc, scene) {
    if (npc.isCat) {
      this.drawBengalCatNpc(ctx, npc, scene);
      return;
    }

    const season = scene.stageConfig.season;
    const isTalking = npc.speechTimer > 0;
    const isDisgusted = npc.disgustTimer > 0;
    const isAngry = npc.angryTimer > 0;
    const isLaughing = npc.laughTimer > 0 && !isAngry;
    const bounce = isLaughing || (isTalking && !isAngry) ? Math.abs(Math.sin(scene.elapsedTime * 14)) * 5 : 0;
    const bodyWidth = npc.build === 'curvy' || npc.build === 'stocky' ? 34 : 26;

    ctx.save();
    ctx.translate(npc.x, GROUND_Y - 38 - bounce);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 6 + bounce, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas (calça normal ou bermuda jeans com pernas à mostra e chinelo laranja!)
    if (npc.shorts) {
      // Pernas (pele abaixo da bermuda)
      ctx.fillStyle = npc.skin;
      ctx.fillRect(-9, -15, 7, 16);
      ctx.strokeRect(-9, -15, 7, 16);
      ctx.fillRect(2, -15, 7, 16);
      ctx.strokeRect(2, -15, 7, 16);

      // Bermuda jeans azul até o joelho
      ctx.fillStyle = npc.pants;
      ctx.fillRect(-10, -28, 9, 15);
      ctx.strokeRect(-10, -28, 9, 15);
      ctx.fillRect(1, -28, 9, 15);
      ctx.strokeRect(1, -28, 9, 15);

      // Chinelo laranja com tira
      if (npc.flipFlops) {
        ctx.fillStyle = npc.flipFlops;
        ctx.beginPath();
        ctx.roundRect(-12, 0, 11, 5, 2.5);
        ctx.roundRect(1, 0, 11, 5, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(-6, -3);
        ctx.lineTo(-2, 0);
        ctx.moveTo(2, 0);
        ctx.lineTo(6, -3);
        ctx.lineTo(10, 0);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
      }
    } else {
      ctx.fillStyle = npc.pants;
      ctx.fillRect(-9, -28, 7, 30);
      ctx.strokeRect(-9, -28, 7, 30);
      ctx.fillRect(2, -28, 7, 30);
      ctx.strokeRect(2, -28, 7, 30);
    }

    // Tronco (ou peito nu sem camisa + pelos no peito para o Nato!)
    ctx.fillStyle = npc.shirtless ? npc.skin : npc.shirt;
    ctx.beginPath();
    ctx.roundRect(-bodyWidth / 2, -56, bodyWidth, 30, 8);
    ctx.fill();
    ctx.stroke();

    if (npc.shirtless) {
      ctx.save();
      // Linha discreta do peitoral e umbigo
      ctx.strokeStyle = 'rgba(92, 52, 28, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-5.5, -45, 4.5, 0.25, Math.PI - 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5.5, -45, 4.5, 0.25, Math.PI - 0.25);
      ctx.stroke();
      ctx.fillStyle = 'rgba(92, 52, 28, 0.55)';
      ctx.beginPath();
      ctx.arc(0, -32.5, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Pelos no peito (estilo cartoon em "V" descendo suavemente até o umbigo)
      if (npc.chestHair) {
        ctx.strokeStyle = '#3b2618';
        ctx.lineWidth = 1.35;
        ctx.lineCap = 'round';
        const tufts = [
          [-7, -49, -5, -47], [-4, -50, -2, -48], [0, -50, 0, -47.5], [4, -50, 2, -48], [7, -49, 5, -47],
          [-6, -45, -4, -43.5], [-2.5, -46, -1, -44], [2.5, -46, 1, -44], [6, -45, 4, -43.5],
          [-3.5, -42, -1.5, -40.5], [3.5, -42, 1.5, -40.5], [0, -43, 0, -40.5],
          [-1.2, -38.5, 0.4, -37], [1.2, -36.5, -0.4, -35]
        ];
        for (const [x1, y1, x2, y2] of tufts) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Barriguinha saliente para frente (Ale)
    if (npc.bellyForward) {
      ctx.fillStyle = npc.shirt;
      ctx.beginPath();
      ctx.ellipse(2, -35, 19, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sombra sutil dando volume 3D da barriga para frente
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(3, -36, 13, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
    }

    // Estampa amarela "STAR WARS" na camiseta preta do Ale
    if (npc.shirtBadge === 'STARWARS') {
      ctx.save();
      ctx.fillStyle = '#facc15';
      ctx.font = '900 6.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('STAR', 1, -46);
      ctx.fillText('WARS', 1, -39);
      ctx.restore();
    }

    // Estampa de coração com texto "BEM" em branco na camiseta da Milena
    if (npc.shirtBadge === 'BEM') {
      ctx.save();
      ctx.translate(0, -42);
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.bezierCurveTo(-13, 1, -13, -10, -5, -10);
      ctx.bezierCurveTo(-1, -10, 0, -6.5, 0, -5);
      ctx.bezierCurveTo(0, -6.5, 1, -10, 5, -10);
      ctx.bezierCurveTo(13, -10, 13, 1, 0, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 6.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BEM', 0, -2);
      ctx.restore();
    }

    // Estampa horizontal estilo Tommy Hilfiger (branco + vermelho) na camiseta do Gringo
    if (npc.shirtBadge === 'TOMMY') {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-7, -48, 7, 3.2);
      ctx.fillStyle = '#c81e2b';
      ctx.fillRect(0, -48, 7, 3.2);
      ctx.restore();
    }

    // Blazer bege aberto sobre a camiseta (Gringo — Casa 06)
    if (npc.jacket) {
      ctx.fillStyle = npc.jacket;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      // Aba esquerda do blazer
      ctx.beginPath();
      ctx.roundRect(-bodyWidth / 2 - 2, -57, 9, 32, 3);
      ctx.fill();
      ctx.stroke();
      // Aba direita do blazer
      ctx.beginPath();
      ctx.roundRect(bodyWidth / 2 - 7, -57, 9, 32, 3);
      ctx.fill();
      ctx.stroke();
      // Botõezinhos escuros no blazer
      ctx.fillStyle = '#4b5563';
      ctx.beginPath();
      ctx.arc(-bodyWidth / 2 + 4.5, -40, 1.3, 0, Math.PI * 2);
      ctx.arc(-bodyWidth / 2 + 4.5, -33, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Braço acenando ou tampando o rosto/nariz com a mão na cara ("Meu Deus!!!")
    const armColor = npc.jacket || npc.skin;
    if (isDisgusted) {
      this.drawLimb(ctx, bodyWidth / 2 - 2, -50, 4, -67, 6.5, armColor);
    } else {
      const wave = isLaughing ? Math.sin(scene.elapsedTime * 18) * 8 : 0;
      this.drawLimb(ctx, bodyWidth / 2 - 2, -50, bodyWidth / 2 + 12, -64 + wave, 6.5, armColor);
      if (npc.jacket) {
        // Mãozinha aparecendo na ponta da manga do blazer
        ctx.fillStyle = npc.skin;
        ctx.beginPath();
        ctx.arc(bodyWidth / 2 + 12, -64 + wave, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Acessório na mão esquerda do morador (Dani, Nato, Guina, Ale)
    if (npc.prop) {
      this.drawNpcProp(ctx, npc, bodyWidth, scene);
    }

    // Cabeça
    ctx.fillStyle = npc.skin;
    ctx.beginPath();
    ctx.arc(0, -70, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo
    if (npc.hair && npc.hairStyle !== 'bald') {
      ctx.fillStyle = npc.hair;
      if (npc.hairStyle === 'tiedBackSaltPepper') {
        // Cabelo castanho-grisalho preso para trás (fiel à foto da Milena, rosto 100% aberto!)
        ctx.beginPath();
        ctx.arc(0, -75, 16, Math.PI * 1.05, Math.PI * 1.95);
        ctx.quadraticCurveTo(16, -77, 13, -72);
        ctx.quadraticCurveTo(0, -83, -13, -72);
        ctx.quadraticCurveTo(-16, -77, -15, -78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Mechinhas grisalhas naturais no topo
        if (npc.hairHighlight) {
          ctx.strokeStyle = npc.hairHighlight;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-9, -84);
          ctx.quadraticCurveTo(0, -90, 9, -84);
          ctx.moveTo(-6, -87);
          ctx.quadraticCurveTo(2, -91, 8, -86);
          ctx.stroke();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.2;
        }
      } else if (npc.hairStyle === 'longWineRed') {
        // Cabelo longo escuro com mechas vermelho-vinho/marsala (fiel à foto da Miriam!)
        ctx.fillStyle = npc.hair;
        // Caimento longo atrás/laterais até os ombros
        ctx.beginPath();
        ctx.roundRect(-16.5, -75, 8, 28, 4);
        ctx.roundRect(8.5, -75, 8, 28, 4);
        ctx.fill();
        ctx.stroke();

        // Topo da cabeça
        ctx.beginPath();
        ctx.arc(0, -76, 16, Math.PI * 0.96, Math.PI * 2.04);
        ctx.fill();
        ctx.stroke();

        // Mechas vermelho-vinho / marsala no topo e nas pontas
        ctx.strokeStyle = npc.hairHighlight || '#b91c48';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(2, -88);
        ctx.quadraticCurveTo(13, -84, 13, -64);
        ctx.moveTo(11, -60);
        ctx.lineTo(13.5, -49);
        ctx.moveTo(-12.5, -62);
        ctx.lineTo(-13.5, -50);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
      } else if (npc.hairStyle === 'wavyBob' || npc.hairStyle === 'blondeWaves') {
        ctx.beginPath();
        ctx.arc(0, -76, 16.5, Math.PI * 0.98, Math.PI * 2.02);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-14, -67, 5.5, 0, Math.PI * 2);
        ctx.arc(14, -67, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (npc.hairStyle === 'shortSaltPepper') {
        // Cabelo curto cheio castanho-escuro/preto com poucas mechas/fios prateados discretos (Dorivaa)
        ctx.fillStyle = npc.hair || '#2b2019';
        ctx.beginPath();
        ctx.arc(0, -76, 15.2, Math.PI * 0.94, Math.PI * 2.06);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Poucos fios/mechas prateados discretos misturados no topo e nas têmporas
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11, -78);
        ctx.lineTo(-9, -85);
        ctx.moveTo(-4, -84);
        ctx.lineTo(-1, -89);
        ctx.moveTo(6, -83);
        ctx.lineTo(9, -87);
        ctx.moveTo(11, -77);
        ctx.lineTo(13, -82);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
      } else if (npc.hairStyle === 'shortFringe') {
        // Cabelo curto castanho-grisalho com franjinha caída na testa (fiel à foto do Gringo)
        ctx.fillStyle = npc.hair;
        ctx.beginPath();
        ctx.arc(0, -76, 15, Math.PI * 0.96, Math.PI * 2.04);
        ctx.lineTo(12, -73);
        ctx.lineTo(5, -77);
        ctx.lineTo(0, -73);
        ctx.lineTo(-6, -77);
        ctx.lineTo(-12, -73);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (npc.hairStyle === 'buzzReceding') {
        // Cabelo bem raspadinho com entradas (fiel à foto do Ale)
        ctx.fillStyle = npc.hair;
        ctx.beginPath();
        ctx.arc(0, -76, 13.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-13, -72, 3.8, 0, Math.PI * 2);
        ctx.arc(13, -72, 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (npc.hairStyle === 'balding') {
        ctx.beginPath();
        ctx.arc(-13, -72, 5, 0, Math.PI * 2);
        ctx.arc(13, -72, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, -76, 14.5, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Brincos dourados (Milena)
    if (npc.earrings) {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-15, -67, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(15, -67, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
    }

    // Olhos
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5, -71, 1.8, 0, Math.PI * 2);
    ctx.arc(5, -71, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Óculos (Dorival / Dani / Milena cat-eye)
    if (npc.glasses === 'catEye') {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      // Lente esquerda gatinho
      ctx.beginPath();
      ctx.moveTo(-12, -75);
      ctx.lineTo(-1.5, -73.5);
      ctx.quadraticCurveTo(-2, -66, -6.5, -66);
      ctx.quadraticCurveTo(-11.5, -66, -12, -75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lente direita gatinho
      ctx.beginPath();
      ctx.moveTo(12, -75);
      ctx.lineTo(1.5, -73.5);
      ctx.quadraticCurveTo(2, -66, 6.5, -66);
      ctx.quadraticCurveTo(11.5, -66, 12, -75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ponte + detalhes dourados nas pontas
      ctx.beginPath();
      ctx.moveTo(-1.5, -72);
      ctx.lineTo(1.5, -72);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-12.5, -75.5, 2.5, 2);
      ctx.fillRect(10, -75.5, 2.5, 2);
    } else if (npc.glasses === 'navy') {
      // Óculos retangulares azul-marinho (Ale)
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(-11, -75, 9, 6.5);
      ctx.strokeRect(-11, -75, 9, 6.5);
      ctx.fillRect(2, -75, 9, 6.5);
      ctx.strokeRect(2, -75, 9, 6.5);
      ctx.beginPath();
      ctx.moveTo(-2, -72);
      ctx.lineTo(2, -72);
      ctx.stroke();
    } else if (npc.glasses) {
      ctx.strokeStyle = npc.glasses === 'clear' ? '#d8c5a8' : '#222';
      ctx.lineWidth = 2;
      ctx.strokeRect(-10, -75, 8, 7);
      ctx.strokeRect(2, -75, 8, 7);
    }

    // Barba (Dorivaa grisalha, Ale preta cheia ou Gringo barba rala grisalha)
    if (npc.beard) {
      if (npc.beardStyle === 'stubble') {
        ctx.fillStyle = 'rgba(120, 125, 135, 0.58)';
        ctx.beginPath();
        ctx.arc(0, -64, 9.5, 0.12, Math.PI - 0.12);
        ctx.fill();
        ctx.fillRect(-5, -67, 10, 2);
      } else {
        ctx.fillStyle = npc.beardColor || '#cfcfcf';
        ctx.beginPath();
        ctx.arc(0, -64, npc.beardColor ? 11 : 9, 0.05, Math.PI - 0.05);
        ctx.fill();
        if (npc.beardColor) {
          // Bigode aparado ligando na barba cheia
          ctx.fillRect(-6, -66, 12, 2.6);
        }
      }
    }

    // Sorriso / risada / cara de bravo / mão na cara pelo pum
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    if (isDisgusted) {
      // Mão tampando a cara/nariz
      ctx.fillStyle = npc.skin;
      ctx.beginPath();
      ctx.ellipse(2, -67, 7, 8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isAngry) {
      // Cara de bravo (Mario): rubor, sobrancelhas grossas franzidas em V e boca fechada para baixo!
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.arc(0, -70, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-10, -77);
      ctx.lineTo(-2, -73.5);
      ctx.moveTo(10, -77);
      ctx.lineTo(2, -73.5);
      ctx.stroke();

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -61, 4.5, Math.PI + 0.25, Math.PI * 2 - 0.25);
      ctx.stroke();

      // Sinalzinho de bravo 💢 vibrando ao lado da cabeça
      const shake = Math.sin(scene.elapsedTime * 28) * 1.5;
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💢', 16 + shake, -84);
    } else {
      ctx.beginPath();
      if (isTalking && !isLaughing) {
        // Boca animada sincronizada com a forma real do áudio (Lip-Sync)!
        const mouthOpen = scene.isVoicePlaying
          ? 0.9 + (scene.voiceMouthLevel || 0) * 5.2
          : 1.6 + Math.abs(Math.sin(scene.elapsedTime * 19)) * 4.4;
        ctx.fillStyle = '#450a0a';
        ctx.beginPath();
        ctx.ellipse(0, -63.5, 4.6, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Linguinha/dentes quando abre bem a boca
        if (mouthOpen > 3.6) {
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.ellipse(0, -61.5, 2.6, 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isLaughing) {
        ctx.fillStyle = '#ffffff';
        ctx.arc(0, -64, 6, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.arc(0, -65, 4.5, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }

    // Milena corada + beijinho na bochecha quando recebe beijo do Pirulito!
    if (npc.kissTimer > 0) {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
      ctx.beginPath();
      ctx.arc(-8, -65, 3.8, 0, Math.PI * 2);
      ctx.arc(8, -65, 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💋', -9, -64);
      ctx.font = '16px sans-serif';
      const floatH = Math.abs(Math.sin(scene.elapsedTime * 6)) * 8;
      ctx.fillText('❤️', -12, -96 - floatH);
      ctx.fillText('❤️', 12, -102 - (8 - floatH));
    }

    // Acessórios sazonais nos NPCs
    if (season === 'natal') {
      this.drawSantaHat(ctx, 0, -82, 0.9);
    } else if (season === 'inverno') {
      this.drawWinterGear(ctx, 0, -82, -55, 0.9);
    } else if (season === 'halloween') {
      this.drawWitchHat(ctx, 0, -82, 0.85);
    }

    // Sinalizador e animação de Aniversário do NPC (ex.: Dani em 08/12 ou flag Ctrl+Shift+5)
    const nowDate = new Date();
    const isBirthdayActive = Boolean(
      npc.birthday &&
      (scene.forceAllBirthdays ||
        (nowDate.getDate() === npc.birthday.day && nowDate.getMonth() + 1 === npc.birthday.month))
    );
    if (isBirthdayActive) {
      // Chapéuzinho de festa colorido no topo da cabeça + bolo flutuante discreto
      ctx.save();
      ctx.fillStyle = '#ec4899';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-9, -86);
      ctx.lineTo(9, -86);
      ctx.lineTo(0, -105);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, -106, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎂', 18, -94 + Math.sin(scene.elapsedTime * 5) * 3);
      ctx.restore();
    }

    if (npc.birthdayGiftAnim) {
      const ga = npc.birthdayGiftAnim;
      const gt = ga.timer;
      ctx.save();
      if (gt < 1.1) {
        // Etapa 1: Caixa vermelha com laço dourado voando em arco do Pirulito até a Dani
        const u = Math.min(1, gt / 1.1);
        const ease = u * (2 - u);
        const relStartX = (ga.fromX ?? npc.x - 70) - npc.x;
        const bx = relStartX * (1 - ease);
        const by = -52 - Math.sin(u * Math.PI) * 58;
        ctx.translate(bx, by);
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.fillRect(-13, -12, 26, 22);
        ctx.strokeRect(-13, -12, 26, 22);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3, -12, 6, 22);
        ctx.fillRect(-13, -4, 26, 5);
        // Laço dourado no topo
        ctx.beginPath();
        ctx.ellipse(-5, -15, 5, 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(5, -15, 5, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (gt < 2.0) {
        // Etapa 2: Dani segurando e abrindo a caixa vermelha com laço dourado!
        const openU = Math.min(1, (gt - 1.1) / 0.9);
        ctx.translate(0, -44);
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.fillRect(-13, -6, 26, 18);
        ctx.strokeRect(-13, -6, 26, 18);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3, -6, 6, 18);
        // Tampa subindo com o laço dourado
        ctx.save();
        ctx.translate(0, -10 - openU * 20);
        ctx.rotate(-openU * 0.45);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-15, -4, 30, 7);
        ctx.strokeRect(-15, -4, 30, 7);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.ellipse(-5, -7, 5, 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(5, -7, 5, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        // Etapa 3: Caneca branca com um P vermelho estampado erguida pela Dani com brilho!
        const floatY = Math.sin(scene.elapsedTime * 7) * 3;
        ctx.translate(0, -56 + floatY);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        // Alça da caneca
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(11, 0, 6, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(11, 0, 7.2, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        // Corpo da caneca branca
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-11, -12, 22, 24, 3);
        ctx.fill();
        ctx.stroke();
        // Letra P vermelha estampada na caneca!
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', 0, 1);
      }
      ctx.restore();
    }

    // Nome discreto abaixo do morador
    ctx.fillStyle = 'rgba(20, 22, 30, 0.72)';
    ctx.beginPath();
    ctx.roundRect(-28, 10 + bounce, 56, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(npc.name, 0, 18.5 + bounce);

    // Balão de fala interativa (prioridade) ou risada "Hahaha!"
    const bubbleText = isTalking ? npc.speechText : isLaughing ? 'Hahaha!' : null;
    if (bubbleText) {
      ctx.font = 'bold 13px sans-serif';
      const textWidth = ctx.measureText(bubbleText).width;
      const boxW = Math.max(76, textWidth + 24);
      const boxH = 30;
      const boxY = -128;

      ctx.fillStyle = isTalking ? '#fffbeb' : '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-boxW / 2, boxY, boxW, boxH, 11);
      ctx.fill();
      ctx.stroke();

      // Pontinha do balão apontando para o morador
      ctx.beginPath();
      ctx.moveTo(-6, boxY + boxH);
      ctx.lineTo(0, boxY + boxH + 8);
      ctx.lineTo(6, boxY + boxH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bubbleText, 0, boxY + boxH / 2);
    }

    ctx.restore();
  }

  drawBengalCatNpc(ctx, npc, scene) {
    const t = scene.elapsedTime;
    const isTalking = npc.speechTimer > 0;
    const isPurring = npc.purrTimer > 0;
    const isBlinking = (t % 3.5) > 3.32;
    const wag = Math.sin(t * (isPurring ? 7.5 : 3.2)) * 5;

    ctx.save();
    ctx.translate(npc.x, GROUND_Y - 34);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Sombra na grama
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 24, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rabo listrado da gatinha Bengal abanando suavemente
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, -8);
    ctx.quadraticCurveTo(28, -14, 29, -22 + wag);
    ctx.stroke();
    ctx.strokeStyle = '#b86b35';
    ctx.lineWidth = 4.2;
    ctx.stroke();
    // Listras escuras no rabo
    ctx.strokeStyle = '#2a1810';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, -12);
    ctx.lineTo(25, -10);
    ctx.moveTo(26, -17 + wag * 0.5);
    ctx.lineTo(29, -15 + wag * 0.5);
    ctx.stroke();
    ctx.restore();

    // Corpo relaxado/deitado na grama (pelagem dourada-acobreada Bengal)
    ctx.fillStyle = '#b86b35';
    ctx.beginPath();
    ctx.ellipse(3, -11, 19, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barriguinha creme-rosada pintadinha (igual à foto!)
    ctx.fillStyle = '#e9bfaa';
    ctx.beginPath();
    ctx.ellipse(4, -7.5, 11.5, 6.2, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Pintinhas e manchas estilo oncinha Bengal nas costas e barriguinha
    ctx.fillStyle = '#2a1810';
    for (const [sx, sy, rx, ry] of [
      [-4, -17, 3.2, 2],
      [4, -18, 3.5, 2.2],
      [12, -15, 3, 2],
      [15, -10, 2.6, 1.8],
      [1, -9, 1.5, 1.3],
      [6, -7, 1.5, 1.3],
      [10, -8, 1.4, 1.2],
      [-2, -6, 1.4, 1.2]
    ]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Patinhas dianteiras listradas esticadas na grama
    ctx.fillStyle = '#c47942';
    ctx.beginPath();
    ctx.roundRect(-13, -6, 11, 6, 3);
    ctx.roundRect(-4, -3, 10, 5.5, 2.8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a1810';
    ctx.fillRect(-10, -5, 2, 4.5);
    ctx.fillRect(-6, -5, 2, 4.5);

    // Orelhinhas pontudas com interior rosado
    ctx.fillStyle = '#9a5425';
    ctx.beginPath();
    ctx.moveTo(-17, -23);
    ctx.lineTo(-20, -35);
    ctx.lineTo(-10, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -28);
    ctx.lineTo(-1, -35);
    ctx.lineTo(1, -23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dfa5a0';
    ctx.beginPath();
    ctx.moveTo(-16.5, -25);
    ctx.lineTo(-18.5, -32);
    ctx.lineTo(-12.5, -27.5);
    ctx.closePath();
    ctx.fill();

    // Cabeça fofa da gatinha Bengal
    ctx.fillStyle = '#b86b35';
    ctx.beginPath();
    ctx.ellipse(-10, -21, 10.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Listrinhas de "M" na testa
    ctx.strokeStyle = '#2a1810';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-13, -27);
    ctx.lineTo(-12, -24);
    ctx.moveTo(-10, -27.5);
    ctx.lineTo(-10, -24);
    ctx.moveTo(-7, -27);
    ctx.lineTo(-8, -24);
    ctx.stroke();

    // Focinho branquinho + narizinho rosado
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-10, -17.5, 5.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#be5a5a';
    ctx.beginPath();
    ctx.arc(-10, -19, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Bigodinhos brancos
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-15, -18);
    ctx.lineTo(-22, -19);
    ctx.moveTo(-15, -16.8);
    ctx.lineTo(-21, -16);
    ctx.moveTo(-5, -18);
    ctx.lineTo(1, -19);
    ctx.moveTo(-5, -16.8);
    ctx.lineTo(1, -16);
    ctx.stroke();

    // Olhos verdes piscando
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    if (isBlinking || isPurring) {
      ctx.beginPath();
      ctx.arc(-13.5, -21.5, 2.3, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-6.5, -21.5, 2.3, Math.PI, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4d8b55';
      ctx.beginPath();
      ctx.arc(-13.5, -22, 2.3, 0, Math.PI * 2);
      ctx.arc(-6.5, -22, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.ellipse(-13.5, -22, 0.9, 1.8, 0, 0, Math.PI * 2);
      ctx.ellipse(-6.5, -22, 0.9, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Coraçõezinhos quando clicada/acariciada
    if (isPurring) {
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      const floatH = Math.abs(Math.sin(t * 6)) * 6;
      ctx.fillText('💚', -14, -40 - floatH);
      ctx.fillText('🐾', 6, -34 - (6 - floatH));
    }

    // Nome discreto abaixo
    ctx.fillStyle = 'rgba(20, 22, 30, 0.72)';
    ctx.beginPath();
    ctx.roundRect(-26, 9, 52, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(npc.name, 0, 17);

    // Balão de miado
    if (isTalking) {
      ctx.font = 'bold 12px sans-serif';
      const textWidth = ctx.measureText(npc.speechText).width;
      const boxW = Math.max(76, textWidth + 20);
      const boxH = 28;
      const boxY = -68;
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-boxW / 2, boxY, boxW, boxH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.fillText(npc.speechText, 0, boxY + boxH / 2);
    }

    ctx.restore();
  }

  drawNpcProp(ctx, npc, bodyWidth, scene) {
    const isDrinking = npc.prop === 'stanleySprite' && npc.drinkTimer > 0;
    const sipBob = isDrinking ? Math.sin((scene?.elapsedTime || 0) * 14) * 2.2 : 0;
    const handX = isDrinking ? -9 : -bodyWidth / 2 - 11;
    const handY = isDrinking ? -56 + sipBob : -43;

    // Bracinho segurando o acessório
    this.drawLimb(ctx, -bodyWidth / 2 + 2, -49, handX + 2, handY + 2, 6, npc.skin);

    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    if (npc.prop === 'stanleySprite') {
      // Copo Stanley fechado com alça, tampa e canudo (tomando Sprite quando clicado!)
      const sx = handX - 4;
      const sy = handY - 6;

      // Canudo saindo da tampa (vai até a boca quando está bebendo!)
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx + 5, sy - 6);
      if (isDrinking) {
        ctx.lineTo(sx + 8, sy - 16);
        ctx.lineTo(sx + 13, sy - 15);
      } else {
        ctx.lineTo(sx + 7, sy - 15);
      }
      ctx.stroke();

      // Alça lateral do copo Stanley
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(sx - 1, sy + 5, 5, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();

      // Corpo metálico do copo Stanley (estilo Quencher fechado)
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx + 11, sy - 5);
      ctx.lineTo(sx + 9, sy + 13);
      ctx.lineTo(sx + 2, sy + 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Faixa prateada + tampa fechada preta do Stanley
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx + 1, sy - 5, 9, 2.5);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(sx - 1, sy - 8, 13, 4, 2);
      ctx.fill();
      ctx.stroke();

      // Bolhinhas refrescantes de Sprite subindo quando está tomando no canudo!
      if (isDrinking) {
        const t = scene?.elapsedTime || 0;
        for (let b = 0; b < 3; b += 1) {
          const p = (t * 2.2 + b * 0.33) % 1;
          ctx.fillStyle = b % 2 === 0 ? '#4ade80' : '#dcfce7';
          ctx.beginPath();
          ctx.arc(sx + 12 + Math.sin(t * 8 + b) * 3, sy - 16 - p * 16, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (npc.prop === 'craftPlate') {
      // Prato de artesanato colorido pintado à mão (Dani)
      const px = handX - 5;
      const py = handY - 2;
      ctx.fillStyle = '#fff5e1';
      ctx.beginPath();
      ctx.arc(px, py, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Borda artesanal turquesa e flor pintada no centro
      ctx.strokeStyle = '#0ea5a4';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e11d48';
      for (let i = 0; i < 5; i += 1) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(px + Math.cos(a) * 4, py + Math.sin(a) * 4, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (npc.prop === 'snackBag') {
      // Saco de salgadinho/biscoito na mão (Renato)
      const bx = handX - 11;
      const by = handY - 12;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(bx, by, 16, 22, 3);
      ctx.fill();
      ctx.stroke();

      // Pontas frisadas do pacote
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx, by, 16, 4);
      ctx.fillRect(bx, by + 18, 16, 4);
      ctx.strokeRect(bx, by, 16, 4);
      ctx.strokeRect(bx, by + 18, 16, 4);

      // Rótulo amarelo central
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(bx + 8, by + 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (npc.prop === 'bananaBeer') {
      // Copo de banana com cerveja espumando e canudinho (Agnello)
      const cx = handX - 6;
      const cy = handY - 4;

      // Canudinho dobrado saindo do copo
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + 2, cy - 8);
      ctx.lineTo(cx + 5, cy - 22);
      ctx.lineTo(cx + 12, cy - 25);
      ctx.stroke();

      // Corpo do copo em formato de banana amarela
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 10);
      ctx.quadraticCurveTo(cx - 12, cy + 4, cx - 2, cy + 13);
      ctx.quadraticCurveTo(cx + 9, cy + 8, cx + 8, cy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cerveja dourada aparecendo no topo do copo
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(cx + 0.5, cy - 9, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Espuma branca de cerveja
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 11, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 1, cy - 12.5, 4, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy - 11, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawPlayerProjectiles(ctx, projectiles) {
    for (const p of projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;

      if (p.type === 'thorHammer') {
        // Marreta do Thor girando no ar com aura elétrica ciano-branca!
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 1.35);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-22, -8);
        ctx.lineTo(-10, -2);
        ctx.lineTo(-16, 10);
        ctx.stroke();

        const hammerSprite = this.assets.get('itemThorHammer');
        if (hammerSprite) {
          ctx.drawImage(hammerSprite, -22, -22, 44, 44);
        } else {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-3, 2, 6, 16);
          ctx.fillStyle = '#94a3b8';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.fillRect(-13, -12, 26, 15);
          ctx.strokeRect(-13, -12, 26, 15);
        }
      } else if (p.type === 'grenade') {
        // Granada verde militar cartoon com pino e faísca
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.ellipse(0, 2, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Gomos da granada
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8, 2);
        ctx.lineTo(8, 2);
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 12);
        ctx.stroke();

        // Pino superior + faísca amarela
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-4, -13, 8, 5);
        ctx.strokeRect(-4, -13, 8, 5);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(6, -13, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'laserBeam') {
        // Feixe Laser neon ciano-branco em alta velocidade!
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 14;
        const beamGrad = ctx.createLinearGradient(-32, 0, 18, 0);
        beamGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
        beamGrad.addColorStop(0.35, 'rgba(34, 211, 238, 0.88)');
        beamGrad.addColorStop(1, '#ecfeff');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.roundRect(-32, -4.5, 50, 9, 4.5);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-14, -2, 30, 4, 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (p.type === 'vanishSpell') {
        // Feitiço mágico azul-dourado da Varinha do Sumiço com estrelinhas!
        ctx.rotate(-p.rotation + Math.atan2(p.vy, p.vx));
        const spellTrail = ctx.createLinearGradient(-34, 0, 12, 0);
        spellTrail.addColorStop(0, 'rgba(192, 132, 252, 0)');
        spellTrail.addColorStop(0.55, 'rgba(56, 189, 248, 0.72)');
        spellTrail.addColorStop(1, 'rgba(254, 240, 138, 0.98)');
        ctx.fillStyle = spellTrail;
        ctx.beginPath();
        ctx.roundRect(-34, -5, 44, 10, 5);
        ctx.fill();

        // Estrela brilhante na ponta do feitiço
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(8, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(8, 0, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (p.type === 'bazookaRocket') {
        // Míssil explosivo da Bazuca Lendária voando com rastro de fogo e fumaça!
        ctx.rotate(-p.rotation + Math.atan2(p.vy, p.vx));

        // Fumaça branca atrás do míssil
        ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
        ctx.beginPath();
        ctx.arc(-28, 0, 8, 0, Math.PI * 2);
        ctx.arc(-38, -2, 6, 0, Math.PI * 2);
        ctx.arc(-45, 2, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Chama laranja-amarela propulsora
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-12, -6);
        ctx.lineTo(-29, 0);
        ctx.lineTo(-12, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-12, -3.5);
        ctx.lineTo(-22, 0);
        ctx.lineTo(-12, 3.5);
        ctx.closePath();
        ctx.fill();

        // Aletas traseiras
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-13, -5);
        ctx.lineTo(-18, -11);
        ctx.lineTo(-7, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-13, 5);
        ctx.lineTo(-18, 11);
        ctx.lineTo(-7, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Corpo verde militar do foguete
        ctx.fillStyle = '#3f6212';
        ctx.beginPath();
        ctx.roundRect(-13, -6, 22, 12, 3);
        ctx.fill();
        ctx.stroke();

        // Ogiva vermelha brilhante na ponta
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(9, -6);
        ctx.quadraticCurveTo(22, 0, 9, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(2, -5, 4, 10);
      } else if (p.type === 'ak47Bullet') {
        // Bala dourada da AK-47 com rastro de fogo
        const dir = p.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        const trail = ctx.createLinearGradient(-22, 0, 8, 0);
        trail.addColorStop(0, 'rgba(251, 146, 60, 0)');
        trail.addColorStop(1, 'rgba(253, 224, 71, 0.95)');
        ctx.fillStyle = trail;
        ctx.fillRect(-22, -3, 24, 6);

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.ellipse(4, 0, 7, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === 'natoCaramelSnack') {
        // Saco de Salgadinho Caramelizado do Nato girando com aura dourada!
        ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.fill();
        const natoSpr = this.assets.get('itemNatoSnack');
        if (natoSpr) {
          ctx.drawImage(natoSpr, -16, -18, 32, 36);
        } else {
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.roundRect(-9, -12, 18, 24, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-9, -12, 18, 5);
          ctx.fillRect(-9, 7, 18, 5);
        }
      } else if (p.type === 'snackBag') {
        // Saco de salgadinho voando/girando
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.roundRect(-8, -11, 16, 22, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-8, -11, 16, 4);
        ctx.fillRect(-8, 7, 16, 4);
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Lata de cerveja dourada voando/girando
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.roundRect(-6, -10, 12, 20, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-5, -3, 10, 6);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-5, -10, 10, 3);
      }
      ctx.restore();
    }
  }

  drawEnemy(ctx, enemy, scene) {
    const season = scene.stageConfig.season;
    ctx.save();

    if (enemy.type === 'capybara') {
      this.drawCapybara(ctx, enemy, season, scene.elapsedTime);
    } else if (enemy.type === 'thief') {
      this.drawThief(ctx, enemy, season, scene.elapsedTime);
    } else if (enemy.type === 'ball') {
      this.drawBouncingBall(ctx, enemy);
    } else if (enemy.type === 'kidBike') {
      this.drawKidOnBike(ctx, enemy);
    } else if (enemy.type === 'cow') {
      this.drawSpottedCow(ctx, enemy);
    } else if (enemy.type === 'alligator') {
      this.drawAlligator(ctx, enemy, scene.elapsedTime);
    } else if (enemy.type === 'snake') {
      this.drawRiverSnake(ctx, enemy, scene.elapsedTime);
    } else if (enemy.type === 'rat') {
      this.drawForestRat(ctx, enemy, scene.elapsedTime);
    } else if (enemy.type === 'bear') {
      this.drawForestBear(ctx, enemy, scene.elapsedTime);
    } else if (enemy.type === 'veioSaco') {
      this.drawVeioDoSaco(ctx, enemy, scene.elapsedTime);
    } else if (enemy.type === 'spiderRat') {
      this.drawSpiderRatEnemy(ctx, enemy, scene.elapsedTime);
    } else if (enemy.type === 'bat') {
      this.drawBatEnemy(ctx, enemy, scene.elapsedTime);
    }

    ctx.restore();
  }

  drawSpottedCow(ctx, enemy) {
    const isStopped = enemy.state === 'stopped';
    const facing = enemy.vx >= 0 ? 1 : -1;
    const bob = isStopped ? 0 : Math.abs(Math.sin(enemy.animPhase)) * 2.5;

    ctx.translate(enemy.x, enemy.y - bob);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 6 + bob, 36, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Rabinho abanando
    ctx.beginPath();
    ctx.moveTo(-34, -30);
    ctx.quadraticCurveTo(-44, -22, -41, -12);
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(-41, -10, 4, 0, Math.PI * 2);
    ctx.fill();

    // Pernas brancas com cascos pretos
    for (const lx of [-24, -12, 10, 22]) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 3, -18, 7, 18);
      ctx.strokeRect(lx - 3, -18, 7, 18);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(lx - 3, -4, 7, 5);
    }

    // Corpo branco da vaca malhada
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-2, -32, 34, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Manchas pretas (malhada!)
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(-14, -38, 10, 7, 0.3, 0, Math.PI * 2);
    ctx.ellipse(6, -28, 9, 6, -0.2, 0, Math.PI * 2);
    ctx.ellipse(-4, -22, 6, 4.5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Sininho dourado no pescoço
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(24, -22, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça da vaca + chifrinhos + orelhas
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(18, -56, 24, 24, 9);
    ctx.fill();
    ctx.stroke();

    // Mancha preta no rosto
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(25, -49, 6, 0, Math.PI * 2);
    ctx.fill();

    // Chifrinhos
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(22, -55);
    ctx.lineTo(19, -64);
    ctx.lineTo(26, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Focinho rosado grande
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.roundRect(30, -44, 16, 13, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(35, -38, 1.6, 0, Math.PI * 2);
    ctx.arc(41, -38, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Olho
    ctx.beginPath();
    ctx.arc(32, -48, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (isStopped) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-28, -86, 56, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Muuu! 🐄', 0, -75);
    }
  }

  drawBouncingBall(ctx, enemy) {
    ctx.translate(enemy.x, enemy.y - 16);
    ctx.rotate(-enemy.animPhase * 1.4);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gomos pretos de bola de futebol
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.arc(10, -6, 3.5, 0, Math.PI * 2);
    ctx.arc(-10, 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawKidOnBike(ctx, enemy) {
    const isStopped = enemy.state === 'stopped';
    const wheelSpin = isStopped ? 0 : -enemy.animPhase * 2;
    ctx.translate(enemy.x, enemy.y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rodas da bicicleta
    for (const wx of [-20, 20]) {
      ctx.save();
      ctx.translate(wx, -12);
      ctx.rotate(wheelSpin);
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.stroke();
      ctx.restore();
    }

    // Quadro vermelho da bicicleta
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-20, -12);
    ctx.lineTo(-4, -30);
    ctx.lineTo(18, -28);
    ctx.lineTo(20, -12);
    ctx.moveTo(-4, -30);
    ctx.lineTo(2, -12);
    ctx.stroke();

    // Guidão
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, -36);
    ctx.lineTo(-10, -32);
    ctx.stroke();

    // Criança pedalando
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(-8, -54, 20, 22, 6);
    ctx.fill();
    ctx.stroke();

    // Cabeça + capacete colorido
    ctx.fillStyle = '#f2c1a2';
    ctx.beginPath();
    ctx.arc(0, -64, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(0, -68, 12.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isStopped) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-34, -104, 68, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Parei! ✋', 0, -93);
    }
  }

  drawIronGate(ctx, gate, scene) {
    const t = scene.elapsedTime;
    const gx = gate.x;
    const baseY = GROUND_Y + 6;
    const gateH = 148;
    const open = gate.openProgress || 0;

    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(gx, baseY + 2, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pilar traseiro (lado superior da rua)
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(gx - 18, baseY - gateH - 16, 22, gateH + 16, 4);
    ctx.fill();
    ctx.stroke();

    // Folha principal do Portão de Ferro (desliza/sobe ou abre para o lado conforme openProgress)
    const leafW = Math.max(8, 56 * (1 - open * 0.85));
    const leafX = gx - 6;
    const leafTop = baseY - gateH;

    // Moldura externa de ferro preto
    ctx.fillStyle = '#18181b';
    ctx.fillRect(leafX, leafTop, leafW, 7);
    ctx.fillRect(leafX, baseY - 12, leafW, 8);
    ctx.fillRect(leafX, leafTop + gateH * 0.48, leafW, 6);

    // Barras verticais de ferro + pontas de lança no topo
    const bars = Math.max(2, Math.round(leafW / 9));
    for (let i = 0; i <= bars; i += 1) {
      const bx = leafX + (leafW * i) / bars;
      ctx.fillStyle = '#27272a';
      ctx.fillRect(bx - 2, leafTop, 4, gateH - 4);
      ctx.strokeRect(bx - 2, leafTop, 4, gateH - 4);

      // Ponta de lança decorativa de ferro
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(bx - 4, leafTop);
      ctx.lineTo(bx, leafTop - 11);
      ctx.lineTo(bx + 4, leafTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Pilar frontal com sinaleira (vermelho fechado / verde aberto!)
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.roundRect(gx - 22, baseY - gateH - 22, 20, gateH + 22, 4);
    ctx.fill();
    ctx.stroke();

    // Sinaleira no topo do pilar
    const lampColor = gate.isOpen ? '#22c55e' : '#ef4444';
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    ctx.fillStyle = lampColor;
    ctx.shadowColor = lampColor;
    ctx.shadowBlur = 10 + pulse * 6;
    ctx.beginPath();
    ctx.arc(gx - 12, baseY - gateH - 28, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Cadeado dourado enquanto fechado (chacoalhando/abrindo durante unlockingTimer!) ou placa "ABERTO!"
    if (!gate.isOpen) {
      const isUnlocking = gate.unlockingTimer > 0;
      const shakeX = isUnlocking ? Math.sin(t * 42) * 3 : 0;
      const shackleLift = isUnlocking ? (1 - gate.unlockingTimer / 1.05) * 6 : 0;
      const lockX = leafX + leafW / 2 + shakeX;
      const lockY = leafTop + gateH * 0.44;

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(lockX, lockY - shackleLift, 6, Math.PI, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(lockX - 9, lockY, 18, 16, 3);
      ctx.fill();
      ctx.stroke();

      // Miolo da fechadura
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(lockX, lockY + 6.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(lockX - 1.1, lockY + 7.5, 2.2, 4.5);

      if (isUnlocking) {
        ctx.fillStyle = '#fef08a';
        this.drawSparkle(ctx, lockX - 14, lockY - 4, 5);
        this.drawSparkle(ctx, lockX + 14, lockY + 4, 4.5);
      }

      const hasKey = Boolean(scene.player?.hasGateKey);
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      const label = isUnlocking
        ? '🔓 ABRINDO CADEADO...'
        : hasKey
          ? '🔑 USE A CHAVE AQUI!'
          : '🔒 FECHADO';
      ctx.strokeText(label, gx + 12, leafTop - 22);
      ctx.fillStyle = isUnlocking || hasKey ? '#fde047' : '#fca5a5';
      ctx.fillText(label, gx + 12, leafTop - 22);
    } else {
      const bob = Math.sin(t * 7) * 4;
      ctx.font = 'bold 13.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.strokeText('🚪 ABERTO! PASSE AQUI ➡', gx + 14, leafTop - 24 - bob);
      ctx.fillStyle = '#4ade80';
      ctx.fillText('🚪 ABERTO! PASSE AQUI ➡', gx + 14, leafTop - 24 - bob);
    }

    ctx.restore();
  }

  drawPortariaAndPackage(ctx, goal, scene) {
    const x = goal.x;
    const baseY = 398;
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;

    const portariaSprite = this.assets.get('portaria');
    if (portariaSprite) {
      const targetH = 225;
      const targetW = Math.round((portariaSprite.width / portariaSprite.height) * targetH);
      ctx.drawImage(portariaSprite, x - targetW / 2, baseY - targetH + 14, targetW, targetH);

      // Placa "PORTARIA" bem legível
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(x - 58, baseY - targetH + 18, 116, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PORTARIA', x, baseY - targetH + 30);
    } else {
      // Guarita moderna da Portaria
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 85, baseY - 175, 170, 175);
      ctx.strokeRect(x - 85, baseY - 175, 170, 175);

      // Marquise cinza escura
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 105, baseY - 196, 210, 26);
      ctx.strokeRect(x - 105, baseY - 196, 210, 26);

      // Placa "PORTARIA"
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PORTARIA', x, baseY - 183);

      // Vidro da guarita
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(x - 58, baseY - 138, 116, 62);
      ctx.strokeRect(x - 58, baseY - 138, 116, 62);
    }

    // Pacote AMARELO da encomenda com etiqueta do destinatário
    if (!goal.collected) {
      const px = goal.packageX;
      const py = GROUND_Y - 16;
      const pulse = 0.5 + 0.5 * Math.sin(scene.elapsedTime * 7);

      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12 + pulse * 10;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(px - 24, py - 32, 48, 36, 5);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Fita marrom fechando a caixa
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px - 4, py - 32, 8, 36);

      // Etiqueta branca do destinatário na frente
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 6, py - 24, 15, 14);
      ctx.strokeRect(px + 6, py - 24, 15, 14);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 8, py - 20, 10, 2);
      ctx.fillRect(px + 8, py - 15, 8, 2);

      // Seta indicando "ENCOMENDA!"
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.font = 'bold 13px sans-serif';
      ctx.strokeText('📦 ENCOMENDA!', px, py - 46 - pulse * 5);
      ctx.fillText('📦 ENCOMENDA!', px, py - 46 - pulse * 5);
    }

    ctx.restore();
  }

  drawCapybara(ctx, enemy, season, t) {
    const isAngel = enemy.state === 'angel';
    const isFleeing = enemy.state === 'fleeing';
    const isFainted = enemy.state === 'fainted';
    const facing = enemy.vx >= 0 ? 1 : -1;
    const bob = isAngel
      ? Math.sin(t * 10) * 4
      : isFainted
        ? 0
        : Math.abs(Math.sin(enemy.animPhase * (isFleeing ? 2.2 : 1))) * (isFleeing ? 7 : 3);

    ctx.translate(enemy.x, enemy.y - bob);

    if (!isAngel) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 5 + bob, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (enemy.tapHighlight > 0) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -24, 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Balão de arrepio ou estrelinhas de desmaio
    if (isFleeing) {
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.strokeText('AAAH! 🤢', 0, -56);
      ctx.fillText('AAAH! 🤢', 0, -56);
      ctx.restore();
    } else if (isFainted) {
      ctx.save();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💫', Math.sin(t * 9) * 10, -44);
      ctx.restore();
    }

    if (isFainted) {
      ctx.translate(0, -14);
      ctx.rotate(Math.PI);
      ctx.translate(0, 14);
    }

    ctx.scale(facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Asas e auréola se virou Capivara Anjo
    if (isAngel) {
      const wingFlap = Math.sin(t * 22) * 14;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-18, -34, 18, 9, -0.4 + wingFlap * 0.02, 0, Math.PI * 2);
      ctx.ellipse(10, -34, 18, 9, 0.4 - wingFlap * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(12, -58, 15, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
    }

    // Aura dourada e selo "✨ x10" para a Capivara de Ouro rara!
    if (enemy.isGolden && !isAngel) {
      ctx.save();
      const glow = 0.35 + 0.25 * Math.sin(t * 9);
      ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.beginPath();
      ctx.ellipse(2, -24, 34, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      this.drawSparkle(ctx, -22, -44 + Math.sin(t * 7) * 4, 5.5);
      this.drawSparkle(ctx, 26, -48 + Math.cos(t * 8) * 4, 5);
      this.drawSparkle(ctx, 4, -52 + Math.sin(t * 6 + 1) * 3, 4.2);

      if (!isFleeing && !isFainted) {
        ctx.font = 'bold 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeText('✨ x10', 2, -55);
        ctx.fillStyle = '#fde047';
        ctx.fillText('✨ x10', 2, -55);
      }
      ctx.restore();
    }

    // Patinhas
    ctx.fillStyle = enemy.isGolden ? '#b45309' : '#8b5732';
    ctx.fillRect(-18, -10, 7, 12);
    ctx.strokeRect(-18, -10, 7, 12);
    ctx.fillRect(10, -10, 7, 12);
    ctx.strokeRect(10, -10, 7, 12);

    // Corpo rechonchudo da capivara (ouro metálico reluzente quando isGolden!)
    if (enemy.isGolden) {
      const goldGrad = ctx.createLinearGradient(-26, -42, 28, -4);
      goldGrad.addColorStop(0, '#fef9c3');
      goldGrad.addColorStop(0.42, '#facc15');
      goldGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = goldGrad;
    } else {
      ctx.fillStyle = '#b47443';
    }
    ctx.beginPath();
    ctx.ellipse(-2, -22, 26, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça quadradinha fofa
    ctx.beginPath();
    ctx.roundRect(10, -40, 22, 19, 7);
    ctx.fill();
    ctx.stroke();

    // Orelha
    ctx.beginPath();
    ctx.arc(14, -40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Olho e focinho (arrepio / desmaio / normal)
    ctx.fillStyle = OUTLINE;
    if (isAngel) {
      ctx.beginPath();
      ctx.arc(21, -32, 3, Math.PI, Math.PI * 2);
      ctx.stroke();
    } else if (isFainted) {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, -35);
      ctx.lineTo(24, -30);
      ctx.moveTo(24, -35);
      ctx.lineTo(18, -30);
      ctx.stroke();
    } else if (isFleeing) {
      // Olho arregalado de arrepio + pelos arrepiados
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(21, -33, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(22, -33, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Espinhos de arrepio nas costas
      ctx.beginPath();
      ctx.moveTo(-14, -38);
      ctx.lineTo(-18, -46);
      ctx.moveTo(-4, -39);
      ctx.lineTo(-5, -47);
      ctx.moveTo(6, -38);
      ctx.lineTo(9, -46);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(21, -33, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(29, -30, 2, 0, Math.PI * 2);
    ctx.fill();

    // Climatização na capivara
    if (season === 'natal') {
      this.drawSantaHat(ctx, 18, -42, 0.72);
    } else if (season === 'inverno') {
      ctx.fillStyle = '#e53935';
      ctx.fillRect(6, -28, 12, 6);
      ctx.fillStyle = '#42a5f5';
      ctx.fillRect(8, -28, 4, 6);
    } else if (season === 'halloween') {
      this.drawWitchHat(ctx, 18, -42, 0.7);
    }
  }

  drawThief(ctx, enemy, season, t) {
    const isDevil = enemy.state === 'devil';
    const facing = enemy.vx >= 0 ? 1 : -1;

    if (isDevil) {
      // Buraco no chão por onde o diabinho desce
      ctx.fillStyle = '#1b1420';
      ctx.beginPath();
      ctx.ellipse(enemy.holeX, GROUND_Y + 4, 32, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fumaça roxa/vermelha
      ctx.fillStyle = 'rgba(180, 60, 120, 0.45)';
      ctx.beginPath();
      ctx.arc(enemy.holeX - 18, GROUND_Y - 12, 14, 0, Math.PI * 2);
      ctx.arc(enemy.holeX + 18, GROUND_Y - 16, 12, 0, Math.PI * 2);
      ctx.fill();

      // Clipping para dar o efeito de descer para dentro do buraco
      ctx.beginPath();
      ctx.rect(enemy.holeX - 60, GROUND_Y - 140, 120, 145);
      ctx.clip();

      ctx.translate(enemy.x, enemy.y);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;

      // Diabinho vermelho cômico
      ctx.fillStyle = '#e53935';
      ctx.beginPath();
      ctx.roundRect(-14, -50, 28, 30, 8);
      ctx.fill();
      ctx.stroke();

      // Cabeça do diabinho
      ctx.beginPath();
      ctx.arc(0, -64, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chifrinhos
      ctx.fillStyle = '#ff8a65';
      ctx.beginPath();
      ctx.moveTo(-10, -76);
      ctx.lineTo(-14, -90);
      ctx.lineTo(-3, -79);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(10, -76);
      ctx.lineTo(14, -90);
      ctx.lineTo(3, -79);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Olhos e tridente
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-5, -65, 3, 0, Math.PI * 2);
      ctx.arc(5, -65, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-5, -65, 1.4, 0, Math.PI * 2);
      ctx.arc(5, -65, 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, -25);
      ctx.lineTo(20, -74);
      ctx.moveTo(14, -74);
      ctx.lineTo(26, -74);
      ctx.moveTo(14, -74);
      ctx.lineTo(14, -84);
      ctx.moveTo(20, -74);
      ctx.lineTo(20, -86);
      ctx.moveTo(26, -74);
      ctx.lineTo(26, -84);
      ctx.stroke();
      return;
    }

    // Ladrão de carteira (ativo, fugindo de arrepio ou desmaiado)
    const isFleeing = enemy.state === 'fleeing';
    const isFainted = enemy.state === 'fainted';
    const stride = isFainted ? 0 : Math.sin(enemy.animPhase * (isFleeing ? 2.2 : 1));
    ctx.translate(enemy.x, enemy.y);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (enemy.tapHighlight > 0) {
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -36, 38, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (isFleeing) {
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.strokeText('QUE PODRE!! 🤢', 0, -96);
      ctx.fillText('QUE PODRE!! 🤢', 0, -96);
      ctx.restore();
    } else if (enemy.stealTimer > 0) {
      ctx.save();
      ctx.font = 'bold 12.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#86efac';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.strokeText('HAHA! 💸', 0, -104);
      ctx.fillText('HAHA! 💸', 0, -104);
      ctx.restore();
    } else if (isFainted) {
      ctx.save();
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💫', Math.sin(t * 9) * 12, -38);
      ctx.restore();
      ctx.translate(0, -14);
      ctx.rotate(Math.PI / 2);
      ctx.translate(0, 26);
    }

    ctx.scale(facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    if (enemy.isGangster) {
      // Ladrão Gangster todo de preto (terno preto, fedora, óculos escuros e cigarro fumando com fumaça!)
      this.drawLimb(ctx, -5, -28, -8 - stride * 10, -2, 9, '#09090b');
      this.drawLimb(ctx, 5, -28, 8 + stride * 10, -2, 9, '#09090b');

      // Sobretudo / terno preto
      ctx.fillStyle = '#111318';
      ctx.beginPath();
      ctx.roundRect(-15, -57, 30, 32, 6);
      ctx.fill();
      ctx.stroke();

      // Lapela e gravata escura
      ctx.fillStyle = '#27272a';
      ctx.beginPath();
      ctx.moveTo(-4, -56);
      ctx.lineTo(0, -45);
      ctx.lineTo(4, -56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-1.5, -54, 3, 12);

      // Carteira escura na mão (erguida com notas verdes enquanto segura a carteira roubada!)
      if (enemy.stealTimer > 0 || enemy.hasStolenWallet) {
        this.drawLimb(ctx, 10, -48, 22, -74, 6.5, '#111318');
        ctx.fillStyle = '#7c4a26';
        ctx.fillRect(16, -84, 15, 11);
        ctx.strokeRect(16, -84, 15, 11);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(18, -89, 10, 6);
        ctx.strokeRect(18, -89, 10, 6);
      } else {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(12, -44, 12, 9);
        ctx.strokeRect(12, -44, 12, 9);
      }

      // Cabeça
      ctx.fillStyle = '#ebb898';
      ctx.beginPath();
      ctx.arc(0, -68, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chapéu Fedora preto de gangster com faixa branca
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.ellipse(0, -77, 19, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-11, -90, 22, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(-11, -81, 22, 3);

      // Óculos escuros gangster
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-2, -73, 15, 5.5);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(0, -72, 4, 2);
      ctx.fillRect(8, -72, 4, 2);

      // Cigarro aceso na boca + fumaça animada subindo!
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(9, -63, 11, 3.2, 1);
      ctx.fill();
      ctx.stroke();
      // Brasa acesa na ponta do cigarro
      ctx.fillStyle = '#f97316';
      ctx.fillRect(18.5, -63, 2.5, 3.2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(19.5, -62.5, 1.3, 2);

      // Fumaça animada subindo da ponta do cigarro
      for (let s = 0; s < 3; s += 1) {
        const smokePhase = (t * 1.4 + s * 0.33) % 1;
        const sx = 21 + Math.sin(t * 4 + s * 2) * 3.5 + smokePhase * 6;
        const sy = -65 - smokePhase * 22;
        const sr = 2.4 + smokePhase * 4.5;
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - smokePhase) * 0.65);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    // Pernas escuras
    this.drawLimb(ctx, -5, -28, -8 - stride * 10, -2, 9, '#2b2e36');
    this.drawLimb(ctx, 5, -28, 8 + stride * 10, -2, 9, '#2b2e36');

    // Camisa listrada preto e branco
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-14, -56, 28, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22252c';
    ctx.fillRect(-13, -50, 26, 5);
    ctx.fillRect(-13, -40, 26, 5);

    // Carteira marrom na mão (erguida com notas verdes enquanto segura a carteira roubada!)
    if (enemy.stealTimer > 0 || enemy.hasStolenWallet) {
      this.drawLimb(ctx, 10, -48, 22, -74, 6.5, '#22252c');
      ctx.fillStyle = '#7c4a26';
      ctx.fillRect(16, -84, 15, 11);
      ctx.strokeRect(16, -84, 15, 11);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(18, -89, 10, 6);
      ctx.strokeRect(18, -89, 10, 6);
    } else {
      ctx.fillStyle = '#7c4a26';
      ctx.fillRect(12, -44, 12, 9);
      ctx.strokeRect(12, -44, 12, 9);
    }

    // Cabeça + máscara preta de bandido
    ctx.fillStyle = '#ebb898';
    ctx.beginPath();
    ctx.arc(0, -68, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gorro preto (ou laranja no Halloween)
    ctx.fillStyle = season === 'halloween' ? '#e65100' : '#242730';
    ctx.beginPath();
    ctx.arc(0, -74, 14, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Máscara preta nos olhos
    ctx.fillStyle = '#181a20';
    ctx.fillRect(-10, -72, 22, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -71, 4, 3);
    ctx.fillRect(6, -71, 4, 3);

    if (season === 'inverno') {
      ctx.fillStyle = '#d32f2f';
      ctx.fillRect(-14, -57, 28, 6);
    } else if (season === 'natal') {
      this.drawSantaHat(ctx, 0, -82, 0.85);
    }

    // Efeito sutil de animação
    void t;
  }

  drawFloatingEffects(ctx, effects) {
    for (const fx of effects) {
      const alpha = Math.min(1, fx.timer / Math.max(0.1, fx.maxTimer * 0.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (fx.type === 'walletSteal') {
        const progress = Math.min(1, Math.max(0, 1 - fx.timer / Math.max(0.1, fx.maxTimer)));
        const wx = fx.startX + (fx.targetX - fx.startX) * progress;
        const wy = fx.startY + (fx.targetY - fx.startY) * progress - Math.sin(progress * Math.PI) * 52;

        // Carteira marrom voando do bolso do Pirulito para o ladrão!
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(progress * 5.2);
        ctx.fillStyle = '#7c4a26';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-9, -6, 18, 12, 2.5);
        ctx.fill();
        ctx.stroke();
        // Nota de dinheiro verde saindo da carteira
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-5, -11, 10, 6);
        ctx.strokeRect(-5, -11, 10, 6);
        ctx.restore();

        // Notinhas de dinheiro voando pelo ar
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💵', wx - 16, wy - 10);
        ctx.fillText('💸', wx + 14, wy + 8);
      } else if (fx.type === 'walletReturn') {
        const progress = Math.min(1, Math.max(0, 1 - fx.timer / Math.max(0.1, fx.maxTimer)));
        const wx = fx.startX + (fx.targetX - fx.startX) * progress;
        const wy = fx.startY + (fx.targetY - fx.startY) * progress - Math.sin(progress * Math.PI) * 64;

        // Carteira recuperada voando da mão do ladrão de volta pro Pirulito!
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(-progress * 5.0);
        ctx.fillStyle = '#7c4a26';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-10, -7, 20, 14, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-5, -12, 10, 6);
        ctx.strokeRect(-5, -12, 10, 6);
        ctx.restore();

        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨', wx - 16, wy - 12);
        ctx.fillText('🪙', wx + 16, wy - 8);
      } else if (fx.type === 'explosion') {
        const progress = 1 - fx.timer / Math.max(0.1, fx.maxTimer);
        const r = (fx.radius || 175) * (0.28 + progress * 0.78);
        const cx = fx.x;
        const cy = fx.y;

        // Onda de choque externa
        ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 1 - progress)})`;
        ctx.lineWidth = 6 * (1 - progress * 0.6);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Bola de fogo cartoon laranja/amarela
        const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.72);
        grad.addColorStop(0, 'rgba(255, 255, 220, 0.95)');
        grad.addColorStop(0.45, 'rgba(251, 146, 60, 0.85)');
        grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.strokeText('BOOM! 💥', cx, cy - 22 - progress * 24);
        ctx.fillStyle = '#fef08a';
        ctx.fillText('BOOM! 💥', cx, cy - 22 - progress * 24);
      } else if (fx.type === 'fartCloud') {
        const progress = 1 - fx.timer / Math.max(0.1, fx.maxTimer);
        const cx = fx.x + (fx.dir || -1) * progress * 38;
        const cy = fx.y;
        const scale = 0.75 + progress * 0.9;

        ctx.fillStyle = 'rgba(132, 204, 22, 0.82)';
        ctx.strokeStyle = '#3f6212';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 12 * scale, 0, Math.PI * 2);
        ctx.arc(cx - 10 * scale, cy + 5 * scale, 9 * scale, 0, Math.PI * 2);
        ctx.arc(cx + 10 * scale, cy + 4 * scale, 8 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeText('PUM!', cx, cy - 16 * scale);
        ctx.fillStyle = '#d9f99d';
        ctx.fillText('PUM!', cx, cy - 16 * scale);
      } else if (fx.type === 'coin') {
        // Moeda dourada da Capivara ou do Ladrão Preso
        ctx.fillStyle = '#ffd54f';
        ctx.strokeStyle = '#9c640c';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#7a4b00';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fx.coinType === 'capybara' ? 'CAP' : 'PRESO', fx.x, fx.y);

        ctx.fillStyle = '#fff59d';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.font = 'bold 16px sans-serif';
        ctx.strokeText(fx.text, fx.x, fx.y - 26);
        ctx.fillText(fx.text, fx.x, fx.y - 26);
      } else {
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        ctx.strokeText(fx.text, fx.x, fx.y);
        ctx.fillStyle = fx.color || '#ffffff';
        ctx.fillText(fx.text, fx.x, fx.y);
      }
      ctx.restore();
    }
  }

  drawWeatherParticles(ctx, scene) {
    const season = scene.stageConfig.season;
    if (season === 'normal' || scene.particles.length === 0) return;

    ctx.save();
    for (const p of scene.particles) {
      if (season === 'halloween') {
        // Morceguinhos voando no céu
        const flap = Math.sin(p.phase * 2.5) * 5;
        ctx.strokeStyle = '#1b1026';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(p.x - p.size, p.y - flap);
        ctx.quadraticCurveTo(p.x - p.size * 0.4, p.y - 7, p.x, p.y);
        ctx.quadraticCurveTo(p.x + p.size * 0.4, p.y - 7, p.x + p.size, p.y - flap);
        ctx.stroke();
      } else {
        // Flocos de neve / brilhos de Natal e Inverno
        ctx.fillStyle = season === 'natal' && p.size > 5 ? '#fff3a1' : 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawTouchButtons(ctx, pressed = {}, equippedSlotsSummary = [null, null], joystickState = null) {
    const layout = GameInput.getJoystickLayout(this.width, this.height);
    const slot1 = equippedSlotsSummary?.[0] || null;
    const slot2 = equippedSlotsSummary?.[1] || null;
    const mode = joystickState?.mode || 'digital';

    // Base translúcida do Joystick (lado esquerdo)
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(layout.dpadCenter.x, layout.dpadCenter.y, layout.dpadCenter.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (mode === 'analog') {
      this.drawAnalogStick(ctx, layout.dpadCenter, joystickState?.analog);
    } else {
      // D-Pad: esquerda, direita, cima (pular), baixo (pum) + 4 diagonais (↖, ↗, ↙, ↘)
      this.drawCornerArrow(ctx, layout.left.x, layout.left.y, layout.left.r, 'left', pressed.left);
      this.drawCornerArrow(ctx, layout.right.x, layout.right.y, layout.right.r, 'right', pressed.right);
      this.drawCornerArrow(ctx, layout.up.x, layout.up.y, layout.up.r, 'up', pressed.up);
      this.drawCornerArrow(ctx, layout.down.x, layout.down.y, layout.down.r, 'down', pressed.down);
      this.drawCornerArrow(ctx, layout.upLeft.x, layout.upLeft.y, layout.upLeft.r, 'upLeft', pressed.upLeft);
      this.drawCornerArrow(ctx, layout.upRight.x, layout.upRight.y, layout.upRight.r, 'upRight', pressed.upRight);
      this.drawCornerArrow(ctx, layout.downLeft.x, layout.downLeft.y, layout.downLeft.r, 'downLeft', pressed.downLeft);
      this.drawCornerArrow(ctx, layout.downRight.x, layout.downRight.y, layout.downRight.r, 'downRight', pressed.downRight);
    }

    // Botão pequeno no canto do joystick para alternar Digital <-> Analógico
    this.drawJoystickModeToggle(ctx, layout.joystickModeToggle, mode);

    // 3 Botões de ação (lado direito): Q Mãozinha, W Pé, E Porrete + Botão de Pulo dedicado (Espaço / A)
    this.drawActionButton(ctx, layout.hand.x, layout.hand.y, layout.hand.r, 'hand', '#22c55e', pressed.hand, 'Q');
    this.drawActionButton(ctx, layout.kick.x, layout.kick.y, layout.kick.r, 'kick', '#f59e0b', pressed.kick, 'W');
    this.drawActionButton(ctx, layout.baton.x, layout.baton.y, layout.baton.r, 'baton', '#ef4444', pressed.baton, 'E');
    if (layout.jump) {
      this.drawActionButton(ctx, layout.jump.x, layout.jump.y, layout.jump.r, 'jump', '#38bdf8', pressed.jump, '');
    }
    if (layout.fart) {
      this.drawActionButton(ctx, layout.fart.x, layout.fart.y, layout.fart.r, 'fart', '#84cc16', pressed.fart, 'Z');
    }

    // 2 Botões auxiliares de armas (aparecem somente quando há arma selecionada no respectivo slot!)
    if (slot1) {
      this.drawWeaponButton(ctx, layout.ak47.x, layout.ak47.y, layout.ak47.r, slot1, '#facc15', pressed.ak47, 'R');
    }
    if (slot2) {
      this.drawWeaponButton(ctx, layout.grenade.x, layout.grenade.y, layout.grenade.r, slot2, '#4ade80', pressed.grenade, 'T');
    }
  }

  drawBottomPauseAndBackpackButtons(ctx, arcadeOpen = false) {
    const layout = GameInput.getJoystickLayout(this.width, this.height);

    // Botão PAUSA central-esquerdo
    const p = layout.pause;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 24, 34, 0.78)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏸ PAUSA (A)', p.x, p.y + 0.5);

    // Botão MOCHILA (ou SAIR DO JOGO quando estiver jogando o Fliperama)
    const b = layout.backpack;
    ctx.fillStyle = arcadeOpen ? 'rgba(153, 27, 27, 0.92)' : 'rgba(120, 53, 15, 0.88)';
    ctx.strokeStyle = arcadeOpen ? '#f87171' : '#facc15';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = arcadeOpen ? '#ffffff' : '#fef08a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(arcadeOpen ? '🚪 SAIR (S)' : '🎒 MOCHILA (S)', b.x, b.y + 0.5);
    ctx.restore();
  }

  drawAnalogStick(ctx, center, analog) {
    const dx = analog?.active ? analog.dx : 0;
    const dy = analog?.active ? analog.dy : 0;
    const active = Boolean(analog?.active);
    const knobX = center.x + dx;
    const knobY = center.y + dy;

    ctx.save();
    // Anel guia interno da alavanca
    ctx.strokeStyle = active ? 'rgba(56, 189, 248, 0.72)' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 70, 0, Math.PI * 2);
    ctx.stroke();

    // Marcadores discretos das 4 direções na base
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▲', center.x, center.y - 84);
    ctx.fillText('▼', center.x, center.y + 84);
    ctx.fillText('◀', center.x - 84, center.y);
    ctx.fillText('▶', center.x + 84, center.y);

    // Base metálica central (pivô da alavanca)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Haste metálica conectando o pivô central até a bolinha do manche
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();

    // Bola/manche 3D arcade no topo da alavanca
    const knobGrad = ctx.createRadialGradient(knobX - 10, knobY - 10, 4, knobX, knobY, 34);
    if (active) {
      knobGrad.addColorStop(0, '#7dd3fc');
      knobGrad.addColorStop(0.55, '#0284c7');
      knobGrad.addColorStop(1, '#0c4a6e');
    } else {
      knobGrad.addColorStop(0, '#fca5a5');
      knobGrad.addColorStop(0.55, '#dc2626');
      knobGrad.addColorStop(1, '#7f1d1d');
    }
    ctx.fillStyle = knobGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(knobX, knobY, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brilho especular na bola da alavanca
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.ellipse(knobX - 10, knobY - 11, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawJoystickModeToggle(ctx, btn, mode) {
    ctx.save();
    ctx.fillStyle = mode === 'analog' ? 'rgba(2, 132, 199, 0.88)' : 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(btn.x, btn.y, btn.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = mode === 'analog' ? 'bold 18px sans-serif' : '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Mostra o ícone do outro modo (🕹️ para ir pro analógico, ✚ para voltar pro digital)
    ctx.fillText(mode === 'analog' ? '✚' : '🕹️', btn.x, btn.y + 1);
    ctx.restore();
  }

  drawWeaponButton(ctx, x, y, r, slotWeapon, color, pressed, keyLabel) {
    ctx.save();
    const hasWeapon = Boolean(slotWeapon);
    ctx.fillStyle = !hasWeapon
      ? 'rgba(15, 23, 42, 0.42)'
      : pressed
        ? color
        : 'rgba(15, 23, 42, 0.80)';
    ctx.strokeStyle = !hasWeapon
      ? 'rgba(226, 232, 240, 0.45)'
      : pressed
        ? '#ffffff'
        : color;
    ctx.lineWidth = hasWeapon ? 3.2 : 2.2;
    if (!hasWeapon) {
      ctx.setLineDash([5, 4]);
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (hasWeapon) {
      const spr = slotWeapon.spriteKey ? this.assets.get(slotWeapon.spriteKey) : null;
      if (spr) {
        const maxSide = r * 1.25;
        const scale = Math.min(maxSide / spr.width, maxSide / spr.height);
        const sw = spr.width * scale;
        const sh = spr.height * scale;
        ctx.drawImage(spr, x - sw / 2, y - sh / 2 - 4, sw, sh);
      } else {
        ctx.font = '25px sans-serif';
        ctx.fillText(slotWeapon.icon || '⚔️', x, y - 3);
      }

      // Contador de munição (ou ∞) na parte inferior do botão
      const badgeText = slotWeapon.infinite ? '∞' : `x${slotWeapon.ammo ?? 0}`;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.strokeText(badgeText, x, y + r - 10);
      ctx.fillText(badgeText, x, y + r - 10);
    } else {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.52)';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('+', x, y - 2);
      ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText('ARMA', x, y + 12);
    }

    if (keyLabel) {
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x + r * 0.72, y - r * 0.72, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(keyLabel, x + r * 0.72, y - r * 0.72 + 0.5);
    }
    ctx.restore();
  }

  drawCornerArrow(ctx, x, y, r, direction, pressed) {
    ctx.save();
    ctx.fillStyle = pressed ? 'rgba(61, 169, 252, 0.85)' : 'rgba(20, 24, 34, 0.58)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle =
      direction === 'down' || direction === 'downLeft' || direction === 'downRight'
        ? '#bef264'
        : direction === 'upLeft' || direction === 'upRight'
          ? '#7dd3fc'
          : '#ffffff';
    ctx.beginPath();
    if (
      direction === 'upLeft' ||
      direction === 'upRight' ||
      direction === 'downLeft' ||
      direction === 'downRight'
    ) {
      const angleMap = {
        upLeft: -Math.PI / 4,
        upRight: Math.PI / 4,
        downRight: (3 * Math.PI) / 4,
        downLeft: (-3 * Math.PI) / 4
      };
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angleMap[direction]);
      ctx.moveTo(0, -10);
      ctx.lineTo(-9, 7);
      ctx.lineTo(9, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();
      return;
    } else if (direction === 'up') {
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x - 14, y + 10);
      ctx.lineTo(x + 14, y + 10);
    } else if (direction === 'down') {
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x - 14, y - 10);
      ctx.lineTo(x + 14, y - 10);
    } else {
      const dir = direction === 'right' ? 1 : -1;
      ctx.moveTo(x + dir * 14, y);
      ctx.lineTo(x - dir * 10, y - 14);
      ctx.lineTo(x - dir * 10, y + 14);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawActionButton(ctx, x, y, r, iconType, color, pressed, keyLabel = '') {
    ctx.save();
    ctx.fillStyle = pressed ? color : 'rgba(20, 24, 34, 0.64)';
    ctx.strokeStyle = pressed ? '#ffffff' : color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (iconType === 'jump') {
      // Ícone nítido de homenzinho pulando (sem xnull!)
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Cabeça
      ctx.beginPath();
      ctx.arc(2, -14, 5.2, 0, Math.PI * 2);
      ctx.fill();
      // Tronco inclinado pulando
      ctx.beginPath();
      ctx.moveTo(1, -8);
      ctx.lineTo(-2, 4);
      // Braço esquerdo para trás e direito levantado para cima
      ctx.moveTo(0, -5);
      ctx.lineTo(-11, -11);
      ctx.moveTo(0, -5);
      ctx.lineTo(12, -14);
      // Perna esquerda dobrada para trás e direita esticada para frente
      ctx.moveTo(-2, 4);
      ctx.lineTo(-11, 12);
      ctx.lineTo(-6, 17);
      ctx.moveTo(-2, 4);
      ctx.lineTo(9, 10);
      ctx.lineTo(13, 17);
      ctx.stroke();
      // Tracinhos de impulso embaixo
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-12, 22);
      ctx.lineTo(12, 22);
      ctx.stroke();
      ctx.restore();
    } else if (iconType === 'baton') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.65);
      ctx.fillStyle = '#111318';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-6, -22, 12, 44, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6b7280';
      ctx.fillRect(-5, 11, 10, 8);
      ctx.restore();
    } else {
      ctx.font = iconType === 'fart' ? '26px sans-serif' : '31px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(iconType === 'hand' ? '✋' : iconType === 'fart' ? '💨' : '🦶', x, y + 2);
    }

    if (keyLabel) {
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(keyLabel, x + r * 0.72, y - r * 0.72 + 0.5);
    }
    ctx.restore();
  }

  drawLimb(ctx, x1, y1, x2, y2, thickness, color) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = thickness + 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  drawSantaHat(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#e53935';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(0, -24, 16, -6);
    ctx.lineTo(14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-16, -4, 32, 7, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawWinterGear(ctx, x, hatY, scarfY, scale) {
    ctx.save();
    // Touca de lã
    ctx.translate(x, hatY);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#42a5f5';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffca28';
    ctx.fillRect(-15, -4, 30, 6);
    ctx.strokeRect(-15, -4, 30, 6);
    ctx.fillStyle = '#ef5350';
    ctx.beginPath();
    ctx.arc(0, -16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Cachecol colorido
    ctx.save();
    ctx.fillStyle = '#ef5350';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.fillRect(x - 13, scarfY, 26, 7);
    ctx.strokeRect(x - 13, scarfY, 26, 7);
    ctx.fillStyle = '#ffca28';
    ctx.fillRect(x + 4, scarfY + 6, 7, 13);
    ctx.strokeRect(x + 4, scarfY + 6, 7, 13);
    ctx.restore();
  }

  drawWitchHat(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#6a1b9a';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-12, -1);
    ctx.lineTo(-2, -26);
    ctx.lineTo(12, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff9800';
    ctx.fillRect(-10, -6, 20, 4);
    ctx.restore();
  }

  drawNightUfo(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Feixe de luz verde suave descendo da nave
    const beamGrad = ctx.createLinearGradient(0, 10, 0, 95);
    beamGrad.addColorStop(0, 'rgba(74, 222, 128, 0.34)');
    beamGrad.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(14, 12);
    ctx.lineTo(38, 95);
    ctx.lineTo(-38, 95);
    ctx.closePath();
    ctx.fill();

    // Cúpula transparente de vidro da cabine
    ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.beginPath();
    ctx.arc(0, -4, 18, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // ET verdinho olhando pela janela da cúpula!
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(0, -10, 8.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Anteninhas do ET
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.lineTo(-7, -23);
    ctx.moveTo(4, -18);
    ctx.lineTo(7, -23);
    ctx.stroke();
    // Olhos grandes pretos do ET
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(-3.3, -11, 2.3, 3.3, -0.25, 0, Math.PI * 2);
    ctx.ellipse(3.3, -11, 2.3, 3.3, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Brilhinho nos olhos do ET
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -12, 0.9, 0, Math.PI * 2);
    ctx.arc(2.6, -12, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Reflexo do vidro da janela
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 14, Math.PI * 1.15, Math.PI * 1.48);
    ctx.stroke();

    // Disco metálico principal do OVNI
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Faixa superior do disco
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(0, 1, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Luzinhas coloridas piscando em volta da nave
    const lightColors = ['#facc15', '#38bdf8', '#f43f5e', '#4ade80', '#facc15'];
    for (let i = 0; i < 5; i += 1) {
      const lx = -22 + i * 11;
      const blink = Math.sin(t * 10 + i * 1.3) > 0;
      ctx.fillStyle = blink ? lightColors[i] : '#334155';
      ctx.beginPath();
      ctx.arc(lx, 5.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawSparkle(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size * 0.3, y - size * 0.3);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size * 0.3, y + size * 0.3);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size * 0.3, y + size * 0.3);
    ctx.lineTo(x - size, y);
    ctx.lineTo(x - size * 0.3, y - size * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  drawPartyHallBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    ctx.save();

    const hallBg = this.assets.get('bossPartyHall');
    if (hallBg) {
      ctx.drawImage(hallBg, 0, 0, w, h);
      ctx.restore();
      return;
    }

    // Parede interna do Salão de Festas
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 390);
    wallGrad.addColorStop(0, '#fff7ed');
    wallGrad.addColorStop(1, '#fed7aa');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, 392);

    // Rodapé / faixa decorativa
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(0, 384, w, 10);

    // Piso de porcelanato claro do salão
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 394, w, h - 394);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < w; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, 394);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 426; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Bandeirinhas de festa no teto
    const flagColors = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899'];
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    for (let i = 0; i < Math.ceil(w / 44); i += 1) {
      const fx = i * 44;
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(fx, 86);
      ctx.lineTo(fx + 38, 86);
      ctx.lineTo(fx + 19, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cozinha gourmet à direita do fundo
    const kx = Math.max(w - 310, w * 0.62);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Geladeira inox
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(kx + 185, 224, 62, 160);
    ctx.strokeRect(kx + 185, 224, 62, 160);
    ctx.beginPath();
    ctx.moveTo(kx + 185, 286);
    ctx.lineTo(kx + 247, 286);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(kx + 193, 250, 5, 24);
    ctx.fillRect(kx + 193, 298, 5, 32);

    // Armários superiores da cozinha
    ctx.fillStyle = '#92400e';
    ctx.fillRect(kx, 214, 174, 48);
    ctx.strokeRect(kx, 214, 174, 48);
    ctx.beginPath();
    ctx.moveTo(kx + 58, 214);
    ctx.lineTo(kx + 58, 262);
    ctx.moveTo(kx + 116, 214);
    ctx.lineTo(kx + 116, 262);
    ctx.stroke();

    // Bancada / balcão com pia e fogão
    ctx.fillStyle = '#334155';
    ctx.fillRect(kx - 8, 304, 188, 12);
    ctx.strokeRect(kx - 8, 304, 188, 12);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(kx, 316, 174, 68);
    ctx.strokeRect(kx, 316, 174, 68);
    // Forno embutido
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(kx + 98, 326, 62, 46);
    ctx.strokeRect(kx + 98, 326, 62, 46);

    // Placa "SALÃO DE FESTAS"
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(w * 0.28, 134, 210, 36, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SALÃO DE FESTAS', w * 0.28 + 105, 152);

    // Mesas de festa com toalha e cadeiras ao fundo
    const tablePositions = [110, 295, Math.min(470, kx - 95)];
    for (const tx of tablePositions) {
      if (tx + 65 > kx - 15) continue;
      // Cadeiras laterais
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tx - 58, 330, 18, 54);
      ctx.strokeRect(tx - 58, 330, 18, 54);
      ctx.fillRect(tx + 40, 330, 18, 54);
      ctx.strokeRect(tx + 40, 330, 18, 54);

      // Mesa com toalha branca/vermelha
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(tx - 44, 326, 88, 42, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(tx - 44, 326, 88, 10);
      ctx.strokeRect(tx - 44, 326, 88, 10);

      // Pernas da mesa
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx - 34, 368, 7, 16);
      ctx.fillRect(tx + 27, 368, 7, 16);
    }

    void scene;
    ctx.restore();
  }

  drawBossFabio(ctx, boss, scene) {
    const stride = boss.defeated ? 0 : Math.sin(boss.animPhase);
    ctx.save();
    ctx.translate(boss.x, boss.y);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.hurtTimer > 0 && Math.floor(scene.elapsedTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.scale(boss.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;

    // Pernas (calça jeans azul + sapatos pretos)
    this.drawLimb(ctx, -9, -36, -11 - stride * 12, -5, 13, '#2b5b8c');
    this.drawLimb(ctx, 9, -36, 11 + stride * 12, -5, 13, '#2b5b8c');

    // Sapatos pretos
    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.ellipse(-9 - stride * 12, -1, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(13 + stride * 12, -1, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Braço traseiro fortinho (moreno)
    this.drawLimb(ctx, -20, -64, -26 + stride * 8, -42, 11, '#b8764b');

    // Tronco fortinho com camisa branca apertada
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, -54, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mangas curtas brancas apertadas + linhas de tensão nos botões
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-20, -64, 9, 7, -0.3, 0, Math.PI * 2);
    ctx.ellipse(20, -64, 9, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Botões esticados da camisa apertada
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 1.6;
    for (const by of [-62, -53, -44]) {
      ctx.beginPath();
      ctx.moveTo(-10, by - 2);
      ctx.lineTo(10, by);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(0, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;

    // Cinto escuro da calça jeans
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-19, -37, 38, 6);
    ctx.strokeRect(-19, -37, 38, 6);

    // Braço frontal fortinho segurando a CHAVE DOURADA do Salão de Festas
    this.drawLimb(ctx, 18, -62, 32, -48, 11, '#b8764b');
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(38, -48, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(43, -50, 12, 4);
    ctx.strokeRect(43, -50, 12, 4);

    // Cabeça do Chefão Fábio (moreno e CARECA com brilhinho)
    ctx.fillStyle = '#b8764b';
    ctx.beginPath();
    ctx.arc(0, -90, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brilho cartoon na careca
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-6, -102, 7, 3.5, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Sobrancelhas malandras
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, -98);
    ctx.lineTo(-1, -95);
    ctx.moveTo(12, -98);
    ctx.lineTo(3, -95);
    ctx.stroke();

    // Olhos VESGO (escleras grandes com pupilas cruzadas pro meio!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -90, 5.2, 0, Math.PI * 2);
    ctx.arc(8, -90, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-1.2, -90, 2.2, 0, Math.PI * 2);
    ctx.arc(5.2, -89.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Boca do Chefão Fábio com Lip-Sync ao falar (ou sorriso debochado)
    const fabioTalking = boss.speechTimer > 0 || (boss.introTimer > 0 && scene.isVoicePlaying) || (boss.defeated && scene.isVoicePlaying);
    if (fabioTalking) {
      const open = scene.isVoicePlaying
        ? 1.2 + (scene.voiceMouthLevel || 0) * 5.6
        : 1.8 + Math.abs(Math.sin((scene.elapsedTime || 0) * 18)) * 4.4;
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.ellipse(3, -79, 6.2, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (open > 3.2) {
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(3, -79 + open * 0.45, 3.2, open * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, -80, 7, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Balão de fala do Chefão Fábio (sempre legível dentro da tela)
    if (boss.speechText && (boss.introTimer > 0 || boss.hurtTimer > 0 || boss.defeated)) {
      ctx.save();
      ctx.font = 'bold 13px sans-serif';
      const textWidth = ctx.measureText(boss.speechText).width;
      const boxW = Math.min(this.width - 36, Math.max(180, textWidth + 28));
      const boxH = 34;
      const clampedX = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, boss.x));
      const boxY = boss.y - 152;

      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(clampedX - boxW / 2, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(boss.speechText, clampedX, boxY + boxH / 2, boxW - 18);
      ctx.restore();
    }
  }

  drawPedroJanitor(ctx, pedro, scene) {
    const isWalking = pedro.phase === 'walking';
    const stride = isWalking ? Math.sin(pedro.walkCycle) : 0;

    ctx.save();
    ctx.translate(pedro.x, pedro.y);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(pedro.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Pernas do macacão azul andando
    this.drawLimb(ctx, -6, -34, -6 - stride * 12, -2, 11, '#1d4ed8');
    this.drawLimb(ctx, 6, -34, 6 + stride * 12, -2, 11, '#1d4ed8');

    const isShoutingToSky = !isWalking && pedro.mode !== 'beforeBoss';

    // Braço traseiro (sobe em concha até a boca quando grita para o céu!)
    if (isShoutingToSky) {
      this.drawLimb(ctx, -10, -56, 6, -73, 8, '#e5b08e');
    } else {
      this.drawLimb(ctx, -10, -56, -15 + stride * 10, -34, 8, '#e5b08e');
    }

    // Camiseta clara por baixo + macacão azul com alças e bolso
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-15, -62, 30, 30, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(-15, -52, 30, 22, 5);
    ctx.fill();
    ctx.stroke();

    // Alças do macacão + botões amarelos
    ctx.fillRect(-12, -62, 6, 13);
    ctx.strokeRect(-12, -62, 6, 13);
    ctx.fillRect(6, -62, 6, 13);
    ctx.strokeRect(6, -62, 6, 13);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-9, -51, 2, 0, Math.PI * 2);
    ctx.arc(9, -51, 2, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça (inclina olhando para o céu quando está gritando para o Pirulito lá em cima!)
    ctx.save();
    ctx.translate(0, -76);
    if (isShoutingToSky) {
      ctx.rotate(-0.42);
    }

    ctx.fillStyle = '#e5b08e';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boné azul de zelador
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(0, -6, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(-14, -8, 34, 5);
    ctx.strokeRect(-14, -8, 34, 5);

    // Olhos, bigode e boca (aberta gritando quando fala para o céu!)
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(2, 0, 2, 0, Math.PI * 2);
    ctx.arc(10, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4b3621';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(6, 3, 12, 6);
    ctx.stroke();

    if (isShoutingToSky || pedro.phase === 'talking') {
      const mouthOpen = scene.isVoicePlaying
        ? 1.1 + (scene.voiceMouthLevel || 0) * 5.2
        : 2.2 + Math.abs(Math.sin(scene.elapsedTime * 18)) * 3.4;
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(8, 10, 4.4, mouthOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(6, 8, 4.5, 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
    ctx.restore();

    // Braço frontal (mão em concha na boca gritando para o céu, ou acenando antes de chefão!)
    if (isShoutingToSky) {
      const pulse = Math.sin(scene.elapsedTime * 16) * 1.4;
      this.drawLimb(ctx, 11, -55, 16, -71 + pulse, 8, '#e5b08e');
      // Mãozinha em concha ao lado da boca gritando para cima
      ctx.fillStyle = '#e5b08e';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(17, -73 + pulse, 5.5, 7.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ondas sonoras saindo da boca subindo em direção ao céu!
      ctx.save();
      ctx.translate(22, -82);
      ctx.rotate(-0.62);
      for (let w = 0; w < 3; w += 1) {
        const waveProg = ((scene.elapsedTime * 2.4 + w * 0.33) % 1);
        const rad = 10 + waveProg * 28;
        ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - waveProg).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, rad, -0.6, 0.6);
        ctx.stroke();
      }
      ctx.restore();
    } else if (!isWalking) {
      const wave = Math.sin(scene.elapsedTime * 14) * 7;
      this.drawLimb(ctx, 11, -55, 24, -72 + wave, 8, '#e5b08e');
    } else {
      this.drawLimb(ctx, 10, -56, 14 - stride * 10, -36, 8, '#e5b08e');
    }
    ctx.restore();

    // Etiqueta "Pedro • Zelador"
    ctx.fillStyle = '#1d4ed8';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-44, 10, 88, 19, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Pedro • Zelador', 0, 19.5);

    // Balão de fala no cenário quando Pedro para e fala
    if (!isWalking && pedro.speechLines) {
      ctx.font = 'bold 13px sans-serif';
      let maxLineW = 160;
      for (const line of pedro.speechLines) {
        maxLineW = Math.max(maxLineW, ctx.measureText(line).width);
      }
      const boxW = Math.min(this.width - 30, maxLineW + 28);
      const lineH = 19;
      const boxH = pedro.speechLines.length * lineH + 18;

      // Mantém o balão sempre dentro da tela visível
      const screenX = pedro.x - scene.cameraX;
      const clampedScreenX = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, screenX));
      const offsetX = clampedScreenX - screenX;
      const boxY = -114 - boxH;

      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(offsetX - boxW / 2, boxY, boxW, boxH, 13);
      ctx.fill();
      ctx.stroke();

      // Pontinha apontando para o Pedro
      ctx.beginPath();
      ctx.moveTo(-7, boxY + boxH);
      ctx.lineTo(0, boxY + boxH + 10);
      ctx.lineTo(7, boxY + boxH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      pedro.speechLines.forEach((line, idx) => {
        ctx.fillText(line, offsetX, boxY + 18 + idx * lineH, boxW - 18);
      });
    }

    ctx.restore();
  }

  drawBossHudBar(ctx, boss) {
    const barW = Math.min(340, this.width - 40);
    const barH = 22;
    const x = (this.width - barW) / 2;
    const y = 78;

    ctx.save();
    ctx.fillStyle = 'rgba(20, 22, 34, 0.85)';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 24, barW + 20, barH + 34, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `CHEFÃO ${boss.name.toUpperCase()} — ${boss.hp}/${boss.maxHp} GOLPES RESTANTES`,
      this.width / 2,
      y - 8
    );

    ctx.fillStyle = '#374151';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 8);
    ctx.fill();

    const pct = Math.max(0, boss.hp / boss.maxHp);
    if (pct > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(x, y, barW * pct, barH, 8);
      ctx.fill();
    }

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 8);
    ctx.stroke();
    ctx.restore();
  }

  drawPoolBackyardBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    ctx.save();

    const poolBg = this.assets.get('bossPool');
    if (poolBg) {
      ctx.drawImage(poolBg, 0, 0, w, h);
      ctx.restore();
      return;
    }

    // Céu azul ensolarado de fundo de quintal
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 280);

    // Árvores verdes atrás do muro
    ctx.fillStyle = '#49a845';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    for (let x = 20; x < w + 60; x += 110) {
      ctx.beginPath();
      ctx.arc(x, 196, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Muro branco do quintal
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 210, w, 120);
    ctx.strokeRect(0, 210, w, 120);

    // Fundo de uma das casas modernas do condomínio (à esquerda/centro)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w * 0.16, 126, 260, 190);
    ctx.strokeRect(w * 0.16, 126, 260, 190);
    ctx.fillStyle = '#ba7444';
    ctx.fillRect(w * 0.16 + 14, 146, 84, 170);
    ctx.strokeRect(w * 0.16 + 14, 146, 84, 170);
    // Porta balcão de vidro para a piscina
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(w * 0.16 + 114, 166, 124, 150);
    ctx.strokeRect(w * 0.16 + 114, 166, 124, 150);

    // Gramado verde ao redor da piscina
    ctx.fillStyle = '#5bb848';
    ctx.fillRect(0, 314, w, 98);
    ctx.strokeRect(0, 314, w, 98);

    // Piscina azul brilhante no gramado
    const poolX = w * 0.44;
    const poolW = Math.min(360, w * 0.48);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(poolX - 10, 324, poolW + 20, 74, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(poolX, 332, poolW, 58, 8);
    ctx.fill();
    ctx.stroke();

    // Ondinhas brilhantes na água
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 2; row += 1) {
      const wy = 348 + row * 22;
      const shift = Math.sin(t * 3 + row) * 12;
      ctx.beginPath();
      ctx.moveTo(poolX + 20 + shift, wy);
      ctx.quadraticCurveTo(poolX + 55 + shift, wy - 5, poolX + 90 + shift, wy);
      ctx.moveTo(poolX + 150 - shift, wy);
      ctx.quadraticCurveTo(poolX + 190 - shift, wy + 5, poolX + 230 - shift, wy);
      ctx.stroke();
    }

    // Escadinha metálica da piscina
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(poolX + 18, 344);
    ctx.lineTo(poolX + 18, 316);
    ctx.moveTo(poolX + 34, 344);
    ctx.lineTo(poolX + 34, 316);
    ctx.stroke();

    // Deck / calçadão claro em primeiro plano (área de combate)
    ctx.fillStyle = '#e7dcc8';
    ctx.fillRect(0, 408, w, h - 408);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 408);
    ctx.lineTo(w, 408);
    ctx.stroke();

    ctx.restore();
  }

  drawBossTomTom(ctx, boss, scene) {
    const stride = boss.defeated ? 0 : Math.sin(boss.animPhase);
    ctx.save();
    ctx.translate(boss.x, boss.y);

    // Sombra larga (TomTom gordinho)
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 38, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.hurtTimer > 0 && Math.floor(scene.elapsedTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.scale(boss.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;

    // Pernas cheinhas (bermuda azul larga de piscina)
    this.drawLimb(ctx, -11, -34, -13 - stride * 10, -2, 13, '#eab696');
    this.drawLimb(ctx, 11, -34, 13 + stride * 10, -2, 13, '#eab696');
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.roundRect(-25, -42, 50, 17, 5);
    ctx.fill();
    ctx.stroke();

    // Braço traseiro gordinho
    this.drawLimb(ctx, -26, -64, -34 + stride * 6, -42, 12, '#eab696');

    // Tronco gordinho / barrigudo com camiseta azul de piscina
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.ellipse(2, -56, 34, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Listras claras na barriga da camiseta + texto "TomTom" bem visível no peito
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-26, -62, 56, 5);
    ctx.fillRect(-28, -51, 60, 5);
    ctx.save();
    ctx.translate(2, -55);
    ctx.scale(boss.facing, 1);
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.strokeText('TomTom', 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TomTom', 0, 0);
    ctx.restore();

    // Braço frontal segurando o balde grande de CLORO DE PISCINA
    this.drawLimb(ctx, 22, -62, 32, -52, 12, '#eab696');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(24, -64, 26, 30, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(22, -68, 30, 7);
    ctx.strokeRect(22, -68, 30, 7);
    ctx.save();
    ctx.translate(37, -46);
    ctx.scale(boss.facing, 1);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLORO', 0, 0);
    ctx.restore();

    // Cabeça cheinha do TomTom com sombreamento cel-shading
    const tomFaceGrad = ctx.createRadialGradient(4, -94, 4, 0, -90, 22);
    tomFaceGrad.addColorStop(0, '#f7ccb0');
    tomFaceGrad.addColorStop(0.75, '#eab696');
    tomFaceGrad.addColorStop(1, '#d39570');
    ctx.fillStyle = tomFaceGrad;
    ctx.beginPath();
    ctx.ellipse(0, -90, 21, 19.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orelha lateral
    ctx.fillStyle = '#dfa37f';
    ctx.beginPath();
    ctx.arc(-19, -89, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo castanho-escuro cheio com topete e mechas
    ctx.fillStyle = '#3b2416';
    ctx.beginPath();
    ctx.arc(0, -96, 21, Math.PI * 0.96, Math.PI * 2.04);
    ctx.quadraticCurveTo(16, -116, 22, -101);
    ctx.lineTo(18, -94);
    ctx.quadraticCurveTo(0, -104, -18, -94);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sobrancelhas expressivas travessas
    ctx.strokeStyle = '#29170d';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, -97);
    ctx.lineTo(0, -95);
    ctx.moveTo(15, -97);
    ctx.lineTo(7, -95);
    ctx.stroke();

    // Olhos expressivos (branco + pupila + brilho)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-2, -91, 4.2, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -91, 4.2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-1, -90.5, 2.1, 0, Math.PI * 2);
    ctx.arc(11, -90.5, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1.8, -91.8, 0.9, 0, Math.PI * 2);
    ctx.arc(10.2, -91.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Nariz cartoon bem visível
    ctx.fillStyle = '#d99873';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(5, -85, 3.6, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bochechinhas rosadas
    ctx.fillStyle = 'rgba(244, 114, 182, 0.32)';
    ctx.beginPath();
    ctx.arc(-8, -83, 3.5, 0, Math.PI * 2);
    ctx.arc(15, -83, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Boca do Chefão TomTom com Lip-Sync ao falar (ou sorriso travesso)
    const tomTalking = boss.speechTimer > 0 || (boss.introTimer > 0 && scene.isVoicePlaying) || (boss.defeated && scene.isVoicePlaying);
    if (tomTalking) {
      const open = scene.isVoicePlaying
        ? 1.2 + (scene.voiceMouthLevel || 0) * 5.6
        : 1.8 + Math.abs(Math.sin((scene.elapsedTime || 0) * 18)) * 4.4;
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(4, -77, 6.2, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (open > 3.2) {
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(4, -77 + open * 0.42, 3.2, open * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(4, -79, 7.2, 0.08, Math.PI - 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1.5, -79, 11, 3.2);
    }

    ctx.restore();

    // Balão de fala do TomTom
    if (boss.speechText && (boss.introTimer > 0 || boss.hurtTimer > 0 || boss.defeated)) {
      ctx.save();
      ctx.font = 'bold 13px sans-serif';
      const textWidth = ctx.measureText(boss.speechText).width;
      const boxW = Math.min(this.width - 36, Math.max(180, textWidth + 28));
      const boxH = 34;
      const clampedX = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, boss.x));
      const boxY = boss.y - 152;

      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(clampedX - boxW / 2, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(boss.speechText, clampedX, boxY + boxH / 2, boxW - 18);
      ctx.restore();
    }
  }

  drawBossProjectiles(ctx, projectiles) {
    for (const p of projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;

      if (p.kind === 'webBall') {
        // Bolinha de teia de aranha girando (Chefão Rato-Aranha!)
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Fios de teia em espiral
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        for (let a = 0; a < 6; a += 1) {
          const ang = (a * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * 13, Math.sin(ang) * 13);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'wrench') {
        // Chave inglesa metálica girando (Chefão Barba!)
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.roundRect(-16, -4, 30, 8, 3);
        ctx.fill();
        ctx.stroke();

        // Boca da chave inglesa nas duas pontas
        ctx.beginPath();
        ctx.arc(14, 0, 8.5, 0.55, Math.PI * 2 - 0.55);
        ctx.lineTo(14, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(-16, 0, 7, Math.PI + 0.6, Math.PI * 3 - 0.6);
        ctx.lineTo(-16, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'hammer') {
        // Martelo girando (Chefão Barba!)
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.roundRect(-3.5, -14, 7, 28, 3);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.roundRect(-13, -17, 24, 9, 2.5);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'honeyPot') {
        // Pote de mel dourado rodando (Chefão Urso de Cachecol Rosa!)
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.ellipse(0, 3, 13, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Faixa/rótulo amarelo escrito "MEL"
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-10, -1, 20, 8);
        ctx.strokeRect(-10, -1, 20, 8);
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('MEL', 0, 3);

        // Tampa e mel dourado escorrendo pela borda!
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.roundRect(-9, -12, 18, 5, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-5, -6, 2.6, 0, Math.PI * 2);
        ctx.arc(4, -5, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'capoeiraWave') {
        // Onda dourada giratória do golpe de capoeira do Chefão Mingal!
        ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 14, -Math.PI * 0.75, Math.PI * 0.55);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 1.35);
        ctx.stroke();
      } else {
        // Caneca branca/azul cheia de cloro girando (Chefão TomTom)
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-11, -12, 20, 22, 4);
        ctx.fill();
        ctx.stroke();

        // Alça da caneca
        ctx.beginPath();
        ctx.arc(10, -1, 6, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();

        // Cloro azul/espumante saindo da caneca
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-9, -11, 16, 7);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-5, -13, 3.5, 0, Math.PI * 2);
        ctx.arc(2, -14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawRodolfo(ctx, rodolfo, scene) {
    const isCheering = rodolfo.state === 'cheering';
    const isHugging = rodolfo.state === 'hugging';
    const bounce = isCheering ? Math.abs(Math.sin(scene.elapsedTime * 10)) * 6 : 0;
    const stride = rodolfo.state === 'runningToHug' ? Math.sin(rodolfo.walkCycle) : 0;

    ctx.save();
    ctx.translate(rodolfo.x, rodolfo.y - bounce);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 6 + bounce, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas
    this.drawLimb(ctx, -5, -28, -5 - stride * 9, -2, 8, '#334155');
    this.drawLimb(ctx, 5, -28, 5 + stride * 9, -2, 8, '#334155');

    // Camiseta polo casual verde-água
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.roundRect(-14, -56, 28, 30, 8);
    ctx.fill();
    ctx.stroke();

    // Braços (torcendo para cima ou abraçando o Pirulito!)
    if (isHugging) {
      this.drawLimb(ctx, -10, -48, -26, -46, 7, '#d89f7c');
      this.drawLimb(ctx, 10, -48, 26, -46, 7, '#d89f7c');
    } else if (isCheering) {
      const wave = Math.sin(scene.elapsedTime * 15) * 6;
      this.drawLimb(ctx, -12, -50, -22, -70 + wave, 6.5, '#d89f7c');
      this.drawLimb(ctx, 12, -50, 22, -70 - wave, 6.5, '#d89f7c');
    }

    // Cabeça oficial do Rodolfo (idêntica na Piscina e no Caiaque)
    this.drawRodolfoHead(ctx, 0, -70, 1);

    // Coraçõezinhos no abraço
    if (isHugging) {
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❤️', -14, -95 - Math.abs(Math.sin(scene.elapsedTime * 6)) * 10);
      ctx.fillText('❤️', 16, -100 - Math.abs(Math.cos(scene.elapsedTime * 6)) * 10);
    }

    // Etiqueta "Rodolfilho"
    ctx.fillStyle = 'rgba(20, 22, 30, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-36, 10 + bounce, 72, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Rodolfilho', 0, 18.5 + bounce);

    // Balão de fala do Rodolfo
    if (rodolfo.speechText) {
      ctx.font = 'bold 13px sans-serif';
      const tw = ctx.measureText(rodolfo.speechText).width;
      const boxW = Math.max(120, tw + 24);
      const boxH = 30;
      const boxY = -126;

      ctx.fillStyle = isHugging ? '#fce7f3' : '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-boxW / 2, boxY, boxW, boxH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rodolfo.speechText, 0, boxY + boxH / 2);
    }

    ctx.restore();
  }

  drawRiverBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    const cam = scene.cameraX;
    ctx.save();

    const riverBg = this.assets.get('riverBackdrop');
    if (riverBg) {
      const bgH = 254;
      const tileW = Math.max(460, Math.round((riverBg.naturalWidth / riverBg.naturalHeight) * bgH));
      const scroll = (cam * 0.28) % (tileW * 2);
      const startIdx = Math.floor(scroll / tileW) - 1;
      for (let i = startIdx; i <= startIdx + Math.ceil(w / tileW) + 2; i += 1) {
        const drawX = i * tileW - scroll;
        const mirrored = Math.abs(i) % 2 === 1;
        ctx.save();
        if (mirrored) {
          ctx.translate(drawX + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(riverBg, 0, 0, tileW + 1, bgH);
        } else {
          ctx.drawImage(riverBg, drawX, 0, tileW + 1, bgH);
        }
        ctx.restore();
      }
    } else {
      // Céu azul de manhã sobre os morros atrás do condomínio
      const sky = ctx.createLinearGradient(0, 0, 0, 170);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, 170);

      // Morros verdes ao fundo (inspirado em material/rio-ref.jpg)
      ctx.fillStyle = '#4d7c3f';
      ctx.beginPath();
      ctx.moveTo(0, 165);
      for (let x = 0; x <= w + 120; x += 120) {
        const hillY = 108 + Math.sin((x + cam * 0.1) * 0.006) * 24;
        ctx.lineTo(x, hillY);
      }
      ctx.lineTo(w, 180);
      ctx.lineTo(0, 180);
      ctx.closePath();
      ctx.fill();

      // Silhueta distante das casas brancas do Condomínio Carpe Diem Village na margem alta
      const condoOffset = -(cam * 0.18) % 160;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      for (let x = condoOffset - 80; x < w + 120; x += 160) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, 128, 54, 24);
        ctx.strokeRect(x, 128, 54, 24);
        ctx.fillStyle = '#ba7444';
        ctx.fillRect(x + 6, 134, 16, 18);
      }

      // Mata fechada densa na margem superior do rio
      const treeStep = 86;
      const treeOff = -(cam * 0.42) % treeStep;
      for (let x = treeOff - treeStep; x < w + treeStep; x += treeStep) {
        ctx.fillStyle = '#2d6a32';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x + 22, 198, 42, 0, Math.PI * 2);
        ctx.arc(x + 60, 192, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Margem de terra/pedras
      ctx.fillStyle = '#8b6f47';
      ctx.fillRect(0, 224, w, 28);
    }

    // Águas do rio (tom natural esverdeado/amarronzado como na foto rio-ref.jpg)
    const waterGrad = ctx.createLinearGradient(0, 250, 0, h);
    waterGrad.addColorStop(0, '#5f7d5e');
    waterGrad.addColorStop(0.5, '#6b7e62');
    waterGrad.addColorStop(1, '#4b5f49');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 250, w, h - 250);

    // Pedras aflorando no meio do rio (parallax)
    const rockStep = 260;
    const rockOff = -(cam * 0.85) % rockStep;
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    for (let x = rockOff - 80; x < w + 120; x += rockStep) {
      ctx.beginPath();
      ctx.ellipse(x + 40, 260, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Linhas de correnteza animadas
    ctx.strokeStyle = 'rgba(226, 245, 220, 0.35)';
    ctx.lineWidth = 2;
    const waveStep = 140;
    const waveOff = -((cam + t * 55) % waveStep);
    for (let row = 0; row < 5; row += 1) {
      const wy = 286 + row * 44;
      for (let x = waveOff - waveStep; x < w + waveStep; x += waveStep) {
        ctx.beginPath();
        ctx.moveTo(x, wy);
        ctx.quadraticCurveTo(x + 28, wy - 5, x + 56, wy);
        ctx.stroke();
      }
    }

    // Mata na margem inferior
    ctx.fillStyle = '#255c2b';
    ctx.fillRect(0, h - 42, w, 42);
    ctx.restore();
  }

  drawRiverRocks(ctx, rocks, t) {
    const rockSprite = this.assets.get('riverRock');
    for (const rock of rocks) {
      ctx.save();
      ctx.translate(rock.x, rock.y);

      // Espuma branca dupla da correnteza batendo na pedra
      const foam = 2 + Math.sin(t * 5 + rock.x) * 1.8;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 6, rock.rx + foam + 5, rock.ry + 3, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 8, rock.rx + foam + 11, rock.ry + 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (rockSprite) {
        const targetW = rock.rx * 2.35;
        const targetH = Math.max(rock.ry * 2.2, Math.round((rockSprite.height / rockSprite.width) * targetW));
        const flip = Math.round(rock.x) % 2 === 0 ? 1 : -1;
        ctx.save();
        ctx.scale(flip, 1);
        ctx.drawImage(rockSprite, -targetW / 2, -targetH + 13, targetW, targetH);
        ctx.restore();
        ctx.restore();
        continue;
      }

      // Fallback vetorial: pedra grande de obstáculo
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-rock.rx, 4);
      ctx.quadraticCurveTo(-rock.rx * 0.7, -rock.ry * 1.5, 0, -rock.ry * 1.3);
      ctx.quadraticCurveTo(rock.rx * 0.8, -rock.ry * 1.2, rock.rx, 4);
      ctx.quadraticCurveTo(0, rock.ry * 0.7, -rock.rx, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Reflexo claro no topo da pedra
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(-rock.rx * 0.2, -rock.ry * 0.5, rock.rx * 0.35, rock.ry * 0.3, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawRiverDucks(ctx, ducks, t) {
    const duckSprite = this.assets.get('riverDuck');
    for (const duck of ducks) {
      const facing = duck.vx >= 0 ? 1 : -1;
      const bob = Math.sin(t * 4.5 + duck.phase) * 2;
      ctx.save();
      ctx.translate(duck.x, duck.y + bob);

      // Ondinha na água
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 6, 19, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.scale(facing, 1);

      if (duckSprite) {
        const targetW = 48;
        const targetH = Math.max(30, Math.min(46, Math.round((duckSprite.height / duckSprite.width) * targetW)));
        ctx.drawImage(duckSprite, -targetW / 2, -targetH + 10, targetW, targetH);
      } else {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;

        // Corpo do pato
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(-2, 0, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Asinha
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(-4, 0, 7, 4.5, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cabeça
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(10, -10, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Bico laranja
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.ellipse(18, -9, 5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Olhinho
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(12, -12, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Balãozinho "Quá quá!" quando passa perto
      if (duck.quackTimer > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-30, -44, 60, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Quá quá!', 0, -34);
      }
      ctx.restore();
    }
  }

  drawRiverMotorboat(ctx, boat, t) {
    if (!boat) return;
    const facing = boat.vx >= 0 ? 1 : -1;
    const bob = Math.sin(t * 5.2 + boat.phase) * 2.4;
    const tilt = Math.sin(t * 3.8 + boat.phase) * 0.035;
    const motorJitter = Math.sin(t * 42) * 0.9;
    const talking = boat.speechTimer > 0;

    ctx.save();
    ctx.translate(boat.x, boat.y + bob);

    // Parte virada conforme a direção de navegação
    ctx.save();
    ctx.scale(facing, 1);
    ctx.rotate(tilt);

    // Rastro animado de espuma branca atrás do motor de popa
    for (let i = 0; i < 4; i += 1) {
      const wakeOffset = ((t * 110 + i * 24) % 92);
      const alpha = Math.max(0.08, 0.72 - wakeOffset / 105);
      const r = 4 + (wakeOffset / 92) * 7;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(-56 - wakeOffset, 8 + Math.sin(t * 14 + i) * 3, r * 1.6, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ondas de espuma sob o casco
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-4, 13, 56, 7, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Motor de popa (na traseira esquerda do casco)
    ctx.save();
    ctx.translate(-52, -8 + motorJitter);
    // Haste e rabeta do motor entrando na água
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(-5, 0, 7, 23);
    ctx.strokeRect(-5, 0, 7, 23);
    // Hélice girando na água
    ctx.fillStyle = '#cbd5e1';
    const propH = 3 + Math.abs(Math.sin(t * 36)) * 5;
    ctx.beginPath();
    ctx.ellipse(-7, 20, 3, propH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cabeçote (capô) do motor de popa
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-14, -15, 22, 16, 5);
    ctx.fill();
    ctx.stroke();
    // Faixa vermelha esportiva no motor
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-12, -9, 18, 4);
    // Manche (alavanca de direção) indo para a mão do senhor
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(6, -5);
    ctx.lineTo(26, -15);
    ctx.stroke();
    ctx.restore();

    // Interior do casco (borda de trás + bancos de madeira)
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-48, -9);
    ctx.lineTo(44, -11);
    ctx.lineTo(44, 0);
    ctx.lineTo(-46, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(-30, -10, 22, 6);
    ctx.strokeRect(-30, -10, 22, 6);
    ctx.fillRect(10, -10, 20, 6);
    ctx.strokeRect(10, -10, 20, 6);

    // ===== SENHOR BARQUEIRO (barba branca, camisa branca, calça camuflada) =====
    ctx.save();
    ctx.translate(-14, -12);

    // Calça camuflada (cintura e pernas dobradas visíveis acima da borda do barco)
    ctx.fillStyle = '#4d6b3c';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -5, 26, 13, 4);
    ctx.fill();
    ctx.stroke();
    // Manchas camufladas na calça
    ctx.fillStyle = '#2d4222';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 4.5, 2.6, 0.3, 0, Math.PI * 2);
    ctx.ellipse(11, 3, 4.5, 2.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4f35';
    ctx.beginPath();
    ctx.ellipse(5, -1, 3.8, 2.2, 0.1, 0, Math.PI * 2);
    ctx.ellipse(15, 0, 3.2, 2.1, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a3b18a';
    ctx.beginPath();
    ctx.ellipse(2, 4, 3.2, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Braço traseiro segurando o manche do motor
    ctx.strokeStyle = '#f1c29b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -21);
    ctx.lineTo(-15, -12);
    ctx.stroke();

    // Camisa branca
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-10, -29, 22, 25, 7);
    ctx.fill();
    ctx.stroke();
    // Linha de botões sutis da camisa branca
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, -27);
    ctx.lineTo(2, -6);
    ctx.stroke();

    // Braço dianteiro (acena alegremente quando passa pelo Pirulito!)
    const waveAngle = talking ? -1.15 + Math.sin(t * 14) * 0.45 : -0.15;
    ctx.save();
    ctx.translate(8, -23);
    ctx.rotate(waveAngle);
    // Manga branca
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-2, -3, 10, 7, 3);
    ctx.fill();
    ctx.stroke();
    // Antebraço e mão
    ctx.fillStyle = '#f1c29b';
    ctx.beginPath();
    ctx.roundRect(6, -2.5, 11, 5.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Cabeça do senhor
    ctx.fillStyle = '#f1c29b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(1, -40, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo branco
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(-1, -44, 12, Math.PI * 0.92, Math.PI * 2.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olho simpático + sobrancelha branca
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(6.5, -41.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(3.5, -45.5);
    ctx.lineTo(9.5, -45);
    ctx.stroke();

    // Barba branca farta + bigode branco
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-7, -38);
    ctx.quadraticCurveTo(-8, -26, 4, -23);
    ctx.quadraticCurveTo(14, -25, 13, -36);
    ctx.quadraticCurveTo(6, -34, -7, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boca animada falando ou sorriso simpático
    if (talking) {
      const mouthOpen = 2 + Math.abs(Math.sin(t * 18)) * 3.5;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(8.2, -34.2, 3.3, mouthOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(7.5, -35.5, 3, 0.15, Math.PI * 0.85);
      ctx.stroke();
    }

    ctx.restore(); // Fim do senhor

    // Casco frontal do barquinho de alumínio (borda baixa para a calça camuflada aparecer bem)
    const hullGrad = ctx.createLinearGradient(0, -6, 0, 14);
    hullGrad.addColorStop(0, '#e2e8f0');
    hullGrad.addColorStop(0.55, '#94a3b8');
    hullGrad.addColorStop(1, '#475569');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-48, -5);
    ctx.lineTo(44, -7);
    ctx.quadraticCurveTo(60, -6, 54, 4);
    ctx.quadraticCurveTo(44, 13, 18, 13);
    ctx.lineTo(-44, 12);
    ctx.quadraticCurveTo(-50, 4, -48, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faixa náutica azul no casco
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-46, 1);
    ctx.lineTo(50, -1);
    ctx.stroke();

    // Borda superior do casco
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-46, -4);
    ctx.lineTo(46, -6);
    ctx.stroke();

    ctx.restore(); // Fim do scale(facing, 1)

    // Balão de fala ("Bom dia moço bonito!!") sempre legível da esquerda para a direita
    if (talking) {
      const bubbleW = 166;
      const bubbleH = 28;
      const bx = -bubbleW / 2;
      const by = -98;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bubbleW, bubbleH, 10);
      ctx.fill();
      ctx.stroke();

      // Pontinha do balão
      ctx.beginPath();
      ctx.moveTo(-6, by + bubbleH);
      ctx.lineTo(0, by + bubbleH + 8);
      ctx.lineTo(7, by + bubbleH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Bom dia moço bonito!!', 0, by + bubbleH / 2);
    }

    ctx.restore();
  }

  drawGoldNuggets(ctx, golds, player, t) {
    for (const g of golds) {
      if (g.collected) continue;
      const near = Math.hypot(player.x - g.x, player.y - g.y) <= 105;
      const bob = Math.sin(t * 4 + g.phase) * 3;
      const pulse = 0.5 + 0.5 * Math.sin(t * 7 + g.phase);
      ctx.save();
      ctx.translate(g.x, g.y + bob);

      // Halo dourado pulsante na água ao redor da pedra de ouro!
      const haloGrad = ctx.createRadialGradient(0, -2, 3, 0, -2, near ? 26 : 20);
      haloGrad.addColorStop(0, `rgba(254, 240, 138, ${0.42 + pulse * 0.28})`);
      haloGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, -2, near ? 26 : 20, 0, Math.PI * 2);
      ctx.fill();

      // Anel d'água ao redor da pedra de ouro
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 6, 16, 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = near ? 18 : 10 + pulse * 6;

      // Pepita / pedra de ouro com gradiente metálico brilhante
      const goldGrad = ctx.createLinearGradient(-12, -12, 13, 8);
      goldGrad.addColorStop(0, '#fef9c3');
      goldGrad.addColorStop(0.45, '#facc15');
      goldGrad.addColorStop(1, '#ca8a04');
      ctx.fillStyle = goldGrad;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, 3);
      ctx.lineTo(-8, -9);
      ctx.lineTo(3, -12);
      ctx.lineTo(13, -4);
      ctx.lineTo(10, 7);
      ctx.lineTo(-4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Reflexo especular e estrelinhas cintilantes piscando!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-2, -4, 3, 0, Math.PI * 2);
      ctx.fill();

      const spSize = 3.2 + pulse * 3.2;
      ctx.fillStyle = '#fef9c3';
      this.drawSparkle(ctx, -9, -11, spSize);
      if (pulse > 0.35) {
        this.drawSparkle(ctx, 11, -9, spSize * 0.78);
      }
      ctx.restore();
    }
  }

  drawKayakDuo(ctx, player, scene, showRodolfo = true) {
    if (player.abducted) return;
    const t = scene.elapsedTime;
    const isBoost = scene.paddleBoostTimer > 0;
    const isBaton = player.actionType === 'baton' && player.actionTimer > 0;
    const isHand = player.actionType === 'hand' && player.actionTimer > 0;
    const bob = Math.sin(t * 6) * 2.5;

    ctx.save();
    ctx.translate(player.x, player.y + bob);
    if (scene.stagePortal && scene.stagePortal.abducting) {
      const ap = scene.stagePortal.abductProgress || 0;
      const s = Math.max(0.08, 1 - ap * 0.92);
      ctx.rotate(ap * Math.PI * 4.5);
      ctx.scale(s, s);
    }
    if (player.invulnTimer > 0 && Math.floor(t * 14) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    // Marola e espuma atrás do caiaque
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-62, 6);
    ctx.lineTo(-84 - (isBoost ? 22 : 0), 12);
    ctx.moveTo(-58, 15);
    ctx.lineTo(-78 - (isBoost ? 18 : 0), 21);
    ctx.stroke();

    ctx.scale(player.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // 1. RODOLFO sentado atrás no caiaque (no multiplayer, somente no caiaque do criador da sala!)
    if (showRodolfo) {
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.roundRect(-34, -22, 22, 24, 6);
      ctx.fill();
      ctx.stroke();
      this.drawRodolfoHead(ctx, -23, -35, 0.82);
    }

    // 2. PIRULITO sentado na frente no caiaque (usando as roupas equipadas na mochila!)
    const kayakOutfit = scene.equippedOutfit || {};
    ctx.fillStyle = kayakOutfit.shirt === 'hawaiianShirt' ? '#06b6d4' : '#1e355e';
    ctx.beginPath();
    ctx.roundRect(6, -24, 24, 26, 6);
    ctx.fill();
    ctx.stroke();
    if (kayakOutfit.shirt === 'hawaiianShirt') {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(12, -16, 3, 0, Math.PI * 2);
      ctx.arc(24, -10, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(12, -16, 1.2, 0, Math.PI * 2);
      ctx.arc(24, -10, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cordão + crachá no peito
    ctx.strokeStyle = '#14161a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(14, -23);
    ctx.lineTo(18, -11);
    ctx.lineTo(22, -23);
    ctx.stroke();
    ctx.fillStyle = '#d9e0ea';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.fillRect(15, -12, 6, 8);
    ctx.strokeRect(15, -12, 6, 8);

    // Cabeça oficial do Pirulito com chapéu/capacete/óculos escuro equipados!
    this.drawPirulitoHead(ctx, 18, -37, 0.8, kayakOutfit);

    // 3. Casco do Caiaque Duplo (Sprite Cartoon 2D ilustrado ou fallback vetorial esportivo)
    const kayakSprite = this.assets.get('kayakHull');
    if (kayakSprite) {
      const targetW = 148;
      const targetH = Math.max(34, Math.min(54, Math.round((kayakSprite.height / kayakSprite.width) * targetW)));
      ctx.drawImage(kayakSprite, -targetW / 2 + 2, -targetH + 22, targetW, targetH);
    } else {
      // Fallback vetorial esportivo aprimorado
      const hullGrad = ctx.createLinearGradient(0, -10, 0, 20);
      hullGrad.addColorStop(0, '#fde047');
      hullGrad.addColorStop(0.55, '#facc15');
      hullGrad.addColorStop(1, '#ca8a04');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-66, -2);
      ctx.quadraticCurveTo(0, -11, 70, -4);
      ctx.quadraticCurveTo(50, 20, 0, 20);
      ctx.quadraticCurveTo(-48, 20, -66, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Faixa azul esportiva + brilho
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.roundRect(-44, 3, 90, 7, 3.5);
      ctx.fill();
      ctx.stroke();

      // Borda preta emborrachada do cockpit
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-38, -5);
      ctx.quadraticCurveTo(0, -9, 36, -5);
      ctx.stroke();
    }

    // Linha de espuma branca cortando a água na base do caiaque
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-48, 19);
    ctx.quadraticCurveTo(0, 22 + Math.sin(t * 9) * 1.5, 56, 17);
    ctx.stroke();

    // 4. Remo duplo esportivo animado (acelera quando usa a mãozinha!)
    const paddleAngle = Math.sin(player.walkCycle) * 0.55;
    ctx.save();
    ctx.translate(-2, -6);
    ctx.rotate(paddleAngle);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -20);
    ctx.lineTo(28, 22);
    ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Pá traseira e pá dianteira vermelhas esportivas
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-30, -22, 9, 4.5, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(30, 24, 9.5, 4.8, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Porrete preto golpeando jacarés/cobras
    if (isBaton) {
      ctx.save();
      ctx.translate(30, -24);
      ctx.rotate(0.5);
      ctx.fillStyle = '#111318';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-4, -28, 9, 32, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (isHand) {
      ctx.fillStyle = '#f2c1a2';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(42, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Auréola de 5s se levou dano
    if (player.invulnTimer > 0) {
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(18, -58, 15, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawAlligator(ctx, enemy, t) {
    const facing = enemy.vx >= 0 ? 1 : -1;
    const swim = Math.sin(t * 6.5 + enemy.animPhase) * 3;
    ctx.translate(enemy.x, enemy.y + swim);
    ctx.scale(facing, 1);

    if (enemy.state === 'defeatedRiver') {
      ctx.globalAlpha = Math.max(0.2, enemy.effectTimer * 2);
    }

    // Marola/espuma branca de água ao redor do jacaré nadando
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 11, 44, 7, 0, 0, Math.PI * 2);
    ctx.stroke();

    const gatorSprite = this.assets.get('alligator');
    if (gatorSprite) {
      const targetW = 104;
      const targetH = Math.max(34, Math.min(54, Math.round((gatorSprite.height / gatorSprite.width) * targetW)));
      ctx.drawImage(gatorSprite, -targetW / 2, -targetH + 15, targetW, targetH);
      return;
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Fallback vetorial aprimorado: corpo verde do jacaré nadando
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cristas nas costas
    ctx.fillStyle = '#1b5e20';
    for (const sx of [-24, -14, -4, 6]) {
      ctx.beginPath();
      ctx.moveTo(sx, -10);
      ctx.lineTo(sx + 4, -17);
      ctx.lineTo(sx + 8, -10);
      ctx.closePath();
      ctx.fill();
    }

    // Focinho com dentões
    ctx.fillStyle = '#388e3c';
    ctx.beginPath();
    ctx.roundRect(16, -9, 26, 14, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(22, 4);
    ctx.lineTo(25, 9);
    ctx.lineTo(28, 4);
    ctx.moveTo(32, 4);
    ctx.lineTo(35, 9);
    ctx.lineTo(38, 4);
    ctx.fill();

    // Olho amarelo
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(20, -10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(21, -10, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRiverSnake(ctx, enemy, t) {
    const facing = enemy.vx >= 0 ? 1 : -1;
    ctx.translate(enemy.x, enemy.y);
    ctx.scale(facing, 1);
    if (enemy.state === 'defeatedRiver') {
      ctx.globalAlpha = Math.max(0.2, enemy.effectTimer * 2);
    }

    // Corpo serpenteando na água
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 12;
    ctx.beginPath();
    for (let i = 0; i <= 5; i += 1) {
      const sx = -28 + i * 10;
      const sy = Math.sin(t * 9 + enemy.animPhase + i * 1.1) * 7;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    ctx.strokeStyle = '#65a30d';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Cabeça da cobra + língua vermelha
    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(26, 0, 9, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(35, 0);
    ctx.lineTo(43, -2);
    ctx.moveTo(39, -1);
    ctx.lineTo(43, 3);
    ctx.stroke();

    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(28, -2, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRiverBankBossBackground(ctx, scene) {
    this.drawRiverBackground(ctx, scene);
    const w = this.width;
    const h = this.height;
    ctx.save();
    // Deck / margem de terra batida em primeiro plano para a luta contra o Chefão Barba
    ctx.fillStyle = '#c4a47c';
    ctx.fillRect(0, 396, w, h - 396);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 396);
    ctx.lineTo(w, 396);
    ctx.stroke();
    ctx.restore();
  }

  drawBossBarba(ctx, boss, scene) {
    const stride = boss.defeated ? 0 : Math.sin(boss.animPhase);
    ctx.save();
    ctx.translate(boss.x, boss.y);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.hurtTimer > 0 && Math.floor(scene.elapsedTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.scale(boss.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;

    // Pernas (calça jeans + tênis preto)
    this.drawLimb(ctx, -9, -36, -11 - stride * 12, -5, 13, '#2b5b8c');
    this.drawLimb(ctx, 9, -36, 11 + stride * 12, -5, 13, '#2b5b8c');
    ctx.fillStyle = '#111318';
    ctx.beginPath();
    ctx.roundRect(-19 - stride * 12, -6, 18, 9, 4);
    ctx.roundRect(3 + stride * 12, -6, 18, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Braço traseiro fortinho
    this.drawLimb(ctx, -20, -64, -26 + stride * 8, -42, 11, '#eab696');

    // Tronco fortinho: camiseta branca escrita "BARBA" + camisa azul aberta por cima!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-24, -74, 48, 40, 10);
    ctx.fill();
    ctx.stroke();

    // Abas da camisa azul aberta por cima nos dois lados
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(-25, -74, 14, 40, 6);
    ctx.roundRect(11, -74, 14, 40, 6);
    ctx.fill();
    ctx.stroke();

    // Texto "BARBA" escrito na camiseta branca central
    ctx.save();
    ctx.scale(boss.facing, 1);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BARBA', 0, -54);
    ctx.restore();

    // Braço frontal fortinho (manga azul)
    this.drawLimb(ctx, 18, -62, 30, -44, 11, '#eab696');

    // Cabeça calva + BARBA PRETA cheia
    ctx.fillStyle = '#eab696';
    ctx.beginPath();
    ctx.arc(0, -90, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barba preta cheia
    ctx.fillStyle = '#14151a';
    ctx.beginPath();
    ctx.arc(0, -86, 19, 0.12, Math.PI - 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boné de construtora (amarelo/azul com aba para frente)
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -96, 19, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-16, -98, 40, 6);
    ctx.strokeRect(-16, -98, 40, 6);

    // Olhos e sorriso dentro da barba preta
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-4, -90, 2.2, 0, Math.PI * 2);
    ctx.arc(8, -90, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Boca do Chefão Barba com Lip-Sync ao falar
    const barbaTalking = boss.speechTimer > 0 || (boss.introTimer > 0 && scene.isVoicePlaying) || (boss.defeated && scene.isVoicePlaying);
    if (barbaTalking) {
      const open = scene.isVoicePlaying
        ? 1.2 + (scene.voiceMouthLevel || 0) * 5.2
        : 1.8 + Math.abs(Math.sin((scene.elapsedTime || 0) * 18)) * 4.2;
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(3, -80, 5.6, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, -81, 6, 0, Math.PI);
      ctx.fill();
    }

    ctx.restore();

    // Balão de fala do Chefão Barba
    if (boss.speechText && (boss.introTimer > 0 || boss.hurtTimer > 0 || boss.defeated)) {
      ctx.save();
      ctx.font = 'bold 13px sans-serif';
      const textWidth = ctx.measureText(boss.speechText).width;
      const boxW = Math.min(this.width - 36, Math.max(180, textWidth + 28));
      const boxH = 34;
      const clampedX = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, boss.x));
      const boxY = boss.y - 152;

      ctx.fillStyle = '#dbeafe';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(clampedX - boxW / 2, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(boss.speechText, clampedX, boxY + boxH / 2, boxW - 18);
      ctx.restore();
    }
  }

  drawForestTrailBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const cameraX = scene.cameraX || 0;
    ctx.save();

    const forestBg = this.assets.get('forestBackdrop');
    if (forestBg) {
      const bgH = 398;
      const tileW = Math.max(540, Math.round((forestBg.naturalWidth / forestBg.naturalHeight) * bgH));
      const scroll = (cameraX * 0.3) % (tileW * 2);
      const startIdx = Math.floor(scroll / tileW) - 1;
      for (let i = startIdx; i <= startIdx + Math.ceil(w / tileW) + 2; i += 1) {
        const drawX = i * tileW - scroll;
        const mirrored = Math.abs(i) % 2 === 1;
        ctx.save();
        if (mirrored) {
          ctx.translate(drawX + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(forestBg, 0, 0, tileW + 1, bgH);
        } else {
          ctx.drawImage(forestBg, drawX, 0, tileW + 1, bgH);
        }
        ctx.restore();
      }
    } else {
      // Céu de floresta ensolarada com raios de luz
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 320);
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(0.6, '#86efac');
      skyGrad.addColorStop(1, '#dcfce7');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Árvores altas ao fundo (parallax lento)
      const farStep = 140;
      const farOff = -(cameraX * 0.28) % farStep;
      for (let x = farOff - farStep; x < w + farStep; x += farStep) {
        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(x + 56, 150, 26, 250);
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x + 68, 130, 62, 0, Math.PI * 2);
        ctx.arc(x + 32, 162, 46, 0, Math.PI * 2);
        ctx.arc(x + 104, 160, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Arbustos e troncos mais próximos (parallax médio)
      const midStep = 190;
      const midOff = -(cameraX * 0.55) % midStep;
      for (let x = midOff - midStep; x < w + midStep; x += midStep) {
        ctx.fillStyle = '#713f12';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.fillRect(x + 80, 175, 22, 225);
        ctx.strokeRect(x + 80, 175, 22, 225);

        ctx.fillRect(x + 42, 206, 98, 10);
        ctx.strokeRect(x + 42, 206, 98, 10);

        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(x + 90, 160, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Grama da beira da trilha
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, 368, w, 34);
    }

    // Trilha de terra batida na floresta
    const trailGrad = ctx.createLinearGradient(0, 396, 0, h);
    trailGrad.addColorStop(0, '#c08457');
    trailGrad.addColorStop(0.5, '#a16236');
    trailGrad.addColorStop(1, '#7c4724');
    ctx.fillStyle = trailGrad;
    ctx.fillRect(0, 396, w, h - 396);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 396);
    ctx.lineTo(w, 396);
    ctx.stroke();

    // Pedrinhas e marcas da trilha
    ctx.fillStyle = 'rgba(255, 237, 213, 0.35)';
    const dotStep = 110;
    const dotOff = -cameraX % dotStep;
    for (let x = dotOff - dotStep; x < w + dotStep; x += dotStep) {
      ctx.beginPath();
      ctx.ellipse(x + 30, 434, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 76, 456, 10, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawForestOwls(ctx, owls, t) {
    const owlSprite = this.assets.get('forestOwl');
    for (const owl of owls) {
      ctx.save();
      ctx.translate(owl.x, owl.y);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;

      // Galho de madeira texturizado onde a coruja pousa
      ctx.fillStyle = '#713f12';
      ctx.beginPath();
      ctx.roundRect(-36, 10, 72, 9, 4);
      ctx.fill();
      ctx.stroke();

      const bob = Math.sin(t * 3 + owl.x * 0.02) * 1.5;
      ctx.translate(0, bob);

      if (owlSprite) {
        const targetW = 54;
        const targetH = Math.max(46, Math.min(62, Math.round((owlSprite.height / owlSprite.width) * targetW)));
        ctx.drawImage(owlSprite, -targetW / 2, -targetH + 16, targetW, targetH);
      } else {
        // Fallback vetorial: corpo fofo da coruja
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.ellipse(0, -8, 16, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(0, -3, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(-12, -22);
        ctx.lineTo(-16, -32);
        ctx.lineTo(-5, -25);
        ctx.closePath();
        ctx.moveTo(12, -22);
        ctx.lineTo(16, -32);
        ctx.lineTo(5, -25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-6, -15, 5.5, 0, Math.PI * 2);
        ctx.arc(6, -15, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(-6, -15, 2.3, 0, Math.PI * 2);
        ctx.arc(6, -15, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-3, -11);
        ctx.lineTo(3, -11);
        ctx.lineTo(0, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (owl.hootTimer > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-36, -62, 72, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Uhuuu! 🦉', 0, -51);
      }

      ctx.restore();
    }
  }

  drawOwlDroppings(ctx, droppings) {
    for (const drop of droppings) {
      ctx.save();
      ctx.translate(drop.x, drop.y);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      // Gotinha cartoon branca/acinzentada de cocô de coruja caindo
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(8, 0, 6, 6);
      ctx.quadraticCurveTo(0, 10, -6, 6);
      ctx.quadraticCurveTo(-8, 0, 0, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(0, 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawForestObstacles(ctx, obstacles) {
    const rockSprite = this.assets.get('riverRock');
    for (const obs of obstacles) {
      ctx.save();
      ctx.translate(obs.x, GROUND_Y);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;

      if (obs.type === 'hole') {
        // Cratera/buraco detalhado com borda de terra, rachaduras e profundidade 3D!
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.ellipse(0, 5, 34, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Interior escuro profundo do buraco
        const holeGrad = ctx.createRadialGradient(0, 3, 4, 0, 6, 28);
        holeGrad.addColorStop(0, '#09090b');
        holeGrad.addColorStop(0.65, '#1c1917');
        holeGrad.addColorStop(1, '#44403c');
        ctx.fillStyle = holeGrad;
        ctx.beginPath();
        ctx.ellipse(0, 5, 28, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rachaduras e pedrinhas soltas na borda do buraco
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-29, 2);
        ctx.lineTo(-37, -1);
        ctx.moveTo(28, 7);
        ctx.lineTo(36, 10);
        ctx.stroke();

        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.arc(-26, 11, 3, 0, Math.PI * 2);
        ctx.arc(24, -1, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Sombra na trilha
        ctx.fillStyle = 'rgba(0,0,0,0.26)';
        ctx.beginPath();
        ctx.ellipse(0, 7, 28, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (rockSprite) {
          const targetW = 58;
          const targetH = Math.max(32, Math.min(48, Math.round((rockSprite.height / rockSprite.width) * targetW)));
          ctx.drawImage(rockSprite, -targetW / 2, -targetH + 10, targetW, targetH);
        } else {
          // Fallback vetorial
          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.moveTo(-24, 6);
          ctx.lineTo(-18, -18);
          ctx.lineTo(2, -24);
          ctx.lineTo(20, -14);
          ctx.lineTo(24, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(-14, -14);
          ctx.lineTo(2, -20);
          ctx.lineTo(10, -8);
          ctx.lineTo(-6, -4);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  drawForestDiamonds(ctx, diamonds, player, t) {
    const diamondSprite = this.assets.get('forestDiamond');
    for (const dia of diamonds) {
      if (dia.collected) continue;
      const bob = Math.sin(t * 4.5 + dia.phase) * 5;
      const pulse = 0.5 + 0.5 * Math.sin(t * 7 + dia.phase);
      const dx = dia.x;
      const dy = dia.y + bob;
      const isNear = Math.hypot(player.x - dia.x, (player.y - 40) - dia.y) <= 115;

      ctx.save();
      ctx.translate(dx, dy);

      // Halo azul-cristal pulsante ao redor do diamante!
      const haloGrad = ctx.createRadialGradient(0, 0, 3, 0, 0, isNear ? 28 : 22);
      haloGrad.addColorStop(0, `rgba(186, 230, 253, ${0.45 + pulse * 0.3})`);
      haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, isNear ? 28 : 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = isNear ? 18 : 10 + pulse * 6;

      if (diamondSprite) {
        const size = 36;
        ctx.drawImage(diamondSprite, -size / 2, -size / 2, size, size);
      } else {
        // Fallback vetorial: diamante azul brilhante
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(14, -4);
        ctx.lineTo(0, 16);
        ctx.lineTo(-14, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(8, -4);
        ctx.lineTo(0, 2);
        ctx.lineTo(-8, -4);
        ctx.closePath();
        ctx.fill();
      }

      ctx.shadowBlur = 0;

      // Estrelinhas cintilantes piscando ao redor do diamante!
      ctx.fillStyle = '#ffffff';
      this.drawSparkle(ctx, -13, -13, 3.2 + pulse * 3);
      if (pulse > 0.35) {
        this.drawSparkle(ctx, 13, 9, 2.8 + pulse * 2.2);
      }

      if (isNear) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('✋ Q', 0, -24);
        ctx.fillText('✋ Q', 0, -24);
      }

      ctx.restore();
    }
  }

  drawForestRat(ctx, enemy, t) {
    const facing = enemy.vx >= 0 ? 1 : -1;
    const bob = Math.abs(Math.sin(enemy.animPhase * 1.4)) * 3;
    ctx.translate(enemy.x, enemy.y - bob);
    ctx.scale(facing, 1);
    if (enemy.state === 'defeatedRiver') {
      ctx.globalAlpha = Math.max(0.2, enemy.effectTimer * 2);
    }

    const ratSprite = this.assets.get('forestRat');
    if (ratSprite) {
      // Sombra suave no chão sob o rato
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, -1 + bob, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const targetW = 68;
      const targetH = Math.max(36, Math.min(62, Math.round((ratSprite.height / ratSprite.width) * targetW)));
      ctx.drawImage(ratSprite, -targetW / 2, -targetH + 4, targetW, targetH);
      return;
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Rabo rosado comprido
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.quadraticCurveTo(-34, -18 + Math.sin(t * 10) * 5, -40, -6);
    ctx.stroke();

    // Corpo cinza de rato
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#6b7280';
    ctx.beginPath();
    ctx.ellipse(0, -14, 21, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orelhas rosadas
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(8, -26, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focinho pontudo + olho bravo
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.moveTo(16, -20);
    ctx.lineTo(30, -13);
    ctx.lineTo(16, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(30, -13, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(17, -16, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawForestBear(ctx, enemy, t) {
    const facing = enemy.vx >= 0 ? 1 : -1;
    const stride = Math.sin(enemy.animPhase);
    ctx.translate(enemy.x, enemy.y);
    ctx.scale(facing, 1);
    if (enemy.state === 'defeatedRiver') {
      ctx.globalAlpha = Math.max(0.2, enemy.effectTimer * 2);
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;

    // Pernas do urso
    this.drawLimb(ctx, -10, -24, -12 - stride * 8, -2, 13, '#6b3e1e');
    this.drawLimb(ctx, 10, -24, 12 + stride * 8, -2, 13, '#6b3e1e');

    // Tronco marrom peludo
    ctx.fillStyle = '#7c4a21';
    ctx.beginPath();
    ctx.ellipse(0, -42, 26, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barriguinha mais clara
    ctx.fillStyle = '#b07b4f';
    ctx.beginPath();
    ctx.ellipse(4, -38, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça + orelhas redondas
    ctx.fillStyle = '#7c4a21';
    ctx.beginPath();
    ctx.arc(-10, -82, 7, 0, Math.PI * 2);
    ctx.arc(12, -82, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(2, -70, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focinho + olhos bravos
    ctx.fillStyle = '#d6a47c';
    ctx.beginPath();
    ctx.ellipse(12, -66, 9, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(17, -68, 2.8, 0, Math.PI * 2);
    ctx.arc(8, -73, 2.2, 0, Math.PI * 2);
    ctx.fill();

    void t;
  }

  drawVeioDoSaco(ctx, enemy, t) {
    const facing = enemy.vx >= 0 ? 1 : -1;
    const stride = Math.sin(enemy.animPhase);
    ctx.translate(enemy.x, enemy.y);
    ctx.scale(facing, 1);
    if (enemy.state === 'defeatedRiver') {
      ctx.globalAlpha = Math.max(0.2, enemy.effectTimer * 2);
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Saco grande marrom de estopa nas costas
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.ellipse(-18, -50, 19, 24, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pernas com calça remendada
    this.drawLimb(ctx, -5, -28, -8 - stride * 9, -2, 10, '#374151');
    this.drawLimb(ctx, 5, -28, 8 + stride * 9, -2, 10, '#374151');

    // Casaco velho escuro
    ctx.fillStyle = '#4b5563';
    ctx.beginPath();
    ctx.roundRect(-14, -58, 28, 32, 7);
    ctx.fill();
    ctx.stroke();

    // Cabeça + barba branca desgrenhada + chapéu velho
    ctx.fillStyle = '#e5b89b';
    ctx.beginPath();
    ctx.arc(2, -70, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(-8, -66);
    ctx.lineTo(14, -66);
    ctx.lineTo(6, -50);
    ctx.lineTo(-4, -53);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chapéu velho caído
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.ellipse(2, -80, 20, 4.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-10, -92, 22, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Olho malandro
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(8, -71, 2.2, 0, Math.PI * 2);
    ctx.fill();

    void t;
  }

  drawPirulitoOnYellowBike(ctx, player, scene) {
    if (player.abducted) return;
    const pedal = Math.sin(player.walkCycle * 1.3);
    ctx.save();
    ctx.translate(player.x, player.y);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Auréola dourada de anjo durante os 5 segundos de proteção
    if (player.invulnTimer > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(scene.elapsedTime * 10);
      ctx.save();
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, -118 - pulse * 3, 22, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (scene.stagePortal && scene.stagePortal.abducting) {
      const ap = scene.stagePortal.abductProgress || 0;
      const s = Math.max(0.08, 1 - ap * 0.92);
      ctx.translate(0, -45);
      ctx.rotate(ap * Math.PI * 4.5);
      ctx.scale(s, s);
      ctx.translate(0, 45);
    }
    ctx.scale(player.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;

    // RODAS PRETAS da bicicleta (amassam progressivamente ao bater em buracos/pedras; em 3/3 ficam totalmente amassadas!)
    const wheelHits = scene.bikeWheelHits || 0;
    for (const wx of [-24, 24]) {
      const isFront = wx > 0;
      const deform = wheelHits >= 3 ? 0.52 : isFront && wheelHits === 2 ? 0.78 : isFront && wheelHits === 1 ? 0.9 : 1;
      const wobble = wheelHits > 0 ? Math.sin(player.walkCycle * 2.4) * (wheelHits * 0.14) : 0;

      ctx.save();
      ctx.translate(wx, -16 + (wheelHits >= 3 ? 5 : 0));
      ctx.rotate(wobble);
      ctx.scale(wheelHits >= 3 ? 1.22 : 1, deform);

      ctx.fillStyle = '#111318';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Raios girando
      const a = player.walkCycle * 1.4;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      for (let r = 0; r < 4; r += 1) {
        const ang = a + (r * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(ang) * 8, -Math.sin(ang) * 8);
        ctx.lineTo(Math.cos(ang) * 8, Math.sin(ang) * 8);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
    }

    if (wheelHits >= 3) {
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💥', 26, -24);
    }

    // QUADRO AMARELO da bicicleta
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -16);
    ctx.lineTo(-4, -38);
    ctx.lineTo(18, -38);
    ctx.lineTo(0, -16);
    ctx.lineTo(-24, -16);
    ctx.moveTo(18, -38);
    ctx.lineTo(24, -16);
    ctx.moveTo(18, -38);
    ctx.lineTo(16, -48);
    ctx.stroke();

    // Contorno escuro fino do guidão e banco
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(-12, -45, 16, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -48);
    ctx.lineTo(23, -48);
    ctx.stroke();

    // Pernas do Pirulito pedalando (respeitando roupas e calçados equipados na mochila!)
    const bikeOutfit = scene.equippedOutfit || {};
    const bikePantsColor =
      bikeOutfit.pants === 'jeansPants' || bikeOutfit.pants === 'jeansShorts' ? '#2563eb' : '#262a33';
    const drawBikeFoot = (fx, fy, ang) => {
      if (bikeOutfit.shoes === 'rollerSkates') {
        this.drawRollerSkate(ctx, fx, fy, ang);
      } else if (bikeOutfit.shoes === 'blackSneaker') {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(ang);
        ctx.fillStyle = '#111827';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9, -7, 18, 9, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-9, 0, 18, 3);
        ctx.restore();
      } else {
        this.drawNikeSneaker(ctx, fx, fy, ang);
      }
    };
    if (player.actionType === 'kick') {
      this.drawLimb(ctx, -4, -44, 34, -36, 10, bikePantsColor);
      drawBikeFoot(36, -36, -0.2);
    } else {
      const pedalX = pedal * 8;
      const pedalY = -18 + Math.cos(player.walkCycle * 1.3) * 6;
      this.drawLimb(ctx, -4, -44, pedalX, pedalY, 9, bikePantsColor);
      drawBikeFoot(pedalX + 3, pedalY + 1, 0);
    }

    // Corpo oficial do Pirulito (camiseta azul-marinho ou Camisa Havaiana equipada!)
    ctx.fillStyle = bikeOutfit.shirt === 'hawaiianShirt' ? '#06b6d4' : '#1e355e';
    ctx.beginPath();
    ctx.roundRect(-14, -74, 24, 32, 8);
    ctx.fill();
    ctx.stroke();
    if (bikeOutfit.shirt === 'hawaiianShirt') {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-7, -64, 3.2, 0, Math.PI * 2);
      ctx.arc(4, -55, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-7, -64, 1.3, 0, Math.PI * 2);
      ctx.arc(4, -55, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cinto preto + fivela
    ctx.fillStyle = '#16181d';
    ctx.fillRect(-14, -46, 24, 5);
    ctx.fillStyle = '#bfc5d2';
    ctx.fillRect(-4, -46, 6, 5);

    // Cordão preto + crachá no pescoço
    ctx.strokeStyle = '#14161a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -73);
    ctx.lineTo(-2, -58);
    ctx.lineTo(2, -73);
    ctx.stroke();
    ctx.fillStyle = '#d9e0ea';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-6, -59, 8, 9);
    ctx.strokeRect(-6, -59, 8, 9);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Braço (AK-47 / porrete / mão estendida / segurando guidão)
    if (player.actionType === 'ak47' && player.actionTimer > 0) {
      this.drawLimb(ctx, 4, -66, 22, -60, 8, '#f0bda0');
      ctx.save();
      ctx.translate(18, -60);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-10, -3, 12, 7);
      ctx.strokeRect(-10, -3, 12, 7);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(2, -4, 20, 7);
      ctx.strokeRect(2, -4, 20, 7);
      ctx.fillStyle = '#374151';
      ctx.fillRect(22, -3, 13, 3.5);
      ctx.strokeRect(22, -3, 13, 3.5);
      ctx.restore();
    } else if (player.actionType === 'baton') {
      this.drawLimb(ctx, 4, -66, 26, -62, 8, '#f0bda0');
      ctx.save();
      ctx.translate(28, -62);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#111318';
      ctx.beginPath();
      ctx.roundRect(0, -5, 34, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (player.actionType === 'hand') {
      this.drawLimb(ctx, 4, -66, 30, -68, 8, '#f0bda0');
      ctx.fillStyle = '#f2c1a2';
      ctx.beginPath();
      ctx.arc(34, -68, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      this.drawLimb(ctx, 4, -66, 17, -48, 8, '#f0bda0');
      this.drawRolexWatch(ctx, 14, -52);
    }

    // Cabeça oficial do Pirulito com acessórios equipados na mochila!
    this.drawPirulitoHead(ctx, -2, -90, 0.96, bikeOutfit);

    ctx.restore();
  }

  drawRollerSkate(ctx, x, y, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Bota retrô branca/azul do patins
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-9, -9, 18, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-7, -7, 12, 3);
    // Base metálica + 4 rodinhas laranjas (2 pares visíveis de perfil)
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-9, 1, 18, 2.5);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(-5.5, 5.2, 3.2, 0, Math.PI * 2);
    ctx.arc(5.5, 5.2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Freio dianteiro vermelho
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(10.5, 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBlackWhiteSneaker(ctx, x, y, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Cabedal preto do sapatênis
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(-9, -6, 19, 8.5, 4);
    ctx.fill();
    ctx.stroke();
    // Sola branca grossa característica do sapatênis
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-9, 1, 19, 3.6);
    ctx.strokeRect(-9, 1, 19, 3.6);
    ctx.restore();
  }

  drawNikeSneaker(ctx, x, y, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;

    // Corpo branco do tênis Nike
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-7, -5, 17, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Solado esportivo cinza/preto
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-6, 1.5, 15, 2.5);

    // Swoosh vermelho/preto característico da Nike na lateral
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -1.5);
    ctx.quadraticCurveTo(0, 2, 7.5, -2.5);
    ctx.stroke();

    ctx.restore();
  }

  drawRolexWatch(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;

    // Pulseira dourada Rolex
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-5, -2.5, 10, 5);
    ctx.strokeRect(-5, -2.5, 10, 5);

    // Caixa dourada + mostrador verde-esmeralda clássico Rolex
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Brilhinho dourado de luxo no relógio
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1.2, -1.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRodolfoHead(ctx, cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    ctx.fillStyle = '#d89f7c';
    ctx.beginPath();
    ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo curto escuro
    ctx.fillStyle = '#26211e';
    ctx.beginPath();
    ctx.arc(0, -6, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barba curta
    ctx.fillStyle = 'rgba(42, 34, 30, 0.55)';
    ctx.beginPath();
    ctx.arc(0, 6, 11, 0.15, Math.PI - 0.15);
    ctx.fill();

    // Óculos escuros quadrados
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-10, -5, 8.5, 7);
    ctx.strokeRect(-10, -5, 8.5, 7);
    ctx.fillRect(1.5, -5, 8.5, 7);
    ctx.strokeRect(1.5, -5, 8.5, 7);

    // Olhos e sorrisão aberto
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5.5, -1.5, 1.7, 0, Math.PI * 2);
    ctx.arc(5.5, -1.5, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 6, 6, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawPirulitoHead(ctx, cx, cy, scale = 1, outfit = null) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Rosto cel-shading cheinho (fiel à foto)
    const faceGrad = ctx.createRadialGradient(5, -4, 3, 0, 0, 21);
    faceGrad.addColorStop(0, '#fbd3b6');
    faceGrad.addColorStop(0.72, '#f0b892');
    faceGrad.addColorStop(1, '#d99870');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 18.5, 17.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barbinha rala grisalha/castanha + pintinha na bochecha
    ctx.save();
    ctx.fillStyle = 'rgba(110, 102, 96, 0.38)';
    ctx.beginPath();
    ctx.arc(0.5, 1.5, 17.2, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.quadraticCurveTo(3, 12, 15.5, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(82, 76, 72, 0.45)';
    for (const [bx, by] of [[-9, 8], [-5, 12], [0, 14], [5, 13], [10, 10], [13, 6]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4a3525';
    ctx.beginPath();
    ctx.arc(-1.5, 3.5, 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Orelha lateral
    ctx.fillStyle = '#e7a982';
    ctx.beginPath();
    ctx.arc(-16, 1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo castanho-escuro curto com degradê grisalho lateral
    ctx.fillStyle = '#4a3728';
    ctx.beginPath();
    ctx.arc(-1, -7, 17.5, Math.PI * 0.96, Math.PI * 2.02);
    ctx.quadraticCurveTo(11, -20, 16.5, -12);
    ctx.lineTo(14.5, -7);
    ctx.quadraticCurveTo(6, -12, -6, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(156, 163, 175, 0.52)';
    ctx.beginPath();
    ctx.roundRect(-16.5, -8, 7.5, 8.5, 3);
    ctx.fill();

    // Sobrancelhas
    ctx.strokeStyle = '#3b3736';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -8.5);
    ctx.lineTo(7, -9);
    ctx.moveTo(10, -9);
    ctx.lineTo(16, -8);
    ctx.stroke();

    // Olhos expressivos + óculos pretos com detalhe vermelho na haste
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(4, -1.5, 3.2, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(13, -1.5, 3.0, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Haste do óculos até a orelha + detalhe vermelho na dobra
    ctx.strokeStyle = '#181a20';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, -2.5);
    ctx.lineTo(-1, -3.5);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-3.8, -4.8, 3.2, 2.5);

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.strokeStyle = '#181a20';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(-1, -6, 10, 8.5, 2.5);
    ctx.roundRect(9.5, -6, 8.5, 8.5, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#181a20';
    ctx.beginPath();
    ctx.arc(4.8, -1.5, 1.9, 0, Math.PI * 2);
    ctx.arc(13.5, -1.5, 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Sorriso simpático
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(7, 5, 5.5, 0.15, Math.PI - 0.2);
    ctx.stroke();

    // Óculos Escuro (quando equipado na mochila!)
    if (outfit && outfit.glasses === 'sunglasses') {
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-1.5, -6.5, 10.5, 9, 2.5);
      ctx.roundRect(9.5, -6.5, 9, 9, 2.5);
      ctx.fill();
      ctx.stroke();
    }

    // Boné Amarelo ou Capacete de Moto (quando equipado na mochila!)
    if (outfit && outfit.hat === 'yellowCap') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -10, 17, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.roundRect(-2, -13, 25, 5.5, 3);
      ctx.fill();
      ctx.stroke();
    } else if (outfit && outfit.hat === 'motoHelmet') {
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-1, -4, 20, Math.PI * 0.72, Math.PI * 2.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.roundRect(3, -10, 15, 10, 4);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawCaveBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    ctx.save();

    const caveBg = this.assets.get('bossCave');
    if (caveBg) {
      ctx.drawImage(caveBg, 0, 0, w, h);
      ctx.restore();
      return;
    }

    // Fundo rochoso escuro da Caverna
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#1e1b2e');
    bgGrad.addColorStop(0.65, '#312e47');
    bgGrad.addColorStop(1, '#1c1926');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Estalactites penduradas no teto da caverna
    ctx.fillStyle = '#474363';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    for (let x = 20; x < w; x += 88) {
      const len = 48 + ((x * 13) % 52);
      ctx.beginPath();
      ctx.moveTo(x - 24, 0);
      ctx.lineTo(x + 24, 0);
      ctx.lineTo(x, len);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cristais azuis brilhando na parede da caverna
    const pulse = 0.5 + 0.5 * Math.sin(scene.elapsedTime * 3.5);
    for (const cx of [120, 310, 560, 810]) {
      if (cx > w - 40) continue;
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10 + pulse * 8;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(cx, 250);
      ctx.lineTo(cx + 12, 285);
      ctx.lineTo(cx - 12, 285);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Chão de pedra da caverna
    ctx.fillStyle = '#57536e';
    ctx.fillRect(0, 396, w, h - 396);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 396);
    ctx.lineTo(w, 396);
    ctx.stroke();

    // Placa "CAVERNA DO URSO"
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 120, 128, 240, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f472b6';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐻 CAVERNA DO URSO 🧣', w * 0.5, 145);

    ctx.restore();
  }

  drawBossPinkScarfBear(ctx, boss, scene) {
    const stride = boss.defeated ? 0 : Math.sin(boss.animPhase);
    ctx.save();
    ctx.translate(boss.x, boss.y);

    // Sombra grande
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 44, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.hurtTimer > 0 && Math.floor(scene.elapsedTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.scale(boss.facing, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;

    // Pernas fortes do Urso Grande
    this.drawLimb(ctx, -16, -34, -18 - stride * 12, -4, 18, '#5c3317');
    this.drawLimb(ctx, 16, -34, 18 + stride * 12, -4, 18, '#5c3317');

    // Braço traseiro
    this.drawLimb(ctx, -28, -68, -38 + stride * 10, -40, 16, '#5c3317');

    // Tronco enorme de urso marrom
    ctx.fillStyle = '#7c4722';
    ctx.beginPath();
    ctx.ellipse(0, -60, 38, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barriguinha bege
    ctx.fillStyle = '#c08b60';
    ctx.beginPath();
    ctx.ellipse(6, -54, 22, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Braço frontal levantado
    this.drawLimb(ctx, 26, -68, 40, -44, 16, '#5c3317');

    // CACHECOL ROSA grande e chamativo no pescoço + pontas esvoaçantes!
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.roundRect(-28, -94, 56, 15, 7);
    ctx.fill();
    ctx.stroke();

    // Listras rosa claro no cachecol
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(-16, -93, 6, 13);
    ctx.fillRect(4, -93, 6, 13);

    // Ponta esvoaçante do cachecol rosa
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.roundRect(-34, -84, 15, 34, 5);
    ctx.fill();
    ctx.stroke();

    // Cabeça grande do urso + orelhas redondas
    ctx.fillStyle = '#7c4722';
    ctx.beginPath();
    ctx.arc(-18, -124, 10, 0, Math.PI * 2);
    ctx.arc(18, -124, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -108, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focinho + nariz preto + sobrancelhas bravas
    ctx.fillStyle = '#d6a47c';
    ctx.beginPath();
    ctx.ellipse(10, -102, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(16, -104, 4, 0, Math.PI * 2);
    ctx.arc(-4, -112, 3, 0, Math.PI * 2);
    ctx.arc(11, -112, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-11, -118);
    ctx.lineTo(-1, -115);
    ctx.moveTo(17, -118);
    ctx.lineTo(7, -115);
    ctx.stroke();

    // Boca do Chefão Urso com Lip-Sync ao falar
    const bearTalking = boss.speechTimer > 0 || (boss.introTimer > 0 && scene.isVoicePlaying) || (boss.defeated && scene.isVoicePlaying);
    if (bearTalking) {
      const open = scene.isVoicePlaying
        ? 1.4 + (scene.voiceMouthLevel || 0) * 5.8
        : 2.0 + Math.abs(Math.sin((scene.elapsedTime || 0) * 17)) * 4.5;
      ctx.fillStyle = '#450a0a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(11, -96, 6.5, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Balão de fala do Chefão Urso do Cachecol Rosa
    if (boss.speechText && (boss.introTimer > 0 || boss.hurtTimer > 0 || boss.defeated)) {
      ctx.save();
      ctx.font = 'bold 13px sans-serif';
      const textWidth = ctx.measureText(boss.speechText).width;
      const boxW = Math.min(this.width - 36, Math.max(190, textWidth + 28));
      const boxH = 34;
      const clampedX = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, boss.x));
      const boxY = boss.y - 172;

      ctx.fillStyle = '#fce7f3';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(clampedX - boxW / 2, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(boss.speechText, clampedX, boxY + boxH / 2, boxW - 18);
      ctx.restore();
    }
  }

  // =========================================================================
  // FASE 9 — A CASA SUJA DO RATO-ARANHA + NPC SKINCARE + CHEFÃO NO ESGOTO
  // =========================================================================

  drawHouseInteriorBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    const isClean = Boolean(scene.houseCleaned);
    const bg = this.assets.get(isClean ? 'houseInteriorCleanBackdrop' : 'houseInteriorBackdrop') || this.assets.get('houseInteriorBackdrop');

    if (bg) {
      const tileW = Math.max(640, Math.round((bg.naturalWidth / bg.naturalHeight) * h));
      const scroll = (scene.cameraX * 0.45) % tileW;
      const startX = -scroll;
      for (let drawX = startX - tileW; drawX < w + tileW; drawX += tileW) {
        const idx = Math.round((drawX - startX) / tileW);
        ctx.save();
        if (Math.abs(idx) % 2 === 1) {
          ctx.translate(drawX + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(bg, 0, 0, tileW + 2, h);
        } else {
          ctx.drawImage(bg, drawX, 0, tileW + 2, h);
        }
        ctx.restore();
      }
    } else {
      ctx.fillStyle = isClean ? '#f8fafc' : '#d6c7a9';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    if (isClean) {
      // Casa 100% limpa: piso porcelanato/madeira claro reluzente + estrelinhas brilhando!
      const cleanFloor = ctx.createLinearGradient(0, GROUND_Y - 12, 0, h);
      cleanFloor.addColorStop(0, '#fef9c3');
      cleanFloor.addColorStop(0.3, '#fde68a');
      cleanFloor.addColorStop(1, '#d97706');
      ctx.fillStyle = cleanFloor;
      ctx.fillRect(0, GROUND_Y - 8, w, h - (GROUND_Y - 8));

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, GROUND_Y - 16, w, 10);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y - 8);
      ctx.lineTo(w, GROUND_Y - 8);
      ctx.stroke();

      // Estrelinhas cintilantes de casa limpinha!
      for (let i = 0; i < 14; i += 1) {
        const sx = ((i * 89 + 40) % (w - 40)) + 20;
        const sy = 75 + ((i * 53) % 330);
        const pulse = 0.45 + Math.abs(Math.sin(t * 4.2 + i)) * 0.55;
        ctx.globalAlpha = pulse;
        ctx.font = `${12 + (i % 3) * 4}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('✨', sx, sy);
      }
      ctx.restore();
      return;
    }

    // Atmosfera de casa suja: poeira flutuando + piso manchado + teias nos cantos do teto
    ctx.fillStyle = 'rgba(72, 58, 42, 0.14)';
    ctx.fillRect(0, 0, w, GROUND_Y);

    // Piso empoeirado e manchado
    const floorGrad = ctx.createLinearGradient(0, GROUND_Y - 12, 0, h);
    floorGrad.addColorStop(0, '#8b7355');
    floorGrad.addColorStop(0.25, '#786248');
    floorGrad.addColorStop(1, '#574635');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, GROUND_Y - 8, w, h - (GROUND_Y - 8));

    // Rodapé sujo
    ctx.fillStyle = '#5c4b37';
    ctx.fillRect(0, GROUND_Y - 16, w, 10);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 8);
    ctx.lineTo(w, GROUND_Y - 8);
    ctx.stroke();

    // Manchas de sujeira no piso e teias penduradas no teto em parallax
    const offset = -(scene.cameraX % 220);
    for (let x = offset - 220; x < w + 220; x += 220) {
      // Mancha de poeira/sujeira no piso
      ctx.fillStyle = 'rgba(40, 28, 16, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x + 90, GROUND_Y + 24, 34, 8, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Teia de aranha no teto
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 20, 0);
      ctx.lineTo(x + 64, 48);
      ctx.moveTo(x + 64, 0);
      ctx.lineTo(x + 20, 48);
      ctx.moveTo(x + 42, 0);
      ctx.lineTo(x + 42, 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 42, 10, 22, 0.2, Math.PI - 0.2);
      ctx.arc(x + 42, 10, 36, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }

    // Poeirinha no ar
    ctx.fillStyle = 'rgba(255, 248, 220, 0.35)';
    for (let i = 0; i < 18; i += 1) {
      const px = ((i * 73 + t * 14) % (w + 40)) - 20;
      const py = 50 + ((i * 47 + Math.sin(t + i) * 18) % 340);
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSkincareNpc(ctx, npc, t) {
    if (!npc) return;
    const talking = npc.speechTimer > 0;
    const breathe = Math.sin(t * 3.5) * 1.2;

    ctx.save();
    ctx.translate(npc.x, npc.y);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Perninhas curtas (baixinha)
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-13, -20, 10, 20, 4);
    ctx.roundRect(3, -20, 10, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Tênis clarinho
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(8, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Corpo gordinho e baixinho com moletom preto aberto mostrando camiseta branca por baixo
    ctx.save();
    ctx.translate(0, breathe);

    // Moletom preto (silhueta arredondada fofa)
    ctx.fillStyle = '#141519';
    ctx.beginPath();
    ctx.ellipse(0, -34, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Camiseta branca aparecendo no centro por baixo do moletom preto!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-9, -51, 18, 33, 5);
    ctx.fill();
    ctx.stroke();

    // Cordões do capuz do moletom preto
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -49);
    ctx.lineTo(-10, -36);
    ctx.moveTo(10, -49);
    ctx.lineTo(10, -36);
    ctx.stroke();

    // Bracinhos de moletom preto
    ctx.fillStyle = '#141519';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-22, -33, 7, 13, 0.25, 0, Math.PI * 2);
    ctx.ellipse(22, -33, 7, 13, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mãozinhas morenas
    ctx.fillStyle = '#a96f4b';
    ctx.beginPath();
    ctx.arc(-24, -22, 4.5, 0, Math.PI * 2);
    ctx.arc(24, -22, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo preto comprido atrás da cabeça
    ctx.fillStyle = '#111114';
    ctx.beginPath();
    ctx.ellipse(0, -60, 19, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosto moreno
    ctx.fillStyle = '#a96f4b';
    ctx.beginPath();
    ctx.arc(0, -61, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Máscara de SKINCARE no rosto (verde menta clarinha com recorte dos olhos e boca!)
    ctx.fillStyle = 'rgba(167, 243, 208, 0.86)';
    ctx.beginPath();
    ctx.arc(0, -60, 12.2, 0, Math.PI * 2);
    ctx.fill();
    // Recorte natural ao redor dos olhos
    ctx.fillStyle = '#a96f4b';
    ctx.beginPath();
    ctx.ellipse(-5, -63, 3.6, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(5, -63, 3.6, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Olhos expressivos
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5, -63, 1.8, 0, Math.PI * 2);
    ctx.arc(5, -63, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Faixinha rosa de skincare segurando o cabelo preto
    ctx.fillStyle = '#f472b6';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -63, 14.5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f472b6';
    ctx.stroke();
    // Lacinho no topo da faixinha
    ctx.fillStyle = '#ec4899';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-5, -77, 5, 3, -0.3, 0, Math.PI * 2);
    ctx.ellipse(5, -77, 5, 3, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boca animada falando ou sorrindo
    if (talking) {
      const open = 2 + Math.abs(Math.sin(t * 18)) * 3.5;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(0, -54.5, 3.6, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, -56, 4, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.restore();

    // Dica discreta ou balão "Chegou meu skincare!!"
    if (talking) {
      const text = npc.speechText || 'Chegou meu skincare!!';
      const boxW = 166;
      const boxH = 28;
      const bx = -boxW / 2;
      const by = -114;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, by + boxH / 2);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ Clique em mim!', 0, -90);
    }
    ctx.restore();
  }

  drawHouseMessItems(ctx, items, player, t) {
    const canSprite = this.assets.get('messCan');
    const chipsSprite = this.assets.get('messChips');
    const bucketSprite = this.assets.get('messBucket');

    for (const item of items) {
      if (item.collected) continue;
      const near = Math.abs(player.x - item.x) <= 105;
      ctx.save();
      ctx.translate(item.x, item.y);

      // Sombra no piso
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 22, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brilho de destaque quando o Pirulito está perto para limpar com a mãozinha
      if (near) {
        const pulse = 0.65 + Math.sin(t * 10) * 0.35;
        ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, -14, 28, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const sprite = item.kind === 'can' ? canSprite : item.kind === 'chips' ? chipsSprite : bucketSprite;
      if (sprite) {
        const targetW = item.kind === 'bucket' ? 54 : 46;
        const targetH = Math.max(32, Math.min(56, Math.round((sprite.height / sprite.width) * targetW)));
        ctx.drawImage(sprite, -targetW / 2, -targetH + 4, targetW, targetH);
      } else {
        ctx.fillStyle = item.kind === 'can' ? '#ef4444' : item.kind === 'chips' ? '#f59e0b' : '#3b82f6';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-14, -26, 28, 26, 5);
        ctx.fill();
        ctx.stroke();
      }

      if (near) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('✋ Limpar', 0, -52);
        ctx.fillText('✋ Limpar', 0, -52);
      }
      ctx.restore();
    }
  }

  drawSoulGhost(ctx, enemy, t) {
    const alpha = Math.max(0.08, 1 - enemy.effectTimer / 1.85);
    ctx.save();
    ctx.translate(enemy.x, enemy.y - 16);
    ctx.globalAlpha = alpha;

    // Halo brilhante de alma
    const grad = ctx.createRadialGradient(0, -8, 4, 0, -8, 30);
    grad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
    grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -8, 30, 0, Math.PI * 2);
    ctx.fill();

    // Corpinho de fantasminha/alma subindo
    ctx.fillStyle = '#f0f9ff';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -14, 13, Math.PI, 0);
    ctx.lineTo(13, 6);
    ctx.quadraticCurveTo(6, 0, 0, 6);
    ctx.quadraticCurveTo(-6, 0, -13, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Auréola dourada acima da alma
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -32, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Olhinhos fofos
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4.5, -14, 2, 0, Math.PI * 2);
    ctx.arc(4.5, -14, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSpiderRatEnemy(ctx, enemy, t) {
    if (enemy.state === 'soulRising') {
      this.drawSoulGhost(ctx, enemy, t);
      return;
    }
    const facing = enemy.vx >= 0 ? 1 : -1;
    const scuttle = Math.sin(enemy.animPhase * 2.2);

    ctx.translate(enemy.x, enemy.y);
    ctx.scale(facing, 1);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // 8 pernas articuladas de aranha (4 de cada lado em perspectiva)
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.8;
    for (let leg = 0; leg < 4; leg += 1) {
      const lx = -16 + leg * 11;
      const swing = (leg % 2 === 0 ? 1 : -1) * scuttle * 5;
      ctx.beginPath();
      ctx.moveTo(lx, -16);
      ctx.lineTo(lx - 8 + swing, -28);
      ctx.lineTo(lx - 14 + swing, -2);
      ctx.stroke();
    }

    // Rabo rosado de rato
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, -16);
    ctx.quadraticCurveTo(-36, -24 + Math.sin(t * 10) * 5, -42, -10);
    ctx.stroke();

    // Corpo peludo cinza-escuro de Rato-Aranha
    ctx.fillStyle = '#3f3f46';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -18, 22, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orelhas rosadas de rato
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(8, -31, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focinho pontudo + vários olhinhos vermelhos de aranha!
    ctx.fillStyle = '#71717a';
    ctx.beginPath();
    ctx.moveTo(16, -24);
    ctx.lineTo(31, -17);
    ctx.lineTo(16, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(17, -21, 2.3, 0, Math.PI * 2);
    ctx.arc(22, -20, 1.8, 0, Math.PI * 2);
    ctx.arc(19, -17, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBatEnemy(ctx, enemy, t) {
    if (enemy.state === 'soulRising') {
      this.drawSoulGhost(ctx, enemy, t);
      return;
    }
    const flap = Math.sin(t * 18 + enemy.animPhase) * 14;
    ctx.translate(enemy.x, enemy.y);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Asas de morcego batendo
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-22, -18 + flap, -30, -2 + flap * 0.6);
    ctx.quadraticCurveTo(-18, 8, -6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.quadraticCurveTo(22, -18 + flap, 30, -2 + flap * 0.6);
    ctx.quadraticCurveTo(18, 8, 6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Corpo do morcego
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orelhinhas pontudas
    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.lineTo(-9, -17);
    ctx.lineTo(-1, -9);
    ctx.moveTo(6, -7);
    ctx.lineTo(9, -17);
    ctx.lineTo(1, -9);
    ctx.fill();
    ctx.stroke();

    // Olhos amarelos brilhantes + dentinhos
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-3.5, -1, 2.2, 0, Math.PI * 2);
    ctx.arc(3.5, -1, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.lineTo(-1.5, 9);
    ctx.lineTo(0, 5);
    ctx.lineTo(1.5, 9);
    ctx.lineTo(3, 5);
    ctx.fill();
  }

  drawSewerBossBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    const sewerBg = this.assets.get('bossSewer');

    if (sewerBg) {
      ctx.drawImage(sewerBg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, w, h);
    }

    // Canos grandes saindo esgoto animado nas paredes!
    const pipeXs = [190, 480, 770];
    for (let i = 0; i < pipeXs.length; i += 1) {
      const px = pipeXs[i];
      const py = 185 + (i % 2) * 32;

      // Boca do cano industrial
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(px, py, 26, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(px, py, 18, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fluxo animado de líquido verde saindo do cano de esgoto!
      const flowGrad = ctx.createLinearGradient(px, py, px, GROUND_Y + 12);
      flowGrad.addColorStop(0, 'rgba(132, 204, 22, 0.92)');
      flowGrad.addColorStop(1, 'rgba(34, 197, 94, 0.78)');
      ctx.fillStyle = flowGrad;
      ctx.beginPath();
      ctx.moveTo(px - 11, py + 4);
      ctx.quadraticCurveTo(px - 14 + Math.sin(t * 7 + i) * 3, (py + GROUND_Y) * 0.5, px - 16, GROUND_Y + 8);
      ctx.lineTo(px + 16, GROUND_Y + 8);
      ctx.quadraticCurveTo(px + 14 + Math.cos(t * 7 + i) * 3, (py + GROUND_Y) * 0.5, px + 11, py + 4);
      ctx.closePath();
      ctx.fill();

      // Bolhinhas e respingo de esgoto
      for (let b = 0; b < 3; b += 1) {
        const dropY = py + 12 + ((t * 115 + b * 70 + i * 35) % (GROUND_Y - py - 8));
        ctx.fillStyle = 'rgba(217, 249, 157, 0.85)';
        ctx.beginPath();
        ctx.arc(px + Math.sin(dropY * 0.08 + i) * 7, dropY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Calçada de pedra + canaleta de esgoto borbulhando no primeiro plano
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, GROUND_Y - 4, w, 28);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 4);
    ctx.lineTo(w, GROUND_Y - 4);
    ctx.stroke();

    const slimeGrad = ctx.createLinearGradient(0, GROUND_Y + 24, 0, h);
    slimeGrad.addColorStop(0, '#65a30d');
    slimeGrad.addColorStop(1, '#365314');
    ctx.fillStyle = slimeGrad;
    ctx.fillRect(0, GROUND_Y + 24, w, h - (GROUND_Y + 24));

    // Bolhas no canal de esgoto
    for (let i = 0; i < 8; i += 1) {
      const bx = ((i * 130 + t * 28) % (w + 40)) - 20;
      const br = 4 + Math.abs(Math.sin(t * 3 + i)) * 5;
      ctx.fillStyle = 'rgba(217, 249, 157, 0.72)';
      ctx.strokeStyle = '#3f6212';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx, GROUND_Y + 46 + (i % 2) * 16, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  drawSewerCritters(ctx, critters, t) {
    const frogSprite = this.assets.get('sewerFrog');
    const ratSprite = this.assets.get('forestRat');

    for (const c of critters) {
      if (c.kind === 'frog') {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.facing || 1, 1);
        if (frogSprite) {
          const w = 44;
          const h = Math.max(28, Math.min(44, Math.round((frogSprite.height / frogSprite.width) * w)));
          ctx.drawImage(frogSprite, -w / 2, -h + 4, w, h);
        } else {
          ctx.fillStyle = '#22c55e';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -10, 14, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      } else if (c.kind === 'rat' && c.active) {
        const bob = Math.abs(Math.sin(t * 14)) * 2.5;
        ctx.save();
        ctx.translate(c.x, c.y - bob);
        ctx.scale(c.vx >= 0 ? 1 : -1, 1);
        if (ratSprite) {
          const w = 52;
          const h = Math.max(28, Math.min(46, Math.round((ratSprite.height / ratSprite.width) * w)));
          ctx.drawImage(ratSprite, -w / 2, -h + 4, w, h);
        } else {
          ctx.fillStyle = '#6b7280';
          ctx.beginPath();
          ctx.ellipse(0, -10, 16, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  drawBossSpiderRat(ctx, boss, scene) {
    const t = scene.elapsedTime;
    const isHurt = boss.hurtTimer > 0 && Math.floor(boss.hurtTimer * 20) % 2 === 0;
    const deathT = boss.defeated ? boss.deathAnimTimer || 0 : 0;

    ctx.save();
    // Animação de morte: cambaleia, gira tombando e vai sumindo como alma!
    const fallY = boss.defeated ? Math.min(26, deathT * 18) : 0;
    const alpha = boss.defeated ? Math.max(0.15, 1 - deathT / 2.9) : 1;
    ctx.translate(boss.x, boss.y + fallY);
    ctx.globalAlpha = alpha;

    ctx.save();
    ctx.scale(boss.facing || -1, 1);
    if (boss.defeated) {
      ctx.rotate(Math.min(Math.PI * 0.48, deathT * 1.4));
    }

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // 8 pernonas articuladas de aranha gigante
    ctx.strokeStyle = isHurt ? '#fca5a5' : '#0f172a';
    ctx.lineWidth = 4.5;
    for (let leg = 0; leg < 4; leg += 1) {
      const lx = -26 + leg * 17;
      const swing = Math.sin(boss.animPhase * 1.8 + leg * 1.5) * 9;
      ctx.beginPath();
      ctx.moveTo(lx, -34);
      ctx.lineTo(lx - 14 + swing, -62);
      ctx.lineTo(lx - 24 + swing, -2);
      ctx.stroke();
    }

    // Rabo gigante rosado
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-34, -34);
    ctx.quadraticCurveTo(-58, -54 + Math.sin(t * 9) * 8, -70, -24);
    ctx.stroke();

    // Corpo monstruoso de Rato-Aranha
    ctx.fillStyle = isHurt ? '#ef4444' : '#3f3f46';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -38, 38, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barriguinha mais clara + marca de ampulheta vermelha de aranha
    ctx.fillStyle = '#52525b';
    ctx.beginPath();
    ctx.ellipse(6, -32, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-14, -48);
    ctx.lineTo(-4, -48);
    ctx.lineTo(-9, -40);
    ctx.lineTo(-4, -32);
    ctx.lineTo(-14, -32);
    ctx.lineTo(-9, -40);
    ctx.closePath();
    ctx.fill();

    // Orelhas grandes de rato
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(14, -64, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça + focinho pontudo
    ctx.fillStyle = isHurt ? '#fca5a5' : '#71717a';
    ctx.beginPath();
    ctx.moveTo(26, -52);
    ctx.lineTo(54, -38);
    ctx.lineTo(26, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Múltiplos olhos vermelhos (ou X quando derrotado!)
    if (boss.defeated) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(24, -46);
      ctx.lineTo(34, -36);
      ctx.moveTo(34, -46);
      ctx.lineTo(24, -36);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(28, -44, 4, 0, Math.PI * 2);
      ctx.arc(36, -42, 3, 0, Math.PI * 2);
      ctx.arc(31, -37, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boca do Chefão Rato-Aranha com Lip-Sync ao falar
    const ratBossTalking = boss.speechTimer > 0 || (boss.introTimer > 0 && scene.isVoicePlaying) || (boss.defeated && scene.isVoicePlaying);
    if (ratBossTalking) {
      const open = scene.isVoicePlaying
        ? 1.2 + (scene.voiceMouthLevel || 0) * 5.2
        : 1.8 + Math.abs(Math.sin((scene.elapsedTime || 0) * 19)) * 4.0;
      ctx.fillStyle = '#450a0a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(38, -32, 6, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Dentinhos de rato
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(36, -32 - open + 0.5, 2.2, 3.2);
      ctx.fillRect(39, -32 - open + 0.5, 2.2, 3.2);
    }

    ctx.restore();

    // Balão de fala (incluindo "Tchau Pirulito seu safado!!" ao morrer!)
    if (boss.speechText && (boss.introTimer > 0 || boss.hurtTimer > 0 || boss.defeated)) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.font = 'bold 13px sans-serif';
      const textWidth = ctx.measureText(boss.speechText).width;
      const boxW = Math.min(this.width - 36, Math.max(195, textWidth + 28));
      const boxH = 34;
      const clampedX = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, boss.x));
      const boxY = -126;

      ctx.fillStyle = boss.defeated ? '#fef08a' : '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(clampedX - boss.x - boxW / 2, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(boss.speechText, clampedX - boss.x, boxY + boxH / 2, boxW - 18);
      ctx.restore();
    }

    ctx.restore();
  }

  drawMilenaRescue(ctx, milena, t) {
    if (!milena) return;
    const isTied = milena.state === 'tied';
    const isBreaking = milena.state === 'breakingRopes';
    const isRunning = milena.state === 'runningToKiss';
    const isKissing = milena.state === 'kissing';
    const shake = isBreaking ? Math.sin(t * 42) * 3.5 : 0;
    const walkBob = isRunning ? Math.abs(Math.sin(milena.walkCycle)) * 4 : 0;

    // Pedaços de corda voando após arrebentar
    for (const rp of milena.ropePieces || []) {
      ctx.save();
      ctx.translate(rp.x, rp.y);
      ctx.rotate(rp.rot);
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(milena.x + shake, milena.y - walkBob);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 2 + walkBob, 22, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas (calça jeans da Milena)
    ctx.fillStyle = '#3b5878';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    const stride = isRunning ? Math.sin(milena.walkCycle) * 7 : 0;
    ctx.beginPath();
    ctx.roundRect(-10 + stride * 0.4, -26, 8, 26, 4);
    ctx.roundRect(2 - stride * 0.4, -26, 8, 26, 4);
    ctx.fill();
    ctx.stroke();

    // Camiseta branca da Milena ("BEM")
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.roundRect(-13, -56, 26, 32, 7);
    ctx.fill();
    ctx.stroke();

    // Braços (juntos no tronco se amarrada, ou abertos/abraçando se solta)
    ctx.fillStyle = '#d99e77';
    if (isTied || isBreaking) {
      ctx.beginPath();
      ctx.roundRect(-16, -50, 7, 22, 3);
      ctx.roundRect(9, -50, 7, 22, 3);
      ctx.fill();
      ctx.stroke();

      // Cordas amarrando a Milena!
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 4;
      for (let r = 0; r < 3; r += 1) {
        const ry = -46 + r * 9;
        ctx.beginPath();
        ctx.moveTo(-17, ry);
        ctx.lineTo(17, ry + (r % 2 === 0 ? 2 : -2));
        ctx.stroke();
      }
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-17, -48, 34, 22);
    } else {
      ctx.beginPath();
      ctx.roundRect(-19, -52, 8, 20, 4);
      ctx.roundRect(11, -52, 8, 20, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Cabeça da Milena (cabelo preto preso atrás, óculos gatinho)
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-6, -68, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d99e77';
    ctx.beginPath();
    ctx.arc(0, -68, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Franja/cabelo preto
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, -71, 13, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Óculos estilo gatinho da Milena
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -72, 8.5, 6, 2);
    ctx.roundRect(1.5, -72, 8.5, 6, 2);
    ctx.stroke();

    // Expressão (biquinho de beijo quando beija o Pirulito!)
    if (isKissing) {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(4, -61, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -63, 4, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Balão de fala da Milena
    if (milena.speechText) {
      ctx.font = 'bold 11.5px sans-serif';
      const tw = ctx.measureText(milena.speechText).width;
      const bw = Math.max(120, tw + 22);
      const bh = 26;
      ctx.fillStyle = isKissing ? '#ffe4e6' : '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -114, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(milena.speechText, 0, -101);
    }

    ctx.restore();
  }

  // =========================================================================
  // BAR MAZOLA (FACHADA + INTERIOR + NPC FERNANDO + PRATELEIRAS 1ª PESSOA)
  // + MOCHILA EM 1ª PESSOA COM PREVIEW DO PIRULITO E 2 SLOTS LIVRES
  // =========================================================================

  drawBarMazolaFacade(ctx, bar, player, t) {
    const facade = this.assets.get('barMazolaFacade');
    const near = Math.abs(player.x - bar.doorX) <= 72;

    ctx.save();
    // Alinhado exatamente na linha da calçada (y = GROUND_Y - 36 = 410)
    ctx.translate(bar.x, GROUND_Y - 36);

    if (facade) {
      const targetW = 290;
      const targetH = Math.max(195, Math.min(255, Math.round((facade.height / facade.width) * targetW)));
      ctx.drawImage(facade, -targetW / 2, -targetH + 6, targetW, targetH);
    } else {
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.fillRect(-115, -195, 230, 195);
      ctx.strokeRect(-115, -195, 230, 195);
      // Porta aberta mostrando mesinhas e balcão dentro
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-44, -108, 88, 108);
      ctx.strokeRect(-44, -108, 88, 108);
      // Letreiro MAZOLA
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-75, -182, 150, 34);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAZOLA', 0, -158);
    }

    // Dica flutuante para entrar com seta para cima
    const bob = Math.sin(t * 6) * 3;
    ctx.fillStyle = near ? '#fef08a' : 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    const bw = near ? 196 : 124;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -238 + bob, bw, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(near ? '⬆️ Entrar no Bar Mazola!' : '🍺 BAR MAZOLA', 0, -224 + bob);

    ctx.restore();
  }

  drawBarMazolaInterior(ctx, scene) {
    const w = Math.max(960, this.width);
    const h = this.height;
    const t = scene.elapsedTime;
    const bg = this.assets.get('barMazolaInterior');
    const px = scene.player.x;

    if (bg) {
      ctx.drawImage(bg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, GROUND_Y - 6, w, h - GROUND_Y + 6);
    }

    const barSeason = scene.stageConfig?.season || 'normal';
    const isHalloweenBar = barSeason === 'halloween';
    const isChristmasBar = barSeason === 'natal';
    const isNightBar = scene.timeOfDay === 'night' && !isHalloweenBar;

    // Iluminação ambiente do Bar do Mazola (Dia claro vs Noite aconchegante vs Halloween vs Natal)
    ctx.save();
    if (isHalloweenBar) {
      ctx.fillStyle = 'rgba(46, 16, 101, 0.28)';
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.45, w * 0.65);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.14)');
      glow.addColorStop(1, 'rgba(15, 23, 42, 0.28)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    } else if (isNightBar) {
      ctx.fillStyle = 'rgba(10, 18, 42, 0.34)';
      ctx.fillRect(0, 0, w, h);
      // Cones de luz quente das luminárias pendentes sobre os balcões
      for (const lx of [245, 555, 750]) {
        const lamp = ctx.createRadialGradient(lx, 120, 12, lx, 260, 210);
        lamp.addColorStop(0, 'rgba(253, 224, 71, 0.22)');
        lamp.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = lamp;
        ctx.fillRect(lx - 210, 80, 420, 320);
      }
    } else if (isChristmasBar) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.07)';
      ctx.fillRect(0, 0, w, h);
    } else {
      // Ambiente de Dia: claridade natural suave entrando pela porta à esquerda
      const sun = ctx.createLinearGradient(0, 80, 340, 360);
      sun.addColorStop(0, 'rgba(254, 249, 195, 0.22)');
      sun.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, 360, h);
    }
    ctx.restore();

    // Decoração de HALLOWEEN no interior do Bar do Mazola
    if (isHalloweenBar) {
      ctx.save();
      // Teias de aranha nos cantos superiores
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 1.6;
      for (const side of [0, 1]) {
        const cx = side === 0 ? 0 : w;
        const dir = side === 0 ? 1 : -1;
        for (let r = 24; r <= 96; r += 24) {
          ctx.beginPath();
          ctx.arc(cx, 0, r, side === 0 ? 0 : Math.PI * 0.5, side === 0 ? Math.PI * 0.5 : Math.PI);
          ctx.stroke();
        }
        for (let a = 15; a <= 75; a += 20) {
          const rad = (a * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(cx, 0);
          ctx.lineTo(cx + dir * Math.cos(rad) * 105, Math.sin(rad) * 105);
          ctx.stroke();
        }
      }
      // Cordão de bandeirinhas laranja/preto/roxo no teto + morcegos
      const hColors = ['#f97316', '#1e1b4b', '#a855f7'];
      for (let bx = 40; bx < w - 40; bx += 38) {
        ctx.fillStyle = hColors[Math.floor(bx / 38) % hColors.length];
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bx - 12, 18);
        ctx.lineTo(bx + 12, 18);
        ctx.lineTo(bx, 38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      for (let bi = 0; bi < 4; bi += 1) {
        const bx = 130 + bi * 225;
        const by = 52 + Math.sin(t * 4 + bi) * 5;
        ctx.fillText('🦇', bx, by);
      }
      // Abóboras Jack-o'-Lantern brilhando nos cantos/balcões
      for (const pxPos of [205, 495, 680]) {
        const flick = 0.25 + Math.abs(Math.sin(t * 9 + pxPos)) * 0.2;
        ctx.fillStyle = `rgba(249, 115, 22, ${flick})`;
        ctx.beginPath();
        ctx.arc(pxPos, GROUND_Y - 14, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '24px sans-serif';
        ctx.fillText('🎃', pxPos, GROUND_Y - 6);
      }
      ctx.restore();
    }

    // Decoração de NATAL no interior do Bar do Mazola
    if (isChristmasBar) {
      ctx.save();
      // Guirlandas verdes + pisca-pisca colorido no teto
      const lights = ['#ef4444', '#facc15', '#22c55e', '#38bdf8'];
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let gx = 0; gx < w; gx += 160) {
        ctx.moveTo(gx, 14);
        ctx.quadraticCurveTo(gx + 80, 44, gx + 160, 14);
      }
      ctx.stroke();
      for (let lx = 24; lx < w - 20; lx += 34) {
        const phase = (lx % 160) / 160;
        const ly = 14 + 4 * 15 * phase * (1 - phase);
        const col = lights[(Math.floor(lx / 34) + Math.floor(t * 3)) % lights.length];
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(lx, ly + 4, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Árvore de Natal iluminada + presentes no canto esquerdo-centro
      const tx = 205;
      ctx.fillStyle = '#166534';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 96);
      ctx.lineTo(tx - 26, GROUND_Y - 42);
      ctx.lineTo(tx + 26, GROUND_Y - 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 68);
      ctx.lineTo(tx - 32, GROUND_Y - 10);
      ctx.lineTo(tx + 32, GROUND_Y - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⭐', tx, GROUND_Y - 96);
      ctx.fillText('🎁', tx - 18, GROUND_Y - 2);
      ctx.fillText('🎁', tx + 20, GROUND_Y - 2);
      // Meias natalinas penduradas
      ctx.font = '20px sans-serif';
      ctx.fillText('🧦', 495, 58);
      ctx.fillText('🧦', 665, 58);
      ctx.restore();
    }

    // Faixa de piso limpa para caminhada
    ctx.fillStyle = 'rgba(20, 12, 6, 0.25)';
    ctx.fillRect(0, GROUND_Y - 4, w, h - GROUND_Y + 4);

    // TV de LED pendurada atrás sobre as prateleiras centrais (vídeo YouTube alinhado dentro da moldura)
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(372, 0);
    ctx.lineTo(372, 106);
    ctx.moveTo(448, 0);
    ctx.lineTo(448, 106);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(340, 104, 140, 84, 7);
    ctx.fill();
    ctx.stroke();

    // Área da tela + LED verde indicador de ligada
    ctx.fillStyle = '#020617';
    ctx.fillRect(346, 110, 128, 70);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(471, 184, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Dicas contextuais nos 3 balcões + Pinga da Caveira + porta de saída (abaixo da TV de LED!)
    const zones = [
      { x: 64, label: '✋ / ⬆️ Sair do Bar', active: px < 115, color: '#fca5a5' },
      { x: 224, label: '✋ Coxinha & Coca', active: px > 190 && px <= 295, color: '#fde047' },
      { x: 334, label: '✋ ☠️ Pinga', active: px > 295 && px <= 348, color: '#fb923c', compact: true },
      { x: 555, label: '✋ Balcão 2: Roupas & Poções', active: px > 455 && px <= 655, color: '#7dd3fc' },
      { x: 715, label: '✋ Balcão 3: Armas', active: px > 655 && px <= 775, color: '#86efac' }
    ];

    // Garrafa preta com símbolo de caveira (☠️) + copinho de pinga em cima do Balcão 1!
    ctx.save();
    ctx.translate(322, 326);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    // Garrafa preta
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-8, -26, 16, 26, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-3.5, -36, 7, 11);
    ctx.strokeRect(-3.5, -36, 7, 11);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-4, -38, 8, 3.5);
    // Rótulo branco com caveira
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-6.5, -18, 13, 12);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☠', 0, -9);
    // Copinho de pinga de vidro ao lado
    ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.fillRect(12, -12, 9, 12);
    ctx.strokeRect(12, -12, 9, 12);
    ctx.restore();

    for (const z of zones) {
      const bob = z.active ? Math.sin(t * 7) * 3 : 0;
      ctx.save();
      ctx.font = 'bold 11.5px sans-serif';
      const tw = ctx.measureText(z.label).width;
      const bw = Math.max(z.compact ? 82 : 115, tw + 18);
      ctx.fillStyle = z.active ? z.color : 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(z.x - bw / 2, 214 + bob, bw, 26, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = z.active ? OUTLINE : '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(z.label, z.x, 227 + bob);
      ctx.restore();
    }

    // Placa BAR MAZOLA no topo interno (adaptada ao clima/tema da fase)
    const signText = isHalloweenBar
      ? '🎃 BAR MAZOLA — HALLOWEEN 👻'
      : isChristmasBar
        ? '🎄 BAR MAZOLA — FELIZ NATAL! 🎅'
        : isNightBar
          ? '🌙 BAR MAZOLA — Noite'
          : '🍺 BAR MAZOLA — Bem-vindo!';
    ctx.save();
    ctx.fillStyle = isHalloweenBar ? 'rgba(46, 16, 101, 0.9)' : isChristmasBar ? 'rgba(127, 29, 29, 0.9)' : 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = isHalloweenBar ? '#f97316' : isChristmasBar ? '#4ade80' : '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 140, 64, 280, 32, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(signText, w / 2, 80);
    ctx.restore();
  }

  drawBarTrucoTable(ctx, scene) {
    const tx = 495;
    const ty = 446;
    const seatsCount = Number(scene.trucoSeatsCount) || 0;
    const near = Math.abs((scene.player?.x || 0) - tx) <= 56;
    ctx.save();
    ctx.translate(tx, ty);

    // Helper para desenhar banqueta de madeira em 3D (pernas + aro + assento cilíndrico com brilho)
    const drawStool3D = (sx, sy, scale = 1) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(scale, scale);

      // Sombra da banqueta no chão
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(2, 11, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3 pernas de madeira em perspectiva
      ctx.strokeStyle = '#3b1605';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -2);
      ctx.lineTo(-10, 10);
      ctx.moveTo(7, -2);
      ctx.lineTo(10, 10);
      ctx.moveTo(0, -1);
      ctx.lineTo(0, 12);
      ctx.stroke();

      // Iluminação nas pernas
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7, -2);
      ctx.lineTo(-9.5, 9.5);
      ctx.moveTo(0, -1);
      ctx.lineTo(0, 11.5);
      ctx.stroke();

      // Aro/travessa de apoio dos pés
      ctx.strokeStyle = '#5c260a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 6, 8.5, 2.6, 0, 0, Math.PI);
      ctx.stroke();

      // Espessura lateral 3D do assento cilíndrico
      const seatSideGrad = ctx.createLinearGradient(-12, 0, 12, 0);
      seatSideGrad.addColorStop(0, '#451a03');
      seatSideGrad.addColorStop(0.35, '#92400e');
      seatSideGrad.addColorStop(0.7, '#78350f');
      seatSideGrad.addColorStop(1, '#3b1605');
      ctx.fillStyle = seatSideGrad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -1, 12, 5.5, 0, 0, Math.PI);
      ctx.lineTo(-12, -5.5);
      ctx.ellipse(0, -5.5, 12, 5.5, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Topo do assento iluminado
      const seatTopGrad = ctx.createRadialGradient(-3, -7, 1, 0, -5.5, 13);
      seatTopGrad.addColorStop(0, '#d97706');
      seatTopGrad.addColorStop(0.6, '#b45309');
      seatTopGrad.addColorStop(1, '#78350f');
      ctx.fillStyle = seatTopGrad;
      ctx.beginPath();
      ctx.ellipse(0, -5.5, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Reflexo de verniz no topo
      ctx.fillStyle = 'rgba(255, 251, 235, 0.25)';
      ctx.beginPath();
      ctx.ellipse(-3.5, -7, 5, 1.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // 1. Sombra principal projetada no piso (suave e profunda)
    const floorShadow = ctx.createRadialGradient(3, 18, 8, 3, 18, 76);
    floorShadow.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
    floorShadow.addColorStop(0.65, 'rgba(0, 0, 0, 0.26)');
    floorShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorShadow;
    ctx.beginPath();
    ctx.ellipse(3, 18, 76, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Banquetas traseiras (em perspectiva, ligeiramente menores atrás da mesa)
    drawStool3D(-56, -12, 0.9);
    drawStool3D(56, -12, 0.9);

    // 3. Base e Pedestal Central Torneado em 3D
    // Garras/pés da base no chão
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    const baseFootGrad = ctx.createLinearGradient(-26, 12, 26, 22);
    baseFootGrad.addColorStop(0, '#78350f');
    baseFootGrad.addColorStop(0.5, '#451a03');
    baseFootGrad.addColorStop(1, '#290f02');
    ctx.fillStyle = baseFootGrad;
    ctx.beginPath();
    ctx.ellipse(0, 17, 26, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Anel superior da base
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, 14.5, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Coluna central cilíndrica com sombreamento 3D
    const colGrad = ctx.createLinearGradient(-11, 0, 11, 0);
    colGrad.addColorStop(0, '#3b1605');
    colGrad.addColorStop(0.3, '#b45309');
    colGrad.addColorStop(0.55, '#78350f');
    colGrad.addColorStop(1, '#290f02');
    ctx.fillStyle = colGrad;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-11, 14);
    ctx.quadraticCurveTo(0, 18, 11, 14);
    ctx.lineTo(10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Detalhe torneado no meio da coluna
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.ellipse(0, 4, 12.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Tampo da Mesa em 3D (Borda Lateral Extrudada + Tampo Superior + Feltro em Baixo-Relevo)
    const rx = 56;
    const ry = 23;
    const topY = -20;
    const rimDepth = 9;

    // Borda lateral extrudada (dá espessura 3D real ao tampo)
    const rimGrad = ctx.createLinearGradient(-rx, topY, rx, topY);
    rimGrad.addColorStop(0, '#3b1605');
    rimGrad.addColorStop(0.22, '#92400e');
    rimGrad.addColorStop(0.5, '#78350f');
    rimGrad.addColorStop(0.82, '#5c260a');
    rimGrad.addColorStop(1, '#290f02');
    ctx.fillStyle = rimGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, topY + rimDepth, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(-rx, topY);
    ctx.ellipse(0, topY, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Friso brilhante na quina inferior da borda
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, topY + rimDepth - 1.5, rx - 1.5, ry - 1, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();

    // Superfície superior do aro de madeira (envernizada)
    const woodTopGrad = ctx.createRadialGradient(-14, topY - 8, 6, 0, topY, rx + 4);
    woodTopGrad.addColorStop(0, '#d97706');
    woodTopGrad.addColorStop(0.55, '#92400e');
    woodTopGrad.addColorStop(1, '#5c260a');
    ctx.fillStyle = woodTopGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Reflexo especular na borda superior traseira da madeira
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, topY + 1, rx - 3, ry - 2, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Feltro verde em baixo-relevo (com profundidade interna)
    const feltRx = 46;
    const feltRy = 17.5;
    const feltY = topY + 0.5;
    const feltGrad = ctx.createRadialGradient(-6, feltY - 3, 4, 0, feltY, feltRx);
    feltGrad.addColorStop(0, '#22c55e');
    feltGrad.addColorStop(0.58, '#15803d');
    feltGrad.addColorStop(1, '#0f5132');
    ctx.fillStyle = feltGrad;
    ctx.beginPath();
    ctx.ellipse(0, feltY, feltRx, feltRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sombra interna no arco superior do feltro (simula rebaixo 3D)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, feltY, feltRx, feltRy, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, feltY + 3, feltRx, feltRy, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Linha dourada fina decorativa no feltro
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, feltY, feltRx - 4, feltRy - 2.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 5. Objetos 3D sobre o feltro: Baralho empilhado + 2 Cartas em perspectiva + Copo de cerveja
    // Maço de baralho empilhado (espessura 3D branca + verso vermelho)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.roundRect(-25, feltY - 5, 13, 12, 2);
    ctx.fill();
    // Lateral da pilha de cartas
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-26, feltY - 7, 12, 12, 2);
    ctx.fill();
    ctx.stroke();
    // Carta do topo (verso vermelho)
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-26, feltY - 10, 12, 11, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-24, feltY - 8.5, 8, 8);

    // Carta 1 aberta (4♣ Zap!) inclinada com sombra projetada
    ctx.save();
    ctx.translate(-3, feltY - 1);
    ctx.rotate(-0.18);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.roundRect(-4.5, -5.5, 12, 14, 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-6, -7, 12, 14, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♣', 0, 0.5);
    ctx.restore();

    // Carta 2 aberta (7♥) inclinada sobreposta
    ctx.save();
    ctx.translate(10, feltY + 1);
    ctx.rotate(0.22);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.roundRect(-4.5, -5.5, 12, 14, 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-6, -7, 12, 14, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♥', 0, 0.5);
    ctx.restore();

    // Copo americano de cerveja em 3D na beirada direita da mesa
    ctx.save();
    ctx.translate(29, feltY - 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(1.5, 2, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    const beerGrad = ctx.createLinearGradient(-4, -10, 4, -10);
    beerGrad.addColorStop(0, '#b45309');
    beerGrad.addColorStop(0.4, '#facc15');
    beerGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = beerGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.lineTo(-3, 1.5);
    ctx.quadraticCurveTo(0, 3, 3, 1.5);
    ctx.lineTo(4, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Espuma do chope no topo
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.ellipse(0, -9, 4.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. Banquetas dianteiras (na frente da mesa, levemente maiores pela perspectiva 3D)
    drawStool3D(-30, 14, 1.05);
    drawStool3D(30, 14, 1.05);

    // 7. Plaquinha interativa acima da mesa
    const bob = Math.sin((scene.elapsedTime || 0) * 4.2) * 2.5;
    const label = near ? `✋ Q • 🃏 TRUCO (${seatsCount}/4)` : `🃏 TRUCO (${seatsCount}/4)`;
    const plateW = near ? 156 : 118;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-plateW * 0.5 + 2, -64 + bob, plateW, 22, 9);
    ctx.fill();
    ctx.fillStyle = seatsCount > 0 || near ? 'rgba(22, 101, 52, 0.95)' : 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = seatsCount > 0 || near ? '#4ade80' : '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-plateW * 0.5, -66 + bob, plateW, 22, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -55 + bob);
    ctx.restore();
  }

  drawFernandoNpc(ctx, fernando, t, portraitMode = false, fixedQuote = null, scene = null) {
    if (!fernando && !portraitMode) return;
    const talking = !portraitMode && fernando && fernando.speechTimer > 0;
    const x = portraitMode ? 0 : fernando.x;
    const y = portraitMode ? 0 : fernando.y;

    ctx.save();
    ctx.translate(x, y);
    if (!portraitMode) {
      // Sombra no chão
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Calça jeans + tênis preto
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(-11, -30, 9, 28, 4);
    ctx.roundRect(2, -30, 9, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(7, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Camiseta branca
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-14, -62, 28, 34, 7);
    ctx.fill();
    ctx.stroke();

    // Braços (pele clara)
    ctx.fillStyle = '#f6cfb2';
    ctx.beginPath();
    ctx.roundRect(-21, -57, 8, 24, 4);
    ctx.roundRect(13, -57, 8, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Cabeça (pele clara)
    ctx.fillStyle = '#f6cfb2';
    ctx.beginPath();
    ctx.arc(0, -76, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelos curtos castanho escuro
    ctx.fillStyle = '#3b2416';
    ctx.beginPath();
    ctx.arc(0, -79, 15.2, Math.PI * 0.96, Math.PI * 2.04);
    ctx.quadraticCurveTo(8, -94, 15, -83);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olhos castanhos
    ctx.fillStyle = '#5c3317';
    ctx.beginPath();
    ctx.arc(-5, -77, 2.3, 0, Math.PI * 2);
    ctx.arc(5, -77, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Boca animada com Lip-Sync real sincronizada com a fala do Fernando
    if (talking) {
      const open =
        scene && scene.isVoicePlaying
          ? 0.9 + (scene.voiceMouthLevel || 0) * 5.2
          : 1.4 + Math.abs(Math.sin(t * 18)) * 3.2;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(0, -68.5, 3.6, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -70, 4.5, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // Etiqueta / Balão do Fernando
    const quote = fixedQuote || (talking ? fernando.speechText : null);
    if (quote) {
      ctx.font = 'bold 12px sans-serif';
      const tw = ctx.measureText(quote).width;
      const bw = Math.max(132, tw + 24);
      const bh = 28;
      const bx = portraitMode ? -bw - 14 : -bw / 2;
      const by = portraitMode ? -94 : -124;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(quote, bx + bw / 2, by + bh / 2);
    } else if (!portraitMode) {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Fernando (Clique!)', 0, -98);
    }
    ctx.restore();
  }

  drawBarMazolaShelfFirstPerson(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const shelf = scene.barMazola.shelfMode;
    const items = scene.shopItems || [];
    const cursor = scene.barMazola.shelfCursor || 0;
    const coins = scene.capybaraCoins || 0;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 26, 0.86)';
    ctx.fillRect(0, 0, w, h);

    // Moldura de prateleira em 1ª pessoa
    const panelW = Math.min(820, w - 50);
    const panelH = Math.min(430, h - 70);
    const px = (w - panelW) / 2;
    const py = (h - panelH) / 2 + 12;

    const woodGrad = ctx.createLinearGradient(px, py, px, py + panelH);
    woodGrad.addColorStop(0, '#5c3317');
    woodGrad.addColorStop(1, '#3b1e0a');
    ctx.fillStyle = woodGrad;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(px, py, panelW, panelH, 18);
    ctx.fill();
    ctx.stroke();

    // Cabeçalho da prateleira + Saldo de Moedas Capivara
    const title = shelf === 2 ? '🍺 BALCÃO 2 — ROUPAS, HEINEKEN & CHOCOLATE' : '🔫 BALCÃO 3 — ARMAS & SALGADINHO DO NATO';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, px + 24, py + 36);

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px + panelW - 195, py + 14, 172, 32, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🪙 Moedas: ${coins}`, px + panelW - 109, py + 35);

    // Tábua de madeira da prateleira
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 24, py + 258, panelW - 210, 14);
    ctx.strokeStyle = OUTLINE;
    ctx.strokeRect(px + 24, py + 258, panelW - 210, 14);

    // Cards dos produtos na prateleira (grade automática: 6x2 para 11-12 itens, 5x2 para 9-10, 4x2 para 3-8!)
    const isGrid = items.length > 2;
    const isCompact6 = items.length > 10;
    const cols = isCompact6 ? 6 : items.length > 8 ? 5 : isGrid ? 4 : 2;
    const cardW = isCompact6 ? 104 : items.length > 8 ? 124 : isGrid ? 152 : 240;
    const cardH = isGrid ? 140 : 190;
    const gapX = isCompact6 ? 8 : items.length > 8 ? 10 : isGrid ? 12 : 26;
    const gapY = 12;
    items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = px + (isGrid ? 24 : 44) + col * (cardW + gapX);
      const cy = py + (isGrid ? 60 : 72) + row * (cardH + gapY);
      const selected = idx === cursor;
      const canAfford = coins >= item.price;

      ctx.fillStyle = selected ? 'rgba(250, 204, 21, 0.22)' : 'rgba(15, 23, 42, 0.78)';
      ctx.strokeStyle = selected ? '#facc15' : '#94a3b8';
      ctx.lineWidth = selected ? 3.5 : 1.8;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      const spr = this.assets.get(item.spriteKey);
      const imgMaxW = isGrid ? 66 : 96;
      const imgMaxH = isGrid ? 62 : 92;
      if (spr) {
        const sw = imgMaxW;
        const sh = Math.min(imgMaxH, Math.round((spr.height / spr.width) * sw));
        ctx.drawImage(spr, cx + cardW / 2 - sw / 2, cy + 8 + (imgMaxH - sh) / 2, sw, sh);
      } else {
        ctx.font = isGrid ? '34px sans-serif' : '46px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.icon, cx + cardW / 2, cy + (isGrid ? 52 : 72));
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = isGrid ? 'bold 11.5px sans-serif' : 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, cx + cardW / 2, cy + (isGrid ? 88 : 124));

      ctx.fillStyle = '#cbd5e1';
      ctx.font = isGrid ? '10.5px sans-serif' : '12px sans-serif';
      ctx.fillText(item.desc, cx + cardW / 2, cy + (isGrid ? 105 : 144));

      ctx.fillStyle = canAfford ? '#86efac' : '#fca5a5';
      ctx.font = isGrid ? 'bold 11.5px sans-serif' : 'bold 14px sans-serif';
      ctx.fillText(`🪙 ${item.price} Moedas`, cx + cardW / 2, cy + (isGrid ? 126 : 170));

      this.firstPersonRects.push({ x: cx, y: cy, w: cardW, h: cardH, action: 'buy', item, index: idx });
    });

    // Botão Voltar ao Bar (Porrete)
    const closeRect = { x: px + 26, y: py + panelH - 54, w: 170, h: 36, action: 'close' };
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏏 Voltar ao Bar (E)', closeRect.x + closeRect.w / 2, closeRect.y + 22);
    this.firstPersonRects.push(closeRect);

    // Desenho do NPC Fernando no canto inferior direito (SEM ÁUDIO, só balãozinho!)
    ctx.save();
    ctx.translate(px + panelW - 76, py + panelH - 22);
    const quote = shelf === 2 ? 'Oque vamos comprar hoje!!' : 'Quer um trabuco??';
    this.drawFernandoNpc(ctx, null, scene.elapsedTime, true, quote);
    ctx.restore();

    // Legenda de comandos no rodapé
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('⬅️➡️ Navegar • ✋ (Q / Y / Clique) Comprar • 🏏 (E / X) Voltar ao Bar', px + 210, py + panelH - 32);

    ctx.restore();
  }

  drawBackpackFirstPerson(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const entries = scene.backpackEntries || [];
    const cursor = scene.backpackUi.cursorIndex || 0;
    const selectedSlot = scene.backpackUi.selectedSlot;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 26, 0.88)';
    ctx.fillRect(0, 0, w, h);

    const panelW = Math.min(890, w - 34);
    const panelH = Math.min(455, h - 55);
    const px = (w - panelW) / 2;
    const py = (h - panelH) / 2 + 12;

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(px, py, panelW, panelH, 18);
    ctx.fill();
    ctx.stroke();

    // Título da Mochila
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🎒 MOCHILA DO PIRULITO (1ª Pessoa)', px + 22, py + 32);

    // ===== COLUNA ESQUERDA: 3 Prateleiras (Alimentos/Poções, Vestuário, Armas) =====
    const shelfX = px + 20;
    const shelfW = 470;
    const sections = [
      { key: 'consumable', title: '🧪 Alimentos / Poções (usa e consome)', y: py + 50, h: 102 },
      { key: 'clothing', title: '🧢 Vestuário (veste no Pirulito)', y: py + 162, h: 102 },
      { key: 'weapon', title: selectedSlot !== null ? `🔫 Armas — Escolha para o Botão ${selectedSlot + 1}!` : '🔫 Armas (equipar nos 2 botões livres)', y: py + 274, h: 118 }
    ];

    for (const sec of sections) {
      const highlightWeapons = sec.key === 'weapon' && selectedSlot !== null;
      ctx.fillStyle = highlightWeapons ? 'rgba(250, 204, 21, 0.16)' : 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = highlightWeapons ? '#facc15' : '#475569';
      ctx.lineWidth = highlightWeapons ? 3 : 1.8;
      ctx.beginPath();
      ctx.roundRect(shelfX, sec.y, shelfW, sec.h, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = highlightWeapons ? '#fde047' : '#e2e8f0';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(sec.title, shelfX + 12, sec.y + 18);

      const secEntries = entries
        .map((e, idx) => ({ e, idx }))
        .filter(({ e }) => e.type === 'item' && e.item.category === sec.key);

      if (secEntries.length === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = 'italic 12px sans-serif';
        ctx.fillText('Nenhum item nesta prateleira ainda...', shelfX + 14, sec.y + 56);
      } else {
        const count = secEntries.length;
        const slotGap = 6;
        const iw = Math.min(104, Math.floor((shelfW - 24 - slotGap * (count - 1)) / Math.max(1, count)));
        secEntries.forEach(({ e, idx }, pos) => {
          const ix = shelfX + 12 + pos * (iw + slotGap);
          const iy = sec.y + 26;
          const ih = sec.h - 34;
          const isCur = idx === cursor;

          ctx.fillStyle = isCur ? 'rgba(250, 204, 21, 0.25)' : 'rgba(30, 41, 59, 0.9)';
          ctx.strokeStyle = isCur ? '#facc15' : '#64748b';
          ctx.lineWidth = isCur ? 3 : 1.6;
          ctx.beginPath();
          ctx.roundRect(ix, iy, iw, ih, 10);
          ctx.fill();
          ctx.stroke();

          const spr = this.assets.get(e.item.spriteKey);
          if (spr) {
            const sw = Math.min(44, iw - 14);
            const sh = Math.min(34, Math.round((spr.height / spr.width) * sw));
            ctx.drawImage(spr, ix + iw / 2 - sw / 2, iy + 4, sw, sh);
          } else {
            ctx.font = '22px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(e.item.icon, ix + iw / 2, iy + 28);
          }

          ctx.fillStyle = '#ffffff';
          ctx.font = iw < 80 ? 'bold 9px sans-serif' : 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(e.item.name.slice(0, iw < 80 ? 11 : 14), ix + iw / 2, iy + ih - 18);

          const badgeText =
            e.item.category === 'consumable'
              ? `x${e.qty}`
              : e.item.category === 'clothing'
                ? e.equipped
                  ? '✔ Vestido'
                  : 'Vestir'
                : e.infinite
                  ? '∞ Infinito'
                  : `${e.ammo} balas`;
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(badgeText, ix + iw / 2, iy + ih - 5);

          this.firstPersonRects.push({ x: ix, y: iy, w: iw, h: ih, action: 'backpackEntry', entry: e, index: idx });
        });
      }
    }

    // ===== QUADRO CENTRAL: Personagem Pirulito ao vivo + Botão Vestuário Inicial =====
    const charBoxX = shelfX + shelfW + 14;
    const charBoxY = py + 50;
    const charBoxW = 185;
    const charBoxH = 342;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(charBoxX, charBoxY, charBoxW, charBoxH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👤 PIRULITO', charBoxX + charBoxW / 2, charBoxY + 22);

    // Desenha o próprio Pirulito ao vivo no quadro (já com Boné Amarelo e Mochila Marrom!)
    ctx.save();
    ctx.translate(charBoxX + charBoxW / 2, charBoxY + 235);
    ctx.scale(1.45, 1.45);
    this.drawPirulito(
      ctx,
      {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: true,
        walkCycle: 0,
        actionType: null,
        actionTimer: 0,
        invulnTimer: 0
      },
      scene
    );
    ctx.restore();

    // Botão "Vestuário Inicial"
    const resetIdx = entries.findIndex((e) => e.type === 'resetOutfit');
    const resetEntry = entries[resetIdx];
    const resetRect = { x: charBoxX + 14, y: charBoxY + charBoxH - 46, w: charBoxW - 28, h: 34 };
    const isResetCur = resetIdx === cursor;
    ctx.fillStyle = isResetCur ? '#eab308' : '#334155';
    ctx.strokeStyle = isResetCur ? '#ffffff' : '#94a3b8';
    ctx.lineWidth = isResetCur ? 3 : 1.8;
    ctx.beginPath();
    ctx.roundRect(resetRect.x, resetRect.y, resetRect.w, resetRect.h, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isResetCur ? OUTLINE : '#ffffff';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔄 Vestuário Inicial', resetRect.x + resetRect.w / 2, resetRect.y + 21);
    if (resetEntry) {
      this.firstPersonRects.push({ ...resetRect, action: 'backpackEntry', entry: resetEntry, index: resetIdx });
    }

    // ===== LADO DIREITO: 2 Botões Vazios para Armas =====
    const slotBoxX = charBoxX + charBoxW + 14;
    const slotBoxW = px + panelW - slotBoxX - 18;
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2 BOTÕES DE ARMA', slotBoxX + slotBoxW / 2, py + 66);

    for (let s = 0; s < 2; s += 1) {
      const slotIdx = entries.findIndex((e) => e.type === 'slot' && e.slotIndex === s);
      const slotEntry = entries[slotIdx];
      const sy = py + 82 + s * 132;
      const sh = 114;
      const isCur = slotIdx === cursor;
      const isSelected = selectedSlot === s;
      const eqId = scene.equippedSlots ? scene.equippedSlots[s] : null;
      const eqDef = eqId && scene.itemCatalog ? scene.itemCatalog[eqId] : null;
      const eqSt = eqId && scene.inventory?.weapons ? scene.inventory.weapons[eqId] : null;

      ctx.fillStyle = isSelected
        ? 'rgba(250, 204, 21, 0.32)'
        : isCur
          ? 'rgba(56, 189, 248, 0.25)'
          : 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = isSelected ? '#facc15' : isCur ? '#38bdf8' : '#64748b';
      ctx.lineWidth = isSelected || isCur ? 3.5 : 2;
      ctx.beginPath();
      ctx.roundRect(slotBoxX, sy, slotBoxW, sh, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(s === 0 ? 'BOTÃO 1 (R / L1)' : 'BOTÃO 2 (T / R1)', slotBoxX + slotBoxW / 2, sy + 18);

      if (eqDef) {
        const spr = this.assets.get(eqDef.spriteKey);
        if (spr) {
          const sw = 58;
          const sprH = Math.min(44, Math.round((spr.height / spr.width) * sw));
          ctx.drawImage(spr, slotBoxX + slotBoxW / 2 - sw / 2, sy + 26, sw, sprH);
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(eqDef.name, slotBoxX + slotBoxW / 2, sy + 86);
        ctx.fillStyle = '#86efac';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(eqSt && eqSt.infinite ? '∞ Infinito' : `${eqSt ? eqSt.ammo : 0} balas`, slotBoxX + slotBoxW / 2, sy + 102);
      } else {
        ctx.fillStyle = isSelected ? '#fef08a' : '#64748b';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(isSelected ? '👇 Escolha a arma!' : '(Vazio)', slotBoxX + slotBoxW / 2, sy + 64);
      }

      if (slotEntry) {
        this.firstPersonRects.push({ x: slotBoxX, y: sy, w: slotBoxW, h: sh, action: 'backpackEntry', entry: slotEntry, index: slotIdx });
      }
    }

    // Botão Limpar Slots (Pé)
    const clearRect = { x: slotBoxX, y: py + 350, w: slotBoxW, h: 38, action: 'clearSlots' };
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(clearRect.x, clearRect.y, clearRect.w, clearRect.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('🦶 Limpar Armas (W)', clearRect.x + clearRect.w / 2, clearRect.y + 23);
    this.firstPersonRects.push(clearRect);

    // Rodapé com legenda de comandos + Botão Fechar (Porrete)
    const closeBtn = { x: px + panelW - 150, y: py + panelH - 44, w: 132, h: 32, action: 'close' };
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('🏏 Voltar / Sair (E)', closeBtn.x + closeBtn.w / 2, closeBtn.y + 20);
    this.firstPersonRects.push(closeBtn);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('⬅️➡️⬆️⬇️ Navegar • ✋ (Q / Y / Clique) Selecionar/Equipar • 🦶 (W / B) Limpar Slots • 🏏 (E / X) Voltar/Sair', px + 22, py + panelH - 24);

    ctx.restore();
  }

  drawHalloweenTrickOrTreaters(ctx, scene) {
    const list = scene.halloweenTrickOrTreaters || [];
    const t = scene.elapsedTime || 0;
    for (const item of list) {
      if (item.x + 120 < scene.cameraX || item.x - 120 > scene.cameraX + this.width) {
        continue;
      }
      if (item.kind === 'kid') {
        this.drawHalloweenCostumedKid(ctx, item.x, item.y, item.costume, item.facing, item.walkCycle, t);
      } else if (item.kind === 'family') {
        const kidOffset = item.facing * 26;
        // Pai/Mãe fantasiado + criança fantasiada andando de mãos dadas!
        this.drawHalloweenCostumedParent(ctx, item.x, item.y, item.parentCostume, item.facing, item.walkCycle, t);
        this.drawHalloweenCostumedKid(ctx, item.x + kidOffset, item.y + 2, item.kidCostume, item.facing, item.walkCycle + 0.9, t);
        // Linha suave das mãos dadas
        ctx.save();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(item.x + item.facing * 10, item.y - 34);
        ctx.lineTo(item.x + kidOffset - item.facing * 8, item.y - 24);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  drawHalloweenCostumedKid(ctx, x, y, costume, facing, walkCycle, t) {
    const bob = Math.abs(Math.sin(walkCycle)) * 2.6;
    const legSwing = Math.sin(walkCycle) * 4.5;

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(facing || 1, 1);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, bob + 2, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    if (costume === 'ghost') {
      // Criança fantasiada de Fantasminha (lençol branco ondulado + olhinhos!)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.quadraticCurveTo(-13, -38, 0, -44);
      ctx.quadraticCurveTo(13, -38, 12, -2);
      ctx.lineTo(6, -6);
      ctx.lineTo(0, -1);
      ctx.lineTo(-6, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3.5, -30, 2.2, 0, Math.PI * 2);
      ctx.arc(4.5, -30, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Perninhas andando
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -12);
      ctx.lineTo(-4 - legSwing, 0);
      ctx.moveTo(4, -12);
      ctx.lineTo(4 + legSwing, 0);
      ctx.stroke();

      // Corpo conforme a fantasia
      const bodyColors = {
        witch: '#6b21a8',
        vampire: '#1e1b24',
        pumpkin: '#f97316',
        skeleton: '#111827',
        mummy: '#e2e8f0',
        devil: '#dc2626'
      };
      ctx.fillStyle = bodyColors[costume] || '#7c3aed';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (costume === 'pumpkin') {
        ctx.ellipse(0, -21, 13, 12, 0, 0, Math.PI * 2);
      } else {
        ctx.roundRect(-10, -32, 20, 21, 5);
      }
      ctx.fill();
      ctx.stroke();

      if (costume === 'skeleton') {
        // Costelinhas brancas
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.6;
        for (let r = 0; r < 3; r += 1) {
          ctx.beginPath();
          ctx.moveTo(-5, -27 + r * 4.5);
          ctx.lineTo(5, -27 + r * 4.5);
          ctx.stroke();
        }
      } else if (costume === 'mummy') {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 4; r += 1) {
          ctx.beginPath();
          ctx.moveTo(-9, -29 + r * 4.5);
          ctx.lineTo(9, -27 + r * 4.5);
          ctx.stroke();
        }
      } else if (costume === 'vampire') {
        // Capinha vermelha por dentro
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-10, -31);
        ctx.lineTo(-15, -12);
        ctx.lineTo(-7, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Cabecinha da criança
      ctx.fillStyle = costume === 'mummy' ? '#e2e8f0' : costume === 'skeleton' ? '#f8fafc' : '#f1c27d';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -40, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Olhinhos e sorriso fofo
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-2.5, -41, 1.5, 0, Math.PI * 2);
      ctx.arc(4, -41, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(1, -38.5, 3, 0.15, Math.PI - 0.15);
      ctx.stroke();

      // Chapéu / acessório na cabeça
      if (costume === 'witch') {
        ctx.fillStyle = '#581c87';
        ctx.beginPath();
        ctx.moveTo(-13, -47);
        ctx.lineTo(13, -47);
        ctx.lineTo(0, -64);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-7, -50, 14, 3);
      } else if (costume === 'devil') {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-6, -48);
        ctx.lineTo(-9, -56);
        ctx.lineTo(-2, -49);
        ctx.moveTo(6, -48);
        ctx.lineTo(9, -56);
        ctx.lineTo(2, -49);
        ctx.fill();
        ctx.stroke();
      } else if (costume === 'pumpkin') {
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(-2, -53, 4, 6);
      }
    }

    // Baldinho de abóbora 🎃 para doces ou travessuras!
    const bucketY = -14 + Math.sin(t * 7 + walkCycle) * 1.2;
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(12, bucketY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, bucketY - 4, 4, Math.PI, 0);
    ctx.stroke();

    ctx.restore();
  }

  drawHalloweenCostumedParent(ctx, x, y, costume, facing, walkCycle, _t) {
    const bob = Math.abs(Math.sin(walkCycle)) * 2.0;
    const legSwing = Math.sin(walkCycle) * 5.5;

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(facing || 1, 1);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, bob + 2, 16, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -20);
    ctx.lineTo(-5 - legSwing, 0);
    ctx.moveTo(5, -20);
    ctx.lineTo(5 + legSwing, 0);
    ctx.stroke();

    // Corpo adulto fantasiado
    const colors = {
      dracula: '#111827',
      witchMom: '#581c87',
      frankenstein: '#334155',
      skeletonDad: '#0f172a'
    };
    ctx.fillStyle = colors[costume] || '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-13, -52, 26, 34, 6);
    ctx.fill();
    ctx.stroke();

    if (costume === 'dracula') {
      // Capa vermelha e gola alta de vampiro
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(-13, -50);
      ctx.lineTo(-20, -14);
      ctx.lineTo(-10, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (costume === 'skeletonDad') {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      for (let r = 0; r < 4; r += 1) {
        ctx.beginPath();
        ctx.moveTo(-7, -46 + r * 6);
        ctx.lineTo(7, -46 + r * 6);
        ctx.stroke();
      }
    }

    // Cabeça do pai/mãe
    ctx.fillStyle =
      costume === 'frankenstein' ? '#86efac' : costume === 'skeletonDad' ? '#f8fafc' : '#e0ac69';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -64, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Olhos + sorriso
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-3.5, -65, 1.8, 0, Math.PI * 2);
    ctx.arc(4.5, -65, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(1, -61.5, 3.8, 0.15, Math.PI - 0.15);
    ctx.stroke();

    if (costume === 'witchMom') {
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath();
      ctx.moveTo(-16, -73);
      ctx.lineTo(16, -73);
      ctx.lineTo(0, -95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-9, -76, 18, 3.5);
    } else if (costume === 'frankenstein') {
      // Cabelo reto preto + parafusos cinza
      ctx.fillStyle = '#111827';
      ctx.fillRect(-12, -76, 24, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-15, -64, 3.5, 3.5);
      ctx.fillRect(11.5, -64, 3.5, 3.5);
    }

    ctx.restore();
  }

  drawHouse15MichaelDoor(ctx, houseX, baseY, ev, t) {
    const doorX = houseX - 11;
    const doorY = baseY - 82;
    const doorW = 32;
    const doorH = 78;
    const open = Math.max(0, Math.min(1, ev.doorOpen || 0));
    const talking = ev.phase === 'talking';

    ctx.save();

    // 1. Vão interno iluminado da Casa 15 atrás da porta
    const insideGrad = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH);
    insideGrad.addColorStop(0, '#fef08a');
    insideGrad.addColorStop(0.55, '#f59e0b');
    insideGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = insideGrad;
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // 2. NPC Michael Jackson (estilo Thriller — jaqueta vermelha com V preto + cabelo cacheado + boca animada!)
    if (open > 0.12) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(doorX - 10, doorY - 22, doorW + 24, doorH + 22);
      ctx.clip();

      const peek = Math.min(1, (open - 0.12) / 0.88);
      const bob = talking ? Math.sin(t * 14) * 1.6 : 0;
      const mx = doorX + 16 + (1 - peek) * 14;
      const my = doorY + 42 + bob;

      // Pescoço
      ctx.fillStyle = '#c68b59';
      ctx.fillRect(mx - 4, my - 10, 8, 8);

      // Tronco: Jaqueta vermelha Thriller com gola levantada e faixas pretas em V
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(mx - 15, my - 4, 30, 38, 6);
      ctx.fill();
      ctx.stroke();

      // Gola alta preta/vermelha
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(mx - 9, my - 4);
      ctx.lineTo(mx - 11, my - 10);
      ctx.lineTo(mx - 4, my - 4);
      ctx.lineTo(mx + 4, my - 4);
      ctx.lineTo(mx + 11, my - 10);
      ctx.lineTo(mx + 9, my - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Faixa preta em V característica da jaqueta Thriller
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(mx - 13, my - 3);
      ctx.lineTo(mx - 8, my - 3);
      ctx.lineTo(mx, my + 24);
      ctx.lineTo(mx + 8, my - 3);
      ctx.lineTo(mx + 13, my - 3);
      ctx.lineTo(mx + 2, my + 32);
      ctx.lineTo(mx - 2, my + 32);
      ctx.closePath();
      ctx.fill();

      // Braço direito com luva branca acenando/segurando a porta
      const handWave = talking ? Math.sin(t * 16) * 4 : 0;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(mx + 11, my, 8, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(mx + 16, my + 16 + handWave * 0.4, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cabelo cacheado preto volumoso (atrás e topo)
      ctx.fillStyle = '#111827';
      const curls = [
        [-11, -24, 6.5], [11, -24, 6.5], [-12, -17, 5.5], [12, -17, 5.5],
        [-7, -30, 6.5], [0, -32, 7], [7, -30, 6.5], [-10, -28, 5.5], [10, -28, 5.5]
      ];
      for (const [cx, cy, r] of curls) {
        ctx.beginPath();
        ctx.arc(mx + cx, my + cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cabeça
      ctx.fillStyle = '#c68b59';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(mx, my - 20, 10.5, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cachinho icônico caído na testa
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - 2, my - 29);
      ctx.quadraticCurveTo(mx + 3, my - 26, mx + 1, my - 23);
      ctx.stroke();

      // Sobrancelhas expressivas
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx - 6.5, my - 24.5);
      ctx.quadraticCurveTo(mx - 4, my - 26, mx - 1.5, my - 24.5);
      ctx.moveTo(mx + 1.5, my - 24.5);
      ctx.quadraticCurveTo(mx + 4, my - 26, mx + 6.5, my - 24.5);
      ctx.stroke();

      // Olhos expressivos com brilho
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(mx - 4, my - 21.5, 1.8, 0, Math.PI * 2);
      ctx.arc(mx + 4, my - 21.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx - 4.5, my - 22, 0.6, 0, Math.PI * 2);
      ctx.arc(mx + 3.5, my - 22, 0.6, 0, Math.PI * 2);
      ctx.fill();

      // Boca animada mexendo enquanto o áudio micke.mp3 toca!
      if (talking) {
        const mouthOpen =
          1.4 +
          Math.abs(Math.sin((ev.talkElapsed || 0) * 23)) * 2.6 +
          Math.abs(Math.sin((ev.talkElapsed || 0) * 13)) * 1.2;
        ctx.fillStyle = '#450a0a';
        ctx.beginPath();
        ctx.ellipse(mx, my - 13.5, 4.4, Math.min(4.6, mouthOpen), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Sorriso / dentes brancos no topo da boca
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx - 3, my - 15.3, 6, 1.8);
      } else {
        // Sorriso marcante
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx, my - 14.5, 4.2, 0.1, Math.PI - 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.restore();
    }

    // 3. Folha da porta preta girando pela dobradiça esquerda (animação de abrir/fechar)
    const swingAngle = open * 1.28;
    const projW = Math.max(4, Math.cos(swingAngle) * doorW);
    const skewY = Math.sin(swingAngle) * 7;

    ctx.fillStyle = '#1e2430';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(doorX, doorY);
    ctx.lineTo(doorX + projW, doorY - skewY);
    ctx.lineTo(doorX + projW, doorY + doorH + skewY);
    ctx.lineTo(doorX, doorY + doorH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Maçaneta vertical prateada na porta
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    const handleX = doorX + projW * 0.8;
    const handleY = doorY + doorH * 0.5;
    ctx.beginPath();
    ctx.moveTo(handleX, handleY - 9);
    ctx.lineTo(handleX, handleY + 9);
    ctx.stroke();

    // 4. Notas musicais e etiqueta "Michael" enquanto fala
    if (talking) {
      const noteY1 = doorY - 12 - ((t * 28) % 24);
      const noteY2 = doorY - 4 - (((t * 28) + 12) % 24);
      ctx.font = 'bold 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText('🎵', doorX + 4, noteY1);
      ctx.fillStyle = '#f472b6';
      ctx.fillText('✨', doorX + 30, noteY2);

      // Badge "Michael"
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(doorX - 10, doorY - 26, 56, 17, 8);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.fillText('Michael', doorX + 18, doorY - 14);
    }

    ctx.restore();
  }

  drawGuinaFusca(ctx, x, y) {
    const fuscaSprite = this.assets.get('guinaFusca');
    ctx.save();
    ctx.translate(x, y);

    // Sombra suave no piso da garagem
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 40, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fuscaSprite) {
      const targetW = 88;
      const targetH = Math.max(66, Math.min(92, Math.round((fuscaSprite.height / fuscaSprite.width) * targetW)));
      ctx.drawImage(fuscaSprite, -targetW / 2, 22 - targetH, targetW, targetH);
      ctx.restore();
      return;
    }

    // Fallback vetorial: Fusca verde claro com capa preta, para-choque cromado e 2 escapamentos
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    // Pneus
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-30, 8, 12, 14);
    ctx.fillRect(18, 8, 12, 14);
    // Saia inferior verde clara
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.roundRect(-34, -4, 68, 16, 6);
    ctx.fill();
    ctx.stroke();
    // Capa preta protetora sobre a carroceria arredondada do Fusca
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -14, 30, Math.PI, 0);
    ctx.lineTo(34, 2);
    ctx.lineTo(-34, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Para-choque cromado clássico
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-36, 4, 72, 7, 3);
    ctx.fill();
    ctx.stroke();
    // Escapamento duplo
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-11, 14, 3, 0, Math.PI * 2);
    ctx.arc(11, 14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // FASE 10 — A LAREIRA ALAGADA (CASA DO LUIZ FELIPE)
  // =========================================================================

  drawLuizHouseScene(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    const fs = scene.fireplaceState;
    const bg = this.assets.get('luizHouseBackdrop');

    if (bg) {
      ctx.drawImage(bg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 0, w, h);
    }

    // Chuva e relâmpagos na janela (região centro-direita do cenário)
    ctx.save();
    const winX = w * 0.61;
    const winY = 92;
    const winW = 155;
    const winH = 148;
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();
    // Gotas de chuva caindo inclinadas lá fora
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
    ctx.lineWidth = 1.8;
    for (let r = 0; r < 24; r += 1) {
      const rx = winX + ((r * 23 + t * 90) % (winW + 40)) - 20;
      const ry = winY + ((r * 31 + t * 290) % (winH + 30)) - 15;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    // Relâmpago na janela quando troveja!
    if (fs.lightningFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, fs.lightningFlash * 2).toFixed(2)})`;
      ctx.fillRect(winX, winY, winW, winH);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(winX + 80, winY + 5);
      ctx.lineTo(winX + 64, winY + 58);
      ctx.lineTo(winX + 86, winY + 72);
      ctx.lineTo(winX + 60, winY + 132);
      ctx.stroke();
    }
    ctx.restore();

    // Clarão suave de relâmpago iluminando a sala inteira
    if (fs.lightningFlash > 0) {
      ctx.fillStyle = `rgba(224, 242, 254, ${(fs.lightningFlash * 0.42).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Lareira 2D com profundidade + água escorrendo exatamente por DENTRO da abertura da lareira!
    const fpX = Math.round(w * 0.525);
    const archTopY = 290;
    const hearthY = 368;
    const archHalfW = 34;

    ctx.save();
    // 1. Fundo interno escuro da boca da lareira (em arco)
    ctx.beginPath();
    ctx.moveTo(fpX - archHalfW, hearthY);
    ctx.lineTo(fpX - archHalfW, archTopY + 26);
    ctx.quadraticCurveTo(fpX, archTopY - 12, fpX + archHalfW, archTopY + 26);
    ctx.lineTo(fpX + archHalfW, hearthY);
    ctx.closePath();

    const innerGrad = ctx.createLinearGradient(fpX, archTopY, fpX, hearthY);
    innerGrad.addColorStop(0, '#140c08');
    innerGrad.addColorStop(0.55, '#2b1810');
    innerGrad.addColorStop(1, '#1c100a');
    ctx.fillStyle = innerGrad;
    ctx.fill();

    // 2. Água caindo pela chaminé interna, recortada DENTRO do arco da lareira!
    ctx.save();
    ctx.clip();

    // Parede interna de tijolos escurecidos ao fundo da lareira
    ctx.strokeStyle = 'rgba(120, 75, 52, 0.28)';
    ctx.lineWidth = 1.2;
    for (let row = 0; row < 5; row += 1) {
      const by = archTopY + 14 + row * 13;
      ctx.beginPath();
      ctx.moveTo(fpX - archHalfW, by);
      ctx.lineTo(fpX + archHalfW, by);
      ctx.stroke();
    }

    // Cortina de água azul-ciano descendo de dentro da chaminé até a base da lareira
    const innerWaterGrad = ctx.createLinearGradient(fpX, archTopY, fpX, hearthY);
    innerWaterGrad.addColorStop(0, 'rgba(125, 211, 252, 0.88)');
    innerWaterGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.82)');
    innerWaterGrad.addColorStop(1, 'rgba(14, 165, 233, 0.92)');
    ctx.fillStyle = innerWaterGrad;
    ctx.beginPath();
    ctx.moveTo(fpX - 18, archTopY - 6);
    ctx.quadraticCurveTo(fpX - 24 + Math.sin(t * 10) * 3, (archTopY + hearthY) * 0.5, fpX - 28, hearthY);
    ctx.lineTo(fpX + 28, hearthY);
    ctx.quadraticCurveTo(fpX + 24 + Math.cos(t * 10) * 3, (archTopY + hearthY) * 0.5, fpX + 18, archTopY - 6);
    ctx.closePath();
    ctx.fill();

    // Filetes brilhantes de água escorrendo dentro do arco
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 2;
    for (let s = -2; s <= 2; s += 1) {
      const sx = fpX + s * 9;
      const offset = ((t * 165 + (s + 3) * 19) % 32);
      ctx.beginPath();
      ctx.moveTo(sx, archTopY + offset - 22);
      ctx.lineTo(sx + Math.sin(t * 8 + s) * 2, archTopY + offset + 12);
      ctx.stroke();
    }

    // Espuma e acúmulo de água na base interna da lareira
    ctx.fillStyle = 'rgba(186, 230, 253, 0.88)';
    ctx.beginPath();
    ctx.ellipse(fpX, hearthY - 2, archHalfW - 2, 7 + Math.sin(t * 11) * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let d = 0; d < 6; d += 1) {
      const dropY = archTopY + 8 + ((t * 140 + d * 15) % (hearthY - archTopY - 8));
      const dropX = fpX + Math.sin(dropY * 0.14 + d * 1.7) * 16;
      ctx.fillStyle = 'rgba(240, 249, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(dropX, dropY, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Moldura 2D em primeiro plano (arco de tijolos + pilares laterais + manta + base de pedra)
    ctx.strokeStyle = '#3b1e10';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(fpX - archHalfW, hearthY);
    ctx.lineTo(fpX - archHalfW, archTopY + 26);
    ctx.quadraticCurveTo(fpX, archTopY - 12, fpX + archHalfW, archTopY + 26);
    ctx.lineTo(fpX + archHalfW, hearthY);
    ctx.stroke();

    // Arco de tijolinhos em destaque ao redor da boca da lareira
    ctx.strokeStyle = '#c2653d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fpX - archHalfW - 3, hearthY);
    ctx.lineTo(fpX - archHalfW - 3, archTopY + 25);
    ctx.quadraticCurveTo(fpX, archTopY - 16, fpX + archHalfW + 3, archTopY + 25);
    ctx.lineTo(fpX + archHalfW + 3, hearthY);
    ctx.stroke();

    // Base de pedra da lareira com água transbordando suavemente para fora
    ctx.fillStyle = '#a89f95';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(fpX - 58, hearthY - 2, 116, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Lâmina d'água transbordando da base de pedra da lareira para o chão da sala
    const spillGrad = ctx.createLinearGradient(fpX, hearthY + 2, fpX, hearthY + 34);
    spillGrad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
    spillGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = spillGrad;
    ctx.beginPath();
    ctx.moveTo(fpX - 24, hearthY + 2);
    ctx.quadraticCurveTo(fpX - 30 + Math.sin(t * 8) * 3, hearthY + 18, fpX - 36, hearthY + 32);
    ctx.lineTo(fpX + 36, hearthY + 32);
    ctx.quadraticCurveTo(fpX + 30 + Math.cos(t * 8) * 3, hearthY + 18, fpX + 24, hearthY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Poças d'água no chão da sala
    for (const p of fs.puddles) {
      const near = fs.hasMop && Math.abs(scene.player.x - p.x) <= 105;
      const ripple = Math.sin(t * 6 + p.phase) * 2;
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.68)';
      ctx.strokeStyle = near ? '#facc15' : '#0284c7';
      ctx.lineWidth = near ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4, p.rx + ripple, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Reflexo na poça
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.beginPath();
      ctx.ellipse(p.x - p.rx * 0.25, p.y + 2, p.rx * 0.35, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      if (near) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('✋ Enxugar', p.x, p.y - 16);
        ctx.fillText('✋ Enxugar', p.x, p.y - 16);
      }
      ctx.restore();
    }

    // NPC Luiz Felipe (cabelos castanhos, olhos claros, pele clara, camisa azul, calça preta, tênis branco sola cinza)
    this.drawLuizFelipeNpc(ctx, fs.luizFelipe, !fs.hasMop, t);

    // NPC Criança de 2 anos (loiro, olhos claros, pele clarinha, pijama macacão, na moto de 3 rodas branca e vermelha)
    this.drawToddlerOnTrike(ctx, fs.toddler, t);

    // Passarinhos caindo da lareira
    const birdSprite = this.assets.get('chimneyBird');
    for (const b of fs.birds) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.vx >= 0 ? 1 : -1, 1);
      if (birdSprite) {
        const bw = 48;
        const bh = Math.max(30, Math.min(44, Math.round((birdSprite.height / birdSprite.width) * bw)));
        ctx.drawImage(birdSprite, -bw / 2, -bh / 2, bw, bh);
      } else {
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Placa de missão + cronômetro de 2 minutos + limites (3 poças / 4 passarinhos) no topo
    const secs = Math.ceil(fs.timeLeft);
    const mm = Math.floor(secs / 60);
    const ss = String(secs % 60).padStart(2, '0');
    const puddleCount = fs.puddles.length;
    const birdCount = fs.birds.length;
    const danger = puddleCount >= 2 || birdCount >= 3;
    const hint = fs.hasMop
      ? `⏱️ ${mm}:${ss} • 💧 Poças: ${puddleCount}/3 • 🐦 Passarinhos: ${birdCount}/4 • Enxugue e espante com ✋!`
      : `⏱️ ${mm}:${ss} • 💧 ${puddleCount}/3 • 🐦 ${birdCount}/4 • Pegue o RODO com ✋ perto do Luiz Felipe!`;
    ctx.save();
    ctx.font = 'bold 13px sans-serif';
    const bw = Math.min(w - 30, ctx.measureText(hint).width + 34);
    ctx.fillStyle = danger ? 'rgba(69, 10, 10, 0.90)' : 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = danger ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(w / 2 - bw / 2, 66, bw, 32, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = danger ? '#fecaca' : '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint, w / 2, 82);
    ctx.restore();
  }

  drawLuizFelipeNpc(ctx, lf, holdingMop, t) {
    if (!lf) return;
    const talking = lf.speechTimer > 0;
    ctx.save();
    ctx.translate(lf.x, lf.y);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Calça preta
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(-11, -30, 9, 28, 4);
    ctx.roundRect(2, -30, 9, 28, 4);
    ctx.fill();
    ctx.stroke();

    // Tênis branco com sola cinza
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-13, -6, 13, 6, 3);
    ctx.roundRect(1, -6, 13, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(-13, -1, 13, 3);
    ctx.fillRect(1, -1, 13, 3);

    // Camisa azul
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(-14, -62, 28, 34, 7);
    ctx.fill();
    ctx.stroke();

    // Braços (pele clara)
    ctx.fillStyle = '#f6cfb2';
    ctx.beginPath();
    ctx.roundRect(-21, -56, 8, 22, 4);
    ctx.roundRect(13, -56, 8, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Rodo com pano na mão do Luiz Felipe (antes do Pirulito pegar!)
    if (holdingMop) {
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(20, -76);
      ctx.lineTo(24, -2);
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(11, -6, 26, 9, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Cabeça (pele clara)
    ctx.fillStyle = '#f6cfb2';
    ctx.beginPath();
    ctx.arc(0, -76, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelos castanhos
    ctx.fillStyle = '#6b4226';
    ctx.beginPath();
    ctx.arc(0, -79, 15.2, Math.PI * 0.96, Math.PI * 2.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olhos claros (azul/verde claros)
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-5, -77, 2.4, 0, Math.PI * 2);
    ctx.arc(5, -77, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5, -77, 1, 0, Math.PI * 2);
    ctx.arc(5, -77, 1, 0, Math.PI * 2);
    ctx.fill();

    // Boca animada falando ou expressão preocupada
    if (talking) {
      const open = 2 + Math.abs(Math.sin(t * 18)) * 3.5;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(0, -68.5, 3.6, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -68, 4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    if (talking) {
      ctx.font = 'bold 11.5px sans-serif';
      const tw = ctx.measureText(lf.speechText).width;
      const bw = Math.max(150, tw + 24);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -124, bw, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lf.speechText, 0, -110);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(holdingMop ? 'Luiz Felipe (✋ Rodo!)' : 'Luiz Felipe', 0, -98);
    }

    ctx.restore();
  }

  drawToddlerOnTrike(ctx, kid, t) {
    if (!kid) return;
    const crying = kid.cryTimer > 0;
    const trikeSprite = this.assets.get('kidsTrikeMoto');

    ctx.save();
    ctx.translate(kid.x, kid.y);

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Criança de 2 anos sentada no pijama macacão
    ctx.save();
    ctx.translate(-2, -26 + (crying ? Math.sin(t * 24) * 1.2 : 0));
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Pijama macacão azul-bebê com estampinha
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.roundRect(-10, -18, 20, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-3, -9, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Bracinho segurando guidão
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.roundRect(6, -15, 13, 6, 3);
    ctx.fill();
    ctx.stroke();

    // Cabeça clarinha + cabelo loiro
    ctx.fillStyle = '#fde2cc';
    ctx.beginPath();
    ctx.arc(0, -29, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -32, 11.2, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (crying) {
      // Olhinhos fechados chorando + lágrimas caindo (SEM ÁUDIO!)
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-6, -30);
      ctx.lineTo(-2, -28);
      ctx.moveTo(6, -30);
      ctx.lineTo(2, -28);
      ctx.stroke();
      // Lágrimas azuis caindo
      const tearY = (t * 28) % 10;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-4.5, -24 + tearY, 2.2, 0, Math.PI * 2);
      ctx.arc(4.5, -24 + tearY, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Boquinha chorando
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(0, -22, 3.8, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Olhos claros + sorrisinho fofo
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-4, -29, 2, 0, Math.PI * 2);
      ctx.arc(4, -29, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -25, 3, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.restore();

    // Moto infantil de 3 rodas branca e vermelha
    if (trikeSprite) {
      const tw = 66;
      const th = Math.max(38, Math.min(54, Math.round((trikeSprite.height / trikeSprite.width) * tw)));
      ctx.drawImage(trikeSprite, -tw / 2, -th + 6, tw, th);
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 16, 6);
      ctx.fill();
      ctx.stroke();
    }

    if (crying) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-48, -96, 96, 24, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Buááá!! 😢', 0, -84);
    }

    ctx.restore();
  }

  // =========================================================================
  // FASE 11 — PROCURA MEU GATO! (TEMPESTADE, GATA DA MANU & ANIMAÇÃO DA MANU)
  // =========================================================================

  drawManuCatSprite(ctx, x, y, facing = 1, t = 0, running = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    const hop = running ? Math.abs(Math.sin(t * 22)) * 5 : Math.sin(t * 4) * 1.2;
    ctx.translate(0, -hop);

    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4 + hop, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Rabinho erguido balançando
    const wag = Math.sin(t * (running ? 18 : 6)) * 5;
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.quadraticCurveTo(-22, -22, -17 + wag * 0.4, -29);
    ctx.stroke();

    // Corpinho fofo caramelo/listrado
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(0, -10, 14, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Patinhas
    const legSwing = running ? Math.sin(t * 22) * 5 : 0;
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-10 + legSwing * 0.5, -4, 5, 7, 2);
    ctx.roundRect(5 - legSwing * 0.5, -4, 5, 7, 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça + orelhinhas
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(11, -18, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orelhas triangulares
    ctx.beginPath();
    ctx.moveTo(5, -24);
    ctx.lineTo(7, -32);
    ctx.lineTo(12, -25);
    ctx.moveTo(12, -25);
    ctx.lineTo(17, -32);
    ctx.lineTo(19, -23);
    ctx.fill();
    ctx.stroke();

    // Olhinhos verdes + focinho rosa
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(13, -19, 2, 0, Math.PI * 2);
    ctx.arc(17.5, -19, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(16.5, -15.5, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Coleirinha rosa da Manu
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(6, -11);
    ctx.lineTo(14, -12);
    ctx.stroke();
    ctx.restore();
  }

  drawFindCatWorldElements(ctx, scene) {
    const fc = scene.findCatState;
    const t = scene.elapsedTime;
    if (!fc) return;

    // 1. Abertura: gata fugindo correndo da Casa 23!
    if (fc.fleeCat && fc.fleeCat.active) {
      this.drawManuCatSprite(ctx, fc.fleeCat.x, fc.fleeCat.y, fc.fleeCat.vx >= 0 ? 1 : -1, t, true);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fc.fleeCat.x - 36, fc.fleeCat.y - 58, 72, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Miau!! 💨', fc.fleeCat.x, fc.fleeCat.y - 47);
      ctx.restore();
    }

    // 2. Depois que o Mario fala: gata aparece na grama da Casa 25 (ao lado da Karina e do Ale!)
    if (fc.marioSpoke && !fc.catPicked) {
      const cx = fc.catPos.x;
      const cy = fc.catPos.y;
      this.drawManuCatSprite(ctx, cx, cy, -1, t, false);
      const near = Math.abs(scene.player.x - cx) <= 135;
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      const label = near ? '✋ Pegar a gata da Manu!' : '🐱 Gata da Manu!';
      const bw = ctx.measureText(label).width + 20;
      ctx.fillStyle = near ? '#fef08a' : 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = near ? '#18181b' : '#f472b6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, cy - 60, bw, 24, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = near ? '#18181b' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy - 48);
      ctx.restore();
    }

    // 3. Pirulito segurando a gata no colo enquanto a Manu vem chegando!
    if (fc.phase === 'catPicked') {
      const px = scene.player.x + (scene.player.facing || 1) * 14;
      const py = scene.player.y - 36;
      this.drawManuCatSprite(ctx, px, py, scene.player.facing || 1, t, false);
    }

    // 4. NPC Manu vindo pegar o gato!
    if (fc.manu) {
      this.drawManuNpc(ctx, fc.manu, t, scene);
    }
  }

  drawManuNpc(ctx, manu, t, scene = null) {
    if (!manu) return;
    const walking = !manu.holdingCat;
    const bounce = walking ? Math.abs(Math.sin(manu.walkPhase || t * 10)) * 3.5 : 0;
    const legSwing = walking ? Math.sin(manu.walkPhase || t * 10) * 6 : 0;

    ctx.save();
    ctx.translate(manu.x, manu.y - bounce);

    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 3 + bounce, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Calça legging preta justa
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(-9 - legSwing * 0.4, -30, 7.5, 28, 3.5);
    ctx.roundRect(1.5 + legSwing * 0.4, -30, 7.5, 28, 3.5);
    ctx.fill();
    ctx.stroke();

    // Chinelo Havaianas (sola clara + tira rosa/branca em V)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-11 - legSwing * 0.4, -2, 11, 4.5, 2);
    ctx.roundRect(0 + legSwing * 0.4, -2, 11, 4.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9 - legSwing * 0.4, -1);
    ctx.lineTo(-5.5 - legSwing * 0.4, -4);
    ctx.lineTo(-2 - legSwing * 0.4, -1);
    ctx.moveTo(2 + legSwing * 0.4, -1);
    ctx.lineTo(5.5 + legSwing * 0.4, -4);
    ctx.lineTo(9 + legSwing * 0.4, -1);
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Camiseta feminina rosa
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.roundRect(-13, -60, 26, 32, 8);
    ctx.fill();
    ctx.stroke();
    // Detalhe suave da gola feminina
    ctx.fillStyle = '#fde2cc';
    ctx.beginPath();
    ctx.arc(0, -59, 5, 0, Math.PI);
    ctx.fill();

    // Braços (pele branca)
    ctx.fillStyle = '#fde2cc';
    if (manu.holdingCat) {
      ctx.beginPath();
      ctx.roundRect(-16, -54, 14, 7, 3.5);
      ctx.roundRect(2, -54, 14, 7, 3.5);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-20, -56, 7.5, 22, 3.5);
      ctx.roundRect(12.5, -56, 7.5, 22, 3.5);
      ctx.fill();
      ctx.stroke();
    }

    // Cabeça (pele branca)
    ctx.fillStyle = '#fde2cc';
    ctx.beginPath();
    ctx.arc(0, -74, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo curto castanho (corte chanel/bob curto feminino)
    ctx.fillStyle = '#6b4226';
    ctx.beginPath();
    ctx.arc(0, -76, 15.2, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(16, -63);
    ctx.quadraticCurveTo(13, -60, 10, -64);
    ctx.lineTo(11, -74);
    ctx.lineTo(-11, -74);
    ctx.lineTo(-10, -64);
    ctx.quadraticCurveTo(-13, -60, -16, -63);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olhos claros (azul/verde claros)
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-4.8, -74.5, 2.3, 0, Math.PI * 2);
    ctx.arc(4.8, -74.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-4.8, -74.5, 1, 0, Math.PI * 2);
    ctx.arc(4.8, -74.5, 1, 0, Math.PI * 2);
    ctx.fill();

    // Boca da Manu com Lip-Sync real ao falar (ou sorriso feliz)
    if (manu.speechTimer > 0) {
      const open =
        scene && scene.isVoicePlaying
          ? 0.9 + (scene.voiceMouthLevel || 0) * 4.8
          : 1.4 + Math.abs(Math.sin(t * 18)) * 3.0;
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -67.5, 3.6, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -68, 4.5, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // Gata no colo da Manu + corações flutuando quando ela pega o gato!
    if (manu.holdingCat) {
      this.drawManuCatSprite(ctx, 10, -34, 1, t, false);
      const floatH = Math.abs(Math.sin(t * 6)) * 10;
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❤️', -14, -96 - floatH);
      ctx.fillText('💖', 14, -104 - (10 - floatH));
    }

    // Nome "Manu" abaixo
    ctx.fillStyle = 'rgba(20, 22, 30, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-26, 8 + bounce, 52, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#f9a8d4';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Manu', 0, 16 + bounce);

    // Balão de fala da Manu
    if (manu.speechTimer > 0 && manu.speechText) {
      ctx.font = 'bold 12px sans-serif';
      const tw = ctx.measureText(manu.speechText).width;
      const bw = Math.max(140, tw + 24);
      ctx.fillStyle = '#fff1f2';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -124, bw, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(manu.speechText, 0, -110);
    }

    ctx.restore();
  }

  drawFindCatStormAndHud(ctx, scene) {
    const fc = scene.findCatState;
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    if (!fc) return;

    ctx.save();
    // Véu tempestuoso escuro
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(0, 0, w, h);

    // Chuva forte inclinada por toda a tela
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.62)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 85; i += 1) {
      const rx = ((i * 53 + t * 210) % (w + 80)) - 40;
      const ry = ((i * 37 + t * 620) % (h + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 22);
      ctx.stroke();
    }

    // Relâmpago + clarão no céu quando troveja!
    if (fc.lightningFlash > 0) {
      ctx.fillStyle = `rgba(224, 242, 254, ${(fc.lightningFlash * 0.55).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);

      const bx = w * 0.72;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx - 24, 72);
      ctx.lineTo(bx + 14, 96);
      ctx.lineTo(bx - 20, 178);
      ctx.stroke();
    }

    // Placa de missão no topo
    const hint =
      fc.phase === 'fleeing'
        ? '⛈️ A gata da Manu fugiu da Casa 23!!'
        : fc.phase === 'searching'
          ? '🐱 Pergunte aos NPCs (✋ ou clique) onde está a gata da Manu!'
          : fc.phase === 'foundHint'
            ? '💡 Mario falou! Vá até a grama da Casa 25 (Karina) pegar a gata com ✋!'
            : '💖 Gata encontrada! A Manu veio buscar ela!!';
    ctx.font = 'bold 13px sans-serif';
    const bw = Math.min(w - 36, ctx.measureText(hint).width + 34);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = fc.marioSpoke ? '#f472b6' : '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(w / 2 - bw / 2, 66, bw, 32, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint, w / 2, 82);
    ctx.restore();
  }

  // =========================================================================
  // FASE 12 — CASA DE MÁQUINAS DA PISCINA (MANGUEIRA, ÁGUA & ABRAÇO DO GUINA)
  // =========================================================================

  drawPumpRoomBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime;
    const pr = scene.pumpRoomState;
    const bg = this.assets.get('poolPumpRoomBackdrop');

    if (bg) {
      ctx.drawImage(bg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, w, h);
    }

    // Chuva forte e relâmpagos na janela alta da direita
    ctx.save();
    const winX = w * 0.64;
    const winY = 48;
    const winW = 240;
    const winH = 148;
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
    ctx.lineWidth = 1.8;
    for (let r = 0; r < 26; r += 1) {
      const rx = winX + ((r * 23 + t * 110) % (winW + 40)) - 20;
      const ry = winY + ((r * 29 + t * 320) % (winH + 30)) - 15;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    // NPC do TomTom aparecendo e desaparecendo espiando por trás da grade da janela!
    const tomCycle = t % 7.6;
    let tomPeek = 0;
    if (tomCycle >= 1.2 && tomCycle < 2.2) {
      tomPeek = (tomCycle - 1.2) / 1.0;
    } else if (tomCycle >= 2.2 && tomCycle < 5.0) {
      tomPeek = 1;
    } else if (tomCycle >= 5.0 && tomCycle < 6.0) {
      tomPeek = 1 - (tomCycle - 5.0) / 1.0;
    }
    if (tomPeek > 0.02) {
      const tx = winX + winW * 0.46;
      const ty = winY + winH + 62 - tomPeek * 88;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;

      // Ombros com camiseta azul listrada do TomTom
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.ellipse(0, 14, 34, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-26, 6, 52, 5);

      // Cabeça cheinha do TomTom
      ctx.fillStyle = '#eab696';
      ctx.beginPath();
      ctx.arc(0, -18, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cabelo curto escuro nas laterais/topo
      ctx.fillStyle = '#27272a';
      ctx.beginPath();
      ctx.arc(0, -23, 21, Math.PI * 1.04, Math.PI * 1.96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Olhos espiando + sobrancelhas marotas
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-7, -20, 4.5, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(7, -20, 4.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const lookX = Math.sin(t * 2.5) * 1.4;
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-7 + lookX, -19, 2, 0, Math.PI * 2);
      ctx.arc(7 + lookX, -19, 2, 0, Math.PI * 2);
      ctx.fill();

      // Sorrisão maroto do TomTom
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -11, 7, 0.12, Math.PI - 0.12);
      ctx.stroke();

      // Mãozinhas segurando a grade
      ctx.fillStyle = '#eab696';
      ctx.beginPath();
      ctx.arc(-28, -8, 6.5, 0, Math.PI * 2);
      ctx.arc(28, -8, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Balãozinho "TomTom 👀" quando estiver espiando lá em cima
      if (tomPeek > 0.85) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-42, -58, 84, 19, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TomTom 👀', 0, -48.5);
      }
      ctx.restore();

      // Barras metálicas da grade da janela desenhadas POR CIMA do TomTom para profundidade real!
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4.5;
      for (let gx = winX + 34; gx < winX + winW; gx += 42) {
        ctx.beginPath();
        ctx.moveTo(gx, winY);
        ctx.lineTo(gx, winY + winH);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(winX, winY + winH * 0.5);
      ctx.lineTo(winX + winW, winY + winH * 0.5);
      ctx.stroke();
    }

    if (pr.lightningFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, pr.lightningFlash * 2).toFixed(2)})`;
      ctx.fillRect(winX, winY, winW, winH);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(winX + 125, winY + 4);
      ctx.lineTo(winX + 105, winY + 55);
      ctx.lineTo(winX + 132, winY + 72);
      ctx.lineTo(winX + 98, winY + 138);
      ctx.stroke();
    }
    ctx.restore();

    if (pr.lightningFlash > 0) {
      ctx.fillStyle = `rgba(224, 242, 254, ${(pr.lightningFlash * 0.36).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // NPC Guina observando (desenhado atrás da água/abraço enquanto não está abraçando)
    if (pr.guina && !pr.guina.hugging) {
      this.drawPumpRoomGuinaNpc(ctx, pr.guina, t);
    }
  }

  drawPumpRoomForeground(ctx, scene) {
    const w = this.width;
    const t = scene.elapsedTime;
    const pr = scene.pumpRoomState;
    const px = scene.player.x;
    const py = scene.player.y;
    const pumping = pr.pumpPulseTimer > 0;

    // 1. Mangueira ligada da água -> bomba -> mão do Pirulito -> saída lá fora (durante a fase de drenagem)
    if (pr.phase === 'pumping') {
      const vib = pumping ? Math.sin(t * 60) * 3 : 0;
      ctx.save();
      // Mangueira de sucção (da água no piso até a bomba/mão do Pirulito)
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(275, GROUND_Y + 4);
      ctx.quadraticCurveTo(335, GROUND_Y - 24 + vib, px - 18, py - 44 + vib);
      ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Mangueira de descarga (da mão do Pirulito jogando a água para fora pela janela!)
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(px - 18, py - 44 + vib);
      ctx.quadraticCurveTo(px + 95, py - 140 + vib, w * 0.72, 168);
      ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Jato d'água forte saindo pela ponta da mangueira quando o Pirulito aperta a mãozinha!
      if (pumping) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.92)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(w * 0.72, 168);
        ctx.quadraticCurveTo(w * 0.78, 128, w * 0.86, 152);
        ctx.stroke();
        for (let i = 0; i < 6; i += 1) {
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.arc(w * 0.74 + i * 16, 148 + Math.sin(t * 40 + i) * 14, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 1b. Ratos e Aranhas passando no chão da Casa de Máquinas (o Pirulito pode matar!)
    if (pr.critters && pr.critters.length > 0) {
      const ratSpr = this.assets.get('forestRat');
      for (const c of pr.critters) {
        ctx.save();
        ctx.translate(c.x, c.y);
        const dir = c.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        if (c.kind === 'rat') {
          if (ratSpr) {
            const rw = 44;
            const rh = Math.max(24, Math.min(34, Math.round((ratSpr.height / ratSpr.width) * rw)));
            ctx.drawImage(ratSpr, -rw / 2, -rh + 4, rw, rh);
          } else {
            ctx.fillStyle = '#64748b';
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, -10, 16, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Aranha preta peluda 2D com 8 perninhas animadas + olhinhos vermelhos!
          const wiggle = Math.sin(c.phase) * 3;
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 2.2;
          for (let leg = -1; leg <= 1; leg += 1) {
            const lx = leg * 6;
            const dy = leg % 2 === 0 ? wiggle : -wiggle;
            ctx.beginPath();
            ctx.moveTo(lx, -10);
            ctx.lineTo(lx - 10, -17 + dy);
            ctx.lineTo(lx - 16, -2);
            ctx.moveTo(lx, -10);
            ctx.lineTo(lx + 10, -17 - dy);
            ctx.lineTo(lx + 16, -2);
            ctx.stroke();
          }
          ctx.fillStyle = '#18181b';
          ctx.strokeStyle = '#3f3f46';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(-4, -11, 10, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(7, -10, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(10, -12, 1.8, 0, Math.PI * 2);
          ctx.arc(12, -9.5, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 2. Água subindo no chão da Casa de Máquinas + linha vermelha de NÍVEL MÁXIMO!
    const maxWaterH = 148;
    const floorBaseY = GROUND_Y + 26;
    const maxLineY = floorBaseY - maxWaterH;
    const waterH = (Math.max(0, Math.min(100, pr.waterLevel)) / 100) * maxWaterH;
    const waterTopY = floorBaseY - waterH;

    // Linha tracejada vermelha indicando o Nível Máximo!
    if (pr.phase === 'pumping') {
      ctx.save();
      ctx.strokeStyle = pr.waterLevel > 78 ? '#ef4444' : 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(0, maxLineY);
      ctx.lineTo(w, maxLineY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(127, 29, 29, 0.85)';
      ctx.beginPath();
      ctx.roundRect(w - 178, maxLineY - 24, 162, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️ NÍVEL MÁXIMO (100%)', w - 97, maxLineY - 14);
      ctx.restore();
    }

    // Camada translúcida de água com ondas animadas
    if (waterH > 1) {
      ctx.save();
      const wg = ctx.createLinearGradient(0, waterTopY, 0, floorBaseY + 70);
      wg.addColorStop(0, 'rgba(56, 189, 248, 0.62)');
      wg.addColorStop(1, 'rgba(3, 105, 161, 0.78)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, floorBaseY + 70);
      ctx.lineTo(0, waterTopY);
      for (let x = 0; x <= w; x += 24) {
        const wy = waterTopY + Math.sin(x * 0.03 + t * 7.5) * 4.5;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, floorBaseY + 70);
      ctx.closePath();
      ctx.fill();

      // Espuma brilhante na crista da água
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const wy = waterTopY + Math.sin(x * 0.03 + t * 7.5) * 4.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. NPC Guina na frente quando está abraçando o Pirulito!
    if (pr.guina && pr.guina.hugging) {
      this.drawPumpRoomGuinaNpc(ctx, pr.guina, t);
    }

    // 4. Medidor vertical de Nível da Água no canto esquerdo
    ctx.save();
    const gx = 24;
    const gy = 148;
    const gw = 26;
    const gh = 175;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 10);
    ctx.fill();
    ctx.stroke();
    const fillH = Math.round((Math.max(0, Math.min(100, pr.waterLevel)) / 100) * (gh - 8));
    if (fillH > 0) {
      ctx.fillStyle = pr.waterLevel > 78 ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(gx + 4, gy + gh - 4 - fillH, gw - 8, fillH, 6);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(pr.waterLevel)}%`, gx + gw / 2, gy - 10);
    ctx.restore();

    // 5. Placa de missão no topo
    const hint =
      pr.phase === 'pumping'
        ? `💧 Água: ${Math.round(pr.waterLevel)}% • Aperte ✋ Mãozinha rápido para bombear até 0%!`
        : '🏆 Água zerada! +100 🪙 Moedas Capivara • Guina veio comemorar!';
    ctx.save();
    ctx.font = 'bold 13px sans-serif';
    const bw = Math.min(w - 40, ctx.measureText(hint).width + 34);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = pr.waterLevel > 78 ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(w / 2 - bw / 2, 66, bw, 32, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint, w / 2, 82);
    ctx.restore();
  }

  drawPumpRoomGuinaNpc(ctx, guina, t) {
    if (!guina) return;
    const walking = !guina.hugging && guina.walkPhase > 0;
    const bounce = walking ? Math.abs(Math.sin(guina.walkPhase)) * 3.5 : 0;
    const legSwing = walking ? Math.sin(guina.walkPhase) * 6 : 0;

    ctx.save();
    ctx.translate(guina.x, guina.y - bounce);

    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 3 + bounce, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Calça cinza-azulada do Guina
    ctx.fillStyle = '#5d6b7a';
    ctx.beginPath();
    ctx.roundRect(-12 - legSwing * 0.4, -30, 10, 29, 4);
    ctx.roundRect(2 + legSwing * 0.4, -30, 10, 29, 4);
    ctx.fill();
    ctx.stroke();

    // Camisa amarela característica do Guina (porte forte)
    ctx.fillStyle = '#f6e78b';
    ctx.beginPath();
    ctx.roundRect(-17, -62, 34, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Braços: abraçando o Pirulito para a esquerda quando hugging=true!
    ctx.fillStyle = '#e0a680';
    if (guina.hugging) {
      ctx.beginPath();
      ctx.roundRect(-36, -54, 24, 9, 4.5);
      ctx.roundRect(-30, -44, 20, 8, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-24, -56, 8, 22, 4);
      ctx.roundRect(16, -56, 8, 22, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Cabeça + cabelo curto cinza-escuro do Guina
    ctx.fillStyle = '#e0a680';
    ctx.beginPath();
    ctx.arc(0, -76, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4f5359';
    ctx.beginPath();
    ctx.arc(0, -79, 15.5, Math.PI * 0.96, Math.PI * 2.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olhos + sorrisão animado
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5, -76, 2, 0, Math.PI * 2);
    ctx.arc(5, -76, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -70, 5.2, 0.12, Math.PI - 0.12);
    ctx.stroke();

    // Corações / estrelinhas no abraço!
    if (guina.hugging) {
      const floatH = Math.abs(Math.sin(t * 6)) * 10;
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🤝', -18, -98 - floatH);
      ctx.fillText('⭐', 14, -104 - (10 - floatH));
    }

    // Nome "Guina"
    ctx.fillStyle = 'rgba(20, 22, 30, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-26, 8 + bounce, 52, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Guina', 0, 16 + bounce);

    // Balão de fala do Guina
    if (guina.speechTimer > 0 && guina.speechText) {
      ctx.font = 'bold 12px sans-serif';
      const tw = ctx.measureText(guina.speechText).width;
      const bw = Math.max(150, tw + 26);
      ctx.fillStyle = '#fefce8';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -126, bw, 30, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(guina.speechText, 0, -111);
    }

    ctx.restore();
  }

  // =========================================================================
  // PORTAL DIMENSIONAL DE ABDUÇÃO (FASES 1, 2, INVERNO, HALLOWEEN, GATO)
  // =========================================================================

  drawStagePortal(ctx, portal, t) {
    if (!portal) return;
    const open = Math.max(0.05, Math.min(1, portal.openProgress || 1));
    const px = portal.x;
    const py = portal.y;
    const abduct = Boolean(portal.abducting);

    ctx.save();
    // 1. Feixe de luz cônico descendo do portal até o chão
    const beamGrad = ctx.createLinearGradient(px, py + 12, px, GROUND_Y + 8);
    beamGrad.addColorStop(0, abduct ? 'rgba(103, 232, 249, 0.72)' : 'rgba(56, 189, 248, 0.42)');
    beamGrad.addColorStop(0.6, abduct ? 'rgba(167, 139, 250, 0.46)' : 'rgba(139, 92, 246, 0.24)');
    beamGrad.addColorStop(1, abduct ? 'rgba(74, 222, 128, 0.35)' : 'rgba(56, 189, 248, 0.08)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(px - 26 * open, py + 10);
    ctx.lineTo(px + 26 * open, py + 10);
    ctx.lineTo(px + 64 * open, GROUND_Y + 6);
    ctx.lineTo(px - 64 * open, GROUND_Y + 6);
    ctx.closePath();
    ctx.fill();

    // Brilho circular no chão onde o jogador deve pisar
    ctx.fillStyle = abduct ? 'rgba(103, 232, 249, 0.62)' : 'rgba(56, 189, 248, 0.38)';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y + 4, 48 * open, 11 * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Partículas luminosas subindo dentro do raio de abdução
    for (let i = 0; i < 10; i += 1) {
      const frac = ((t * (abduct ? 1.55 : 0.75) + i * 0.13) % 1);
      const sy = GROUND_Y - frac * (GROUND_Y - py - 14);
      const spread = (1 - frac) * 34 + 10;
      const sx = px + Math.sin(t * 5 + i * 2.1) * spread;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.92)' : 'rgba(196, 181, 253, 0.9)';
      ctx.beginPath();
      ctx.arc(sx, sy, abduct ? 3.4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Vórtice dimensional giratório no alto
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(open, open * 0.56);

    const outerGlow = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
    outerGlow.addColorStop(0, '#ffffff');
    outerGlow.addColorStop(0.28, '#38bdf8');
    outerGlow.addColorStop(0.62, '#7c3aed');
    outerGlow.addColorStop(1, 'rgba(124, 58, 237, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    // Anéis giratórios do portal
    ctx.rotate(t * (abduct ? 7.5 : 3.2));
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 1.45);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 34, Math.PI * 0.4, Math.PI * 1.8);
    ctx.stroke();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 20, Math.PI, Math.PI * 2.4);
    ctx.stroke();
    ctx.restore();

    // 3. Placa de orientação acima do portal
    const label = abduct ? '🛸 ABDUZINDO...' : '🌀 VÁ DEBAIXO DO PORTAL!';
    ctx.font = 'bold 12px sans-serif';
    const bw = ctx.measureText(label).width + 24;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - bw / 2, py - 58, bw, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px, py - 46);

    // No Multiplayer: exibe no topo do Portal as iniciais dos jogadores que já entraram!
    const entered = Array.isArray(portal.enteredPlayers) ? portal.enteredPlayers : [];
    if (entered.length > 0) {
      const gap = 36;
      const startX = px - ((entered.length - 1) * gap) * 0.5;
      for (let i = 0; i < entered.length; i += 1) {
        const ep = entered[i];
        const bx = startX + i * gap;
        const by = py - 74 + Math.sin(t * 4.5 + i) * 2;
        ctx.fillStyle = ep.color || '#38bdf8';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx - 15, by - 11, 30, 22, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(ep.initials || 'JG').slice(0, 3).toUpperCase(), bx, by);
      }
    }
    ctx.restore();
  }

  drawUnlockShowcase(ctx, showcase, elapsedTime) {
    const duration = showcase.duration || 3.8;
    const elapsed = Math.max(0, duration - showcase.timer);
    const fadeIn = Math.min(1, elapsed / 0.28);
    const fadeOut = Math.min(1, showcase.timer / 0.45);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
    // Efeito elástico pop-in no surgimento
    const popScale = elapsed < 0.35
      ? 0.55 + 0.52 * Math.sin((elapsed / 0.35) * (Math.PI * 0.68))
      : 1 + Math.sin(elapsedTime * 5.2) * 0.025;

    const cx = this.width / 2;
    const cy = this.height / 2 - 6;

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Vinheta radial escura destacando a conquista no centro da tela
    const backdrop = ctx.createRadialGradient(cx, cy, 30, cx, cy, Math.max(this.width, this.height) * 0.68);
    backdrop.addColorStop(0, 'rgba(30, 27, 75, 0.74)');
    backdrop.addColorStop(0.55, 'rgba(15, 23, 42, 0.78)');
    backdrop.addColorStop(1, 'rgba(2, 6, 23, 0.88)');
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Raios dourados giratórios estilo conquista lendária de jogo moderno
    ctx.save();
    ctx.translate(cx, cy - 10);
    ctx.rotate(elapsedTime * 0.55);
    const rayCount = 16;
    const rayRadius = Math.max(this.width, this.height) * 0.55;
    for (let i = 0; i < rayCount; i += 1) {
      const a0 = (i / rayCount) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / (rayCount * 2.15);
      const rayGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, rayRadius);
      rayGrad.addColorStop(0, 'rgba(254, 240, 138, 0.44)');
      rayGrad.addColorStop(0.5, 'rgba(250, 204, 21, 0.16)');
      rayGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rayRadius, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Card central dourado com animação pop-in
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(popScale, popScale);

    const cardW = Math.min(540, this.width - 48);
    const cardH = 310;
    const cardGrad = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
    cardGrad.addColorStop(0, '#1e1b4b');
    cardGrad.addColorStop(0.52, '#312e81');
    cardGrad.addColorStop(1, '#0f172a');

    ctx.shadowColor = 'rgba(250, 204, 21, 0.65)';
    ctx.shadowBlur = 32;
    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 26);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Borda interna dupla brilhante
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-cardW / 2 + 8, -cardH / 2 + 8, cardW - 16, cardH - 16, 20);
    ctx.stroke();

    // Badge superior de conquista secreta
    const badgeText = showcase.badge || '🏆 CONQUISTA SECRETA DESBLOQUEADA!';
    ctx.font = '900 13px sans-serif';
    const badgeW = Math.min(cardW - 36, ctx.measureText(badgeText).width + 34);
    const badgeGrad = ctx.createLinearGradient(-badgeW / 2, 0, badgeW / 2, 0);
    badgeGrad.addColorStop(0, '#f59e0b');
    badgeGrad.addColorStop(0.5, '#fde047');
    badgeGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = badgeGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-badgeW / 2, -cardH / 2 - 18, badgeW, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#451a03';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 0, -cardH / 2 - 1);

    // Aura dourada pulsante atrás do item desbloqueado no centro
    const aura = ctx.createRadialGradient(0, -14, 10, 0, -14, 118);
    aura.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
    aura.addColorStop(0.45, 'rgba(250, 204, 21, 0.35)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -14, 118, 0, Math.PI * 2);
    ctx.fill();

    // Sprite do item desbloqueado (compatível com HTMLCanvasElement chroma-key e HTMLImageElement)
    const itemSprite = showcase.spriteKey ? this.assets.get(showcase.spriteKey) : null;
    const sw = itemSprite ? (itemSprite.naturalWidth || itemSprite.width || 0) : 0;
    const sh = itemSprite ? (itemSprite.naturalHeight || itemSprite.height || 0) : 0;
    if (itemSprite && sw > 0 && sh > 0) {
      const maxS = 148;
      const ratio = Math.min(maxS / sw, maxS / sh);
      const dw = sw * ratio;
      const dh = sh * ratio;
      ctx.drawImage(itemSprite, -dw * 0.5, -18 - dh * 0.5, dw, dh);
    } else if (showcase.icon) {
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 22;
      ctx.font = '82px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(showcase.icon, 0, -18);
      ctx.restore();
    }

    // Título, subtítulo e rodapé da conquista
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(showcase.title || 'ITEM DESBLOQUEADO!', 0, 64);

    if (showcase.subtitle) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 13.5px sans-serif';
      ctx.fillText(showcase.subtitle, 0, 94);
    }
    if (showcase.footer) {
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(showcase.footer, 0, 122);
    }
    ctx.restore();
    ctx.restore();
  }

  drawHarryPotterCutscene(ctx, harry, scene) {
    if (!harry) return;
    const t = scene.elapsedTime || 0;
    const stride = Math.sin(harry.walkCycle || t * 8);
    ctx.save();
    ctx.translate(harry.x, harry.y || GROUND_Y);
    ctx.scale(harry.facing || 1, 1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas + sapatos
    this.drawLimb(ctx, -5, -24, -6 - stride * 8, -2, 7.5, '#1e293b');
    this.drawLimb(ctx, 5, -24, 6 + stride * 8, -2, 7.5, '#1e293b');
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-6 - stride * 8 + 2, 0, 6, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(6 + stride * 8 + 2, 0, 6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Capa preta de Hogwarts + cachecol Grifinória
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.moveTo(-14, -54);
    ctx.lineTo(13, -54);
    ctx.lineTo(18, -14);
    ctx.quadraticCurveTo(0, -8, -20, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.roundRect(-12, -57, 24, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-7, -56, 4, 5);
    ctx.fillRect(3, -56, 4, 5);

    // Braço segurando varinha mágica com faísca dourada
    this.drawLimb(ctx, 10, -48, 24, -56 + Math.sin(t * 9) * 3, 6.5, '#f5cba7');
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, -56);
    ctx.lineTo(40, -68);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(41, -69, 4 + Math.sin(t * 14) * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Cabeça + cabelo + óculos redondos + cicatriz
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -70, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, -73, 13.5, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-4.5, -69, 4, 0, Math.PI * 2);
    ctx.arc(4.5, -69, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (harry.speechText) {
      this.drawCompactSpeechBubble(ctx, harry.x, (harry.y || GROUND_Y) - 108, harry.speechText);
    }
  }

  drawFallingAirTargets(ctx, targets, t) {
    if (!targets || targets.length === 0) return;
    for (const item of targets) {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.rotation || 0);
      if (item.kind === 'owl') {
        const owlSprite = this.assets.get('forestOwl');
        if (owlSprite) {
          ctx.drawImage(owlSprite, -22, -22, 44, 44);
        } else {
          ctx.fillStyle = '#78350f';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        // Morcego abatido
        ctx.fillStyle = '#312e81';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-28, -10);
        ctx.lineTo(-20, 8);
        ctx.moveTo(12, 0);
        ctx.lineTo(28, -10);
        ctx.lineTo(20, 8);
        ctx.fill();
        ctx.stroke();
      }

      // Chamas vivas laranja e amarelas envolvendo o alvo enquanto despenca!
      const flicker = Math.sin(t * 26) * 4;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.beginPath();
      ctx.arc(-6, -4, 18 + flicker * 0.4, 0, Math.PI * 2);
      ctx.arc(10, 4, 14 - flicker * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(249, 115, 22, 0.92)';
      ctx.beginPath();
      ctx.arc(0, -8, 14 + flicker * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -4, 8 + Math.abs(flicker) * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawDogWalkCompanion(ctx, dogWalk, player, scene) {
    const t = scene.elapsedTime;
    const handX = player.x + (player.facing || 1) * 18;
    const handY = player.y - 42;

    // 1. Guias / Coleiras ligadas da mão do Pirulito até o pescoço de cada cachorrinho!
    if (dogWalk.leashesAttached && dogWalk.phase !== 'leaving') {
      for (const dog of dogWalk.dogs) {
        const neckX = dog.x + (dog.facing || 1) * 10;
        const neckY = dog.y - 18;
        const midX = (handX + neckX) * 0.5;
        const midY = Math.max(handY, neckY) + 14 + Math.sin(t * 7 + (dog.offset || 0)) * 2.5;
        ctx.save();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.quadraticCurveTo(midX, midY, neckX, neckY);
        ctx.stroke();
        ctx.strokeStyle = dog.collar;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.quadraticCurveTo(midX, midY, neckX, neckY);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Desenho dos próprios cachorros da grama da Milena (Golden Retriever e Bernese Mountain Dog, mesmo tamanho e visual!)
    for (const dog of dogWalk.dogs) {
      const stride = Math.sin(dog.walkCycle || 0);
      const hop = Math.abs(stride) * 3.8;
      const isBiting = (dog.biteTimer || 0) > 0;

      ctx.save();
      ctx.translate(dog.x, dog.y - hop);
      ctx.scale(dog.facing || 1, 1);

      if (dog.breed === 'bernese') {
        this.drawBerneseDog(ctx, 0, 0, t);
      } else {
        this.drawGoldenRetriever(ctx, 0, 0, t, 0.0);
      }

      // Coleira colorida no pescoço quando presa na guia
      if (dogWalk.leashesAttached && dogWalk.phase !== 'leaving') {
        ctx.fillStyle = dog.collar;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-8, -22, 16, 4.5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -17, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Efeito visual de mordida quando ataca uma capivara!
      if (isBiting) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(14, -20, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Faíscas mágicas ao prender a coleira na fase 'leashing'
      if (dogWalk.phase === 'leashing' && dogWalk.leashesAttached) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(Math.cos(t * 10) * 10, -24 + Math.sin(t * 10) * 6, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 3. Contador do passeio (20s, pisca nos últimos 3s!) ou legenda "Colocando coleiras..."
    ctx.save();
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    if (dogWalk.phase === 'leashing') {
      const lbl = '🐾 Colocando coleiras...';
      ctx.strokeText(lbl, player.x, player.y - 116);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(lbl, player.x, player.y - 116);
    } else if (dogWalk.phase === 'walking') {
      const secsLeft = Math.ceil(dogWalk.timer);
      const urgent = dogWalk.timer <= 3;
      const blinkOn = !urgent || Math.floor(t * 10) % 2 === 0;
      if (blinkOn) {
        const lbl = `🐶 Passeio: ${secsLeft}s`;
        ctx.strokeText(lbl, player.x, player.y - 122);
        ctx.fillStyle = urgent ? '#fca5a5' : '#fde047';
        ctx.fillText(lbl, player.x, player.y - 122);
      }
    }
    ctx.restore();
  }

  // =========================================================================
  // FASE 10 — A PROCURA DA LUA! (SÃO JOÃO + LUA + HIAGO + CRIANÇAS COM BOLA)
  // =========================================================================

  drawFindLuaSkyAndBunting(ctx, scene) {
    const fl = scene.findLuaState;
    if (!fl) return;
    const t = scene.elapsedTime || 0;
    const camX = scene.cameraX || 0;
    const viewRight = camX + this.width;

    // Meteoros luminosos riscando o céu noturno da Fase 10
    ctx.save();
    for (let m = 0; m < 3; m += 1) {
      const cycle = (t * (0.38 + m * 0.11) + m * 2.15) % 4.2;
      if (cycle > 1.35) continue;
      const prog = cycle / 1.35;
      const startX = camX + this.width * (0.28 + m * 0.28);
      const startY = 26 + m * 24;
      const mx = startX - prog * 360;
      const my = startY + prog * 145;
      const tailX = mx + 72;
      const tailY = my - 29;
      const alpha = Math.sin(prog * Math.PI);
      const grad = ctx.createLinearGradient(mx, my, tailX, tailY);
      grad.addColorStop(0, `rgba(254, 240, 138, ${0.95 * alpha})`);
      grad.addColorStop(0.45, `rgba(56, 189, 248, ${0.65 * alpha})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Balões de São João no céu
    for (const b of fl.balloons || []) {
      if (b.x < camX - 80 || b.x > viewRight + 80) continue;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.scale || 1, b.scale || 1);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.fillStyle = b.colors[0];
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(15, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(-15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = b.colors[1];
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Pássaros voando no céu
    for (const bird of fl.birds || []) {
      if (bird.x < camX - 60 || bird.x > viewRight + 60) continue;
      const flap = Math.sin(bird.wingPhase) * 8;
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.strokeStyle = bird.color || '#334155';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, flap * 0.6);
      ctx.quadraticCurveTo(-5, -7 - flap * 0.5, 0, 0);
      ctx.quadraticCurveTo(5, -7 - flap * 0.5, 12, flap * 0.6);
      ctx.stroke();
      ctx.restore();
    }

    // Bandeirinhas de São João coloridas cruzando toda a rua
    const colors = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
    const span = 240;
    const startIdx = Math.max(0, Math.floor((camX - 120) / span));
    const endIdx = Math.ceil((viewRight + 120) / span);
    ctx.save();
    for (let s = startIdx; s <= endIdx; s += 1) {
      const x1 = s * span;
      const x2 = x1 + span;
      const yTop = 186;
      const sag = 24 + Math.sin(t * 2 + s) * 3;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, yTop);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, yTop + sag * 2, x2, yTop);
      ctx.stroke();

      const count = 9;
      for (let i = 1; i < count; i += 1) {
        const u = i / count;
        const bx = x1 + (x2 - x1) * u;
        const by = yTop + 4 * sag * u * (1 - u);
        const sway = Math.sin(t * 3.5 + s + i) * 2;
        ctx.fillStyle = colors[(s * 3 + i) % colors.length];
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx - 7, by);
        ctx.lineTo(bx + 7, by);
        ctx.lineTo(bx + 7 + sway, by + 15);
        ctx.lineTo(bx + sway, by + 10);
        ctx.lineTo(bx - 7 + sway, by + 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  getLuaHouseEdgeX(lua) {
    const officialHouse = this.assets.get('houseOfficial');
    const houseHalfW =
      officialHouse && officialHouse.height
        ? Math.round(((officialHouse.width / officialHouse.height) * 196) / 2)
        : 178;
    const houseX = lua.houseX ?? (lua.x + 136);
    return houseX - houseHalfW;
  }

  drawFindLuaBehindHouses(ctx, scene) {
    const fl = scene.findLuaState;
    if (!fl || !fl.lua) return;
    if (fl.phase !== 'searching') return;
    const t = scene.elapsedTime || 0;
    const camX = scene.cameraX || 0;
    const viewRight = camX + this.width;
    const lua = fl.lua;
    if ((lua.peekProgress || 0) <= 0.02) return;

    const edgeX = this.getLuaHouseEdgeX(lua);
    const drawX = edgeX + 20 - lua.peekProgress * 46;
    const drawY = 352;
    lua.visualX = drawX;
    lua.visualY = drawY;

    if (drawX < camX - 180 || drawX > viewRight + 180) return;

    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(-0.1 * lua.peekProgress);
    this.drawThiagoWhitePitbull(ctx, 0, 0, t);
    ctx.restore();
  }

  drawFindLuaBackgroundProps(ctx, scene) {
    const fl = scene.findLuaState;
    if (!fl) return;
    const t = scene.elapsedTime || 0;
    const camX = scene.cameraX || 0;
    const viewRight = camX + this.width;

    for (const prop of fl.saoJoaoProps || []) {
      if (prop.x < camX - 180 || prop.x > viewRight + 180) continue;
      if (prop.type === 'fogueira') {
        this.drawSaoJoaoBonfire(ctx, prop.x, prop.y, t);
      } else if (prop.type === 'barraca_beijo') {
        this.drawSaoJoaoKissStall(ctx, prop.x, prop.y, t, prop, scene);
      } else {
        this.drawSaoJoaoStall(ctx, prop.x, prop.y, t, prop, scene);
      }
    }
  }

  drawFindLuaForegroundElements(ctx, scene) {
    const fl = scene.findLuaState;
    if (!fl) return;
    const t = scene.elapsedTime || 0;
    const camX = scene.cameraX || 0;
    const viewRight = camX + this.width;

    for (const grp of fl.soccerKids || []) {
      if (grp.state === 'gone') continue;
      if (grp.rightX < camX - 120 || grp.leftX > viewRight + 120) continue;
      this.drawSoccerKidsGroup(ctx, grp, t);
    }

    const lua = fl.lua;
    if (lua && lua.x >= camX - 160 && lua.x <= viewRight + 160) {
      if (fl.phase === 'searching') {
        if (lua.peekProgress >= 0.5 && lua.speechTimer > 0 && lua.speechText) {
          const drawX = lua.visualX ?? (this.getLuaHouseEdgeX(lua) + 20 - lua.peekProgress * 46);
          const drawY = lua.visualY ?? 352;
          this.drawCompactSpeechBubble(ctx, drawX, drawY - 46, lua.speechText);
        }
      } else {
        this.drawLuaDynamic(ctx, lua, fl, t);
      }
    }

    // 3. Animação da Chave de Ouro voando do Hiago até a mão do Pirulito (e comemoração ao receber)
    if (fl.phase === 'keyHandover' || (fl.keyCelebrationTimer || 0) > 0) {
      const isCelebration = fl.phase !== 'keyHandover';
      const kx = isCelebration ? scene.player.x : fl.keyX;
      const ky = isCelebration ? scene.player.y - 108 + Math.sin(t * 10) * 5 : fl.keyY;
      ctx.save();
      ctx.translate(kx, ky);
      if (!isCelebration) ctx.rotate(t * 10);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.38)';
      ctx.beginPath();
      ctx.arc(0, 0, 24 + Math.sin(t * 10) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-9, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(0, -3.5, 20, 7);
      ctx.strokeRect(0, -3.5, 20, 7);
      ctx.fillRect(13, 3.5, 4, 6);
      ctx.fillRect(18, 3.5, 4, 6);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('🔑 Chave de Ouro!', kx, ky - 24);
      ctx.fillText('🔑 Chave de Ouro!', kx, ky - 24);
      ctx.restore();
    }
  }

  drawSaoJoaoBonfire(ctx, cx, groundY, t) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-22, -10, 44, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(-16, -16, 32, 8, 4);
    ctx.fill();
    ctx.stroke();

    const flick = Math.sin(t * 14) * 5;
    const flick2 = Math.cos(t * 11) * 4;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.quadraticCurveTo(-10, -40 + flick, 0, -48 + flick2);
    ctx.quadraticCurveTo(10, -40 - flick, 16, -12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-9, -12);
    ctx.quadraticCurveTo(-4, -30 - flick, 0, -35 + flick);
    ctx.quadraticCurveTo(5, -30 + flick2, 9, -12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 3; i += 1) {
      const sy = -32 - ((t * 36 + i * 19) % 34);
      const sx = Math.sin(t * 5 + i * 2) * 10;
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSaoJoaoStall(ctx, cx, groundY, t, prop = null, scene = null) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    ctx.fillStyle = '#92400e';
    ctx.fillRect(-42, -88, 7, 88);
    ctx.strokeRect(-42, -88, 7, 88);
    ctx.fillRect(35, -88, 7, 88);
    ctx.strokeRect(35, -88, 7, 88);

    ctx.fillStyle = '#b45309';
    ctx.fillRect(-44, -36, 88, 36);
    ctx.strokeRect(-44, -36, 88, 36);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-46, -42, 92, 10);
    ctx.strokeRect(-46, -42, 92, 10);

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(-20, -45, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(2, -45, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(20, -52, 12, 10);
    ctx.strokeRect(20, -52, 12, 10);

    const stripes = 6;
    const sw = 100 / stripes;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#fef08a';
      ctx.fillRect(-50 + i * sw, -102, sw, 18);
      ctx.strokeRect(-50 + i * sw, -102, sw, 18);
    }

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-34, -84, 68, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9a3412';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ARRAIÁ 🌽', 0, -71);

    ctx.fillStyle = Math.sin(t * 6) > 0 ? '#fde047' : '#fb923c';
    ctx.beginPath();
    ctx.arc(-40, -84, 3.5, 0, Math.PI * 2);
    ctx.arc(40, -84, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // NPC Menina Caipira ao lado da barraca (pele branca, camiseta xadrez junina, legging preta, tênis branco c/ faixa, chapéu de palha e dente pintado de preto!)
    this.drawArraiaGirlNpc(ctx, cx + 56, groundY, t, prop, scene);

    if (prop && prop.speechTimer > 0 && prop.speechText) {
      this.drawCompactSpeechBubble(ctx, cx + 56, groundY - 118, prop.speechText);
    }
  }

  drawArraiaGirlNpc(ctx, x, groundY, t, prop, scene) {
    const isTalking = Boolean(prop && prop.speechTimer > 0);
    const bob = Math.sin(t * 3.4) * 1.3;
    const isLiveVoice = Boolean(
      isTalking && scene && scene.isVoicePlaying && scene.activeVoiceKey === 'npc-arraial'
    );

    ctx.save();
    ctx.translate(x, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Calça legging preta
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(-9, -35, 7.5, 31, 3);
    ctx.roundRect(1.5, -35, 7.5, 31, 3);
    ctx.fill();
    ctx.stroke();

    // Tênis branco com faixa lateral
    for (const sx of [-10, 1]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(sx, -7, 11, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sx + 2, -4.5, 7, 2);
    }

    // Camiseta xadrez de festa junina (vermelho + amarelo + quadriculado)
    ctx.save();
    ctx.translate(0, bob);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-12, -64, 24, 31, 6);
    ctx.fill();
    ctx.stroke();

    // Listras xadrez
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    for (let gx = -8; gx <= 8; gx += 8) {
      ctx.beginPath();
      ctx.moveTo(gx, -63);
      ctx.lineTo(gx, -34);
      ctx.stroke();
    }
    for (let gy = -58; gy <= -38; gy += 7) {
      ctx.beginPath();
      ctx.moveTo(-11, gy);
      ctx.lineTo(11, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Braços (pele branca) acenando sutilmente
    const wave = isTalking ? Math.sin(t * 10) * 4 : Math.sin(t * 2.5) * 1.5;
    ctx.fillStyle = '#fde2cf';
    ctx.beginPath();
    ctx.roundRect(-17, -60, 6, 19, 3);
    ctx.roundRect(11, -60 - Math.max(0, wave), 6, 19, 3);
    ctx.fill();
    ctx.stroke();

    // Trancinhas laterais castanhas
    ctx.fillStyle = '#5c3317';
    ctx.beginPath();
    ctx.roundRect(-15, -78, 5, 16, 2.5);
    ctx.roundRect(10, -78, 5, 16, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-15.5, -66, 6, 3);
    ctx.fillRect(9.5, -66, 6, 3);

    // Cabeça (pele branca)
    ctx.fillStyle = '#fde2cf';
    ctx.beginPath();
    ctx.arc(0, -78, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sidinhas / bochechas pintadas de festa junina
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.beginPath();
    ctx.arc(-7.5, -75.5, 2.6, 0, Math.PI * 2);
    ctx.arc(7.5, -75.5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Olhos
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-4.5, -80, 1.8, 0, Math.PI * 2);
    ctx.arc(4.5, -80, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Sorriso com dente pintado de preto para parecer banguela (ou boca animada falando!)
    if (isTalking) {
      const mOpen = isLiveVoice
        ? 1.2 + (scene.voiceMouthLevel || 0) * 4.2
        : 1.5 + Math.abs(Math.sin(t * 16)) * 3.0;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(0, -72, 4.5, mOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Dentes brancos + 1 dente pintado de preto no topo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3.2, -74.2, 6.4, 2.2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-0.5, -74.2, 2.2, 2.3);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -73.5, 5.2, 0.1, Math.PI - 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Dente pintado de preto (efeito banguela caipira!)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-0.6, -73.5, 2.4, 3.2);
    }

    // Chapéu de palha junino
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(0, -88, 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -89, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-10.5, -91.5, 21, 3.2);

    ctx.restore();
    ctx.restore();
  }

  drawSaoJoaoKissStall(ctx, cx, groundY, t, prop = null, scene = null) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Postes brancos/rosa
    ctx.fillStyle = '#be185d';
    ctx.fillRect(-44, -90, 7, 90);
    ctx.strokeRect(-44, -90, 7, 90);
    ctx.fillRect(37, -90, 7, 90);
    ctx.strokeRect(37, -90, 7, 90);

    // Balcão rosa festivo com corações
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-46, -36, 92, 36);
    ctx.strokeRect(-46, -36, 92, 36);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(-48, -42, 96, 10);
    ctx.strokeRect(-48, -42, 96, 10);

    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❤️  💋  ❤️', 0, -14);

    // Toldo listrado vermelho e rosa claro
    const stripes = 6;
    const sw = 104 / stripes;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#e11d48' : '#fce7f3';
      ctx.fillRect(-52 + i * sw, -104, sw, 18);
      ctx.strokeRect(-52 + i * sw, -104, sw, 18);
    }

    // Placa BARRACA DO BEIJO
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.roundRect(-48, -86, 96, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#be123c';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARRACA DO BEIJO 💋', 0, -72.5);

    // Coraçõezinhos flutuando acima da barraca
    const hBob = Math.sin(t * 4) * 3;
    ctx.font = '12px sans-serif';
    ctx.fillText('💕', -36, -110 + hBob);
    ctx.fillText('💋', 36, -110 - hBob);
    ctx.restore();

    // NPC Mulher Morena ao lado da Barraca do Beijo (pele morena, blusa azul c/ decote e busto destacado, minissaia branca, meias brancas e sapatos pretos)
    this.drawKissBoothWomanNpc(ctx, cx + 58, groundY, t, prop, scene);

    if (prop && prop.speechTimer > 0 && prop.speechText) {
      this.drawCompactSpeechBubble(ctx, cx + 58, groundY - 122, prop.speechText);
    }
  }

  drawKissBoothWomanNpc(ctx, x, groundY, t, prop, scene) {
    const isTalking = Boolean(prop && prop.speechTimer > 0);
    const bob = Math.sin(t * 3.1) * 1.2;
    const isLiveVoice = Boolean(
      isTalking && scene && scene.isVoicePlaying && scene.activeVoiceKey === 'npc-beijo-arraial'
    );

    ctx.save();
    ctx.translate(x, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas (pele morena)
    ctx.fillStyle = '#a8643e';
    ctx.beginPath();
    ctx.roundRect(-8.5, -36, 6.5, 32, 3);
    ctx.roundRect(2, -36, 6.5, 32, 3);
    ctx.fill();
    ctx.stroke();

    // Meias brancas até o meio da canela
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-8.5, -18, 6.5, 13, 2);
    ctx.roundRect(2, -18, 6.5, 13, 2);
    ctx.fill();
    ctx.stroke();

    // Sapatos pretos
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-10, -7, 10, 7, 3);
    ctx.roundRect(1, -7, 10, 7, 3);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(0, bob);

    // Cabelo escuro comprido atrás
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.roundRect(-15, -88, 30, 34, 12);
    ctx.fill();
    ctx.stroke();

    // Minissaia branca rodada
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-11, -44);
    ctx.lineTo(11, -44);
    ctx.lineTo(15, -28);
    ctx.lineTo(-15, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blusa azul acinturada
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(-12, -68, 24, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Busto destacado em blusa azul + decote em V (pele morena)
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(-5.5, -57, 6.5, 0, Math.PI * 2);
    ctx.arc(5.5, -57, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a8643e';
    ctx.beginPath();
    ctx.moveTo(-6, -68);
    ctx.lineTo(6, -68);
    ctx.lineTo(0, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braços (pele morena)
    const wave = isTalking ? Math.sin(t * 9) * 3.5 : Math.sin(t * 2.2) * 1.2;
    ctx.fillStyle = '#a8643e';
    ctx.beginPath();
    ctx.roundRect(-17, -64, 5.5, 20, 3);
    ctx.roundRect(11.5, -64 - Math.max(0, wave), 5.5, 20, 3);
    ctx.fill();
    ctx.stroke();

    // Cabeça (pele morena)
    ctx.fillStyle = '#a8643e';
    ctx.beginPath();
    ctx.arc(0, -82, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Franja / topo do cabelo escuro
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, -85, 13.5, Math.PI + 0.15, -0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olhos expressivos com cílios
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-4.5, -83.5, 1.8, 0, Math.PI * 2);
    ctx.arc(4.5, -83.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Lábios vermelhos / boca animada falando
    if (isTalking) {
      const mOpen = isLiveVoice
        ? 1.2 + (scene.voiceMouthLevel || 0) * 4.2
        : 1.5 + Math.abs(Math.sin(t * 16)) * 3.0;
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.ellipse(0, -75.5, 4.2, mOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.ellipse(0, -75.8, 4.2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  drawSoccerKidsGroup(ctx, grp, t) {
    const drawKid = (x, facing, shirt, kickOffset) => {
      const legSwing = Math.sin(grp.kickCycle + kickOffset) * 7;
      ctx.save();
      ctx.translate(x, GROUND_Y);
      ctx.scale(facing, 1);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;

      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -18);
      ctx.lineTo(-6 - legSwing * 0.5, -2);
      ctx.moveTo(4, -18);
      ctx.lineTo(6 + legSwing, -2);
      ctx.stroke();

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-9, -24, 18, 10);
      ctx.strokeRect(-9, -24, 18, 10);

      ctx.fillStyle = shirt;
      ctx.beginPath();
      ctx.roundRect(-10, -44, 20, 22, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f1c29f';
      ctx.beginPath();
      ctx.arc(0, -54, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(0, -57, 10, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(4, -54, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const dirA = grp.state === 'leaving' ? -1 : 1;
    const dirB = -1;
    drawKid(grp.leftX, dirA, grp.shirtA, 0);
    drawKid(grp.rightX, dirB, grp.shirtB, Math.PI);

    ctx.save();
    ctx.translate(grp.ballX, grp.ballY);
    ctx.rotate(t * 7 * grp.ballDir);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
    ctx.arc(6, -4, 2.2, 0, Math.PI * 2);
    ctx.arc(-6, 4, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (grp.speechTimer > 0 && grp.speechText) {
      this.drawCompactSpeechBubble(ctx, grp.leftX + 32, GROUND_Y - 82, grp.speechText);
    }
  }

  drawLuaDynamic(ctx, lua, fl, t) {
    const isRunning = fl.phase === 'comingToLeash' || fl.phase === 'returningHome';
    const isLeashing = fl.phase === 'leashing';
    const bounce = isRunning ? Math.abs(Math.sin(lua.walkCycle)) * 7 : isLeashing ? Math.abs(Math.sin(t * 10)) * 8 : 0;
    const baseY = lua.y || GROUND_Y;

    ctx.save();
    ctx.translate(lua.x, baseY - bounce);
    if (lua.facing < 0) ctx.scale(-1, 1);

    this.drawThiagoWhitePitbull(ctx, 0, 0, t);

    if (isLeashing || fl.phase === 'done') {
      ctx.scale(lua.facing < 0 ? -1 : 1, 1);
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💖', Math.sin(t * 6) * 8, -48 - ((t * 20) % 16));
    }
    ctx.restore();

    if (lua.speechTimer > 0 && lua.speechText) {
      this.drawCompactSpeechBubble(ctx, lua.x, baseY - 56 - bounce, lua.speechText);
    }
  }

  drawHiagoCompanion(ctx, hiago, lua, fl, scene) {
    const camX = scene.cameraX || 0;
    if (hiago.x < camX - 140 || hiago.x > camX + this.width + 140) return;

    const t = scene.elapsedTime || 0;
    const isKneeling = fl.phase === 'leashing';
    const isMoving = Boolean(hiago.isMoving);
    const isTalking = hiago.speechTimer > 0;
    const stride = isMoving ? Math.sin(hiago.walkCycle) : 0;
    const walkBounce = isMoving ? Math.abs(Math.sin(hiago.walkCycle)) * 3.5 : 0;
    const facing = hiago.facing || 1;
    const baseY = GROUND_Y + (isKneeling ? 8 : 0);

    if (hiago.leashAttached && lua) {
      ctx.save();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(hiago.x + facing * 15, baseY - 38 - walkBounce);
      ctx.quadraticCurveTo((hiago.x + lua.x) * 0.5, baseY - 22, lua.x, (lua.y || GROUND_Y) - 16);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(hiago.x, baseY - walkBounce);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, walkBounce + 2 - (isKneeling ? 8 : 0), 19, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const legSwing = stride * 11;
    const backLegX = -5 - legSwing * 0.7;
    const frontLegX = 5 + legSwing * 0.7;
    const backFootY = isKneeling ? -6 : Math.min(0, stride * 4);
    const frontFootY = isKneeling ? -4 : Math.min(0, -stride * 4);

    ctx.fillStyle = '#335876';
    ctx.beginPath();
    ctx.moveTo(-8, -28);
    ctx.lineTo(-1, -28);
    ctx.lineTo(backLegX + 4, backFootY - 4);
    ctx.lineTo(backLegX - 4, backFootY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(backLegX - 6, backFootY - 6, 12, 6, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hiago.pants || '#3c678a';
    ctx.beginPath();
    ctx.moveTo(1, -28);
    ctx.lineTo(8, -28);
    ctx.lineTo(frontLegX + 4, frontFootY - 4);
    ctx.lineTo(frontLegX - 4, frontFootY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(frontLegX - 6, frontFootY - 6, 12, 6, 3);
    ctx.fill();
    ctx.stroke();

    const armSwing = -stride * 12;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-facing * 12, -52);
    ctx.lineTo(-facing * 16 + armSwing * 0.7, -34 - Math.abs(stride) * 2);
    ctx.stroke();
    ctx.strokeStyle = hiago.skin || '#f1c29f';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = hiago.shirt || '#6ec447';
    ctx.beginPath();
    ctx.roundRect(-13, -60, 26, 34, 8);
    ctx.fill();
    ctx.stroke();

    const frontHandX = isKneeling ? facing * 22 : facing * 16 - armSwing * 0.65;
    const frontHandY = isKneeling ? -26 : -37 - Math.abs(stride) * 2;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(facing * 12, -52);
    ctx.lineTo(frontHandX, frontHandY);
    ctx.stroke();
    ctx.strokeStyle = hiago.skin || '#f1c29f';
    ctx.lineWidth = 5;
    ctx.stroke();

    if (!hiago.leashAttached) {
      const sway = Math.sin(t * 7 + stride * 2) * 5;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(frontHandX, frontHandY);
      ctx.quadraticCurveTo(frontHandX + facing * 8 + sway, frontHandY + 13, frontHandX + facing * 2 + sway, frontHandY + 23);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(frontHandX + facing * 2 + sway, frontHandY + 23, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = hiago.skin || '#f1c29f';
    ctx.beginPath();
    ctx.arc(0, -74, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hiago.hair || '#9d7635';
    ctx.beginPath();
    ctx.moveTo(-14, -77);
    ctx.lineTo(-10, -91);
    ctx.lineTo(-4, -85);
    ctx.lineTo(1, -93);
    ctx.lineTo(6, -85);
    ctx.lineTo(12, -90);
    ctx.lineTo(14, -77);
    ctx.quadraticCurveTo(0, -82, -14, -77);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const eyeShift = facing * 2;
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5 + eyeShift, -75, 2.2, 0, Math.PI * 2);
    ctx.arc(5 + eyeShift, -75, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5.6 + eyeShift, -75.8, 0.8, 0, Math.PI * 2);
    ctx.arc(4.4 + eyeShift, -75.8, 0.8, 0, Math.PI * 2);
    ctx.fill();

    const liveLevel = hiago.isVoiceActive && scene.isVoicePlaying ? Math.max(0, Math.min(1, scene.voiceMouthLevel || 0)) : 0;
    const fallbackTalk = isTalking && !scene.isVoicePlaying ? 0.35 + Math.abs(Math.sin(t * 15)) * 0.45 : 0;
    const mouthOpen = liveLevel > 0.04 ? liveLevel : fallbackTalk;

    if (mouthOpen > 0.08) {
      const mh = 2.2 + mouthOpen * 6.2;
      const mw = 4.2 + mouthOpen * 2.4;
      ctx.fillStyle = '#450a0a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(eyeShift, -67.5, mw, mh * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (mh > 4) {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.ellipse(eyeShift, -65.5, mw * 0.55, mh * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(eyeShift, -68.5, 4.5, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-22, walkBounce + 6, 44, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hiago', 0, walkBounce + 17);
    ctx.restore();

    if (hiago.speechTimer > 0 && hiago.speechText) {
      this.drawCompactSpeechBubble(ctx, hiago.x, baseY - 102 - walkBounce, hiago.speechText);
    }
  }

  drawCompactSpeechBubble(ctx, cx, bottomY, text) {
    ctx.save();
    ctx.font = 'bold 12px sans-serif';
    const maxW = 290;
    const words = String(text).split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxW - 22 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    let boxW = 88;
    for (const ln of lines) {
      boxW = Math.max(boxW, ctx.measureText(ln).width + 22);
    }
    boxW = Math.min(maxW, boxW);
    const lineH = 16;
    const h = 12 + lines.length * lineH;
    const clampedCx = Math.max(boxW * 0.5 + 8, Math.min(this.width - boxW * 0.5 - 8, cx));
    const x = clampedCx - boxW / 2;
    const y = Math.max(58, bottomY - h);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], clampedCx, y + 18 + i * lineH);
    }
    ctx.restore();
  }

  drawFindLuaHudIndicator(ctx, scene) {
    const fl = scene.findLuaState;
    if (!fl || fl.phase === 'done') return;

    let label = '';
    if (fl.phase === 'searching') {
      const found = (fl.cluesFound || []).length;
      label =
        found < 4
          ? `🗣️ Pergunte aos 4 moradores (Mãozinha Q/✋): ${found}/4`
          : '👀 Fique de olho atrás das casas! Clique na Lua quando ela aparecer!';
    } else if (fl.phase === 'comingToLeash') {
      label = '🐶✨ A Lua está vindo para a coleira do Hiago!';
    } else if (fl.phase === 'leashing') {
      label = '💖 Hiago colocando a coleira na Lua! (+50 🪙)';
    } else if (fl.phase === 'returningHome') {
      label = '🔑 Chave de Ouro recebida! Vá abrir o Portão no final da rua! ➡';
    } else if (fl.phase === 'keyHandover') {
      label = '🔑✨ Hiago entregando a Chave de Ouro para o Pirulito!';
    }
    if (!label) return;

    ctx.save();
    ctx.font = 'bold 14px sans-serif';
    const w = ctx.measureText(label).width + 28;
    const x = (this.width - w) * 0.5;
    const y = 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(label, this.width * 0.5, y + 20);
    ctx.restore();
  }

  // =========================================================================
  // CHEFÃO MINGAL 3D — ARENA ESCRITÓRIO (DIA) + SPRITESHEETS 3D + CHAVE DO RIO
  // =========================================================================

  drawMingalOfficeBackground(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime || 0;

    const officeBg = this.assets.get('bossOffice');
    if (officeBg && officeBg.complete && officeBg.naturalWidth > 0) {
      ctx.drawImage(officeBg, 0, 0, w, h);
      return;
    }

    const wallGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    wallGrad.addColorStop(0, '#e2e8f0');
    wallGrad.addColorStop(0.65, '#f1f5f9');
    wallGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, GROUND_Y);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, w, 24);
    for (let lx = 140; lx < w - 100; lx += 240) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.fillRect(lx, 8, 110, 10);
      ctx.strokeRect(lx, 8, 110, 10);
    }

    const winStartX = Math.round(w * 0.19);
    const winW = Math.round(w * 0.62);
    const winY = 48;
    const winH = 148;
    const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(winStartX, winY, winW, winH);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let c = 0; c < 3; c += 1) {
      const cx = winStartX + 70 + ((c * 190 + t * 8) % (winW - 120));
      const cy = winY + 34 + (c % 2) * 24;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 4, 22, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#22c55e';
    for (let ax = winStartX + 24; ax < winStartX + winW - 20; ax += 64) {
      ctx.beginPath();
      ctx.arc(ax, winY + winH - 12, 26, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.strokeRect(winStartX, winY, winW, winH);
    for (let d = 1; d < 4; d += 1) {
      const dx = winStartX + (winW * d) / 4;
      ctx.beginPath();
      ctx.moveTo(dx, winY);
      ctx.lineTo(dx, winY + winH);
      ctx.stroke();
    }

    const drawSideOfficeDoor = (dx, label) => {
      ctx.save();
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.fillRect(dx - 10, 146, 108, GROUND_Y - 146);
      ctx.strokeRect(dx - 10, 146, 108, GROUND_Y - 146);

      ctx.fillStyle = '#92400e';
      ctx.fillRect(dx + 4, 174, 80, GROUND_Y - 174);
      ctx.strokeRect(dx + 4, 174, 80, GROUND_Y - 174);

      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(dx + 16, 192, 56, 72);
      ctx.strokeRect(dx + 16, 192, 56, 72);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(dx + 14, 152, 60, 17, 4);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, dx + 44, 164);

      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(dx + 72, 306, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawSideOfficeDoor(18, 'SALA 01');
    drawSideOfficeDoor(w - 108, 'DIRETORIA');

    const deskPositions = [Math.round(w * 0.25), Math.round(w * 0.5), Math.round(w * 0.75)];
    for (const dx of deskPositions) {
      ctx.save();
      ctx.translate(dx, GROUND_Y - 46);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-20, -68, 40, 36, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d97706';
      ctx.fillRect(-64, -36, 128, 12);
      ctx.strokeRect(-64, -36, 128, 12);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-58, -24, 116, 54);
      ctx.strokeRect(-58, -24, 116, 54);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-62, -24, 8, 60);
      ctx.fillRect(54, -24, 8, 60);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-24, -74, 48, 30);
      ctx.strokeRect(-24, -74, 48, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-20, -70, 40, 22);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-5, -44, 10, 8);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(32, -48, 10, 12);
      ctx.strokeRect(32, -48, 10, 12);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(-44, -48, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(-50, -44, 12, 8);
      ctx.restore();
    }

    ctx.fillStyle = '#d6c3a5';
    ctx.fillRect(0, GROUND_Y - 12, w, h - (GROUND_Y - 12));
    ctx.strokeStyle = '#a89070';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 12);
    ctx.lineTo(w, GROUND_Y - 12);
    ctx.stroke();
    for (let px = 0; px < w; px += 68) {
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y - 12);
      ctx.lineTo(px - 24, h);
      ctx.stroke();
    }
  }

  drawBossMingal(ctx, boss, scene) {
    const t = scene.elapsedTime || 0;
    const stateMap = {
      idle: { key: 'mingal_idle', frames: 12, fps: 9, loop: true },
      walk: { key: 'mingal_walk', frames: 12, fps: 12, loop: true },
      jump: { key: 'mingal_jump', frames: 10, fps: 11, loop: false },
      capoeiraWindup: { key: 'mingal_idle', frames: 12, fps: 10, loop: true },
      capoeira: { key: 'mingal_capoeira', frames: 16, fps: 12, loop: true },
      punch: { key: 'mingal_punch', frames: 10, fps: 13, loop: false },
      combo: { key: 'mingal_combo', frames: 14, fps: 13, loop: true },
      hurt: { key: 'mingal_hurt', frames: 10, fps: 11, loop: false },
      defeat: { key: 'mingal_defeat', frames: 12, fps: 9, loop: false },
      victory: { key: 'mingal_victory', frames: 10, fps: 9, loop: true }
    };

    const effectiveState =
      boss.actionState === 'walk' && Math.abs(boss.vx || 0) < 12 ? 'idle' : boss.actionState;
    const st = stateMap[effectiveState] || stateMap.idle;
    const sheet = this.assets.get(st.key);
    const drawW = 256;
    const drawH = 224;

    ctx.save();
    // Brilho dourado suave e estável no chão durante a capoeira (sem pisca-pisca)
    if (boss.actionState === 'capoeira') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.ellipse(boss.x, GROUND_Y + 2, 66, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(boss.x, GROUND_Y + 2, 50, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(boss.x, boss.y + 16);
    if ((boss.facing || -1) < 0) {
      ctx.scale(-1, 1);
    }

    if (sheet && sheet.complete && sheet.naturalWidth > 0) {
      const frameW = Math.floor(sheet.naturalWidth / st.frames);
      const frameH = sheet.naturalHeight;
      const rawIdx = Math.floor((boss.animTimer || 0) * st.fps);
      const frameIdx = st.loop ? rawIdx % st.frames : Math.min(st.frames - 1, rawIdx);
      ctx.drawImage(
        sheet,
        frameIdx * frameW,
        0,
        frameW,
        frameH,
        -drawW * 0.5,
        -drawH,
        drawW,
        drawH
      );
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-26, -110, 52, 100);
    }
    ctx.restore();

    if (boss.speechTimer > 0 && boss.speechText) {
      this.drawCompactSpeechBubble(ctx, boss.x, boss.y - 178, boss.speechText);
    }

    if (boss.keyDropped && (!boss.keyCollected || (boss.keyCelebrationTimer || 0) > 0)) {
      const isCelebration = Boolean(boss.keyCollected && (boss.keyCelebrationTimer || 0) > 0);
      const kx = isCelebration ? scene.player.x : boss.keyX;
      const ky = isCelebration
        ? scene.player.y - 110 + Math.sin(t * 10) * 5
        : (boss.keyY || GROUND_Y - 42) + (boss.keyHandoverState === 'waiting' ? Math.sin(t * 6) * 5 : 0);
      ctx.save();
      ctx.translate(kx, ky);
      if (boss.keyHandoverState === 'flying') {
        ctx.rotate(t * 10);
      }
      ctx.fillStyle = isCelebration ? 'rgba(74, 222, 128, 0.35)' : 'rgba(250, 204, 21, 0.38)';
      ctx.beginPath();
      ctx.arc(0, 0, 26 + Math.sin(t * 10) * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-10, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(0, -3.5, 22, 7);
      ctx.strokeRect(0, -3.5, 22, 7);
      ctx.fillRect(14, 3.5, 4, 7);
      ctx.fillRect(20, 3.5, 4, 7);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      const kLabel = isCelebration ? '🔑✨ Chave do Rio!' : '🔑 Chave Secreta do Rio!';
      ctx.strokeText(kLabel, kx, ky - 26);
      ctx.fillText(kLabel, kx, ky - 26);
      ctx.restore();
    }
  }

  // =========================================================================
  // FLIPERAMA SPACE INVADERS NO BAR DO MAZOLA (DEMO AO VIVO + 1ª PESSOA)
  // =========================================================================

  drawSpaceInvadersCabinet(ctx, scene) {
    const t = scene.elapsedTime || 0;
    const cx = 826;
    const baseY = GROUND_Y;

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Corpo da máquina arcade clássica
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(-42, -162, 84, 162, 8);
    ctx.fill();
    ctx.stroke();

    // Faixas laterais neon
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(-40, -158, 5, 154);
    ctx.fillRect(35, -158, 5, 154);

    // Letreiro luminoso superior (Marquee)
    ctx.fillStyle = Math.sin(t * 5) > 0 ? '#facc15' : '#fb923c';
    ctx.fillRect(-34, -156, 68, 22);
    ctx.strokeRect(-34, -156, 68, 22);
    ctx.fillStyle = '#1e1b4b';
    ctx.font = 'bold 8.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE INVADERS', 0, -142);

    // Mini-tela CRT com DEMO AO VIVO rodando sozinha!
    const sx = -32;
    const sy = -128;
    const sw = 64;
    const sh = 56;
    ctx.fillStyle = '#020617';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, sw, sh);

    // Mini invasores marchando na demo
    const demoShift = Math.sin(t * 2.2) * 8;
    const demoColors = ['#f43f5e', '#facc15', '#4ade80'];
    for (let r = 0; r < 3; r += 1) {
      ctx.fillStyle = demoColors[r];
      for (let c = 0; c < 5; c += 1) {
        const ix = sx + 10 + c * 10 + demoShift;
        const iy = sy + 9 + r * 9 + ((Math.floor(t * 3) + c) % 2);
        ctx.fillRect(ix, iy, 5, 4);
      }
    }
    // Mini nave na demo atirando laser verde!
    const demoShipX = sx + sw * 0.5 + Math.sin(t * 2.8) * 18;
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(demoShipX - 5, sy + sh - 9, 10, 4);
    ctx.fillRect(demoShipX - 2, sy + sh - 12, 4, 3);
    const demoLaserY = sy + sh - 14 - ((t * 75) % 40);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(demoShipX - 1, demoLaserY, 2, 7);

    // Painel de controle com joystick + botão vermelho
    ctx.fillStyle = '#312e81';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(-38, -68, 76, 18);
    ctx.strokeRect(-38, -68, 76, 18);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-16, -63, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(16, -59, 3.5, 0, Math.PI * 2);
    ctx.arc(26, -59, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Ficheiro de moedas
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -38, 28, 22);
    ctx.strokeRect(-14, -38, 28, 22);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-8, -32, 6, 10);
    ctx.fillRect(2, -32, 6, 10);

    // Indicação clicável quando o Pirulito está no Bar do Mazola
    const near = Math.abs((scene.player?.x || 0) - cx) < 115;
    if (near || Math.sin(t * 4) > 0.2) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-48, -188, 96, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👾 JOGAR (1 min)', 0, -173);
    }
    ctx.restore();
  }

  drawSpaceInvadersFirstPerson(ctx, scene) {
    const ag = scene.arcadeGame;
    if (!ag || !ag.open) return;
    const t = scene.elapsedTime || 0;
    const w = this.width;
    const h = this.height;

    ctx.save();
    // Fundo escuro escurecendo o bar atrás
    ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
    ctx.fillRect(0, 0, w, h);

    // Gabinete Arcade 1ª Pessoa centralizado (elevado para deixar PAUSA e SAIR livres abaixo)
    const cabW = Math.min(680, w - 44);
    const cabH = Math.min(420, h - 92);
    const cabX = (w - cabW) * 0.5;
    const cabY = Math.max(12, (h - cabH) * 0.5 - 24);

    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cabX, cabY, cabW, cabH, 16);
    ctx.fill();
    ctx.stroke();

    // Topo luminoso do gabinete
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cabX + 16, cabY + 12, cabW - 32, 34);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(cabX + 16, cabY + 12, cabW - 32, 34);

    const secs = Math.ceil(ag.timeLeft || 0);
    const mm = Math.floor(secs / 60);
    const ss = String(secs % 60).padStart(2, '0');
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`👾 SPACE INVADERS • ONDA ${ag.wave}`, cabX + 28, cabY + 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = secs <= 10 ? '#f87171' : '#4ade80';
    ctx.fillText(`🪙 +${ag.coinsEarned}   ⏱️ ${mm}:${ss}`, cabX + cabW - 28, cabY + 34);

    // Tela CRT do jogo
    const scrX = cabX + 22;
    const scrY = cabY + 56;
    const scrW = cabW - 44;
    const scrH = cabH - 102;
    ctx.fillStyle = ag.hitFlash > 0 ? '#450a0a' : '#020617';
    ctx.fillRect(scrX, scrY, scrW, scrH);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(scrX, scrY, scrW, scrH);

    // Estrelinhas sutis no fundo espacial
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let s = 0; s < 24; s += 1) {
      const sx = scrX + ((s * 97 + 19) % Math.max(10, Math.floor(scrW - 6)));
      const sy = scrY + ((s * 61 + Math.floor(t * 12)) % Math.max(10, Math.floor(scrH - 6)));
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Alienígenas invasores pixelados animados
    const poseAlt = ag.marchStep % 2 === 0;
    for (const inv of ag.invaders || []) {
      if (!inv.alive) continue;
      const ix = scrX + inv.x * scrW;
      const iy = scrY + inv.y * scrH;
      ctx.fillStyle = inv.color || '#4ade80';
      // Corpo pixelado clássico
      ctx.fillRect(ix - 12, iy - 6, 24, 10);
      ctx.fillRect(ix - 8, iy - 10, 16, 4);
      ctx.fillRect(ix - 14, iy - 2 + (poseAlt ? 0 : 3), 4, 6);
      ctx.fillRect(ix + 10, iy - 2 + (poseAlt ? 0 : 3), 4, 6);
      ctx.fillRect(ix - 7, iy + 4, 4, poseAlt ? 4 : 2);
      ctx.fillRect(ix + 3, iy + 4, 4, poseAlt ? 4 : 2);
      // Olhinhos pretos
      ctx.fillStyle = '#020617';
      ctx.fillRect(ix - 6, iy - 4, 4, 4);
      ctx.fillRect(ix + 2, iy - 4, 4, 4);
    }

    // Tiros do jogador (lasers verdes neon)
    ctx.fillStyle = '#4ade80';
    for (const b of ag.bullets || []) {
      ctx.fillRect(scrX + b.x * scrW - 2, scrY + b.y * scrH - 8, 4, 14);
    }

    // Tiros dos invasores (vermelhos)
    ctx.fillStyle = '#f43f5e';
    for (const eb of ag.enemyBullets || []) {
      ctx.fillRect(scrX + eb.x * scrW - 2, scrY + eb.y * scrH - 5, 4, 12);
    }

    // Explosões pixeladas
    for (const ex of ag.explosions || []) {
      const exX = scrX + ex.x * scrW;
      const exY = scrY + ex.y * scrH;
      ctx.fillStyle = ex.color || '#facc15';
      for (let k = 0; k < 6; k += 1) {
        const a = (Math.PI * 2 * k) / 6;
        const r = (0.3 - ex.timer) * 48;
        ctx.fillRect(exX + Math.cos(a) * r - 2, exY + Math.sin(a) * r - 2, 5, 5);
      }
    }

    // Nave do Pirulito embaixo
    const shipPx = scrX + ag.shipX * scrW;
    const shipPy = scrY + 0.9 * scrH;
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(shipPx - 18, shipPy, 36, 10);
    ctx.fillRect(shipPx - 10, shipPy - 6, 20, 6);
    ctx.fillRect(shipPx - 3, shipPy - 12, 6, 6);

    // Rodapé de controles
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🕹️ Joystick / Setas: Mover  •  ✋ Mãozinha (Q): Atirar  •  🚪 S: Sair do Fliperama', w * 0.5, cabY + cabH - 16);
    ctx.restore();
  }

  // =========================================================================
  // JUKEBOX RETRÔ NO BAR DO MAZOLA (3 MÚSICAS SELECIONÁVEIS)
  // =========================================================================

  drawBarMazolaJukebox(ctx, scene) {
    const t = scene.elapsedTime || 0;
    const jx = 152;
    const jy = GROUND_Y;
    const near = scene.player && Math.abs(scene.player.x - jx) < 48;
    const playing = Boolean(scene.barMazola && scene.barMazola.jukeboxTrack);

    ctx.save();
    ctx.translate(jx, jy);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gabinete de madeira retrô com topo em arco
    ctx.fillStyle = '#7c2d12';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-29, 0);
    ctx.lineTo(-29, -98);
    ctx.arc(0, -98, 29, Math.PI, 0, false);
    ctx.lineTo(29, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arco neon animado (amarelo/rosa/ciano)
    const hue = (t * (playing ? 120 : 35)) % 360;
    ctx.strokeStyle = `hsl(${hue}, 95%, 62%)`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-23, -8);
    ctx.lineTo(-23, -96);
    ctx.arc(0, -96, 23, Math.PI, 0, false);
    ctx.lineTo(23, -8);
    ctx.stroke();

    // Visor superior com disco de vinil girando
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -94, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(0, -94);
    ctx.rotate(playing ? t * 4.5 : t * 0.6);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0.2, 1.4);
    ctx.stroke();
    ctx.restore();

    // Grade de alto-falante dourada retrô
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-16, -68, 32, 46, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
    for (let gy = -60; gy <= -28; gy += 8) {
      ctx.beginPath();
      ctx.moveTo(-12, gy);
      ctx.lineTo(12, gy);
      ctx.stroke();
    }

    // Painel de seleção de botões
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-15, -78, 30, 8);
    const btnColors = ['#f43f5e', '#facc15', '#38bdf8', '#4ade80'];
    for (let bi = 0; bi < 4; bi += 1) {
      ctx.fillStyle = btnColors[bi];
      ctx.fillRect(-12 + bi * 7, -76, 4.5, 4);
    }

    // Notas musicais flutuantes quando estiver tocando
    if (playing) {
      const notes = ['🎵', '🎶', '🎵'];
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < 3; i += 1) {
        const phase = (t * 0.85 + i * 0.33) % 1;
        const nx = Math.sin(t * 3 + i * 2) * 18;
        const ny = -132 - phase * 44;
        ctx.globalAlpha = Math.max(0, 1 - phase);
        ctx.fillStyle = i === 1 ? '#fde047' : '#7dd3fc';
        ctx.fillText(notes[i], nx, ny);
      }
      ctx.globalAlpha = 1;
    }

    // Plaquinha acima da Jukebox
    const bob = near ? Math.sin(t * 7) * 3 : 0;
    ctx.fillStyle = near ? '#fde047' : 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = playing ? '#4ade80' : '#f472b6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-42, -156 + bob, 84, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = near ? OUTLINE : '#fef08a';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(playing ? '🎶 TOCANDO' : '🎵 JUKEBOX', 0, -144 + bob);

    ctx.restore();
  }

  drawJukeboxFirstPerson(ctx, scene) {
    const w = this.width;
    const h = this.height;
    const t = scene.elapsedTime || 0;
    const tracks = scene.jukeboxTracks || [];
    const cursor = scene.barMazola ? scene.barMazola.shelfCursor || 0 : 0;
    const activeTrack = scene.barMazola ? scene.barMazola.jukeboxTrack : null;

    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
    ctx.fillRect(0, 0, w, h);

    const panelW = Math.min(540, w - 48);
    const panelH = Math.min(395, h - 48);
    const px = (w - panelW) * 0.5;
    const py = (h - panelH) * 0.5;

    // Moldura neon retrô
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(px, py, panelW, panelH, 18);
    ctx.fill();
    ctx.stroke();

    // Cabeçalho
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px + 16, py + 14, panelW - 32, 44, 10);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎵 JUKEBOX DO BAR DO MAZOLA', px + 30, py + 36);

    // Botão Fechar (X)
    const closeW = 84;
    const closeH = 30;
    const closeX = px + panelW - closeW - 24;
    const closeY = py + 21;
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(closeX, closeY, closeW, closeH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✖ Fechar', closeX + closeW * 0.5, closeY + closeH * 0.5);
    this.firstPersonRects.push({ x: closeX, y: closeY, w: closeW, h: closeH, action: 'close' });

    // Lista das 3 músicas + Parar
    const listX = px + 22;
    const listW = panelW - 44;
    const rowH = 62;
    const gap = 10;
    let curY = py + 72;

    tracks.forEach((tr, idx) => {
      const isSelected = idx === cursor;
      const isPlaying = activeTrack && activeTrack === tr.id;
      ctx.fillStyle = isPlaying
        ? 'rgba(22, 101, 52, 0.92)'
        : isSelected
          ? 'rgba(56, 189, 248, 0.25)'
          : 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = isPlaying ? '#4ade80' : isSelected ? '#fde047' : '#475569';
      ctx.lineWidth = isSelected || isPlaying ? 3 : 1.8;
      ctx.beginPath();
      ctx.roundRect(listX, curY, listW, rowH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = '26px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.icon || '🎵', listX + 16, curY + rowH * 0.5);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(tr.title, listX + 58, curY + 22);

      ctx.fillStyle = isPlaying ? '#bbf7d0' : '#cbd5e1';
      ctx.font = '13px sans-serif';
      ctx.fillText(tr.subtitle, listX + 58, curY + 43);

      // Badge à direita
      const badgeTxt = isPlaying
        ? (Math.floor(t * 3) % 2 === 0 ? '🔊 TOCANDO ♫' : '🔊 TOCANDO ♪')
        : tr.id === 'stop'
          ? '⏹️ PARAR'
          : '▶ TOCAR';
      ctx.fillStyle = isPlaying ? '#4ade80' : '#fde047';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(badgeTxt, listX + listW - 16, curY + rowH * 0.5);

      this.firstPersonRects.push({
        x: listX,
        y: curY,
        w: listW,
        h: rowH,
        action: 'jukebox',
        track: tr,
        index: idx
      });
      curY += rowH + gap;
    });

    // Dica no rodapé
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Clique / Toque na música ou use Setas + Mãozinha (Q) • S / ESC para fechar', w * 0.5, py + panelH - 16);
    ctx.restore();
  }

  // =========================================================================
  // FLIPERAMA TETRIS NO BAR DO MAZOLA (DEMO AO VIVO + 1ª PESSOA • +5 🪙/LINHA)
  // =========================================================================

  drawTetrisCabinet(ctx, scene) {
    const t = scene.elapsedTime || 0;
    const cx = 908;
    const baseY = GROUND_Y;

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Corpo da máquina arcade retrô roxa/azul
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.roundRect(-38, -162, 76, 162, 8);
    ctx.fill();
    ctx.stroke();

    // Faixas laterais neon ciano
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-36, -158, 4.5, 154);
    ctx.fillRect(31.5, -158, 4.5, 154);

    // Letreiro luminoso TETRIS
    ctx.fillStyle = Math.sin(t * 5 + 1.5) > 0 ? '#38bdf8' : '#a855f7';
    ctx.fillRect(-30, -156, 60, 22);
    ctx.strokeRect(-30, -156, 60, 22);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TETRIS', 0, -141);

    // Mini tela CRT rodando demo animada de blocos caindo!
    ctx.fillStyle = '#020617';
    ctx.fillRect(-28, -128, 56, 66);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-28, -128, 56, 66);

    // Blocos empilhados na base da demo
    const demoCols = ['#f43f5e', '#facc15', '#4ade80', '#22d3ee', '#c084fc', '#fb923c'];
    for (let c = 0; c < 6; c += 1) {
      ctx.fillStyle = demoCols[c];
      ctx.fillRect(-24 + c * 8, -70, 7, 6);
      if (c !== 2 && c !== 5) {
        ctx.fillStyle = demoCols[(c + 2) % demoCols.length];
        ctx.fillRect(-24 + c * 8, -77, 7, 6);
      }
    }
    // Peça T caindo na demo
    const fallStep = Math.floor((t * 4.2) % 7);
    const fy = -122 + fallStep * 7;
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(-8, fy, 7, 6);
    ctx.fillRect(-16, fy + 7, 7, 6);
    ctx.fillRect(-8, fy + 7, 7, 6);
    ctx.fillRect(0, fy + 7, 7, 6);

    // Painel de controle (joystick + botões)
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(-32, -56, 64, 16);
    ctx.strokeRect(-32, -56, 64, 16);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-15, -48, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(8, -48, 3.2, 0, Math.PI * 2);
    ctx.arc(19, -48, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Plaquinha interativa acima quando Pirulito se aproxima
    const near = scene.player && Math.abs(scene.player.x - cx) < 62;
    const bob = near ? Math.sin(t * 7) * 3 : 0;
    ctx.fillStyle = near ? '#fde047' : 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-44, -186 + bob, 88, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = near ? OUTLINE : '#7dd3fc';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧱 TETRIS (+5🪙)', 0, -175 + bob);
    ctx.restore();
  }

  drawTetrisFirstPerson(ctx, scene) {
    const tg = scene.tetrisGame;
    if (!tg || !tg.open) return;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
    ctx.fillRect(0, 0, w, h);

    // Gabinete 1ª pessoa elevado para deixar PAUSA e SAIR livres abaixo
    const cabW = Math.min(540, w - 44);
    const cabH = Math.min(430, h - 88);
    const cabX = (w - cabW) * 0.5;
    const cabY = Math.max(10, (h - cabH) * 0.5 - 24);

    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cabX, cabY, cabW, cabH, 16);
    ctx.fill();
    ctx.stroke();

    // Topo luminoso
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cabX + 16, cabY + 10, cabW - 32, 32);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(cabX + 16, cabY + 10, cabW - 32, 32);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🧱 TETRIS • LINHAS: ${tg.lines}`, cabX + 26, cabY + 26);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4ade80';
    ctx.fillText(`🪙 +${tg.coinsEarned}  (∞)`, cabX + cabW - 26, cabY + 26);

    // Tabuleiro 10x20 centralizado à esquerda do painel lateral
    const boardAreaH = cabH - 82;
    const cell = Math.max(12, Math.floor(boardAreaH / 20));
    const boardW = cell * 10;
    const boardH = cell * 20;
    const boardX = cabX + Math.round((cabW - boardW - 140) * 0.5);
    const boardY = cabY + 50;

    ctx.fillStyle = tg.flashTimer > 0 ? '#14532d' : '#020617';
    ctx.fillRect(boardX, boardY, boardW, boardH);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(boardX, boardY, boardW, boardH);

    // Grade sutil
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let c = 1; c < 10; c += 1) {
      ctx.beginPath();
      ctx.moveTo(boardX + c * cell, boardY);
      ctx.lineTo(boardX + c * cell, boardY + boardH);
      ctx.stroke();
    }
    for (let r = 1; r < 20; r += 1) {
      ctx.beginPath();
      ctx.moveTo(boardX, boardY + r * cell);
      ctx.lineTo(boardX + boardW, boardY + r * cell);
      ctx.stroke();
    }

    const drawCell = (gx, gy, color, alpha = 1) => {
      const px = boardX + gx * cell;
      const py = boardY + gy * cell;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(px + 2, py + 2, cell - 4, 3);
      ctx.strokeStyle = 'rgba(2,6,23,0.65)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
      ctx.restore();
    };

    // Blocos fixados
    for (let r = 0; r < 20; r += 1) {
      for (let c = 0; c < 10; c += 1) {
        if (tg.board[r][c]) drawCell(c, r, tg.board[r][c], 1);
      }
    }

    // Peça fantasma (ghost drop preview) + peça atual
    if (tg.current) {
      const p = tg.current;
      let ghostY = p.y;
      while (true) {
        let hit = false;
        for (let r = 0; r < p.matrix.length; r += 1) {
          for (let c = 0; c < p.matrix[r].length; c += 1) {
            if (!p.matrix[r][c]) continue;
            const nx = p.x + c;
            const ny = ghostY + 1 + r;
            if (ny >= 20 || (ny >= 0 && tg.board[ny][nx])) hit = true;
          }
        }
        if (hit) break;
        ghostY += 1;
      }
      for (let r = 0; r < p.matrix.length; r += 1) {
        for (let c = 0; c < p.matrix[r].length; c += 1) {
          if (!p.matrix[r][c]) continue;
          if (ghostY + r >= 0) drawCell(p.x + c, ghostY + r, p.color, 0.22);
          if (p.y + r >= 0) drawCell(p.x + c, p.y + r, p.color, 1);
        }
      }
    }

    // Painel lateral direito: PRÓXIMA PEÇA + PRÊMIO
    const sideX = boardX + boardW + 18;
    const sideW = 122;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sideX, boardY, sideW, 112, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PRÓXIMA', sideX + sideW * 0.5, boardY + 18);

    if (tg.next) {
      const nm = tg.next.matrix;
      const nc = 16;
      const offX = sideX + (sideW - nm[0].length * nc) * 0.5;
      const offY = boardY + 42 + (60 - nm.length * nc) * 0.5;
      for (let r = 0; r < nm.length; r += 1) {
        for (let c = 0; c < nm[r].length; c += 1) {
          if (!nm[r][c]) continue;
          ctx.fillStyle = tg.next.color;
          ctx.fillRect(offX + c * nc + 1, offY + r * nc + 1, nc - 2, nc - 2);
        }
      }
    }

    // Cartão de recompensa (+5 moedas por linha)
    ctx.fillStyle = 'rgba(22, 101, 52, 0.72)';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sideX, boardY + 126, sideW, 74, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bbf7d0';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('PRÊMIO', sideX + sideW * 0.5, boardY + 146);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('+5 🪙 / LINHA', sideX + sideW * 0.5, boardY + 170);

    // Rodapé de controles
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      '⬅➡ Mover  •  ✋ Q / ⬆ Girar  •  ⬇ Acelerar  •  Espaço: Descer  •  S: Sair',
      w * 0.5,
      cabY + cabH - 14
    );
    ctx.restore();
  }

  drawPlayerInitialsBubble(ctx, x, y, initials, color = '#38bdf8') {
    const label = String(initials || 'JG').slice(0, 3).toUpperCase();
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-18, -14, 36, 20, 9);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.lineTo(0, 12);
    ctx.lineTo(4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -4);
    ctx.restore();
  }

  drawMultiplayerGemNecklace(ctx, gemColor, t = 0, cx = 1, cy = -51) {
    ctx.save();
    // Corrente dourada contornando o pescoço até o pingente
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 10);
    ctx.quadraticCurveTo(cx, cy + 4, cx + 9, cy - 10);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 10);
    ctx.quadraticCurveTo(cx, cy + 4, cx + 9, cy - 10);
    ctx.stroke();

    // Brilho suave pulsante ao redor da pedra preciosa
    const pulse = 0.72 + Math.sin(t * 5.2) * 0.28;
    ctx.shadowColor = gemColor;
    ctx.shadowBlur = 10 * pulse;

    // Aro dourado do pingente
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3);
    ctx.lineTo(cx + 8, cy + 4);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 8, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pedra preciosa lapidada (diamante colorido na cor exclusiva do jogador)
    ctx.fillStyle = gemColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 1.2);
    ctx.lineTo(cx + 6.2, cy + 4);
    ctx.lineTo(cx, cy + 10.2);
    ctx.lineTo(cx - 6.2, cy + 4);
    ctx.closePath();
    ctx.fill();

    // Faceta brilhante branca no topo esquerdo da gema
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 0.5);
    ctx.lineTo(cx - 4.2, cy + 3.8);
    ctx.lineTo(cx - 0.5, cy + 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawRemotePlayers(ctx, scene, onlyInsideBar = false) {
    if (!Array.isArray(scene.remotePlayers) || scene.remotePlayers.length === 0) return;
    for (const rp of scene.remotePlayers) {
      if (!rp || rp.alive === false || rp.inPortal) continue;
      if (Boolean(rp.insideBar) !== Boolean(onlyInsideBar)) continue;
      const vx = Number(rp.vx) || 0;
      const vy = Number(rp.vy) || 0;
      const walkCycle = Number(rp.walkCycle) || 0;
      const fakePlayer = {
        x: rp.x,
        y: rp.y,
        vx,
        vy,
        facing: rp.facing === -1 ? -1 : 1,
        walkCycle,
        actionType: rp.actionType || null,
        actionTimer: Number(rp.actionTimer) || 0,
        onGround: rp.onGround !== false,
        invulnTimer: Number(rp.invulnTimer) || 0,
        abducted: false,
        heldItem: null,
        drunkTimer: 0,
        tankMode: false,
        outfit: rp.outfit || null,
        mpNecklaceColor: rp.color || '#f59e0b'
      };
      ctx.save();
      const remoteScene = {
        ...scene,
        equippedOutfit: rp.outfit || {},
        equippedSlots: Array.isArray(rp.equippedSlots) ? rp.equippedSlots : [null, null],
        hasBackpackItems: Boolean(rp.hasBackpackItems),
        fireplaceState: null
      };
      this.drawPirulito(ctx, fakePlayer, remoteScene);
      if (!onlyInsideBar && rp.dogWalk && Array.isArray(rp.dogWalk.dogs) && rp.dogWalk.dogs.length > 0) {
        this.drawDogWalkCompanion(ctx, rp.dogWalk, fakePlayer, scene);
      }
      if ((rp.hitFlashTimer || 0) > 0) {
        const hitAlpha = Math.min(1, rp.hitFlashTimer / 0.65);
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${(0.42 * hitAlpha).toFixed(2)})`;
        ctx.strokeStyle = `rgba(254, 202, 202, ${(0.9 * hitAlpha).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y - 46, 34 + (1 - hitAlpha) * 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💥', rp.x, rp.y - 54);
        ctx.restore();
      }
      this.drawPlayerInitialsBubble(ctx, rp.x, rp.y - 118, rp.initials || 'JG', rp.color || '#f59e0b');
      ctx.restore();
    }
  }

  drawPartnerAngels(ctx, angels, t = 0) {
    if (!Array.isArray(angels) || angels.length === 0) return;
    for (const a of angels) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a.alpha ?? 1));
      ctx.translate(a.x, a.y);

      const flap = Math.sin(t * 14 + (a.x || 0)) * 0.25;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.rotate(flap);
        ctx.beginPath();
        ctx.ellipse(18, -4, 14, 7, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -25, 11, 3.6, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👼 ' + (a.playerName || a.initials || 'Parceiro'), 0, 18);
      ctx.restore();
    }
  }

  drawSpectatorBanner(ctx, scene) {
    const w = scene.logicalWidth || 960;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 230, 84, 460, 32, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👼 MODO ESPECTADOR — Acompanhe seu colega (você volta na próxima fase!)', w * 0.5, 100);
    ctx.restore();
  }
}