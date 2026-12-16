export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicEl = null;
    this.activeVoice = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.musicEl) this.musicEl.muted = this.muted;
    if (this.activeVoice) this.activeVoice.muted = this.muted;
    return this.muted;
  }

  startStage1Music() {
    if (this.musicEl) {
      if (this.musicEl.paused && !this.muted) {
        this.musicEl.play().catch(() => {});
      }
      return;
    }
    const audio = new Audio('/audio/music/fase1.mp3');
    audio.loop = true;
    audio.volume = 0.24;
    audio.muted = this.muted;
    audio.play().catch(() => {});
    this.musicEl = audio;
  }

  stopMusic() {
    if (this.musicEl) {
      this.musicEl.pause();
      this.musicEl.currentTime = 0;
    }
  }

  playVoice(voiceKey, onDuration) {
    if (this.muted) return;
    if (this.activeVoice) {
      this.activeVoice.pause();
      this.activeVoice = null;
    }
    const audio = new Audio(`/audio/vozes/${voiceKey}.mp3`);
    audio.volume = 0.9;
    audio.muted = this.muted;
    this.activeVoice = audio;
    audio.addEventListener('loadedmetadata', () => {
      if (onDuration && Number.isFinite(audio.duration) && audio.duration > 0) {
        onDuration(audio.duration);
      }
    });
    audio.play().catch(() => {});
  }

  playSfxFile(sfxName, volume = 0.45) {
    if (this.muted) return;
    const audio = new Audio(`/audio/sfx/${sfxName}.mp3`);
    audio.volume = volume;
    audio.play().catch(() => {});
  }

  playCapybaraSound(distance) {
    if (this.muted || distance > 18) return;
    const ratio = Math.max(0, 1 - distance / 18);
    const vol = 0.06 + ratio * ratio * 0.42;
    const audio = new Audio('./audio/capivara-som.mp3');
    audio.volume = vol;
    audio.play().catch(() => {});
  }

  playCapybaraHit() {
    if (this.muted) return;
    const audio = new Audio('./audio/capivara-susto.mp3');
    audio.volume = 0.58;
    audio.play().catch(() => {});
  }

  _beep(freq, endFreq, duration, type = 'sine', volume = 0.16) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  jump() {
    this._beep(260, 560, 0.16, 'triangle', 0.18);
  }

  trash() {
    this._beep(440, 880, 0.14, 'sine', 0.18);
    setTimeout(() => this._beep(660, 1120, 0.14, 'sine', 0.15), 80);
  }

  kick() {
    this._beep(180, 65, 0.14, 'sawtooth', 0.22);
    setTimeout(() => this._beep(520, 980, 0.16, 'triangle', 0.14), 70);
  }

  gunshot() {
    this._beep(340, 55, 0.11, 'sawtooth', 0.24);
  }

  explosion() {
    this._beep(120, 32, 0.45, 'sawtooth', 0.28);
    setTimeout(() => this._beep(85, 30, 0.35, 'square', 0.18), 60);
  }

  thunder() {
    this._beep(880, 140, 0.28, 'sawtooth', 0.22);
  }

  fart() {
    this._beep(130, 55, 0.42, 'sawtooth', 0.24);
  }

  hurt() {
    this._beep(320, 110, 0.25, 'sawtooth', 0.2);
  }

  unlockSecret() {
    this.playSfxFile('sfx-conquista', 0.65);
  }

  victory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => this._beep(n, n * 1.02, 0.22, 'triangle', 0.18), idx * 110);
    });
  }
}
