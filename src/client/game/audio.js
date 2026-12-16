const STAGE_MUSIC_TRACKS = {
  1: './audio/music/fase1.mp3',
  2: './audio/music/fase2.mp3',
  3: './audio/music/fase3.mp3',
  4: './audio/music/fase4-halloween.mp3',
  5: './audio/music/fase5-natal.mp3',
  6: './audio/music/fase6-armario.mp3',
  7: './audio/music/fase7-rio.mp3',
  8: './audio/music/fase8-skin.mp3',
  9: './audio/music/fase9-lareira.mp3',
  10: './audio/music/fase10-lua.mp3',
  11: './audio/music/fase10-gato.mp3',
  12: './audio/music/fase11-casamaquinas.mp3',
  13: './audio/music/fase12-bike.mp3'
};

const BOSS_MUSIC_TRACKS = {
  fabio: './audio/music/chefaofabio.mp3',
  tomtom: './audio/music/chefaotomtom.mp3',
  barba: './audio/music/chefaobaraba.mp3',
  spiderRat: './audio/music/chefao-rato-aranha.mp3',
  mingal: './audio/music/chefao-mingal.mp3',
  pinkScarfBear: './audio/music/chefao-urso.mp3'
};

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.currentSeason = 'normal';
    this.currentHasThieves = false;
    this.currentIsBoss = false;
    this.currentIsRiver = false;
    this.currentStageNumber = null;
    this.currentBossType = null;
    this.isPlayingMusic = false;
    this.focusSuspended = false;
    this.musicBufferCache = new Map();
    this.musicSourceNode = null;
    this.musicGainNode = null;
    this.musicCurrentUrl = null;
    this.musicLoadToken = 0;
    this.musicBaseVolume = 0.18;
    this.musicDuckedVolume = 0.07;
    this.musicDucked = false;
    this.cachedVoices = [];
    this.activeVoiceAudio = null;
    this.voiceCache = new Map();
    this.voiceBufferCache = new Map();
    this.voiceSourceNode = null;
    this.voiceAnalyser = null;
    this.voiceAnalyserData = null;
    this.voiceOutGain = null;
    this.activeVoiceKey = null;
    this.voiceLoadToken = 0;
    this.voiceMouthSmoothed = 0;
    this.santaSourceNode = null;
    this.activeSpatialSfx = new Set();
    this.bikeLoopSource = null;
    this.bikeLoopGain = null;
    this.bikeLoopLoading = false;
    this.fliesLoopSource = null;
    this.fliesLoopGain = null;
    this.fliesLoopPanner = null;
    this.fliesLoopLoading = false;
    this.rainLoopSource = null;
    this.rainLoopGain = null;
    this.rainLoopLoading = false;
    this.footstepLoopSource = null;
    this.footstepLoopGain = null;
    this.footstepLoopLoading = false;
    this.dogWalkLoopSource = null;
    this.dogWalkLoopGain = null;
    this.dogWalkLoopLoading = false;
    this.birdsLoopSource = null;
    this.birdsLoopGain = null;
    this.birdsLoopLoading = false;
    this.bossFootstepLoopSource = null;
    this.bossFootstepLoopGain = null;
    this.bossFootstepLoopPanner = null;
    this.bossFootstepLoopLoading = false;
    this.arcadeMusicTimer = null;
    this.arcadeMusicStep = 0;
    this.arcadeMusicVolume = 0;
    this.arcadeMusicPan = 0;
    this.raspyVoiceAttached = new WeakSet();
    this.robotVoiceAttached = new WeakSet();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) {
          this.cachedVoices = list;
        }
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const onLoseFocus = () => this.setFocusSuspended(true);
      const onGainFocus = () => {
        if (!document.hidden) this.setFocusSuspended(false);
      };
      document.addEventListener('visibilitychange', () => {
        this.setFocusSuspended(document.hidden);
      });
      window.addEventListener('blur', onLoseFocus);
      window.addEventListener('pagehide', onLoseFocus);
      window.addEventListener('focus', onGainFocus);
    }
  }

  setFocusSuspended(suspended) {
    this.focusSuspended = Boolean(suspended);
    if (this.focusSuspended) {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignora
        }
      }
      this.stopNpcVoice();
      if (this.jukeboxAudioEl) {
        this.jukeboxAudioEl.volume = 0;
      }
    } else if (!this.muted) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.jukeboxAudioEl) {
        this.jukeboxAudioEl.volume = 0.42;
        if (this.jukeboxAudioEl.paused) {
          this.jukeboxAudioEl.play().catch(() => {});
        }
      }
    }
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (!this.focusSuspended && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.jukeboxAudioEl) {
      this.jukeboxAudioEl.volume = this.muted || this.focusSuspended ? 0 : 0.42;
      if (!this.muted && !this.focusSuspended && this.jukeboxAudioEl.paused) {
        this.jukeboxAudioEl.play().catch(() => {});
      }
    }
    if (this.muted) {
      this.stopMusic();
      this.stopNpcVoice();
    } else if (this.isPlayingMusic) {
      this.startMusic(
        this.currentSeason,
        this.currentHasThieves,
        this.currentIsBoss,
        this.currentIsRiver,
        this.currentStageNumber,
        this.currentBossType
      );
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playTone({ freq, endFreq = null, duration = 0.12, type = 'triangle', volume = 0.12, delay = 0 }) {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  prepareGaplessLoopBuffer(rawBuffer) {
    if (!this.ctx || !rawBuffer || rawBuffer.length < 2048) return rawBuffer;
    const channels = rawBuffer.numberOfChannels;
    const sampleRate = rawBuffer.sampleRate;
    const len = rawBuffer.length;
    const threshold = 0.0025;

    let startIdx = 0;
    let endIdx = len - 1;

    outerStart: for (let i = 0; i < len; i += 1) {
      for (let c = 0; c < channels; c += 1) {
        if (Math.abs(rawBuffer.getChannelData(c)[i]) >= threshold) {
          startIdx = Math.max(0, i - 64);
          break outerStart;
        }
      }
    }

    outerEnd: for (let i = len - 1; i > startIdx; i -= 1) {
      for (let c = 0; c < channels; c += 1) {
        if (Math.abs(rawBuffer.getChannelData(c)[i]) >= threshold) {
          endIdx = Math.min(len - 1, i + 64);
          break outerEnd;
        }
      }
    }

    const trimmedLen = endIdx - startIdx + 1;
    if (trimmedLen < 4096) return rawBuffer;

    // Micro crossfade (35ms) dobrando o final sobre o início para loop 100% contínuo sem quebra/estalo
    const fadeSamples = Math.min(Math.floor(sampleRate * 0.035), Math.floor(trimmedLen / 6));
    const outLen = trimmedLen - fadeSamples;
    const outBuffer = this.ctx.createBuffer(channels, outLen, sampleRate);

    for (let c = 0; c < channels; c += 1) {
      const src = rawBuffer.getChannelData(c);
      const dst = outBuffer.getChannelData(c);
      for (let i = 0; i < outLen; i += 1) {
        dst[i] = src[startIdx + i];
      }
      for (let i = 0; i < fadeSamples; i += 1) {
        const t = i / fadeSamples;
        const headSample = src[startIdx + i];
        const tailSample = src[startIdx + outLen + i];
        dst[i] = headSample * t + tailSample * (1 - t);
      }
    }

    return outBuffer;
  }

  setMusicDucked(ducked) {
    this.musicDucked = Boolean(ducked);
    if (!this.ctx || !this.musicGainNode) return;
    const now = this.ctx.currentTime;
    const target = this.musicDucked ? this.musicDuckedVolume : this.musicBaseVolume;
    try {
      this.musicGainNode.gain.cancelScheduledValues(now);
      this.musicGainNode.gain.setValueAtTime(this.musicGainNode.gain.value, now);
      this.musicGainNode.gain.linearRampToValueAtTime(target, now + (this.musicDucked ? 0.12 : 0.28));
    } catch {
      // Ignora erro de agendamento de ganho
    }
  }

  stopMusicTrackOnly() {
    this.musicLoadToken += 1;
    this.musicCurrentUrl = null;
    if (this.musicSourceNode) {
      try {
        this.musicSourceNode.stop();
        this.musicSourceNode.disconnect();
      } catch {
        // Ignora
      }
      this.musicSourceNode = null;
    }
    if (this.musicGainNode) {
      try {
        this.musicGainNode.disconnect();
      } catch {
        // Ignora
      }
      this.musicGainNode = null;
    }
  }

  async playMusicTrackUrl(url) {
    if (!url || this.muted || !this.ctx) return;
    // Se a mesma faixa já está tocando, mantém tocando sem reiniciar
    if (this.musicSourceNode && this.musicCurrentUrl === url) return;

    this.stopMusicTimerOnly();
    this.stopMusicTrackOnly();
    const token = this.musicLoadToken;
    this.musicCurrentUrl = url;

    try {
      let buffer = this.musicBufferCache.get(url);
      if (!buffer) {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (token !== this.musicLoadToken || this.muted || !this.ctx) return;
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        buffer = this.prepareGaplessLoopBuffer(decoded);
        this.musicBufferCache.set(url, buffer);
      }

      if (token !== this.musicLoadToken || this.muted || !this.ctx) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      const targetVol = this.musicDucked ? this.musicDuckedVolume : this.musicBaseVolume;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(targetVol, now + 0.35);

      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(now);

      this.musicSourceNode = source;
      this.musicGainNode = gain;
    } catch {
      if (token === this.musicLoadToken) {
        this.musicCurrentUrl = null;
      }
    }
  }

  startMusic(season = 'normal', hasThieves = false, isBoss = false, isRiver = false, stageNumber = null, bossType = null) {
    this.currentSeason = season;
    this.currentHasThieves = Boolean(hasThieves);
    this.currentIsBoss = Boolean(isBoss);
    this.currentIsRiver = Boolean(isRiver);
    if (stageNumber !== null && stageNumber !== undefined) {
      this.currentStageNumber = Number(stageNumber);
    }
    this.currentBossType = isBoss ? (bossType || this.currentBossType) : null;
    this.isPlayingMusic = true;
    this.stepIndex = 0;
    if (this.muted) {
      this.stopMusicTimerOnly();
      this.stopMusicTrackOnly();
      return;
    }
    this.unlock();

    // Bar do Mazola mantém o bolero clássico; fases (1..12) e chefões usam suas trilhas MP3 em loop gapless!
    if (season !== 'bolero') {
      const trackUrl =
        (this.currentIsBoss && this.currentBossType && BOSS_MUSIC_TRACKS[this.currentBossType]) ||
        (this.currentStageNumber && STAGE_MUSIC_TRACKS[this.currentStageNumber]) ||
        null;
      if (trackUrl) {
        this.playMusicTrackUrl(trackUrl);
        return;
      }
    }

    this.stopMusicTrackOnly();
    this.stopMusicTimerOnly();

    const melodies = {
      phase1: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99, 523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33],
      // Fase 2 (Ladrões): tema de perigo/suspense arcade em Lá menor / cromático
      phase2Danger: [329.63, 0, 349.23, 329.63, 311.13, 329.63, 392.0, 0, 440.0, 415.3, 392.0, 349.23, 329.63, 293.66, 261.63, 246.94],
      // Fase 6 (Aventura no Rio): melodia heroica de expedição / selva!
      riverAdventure: [392.0, 440.0, 523.25, 659.25, 0, 587.33, 659.25, 783.99, 659.25, 523.25, 587.33, 440.0, 523.25, 659.25, 783.99, 1046.5],
      // Chefões: batalha intensa
      boss: [440.0, 440.0, 523.25, 493.88, 440.0, 392.0, 440.0, 587.33, 523.25, 493.88, 440.0, 415.3, 440.0, 523.25, 659.25, 587.33],
      natal: [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0, 698.46, 698.46],
      inverno: [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 783.99, 880.0, 987.77, 880.0, 783.99, 659.25, 587.33],
      // Halloween: Marcha Fúnebre clássica (Chopin — domínio público) em órgão de tubos sombrio
      halloween: [
        220.0, 0, 220.0, 220.0, 220.0, 0, 261.63, 246.94,
        246.94, 220.0, 220.0, 207.65, 220.0, 0, 0, 0,
        220.0, 0, 220.0, 220.0, 220.0, 0, 261.63, 246.94,
        246.94, 220.0, 220.0, 207.65, 220.0, 0, 164.81, 0
      ],
      // Bar Mazola: Bolero romântico de bar brasileiro / seresta em Lá menor
      bolero: [
        329.63, 392.0, 440.0, 0, 523.25, 493.88, 440.0, 392.0,
        349.23, 392.0, 440.0, 0, 392.0, 349.23, 329.63, 0,
        293.66, 349.23, 440.0, 0, 493.88, 440.0, 392.0, 349.23,
        329.63, 0, 392.0, 329.63, 293.66, 329.63, 220.0, 0
      ]
    };

    const isBoleroTrack = !this.currentIsBoss && !this.currentIsRiver && season === 'bolero';
    const isDangerTrack = !this.currentIsBoss && !this.currentIsRiver && season === 'normal' && this.currentHasThieves;
    const isHalloweenTrack = !this.currentIsBoss && !this.currentIsRiver && season === 'halloween';
    const trackKey = this.currentIsBoss
      ? 'boss'
      : this.currentIsRiver
        ? 'riverAdventure'
        : season !== 'normal'
          ? season
          : isDangerTrack
            ? 'phase2Danger'
            : 'phase1';
    const seq = melodies[trackKey] || melodies.phase1;
    const bass = this.currentIsBoss
      ? [110.0, 146.83, 130.81, 123.47, 110.0, 164.81, 146.83, 123.47]
      : this.currentIsRiver
        ? [130.81, 196.0, 196.0, 146.83, 164.81, 220.0, 196.0, 146.83]
        : isBoleroTrack
          ? [110.0, 0, 164.81, 164.81, 146.83, 0, 164.81, 130.81]
          : isHalloweenTrack
            ? [110.0, 0, 82.41, 0, 110.0, 0, 82.41, 0]
            : isDangerTrack
              ? [110.0, 110.0, 116.54, 110.0, 98.0, 110.0, 130.81, 123.47]
              : [130.81, 196.0, 146.83, 196.0, 164.81, 196.0, 174.61, 196.0];
    const tempoMs = this.currentIsBoss
      ? 145
      : isBoleroTrack
        ? 275
        : isHalloweenTrack
          ? 320
          : this.currentIsRiver
            ? 168
            : isDangerTrack
              ? 175
              : 210;
    const leadWave = this.currentIsBoss || isDangerTrack ? 'sawtooth' : isBoleroTrack || isHalloweenTrack || this.currentIsRiver ? 'triangle' : 'square';

    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const note = seq[this.stepIndex % seq.length];
      const bassNote = bass[Math.floor(this.stepIndex / (isBoleroTrack || isDangerTrack || isHalloweenTrack || this.currentIsBoss || this.currentIsRiver ? 1 : 2)) % bass.length];
      if (note > 0) {
        this.playTone({
          freq: note,
          duration: isBoleroTrack ? 0.25 : isHalloweenTrack ? 0.30 : this.currentIsRiver ? 0.15 : isDangerTrack || this.currentIsBoss ? 0.12 : 0.16,
          type: leadWave,
          volume: isBoleroTrack ? 0.095 : isHalloweenTrack ? 0.065 : this.currentIsRiver ? 0.055 : 0.036
        });
        // Harmonia suave de violão de bolero (terça/quinta)
        if (isBoleroTrack) {
          this.playTone({
            freq: note * 1.25,
            duration: 0.22,
            type: 'sine',
            volume: 0.045,
            delay: 0.02
          });
        }
        // Segunda voz oitavada para timbre de órgão de tubos solene no Halloween
        if (isHalloweenTrack) {
          this.playTone({
            freq: note * 2,
            duration: 0.28,
            type: 'sine',
            volume: 0.025
          });
        }
      }
      if ((isBoleroTrack && bassNote > 0) || (isHalloweenTrack && bassNote > 0) || this.currentIsBoss || isDangerTrack || this.currentIsRiver || this.stepIndex % 2 === 0) {
        if (bassNote > 0) {
          this.playTone({
            freq: bassNote,
            duration: isBoleroTrack ? 0.32 : isHalloweenTrack ? 0.42 : 0.15,
            type: isHalloweenTrack ? 'sine' : 'triangle',
            volume: isBoleroTrack ? 0.11 : isHalloweenTrack ? 0.095 : 0.055
          });
        }
      }
      this.stepIndex += 1;
    }, tempoMs);
  }

  stopMusicTimerOnly() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  stopMusic() {
    this.stopMusicTimerOnly();
    this.stopMusicTrackOnly();
    this.stopSpatialSfx();
  }

  stopSpatialSfx() {
    if (this.santaSourceNode) {
      try {
        this.santaSourceNode.stop();
        this.santaSourceNode.disconnect();
      } catch {
        // Ignora
      }
      this.santaSourceNode = null;
    }
    if (this.activeSpatialSfx) {
      for (const src of this.activeSpatialSfx) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Ignora
        }
      }
      this.activeSpatialSfx.clear();
    }
    if (this.bikeLoopSource) {
      try {
        this.bikeLoopSource.stop();
        this.bikeLoopSource.disconnect();
      } catch {
        // Ignora
      }
      this.bikeLoopSource = null;
    }
    if (this.bikeLoopGain) {
      try {
        this.bikeLoopGain.disconnect();
      } catch {
        // Ignora
      }
      this.bikeLoopGain = null;
    }
    this.bikeLoopLoading = false;
    if (this.fliesLoopSource) {
      try {
        this.fliesLoopSource.stop();
        this.fliesLoopSource.disconnect();
      } catch {
        // Ignora
      }
      this.fliesLoopSource = null;
    }
    if (this.fliesLoopGain) {
      try {
        this.fliesLoopGain.disconnect();
      } catch {
        // Ignora
      }
      this.fliesLoopGain = null;
    }
    if (this.fliesLoopPanner) {
      try {
        this.fliesLoopPanner.disconnect();
      } catch {
        // Ignora
      }
      this.fliesLoopPanner = null;
    }
    this.fliesLoopLoading = false;
    if (this.rainLoopSource) {
      try {
        this.rainLoopSource.stop();
        this.rainLoopSource.disconnect();
      } catch {
        // Ignora
      }
      this.rainLoopSource = null;
    }
    if (this.rainLoopGain) {
      try {
        this.rainLoopGain.disconnect();
      } catch {
        // Ignora
      }
      this.rainLoopGain = null;
    }
    this.rainLoopLoading = false;
    this.stopNamedLoop('footstep');
    this.stopNamedLoop('dogWalk');
    this.stopNamedLoop('birds');
    this.stopNamedLoop('bossFootstep');
    this.stopArcadeAmbientMusic();
  }

  stopNamedLoop(prefix) {
    const srcKey = `${prefix}LoopSource`;
    const gainKey = `${prefix}LoopGain`;
    const panKey = `${prefix}LoopPanner`;
    const loadKey = `${prefix}LoopLoading`;
    if (this[srcKey]) {
      try {
        this[srcKey].stop();
        this[srcKey].disconnect();
      } catch {
        // Ignora
      }
      this[srcKey] = null;
    }
    if (this[gainKey]) {
      try {
        this[gainKey].disconnect();
      } catch {
        // Ignora
      }
      this[gainKey] = null;
    }
    if (this[panKey]) {
      try {
        this[panKey].disconnect();
      } catch {
        // Ignora
      }
      this[panKey] = null;
    }
    this[loadKey] = false;
  }

  playStep() {
    this.playTone({ freq: 155, endFreq: 95, duration: 0.055, type: 'triangle', volume: 0.065 });
  }

  playPaddleSplash() {
    this.playTone({ freq: 290, endFreq: 130, duration: 0.12, type: 'sine', volume: 0.09 });
    this.playTone({ freq: 420, endFreq: 210, duration: 0.08, type: 'triangle', volume: 0.06, delay: 0.04 });
  }

  playDuckQuack() {
    this.playTone({ freq: 620, endFreq: 390, duration: 0.09, type: 'sawtooth', volume: 0.085 });
    this.playTone({ freq: 580, endFreq: 360, duration: 0.1, type: 'sawtooth', volume: 0.085, delay: 0.12 });
  }

  playOwlHoot() {
    this.playTone({ freq: 460, endFreq: 380, duration: 0.18, type: 'sine', volume: 0.1 });
    this.playTone({ freq: 430, endFreq: 310, duration: 0.3, type: 'sine', volume: 0.1, delay: 0.22 });
  }

  playJump() {
    this.playTone({ freq: 240, endFreq: 560, duration: 0.16, type: 'sine', volume: 0.13 });
  }

  playCollectTrash() {
    this.playTone({ freq: 440, endFreq: 660, duration: 0.09, type: 'triangle', volume: 0.13 });
    this.playTone({ freq: 660, endFreq: 987.77, duration: 0.13, type: 'sine', volume: 0.13, delay: 0.07 });
  }

  playCollect() {
    this.playCollectTrash();
  }

  playCapybaraAngel() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.24, type: 'sine', volume: 0.1, delay: idx * 0.055 });
    });
  }

  playThiefDevil() {
    this.playTone({ freq: 420, endFreq: 110, duration: 0.32, type: 'sawtooth', volume: 0.09 });
    this.playTone({ freq: 880, endFreq: 1174.66, duration: 0.12, type: 'triangle', volume: 0.11, delay: 0.18 });
  }

  playNpcLaugh() {
    const notes = [520, 620, 540, 660, 560];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, endFreq: f * 0.85, duration: 0.075, type: 'triangle', volume: 0.1, delay: idx * 0.075 });
    });
  }

  playNpcTalk() {
    const notes = [410, 510, 460, 580];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, endFreq: f * 1.06, duration: 0.07, type: 'sine', volume: 0.11, delay: idx * 0.065 });
    });
  }

  playHit() {
    this.playTone({ freq: 240, endFreq: 75, duration: 0.28, type: 'sawtooth', volume: 0.14 });
  }

  playBossHit() {
    this.playTone({ freq: 320, endFreq: 140, duration: 0.14, type: 'square', volume: 0.15 });
    this.playTone({ freq: 520, endFreq: 780, duration: 0.1, type: 'triangle', volume: 0.12, delay: 0.06 });
  }

  playBossDefeat() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.22, type: 'triangle', volume: 0.15, delay: idx * 0.09 });
    });
  }

  playFart() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.36);

    lfo.type = 'square';
    lfo.frequency.setValueAtTime(26, now);
    lfoGain.gain.setValueAtTime(24, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.4);
    lfo.stop(now + 0.4);
  }

  playStageClear() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.18, type: 'triangle', volume: 0.13, delay: idx * 0.1 });
    });
  }

  playGameOver() {
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.24, type: 'sawtooth', volume: 0.09, delay: idx * 0.16 });
    });
  }

  playAk47Shot() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Estouro seco + punch grave característico de tiro de AK-47
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.09);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);

    this.playTone({ freq: 165, endFreq: 55, duration: 0.075, type: 'sawtooth', volume: 0.16 });
  }

  playLaserShot() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Varredura principal sci-fi "PEW-ZIUM!" (1650 Hz -> 220 Hz)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(1650, now);
    osc1.frequency.exponentialRampToValueAtTime(220, now + 0.19);
    gain1.gain.setValueAtTime(0.22, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.19);
    filter.Q.setValueAtTime(2.2, now);

    osc1.connect(filter);
    filter.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.22);

    // Camada harmônica brilhante de energia laser (2450 Hz -> 460 Hz)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(2450, now);
    osc2.frequency.exponentialRampToValueAtTime(460, now + 0.14);
    gain2.gain.setValueAtTime(0.14, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now);
    osc2.stop(now + 0.16);

    // Estalo elétrico inicial (high-pass noise 45ms)
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.ctx.destination);
    noise.start(now);
  }

  playRevolverShot() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.18));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(860, now);
    filter.Q.setValueAtTime(0.7, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    this.playTone({ freq: 210, endFreq: 48, duration: 0.12, type: 'sawtooth', volume: 0.2 });
  }

  playBaseballSwing() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    this.playTone({ freq: 280, endFreq: 90, duration: 0.14, type: 'triangle', volume: 0.16 });
    this.playTone({ freq: 420, endFreq: 180, duration: 0.08, type: 'square', volume: 0.12, delay: 0.05 });
  }

  playEatBite() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    this.playTone({ freq: 320, endFreq: 190, duration: 0.06, type: 'triangle', volume: 0.11 });
    this.playTone({ freq: 410, endFreq: 230, duration: 0.06, type: 'sine', volume: 0.1, delay: 0.08 });
  }

  playMopWipe() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    this.playTone({ freq: 360, endFreq: 520, duration: 0.09, type: 'sine', volume: 0.09 });
    this.playTone({ freq: 520, endFreq: 310, duration: 0.1, type: 'triangle', volume: 0.08, delay: 0.08 });
  }

  playThunder() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.9;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playExplosion() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.48;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.32));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(70, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);

    this.playTone({ freq: 120, endFreq: 32, duration: 0.36, type: 'sawtooth', volume: 0.22 });
  }

  playKiss() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Estalo fofo de beijo ("muah!") + 2 notinhas carinhosas
    this.playTone({ freq: 520, endFreq: 1180, duration: 0.09, type: 'sine', volume: 0.16 });
    this.playTone({ freq: 784, endFreq: 1046.5, duration: 0.16, type: 'triangle', volume: 0.12, delay: 0.1 });
  }

  playSip() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Som de puxar no canudo ("slurp!") + bolhinhas refrescantes de Sprite
    this.playTone({ freq: 340, endFreq: 760, duration: 0.16, type: 'sine', volume: 0.12 });
    this.playTone({ freq: 480, endFreq: 960, duration: 0.14, type: 'triangle', volume: 0.1, delay: 0.15 });
    this.playTone({ freq: 880, endFreq: 1240, duration: 0.08, type: 'sine', volume: 0.08, delay: 0.32 });
  }

  playMeow() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Miado fofo de gatinha ("Miau!")
    this.playTone({ freq: 640, endFreq: 960, duration: 0.14, type: 'triangle', volume: 0.11 });
    this.playTone({ freq: 940, endFreq: 520, duration: 0.24, type: 'sine', volume: 0.11, delay: 0.12 });
  }

  playDogBark(pitchScale = 1.0) {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Latido duplo expressivo ("Au! Au!") com tom ajustado ao porte do cachorro
    const p = Math.max(0.65, Math.min(1.5, pitchScale));
    this.playTone({ freq: 270 * p, endFreq: 520 * p, duration: 0.055, type: 'sawtooth', volume: 0.11 });
    this.playTone({ freq: 480 * p, endFreq: 190 * p, duration: 0.085, type: 'triangle', volume: 0.12, delay: 0.045 });
    this.playTone({ freq: 290 * p, endFreq: 560 * p, duration: 0.055, type: 'sawtooth', volume: 0.11, delay: 0.19 });
    this.playTone({ freq: 520 * p, endFreq: 205 * p, duration: 0.095, type: 'triangle', volume: 0.12, delay: 0.235 });
  }

  playAngryGrunt() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Resmungo grave cômico de bravo ("Grrr!")
    this.playTone({ freq: 145, endFreq: 88, duration: 0.22, type: 'sawtooth', volume: 0.12 });
    this.playTone({ freq: 120, endFreq: 75, duration: 0.18, type: 'sawtooth', volume: 0.1, delay: 0.18 });
  }

  playScannerBeep() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Bip eletrônico de leitor de QR Code / porta destravando
    this.playTone({ freq: 1180, endFreq: 1480, duration: 0.08, type: 'sine', volume: 0.12 });
    this.playTone({ freq: 1560, duration: 0.1, type: 'triangle', volume: 0.11, delay: 0.09 });
  }

  stopNpcVoice() {
    this.voiceLoadToken += 1;
    this.activeVoiceKey = null;
    this.voiceMouthSmoothed = 0;
    if (this.voiceSourceNode) {
      try {
        this.voiceSourceNode.onended = null;
        this.voiceSourceNode.stop();
        this.voiceSourceNode.disconnect();
      } catch {
        // Ignora
      }
      this.voiceSourceNode = null;
    }
    if (this.activeVoiceAudio) {
      try {
        this.activeVoiceAudio.pause();
        this.activeVoiceAudio.currentTime = 0;
      } catch {
        // Ignora
      }
      this.activeVoiceAudio = null;
    }
    this.setMusicDucked(false);
  }

  isVoicePlaying() {
    return Boolean(this.voiceSourceNode || (this.activeVoiceAudio && !this.activeVoiceAudio.paused && !this.activeVoiceAudio.ended));
  }

  getVoiceMouthLevel() {
    if (!this.voiceSourceNode || !this.voiceAnalyser || !this.voiceAnalyserData || this.muted || this.focusSuspended) {
      this.voiceMouthSmoothed *= 0.6;
      if (this.voiceMouthSmoothed < 0.02) this.voiceMouthSmoothed = 0;
      return this.voiceMouthSmoothed;
    }
    try {
      this.voiceAnalyser.getByteTimeDomainData(this.voiceAnalyserData);
      let sumSq = 0;
      const len = this.voiceAnalyserData.length;
      for (let i = 0; i < len; i += 1) {
        const v = (this.voiceAnalyserData[i] - 128) / 128;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / len);
      const raw = Math.min(1, Math.max(0, (rms - 0.015) * 4.8));
      this.voiceMouthSmoothed = this.voiceMouthSmoothed * 0.35 + raw * 0.65;
      return this.voiceMouthSmoothed;
    } catch {
      return 0;
    }
  }

  attachRaspyVoiceFilter(audio) {
    if (!this.ctx || !audio || this.raspyVoiceAttached.has(audio)) return;
    try {
      const source = this.ctx.createMediaElementSource(audio);

      // Leve saturação assimétrica para granulação / rouquidão natural de voz de 75 anos
      const shaper = this.ctx.createWaveShaper();
      const samples = 1024;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i += 1) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * 2.15) + 0.08 * Math.sin(x * 14);
      }
      shaper.curve = curve;
      shaper.oversample = '2x';

      // Enfatiza graves/médios-graves e suaviza agudos para timbre maduro e rouco
      const lowShelf = this.ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 260;
      lowShelf.gain.value = 5.5;

      const raspPeak = this.ctx.createBiquadFilter();
      raspPeak.type = 'peaking';
      raspPeak.frequency.value = 1150;
      raspPeak.Q.value = 1.4;
      raspPeak.gain.value = 3.5;

      const lowPass = this.ctx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.frequency.value = 3100;

      // Sutil modulação vocal (tremolo suave de cordas vocais idosas)
      const modGain = this.ctx.createGain();
      modGain.gain.value = 0.92;
      const lfo = this.ctx.createOscillator();
      const lfoDepth = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 28;
      lfoDepth.gain.value = 0.14;
      lfo.connect(lfoDepth);
      lfoDepth.connect(modGain.gain);
      lfo.start();

      source.connect(lowShelf);
      lowShelf.connect(shaper);
      shaper.connect(raspPeak);
      raspPeak.connect(lowPass);
      lowPass.connect(modGain);
      modGain.connect(this.ctx.destination);

      this.raspyVoiceAttached.add(audio);
    } catch {
      // Fallback: toca o áudio diretamente sem filtro
    }
  }

  attachRobotAlienVoiceFilter(audio) {
    if (!this.ctx || !audio || this.robotVoiceAttached.has(audio)) return;
    try {
      const source = this.ctx.createMediaElementSource(audio);
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1450;
      band.Q.value = 1.2;

      const modGain = this.ctx.createGain();
      modGain.gain.value = 0.65;

      const ringOsc = this.ctx.createOscillator();
      const ringDepth = this.ctx.createGain();
      ringOsc.type = 'sawtooth';
      ringOsc.frequency.value = 88;
      ringDepth.gain.value = 0.48;
      ringOsc.connect(ringDepth);
      ringDepth.connect(modGain.gain);
      ringOsc.start();

      const outGain = this.ctx.createGain();
      outGain.gain.value = 1.35;

      source.connect(band);
      band.connect(modGain);
      modGain.connect(outGain);
      outGain.connect(this.ctx.destination);
      this.robotVoiceAttached.add(audio);
    } catch {
      // Fallback direto
    }
  }

  resolveAudioUrl(key, defaultFolder = 'vozes') {
    const clean = String(key || '').replace(/^\.?\/?audio\//, '').replace(/\.mp3$/i, '');
    if (clean.startsWith('sfx/') || clean.startsWith('vozes/') || clean.startsWith('music/')) {
      return `./audio/${clean}.mp3`;
    }
    if (defaultFolder === 'sfx' && (clean === 'ladrao' || clean === 'micke' || clean === 'veio-do-saco')) {
      return `./audio/vozes/${clean}.mp3`;
    }
    return `./audio/${defaultFolder}/${clean}.mp3`;
  }

  async playNpcVoice(key, onDuration = null, allowOverlap = false) {
    if (this.muted || this.focusSuspended) return;
    if (typeof window === 'undefined') return;
    if (!allowOverlap) {
      this.stopNpcVoice();
    }
    this.unlock();

    const src = this.resolveAudioUrl(key, 'vozes');
    const token = this.voiceLoadToken;
    if (!allowOverlap) {
      this.activeVoiceKey = key;
    }

    if (this.ctx) {
      try {
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume().catch(() => {});
        }
        let buffer = this.voiceBufferCache.get(src);
        if (!buffer) {
          const resp = await fetch(src);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const arrayBuf = await resp.arrayBuffer();
          if ((!allowOverlap && token !== this.voiceLoadToken) || this.muted || this.focusSuspended || !this.ctx) return;
          buffer = await this.ctx.decodeAudioData(arrayBuf.slice(0));
          this.voiceBufferCache.set(src, buffer);
        }
        if ((!allowOverlap && token !== this.voiceLoadToken) || this.muted || this.focusSuspended || !this.ctx) return;

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        let rate = 1.0;
        if (key === 'harry-use-sabedoria') {
          rate = 1.24;
          source.playbackRate.value = rate;
        }

        if (!this.voiceAnalyser) {
          this.voiceAnalyser = this.ctx.createAnalyser();
          this.voiceAnalyser.fftSize = 256;
          this.voiceAnalyser.smoothingTimeConstant = 0.3;
          this.voiceAnalyserData = new Uint8Array(this.voiceAnalyser.fftSize);
          this.voiceOutGain = this.ctx.createGain();
          this.voiceOutGain.gain.value = 0.62;
          this.voiceAnalyser.connect(this.voiceOutGain);
          this.voiceOutGain.connect(this.ctx.destination);
        }

        if (key === 'et-ovni') {
          const band = this.ctx.createBiquadFilter();
          band.type = 'bandpass';
          band.frequency.value = 1450;
          band.Q.value = 1.2;
          source.connect(band);
          band.connect(this.voiceAnalyser);
        } else {
          source.connect(this.voiceAnalyser);
        }

        const realDur = buffer.duration / rate;
        if (typeof onDuration === 'function') {
          onDuration(realDur);
        }

        if (!allowOverlap) {
          this.voiceSourceNode = source;
          this.setMusicDucked(true);
          source.onended = () => {
            if (this.voiceSourceNode === source) {
              this.voiceSourceNode = null;
              this.activeVoiceKey = null;
              this.voiceMouthSmoothed = 0;
              this.setMusicDucked(false);
            }
          };
        }

        source.start(this.ctx.currentTime);
        return;
      } catch {
        // Fallback para HTMLAudioElement se Web Audio falhar
      }
    }

    if (typeof Audio === 'undefined') return;
    let audio = this.voiceCache.get(src);
    if (!audio) {
      audio = new Audio(src);
      audio.preload = 'auto';
      this.voiceCache.set(src, audio);
    }
    try {
      audio.currentTime = 0;
      audio.volume = 0.62;
      this.activeVoiceAudio = audio;
      this.setMusicDucked(true);
      const restoreMusic = () => {
        if (this.activeVoiceAudio === audio) {
          this.activeVoiceAudio = null;
          this.activeVoiceKey = null;
          this.setMusicDucked(false);
        }
      };
      audio.onended = restoreMusic;
      audio.onerror = restoreMusic;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(restoreMusic);
      }
    } catch {
      this.setMusicDucked(false);
    }
  }

  async playSantaSkyVoice() {
    if (this.muted || this.focusSuspended || typeof window === 'undefined') return;
    this.unlock();
    if (!this.ctx) return;

    const src = './audio/vozes/papai-noel.mp3';
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (this.muted || this.focusSuspended || !this.ctx) return;
        buffer = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.voiceBufferCache.set(src, buffer);
      }
      if (this.muted || this.focusSuspended || !this.ctx) return;

      if (this.santaSourceNode) {
        try {
          this.santaSourceNode.stop();
          this.santaSourceNode.disconnect();
        } catch {
          // Ignora
        }
        this.santaSourceNode = null;
      }

      const now = this.ctx.currentTime;
      const dur = Math.max(1.5, buffer.duration);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      // Acústica de céu aberto à distância (filtro aéreo + eco suave)
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 190;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3400;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.85;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.24;
      const fbGain = this.ctx.createGain();
      fbGain.gain.value = 0.26;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.28;

      // Curva de distância: chega lá de longe, passa alto sobre o condomínio e some no horizonte
      const envGain = this.ctx.createGain();
      envGain.gain.setValueAtTime(0.18, now);
      envGain.gain.linearRampToValueAtTime(0.62, now + dur * 0.48);
      envGain.gain.linearRampToValueAtTime(0.16, now + dur + 0.45);

      // Panning estéreo acompanhando o trenó atravessando o céu (esquerda -> centro -> direita)
      let panner = null;
      if (typeof this.ctx.createStereoPanner === 'function') {
        panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(-0.85, now);
        panner.pan.linearRampToValueAtTime(0.0, now + dur * 0.5);
        panner.pan.linearRampToValueAtTime(0.85, now + dur + 0.35);
      }

      source.connect(hp);
      hp.connect(lp);
      lp.connect(dryGain);
      lp.connect(delay);
      delay.connect(fbGain);
      fbGain.connect(delay);
      delay.connect(wetGain);

      dryGain.connect(envGain);
      wetGain.connect(envGain);
      if (panner) {
        envGain.connect(panner);
        panner.connect(this.ctx.destination);
      } else {
        envGain.connect(this.ctx.destination);
      }

      this.santaSourceNode = source;
      source.onended = () => {
        if (this.santaSourceNode === source) {
          this.santaSourceNode = null;
        }
      };
      source.start(now);
    } catch {
      // Ignora erro de reprodução espacial
    }
  }

  async playSfx(key, volume = 0.55, pan = 0, maxDuration = 0) {
    if (this.muted || this.focusSuspended || typeof window === 'undefined') return;
    this.unlock();
    if (!this.ctx) return;

    const src = this.resolveAudioUrl(key, 'sfx');
    const effectiveMaxDur = maxDuration > 0 ? maxDuration : key === 'sfx-portal' ? 1.45 : 0;
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (this.muted || this.focusSuspended || !this.ctx) return;
        buffer = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.voiceBufferCache.set(src, buffer);
      }
      if (this.muted || this.focusSuspended || !this.ctx) return;

      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      source.connect(gain);
      if (pan !== 0 && typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan));
        gain.connect(panner);
        panner.connect(this.ctx.destination);
      } else {
        gain.connect(this.ctx.destination);
      }
      source.start(now);
      if (effectiveMaxDur > 0 && buffer.duration > effectiveMaxDur) {
        const fadeStart = Math.max(now + 0.05, now + effectiveMaxDur - 0.28);
        gain.gain.setValueAtTime(volume, fadeStart);
        gain.gain.linearRampToValueAtTime(0.0001, now + effectiveMaxDur);
        source.stop(now + effectiveMaxDur + 0.03);
      }
    } catch {
      // Ignora erro de SFX
    }
  }

  playPositionalSfx(key, sourceX, listenerX, opts = {}) {
    const maxVolume = opts.maxVolume ?? 0.62;
    const minVolume = opts.minVolume ?? 0.06;
    const maxDist = opts.maxDist ?? 1350;
    const maxDuration = opts.maxDuration ?? 0;

    const delta = (Number(sourceX) || 0) - (Number(listenerX) || 0);
    const dist = Math.abs(delta);
    if (dist > maxDist && minVolume <= 0) return;

    const norm = Math.max(0, Math.min(1, 1 - dist / maxDist));
    // Curva quadrática suave: cresce forte quando chega perto e fica bem baixinho quando longe
    const volume = minVolume + (maxVolume - minVolume) * (norm * norm);
    const pan = Math.max(-0.85, Math.min(0.85, delta / 520));
    return this.playSfx(key, volume, pan, maxDuration);
  }

  async playSpatialSfx(key, peakVolume = 0.35, panStart = -0.85, panEnd = 0.85) {
    if (this.muted || this.focusSuspended || typeof window === 'undefined') return;
    this.unlock();
    if (!this.ctx) return;

    const src = this.resolveAudioUrl(key, 'sfx');
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (this.muted || this.focusSuspended || !this.ctx) return;
        buffer = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.voiceBufferCache.set(src, buffer);
      }
      if (this.muted || this.focusSuspended || !this.ctx) return;

      const now = this.ctx.currentTime;
      const dur = Math.max(1.2, buffer.duration);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4200;

      const envGain = this.ctx.createGain();
      envGain.gain.setValueAtTime(Math.max(0.04, peakVolume * 0.25), now);
      envGain.gain.linearRampToValueAtTime(peakVolume, now + dur * 0.45);
      envGain.gain.linearRampToValueAtTime(Math.max(0.03, peakVolume * 0.18), now + dur);

      source.connect(lp);
      lp.connect(envGain);

      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(panStart, now);
        panner.pan.linearRampToValueAtTime(0, now + dur * 0.5);
        panner.pan.linearRampToValueAtTime(panEnd, now + dur);
        envGain.connect(panner);
        panner.connect(this.ctx.destination);
      } else {
        envGain.connect(this.ctx.destination);
      }

      this.activeSpatialSfx.add(source);
      source.onended = () => {
        this.activeSpatialSfx.delete(source);
      };
      source.start(now);
    } catch {
      // Ignora erro de SFX espacial
    }
  }

  async setBikeLoopVolume(targetVolume = 0) {
    const vol = this.muted || this.focusSuspended ? 0 : Math.max(0, Math.min(0.6, Number(targetVolume) || 0));
    if (!this.ctx) return;

    if (this.bikeLoopGain) {
      const now = this.ctx.currentTime;
      try {
        this.bikeLoopGain.gain.cancelScheduledValues(now);
        this.bikeLoopGain.gain.setValueAtTime(this.bikeLoopGain.gain.value, now);
        this.bikeLoopGain.gain.linearRampToValueAtTime(vol, now + 0.12);
      } catch {
        // Ignora
      }
      return;
    }

    if (vol <= 0.005 || this.bikeLoopLoading) return;
    this.bikeLoopLoading = true;
    const src = './audio/sfx/sfx-bike.mp3';
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (!this.ctx || this.muted || this.focusSuspended) {
          this.bikeLoopLoading = false;
          return;
        }
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        buffer = this.prepareGaplessLoopBuffer(decoded);
        this.voiceBufferCache.set(src, buffer);
      }
      this.bikeLoopLoading = false;
      if (!this.ctx || this.muted || this.focusSuspended || this.bikeLoopSource) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.15);
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(now);
      this.bikeLoopSource = source;
      this.bikeLoopGain = gain;
    } catch {
      this.bikeLoopLoading = false;
    }
  }

  async setRainLoopVolume(targetVolume = 0) {
    const vol = this.muted || this.focusSuspended ? 0 : Math.max(0, Math.min(0.35, Number(targetVolume) || 0));
    if (!this.ctx) return;

    if (this.rainLoopGain) {
      const now = this.ctx.currentTime;
      try {
        this.rainLoopGain.gain.cancelScheduledValues(now);
        this.rainLoopGain.gain.setValueAtTime(this.rainLoopGain.gain.value, now);
        this.rainLoopGain.gain.linearRampToValueAtTime(vol, now + 0.2);
      } catch {
        // Ignora
      }
      return;
    }

    if (vol <= 0.005 || this.rainLoopLoading) return;
    this.rainLoopLoading = true;
    const src = './audio/sfx/sfx-chuva.mp3';
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (!this.ctx || this.muted || this.focusSuspended) {
          this.rainLoopLoading = false;
          return;
        }
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        buffer = this.prepareGaplessLoopBuffer(decoded);
        this.voiceBufferCache.set(src, buffer);
      }
      this.rainLoopLoading = false;
      if (!this.ctx || this.muted || this.focusSuspended || this.rainLoopSource) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.25);
      source.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(now);
      this.rainLoopSource = source;
      this.rainLoopGain = gain;
    } catch {
      this.rainLoopLoading = false;
    }
  }

  async setNamedLoopVolume(prefix, src, targetVolume = 0, maxVol = 0.28, rampSec = 0.14, pan = 0) {
    const vol = this.muted || this.focusSuspended ? 0 : Math.max(0, Math.min(maxVol, Number(targetVolume) || 0));
    const clampedPan = Math.max(-0.85, Math.min(0.85, Number(pan) || 0));
    if (!this.ctx) return;
    const srcKey = `${prefix}LoopSource`;
    const gainKey = `${prefix}LoopGain`;
    const panKey = `${prefix}LoopPanner`;
    const loadKey = `${prefix}LoopLoading`;

    if (this[gainKey]) {
      const now = this.ctx.currentTime;
      try {
        this[gainKey].gain.cancelScheduledValues(now);
        this[gainKey].gain.setValueAtTime(this[gainKey].gain.value, now);
        this[gainKey].gain.linearRampToValueAtTime(vol, now + rampSec);
        if (this[panKey]) {
          this[panKey].pan.setValueAtTime(clampedPan, now);
        }
      } catch {
        // Ignora
      }
      return;
    }

    if (vol <= 0.005 || this[loadKey]) return;
    this[loadKey] = true;
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (!this.ctx || this.muted || this.focusSuspended) {
          this[loadKey] = false;
          return;
        }
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        buffer = this.prepareGaplessLoopBuffer(decoded);
        this.voiceBufferCache.set(src, buffer);
      }
      this[loadKey] = false;
      if (!this.ctx || this.muted || this.focusSuspended || this[srcKey]) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + rampSec);
      source.connect(gain);
      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(clampedPan, now);
        gain.connect(panner);
        panner.connect(this.ctx.destination);
        this[panKey] = panner;
      } else {
        gain.connect(this.ctx.destination);
      }
      source.start(now);
      this[srcKey] = source;
      this[gainKey] = gain;
    } catch {
      this[loadKey] = false;
    }
  }

  setFootstepLoopVolume(targetVolume = 0) {
    return this.setNamedLoopVolume('footstep', './audio/sfx/passos.mp3', targetVolume, 0.24, 0.08, 0);
  }

  setDogWalkLoopVolume(targetVolume = 0, pan = 0) {
    return this.setNamedLoopVolume('dogWalk', './audio/sfx/cachorro-caminhando.mp3', targetVolume, 0.28, 0.12, pan);
  }

  setBirdsLoopVolume(targetVolume = 0, pan = 0) {
    return this.setNamedLoopVolume('birds', './audio/sfx/passaros.mp3', targetVolume, 0.22, 0.22, pan);
  }

  setBossFootstepLoopVolume(targetVolume = 0, pan = 0) {
    return this.setNamedLoopVolume('bossFootstep', './audio/sfx/passos.mp3', targetVolume, 0.30, 0.08, pan);
  }

  // Música retrô 8-bit chiptune do Fliperama Space Invaders (com volume por distância + pan estéreo no Bar do Mazola!)
  setArcadeAmbientMusic(targetVolume = 0, pan = 0) {
    const vol = this.muted || this.focusSuspended ? 0 : Math.max(0, Math.min(0.16, Number(targetVolume) || 0));
    this.arcadeMusicVolume = vol;
    this.arcadeMusicPan = Math.max(-0.85, Math.min(0.85, Number(pan) || 0));
    if (vol <= 0.005 || !this.ctx) {
      this.stopArcadeAmbientMusic();
      return;
    }
    if (this.arcadeMusicTimer) return;
    const bassSeq = [110, 98, 87.3, 82.4, 110, 98, 130.8, 98];
    const leadSeq = [440, 0, 523.2, 659.2, 587.3, 0, 523.2, 440, 392, 0, 440, 523.2, 659.2, 587.3, 523.2, 0];
    this.arcadeMusicTimer = window.setInterval(() => {
      if (this.muted || this.focusSuspended || !this.ctx || this.arcadeMusicVolume <= 0.005) return;
      const now = this.ctx.currentTime;
      const step = this.arcadeMusicStep % 16;
      this.arcadeMusicStep += 1;

      const playChip = (freq, dur, type, volScale) => {
        if (!freq) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        const peak = this.arcadeMusicVolume * volScale;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        if (typeof this.ctx.createStereoPanner === 'function') {
          const panner = this.ctx.createStereoPanner();
          panner.pan.setValueAtTime(this.arcadeMusicPan, now);
          gain.connect(panner);
          panner.connect(this.ctx.destination);
        } else {
          gain.connect(this.ctx.destination);
        }
        osc.start(now);
        osc.stop(now + dur + 0.02);
      };

      if (step % 2 === 0) {
        playChip(bassSeq[(step / 2) % bassSeq.length], 0.14, 'square', 0.62);
      }
      playChip(leadSeq[step], 0.11, 'square', 0.45);
    }, 185);
  }

  stopArcadeAmbientMusic() {
    if (this.arcadeMusicTimer) {
      window.clearInterval(this.arcadeMusicTimer);
      this.arcadeMusicTimer = null;
    }
    this.arcadeMusicVolume = 0;
  }

  playArcadeLaser() {
    this.playTone({ freq: 980, endFreq: 260, duration: 0.11, type: 'square', volume: 0.12 });
  }

  playArcadeExplosion() {
    this.playTone({ freq: 240, endFreq: 55, duration: 0.16, type: 'sawtooth', volume: 0.15 });
    this.playTone({ freq: 140, endFreq: 42, duration: 0.14, type: 'square', volume: 0.09, delay: 0.03 });
  }

  playArcadeMarchStep(stepIdx = 0) {
    const notes = [92.5, 82.4, 73.4, 65.4];
    const freq = notes[stepIdx % notes.length];
    this.playTone({ freq, endFreq: freq * 0.96, duration: 0.075, type: 'square', volume: 0.08 });
  }

  playArcadeStart() {
    this.playTone({ freq: 440, endFreq: 554, duration: 0.09, type: 'square', volume: 0.11 });
    this.playTone({ freq: 554, endFreq: 659, duration: 0.09, type: 'square', volume: 0.11, delay: 0.09 });
    this.playTone({ freq: 659, endFreq: 880, duration: 0.16, type: 'square', volume: 0.12, delay: 0.18 });
  }

  playArcadeTimeUp() {
    this.playTone({ freq: 523, endFreq: 392, duration: 0.14, type: 'square', volume: 0.12 });
    this.playTone({ freq: 392, endFreq: 261, duration: 0.24, type: 'square', volume: 0.12, delay: 0.15 });
  }

  async setFliesLoopVolume(targetVolume = 0, pan = 0) {
    const vol = this.muted || this.focusSuspended ? 0 : Math.max(0, Math.min(0.25, Number(targetVolume) || 0));
    const clampedPan = Math.max(-0.8, Math.min(0.8, Number(pan) || 0));
    if (!this.ctx) return;

    if (this.fliesLoopGain) {
      const now = this.ctx.currentTime;
      try {
        this.fliesLoopGain.gain.cancelScheduledValues(now);
        this.fliesLoopGain.gain.setValueAtTime(this.fliesLoopGain.gain.value, now);
        this.fliesLoopGain.gain.linearRampToValueAtTime(vol, now + 0.14);
        if (this.fliesLoopPanner) {
          this.fliesLoopPanner.pan.setValueAtTime(clampedPan, now);
        }
      } catch {
        // Ignora
      }
      return;
    }

    if (vol <= 0.004 || this.fliesLoopLoading) return;
    this.fliesLoopLoading = true;
    const src = './audio/sfx/sfx-moscas.mp3';
    try {
      let buffer = this.voiceBufferCache.get(src);
      if (!buffer) {
        const resp = await fetch(src);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        if (!this.ctx || this.muted || this.focusSuspended) {
          this.fliesLoopLoading = false;
          return;
        }
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        buffer = this.prepareGaplessLoopBuffer(decoded);
        this.voiceBufferCache.set(src, buffer);
      }
      this.fliesLoopLoading = false;
      if (!this.ctx || this.muted || this.focusSuspended || this.fliesLoopSource) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.18);
      source.connect(gain);

      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(clampedPan, now);
        gain.connect(panner);
        panner.connect(this.ctx.destination);
        this.fliesLoopPanner = panner;
      } else {
        gain.connect(this.ctx.destination);
      }

      source.start(now);
      this.fliesLoopSource = source;
      this.fliesLoopGain = gain;
    } catch {
      this.fliesLoopLoading = false;
    }
  }

  playLockerError() {
    if (this.muted || this.focusSuspended || !this.ctx) return;
    // Bip grave de porta fechada/errada
    this.playTone({ freq: 210, endFreq: 150, duration: 0.14, type: 'sawtooth', volume: 0.1 });
  }

  speakEnglish(text) {
    if (this.muted || this.focusSuspended) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.volume = 1.0;

      const liveVoices = window.speechSynthesis.getVoices();
      const voices = (liveVoices && liveVoices.length > 0 ? liveVoices : this.cachedVoices) || [];
      const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      const maleRegex = /david|mark|george|daniel|alex|fred|james|richard|guy|male|man/i;
      const chosen =
        enVoices.find((v) => maleRegex.test(v.name)) ||
        enVoices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
        enVoices[0];
      if (chosen) utter.voice = chosen;
      utter.rate = 0.98;
      utter.pitch = 0.86;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignora caso o navegador bloqueie síntese de voz
    }
  }

  speakPortuguese(text, gender = 'male') {
    if (this.muted || this.focusSuspended) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'pt-BR';
      utter.volume = 1.0;

      const liveVoices = window.speechSynthesis.getVoices();
      const voices = (liveVoices && liveVoices.length > 0 ? liveVoices : this.cachedVoices) || [];
      const ptVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('pt'));
      const femaleRegex = /maria|francisca|luciana|fernanda|thalita|vitoria|vitória|camila|raquel|elza|leticia|letícia|giovanna|leila|manuela|yara|heloisa|heloísa|female|mulher|google português/i;
      const maleRegex = /daniel|antonio|antônio|felipe|ricardo|thiago|fabio|fábio|humberto|julio|júlio|nicolau|valerio|valério|male|homem/i;

      let chosen = null;
      let matchedRealFemale = false;
      if (gender === 'female') {
        chosen =
          ptVoices.find((v) => femaleRegex.test(v.name) && !maleRegex.test(v.name)) ||
          ptVoices.find((v) => !maleRegex.test(v.name));
        matchedRealFemale = Boolean(chosen && !maleRegex.test(chosen.name));
      } else {
        chosen = ptVoices.find((v) => maleRegex.test(v.name));
      }

      if (!chosen) {
        chosen = ptVoices.find((v) => v.lang.toLowerCase().startsWith('pt-br')) || ptVoices[0];
      }
      if (chosen) utter.voice = chosen;

      if (gender === 'female') {
        utter.rate = 1.08;
        // Se encontrou voz feminina real, pitch suave; se só houver voz masculina no SO, sobe bem o pitch para soar feminino
        utter.pitch = matchedRealFemale ? 1.15 : 1.85;
      } else {
        utter.rate = 1.04;
        utter.pitch = 0.88;
      }

      window.speechSynthesis.speak(utter);
    } catch {
      // Ignora caso o navegador bloqueie síntese de voz
    }
  }

  // =========================================================================
  // JUKEBOX RETRÔ DO BAR DO MAZOLA (3 MÚSICAS + EFEITO DE DISTÂNCIA E ESTÉREO)
  // =========================================================================

  startJukeboxTrack(trackId, opts = {}) {
    this.stopJukebox();
    this.unlock();
    if (!trackId) return;

    this.jukeboxTrack = trackId;
    this.jukeboxStep = 0;

    // Player MP3 nativo direto do servidor (100% compatível com Windows, Mac, Celular e APK — sem bloqueio do YouTube!)
    if (opts && opts.audioUrl && typeof Audio !== 'undefined') {
      const startSec = Math.max(0, Number(opts.startSeconds) || 0);
      const offsetSec = Math.max(0, Number(opts.offsetSeconds) || 0);
      const el = new Audio(opts.audioUrl);
      el.loop = true;
      el.preload = 'auto';
      el.volume = this.muted || this.focusSuspended ? 0 : 0.42;
      this.jukeboxAudioEl = el;

      const seekAndPlay = () => {
        if (this.jukeboxAudioEl !== el) return;
        try {
          const dur = Number.isFinite(el.duration) && el.duration > 1 ? el.duration : 0;
          let targetTime = startSec + offsetSec;
          if (dur > 0 && targetTime >= dur) {
            const loopSpan = Math.max(1, dur - startSec);
            targetTime = startSec + ((targetTime - startSec) % loopSpan);
          }
          if (targetTime > 0 && (!dur || targetTime < dur - 0.5)) {
            el.currentTime = targetTime;
          }
        } catch {
          // Ignora se ainda não pronto para seek
        }
        el.play().catch(() => {
          const retry = () => {
            if (this.jukeboxAudioEl === el && !this.muted && !this.focusSuspended && el.paused) {
              el.play().catch(() => {});
            }
          };
          window.addEventListener('pointerdown', retry, { once: true, passive: true });
          window.addEventListener('keydown', retry, { once: true, passive: true });
        });
      };

      if (el.readyState >= 1) {
        seekAndPlay();
      } else {
        el.addEventListener('loadedmetadata', seekAndPlay, { once: true });
        el.play().catch(() => {});
      }
      return;
    }

    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const gain = this.ctx.createGain();
    gain.gain.value = this.muted || this.focusSuspended ? 0 : 0.34;
    let panner = null;
    if (typeof this.ctx.createStereoPanner === 'function') {
      panner = this.ctx.createStereoPanner();
      panner.pan.value = 0;
      gain.connect(panner);
      panner.connect(this.ctx.destination);
    } else {
      gain.connect(this.ctx.destination);
    }
    this.jukeboxGain = gain;
    this.jukeboxPanner = panner;

    const playNote = (freq, dur, type = 'triangle', vol = 0.25, delay = 0) => {
      if (!this.ctx || !this.jukeboxGain || this.muted || this.focusSuspended || !freq) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.jukeboxGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    };

    const playDrum = (kind = 'kick', vol = 0.28) => {
      if (!this.ctx || !this.jukeboxGain || this.muted || this.focusSuspended) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      if (kind === 'kick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(kind === 'hat' ? 880 : 320, now);
        osc.frequency.exponentialRampToValueAtTime(kind === 'hat' ? 1400 : 120, now + 0.05);
        g.gain.setValueAtTime(vol * 0.45, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      }
      osc.connect(g);
      g.connect(this.jukeboxGain);
      osc.start(now);
      osc.stop(now + 0.15);
    };

    let stepMs = 180;
    if (trackId === 'elvis') {
      // Rockabilly Clássico estilo Elvis (12-bar walking bass + riff guitarra)
      stepMs = 175;
      const bass = [
        110, 138.6, 164.8, 185, 196, 185, 164.8, 138.6,
        110, 138.6, 164.8, 185, 196, 185, 164.8, 138.6,
        146.8, 185, 220, 246.9, 261.6, 246.9, 220, 185,
        164.8, 207.7, 246.9, 293.7, 146.8, 185, 220, 164.8
      ];
      const lead = [
        440, 0, 523.3, 554.4, 659.3, 0, 554.4, 440,
        440, 440, 523.3, 0, 659.3, 554.4, 440, 0,
        587.3, 0, 659.3, 740, 880, 0, 740, 587.3,
        659.3, 0, 784, 659.3, 587.3, 554.4, 440, 0
      ];
      this.jukeboxInterval = window.setInterval(() => {
        const s = this.jukeboxStep % bass.length;
        playNote(bass[s], 0.16, 'triangle', 0.34);
        if (lead[s]) playNote(lead[s], 0.15, 'sawtooth', 0.14);
        if (s % 4 === 0) playDrum('kick', 0.3);
        if (s % 4 === 2) playDrum('snare', 0.22);
        if (s % 2 === 1) playDrum('hat', 0.12);
        this.jukeboxStep += 1;
      }, stepMs);
    } else if (trackId === 'thriller') {
      // Funk-Synth estilo Thriller (Michael Jackson — baixo groove em C#m + stabs de sintetizador)
      stepMs = 195;
      const bass = [
        138.6, 0, 138.6, 185, 207.7, 0, 246.9, 277.2,
        246.9, 207.7, 185, 0, 138.6, 138.6, 123.5, 138.6
      ];
      const stab = [
        554.4, 0, 0, 0, 622.3, 0, 659.3, 0,
        0, 0, 554.4, 0, 493.9, 0, 415.3, 0
      ];
      this.jukeboxInterval = window.setInterval(() => {
        const s = this.jukeboxStep % bass.length;
        if (bass[s]) playNote(bass[s], 0.17, 'sawtooth', 0.28);
        if (stab[s]) {
          playNote(stab[s], 0.22, 'square', 0.11);
          playNote(stab[s] * 1.25, 0.22, 'triangle', 0.09);
        }
        if (s % 4 === 0) playDrum('kick', 0.34);
        if (s % 4 === 2) playDrum('snare', 0.26);
        playDrum('hat', 0.1);
        this.jukeboxStep += 1;
      }, stepMs);
    } else {
      // Rock Nacional melódico estilo Eduardo e Mônica (Renato Russo / Legião Urbana)
      stepMs = 210;
      const bass = [
        110, 110, 164.8, 164.8, 146.8, 146.8, 164.8, 164.8,
        110, 110, 185, 185, 146.8, 146.8, 164.8, 164.8
      ];
      const arp = [
        440, 554.4, 659.3, 554.4, 587.3, 740, 880, 740,
        440, 554.4, 659.3, 740, 659.3, 587.3, 554.4, 493.9
      ];
      this.jukeboxInterval = window.setInterval(() => {
        const s = this.jukeboxStep % bass.length;
        playNote(bass[s], 0.2, 'triangle', 0.28);
        playNote(arp[s], 0.24, 'sine', 0.2);
        playNote(arp[s] * 0.5, 0.22, 'triangle', 0.12, 0.02);
        if (s % 4 === 0 || s % 4 === 3) playDrum('kick', 0.22);
        if (s % 4 === 2) playDrum('snare', 0.16);
        this.jukeboxStep += 1;
      }, stepMs);
    }
  }

  updateJukeboxSpatial(jukeboxX, playerX) {
    if (this.jukeboxAudioEl) {
      if (this.muted || this.focusSuspended) {
        this.jukeboxAudioEl.volume = 0;
        return;
      }
      const dist = Math.abs((jukeboxX ?? 400) - (playerX ?? 400));
      const ratio = Math.max(0, 1 - dist / 760);
      this.jukeboxAudioEl.volume = 0.28 + ratio * 0.2;
      return;
    }
    if (!this.ctx || !this.jukeboxGain || !this.jukeboxTrack) return;
    if (this.muted || this.focusSuspended) {
      this.jukeboxGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
      return;
    }
    const dist = Math.abs((jukeboxX ?? 400) - (playerX ?? 400));
    const ratio = Math.max(0, 1 - dist / 680);
    const vol = 0.16 + ratio * 0.26;
    this.jukeboxGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.08);
    if (this.jukeboxPanner) {
      const pan = Math.max(-0.85, Math.min(0.85, ((jukeboxX ?? 400) - (playerX ?? 400)) / 340));
      this.jukeboxPanner.pan.setTargetAtTime(pan, this.ctx.currentTime, 0.08);
    }
  }

  stopJukebox() {
    if (this.jukeboxAudioEl) {
      try {
        this.jukeboxAudioEl.pause();
        this.jukeboxAudioEl.removeAttribute('src');
        this.jukeboxAudioEl.load();
      } catch {
        // Ignora
      }
      this.jukeboxAudioEl = null;
    }
    if (this.jukeboxInterval) {
      window.clearInterval(this.jukeboxInterval);
      this.jukeboxInterval = null;
    }
    if (this.jukeboxGain) {
      try {
        this.jukeboxGain.disconnect();
      } catch {
        // Ignora
      }
      this.jukeboxGain = null;
    }
    if (this.jukeboxPanner) {
      try {
        this.jukeboxPanner.disconnect();
      } catch {
        // Ignora
      }
      this.jukeboxPanner = null;
    }
    this.jukeboxTrack = null;
  }

  // =========================================================================
  // FLIPERAMA TETRIS — SFX 8-BIT + MELODIA CLÁSSICA KOROBEINIKI
  // =========================================================================

  playTetrisRotate() {
    if (this.muted || this.focusSuspended) return;
    this.unlock();
    this.playTone({ freq: 520, endFreq: 760, duration: 0.06, type: 'square', volume: 0.08 });
  }

  playTetrisLock() {
    if (this.muted || this.focusSuspended) return;
    this.unlock();
    this.playTone({ freq: 180, endFreq: 110, duration: 0.07, type: 'triangle', volume: 0.12 });
  }

  playTetrisLineClear(lines = 1) {
    if (this.muted || this.focusSuspended) return;
    this.unlock();
    const notes = lines >= 4 ? [523.3, 659.3, 784, 1046.5, 1318.5] : [523.3, 659.3, 784, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.11, type: 'square', volume: 0.11, delay: idx * 0.055 });
    });
  }

  startTetrisMusic() {
    this.stopTetrisMusic();
    this.unlock();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.tetrisMusicStep = 0;
    // Melodia 8-bit inspirada em Korobeiniki (Tema clássico do Tetris)
    const melody = [
      659.3, 0, 493.9, 523.3, 587.3, 0, 523.3, 493.9,
      440.0, 0, 440.0, 523.3, 659.3, 0, 587.3, 523.3,
      493.9, 0, 493.9, 523.3, 587.3, 0, 659.3, 0,
      523.3, 0, 440.0, 0, 440.0, 0, 0, 0,
      587.3, 0, 698.5, 880.0, 0, 784.0, 698.5, 659.3,
      0, 523.3, 659.3, 0, 587.3, 523.3, 493.9, 0,
      493.9, 523.3, 587.3, 0, 659.3, 0, 523.3, 0,
      440.0, 0, 440.0, 0, 0, 0, 0, 0
    ];
    const bass = [
      164.8, 329.6, 164.8, 329.6, 164.8, 329.6, 164.8, 329.6,
      110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 220.0,
      123.5, 246.9, 123.5, 246.9, 164.8, 329.6, 164.8, 329.6,
      110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 0,
      146.8, 293.7, 146.8, 293.7, 146.8, 293.7, 146.8, 293.7,
      130.8, 261.6, 130.8, 261.6, 130.8, 261.6, 123.5, 246.9,
      123.5, 246.9, 164.8, 329.6, 164.8, 329.6, 110.0, 220.0,
      110.0, 220.0, 110.0, 220.0, 110.0, 0, 0, 0
    ];
    this.tetrisMusicTimer = window.setInterval(() => {
      if (!this.ctx || this.muted || this.focusSuspended) return;
      const idx = this.tetrisMusicStep % melody.length;
      if (melody[idx]) {
        this.playTone({ freq: melody[idx], duration: 0.14, type: 'square', volume: 0.055 });
      }
      if (bass[idx]) {
        this.playTone({ freq: bass[idx], duration: 0.14, type: 'triangle', volume: 0.065 });
      }
      this.tetrisMusicStep += 1;
    }, 170);
  }

  stopTetrisMusic() {
    if (this.tetrisMusicTimer) {
      window.clearInterval(this.tetrisMusicTimer);
      this.tetrisMusicTimer = null;
    }
  }

  playGlassBreak() {
    if (this.muted || this.focusSuspended) return;
    this.unlock();
    if (!this.ctx) return;
    const freqs = [2450, 3180, 1890, 4120, 2760];
    freqs.forEach((f, idx) => {
      this.playTone({
        freq: f,
        endFreq: f * 0.65,
        duration: 0.065 + idx * 0.012,
        type: idx % 2 === 0 ? 'triangle' : 'square',
        volume: 0.08,
        delay: idx * 0.022
      });
    });
  }
}
