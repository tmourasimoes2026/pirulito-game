export class InputController {
  constructor(canvas, onAction, onTapCanvas) {
    this.canvas = canvas;
    this.onAction = onAction;
    this.onTapCanvas = onTapCanvas;

    this.keys = new Set();
    this.joyVec = { x: 0, z: 0 };
    this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    this._bindKeyboard();
    this._bindTouch();
    this._bindPointerTap();
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        if (code === 'Space') this.onAction('jump');
        else if (code === 'KeyQ') this.onAction('hand');
        else if (code === 'KeyW') this.onAction('kick');
        else if (code === 'KeyE') this.onAction('bat');
        else if (code === 'KeyZ') this.onAction('fart');
        else if (code === 'KeyS' || code === 'KeyM') this.onAction('backpack');
        else if (code === 'KeyR') this.onAction('slot0');
        else if (code === 'KeyT') this.onAction('slot1');
        else if (code === 'Escape' || code === 'KeyA') this.onAction('pause');
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.joyVec.x = 0;
      this.joyVec.z = 0;
    });
  }

  _bindTouch() {
    const touchEl = document.getElementById('touch-controls');
    const desktopHints = document.getElementById('desktop-hints');

    if (this.isTouchDevice) {
      touchEl?.classList.remove('hidden');
      desktopHints?.classList.add('hidden');
    } else {
      desktopHints?.classList.remove('hidden');
    }

    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    if (zone && knob) {
      let activeId = null;
      let originX = 0;
      let originY = 0;
      const maxDist = 42;

      const updateKnob = (clientX, clientY) => {
        const dx = clientX - originX;
        const dy = clientY - originY;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, maxDist);
        const angle = Math.atan2(dy, dx);
        const nx = Math.cos(angle) * clamped;
        const ny = Math.sin(angle) * clamped;
        knob.style.transform = `translate(${nx}px, ${ny}px)`;
        this.joyVec.x = clamped > 6 ? nx / maxDist : 0;
        this.joyVec.z = clamped > 6 ? ny / maxDist : 0;
      };

      zone.addEventListener('pointerdown', (e) => {
        activeId = e.pointerId;
        const rect = zone.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
        zone.setPointerCapture(e.pointerId);
        updateKnob(e.clientX, e.clientY);
      });

      zone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activeId) return;
        updateKnob(e.clientX, e.clientY);
      });

      const reset = (e) => {
        if (e.pointerId !== activeId) return;
        activeId = null;
        knob.style.transform = 'translate(0px, 0px)';
        this.joyVec.x = 0;
        this.joyVec.z = 0;
      };

      zone.addEventListener('pointerup', reset);
      zone.addEventListener('pointercancel', reset);
    }

    document.querySelectorAll('.act-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const act = btn.getAttribute('data-action');
        if (act) this.onAction(act);
      });
    });
  }

  _bindPointerTap() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const rect = this.canvas.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.onTapCanvas(ndcX, ndcY);
    });
  }

  getMoveVector() {
    let x = this.joyVec.x;
    let z = this.joyVec.z;

    if (this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('ArrowDown')) z += 1;

    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    return { x, z };
  }
}
