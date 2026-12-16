import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import {
  deleteMpChatMessagesBySender,
  insertMpMatchHistory,
  listMpChatMessages,
  pruneOfflineMpChatMessages,
  saveMpChatMessage
} from './db.js';
import {
  callTrucoBet,
  createTrucoMatch,
  fillTrucoSeatsWithBots,
  needsTrucoBotAction,
  playTrucoCard,
  replaceTrucoSeatWithBot,
  respondTrucoBet,
  runTrucoBotStep,
  serializeTrucoForClient
} from './truco.js';

const MAX_ROOM_PLAYERS = 4;
const SLOT_COLORS = ['#38bdf8', '#f59e0b', '#22c55e', '#ec4899'];
const ALLOWED_DIFFICULTIES = new Set(['story', 'easy', 'medium', 'hard', 'superMassa']);

function computeInitials(name) {
  const clean = String(name || 'JG').trim().replace(/\s+/g, ' ');
  if (!clean) return 'JG';
  const parts = clean.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function generateRoomCode(rooms) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 50; tries += 1) {
    let code = '';
    for (let i = 0; i < 4; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(2).toString('hex').toUpperCase();
}

function sendJson(ws, payload) {
  if (!ws || ws.readyState !== 1) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // Ignora socket fechado
  }
}

