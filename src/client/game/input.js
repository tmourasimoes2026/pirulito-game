export class GameInput {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      hand: false,
      kick: false,
      baton: false,
      ak47: false,
      grenade: false,
      fart: false
    };
    this.pointerMove = { left: false, right: false };
    this.activeButtons = new Map(); // pointerId -> controlName
    this.lastEnemyTap = { id: null, time: 0 };
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0 && window.innerWidth <= 1180));
    this.gamepadKeys = {
      left: false,
      right: false,
      up: false,
      down: false,
      ak47: false
    };
    this.prevGamepad = {
      jump: false,
      kick: false,
      baton: false,
      hand: false,
      grenade: false,
      fart: false,
      pause: false,
      upJump: false,
      uiLeft: false,
      uiRight: false,
      uiDown: false,
      backpack: false
    };
    this.joystickMode =
      typeof window !== 'undefined' && window.localStorage?.getItem('pirulito_joystick_mode') === 'digital'
        ? 'digital'
        : 'analog';
    this.analog = {
      active: false,
      pointerId: null,
      dx: 0,
      dy: 0,
      nx: 0,
      ny: 0,
      upTriggered: false,
      downTriggered: false
    };

    this.boundKeyDown = (e) => this.onKeyDown(e);
    this.boundKeyUp = (e) => this.onKeyUp(e);
    this.boundPointerDown = (e) => this.onPointerDown(e);
    this.boundPointerMove = (e) => this.onPointerMove(e);
    this.boundPointerUp = (e) => this.onPointerUp(e);
    this.boundPointerCancel = (e) => this.onPointerUp(e);

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    canvas.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove, { passive: false });
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerCancel);
  }

  destroy() {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    this.canvas.removeEventListener('pointerdown', this.boundPointerDown);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerCancel);
  }

  reset() {
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
    this.keys.hand = false;
    this.keys.kick = false;
    this.keys.baton = false;
    this.keys.ak47 = false;
    this.keys.grenade = false;
    this.keys.fart = false;
    this.pointerMove.left = false;
    this.pointerMove.right = false;
    this.gamepadKeys.left = false;
    this.gamepadKeys.right = false;
    this.gamepadKeys.up = false;
    this.gamepadKeys.down = false;
    this.gamepadKeys.ak47 = false;
    this.activeButtons.clear();
    this.resetAnalog();
  }

  shouldShowTouchControls() {
    return Boolean(this.isTouchDevice);
  }

  toggleTouchControls() {
    this.isTouchDevice = !this.isTouchDevice;
    return this.isTouchDevice;
  }

  pollGamepad() {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const rawPads = navigator.getGamepads();
    const activePads = [];
    for (let i = 0; i < rawPads.length; i += 1) {
      if (rawPads[i] && rawPads[i].connected) {
        activePads.push(rawPads[i]);
      }
    }
    if (activePads.length === 0) {
      this.gamepadKeys.left = false;
      this.gamepadKeys.right = false;
      this.gamepadKeys.up = false;
      this.gamepadKeys.down = false;
      this.gamepadKeys.ak47 = false;
      return;
    }

    let left = false;
    let right = false;
    let up = false;
    let down = false;
    let jumpPressed = false;
    let kickPressed = false;
    let batonPressed = false;
    let handPressed = false;
    let slot1Pressed = false;
    let slot2Pressed = false;
    let fartPressed = false;
    let pausePressed = false;
    let backpackPressed = false;
    let anyButton = false;

    for (const gp of activePads) {
      const btn = (idx) => Boolean(gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.45));
      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;
      const dpadAxX = gp.axes.length > 6 ? gp.axes[6] || 0 : 0;
      const dpadAxY = gp.axes.length > 7 ? gp.axes[7] || 0 : 0;

      if (axX < -0.32 || dpadAxX < -0.45 || btn(14)) left = true;
      if (axX > 0.32 || dpadAxX > 0.45 || btn(15)) right = true;
      if (axY < -0.35 || dpadAxY < -0.45 || btn(12)) up = true;
      if (axY > 0.35 || dpadAxY > 0.45 || btn(13)) down = true;

      // Suporte a POV Hat (axes[9]) em controles DirectInput/USB genéricos no Windows
      if (gp.axes.length > 9) {
        const pov = gp.axes[9];
        if (pov >= -1.05 && pov <= 1.05) {
          if (Math.abs(pov - -1.0) < 0.12) up = true;
          else if (Math.abs(pov - -0.714) < 0.12) { up = true; right = true; }
          else if (Math.abs(pov - -0.429) < 0.12) right = true;
          else if (Math.abs(pov - -0.143) < 0.12) { down = true; right = true; }
          else if (Math.abs(pov - 0.143) < 0.12) down = true;
          else if (Math.abs(pov - 0.429) < 0.12) { down = true; left = true; }
          else if (Math.abs(pov - 0.714) < 0.12) left = true;
          else if (Math.abs(pov - 1.0) < 0.12) { up = true; left = true; }
        }
      }

      if (btn(0)) jumpPressed = true;
      if (btn(1)) kickPressed = true;
      if (btn(2)) batonPressed = true;
      if (btn(3)) handPressed = true;
      if (btn(4)) slot1Pressed = true;
      if (btn(5)) slot2Pressed = true;
      if (btn(6)) fartPressed = true;
      if (btn(9)) pausePressed = true;
      if (btn(8)) backpackPressed = true;

      if (jumpPressed || kickPressed || batonPressed || handPressed || slot1Pressed || slot2Pressed || fartPressed || pausePressed) {
        anyButton = true;
      }
    }

    if (anyButton && this.callbacks.onUnlockAudio) {
      this.callbacks.onUnlockAudio();
    }

    if (this.isFormModalOrFieldActive()) {
      this.gamepadKeys.left = false;
      this.gamepadKeys.right = false;
      this.gamepadKeys.up = false;
      this.gamepadKeys.down = false;
      this.gamepadKeys.ak47 = false;
      this.prevGamepad.pause = pausePressed;
      this.prevGamepad.backpack = backpackPressed;
      return;
    }

    // Botão Start / Options (9) pausa/retoma; Select / Back (8) abre/fecha a Mochila
    if (pausePressed && !this.prevGamepad.pause && this.callbacks.onPauseButton) {
      this.callbacks.onPauseButton();
    }
    this.prevGamepad.pause = pausePressed;

    if (backpackPressed && !this.prevGamepad.backpack && this.callbacks.onToggleBackpack) {
      this.callbacks.onToggleBackpack();
    }
    this.prevGamepad.backpack = backpackPressed;

    if (this.callbacks.isInputBlocked()) {
      this.gamepadKeys.left = false;
      this.gamepadKeys.right = false;
      this.gamepadKeys.up = false;
      this.gamepadKeys.down = false;
      this.gamepadKeys.ak47 = false;
      return;
    }

    // Navegação nas telas em 1ª pessoa (Mochila e Prateleiras do Bar Mazola)
    if (this.callbacks.isUiOverlayOpen && this.callbacks.isUiOverlayOpen()) {
      if (left && !this.prevGamepad.uiLeft && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(-1, 0);
      if (right && !this.prevGamepad.uiRight && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(1, 0);
      if (up && !this.prevGamepad.upJump && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(0, -1);
      if (down && !this.prevGamepad.uiDown && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(0, 1);
      this.prevGamepad.uiLeft = left;
      this.prevGamepad.uiRight = right;
      this.prevGamepad.upJump = up;
      this.prevGamepad.uiDown = down;
      this.gamepadKeys.left = false;
      this.gamepadKeys.right = false;
      this.gamepadKeys.up = false;
      this.gamepadKeys.down = false;
    } else {
      this.prevGamepad.uiLeft = false;
      this.prevGamepad.uiRight = false;
      this.prevGamepad.uiDown = false;
      this.gamepadKeys.left = left;
      this.gamepadKeys.right = right;
      this.gamepadKeys.up = up;
      this.gamepadKeys.down = down;

      // A / X (botão 0) -> Pular; D-Pad/Analógico para cima -> Apontar para cima / Entrar no Bar Mazola
      if (jumpPressed && !this.prevGamepad.jump) {
        this.callbacks.onJump();
      }
      if (up && !this.prevGamepad.upJump && this.callbacks.onUpPress) {
        this.callbacks.onUpPress();
      }
      this.prevGamepad.jump = jumpPressed;
      this.prevGamepad.upJump = up;
    }

    // B / Círculo (botão 1) -> Chute
    if (kickPressed && !this.prevGamepad.kick) {
      this.callbacks.onKickButton();
    }
    this.prevGamepad.kick = kickPressed;

    // X / Quadrado (botão 2) -> Porrete
    if (batonPressed && !this.prevGamepad.baton) {
      this.callbacks.onBatonButton();
    }
    this.prevGamepad.baton = batonPressed;

    // Y / Triângulo (botão 3) -> Mãozinha
    if (handPressed && !this.prevGamepad.hand) {
      this.callbacks.onHandButton();
    }
    this.prevGamepad.hand = handPressed;

    // L1 / LB (botão 4) -> Botão Livre 1 (Slot 1)
    this.gamepadKeys.ak47 = slot1Pressed;
    if (slot1Pressed && !this.prevGamepad.grenade && this.callbacks.onAk47Fire) {
      this.callbacks.onAk47Fire();
    }
    this.prevGamepad.grenade = slot1Pressed;

    // R1 / RB (botão 5) -> Botão Livre 2 (Slot 2)
    this.gamepadKeys.slot2 = slot2Pressed;
    if (slot2Pressed && !this.prevGamepad.slot2 && this.callbacks.onGrenadeThrow) {
      this.callbacks.onGrenadeThrow();
    }
    this.prevGamepad.slot2 = slot2Pressed;

    // LT / RT / L2 / R2 (botões 6 e 7) -> Pum
    if (fartPressed && !this.prevGamepad.fart) {
      this.callbacks.onFart();
    }
    this.prevGamepad.fart = fartPressed;
  }

  resetAnalog() {
    this.analog.active = false;
    this.analog.pointerId = null;
    this.analog.dx = 0;
    this.analog.dy = 0;
    this.analog.nx = 0;
    this.analog.ny = 0;
    this.analog.upTriggered = false;
    this.analog.downTriggered = false;
  }

  toggleJoystickMode() {
    this.joystickMode = this.joystickMode === 'digital' ? 'analog' : 'digital';
    this.resetAnalog();
    for (const [pid, btn] of this.activeButtons.entries()) {
      if (['left', 'right', 'up', 'down', 'upLeft', 'upRight', 'downLeft', 'downRight'].includes(btn)) {
        this.activeButtons.delete(pid);
      }
    }
    this.updatePointerMoveFlags();
    try {
      window.localStorage.setItem('pirulito_joystick_mode', this.joystickMode);
    } catch {
      // Ignora
    }
  }

  getJoystickState() {
    return {
      mode: this.joystickMode,
      analog: {
        active: this.analog.active,
        dx: this.analog.dx,
        dy: this.analog.dy,
        nx: this.analog.nx,
        ny: this.analog.ny
      }
    };
  }

  getPressedButtons() {
    const pressed = {
      left: this.keys.left,
      right: this.keys.right,
      up: this.keys.up,
      down: this.keys.down,
      upLeft: false,
      upRight: false,
      downLeft: false,
      downRight: false,
      jump: this.keys.jump,
      hand: this.keys.hand,
      kick: this.keys.kick,
      baton: this.keys.baton,
      ak47: this.keys.ak47,
      grenade: this.keys.grenade,
      fart: this.keys.fart || this.prevGamepad.fart
    };
    for (const btn of this.activeButtons.values()) {
      if (btn in pressed) pressed[btn] = true;
    }
    return pressed;
  }

  getDirection() {
    const analogLeft = this.analog.active && this.analog.nx < -0.24;
    const analogRight = this.analog.active && this.analog.nx > 0.24;
    const left = this.keys.left || this.pointerMove.left || analogLeft || this.gamepadKeys.left;
    const right = this.keys.right || this.pointerMove.right || analogRight || this.gamepadKeys.right;
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  getMoveAxis() {
    return this.getDirection();
  }

  getVerticalDirection() {
    const pressed = this.getPressedButtons();
    const analogUp = this.analog.active && this.analog.ny < -0.26;
    const analogDown = this.analog.active && this.analog.ny > 0.26;
    const up = pressed.up || pressed.upLeft || pressed.upRight || analogUp || this.gamepadKeys.up;
    const down = pressed.down || pressed.downLeft || pressed.downRight || analogDown || this.gamepadKeys.down;
    if (up && !down) return -1;
    if (down && !up) return 1;
    return 0;
  }

  isAk47Held() {
    const pressed = this.getPressedButtons();
    return Boolean(pressed.ak47 || this.gamepadKeys.ak47);
  }

  isSlot2Held() {
    const pressed = this.getPressedButtons();
    return Boolean(pressed.grenade || this.gamepadKeys.slot2);
  }

  isAimingUp() {
    return this.getVerticalDirection() < 0;
  }

  isFormModalOrFieldActive(target = null) {
    if (typeof document === 'undefined') return false;
    const isEditable = (el) => {
      if (!el) return false;
      const t = el.tagName;
      return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || Boolean(el.isContentEditable);
    };
    if (isEditable(target) || isEditable(document.activeElement)) return true;
    const devM = document.getElementById('devStageModal');
    if (devM && !devM.classList.contains('hidden')) return true;
    const sugM = document.getElementById('suggestionModal');
    if (sugM && !sugM.classList.contains('hidden')) return true;
    const mpM = document.getElementById('multiplayerModal');
    if (mpM && !mpM.classList.contains('hidden')) return true;
    const trucoM = document.getElementById('trucoModal');
    if (trucoM && !trucoM.classList.contains('hidden')) return true;
    return false;
  }

  onKeyDown(e) {
    if (this.isFormModalOrFieldActive(e.target)) return;
    if (this.callbacks.isInputBlocked()) return;
    const mpVoiceVisible =
      typeof document !== 'undefined' &&
      Boolean(document.getElementById('btnHudVoiceToggle') && !document.getElementById('btnHudVoiceToggle').classList.contains('hidden'));
    if ((e.code === 'KeyS' || (e.code === 'KeyM' && !mpVoiceVisible)) && !e.repeat && this.callbacks.onToggleBackpack) {
      e.preventDefault();
      this.callbacks.onToggleBackpack();
      return;
    }
    const uiOpen = Boolean(this.callbacks.isUiOverlayOpen && this.callbacks.isUiOverlayOpen());
    if (e.code === 'ArrowLeft') {
      e.preventDefault();
      if (uiOpen) {
        if (!e.repeat && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(-1, 0);
      } else {
        this.keys.left = true;
      }
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      if (uiOpen) {
        if (!e.repeat && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(1, 0);
      } else {
        this.keys.right = true;
      }
    } else if (e.code === 'ArrowUp') {
      e.preventDefault();
      if (uiOpen) {
        if (!e.repeat && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(0, -1);
      } else {
        this.keys.up = true;
        if (!e.repeat && this.callbacks.onUpPress) {
          this.callbacks.onUpPress();
        }
      }
    } else if (e.code === 'Space') {
      e.preventDefault();
      this.keys.jump = true;
      if (!e.repeat && !uiOpen) {
        this.callbacks.onJump();
      }
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      if (uiOpen) {
        if (!e.repeat && this.callbacks.onUiNavigate) this.callbacks.onUiNavigate(0, 1);
      } else {
        this.keys.down = true;
      }
    } else if (e.code === 'KeyZ') {
      e.preventDefault();
      this.keys.fart = true;
      if (!e.repeat && !uiOpen) {
        this.callbacks.onFart();
      }
    } else if (e.code === 'KeyQ') {
      e.preventDefault();
      this.keys.hand = true;
      if (!e.repeat) {
        this.callbacks.onHandButton();
      }
    } else if (e.code === 'KeyW') {
      e.preventDefault();
      this.keys.kick = true;
      if (!e.repeat) {
        this.callbacks.onKickButton();
      }
    } else if (e.code === 'KeyE') {
      e.preventDefault();
      this.keys.baton = true;
      if (!e.repeat) {
        this.callbacks.onBatonButton();
      }
    } else if (e.code === 'KeyR') {
      e.preventDefault();
      this.keys.ak47 = true;
      if (this.callbacks.onAk47Fire) {
        this.callbacks.onAk47Fire();
      }
    } else if (e.code === 'KeyT') {
      e.preventDefault();
      this.keys.grenade = true;
      if (!e.repeat && this.callbacks.onGrenadeThrow) {
        this.callbacks.onGrenadeThrow();
      }
    }
  }

  onKeyUp(e) {
    if (e.code === 'ArrowLeft') {
      this.keys.left = false;
    } else if (e.code === 'ArrowRight') {
      this.keys.right = false;
    } else if (e.code === 'ArrowUp') {
      this.keys.up = false;
    } else if (e.code === 'Space') {
      this.keys.jump = false;
    } else if (e.code === 'ArrowDown') {
      this.keys.down = false;
    } else if (e.code === 'KeyQ') {
      this.keys.hand = false;
    } else if (e.code === 'KeyW') {
      this.keys.kick = false;
    } else if (e.code === 'KeyE') {
      this.keys.baton = false;
    } else if (e.code === 'KeyR') {
      this.keys.ak47 = false;
    } else if (e.code === 'KeyT') {
      this.keys.grenade = false;
    } else if (e.code === 'KeyZ') {
      this.keys.fart = false;
    }
  }

  getCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.callbacks.getLogicalWidth() / Math.max(1, rect.width);
    const scaleY = this.callbacks.getLogicalHeight() / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  static getJoystickLayout(w, h) {
    const dpadX = 126;
    const dpadY = h - 112;
    const dpadOffset = 68;
    const dpadR = 32;
    const diagOffset = 58;
    const diagR = 24;

    const actionR = 40;

    return {
      dpadCenter: { x: dpadX, y: dpadY, r: 106 },
      joystickModeToggle: { x: dpadX + 86, y: dpadY - 86, r: 20 },
      left: { x: dpadX - dpadOffset, y: dpadY, r: dpadR },
      right: { x: dpadX + dpadOffset, y: dpadY, r: dpadR },
      up: { x: dpadX, y: dpadY - dpadOffset, r: dpadR },
      down: { x: dpadX, y: dpadY + dpadOffset, r: dpadR },
      upLeft: { x: dpadX - diagOffset, y: dpadY - diagOffset, r: diagR },
      upRight: { x: dpadX + diagOffset, y: dpadY - diagOffset, r: diagR },
      downLeft: { x: dpadX - diagOffset, y: dpadY + diagOffset, r: diagR },
      downRight: { x: dpadX + diagOffset, y: dpadY + diagOffset, r: diagR },
      hand: { x: w - 188, y: h - 72, r: actionR },
      kick: { x: w - 106, y: h - 140, r: actionR },
      baton: { x: w - 64, y: h - 58, r: actionR },
      jump: { x: w - 288, y: h - 76, r: 38 },
      fart: { x: w - 284, y: h - 162, r: 32 },
      ak47: { x: w - 196, y: h - 168, r: 34 },
      grenade: { x: w - 114, y: h - 228, r: 32 },
      pause: { x: w / 2 - 72, y: h - 50, w: 126, h: 44, isPill: true },
      backpack: { x: w / 2 + 72, y: h - 50, w: 138, h: 44, isPill: true }
    };
  }

  getAlwaysVisibleButtonHit(x, y) {
    const layout = GameInput.getJoystickLayout(
      this.callbacks.getLogicalWidth(),
      this.callbacks.getLogicalHeight()
    );
    for (const key of ['pause', 'backpack']) {
      const b = layout[key];
      if (Math.abs(x - b.x) <= b.w / 2 + 8 && Math.abs(y - b.y) <= b.h / 2 + 8) {
        return key;
      }
    }
    return null;
  }

  getJoystickHit(x, y) {
    const layout = GameInput.getJoystickLayout(
      this.callbacks.getLogicalWidth(),
      this.callbacks.getLogicalHeight()
    );

    // Botão pequeno no canto do joystick para alternar Digital <-> Analógico (sempre prioritário)
    const toggle = layout.joystickModeToggle;
    if (Math.hypot(x - toggle.x, y - toggle.y) <= toggle.r + 8) {
      return 'joystickModeToggle';
    }

    // No modo Analógico, qualquer toque dentro do disco aciona o arraste imediatamente (nunca trava a bolinha central!)
    if (this.joystickMode === 'analog') {
      const center = layout.dpadCenter;
      if (Math.hypot(x - center.x, y - center.y) <= center.r + 14) {
        return 'analogStick';
      }
    }

    const digitalDirs = new Set(['left', 'right', 'up', 'down', 'upLeft', 'upRight', 'downLeft', 'downRight']);
    let closest = null;
    let closestDist = Infinity;

    for (const [name, btn] of Object.entries(layout)) {
      if (name === 'dpadCenter' || name === 'joystickModeToggle') continue;
      if (this.joystickMode === 'analog' && digitalDirs.has(name)) continue;
      if (name === 'ak47' && !(this.callbacks.hasAk47 && this.callbacks.hasAk47())) continue;
      if (name === 'grenade' && !(this.callbacks.hasGrenades && this.callbacks.hasGrenades())) continue;
      if (btn.isPill) {
        if (
          x >= btn.x - btn.w / 2 - 12 &&
          x <= btn.x + btn.w / 2 + 12 &&
          y >= btn.y - btn.h / 2 - 12 &&
          y <= btn.y + btn.h / 2 + 12
        ) {
          return name;
        }
        continue;
      }
      const dist = Math.hypot(x - btn.x, y - btn.y);
      if (dist <= btn.r + 12 && dist < closestDist) {
        closest = name;
        closestDist = dist;
      }
    }
    return closest;
  }

  updateAnalogFromCoords(x, y) {
    const layout = GameInput.getJoystickLayout(
      this.callbacks.getLogicalWidth(),
      this.callbacks.getLogicalHeight()
    );
    const center = layout.dpadCenter;
    const maxR = 64;
    let dx = x - center.x;
    let dy = y - center.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    this.analog.dx = dx;
    this.analog.dy = dy;
    this.analog.nx = dx / maxR;
    this.analog.ny = dy / maxR;

    // Apontar para cima / entrar no Bar Mazola ao empurrar a alavanca para cima (não pula mais!)
    if (this.analog.ny < -0.52) {
      if (!this.analog.upTriggered) {
        this.analog.upTriggered = true;
        if (this.callbacks.onUpPress) this.callbacks.onUpPress();
      }
    } else if (this.analog.ny > -0.3) {
      this.analog.upTriggered = false;
    }

    // Mantém downTriggered limpo (pum agora é no meio do joystick / Z / L2)
    this.analog.downTriggered = this.analog.ny > 0.58;
  }

  updatePointerMoveFlags() {
    let left = false;
    let right = false;
    for (const btn of this.activeButtons.values()) {
      if (btn === 'left' || btn === 'upLeft' || btn === 'downLeft') left = true;
      if (btn === 'right' || btn === 'upRight' || btn === 'downRight') right = true;
    }
    this.pointerMove.left = left;
    this.pointerMove.right = right;
  }

  onPointerDown(e) {
    if (this.callbacks.isInputBlocked()) return;
    if (e.pointerType === 'touch') {
      e.preventDefault();
      this.isTouchDevice = true;
    }
    this.callbacks.onUnlockAudio();

    const { x, y } = this.getCanvasCoords(e);
    const extraPad = e.pointerType === 'touch' ? 16 : 0;

    // 0a. Telas em 1ª pessoa (Mochila ou Prateleiras do Bar Mazola)
    if (this.callbacks.isUiOverlayOpen && this.callbacks.isUiOverlayOpen()) {
      if (this.callbacks.onUiClick) this.callbacks.onUiClick(x, y);
      return;
    }

    // 0. Modo Primeira Pessoa (Fase 6 — Sala do Armário de Encomendas): mira direta + clique/toque
    if (this.callbacks.isLockerStage && this.callbacks.isLockerStage()) {
      if (this.callbacks.onLockerAim) this.callbacks.onLockerAim(x, y);
      if (this.callbacks.onLockerClick) this.callbacks.onLockerClick(x, y);
      return;
    }

    // 0b. Botões inferiores sempre visíveis (PAUSA e MOCHILA — funcionam tanto no PC quanto no celular!)
    const alwaysBtn = this.getAlwaysVisibleButtonHit(x, y);
    if (alwaysBtn === 'pause') {
      if (this.callbacks.onPauseButton) this.callbacks.onPauseButton();
      return;
    }
    if (alwaysBtn === 'backpack') {
      if (this.callbacks.onToggleBackpack) this.callbacks.onToggleBackpack();
      return;
    }

    // 1. Joystick virtual (apenas em dispositivos touch; oculto na versão Desktop)
    const control = this.shouldShowTouchControls() ? this.getJoystickHit(x, y) : null;
    if (control) {
      if (control === 'joystickModeToggle') {
        this.toggleJoystickMode();
        return;
      }

      if (control === 'analogStick') {
        const layout = GameInput.getJoystickLayout(
          this.callbacks.getLogicalWidth(),
          this.callbacks.getLogicalHeight()
        );
        this.analog.active = true;
        this.analog.pointerId = e.pointerId;
        this.analog.startX = x;
        this.analog.startY = y;
        this.analog.startTime = performance.now();
        this.analog.maxDrag = 0;
        this.analog.startedNearCenter =
          Math.hypot(x - layout.dpadCenter.x, y - layout.dpadCenter.y) <= 28;
        this.updateAnalogFromCoords(x, y);
        return;
      }

      this.activeButtons.set(e.pointerId, control);
      this.updatePointerMoveFlags();

      if (control === 'jump') {
        this.callbacks.onJump();
      } else if (control === 'up' || control === 'upLeft' || control === 'upRight') {
        if (this.callbacks.onUpPress) this.callbacks.onUpPress();
      } else if (control === 'fart') {
        this.callbacks.onFart();
      } else if (control === 'hand') {
        this.callbacks.onHandButton();
      } else if (control === 'kick') {
        this.callbacks.onKickButton();
      } else if (control === 'baton') {
        this.callbacks.onBatonButton();
      } else if (control === 'ak47') {
        if (this.callbacks.onAk47Fire) this.callbacks.onAk47Fire();
      } else if (control === 'grenade') {
        if (this.callbacks.onGrenadeThrow) this.callbacks.onGrenadeThrow();
      } else if (control === 'pause') {
        this.callbacks.onPauseButton();
      }
      return;
    }

    // 1b. Cliques especiais do cenário (OVNI na Fase 2, NPC Fernando e 3 Balcões no Bar Mazola)
    if (this.callbacks.hitTestSpecial && this.callbacks.hitTestSpecial(x, y, extraPad)) {
      return;
    }

    // 2. Toque/clique no Chefão Fábio (1 clique/toque = 1 golpe com porrete)
    if (this.callbacks.hitTestBoss && this.callbacks.hitTestBoss(x, y, extraPad)) {
      this.callbacks.onBossClick();
      return;
    }

    // 3. Toque/clique em inimigo (duplo toque transforma Capivara em Anjo ou Ladrão em Diabinho)
    const enemyHit = this.callbacks.hitTestEnemy(x, y, extraPad);
    if (enemyHit) {
      const now = performance.now();
      if (this.lastEnemyTap.id === enemyHit.id && now - this.lastEnemyTap.time <= 460) {
        this.lastEnemyTap = { id: null, time: 0 };
        this.callbacks.onEnemyDoubleTap(enemyHit);
      } else {
        this.lastEnemyTap = { id: enemyHit.id, time: now };
        this.callbacks.onEnemySingleTap(enemyHit);
      }
      return;
    }

    // 4. Toque/clique em lixeira suja para coletar o lixo
    const trashHit = this.callbacks.hitTestTrash(x, y, extraPad);
    if (trashHit) {
      this.callbacks.onTrashClick(trashHit);
      return;
    }

    // 5. Toque/clique em NPC morador para ele falar
    const npcHit = this.callbacks.hitTestNpc(x, y, extraPad);
    if (npcHit) {
      this.callbacks.onNpcClick(npcHit);
      return;
    }

    // 6. Toque/clique em qualquer cachorro do condomínio para ele latir!
    if (this.callbacks.hitTestDog && this.callbacks.onDogClick) {
      const dogHit = this.callbacks.hitTestDog(x, y, extraPad);
      if (dogHit) {
        this.callbacks.onDogClick(dogHit);
      }
    }
  }

  onPointerMove(e) {
    if (
      !this.callbacks.isInputBlocked() &&
      this.callbacks.isLockerStage &&
      this.callbacks.isLockerStage() &&
      this.callbacks.onLockerAim
    ) {
      const { x, y } = this.getCanvasCoords(e);
      this.callbacks.onLockerAim(x, y);
      return;
    }

    if (!this.analog.active || e.pointerId !== this.analog.pointerId) return;
    if (e.pointerType === 'touch') {
      e.preventDefault();
    }
    const { x, y } = this.getCanvasCoords(e);
    const drag = Math.hypot(x - (this.analog.startX ?? x), y - (this.analog.startY ?? y));
    this.analog.maxDrag = Math.max(this.analog.maxDrag || 0, drag);
    this.updateAnalogFromCoords(x, y);
  }

  onPointerUp(e) {
    if (this.analog.active && e.pointerId === this.analog.pointerId) {
      this.resetAnalog();
    }
    if (this.activeButtons.has(e.pointerId)) {
      this.activeButtons.delete(e.pointerId);
      this.updatePointerMoveFlags();
    }
  }
}
