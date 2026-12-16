const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' }
];

export class MultiplayerVoiceManager {
  constructor(mpClient, callbacks = {}) {
    this.mpClient = mpClient;
    this.callbacks = callbacks;
    this.active = false;
    this.muted = false;
    this.localStream = null;
    this.peers = new Map(); // clientId -> { pc, audioEl, pendingIce: [] }
    this.audioCtx = null;
    this.analyser = null;
    this.vadTimer = null;
    this.localSpeaking = false;
    this.unlockListenerBound = false;
    this.relayActive = false;
    this.relaySource = null;
    this.relayProcessor = null;
    this.relaySilentGain = null;
    this.relayWatchdogTimer = null;
    this.relayHangoverUntil = 0;
    this.playbackCtx = null;
    this.relayPlayCursor = new Map();
  }

  isSupported() {
    return Boolean(
      typeof window !== 'undefined' &&
      typeof RTCPeerConnection !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    );
  }

  bindAutoplayUnlock() {
    if (this.unlockListenerBound || typeof window === 'undefined') return;
    this.unlockListenerBound = true;
    const resumeAll = () => {
      for (const entry of this.peers.values()) {
        if (entry.audioEl && entry.audioEl.paused && entry.audioEl.srcObject) {
          entry.audioEl.play().catch(() => {});
        }
      }
      if (this.playbackCtx && this.playbackCtx.state === 'suspended') {
        this.playbackCtx.resume().catch(() => {});
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', resumeAll, { passive: true });
    window.addEventListener('keydown', resumeAll, { passive: true });
  }

  async start() {
    if (this.active) return { ok: true };
    if (!this.isSupported()) {
      const msg = window.isSecureContext
        ? 'Seu navegador não suporta chat de voz (WebRTC).'
        : 'No acesso remoto, abra via HTTPS (porta 8443) para liberar o microfone.';
      this.callbacks.onError?.(msg);
      return { ok: false, error: msg };
    }

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false
      });
    } catch (err) {
      const msg =
        err?.name === 'NotAllowedError'
          ? 'Permissão de microfone negada no navegador.'
          : err?.name === 'NotFoundError'
            ? 'Nenhum microfone encontrado neste dispositivo.'
            : 'Não foi possível ativar o microfone.';
      this.callbacks.onError?.(msg);
      return { ok: false, error: msg };
    }

    // Fecha conexões antigas de modo somente-ouvinte para renegociar com faixa local de microfone
    for (const [peerId] of this.peers.entries()) {
      this.closePeer(peerId);
    }
    this.peers.clear();