export function attachMultiplayerServer(serverOrServers) {
  const servers = Array.isArray(serverOrServers) ? serverOrServers.filter(Boolean) : [serverOrServers].filter(Boolean);
  const wss = new WebSocketServer({ noServer: true });
  for (const srv of servers) {
    srv.on('upgrade', (req, socket, head) => {
      const reqUrl = String(req.url || '');
      if (reqUrl === '/ws' || reqUrl.startsWith('/ws?')) {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      } else {
        socket.destroy();
      }
    });
  }
  const clients = new Map(); // clientId -> { id, ws, playerName, initials, status, stageNumber, roomCode, alive, score, lives }
  const rooms = new Map(); // roomCode -> { code, hostId, stageNumber, inGame, startedAt, stageClearSentFor, members: Map<clientId, { ready, color, alive, score, lives }> }

  function getOnlineListPayload() {
    return Array.from(clients.values()).map((c) => ({
      id: c.id,
      playerName: c.playerName,
      initials: c.initials,
      status: c.status,
      stageNumber: c.stageNumber,
      roomCode: c.roomCode
    }));
  }

  function broadcastAll(payload) {
    for (const c of clients.values()) {
      sendJson(c.ws, payload);
    }
  }

  function broadcastOnlineList() {
    broadcastAll({ type: 'mp:onlineList', players: getOnlineListPayload() });
  }

  function serializeRoom(room) {
    if (!room) return null;
    const members = [];
    let slotIndex = 0;
    for (const [cid, meta] of room.members.entries()) {
      const c = clients.get(cid);
      if (!c) continue;
      members.push({
        id: cid,
        slotIndex,
        playerName: c.playerName,
        initials: c.initials,
        color: meta.color,
        ready: meta.ready,
        isHost: room.hostId === cid,
        alive: meta.alive,
        lives: meta.lives,
        score: meta.score
      });
      slotIndex += 1;
    }
    const hostClient = clients.get(room.hostId);
    return {
      code: room.code,
      hostId: room.hostId,
      hostName: hostClient?.playerName || members[0]?.playerName || 'Jogador',
      stageNumber: room.stageNumber,
      difficulty: room.difficulty || 'medium',
      inGame: room.inGame,
      maxPlayers: MAX_ROOM_PLAYERS,
      trucoSeats: (room.trucoSeats || []).map((cid) => {
        const c = clients.get(cid);
        const m = room.members.get(cid);
        return {
          clientId: cid,
          playerName: c?.playerName || 'Jogador',
          initials: c?.initials || 'JG',
          color: m?.color || '#38bdf8'
        };
      }),
      trucoActive: Boolean(room.trucoMatch && room.trucoMatch.active),
      jukeboxTrack: room.jukeboxTrack || null,
      jukeboxStartedAt: room.jukeboxStartedAt || null,
      pendingInvites: Array.from((room.pendingInvites || new Map()).values()).filter((p) => clients.has(p.id)),
      members
    };
  }

  function scheduleTrucoBotTurn(room) {
    if (!room || !room.trucoMatch || !room.trucoMatch.active) return;
    if (room.trucoBotTimer) {
      clearTimeout(room.trucoBotTimer);
      room.trucoBotTimer = null;
    }
    if (!needsTrucoBotAction(room.trucoMatch)) return;
    room.trucoBotTimer = setTimeout(() => {
      room.trucoBotTimer = null;
      if (!rooms.has(room.code) || !room.trucoMatch || !room.trucoMatch.active) return;
      const acted = runTrucoBotStep(room.trucoMatch);
      if (acted) {
        broadcastTrucoState(room);
        scheduleTrucoBotTurn(room);
      }
    }, 800);
  }

  function destroyRoom(room) {
    if (!room) return;
    if (room.trucoBotTimer) {
      clearTimeout(room.trucoBotTimer);
      room.trucoBotTimer = null;
    }
    const memberIds = Array.from(room.members.keys());
    rooms.delete(room.code);
    for (const cid of memberIds) {
      const c = clients.get(cid);
      if (!c) continue;
      c.roomCode = null;
      c.status = 'menu';
      sendJson(c.ws, { type: 'mp:roomUpdate', room: null });
      sendJson(c.ws, { type: 'mp:trucoState', truco: null, seatsCount: 0, seats: [] });
    }
    broadcastOnlineList();
  }

  function broadcastTrucoState(room) {
    if (!room) return;
    const seatedSet = new Set(room.trucoSeats || []);
    const seatList = (room.trucoSeats || []).map((sid) => {
      const sc = clients.get(sid);
      const sm = room.members.get(sid);
      return {
        clientId: sid,
        playerName: sc?.playerName || 'Jogador',
        initials: sc?.initials || 'JG',
        color: sm?.color || '#38bdf8'
      };
    });
    for (const cid of room.members.keys()) {
      const c = clients.get(cid);
      if (!c) continue;
      const isSeated = seatedSet.has(cid);
      sendJson(c.ws, {
        type: 'mp:trucoState',
        truco: isSeated && room.trucoMatch ? serializeTrucoForClient(room.trucoMatch, cid) : null,
        seatsCount: seatList.length,
        seats: seatList
      });
    }
  }

  function broadcastRoom(room, payload, excludeClientId = null) {
    if (!room) return;
    for (const cid of room.members.keys()) {
      if (excludeClientId && cid === excludeClientId) continue;
      const c = clients.get(cid);
      if (c) sendJson(c.ws, payload);
    }
  }

  function broadcastRoomUpdate(room) {
    if (!room) return;
    broadcastRoom(room, { type: 'mp:roomUpdate', room: serializeRoom(room) });
  }

  function pickColorForRoom(room) {
    const used = new Set(Array.from(room.members.values()).map((m) => m.color));
    for (const col of SLOT_COLORS) {
      if (!used.has(col)) return col;
    }
    return SLOT_COLORS[room.members.size % SLOT_COLORS.length];
  }

  function leaveCurrentRoom(client) {
    if (!client.roomCode) return;
    const room = rooms.get(client.roomCode);
    client.roomCode = null;
    if (!room) return;
    const wasHost = room.hostId === client.id;
    room.members.delete(client.id);
    if (Array.isArray(room.trucoSeats) && room.trucoSeats.includes(client.id)) {
      room.trucoSeats = room.trucoSeats.filter((sid) => sid !== client.id);
      if (room.trucoMatch) {
        if (room.trucoSeats.length === 0) {
          if (room.trucoBotTimer) {
            clearTimeout(room.trucoBotTimer);
            room.trucoBotTimer = null;
          }
          room.trucoMatch = null;
        } else {
          replaceTrucoSeatWithBot(room.trucoMatch, client.id);
          scheduleTrucoBotTurn(room);
        }
      }
    }
    if (wasHost || room.members.size === 0) {
      // Quando o criador da sala sai, encerra a sala para todos — demais jogadores continuam jogando sozinhos!
      if (room.stageReadyTimer) {
        clearTimeout(room.stageReadyTimer);
        room.stageReadyTimer = null;
      }
      if (room.trucoBotTimer) {
        clearTimeout(room.trucoBotTimer);
        room.trucoBotTimer = null;
      }
      for (const otherId of Array.from(room.members.keys())) {
        const otherClient = clients.get(otherId);
        if (otherClient) {
          otherClient.roomCode = null;
          sendJson(otherClient.ws, { type: 'mp:voicePeerLeft', clientId: client.id });
          sendJson(otherClient.ws, { type: 'mp:roomUpdate', room: null });
          sendJson(otherClient.ws, { type: 'mp:trucoState', truco: null, seatsCount: 0, seats: [] });
          sendJson(otherClient.ws, {
            type: 'mp:error',
            message: `🏠 ${client.playerName} (criador da sala) saiu! Você continua jogando sozinho.`
          });
        }
      }
      rooms.delete(room.code);
    } else {
      if (room.portalEntered) room.portalEntered.delete(client.id);
      if (room.bossPortalEntered) room.bossPortalEntered.delete(client.id);
      if (room.stageReady) room.stageReady.delete(client.id);
      if (room.stageWaitingStart && room.members.size > 0) {
        const readyCount = Array.from(room.members.keys()).filter((cid) => room.stageReady?.has(cid)).length;
        if (readyCount >= room.members.size) {
          releaseStageStart(room);
        }
      }
      if (room.voicePeers && room.voicePeers.has(client.id)) {
        room.voicePeers.delete(client.id);
        broadcastRoom(room, { type: 'mp:voicePeerLeft', clientId: client.id });
      }
      broadcastRoom(room, { type: 'mp:partnerLeft', clientId: client.id, playerName: client.playerName });
      broadcastRoomUpdate(room);
      broadcastTrucoState(room);
      if (room.inGame && room.portalEntered && room.portalEntered.size > 0) {
        checkPortalReadyAndAdvance(room, room.stageNumber, client.playerName);
      }
      if (room.inGame && room.bossPortalEntered && room.bossPortalEntered.size > 0) {
        checkBossPortalReady(room, client.playerName);
      }
    }
    sendJson(client.ws, { type: 'mp:roomUpdate', room: null });
    sendJson(client.ws, { type: 'mp:trucoState', truco: null, seatsCount: 0, seats: [] });
    broadcastOnlineList();
  }

  function createRoomForClient(client, stageNumber = 1, difficulty = 'medium') {
    leaveCurrentRoom(client);
    const code = generateRoomCode(rooms);
    const safeDiff = ALLOWED_DIFFICULTIES.has(difficulty) ? difficulty : 'medium';
    const room = {
      code,
      hostId: client.id,
      stageNumber: Math.max(1, Math.min(13, Number(stageNumber) || 1)),
      difficulty: safeDiff,
      inGame: false,
      startedAt: null,
      stageClearSentFor: 0,
      collectedHouses: new Set(),
      claimedExtras: new Set(),
      portalEntered: new Set(),
      bossPortalEntered: new Set(),
      bossPortalMode: 'pedro',
      voicePeers: new Set(),
      trucoSeats: [],
      trucoMatch: null,
      jukeboxTrack: null,
      pendingInvites: new Map(),
      members: new Map()
    };
    room.members.set(client.id, {
      ready: true,
      color: SLOT_COLORS[0],
      alive: true,
      lives: 5,
      score: 0
    });
    rooms.set(code, room);
    client.roomCode = code;
    client.status = 'lobby';
    broadcastRoomUpdate(room);
    broadcastOnlineList();
    return room;
  }

  async function joinRoomForClient(client, rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      sendJson(client.ws, { type: 'mp:error', message: `Sala não encontrada ou já encerrada.` });
      return null;
    }
    if (room.members.has(client.id)) {
      broadcastRoomUpdate(room);
      return room;
    }
    if (client.roomCode && client.roomCode !== code && rooms.has(client.roomCode)) {
      const currentRoom = rooms.get(client.roomCode);
      const hostName = clients.get(currentRoom?.hostId)?.playerName || 'outro jogador';
      const msg =
        currentRoom?.hostId === client.id
          ? 'Você já possui uma sala criada. Saia da sua sala antes de entrar em outra.'
          : `Você já está na sala de ${hostName}. Saia da sala atual antes de entrar em outra.`;
      sendJson(client.ws, { type: 'mp:error', message: msg });
      return null;
    }
    if (room.members.size >= MAX_ROOM_PLAYERS) {
      sendJson(client.ws, { type: 'mp:error', message: `Sala já está cheia (máx. ${MAX_ROOM_PLAYERS} jogadores).` });
      return null;
    }
    room.members.set(client.id, {
      ready: true, // Ao aceitar o convite e entrar na sala, já entra como Pronto ✅ aguardando o Líder iniciar!
      color: pickColorForRoom(room),
      alive: true,
      lives: 5,
      score: 0
    });
    if (room.pendingInvites) room.pendingInvites.delete(client.id);
    client.roomCode = code;
    client.status = 'lobby';
    broadcastRoomUpdate(room);
    broadcastOnlineList();

    const roomHistory = await listMpChatMessages(code, 30).catch(() => []);
    sendJson(client.ws, { type: 'mp:chatHistory', scope: 'room', roomCode: code, messages: roomHistory });
    return room;
  }

  function releaseStageStart(room) {
    if (!room || !room.stageWaitingStart) return;
    room.stageWaitingStart = false;
    if (room.stageReadyTimer) {
      clearTimeout(room.stageReadyTimer);
      room.stageReadyTimer = null;
    }
    broadcastRoom(room, {
      type: 'mp:stageGo',
      stageNumber: room.stageNumber
    });
  }

  function startSynchronizedStage(room, stageNumber) {
    const safeStage = Math.max(1, Math.min(13, Number(stageNumber) || 1));
    room.stageNumber = safeStage;
    room.inGame = true;
    room.stageClearSentFor = 0;
    room.collectedHouses = new Set();
    room.claimedExtras = new Set();
    room.portalEntered = new Set();
    room.bossPortalEntered = new Set();
    room.bossPortalMode = 'pedro';
    room.jukeboxTrack = null;
    room.jukeboxStartedAt = null;
    if (room.stageReadyTimer) {
      clearTimeout(room.stageReadyTimer);
      room.stageReadyTimer = null;
    }
    room.stageReady = new Set();
    const waitForAllReady = room.members.size > 1;
    room.stageWaitingStart = waitForAllReady;
    if (!room.startedAt) room.startedAt = new Date().toISOString();

    for (const [cid, meta] of room.members.entries()) {
      meta.alive = true; // Revive todos os espectadores na nova fase!
      meta.lives = Math.max(3, meta.lives || 5);
      const c = clients.get(cid);
      if (c) {
        c.status = 'playing';
        c.stageNumber = safeStage;
      }
    }
    broadcastRoomUpdate(room);
    broadcastOnlineList();
    broadcastRoom(room, {
      type: 'mp:startStage',
      stageNumber: safeStage,
      difficulty: room.difficulty || 'medium',
      room: serializeRoom(room),
      collectedHouses: [],
      claimedExtras: Array.from(room.claimedExtras || []),
      waitForAllReady
    });
    if (waitForAllReady) {
      room.stageReadyTimer = setTimeout(() => {
        releaseStageStart(room);
      }, 6000);
    }
  }

  function checkBossPortalReady(room, byName = '') {
    if (!room || !room.inGame) return false;
    if (!room.bossPortalEntered) room.bossPortalEntered = new Set();
    const aliveIds = Array.from(room.members.entries())
      .filter(([, m]) => m.alive)
      .map(([cid]) => cid);
    for (const cid of Array.from(room.bossPortalEntered)) {
      if (!room.members.has(cid)) room.bossPortalEntered.delete(cid);
    }
    const enteredAlive = aliveIds.filter((cid) => room.bossPortalEntered.has(cid));
    if (aliveIds.length === 0 || enteredAlive.length === 0) return false;

    const enteredPlayers = enteredAlive.map((cid) => {
      const c = clients.get(cid);
      const m = room.members.get(cid);
      return {
        clientId: cid,
        initials: c?.initials || 'JG',
        color: m?.color || '#38bdf8',
        playerName: c?.playerName || 'Jogador'
      };
    });

    if (enteredAlive.length < aliveIds.length) {
      broadcastRoom(room, {
        type: 'mp:portalProgress',
        stageNumber: room.stageNumber,
        enteredIds: enteredAlive,
        enteredPlayers,
        enteredCount: enteredAlive.length,
        totalAlive: aliveIds.length,
        byName
      });
      return false;
    }

    const mode = room.bossPortalMode || 'pedro';
    room.bossPortalEntered.clear();
    broadcastRoom(room, {
      type: 'mp:startBossPortal',
      stageNumber: room.stageNumber,
      mode
    });
    return true;
  }

  function checkPortalReadyAndAdvance(room, clearedStage, byName = '') {
    if (!room || !room.inGame) return false;
    if (room.stageClearSentFor === clearedStage) return true;
    if (!room.portalEntered) room.portalEntered = new Set();

    const aliveIds = Array.from(room.members.entries())
      .filter(([, m]) => m.alive)
      .map(([cid]) => cid);
    for (const cid of Array.from(room.portalEntered)) {
      if (!room.members.has(cid)) room.portalEntered.delete(cid);
    }
    const enteredAlive = aliveIds.filter((cid) => room.portalEntered.has(cid));
    if (aliveIds.length === 0) return false;

    if (enteredAlive.length < aliveIds.length) {
      const enteredPlayers = enteredAlive.map((cid) => {
        const c = clients.get(cid);
        const m = room.members.get(cid);
        return {
          clientId: cid,
          initials: c?.initials || 'JG',
          color: m?.color || '#38bdf8',
          playerName: c?.playerName || 'Jogador'
        };
      });
      broadcastRoom(room, {
        type: 'mp:portalProgress',
        stageNumber: clearedStage,
        enteredIds: enteredAlive,
        enteredPlayers,
        enteredCount: enteredAlive.length,
        totalAlive: aliveIds.length,
        byName
      });
      return false;
    }

    room.stageClearSentFor = clearedStage;
    const nextStage = Math.min(13, clearedStage + 1);
    broadcastRoom(room, {
      type: 'mp:stageClear',
      clearedStage,
      nextStage,
      byName,
      players: serializeRoom(room).members
    });
    // Todos entraram no portal -> avançam sincronizados para a próxima fase após 3s (revivendo espectadores!)
    setTimeout(() => {
      if (!rooms.has(room.code)) return;
      const activeRoom = rooms.get(room.code);
      if (!activeRoom.inGame) return;
      if (clearedStage >= 13) {
        activeRoom.inGame = false;
        const playersSummary = serializeRoom(activeRoom).members;
        const totalScore = playersSummary.reduce((acc, p) => acc + (Number(p.score) || 0), 0);
        insertMpMatchHistory({
          roomCode: activeRoom.code,
          players: playersSummary,
          stageReached: 13,
          totalScore,
          startedAt: activeRoom.startedAt
        }).catch(() => {});
        broadcastRoom(activeRoom, { type: 'mp:campaignComplete', players: playersSummary, totalScore });
        destroyRoom(activeRoom);
      } else {
        startSynchronizedStage(activeRoom, nextStage);
      }
    }, 3000);
    return true;
  }

  wss.on('connection', (ws) => {
    const clientId = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(8).toString('hex');
    const client = {
      id: clientId,
      ws,
      playerName: 'Jogador',
      initials: 'JG',
      status: 'menu',
      stageNumber: 1,
      roomCode: null
    };
    clients.set(clientId, client);

    ws.on('message', async (rawData) => {
      let msg = null;
      try {
        msg = JSON.parse(String(rawData));
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      switch (msg.type) {
        case 'mp:hello': {
          const name = String(msg.playerName || '').trim().replace(/\s+/g, ' ').slice(0, 40) || 'Jogador';
          client.playerName = name;
          client.initials = computeInitials(name);
          client.status = typeof msg.status === 'string' ? msg.status.slice(0, 20) : 'menu';
          client.stageNumber = Math.max(1, Math.min(13, Number(msg.stageNumber) || 1));
          const onlineNames = Array.from(clients.values()).map((c) => c.playerName);
          await pruneOfflineMpChatMessages(onlineNames).catch(() => {});
          const globalHistory = await listMpChatMessages('GLOBAL', 40).catch(() => []);
          sendJson(ws, {
            type: 'mp:welcome',
            clientId: client.id,
            playerName: client.playerName,
            initials: client.initials,
            online: getOnlineListPayload(),
            globalChat: globalHistory
          });
          broadcastOnlineList();
          break;
        }

        case 'mp:presence': {
          if (typeof msg.playerName === 'string' && msg.playerName.trim()) {
            client.playerName = msg.playerName.trim().replace(/\s+/g, ' ').slice(0, 40);
            client.initials = computeInitials(client.playerName);
          }
          if (typeof msg.status === 'string') client.status = msg.status.slice(0, 20);
          if (msg.stageNumber) client.stageNumber = Math.max(1, Math.min(13, Number(msg.stageNumber) || 1));
          broadcastOnlineList();
          if (client.roomCode && rooms.has(client.roomCode)) {
            broadcastRoomUpdate(rooms.get(client.roomCode));
          }
          break;
        }

        case 'mp:chat': {
          const text = String(msg.message || '').trim().slice(0, 300);
          if (!text) return;
          const scope = msg.scope === 'room' && client.roomCode ? 'room' : 'global';
          const roomCode = scope === 'room' ? client.roomCode : 'GLOBAL';
          const saved = await saveMpChatMessage({
            roomCode,
            senderName: client.playerName,
            message: text
          }).catch(() => ({
            id: Date.now(),
            room_code: roomCode,
            sender_name: client.playerName,
            message: text,
            created_at: new Date().toISOString()
          }));
          const payload = { type: 'mp:chatMessage', scope, message: saved };
          if (scope === 'room' && rooms.has(roomCode)) {
            broadcastRoom(rooms.get(roomCode), payload);
          } else {
            broadcastAll(payload);
          }
          break;
        }

        case 'mp:createRoom': {
          if (client.roomCode && rooms.has(client.roomCode)) {
            const existing = rooms.get(client.roomCode);
            const hostName = clients.get(existing?.hostId)?.playerName || 'outro jogador';
            const errMsg =
              existing?.hostId === client.id
                ? 'Você já possui uma sala criada. Clique em "Sair" antes de criar outra.'
                : `Você já está na sala de ${hostName}. Clique em "Sair" antes de criar uma nova sala.`;
            sendJson(ws, { type: 'mp:error', message: errMsg });
            break;
          }
          createRoomForClient(client, msg.stageNumber || client.stageNumber || 1, msg.difficulty || 'medium');
          break;
        }

        case 'mp:setRoomSettings': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || room.hostId !== client.id) return;
          if (msg.stageNumber) room.stageNumber = Math.max(1, Math.min(13, Number(msg.stageNumber) || 1));
          if (ALLOWED_DIFFICULTIES.has(msg.difficulty)) room.difficulty = msg.difficulty;
          broadcastRoomUpdate(room);
          break;
        }

        case 'mp:joinRoom': {
          await joinRoomForClient(client, msg.roomCode);
          break;
        }

        case 'mp:leaveRoom': {
          leaveCurrentRoom(client);
          break;
        }

        case 'mp:invite': {
          const target = clients.get(msg.targetClientId);
          if (!target || target.id === client.id) return;
          let room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room) {
            room = createRoomForClient(client, msg.stageNumber || client.stageNumber || 1, msg.difficulty || 'medium');
          }
          if (room.members.size >= MAX_ROOM_PLAYERS) {
            sendJson(ws, { type: 'mp:error', message: `Sala cheia (máx. ${MAX_ROOM_PLAYERS} jogadores).` });
            return;
          }
          if (!room.pendingInvites) room.pendingInvites = new Map();
          room.pendingInvites.set(target.id, {
            id: target.id,
            playerName: target.playerName,
            initials: target.initials
          });
          broadcastRoomUpdate(room);
          sendJson(target.ws, {
            type: 'mp:inviteReceived',
            roomCode: room.code,
            fromClientId: client.id,
            fromName: client.playerName,
            stageNumber: room.stageNumber,
            difficulty: room.difficulty
          });
          sendJson(ws, {
            type: 'mp:inviteSent',
            toName: target.playerName,
            roomCode: room.code
          });
          break;
        }

        case 'mp:setReady': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room) return;
          const meta = room.members.get(client.id);
          if (!meta) return;
          meta.ready = Boolean(msg.ready);
          broadcastRoomUpdate(room);
          break;
        }

        case 'mp:startMatch': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room) return;
          if (room.hostId !== client.id) {
            sendJson(ws, { type: 'mp:error', message: 'Apenas o líder da sala pode iniciar a partida.' });
            return;
          }

          // Limpa convites pendentes de jogadores que eventualmente saíram/desconectaram
          if (room.pendingInvites) {
            for (const pid of Array.from(room.pendingInvites.keys())) {
              if (!clients.has(pid) || room.members.has(pid)) {
                room.pendingInvites.delete(pid);
              }
            }
          }

          // Regra estrita: só inicia depois que TODOS os convidados responderem (aceitando ou recusando)!
          if (room.pendingInvites && room.pendingInvites.size > 0) {
            const waitingNames = Array.from(room.pendingInvites.values())
              .map((p) => p.playerName)
              .join(', ');
            sendJson(ws, {
              type: 'mp:error',
              message: `⏳ Aguarde todos os convidados responderem (${waitingNames}) antes de iniciar!`
            });
            broadcastRoomUpdate(room);
            return;
          }

          const guests = Array.from(room.members.entries()).filter(([cid]) => cid !== room.hostId);
          const readyGuests = guests.filter(([, m]) => m.ready);
          const notReadyIds = guests.filter(([, m]) => !m.ready).map(([cid]) => cid);

          if (guests.length === 0) {
            sendJson(ws, {
              type: 'mp:error',
              message: '⏳ Nenhum convidado aceitou entrar na sala ainda! Convide um colega para jogar multiplayer.'
            });
            return;
          }

          // Se há colegas na sala mas NENHUM marcou Pronto ainda, não expulsa para iniciar solo!
          if (readyGuests.length === 0) {
            sendJson(ws, {
              type: 'mp:error',
              message: '⏳ Aguarde pelo menos 1 colega marcar "Pronto ✅" para iniciar em multiplayer!'
            });
            return;
          }

          // Só inicia para o Líder e os convidados que aceitaram e estão Prontos
          for (const cid of notReadyIds) {
            const notReadyClient = clients.get(cid);
            room.members.delete(cid);
            if (notReadyClient) {
              notReadyClient.roomCode = null;
              sendJson(notReadyClient.ws, { type: 'mp:roomUpdate', room: null });
              sendJson(notReadyClient.ws, {
                type: 'mp:error',
                message: 'A partida iniciou apenas com os jogadores que aceitaram e marcaram "Pronto ✅".'
              });
            }
          }
          if (ALLOWED_DIFFICULTIES.has(msg.difficulty)) {
            room.difficulty = msg.difficulty;
          }
          const stageNum = Math.max(1, Math.min(13, Number(msg.stageNumber) || room.stageNumber || 1));
          room.stageNumber = stageNum;
          startSynchronizedStage(room, stageNum);
          break;
        }

        case 'mp:state': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const meta = room.members.get(client.id);
          if (!meta) return;
          meta.lives = Number(msg.lives) || 0;
          meta.score = Number(msg.score) || 0;
          if (typeof msg.alive === 'boolean') meta.alive = msg.alive;
          broadcastRoom(
            room,
            {
              type: 'mp:partnerState',
              clientId: client.id,
              playerName: client.playerName,
              initials: client.initials,
              color: meta.color,
              x: Number(msg.x) || 0,
              y: Number(msg.y) || 0,
              vx: Number(msg.vx) || 0,
              vy: Number(msg.vy) || 0,
              facing: msg.facing === -1 ? -1 : 1,
              walkCycle: Number(msg.walkCycle) || 0,
              actionType: msg.actionType || null,
              actionTimer: Number(msg.actionTimer) || 0,
              onGround: Boolean(msg.onGround),
              outfit: msg.outfit || null,
              equippedSlots: Array.isArray(msg.equippedSlots) ? msg.equippedSlots.slice(0, 2) : [null, null],
              hasBackpackItems: Boolean(msg.hasBackpackItems),
              lives: meta.lives,
              alive: meta.alive,
              score: meta.score,
              insideBar: Boolean(msg.insideBar),
              inPortal: Boolean(
                (room.portalEntered && room.portalEntered.has(client.id)) ||
                (room.bossPortalEntered && room.bossPortalEntered.has(client.id))
              ),
              invulnTimer: Number(msg.invulnTimer) || 0,
              hitSeq: Number(msg.hitSeq) || 0,
              dogWalk: msg.dogWalk && Array.isArray(msg.dogWalk.dogs) ? msg.dogWalk : null,
              stageNumber: room.stageNumber
            },
            client.id
          );
          break;
        }

        case 'mp:inviteDeclined': {
          const fromClient = clients.get(msg.fromClientId);
          if (fromClient) {
            const fromRoom = fromClient.roomCode ? rooms.get(fromClient.roomCode) : null;
            if (fromRoom && fromRoom.pendingInvites && fromRoom.pendingInvites.has(client.id)) {
              fromRoom.pendingInvites.delete(client.id);
              broadcastRoomUpdate(fromRoom);
            }
            sendJson(fromClient.ws, {
              type: 'mp:inviteDeclined',
              byName: client.playerName
            });
          }
          break;
        }

        case 'mp:trucoSit': {
          let room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room) {
            // Permite jogar Truco no Bar do Mazola mesmo sozinho (cria mesa temporária para completar com Bots!)
            room = createRoomForClient(client, client.stageNumber || 2, 'medium');
          }
          if (!Array.isArray(room.trucoSeats)) room.trucoSeats = [];
          const wasEmpty = room.trucoSeats.length === 0 && !room.trucoMatch;
          if (!room.trucoSeats.includes(client.id)) {
            if (room.trucoSeats.length >= 4) {
              sendJson(ws, { type: 'mp:error', message: 'A Mesa de Truco já está cheia (4/4).' });
              return;
            }
            room.trucoSeats.push(client.id);
          }
          // Se foi o 1º jogador a sentar e há colegas na sala, convida os demais para entrar no Truco!
          if (wasEmpty && room.members.size > 1) {
            broadcastRoom(
              room,
              {
                type: 'mp:trucoInvite',
                fromClientId: client.id,
                fromName: client.playerName
              },
              client.id
            );
          }
          if (room.trucoSeats.length === 4 && (!room.trucoMatch || !room.trucoMatch.active)) {
            const seatList = room.trucoSeats.map((sid) => {
              const sc = clients.get(sid);
              const sm = room.members.get(sid);
              return {
                clientId: sid,
                playerName: sc?.playerName || 'Jogador',
                initials: sc?.initials || 'JG',
                color: sm?.color || '#38bdf8'
              };
            });
            room.trucoMatch = createTrucoMatch(seatList);
          }
          broadcastRoomUpdate(room);
          broadcastTrucoState(room);
          scheduleTrucoBotTurn(room);
          break;
        }

        case 'mp:trucoStartWithBots': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room) return;
          if (!Array.isArray(room.trucoSeats) || room.trucoSeats.length === 0) {
            room.trucoSeats = [client.id];
          }
          const humanSeats = room.trucoSeats.map((sid) => {
            const sc = clients.get(sid);
            const sm = room.members.get(sid);
            return {
              clientId: sid,
              playerName: sc?.playerName || 'Jogador',
              initials: sc?.initials || 'JG',
              color: sm?.color || '#38bdf8',
              isBot: false
            };
          });
          const fullSeats = fillTrucoSeatsWithBots(humanSeats);
          room.trucoMatch = createTrucoMatch(fullSeats);
          broadcastRoomUpdate(room);
          broadcastTrucoState(room);
          scheduleTrucoBotTurn(room);
          break;
        }

        case 'mp:trucoLeave': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room) return;
          room.trucoSeats = (room.trucoSeats || []).filter((sid) => sid !== client.id);
          if (room.trucoMatch) {
            if (room.trucoSeats.length === 0) {
              if (room.trucoBotTimer) {
                clearTimeout(room.trucoBotTimer);
                room.trucoBotTimer = null;
              }
              room.trucoMatch = null;
            } else {
              // Substitui o jogador que saiu por um Bot para quem quis ficar continuar jogando!
              replaceTrucoSeatWithBot(room.trucoMatch, client.id);
              scheduleTrucoBotTurn(room);
            }
          }
          broadcastRoomUpdate(room);
          broadcastTrucoState(room);
          break;
        }

        case 'mp:jukeboxTrack': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const trackId = typeof msg.trackId === 'string' && msg.trackId.trim() ? msg.trackId.trim().slice(0, 64) : null;
          room.jukeboxTrack = trackId;
          room.jukeboxStartedAt = trackId ? Date.now() : null;
          broadcastRoom(
            room,
            {
              type: 'mp:jukeboxTrack',
              trackId,
              startedAt: room.jukeboxStartedAt,
              byName: client.playerName
            },
            client.id
          );
          break;
        }

        case 'mp:npcExtraClaimed': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const secretKey = typeof msg.secretKey === 'string' ? msg.secretKey.trim().slice(0, 64) : '';
          if (!secretKey) return;
          if (!room.claimedExtras) room.claimedExtras = new Set();
          if (room.claimedExtras.has(secretKey)) return;
          room.claimedExtras.add(secretKey);
          const npcName = typeof msg.npcName === 'string' ? msg.npcName.trim().slice(0, 48) : '';
          broadcastRoom(
            room,
            {
              type: 'mp:npcExtraClaimed',
              secretKey,
              npcName,
              byName: client.playerName,
              clientId: client.id
            },
            client.id
          );
          break;
        }

        case 'mp:unlockShowcase': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const meta = room.members.get(client.id);
          const title = typeof msg.title === 'string' ? msg.title.trim().slice(0, 80) : '';
          if (!title) return;
          broadcastRoom(
            room,
            {
              type: 'mp:unlockShowcase',
              badge: typeof msg.badge === 'string' ? msg.badge.trim().slice(0, 80) : '',
              title,
              subtitle: typeof msg.subtitle === 'string' ? msg.subtitle.trim().slice(0, 140) : '',
              footer: typeof msg.footer === 'string' ? msg.footer.trim().slice(0, 100) : '',
              spriteKey: typeof msg.spriteKey === 'string' ? msg.spriteKey.trim().slice(0, 48) : null,
              icon: typeof msg.icon === 'string' ? msg.icon.trim().slice(0, 12) : null,
              byName: client.playerName,
              initials: client.initials,
              color: meta?.color || '#facc15',
              clientId: client.id
            },
            client.id
          );
          break;
        }

        case 'mp:worldSync': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame || room.hostId !== client.id) return;
          if (!msg.snapshot || typeof msg.snapshot !== 'object') return;
          broadcastRoom(
            room,
            {
              type: 'mp:worldSync',
              hostId: client.id,
              snapshot: msg.snapshot
            },
            client.id
          );
          break;
        }

        case 'mp:worldAction': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          if (!msg.action || typeof msg.action !== 'string') return;
          broadcastRoom(
            room,
            {
              type: 'mp:worldAction',
              clientId: client.id,
              byName: client.playerName,
              action: msg.action,
              enemyId: msg.enemyId ?? null,
              kind: msg.kind ?? null,
              index: msg.index ?? null,
              x: msg.x ?? null,
              y: msg.y ?? null
            },
            client.id
          );
          break;
        }

        case 'mp:npcEvent': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const npcName = typeof msg.npcName === 'string' ? msg.npcName.trim().slice(0, 48) : '';
          if (!npcName) return;
          broadcastRoom(
            room,
            {
              type: 'mp:npcEvent',
              clientId: client.id,
              byName: client.playerName,
              npcName,
              houseNumber: msg.houseNumber ?? null,
              speechText: typeof msg.speechText === 'string' ? msg.speechText.slice(0, 120) : '',
              speechTimer: Number(msg.speechTimer) || 0,
              drinkTimer: Number(msg.drinkTimer) || 0,
              laughTimer: Number(msg.laughTimer) || 0,
              disgustTimer: Number(msg.disgustTimer) || 0,
              birthdayGift: Boolean(msg.birthdayGift)
            },
            client.id
          );
          break;
        }

        case 'mp:playerProjectile': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          if (!msg.proj || typeof msg.proj !== 'object') return;
          broadcastRoom(
            room,
            {
              type: 'mp:playerProjectile',
              clientId: client.id,
              proj: {
                type: String(msg.proj.type || 'ak47Bullet').slice(0, 32),
                x: Number(msg.proj.x) || 0,
                y: Number(msg.proj.y) || 0,
                vx: Number(msg.proj.vx) || 0,
                vy: Number(msg.proj.vy) || 0,
                rotation: Number(msg.proj.rotation) || 0,
                life: Math.min(3, Math.max(0.2, Number(msg.proj.life) || 1.2)),
                sfx: typeof msg.proj.sfx === 'string' ? msg.proj.sfx.slice(0, 24) : ''
              }
            },
            client.id
          );
          break;
        }

        case 'mp:trucoPlayCard': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.trucoMatch) return;
          const res = playTrucoCard(room.trucoMatch, client.id, msg.cardId);
          if (!res.ok) {
            sendJson(ws, { type: 'mp:error', message: res.error });
            return;
          }
          broadcastTrucoState(room);
          scheduleTrucoBotTurn(room);
          break;
        }

        case 'mp:trucoCall': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.trucoMatch) return;
          const res = callTrucoBet(room.trucoMatch, client.id);
          if (!res.ok) {
            sendJson(ws, { type: 'mp:error', message: res.error });
            return;
          }
          broadcastTrucoState(room);
          scheduleTrucoBotTurn(room);
          break;
        }

        case 'mp:trucoRespond': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.trucoMatch) return;
          const res = respondTrucoBet(room.trucoMatch, client.id, msg.action);
          if (!res.ok) {
            sendJson(ws, { type: 'mp:error', message: res.error });
            return;
          }
          broadcastTrucoState(room);
          scheduleTrucoBotTurn(room);
          break;
        }

        case 'mp:trucoNewMatch': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.trucoSeats || room.trucoSeats.length === 0) return;
          const humanSeats = room.trucoSeats.map((sid) => {
            const sc = clients.get(sid);
            const sm = room.members.get(sid);
            return {
              clientId: sid,
              playerName: sc?.playerName || 'Jogador',
              initials: sc?.initials || 'JG',
              color: sm?.color || '#38bdf8',
              isBot: false
            };
          });
          const fullSeats = humanSeats.length < 4 ? fillTrucoSeatsWithBots(humanSeats) : humanSeats;
          room.trucoMatch = createTrucoMatch(fullSeats);
          broadcastRoomUpdate(room);
          broadcastTrucoState(room);
          scheduleTrucoBotTurn(room);
          break;
        }

        case 'mp:playerDied': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const meta = room.members.get(client.id);
          if (!meta || !meta.alive) return;
          meta.alive = false;
          meta.lives = 0;
          client.status = 'spectating';
          broadcastRoom(room, {
            type: 'mp:partnerDied',
            clientId: client.id,
            playerName: client.playerName,
            initials: client.initials,
            color: meta.color,
            x: Number(msg.x) || 200,
            y: Number(msg.y) || 400
          });
          broadcastRoomUpdate(room);

          const anyAlive = Array.from(room.members.values()).some((m) => m.alive);
          if (!anyAlive) {
            room.inGame = false;
            const playersSummary = serializeRoom(room).members;
            const totalScore = playersSummary.reduce((acc, p) => acc + (Number(p.score) || 0), 0);
            insertMpMatchHistory({
              roomCode: room.code,
              players: playersSummary,
              stageReached: room.stageNumber,
              totalScore,
              startedAt: room.startedAt
            }).catch(() => {});
            broadcastRoom(room, {
              type: 'mp:gameOver',
              stageNumber: room.stageNumber,
              players: playersSummary,
              totalScore
            });
            destroyRoom(room);
          } else if (room.portalEntered && room.portalEntered.size > 0) {
            checkPortalReadyAndAdvance(room, room.stageNumber, client.playerName);
          }
          break;
        }

        case 'mp:houseCollected': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const hNum = Number(msg.houseNumber);
          if (!Number.isInteger(hNum) || hNum <= 0) return;
          if (room.collectedHouses.has(hNum)) return;
          room.collectedHouses.add(hNum);
          broadcastRoom(
            room,
            {
              type: 'mp:houseCollected',
              houseNumber: hNum,
              byClientId: client.id,
              byName: client.playerName
            },
            client.id
          );
          break;
        }

        case 'mp:bossDamage': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          broadcastRoom(
            room,
            {
              type: 'mp:bossDamage',
              damage: Math.max(0, Number(msg.damage) || 0),
              bossHp: Number(msg.bossHp),
              byClientId: client.id,
              byName: client.playerName
            },
            client.id
          );
          break;
        }

        case 'mp:stageClear': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const clearedStage = Number(msg.stageNumber) || room.stageNumber;
          if (room.stageClearSentFor === clearedStage) return;
          if (!room.portalEntered) room.portalEntered = new Set();
          room.portalEntered.add(client.id);
          checkPortalReadyAndAdvance(room, clearedStage, client.playerName);
          break;
        }

        case 'mp:stageLoaded': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame || !room.stageWaitingStart) return;
          if (!room.stageReady) room.stageReady = new Set();
          room.stageReady.add(client.id);
          const totalCount = room.members.size;
          const readyCount = Array.from(room.members.keys()).filter((cid) => room.stageReady.has(cid)).length;
          broadcastRoom(room, {
            type: 'mp:stageReadyProgress',
            stageNumber: room.stageNumber,
            readyCount,
            totalCount
          });
          if (readyCount >= totalCount) {
            releaseStageStart(room);
          }
          break;
        }

        case 'mp:bossPortalEnter': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          if (!room.bossPortalEntered) room.bossPortalEntered = new Set();
          room.bossPortalEntered.add(client.id);
          if (msg.mode === 'direct' || msg.mode === 'pedro') {
            room.bossPortalMode = msg.mode;
          }
          checkBossPortalReady(room, client.playerName);
          break;
        }

        case 'mp:voiceJoin': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          if (!room.voicePeers) room.voicePeers = new Set();
          // Retorna TODOS os demais colegas da sala para que todos ouçam imediatamente (mesmo em modo ouvinte!)
          const allRoomPeers = Array.from(room.members.keys()).filter((cid) => cid !== client.id);
          room.voicePeers.add(client.id);
          sendJson(ws, { type: 'mp:voicePeers', peers: allRoomPeers });
          broadcastRoom(
            room,
            { type: 'mp:voicePeerJoined', clientId: client.id, playerName: client.playerName },
            client.id
          );
          break;
        }

        case 'mp:voiceLeave': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.voicePeers) return;
          if (room.voicePeers.delete(client.id)) {
            broadcastRoom(room, { type: 'mp:voicePeerLeft', clientId: client.id }, client.id);
          }
          break;
        }

        case 'mp:voiceOffer':
        case 'mp:voiceAnswer':
        case 'mp:voiceIce': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const targetId = String(msg.targetClientId || '');
          if (!targetId || targetId === client.id || !room.members.has(targetId)) return;
          const target = clients.get(targetId);
          if (!target) return;
          sendJson(target.ws, {
            type: msg.type,
            fromClientId: client.id,
            sdp: msg.sdp,
            candidate: msg.candidate
          });
          break;
        }

        case 'mp:voiceAudio': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          const pcm = typeof msg.pcm === 'string' ? msg.pcm : '';
          if (!pcm || pcm.length > 24000) return;
          const rate = Math.max(8000, Math.min(24000, Number(msg.rate) || 16000));
          broadcastRoom(
            room,
            {
              type: 'mp:voiceAudio',
              fromClientId: client.id,
              pcm,
              rate
            },
            client.id
          );
          break;
        }

        case 'mp:voiceSpeaking': {
          const room = client.roomCode ? rooms.get(client.roomCode) : null;
          if (!room || !room.inGame) return;
          broadcastRoom(
            room,
            { type: 'mp:voiceSpeaking', clientId: client.id, speaking: Boolean(msg.speaking) },
            client.id
          );
          break;
        }
      }
    });

    let disconnected = false;
    async function handleDisconnect() {
      if (disconnected) return;
      disconnected = true;
      const departedName = client.playerName;
      const prevRoomCode = client.roomCode;
      leaveCurrentRoom(client);
      for (const room of rooms.values()) {
        if (room.pendingInvites && room.pendingInvites.has(clientId)) {
          room.pendingInvites.delete(clientId);
          broadcastRoomUpdate(room);
        }
      }
      clients.delete(clientId);
      broadcastOnlineList();

      const stillOnline = Array.from(clients.values()).some(
        (c) => String(c.playerName || '').trim().toLowerCase() === String(departedName || '').trim().toLowerCase()
      );
      if (!stillOnline && departedName) {
        const deletedCount = await deleteMpChatMessagesBySender(departedName).catch(() => 0);
        if (deletedCount > 0) {
          const updatedGlobal = await listMpChatMessages('GLOBAL', 40).catch(() => []);
          broadcastAll({ type: 'mp:chatHistory', scope: 'global', messages: updatedGlobal });
          if (prevRoomCode && rooms.has(prevRoomCode)) {
            const room = rooms.get(prevRoomCode);
            const updatedRoomChat = await listMpChatMessages(prevRoomCode, 30).catch(() => []);
            broadcastRoom(room, { type: 'mp:chatHistory', scope: 'room', roomCode: prevRoomCode, messages: updatedRoomChat });
          }
        }
      }
    }

    ws.on('close', () => {
      handleDisconnect();
    });

    ws.on('error', () => {
      handleDisconnect();
    });
  });

  return wss;
}
