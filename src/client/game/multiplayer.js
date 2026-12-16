export class MultiplayerClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.ws = null;
    this.connected = false;
    this.clientId = null;
    this.playerName = 'Jogador';
    this.initials = 'JG';
    this.status = 'menu';
    this.stageNumber = 1;
    this.room = null;
    this.onlinePlayers = [];
    this.reconnectTimer = null;
    this.manualClose = false;
  }

  getWsUrl() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  connect(playerName = 'Jogador', status = 'menu', stageNumber = 1) {
    this.playerName = String(playerName || 'Jogador').trim() || 'Jogador';
    this.status = status;
    this.stageNumber = stageNumber || 1;
    this.manualClose = false;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      this.sendPresence(this.playerName, this.status, this.stageNumber);
      return;
    }
    try {
      this.ws = new WebSocket(this.getWsUrl());
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws.addEventListener('open', () => {
      this.connected = true;
      this.send({
        type: 'mp:hello',
        playerName: this.playerName,
        status: this.status,
        stageNumber: this.stageNumber
      });
      this.handlers.onConnectionChange?.(true);
    });

    this.ws.addEventListener('message', (ev) => {
      let msg = null;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (!msg || !msg.type) return;
      this.handleMessage(msg);
    });

    this.ws.addEventListener('close', () => {
      this.connected = false;
      this.handlers.onConnectionChange?.(false);
      if (!this.manualClose) this.scheduleReconnect();
    });

    this.ws.addEventListener('error', () => {
      // Reconexão tratada no close
    });
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.manualClose) {
        this.connect(this.playerName, this.status, this.stageNumber);
      }
    }, 3000);
  }

  send(payload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  handleMessage(msg) {
    switch (msg.type) {
      case 'mp:welcome':
        this.clientId = msg.clientId;
        this.playerName = msg.playerName || this.playerName;
        this.initials = msg.initials || 'JG';
        this.onlinePlayers = msg.online || [];
        this.handlers.onWelcome?.(msg);
        break;
      case 'mp:onlineList':
        this.onlinePlayers = msg.players || [];
        this.handlers.onOnlineList?.(this.onlinePlayers);
        break;
      case 'mp:roomUpdate':
        this.room = msg.room || null;
        this.handlers.onRoomUpdate?.(this.room);
        break;
      case 'mp:chatHistory':
        this.handlers.onChatHistory?.(msg);
        break;
      case 'mp:chatMessage':
        this.handlers.onChatMessage?.(msg);
        break;
      case 'mp:inviteReceived':
        this.handlers.onInviteReceived?.(msg);
        break;
      case 'mp:inviteSent':
        this.handlers.onInviteSent?.(msg);
        break;
      case 'mp:inviteDeclined':
        this.handlers.onInviteDeclined?.(msg);
        break;
      case 'mp:countdown':
        this.handlers.onCountdown?.(msg);
        break;
      case 'mp:startStage':
        this.room = msg.room || this.room;
        this.handlers.onStartStage?.(msg);
        break;
      case 'mp:stageReadyProgress':
        this.handlers.onStageReadyProgress?.(msg);
        break;
      case 'mp:stageGo':
        this.handlers.onStageGo?.(msg);
        break;
      case 'mp:partnerState':
        this.handlers.onPartnerState?.(msg);
        break;
      case 'mp:partnerLeft':
        this.handlers.onPartnerLeft?.(msg);
        break;
      case 'mp:partnerDied':
        this.handlers.onPartnerDied?.(msg);
        break;
      case 'mp:houseCollected':
        this.handlers.onHouseCollected?.(msg);
        break;
      case 'mp:bossDamage':
        this.handlers.onBossDamage?.(msg);
        break;
      case 'mp:portalProgress':
        this.handlers.onPortalProgress?.(msg);
        break;
      case 'mp:startBossPortal':
        this.handlers.onStartBossPortal?.(msg);
        break;
      case 'mp:stageClear':
        this.handlers.onStageClear?.(msg);
        break;
      case 'mp:gameOver':
        this.handlers.onGameOver?.(msg);
        break;
      case 'mp:campaignComplete':
        this.handlers.onCampaignComplete?.(msg);
        break;
      case 'mp:trucoState':
        this.handlers.onTrucoState?.(msg);
        break;
      case 'mp:trucoInvite':
        this.handlers.onTrucoInvite?.(msg);
        break;
      case 'mp:jukeboxTrack':
        this.handlers.onJukeboxTrack?.(msg);
        break;
      case 'mp:npcExtraClaimed':
        this.handlers.onNpcExtraClaimed?.(msg);
        break;
      case 'mp:unlockShowcase':
        this.handlers.onUnlockShowcase?.(msg);
        break;
      case 'mp:worldSync':
        this.handlers.onWorldSync?.(msg.snapshot);
        break;
      case 'mp:worldAction':
        this.handlers.onWorldAction?.(msg);
        break;
      case 'mp:npcEvent':
        this.handlers.onNpcEvent?.(msg);
        break;
      case 'mp:playerProjectile':
        this.handlers.onPlayerProjectile?.(msg);
        break;
      case 'mp:voicePeers':
        this.handlers.onVoicePeers?.(msg.peers || []);
        break;
      case 'mp:voicePeerJoined':
        this.handlers.onVoicePeerJoined?.(msg);
        break;
      case 'mp:voicePeerLeft':
        this.handlers.onVoicePeerLeft?.(msg);
        break;
      case 'mp:voiceOffer':
        this.handlers.onVoiceOffer?.(msg);
        break;
      case 'mp:voiceAnswer':
        this.handlers.onVoiceAnswer?.(msg);
        break;
      case 'mp:voiceIce':
        this.handlers.onVoiceIce?.(msg);
        break;
      case 'mp:voiceSpeaking':
        this.handlers.onVoiceSpeaking?.(msg);
        break;
      case 'mp:voiceAudio':
        this.handlers.onVoiceAudio?.(msg);
        break;
      case 'mp:error':
        this.handlers.onError?.(msg.message || 'Erro multiplayer.');
        break;
    }
  }

  sendPresence(playerName, status, stageNumber) {
    if (playerName) this.playerName = playerName;
    if (status) this.status = status;
    if (stageNumber) this.stageNumber = stageNumber;
    this.send({ type: 'mp:presence', playerName: this.playerName, status: this.status, stageNumber: this.stageNumber });
  }

  sendChat(scope, message) {
    this.send({ type: 'mp:chat', scope, message });
  }

  createRoom(stageNumber = 1, difficulty = 'medium') {
    this.send({ type: 'mp:createRoom', stageNumber, difficulty });
  }

  setRoomSettings(stageNumber, difficulty) {
    this.send({ type: 'mp:setRoomSettings', stageNumber, difficulty });
  }

  joinRoom(roomCode) {
    this.send({ type: 'mp:joinRoom', roomCode });
  }

  leaveRoom() {
    this.send({ type: 'mp:leaveRoom' });
  }

  invitePlayer(targetClientId, stageNumber = 1, difficulty = 'medium') {
    this.send({ type: 'mp:invite', targetClientId, stageNumber, difficulty });
  }

  declineInvite(fromClientId) {
    this.send({ type: 'mp:inviteDeclined', fromClientId });
  }

  setReady(ready) {
    this.send({ type: 'mp:setReady', ready: Boolean(ready) });
  }

  startMatch(stageNumber = 1, difficulty = 'medium') {
    this.send({ type: 'mp:startMatch', stageNumber, difficulty });
  }

  trucoSit() {
    this.send({ type: 'mp:trucoSit' });
  }

  trucoStartWithBots() {
    this.send({ type: 'mp:trucoStartWithBots' });
  }

  trucoLeave() {
    this.send({ type: 'mp:trucoLeave' });
  }

  trucoPlayCard(cardId) {
    this.send({ type: 'mp:trucoPlayCard', cardId });
  }

  trucoCall() {
    this.send({ type: 'mp:trucoCall' });
  }

  trucoRespond(action) {
    this.send({ type: 'mp:trucoRespond', action });
  }

  trucoNewMatch() {
    this.send({ type: 'mp:trucoNewMatch' });
  }

  sendState(state) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:state', ...state });
  }

  sendPlayerDied(x, y) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:playerDied', x, y });
  }

  sendHouseCollected(houseNumber, stageNumber) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:houseCollected', houseNumber, stageNumber });
  }

  sendBossDamage(damage, bossHp, bossMaxHp) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:bossDamage', damage, bossHp, bossMaxHp });
  }

  sendStageClear(stageNumber) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:stageClear', stageNumber });
  }

  sendStageLoaded(stageNumber) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:stageLoaded', stageNumber });
  }

  sendBossPortalEnter(mode = 'pedro') {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:bossPortalEnter', mode });
  }

  sendJukeboxTrack(trackId) {
    if (!this.room || !this.room.inGame) return;
    this.send({ type: 'mp:jukeboxTrack', trackId: trackId || null });
  }

  sendNpcExtraClaimed(secretKey, npcName = '') {
    if (!this.room || !this.room.inGame || !secretKey) return;
    this.send({ type: 'mp:npcExtraClaimed', secretKey, npcName });
  }

  sendUnlockShowcase(payload = {}) {
    if (!this.room || !this.room.inGame || !payload?.title) return;
    this.send({
      type: 'mp:unlockShowcase',
      badge: payload.badge || '',
      title: payload.title || '',
      subtitle: payload.subtitle || '',
      footer: payload.footer || '',
      spriteKey: payload.spriteKey || null,
      icon: payload.icon || null
    });
  }

  sendWorldSync(snapshot) {
    if (!this.room || !this.room.inGame || !snapshot) return;
    this.send({ type: 'mp:worldSync', snapshot });
  }

  sendWorldAction(payload = {}) {
    if (!this.room || !this.room.inGame || !payload?.action) return;
    this.send({ type: 'mp:worldAction', ...payload });
  }

  sendNpcEvent(payload = {}) {
    if (!this.room || !this.room.inGame || !payload?.npcName) return;
    this.send({ type: 'mp:npcEvent', ...payload });
  }

  sendPlayerProjectile(proj) {
    if (!this.room || !this.room.inGame || !proj) return;
    this.send({ type: 'mp:playerProjectile', proj });
  }

  sendVoiceJoin() {
    this.send({ type: 'mp:voiceJoin' });
  }

  sendVoiceLeave() {
    this.send({ type: 'mp:voiceLeave' });
  }

  sendVoiceSignal(type, targetClientId, payload = {}) {
    this.send({ type, targetClientId, ...payload });
  }

  sendVoiceSpeaking(speaking) {
    this.send({ type: 'mp:voiceSpeaking', speaking: Boolean(speaking) });
  }

  sendVoiceAudio(pcm, rate = 16000) {
    if (!this.room || !this.room.inGame || !pcm) return;
    this.send({ type: 'mp:voiceAudio', pcm, rate });
  }
}