    this.active = true;
    this.muted = false;
    this.bindAutoplayUnlock();
    this.startVoiceActivityDetection();
    this.scheduleRelayWatchdog();
    this.mpClient.sendVoiceJoin();
    this.emitState();
    return { ok: true };
  }

  stop(notifyServer = true) {
    const wasActive = this.active;
    this.active = false;
    this.muted = false;
    this.clearRelayWatchdog();
    this.stopRelaySender();
    this.stopVoiceActivityDetection();
    this.relayPlayCursor.clear();

    if (this.localSpeaking) {
      this.localSpeaking = false;
      this.callbacks.onLocalSpeakingChange?.(false);
      if (notifyServer && wasActive) this.mpClient.sendVoiceSpeaking(false);
    }

    for (const [peerId] of this.peers.entries()) {
      this.closePeer(peerId);
    }
    this.peers.clear();

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignora
        }
      }
      this.localStream = null;
    }

    if (notifyServer && wasActive) {
      this.mpClient.sendVoiceLeave();
    }
    this.emitState();
  }

  toggleMute() {
    if (!this.active || !this.localStream) return false;
    this.muted = !this.muted;
    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !this.muted;
    }
    if (this.muted && this.localSpeaking) {
      this.localSpeaking = false;
      this.callbacks.onLocalSpeakingChange?.(false);
      this.mpClient.sendVoiceSpeaking(false);
    }
    this.emitState();
    return this.muted;
  }

  emitState() {
    this.callbacks.onStateChange?.({
      active: this.active,
      muted: this.muted,
      speaking: this.localSpeaking
    });
  }

  startVoiceActivityDetection() {
    this.stopVoiceActivityDetection();
    if (!this.localStream || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.audioCtx = new AudioCtx();
      const source = this.audioCtx.createMediaStreamSource(this.localStream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);
      const data = new Uint8Array(this.analyser.frequencyBinCount);

      this.vadTimer = window.setInterval(() => {
        if (!this.active || !this.analyser) return;
        if (this.muted) {
          if (this.localSpeaking) {
            this.localSpeaking = false;
            this.callbacks.onLocalSpeakingChange?.(false);
            this.mpClient.sendVoiceSpeaking(false);
            this.emitState();
          }
          return;
        }
        this.analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i += 1) {
          const v = (data[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const speakingNow = rms > 0.035;
        if (speakingNow !== this.localSpeaking) {
          this.localSpeaking = speakingNow;
          this.callbacks.onLocalSpeakingChange?.(speakingNow);
          this.mpClient.sendVoiceSpeaking(speakingNow);
          this.emitState();
        }
      }, 140);
    } catch {
      // VAD opcional: áudio continua funcionando normalmente
    }
  }

  stopVoiceActivityDetection() {
    if (this.vadTimer) {
      window.clearInterval(this.vadTimer);
      this.vadTimer = null;
    }
    this.analyser = null;
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }

  ensurePeerConnection(peerId) {
    if (this.peers.has(peerId)) return this.peers.get(peerId);
    this.bindAutoplayUnlock();
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    const audioEl = document.createElement('audio');
    audioEl.autoplay = true;
    audioEl.playsInline = true;
    audioEl.muted = false;
    audioEl.volume = 1.0;
    audioEl.style.display = 'none';
    document.body.appendChild(audioEl);

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        this.mpClient.sendVoiceSignal('mp:voiceIce', peerId, { candidate: ev.candidate });
      }
    };

    pc.ontrack = (ev) => {
      const stream = ev.streams && ev.streams[0] ? ev.streams[0] : new MediaStream([ev.track]);
      audioEl.srcObject = stream;
      audioEl.muted = false;
      audioEl.volume = 1.0;
      audioEl.play().catch(() => {});
    };

    const entry = { pc, audioEl, pendingIce: [], p2pConnected: false };

    const updateP2pState = () => {
      const iceOk = pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed';
      const connOk = pc.connectionState === 'connected';
      entry.p2pConnected = Boolean(iceOk || connOk);
      if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') {
        entry.p2pConnected = false;
        this.evaluateRelayNeed();
      } else if (entry.p2pConnected) {
        this.evaluateRelayNeed();
      }
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.closePeer(peerId);
        this.evaluateRelayNeed();
      }
    };

    pc.oniceconnectionstatechange = updateP2pState;
    pc.onconnectionstatechange = updateP2pState;

    this.peers.set(peerId, entry);
    return entry;
  }

  async flushPendingIce(entry) {
    if (!entry || !entry.pc.remoteDescription || !entry.pendingIce.length) return;
    const queue = entry.pendingIce.splice(0, entry.pendingIce.length);
    for (const cand of queue) {
      try {
        await entry.pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch {
        // Ignora candidato obsoleto
      }
    }
  }

  closePeer(peerId) {
    const entry = this.peers.get(peerId);
    if (!entry) return;
    this.peers.delete(peerId);
    try {
      entry.pc.close();
    } catch {
      // Ignora
    }
    try {
      entry.audioEl.srcObject = null;
      entry.audioEl.remove();
    } catch {
      // Ignora
    }
  }

  async handleVoicePeers(peers = []) {
    if (!this.active) return;
    for (const peerId of peers) {
      if (!peerId || peerId === this.mpClient.clientId) continue;
      try {
        this.closePeer(peerId);
        const { pc } = this.ensurePeerConnection(peerId);
        const offer = await pc.createOffer({ offerToReceiveAudio: true });
        await pc.setLocalDescription(offer);
        this.mpClient.sendVoiceSignal('mp:voiceOffer', peerId, { sdp: pc.localDescription });
      } catch {
        // Ignora erro de negociação individual
      }
    }
    this.scheduleRelayWatchdog();
  }

  clearRelayWatchdog() {
    if (this.relayWatchdogTimer) {
      window.clearTimeout(this.relayWatchdogTimer);
      this.relayWatchdogTimer = null;
    }
  }

  scheduleRelayWatchdog() {
    this.clearRelayWatchdog();
    if (!this.active || typeof window === 'undefined') return;
    this.relayWatchdogTimer = window.setTimeout(() => {
      this.relayWatchdogTimer = null;
      this.evaluateRelayNeed();
    }, 3500);
  }

  evaluateRelayNeed() {
    if (!this.active || !this.localStream) {
      this.stopRelaySender();
      return;
    }
    const members = this.mpClient?.room?.members || [];
    const otherIds = members
      .map((m) => m?.id)
      .filter((id) => id && id !== this.mpClient.clientId);
    if (otherIds.length === 0) {
      this.stopRelaySender();
      return;
    }
    const allConnectedP2P = otherIds.every((id) => {
      const entry = this.peers.get(id);
      return Boolean(entry && entry.p2pConnected);
    });
    if (allConnectedP2P) {
      this.stopRelaySender();
    } else {
      this.startRelaySender();
    }
  }

  startRelaySender() {
    if (this.relayActive || !this.active || !this.localStream || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      const ctx = this.audioCtx;
      const source = ctx.createMediaStreamSource(this.localStream);
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      const targetRate = 16000;
      const inRate = ctx.sampleRate || 48000;
      const ratio = inRate / targetRate;

      processor.onaudioprocess = (ev) => {
        if (!this.active || !this.relayActive || this.muted) return;
        const input = ev.inputBuffer.getChannelData(0);
        if (!input || !input.length) return;
        let sumSq = 0;
        for (let i = 0; i < input.length; i += 4) {
          const v = input[i];
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, input.length / 4));
        const nowMs = Date.now();
        if (rms > 0.012) {
          this.relayHangoverUntil = nowMs + 450;
        } else if (nowMs > this.relayHangoverUntil) {
          return;
        }

        const outLen = Math.max(1, Math.floor(input.length / ratio));
        const pcm16 = new Int16Array(outLen);
        for (let i = 0; i < outLen; i += 1) {
          const idx = Math.min(input.length - 1, Math.floor(i * ratio));
          const s = Math.max(-1, Math.min(1, input[idx]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        const bytes = new Uint8Array(pcm16.buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i += 1) {
          binary += String.fromCharCode(bytes[i]);
        }
        this.mpClient.sendVoiceAudio(window.btoa(binary), targetRate);
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);

      this.relaySource = source;
      this.relayProcessor = processor;
      this.relaySilentGain = silentGain;
      this.relayActive = true;
    } catch {
      this.stopRelaySender();
    }
  }

  stopRelaySender() {
    this.relayActive = false;
    try {
      if (this.relayProcessor) {
        this.relayProcessor.onaudioprocess = null;
        this.relayProcessor.disconnect();
      }
    } catch {
      // Ignora
    }
    try {
      if (this.relaySource) this.relaySource.disconnect();
    } catch {
      // Ignora
    }
    try {
      if (this.relaySilentGain) this.relaySilentGain.disconnect();
    } catch {
      // Ignora
    }
    this.relayProcessor = null;
    this.relaySource = null;
    this.relaySilentGain = null;
  }

  handleRelayAudio(msg) {
    if (!msg || !msg.fromClientId || !msg.pcm || typeof window === 'undefined') return;
    if (msg.fromClientId === this.mpClient?.clientId) return;
    const peerEntry = this.peers.get(msg.fromClientId);
    // Se o áudio P2P direto já estiver conectado com este colega, ignora o relay para evitar eco duplo!
    if (peerEntry && peerEntry.p2pConnected) return;

    this.bindAutoplayUnlock();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.playbackCtx) {
        this.playbackCtx = new AudioCtx();
      }
      if (this.playbackCtx.state === 'suspended') {
        this.playbackCtx.resume().catch(() => {});
      }
      const binary = window.atob(msg.pcm);
      const byteLen = binary.length;
      if (byteLen < 2) return;
      const bytes = new Uint8Array(byteLen);
      for (let i = 0; i < byteLen; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const pcm16 = new Int16Array(bytes.buffer, 0, Math.floor(byteLen / 2));
      const sampleRate = Math.max(8000, Math.min(24000, Number(msg.rate) || 16000));
      const buffer = this.playbackCtx.createBuffer(1, pcm16.length, sampleRate);
      const ch = buffer.getChannelData(0);
      for (let i = 0; i < pcm16.length; i += 1) {
        ch[i] = pcm16[i] / 32768;
      }

      const src = this.playbackCtx.createBufferSource();
      src.buffer = buffer;
      src.connect(this.playbackCtx.destination);

      const now = this.playbackCtx.currentTime;
      let startAt = this.relayPlayCursor.get(msg.fromClientId) || 0;
      if (startAt < now + 0.01 || startAt > now + 0.45) {
        startAt = now + 0.04;
      }
      src.start(startAt);
      this.relayPlayCursor.set(msg.fromClientId, startAt + buffer.duration);
    } catch {
      // Ignora pacote corrompido
    }
  }

  async handleOffer(fromClientId, sdp) {
    // Aceita oferta MESMO sem ter ligado o próprio microfone (modo ouvinte automático!)
    if (typeof RTCPeerConnection === 'undefined' || !fromClientId || !sdp) return;
    try {
      this.closePeer(fromClientId);
      const entry = this.ensurePeerConnection(fromClientId);
      await entry.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      await this.flushPendingIce(entry);
      const answer = await entry.pc.createAnswer();
      await entry.pc.setLocalDescription(answer);
      this.mpClient.sendVoiceSignal('mp:voiceAnswer', fromClientId, { sdp: entry.pc.localDescription });
    } catch {
      // Ignora
    }
  }

  async handleAnswer(fromClientId, sdp) {
    if (!fromClientId || !sdp) return;
    const entry = this.peers.get(fromClientId);
    if (!entry) return;
    try {
      await entry.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      await this.flushPendingIce(entry);
    } catch {
      // Ignora
    }
  }

  async handleIce(fromClientId, candidate) {
    if (!fromClientId || !candidate) return;
    const entry = this.peers.get(fromClientId);
    if (!entry) return;
    if (!entry.pc.remoteDescription) {
      entry.pendingIce.push(candidate);
      return;
    }
    try {
      await entry.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch {
      // Ignora
    }
  }

  handlePeerLeft(clientId) {
    this.closePeer(clientId);
  }
}
