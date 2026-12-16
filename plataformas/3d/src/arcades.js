// Minigames 2D jogáveis nos Fliperamas do Bar do Mazola (Space Invaders & Tetris)
// Com som 8-bit retrô da época e suporte completo a Teclado + Joystick (Gamepad API)
const TETRIS_MELODY = [
  659, 494, 523, 587, 523, 494, 440, 440, 523, 659, 587, 523, 494, 523, 587, 659,
  523, 440, 440, 0, 587, 698, 880, 784, 698, 659, 523, 659, 587, 523, 494, 523
];
const INVADERS_BASS = [110, 98, 87.3, 73.4];

export class ArcadeRunner {
  constructor(canvas, onScoreChange, sound = null, onRequestExit = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onScoreChange = onScoreChange;
    this.sound = sound;
    this.onRequestExit = onRequestExit;
    this.activeGame = null;
    this.rafId = null;
    this.keys = new Set();
    this.score = 0;

    this._gpPrev = {};
    this._gpMoveCd = 0;
    this._musicStep = 0;
    this._musicTimer = 0;

    this._onKeyDown = (e) => {
      if (!this.activeGame) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape' || e.code === 'Backspace') {
        e.preventDefault();
        if (this.onRequestExit) this.onRequestExit();
        return;
      }
      this.keys.add(e.code);
      if (this.activeGame === 'tetris') this._handleTetrisKey(e.code);
      if (this.activeGame === 'invaders' && e.code === 'Space') this._fireInvaders();
    };
    this._onKeyUp = (e) => this.keys.delete(e.code);
  }

  _beep8Bit(freq, duration = 0.08, type = 'square', vol = 0.08, endFreq = null) {
    if (this.sound?.muted) return;
    if (this.sound) this.sound.unlock();
    const ctx = this.sound?.ctx;
    if (!ctx || ctx.state !== 'running' || !freq) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  _pollGamepad(dt) {
    if (!navigator.getGamepads) return { moveX: 0 };
    const pads = navigator.getGamepads();
    let pad = null;
    for (const p of pads) {
      if (p && p.connected) { pad = p; break; }
    }
    if (!pad) return { moveX: 0 };

    const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx) => {
      const cur = pressed(idx);
      const prev = Boolean(this._gpPrev[idx]);
      this._gpPrev[idx] = cur;
      return cur && !prev;
    };

    // Sair do Fliperama pelo Joystick: B (1), Back/Select (8) ou Start (9)
    if (justPressed(1) || justPressed(8) || justPressed(9)) {
      if (this.onRequestExit) this.onRequestExit();
      return { moveX: 0 };
    }

    const axX = pad.axes[0] || 0;
    const axY = pad.axes[1] || 0;
    const left = axX < -0.45 || pressed(14);
    const right = axX > 0.45 || pressed(15);
    const up = axY < -0.55 || pressed(12);
    const down = axY > 0.55 || pressed(13);
    const fireOrRotate = justPressed(0) || justPressed(2); // A ou X

    if (this.activeGame === 'invaders') {
      if (fireOrRotate || pressed(0)) this._fireInvaders();
      return { moveX: (right ? 1 : 0) - (left ? 1 : 0) };
    }

    if (this.activeGame === 'tetris') {
      this._gpMoveCd -= dt;
      if (fireOrRotate || justPressed(12)) {
        this._handleTetrisKey('ArrowUp');
      }
      if (this._gpMoveCd <= 0) {
        if (left) { this._handleTetrisKey('ArrowLeft'); this._gpMoveCd = 0.14; }
        else if (right) { this._handleTetrisKey('ArrowRight'); this._gpMoveCd = 0.14; }
        else if (down) { this._handleTetrisKey('ArrowDown'); this._gpMoveCd = 0.09; }
        else if (up) { this._handleTetrisKey('ArrowUp'); this._gpMoveCd = 0.22; }
      }
    }
    return { moveX: 0 };
  }

  start(kind) {
    this.stop();
    this.activeGame = kind;
    this.score = 0;
    this._musicStep = 0;
    this._musicTimer = 0;
    this._gpPrev = { 0: true, 1: true, 8: true, 9: true }; // evita disparo fantasma no frame de abertura
    this.onScoreChange(0);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

    if (kind === 'invaders') this._initInvaders();
    else this._initTetris();
    this._beep8Bit(523, 0.08, 'square', 0.08, 784);

    let last = performance.now();
    const loop = (now) => {
      if (!this.activeGame) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const gp = this._pollGamepad(dt);
      if (!this.activeGame) return;
      if (this.activeGame === 'invaders') this._updateInvaders(dt, gp.moveX);
      else this._updateTetris(dt);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    const finalScore = this.score;
    this.activeGame = null;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.keys.clear();
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    return finalScore;
  }

  // --- SPACE INVADERS ---
  _initInvaders() {
    this.inv = {
      shipX: 160,
      bullets: [],
      aliens: [],
      dir: 1,
      cooldown: 0
    };
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        this.inv.aliens.push({ x: 34 + c * 38, y: 36 + r * 28, alive: true, row: r });
      }
    }
  }

  _fireInvaders() {
    if (!this.inv || this.inv.cooldown > 0) return;
    this.inv.bullets.push({ x: this.inv.shipX, y: 315 });
    this.inv.cooldown = 0.25;
    this._beep8Bit(880, 0.08, 'square', 0.075, 220);
  }

  _updateInvaders(dt, gpMoveX = 0) {
    const s = this.inv;
    const ctx = this.ctx;
    if (s.cooldown > 0) s.cooldown -= dt;
    if (this.keys.has('ArrowLeft') || gpMoveX < 0) s.shipX = Math.max(20, s.shipX - 180 * dt);
    if (this.keys.has('ArrowRight') || gpMoveX > 0) s.shipX = Math.min(300, s.shipX + 180 * dt);

    let hitEdge = false;
    let aliveCount = 0;
    for (const a of s.aliens) {
      if (!a.alive) continue;
      aliveCount += 1;
      a.x += s.dir * 34 * dt;
      if (a.x < 16 || a.x > 304) hitEdge = true;
    }
    if (hitEdge) {
      s.dir *= -1;
      for (const a of s.aliens) a.y += 12;
    }
    if (aliveCount === 0) {
      this._beep8Bit(523, 0.14, 'square', 0.09, 1046);
      this._initInvaders();
    } else {
      // Marcha clássica de 4 notas graves do Space Invaders acelerando conforme restam menos invasores
      const beatInterval = Math.max(0.14, 0.15 + (aliveCount / 28) * 0.42);
      this._musicTimer += dt;
      if (this._musicTimer >= beatInterval) {
        this._musicTimer = 0;
        const note = INVADERS_BASS[this._musicStep % INVADERS_BASS.length];
        this._musicStep += 1;
        this._beep8Bit(note, 0.07, 'square', 0.065);
      }
    }

    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i];
      b.y -= 290 * dt;
      let hit = false;
      for (const a of s.aliens) {
        if (a.alive && Math.abs(b.x - a.x) < 14 && Math.abs(b.y - a.y) < 11) {
          a.alive = false;
          hit = true;
          this.score += 50;
          this.onScoreChange(this.score);
          this._beep8Bit(320, 0.11, 'sawtooth', 0.085, 70);
          break;
        }
      }
      if (hit || b.y < 0) s.bullets.splice(i, 1);
    }

    ctx.fillStyle = '#050816';
    ctx.fillRect(0, 0, 320, 360);
    const colors = ['#f43f5e', '#f97316', '#facc15', '#4ade80'];
    for (const a of s.aliens) {
      if (!a.alive) continue;
      ctx.fillStyle = colors[a.row % colors.length];
      ctx.fillRect(a.x - 11, a.y - 8, 22, 14);
    }
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(s.shipX - 16, 322, 32, 12);
    ctx.fillRect(s.shipX - 4, 314, 8, 8);
    ctx.fillStyle = '#fef08a';
    for (const b of s.bullets) ctx.fillRect(b.x - 2, b.y - 8, 4, 12);
  }

  // --- TETRIS ---
  _initTetris() {
    this.tet = {
      cols: 10,
      rows: 18,
      board: Array.from({ length: 18 }, () => Array(10).fill(null)),
      dropTimer: 0,
      piece: null
    };
    this._spawnPiece();
  }

  _spawnPiece() {
    const shapes = [
      { m: [[1, 1, 1, 1]], c: '#38bdf8' },
      { m: [[1, 1], [1, 1]], c: '#facc15' },
      { m: [[0, 1, 0], [1, 1, 1]], c: '#a855f7' },
      { m: [[1, 0, 0], [1, 1, 1]], c: '#f97316' },
      { m: [[0, 1, 1], [1, 1, 0]], c: '#22c55e' }
    ];
    const pick = shapes[Math.floor(Math.random() * shapes.length)];
    this.tet.piece = { m: pick.m.map((r) => [...r]), c: pick.c, x: 3, y: 0 };
    if (this._collides(this.tet.piece)) {
      this.tet.board = Array.from({ length: 18 }, () => Array(10).fill(null));
    }
  }

  _collides(p) {
    for (let r = 0; r < p.m.length; r++) {
      for (let c = 0; c < p.m[r].length; c++) {
        if (!p.m[r][c]) continue;
        const nx = p.x + c;
        const ny = p.y + r;
        if (nx < 0 || nx >= this.tet.cols || ny >= this.tet.rows) return true;
        if (ny >= 0 && this.tet.board[ny][nx]) return true;
      }
    }
    return false;
  }

  _handleTetrisKey(code) {
    const p = this.tet?.piece;
    if (!p) return;
    if (code === 'ArrowLeft') {
      p.x -= 1;
      if (this._collides(p)) p.x += 1;
      else this._beep8Bit(280, 0.03, 'triangle', 0.05);
    } else if (code === 'ArrowRight') {
      p.x += 1;
      if (this._collides(p)) p.x -= 1;
      else this._beep8Bit(280, 0.03, 'triangle', 0.05);
    } else if (code === 'ArrowDown') {
      p.y += 1;
      if (this._collides(p)) p.y -= 1;
    } else if (code === 'ArrowUp' || code === 'Space') {
      const rot = p.m[0].map((_, i) => p.m.map((row) => row[i]).reverse());
      const prev = p.m;
      p.m = rot;
      if (this._collides(p)) p.m = prev;
      else this._beep8Bit(480, 0.045, 'square', 0.055, 640);
    }
  }

  _updateTetris(dt) {
    const t = this.tet;
    // Melodia clássica 8-bit do Tetris em loop
    this._musicTimer += dt;
    if (this._musicTimer >= 0.21) {
      this._musicTimer = 0;
      const note = TETRIS_MELODY[this._musicStep % TETRIS_MELODY.length];
      this._musicStep += 1;
      if (note > 0) this._beep8Bit(note, 0.14, 'square', 0.045);
    }

    t.dropTimer += dt;
    if (t.dropTimer >= 0.45) {
      t.dropTimer = 0;
      t.piece.y += 1;
      if (this._collides(t.piece)) {
        t.piece.y -= 1;
        this._beep8Bit(180, 0.05, 'triangle', 0.06);
        for (let r = 0; r < t.piece.m.length; r++) {
          for (let c = 0; c < t.piece.m[r].length; c++) {
            if (t.piece.m[r][c] && t.piece.y + r >= 0) {
              t.board[t.piece.y + r][t.piece.x + c] = t.piece.c;
            }
          }
        }
        // Limpa linhas completas
        for (let r = t.rows - 1; r >= 0; r--) {
          if (t.board[r].every(Boolean)) {
            t.board.splice(r, 1);
            t.board.unshift(Array(t.cols).fill(null));
            this.score += 100;
            this.onScoreChange(this.score);
            this._beep8Bit(660, 0.14, 'square', 0.09, 1046);
            r += 1;
          }
        }
        this._spawnPiece();
      }
    }

    const ctx = this.ctx;
    ctx.fillStyle = '#050816';
    ctx.fillRect(0, 0, 320, 360);
    const cell = 19;
    const offX = 65;
    const offY = 8;
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    for (let r = 0; r < t.rows; r++) {
      for (let c = 0; c < t.cols; c++) {
        ctx.strokeRect(offX + c * cell, offY + r * cell, cell, cell);
        if (t.board[r][c]) {
          ctx.fillStyle = t.board[r][c];
          ctx.fillRect(offX + c * cell + 1, offY + r * cell + 1, cell - 2, cell - 2);
        }
      }
    }
    ctx.fillStyle = t.piece.c;
    for (let r = 0; r < t.piece.m.length; r++) {
      for (let c = 0; c < t.piece.m[r].length; c++) {
        if (t.piece.m[r][c]) {
          ctx.fillRect(offX + (t.piece.x + c) * cell + 1, offY + (t.piece.y + r) * cell + 1, cell - 2, cell - 2);
        }
      }
    }
  }
}
