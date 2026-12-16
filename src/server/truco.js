// Motor oficial de Truco Paulista 2x2 (4 jogadores, baralho limpo de 40 cartas, até 12 tentos)

const RANKS = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'];
const SUITS = ['♦', '♠', '♥', '♣']; // ordem de força das manilhas: ♦ < ♠ < ♥ < ♣ (Zap)
const NEXT_BET = { 1: 3, 3: 6, 6: 9, 9: 12 };

function createDeck() {
  const deck = [];
  for (const rank of RANKS) {
    for (const suit of SUITS) {
      deck.push({ rank, suit, id: `${rank}${suit}` });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function getManilhaRank(vira) {
  const idx = RANKS.indexOf(vira.rank);
  return RANKS[(idx + 1) % RANKS.length];
}

function getCardStrength(card, manilhaRank) {
  if (card.rank === manilhaRank) {
    return 100 + SUITS.indexOf(card.suit);
  }
  return RANKS.indexOf(card.rank);
}

const BOT_PROFILES = [
  { clientId: 'bot:mazola', playerName: 'Bot Mazola', initials: 'MZ', color: '#f59e0b', isBot: true },
  { clientId: 'bot:dorivaa', playerName: 'Bot Dorivaa', initials: 'DO', color: '#22c55e', isBot: true },
  { clientId: 'bot:guina', playerName: 'Bot Guina', initials: 'GU', color: '#ec4899', isBot: true }
];

export function fillTrucoSeatsWithBots(humanSeats = []) {
  const list = humanSeats.slice(0, 4).map((s) => ({ ...s, isBot: Boolean(s.isBot) }));
  let bIdx = 0;
  while (list.length < 4 && bIdx < BOT_PROFILES.length) {
    list.push({ ...BOT_PROFILES[bIdx] });
    bIdx += 1;
  }
  return list;
}

export function createTrucoMatch(seats) {
  // seats: [{ clientId, playerName, initials, color, isBot? }] (exatamente 4)
  const match = {
    active: true,
    seats: seats.map((s, idx) => ({
      seatIndex: idx,
      team: idx % 2, // 0 = Dupla A (0 & 2), 1 = Dupla B (1 & 3)
      clientId: s.clientId,
      playerName: s.playerName,
      initials: s.initials,
      color: s.color,
      isBot: Boolean(s.isBot)
    })),
    scores: [0, 0], // [Dupla A, Dupla B]
    dealerIndex: 0,
    handNumber: 0,
    winnerTeam: null,
    statusText: 'Partida de Truco iniciada!',
    vira: null,
    manilhaRank: null,
    hands: [[], [], [], []],
    turnIndex: 0,
    roundIndex: 0, // 0, 1, 2 (3 vazas)
    roundWinners: [], // 0 | 1 | -1 (empate/cangada)
    tableCards: [], // [{ seatIndex, card }]
    betValue: 1,
    pendingTruco: null, // { byTeam, byName, proposedValue }
    lastTrucoTeam: null
  };
  dealNewHand(match);
  return match;
}

export function dealNewHand(match) {
  match.handNumber += 1;
  const deck = createDeck();
  match.vira = deck.pop();
  match.manilhaRank = getManilhaRank(match.vira);
  match.hands = [[], [], [], []];
  for (let s = 0; s < 4; s += 1) {
    match.hands[s] = [deck.pop(), deck.pop(), deck.pop()];
  }
  match.roundIndex = 0;
  match.roundWinners = [];
  match.tableCards = [];
  match.betValue = 1;
  match.pendingTruco = null;
  match.lastTrucoTeam = null;
  match.turnIndex = (match.dealerIndex + 1) % 4;
  const firstSeat = match.seats[match.turnIndex];
  match.statusText = `Mão #${match.handNumber} • Vira ${match.vira.id} (Manilha: ${match.manilhaRank}) • Vez de ${firstSeat.playerName}`;
}

function finishHand(match, winningTeam, reasonText) {
  match.scores[winningTeam] = Math.min(12, match.scores[winningTeam] + match.betValue);
  const teamLabel = winningTeam === 0 ? 'Dupla A' : 'Dupla B';
  if (match.scores[winningTeam] >= 12) {
    match.winnerTeam = winningTeam;
    match.active = false;
    match.pendingTruco = null;
    match.statusText = `🏆 ${teamLabel} VENCEU O TRUCO (${match.scores[0]} x ${match.scores[1]})! ${reasonText}`;
    return;
  }
  match.dealerIndex = (match.dealerIndex + 1) % 4;
  dealNewHand(match);
  match.statusText = `✅ ${teamLabel} ganhou +${reasonText} (${match.scores[0]} x ${match.scores[1]}) • Vez de ${match.seats[match.turnIndex].playerName}`;
}

function resolveTrickWinner(match) {
  let bestTeam = -1;
  let bestStrength = -1;
  let bestSeat = match.turnIndex;
  let tiedBetweenTeams = false;

  for (const play of match.tableCards) {
    const strength = getCardStrength(play.card, match.manilhaRank);
    const team = play.seatIndex % 2;
    if (strength > bestStrength) {
      bestStrength = strength;
      bestTeam = team;
      bestSeat = play.seatIndex;
      tiedBetweenTeams = false;
    } else if (strength === bestStrength && team !== bestTeam) {
      tiedBetweenTeams = true;
    }
  }
  return tiedBetweenTeams ? { winnerTeam: -1, winnerSeat: bestSeat } : { winnerTeam: bestTeam, winnerSeat: bestSeat };
}

function evaluateHandWinner(roundWinners) {
  const [r1, r2, r3] = roundWinners;
  if (roundWinners.length === 2) {
    if (r1 === 0 && r2 === 0) return 0;
    if (r1 === 1 && r2 === 1) return 1;
    if (r1 === -1 && (r2 === 0 || r2 === 1)) return r2;
    if ((r1 === 0 || r1 === 1) && r2 === -1) return r1;
    return null;
  }
  if (roundWinners.length >= 3) {
    if (r3 === 0 || r3 === 1) return r3;
    if (r1 === 0 || r1 === 1) return r1;
    if (r2 === 0 || r2 === 1) return r2;
    return 0; // 3 empates: mão da casa (Dupla A)
  }
  return null;
}

export function playTrucoCard(match, clientId, cardId) {
  if (!match || !match.active || match.pendingTruco) return { ok: false, error: 'Aguarde a resposta do Truco.' };
  const seatIdx = match.seats.findIndex((s) => s.clientId === clientId);
  if (seatIdx < 0 || seatIdx !== match.turnIndex) {
    return { ok: false, error: 'Não é a sua vez de jogar!' };
  }
  const hand = match.hands[seatIdx];
  const cardIdx = hand.findIndex((c) => c.id === cardId);
  if (cardIdx < 0) return { ok: false, error: 'Carta inválida.' };

  const [card] = hand.splice(cardIdx, 1);
  match.tableCards.push({ seatIndex: seatIdx, card });

  if (match.tableCards.length < 4) {
    match.turnIndex = (seatIdx + 1) % 4;
    match.statusText = `${match.seats[seatIdx].playerName} jogou ${card.id} • Vez de ${match.seats[match.turnIndex].playerName}`;
    return { ok: true };
  }

  // Fecha a vaza (4 cartas na mesa)
  const { winnerTeam, winnerSeat } = resolveTrickWinner(match);
  match.roundWinners.push(winnerTeam);
  const handWinner = evaluateHandWinner(match.roundWinners);
  if (handWinner === 0 || handWinner === 1) {
    finishHand(match, handWinner, `${match.betValue} tento(s)`);
    return { ok: true };
  }

  match.roundIndex += 1;
  match.tableCards = [];
  match.turnIndex = winnerSeat;
  const trickTxt = winnerTeam === -1 ? 'Vaza empatada (cangou)!' : `${winnerTeam === 0 ? 'Dupla A' : 'Dupla B'} levou a vaza!`;
  match.statusText = `${trickTxt} Vez de ${match.seats[match.turnIndex].playerName}`;
  return { ok: true };
}

export function callTrucoBet(match, clientId) {
  if (!match || !match.active) return { ok: false, error: 'Partida encerrada.' };
  if (match.pendingTruco) return { ok: false, error: 'Já existe um pedido de Truco pendente.' };
  const seatIdx = match.seats.findIndex((s) => s.clientId === clientId);
  if (seatIdx < 0) return { ok: false, error: 'Você não está na mesa.' };
  const team = seatIdx % 2;
  if (match.lastTrucoTeam === team) {
    return { ok: false, error: 'Sua dupla já pediu o último aumento!' };
  }
  const proposedValue = NEXT_BET[match.betValue];
  if (!proposedValue) return { ok: false, error: 'Aposta já está no máximo (12)!' };

  match.pendingTruco = {
    byTeam: team,
    byName: match.seats[seatIdx].playerName,
    proposedValue
  };
  const label = proposedValue === 3 ? 'TRUCO!' : proposedValue === 6 ? 'SEIS!' : proposedValue === 9 ? 'NOVE!' : 'DOZE!';
  match.statusText = `🔥 ${match.seats[seatIdx].playerName} pediu ${label} (valendo ${proposedValue} tentos)!`;
  return { ok: true };
}

export function respondTrucoBet(match, clientId, action) {
  if (!match || !match.active || !match.pendingTruco) return { ok: false, error: 'Nenhum Truco pendente.' };
  const seatIdx = match.seats.findIndex((s) => s.clientId === clientId);
  if (seatIdx < 0) return { ok: false, error: 'Você não está na mesa.' };
  const team = seatIdx % 2;
  if (team === match.pendingTruco.byTeam) {
    return { ok: false, error: 'Apenas a dupla adversária pode responder ao Truco!' };
  }

  const { byTeam, proposedValue } = match.pendingTruco;
  if (action === 'fold') {
    match.pendingTruco = null;
    finishHand(match, byTeam, `${match.betValue} tento(s) (adversário correu!)`);
    return { ok: true };
  }

  if (action === 'accept') {
    match.betValue = proposedValue;
    match.lastTrucoTeam = byTeam;
    match.pendingTruco = null;
    match.statusText = `✅ ${match.seats[seatIdx].playerName} ACEITOU! Mão valendo ${match.betValue} tentos • Vez de ${match.seats[match.turnIndex].playerName}`;
    return { ok: true };
  }

  if (action === 'raise') {
    const nextVal = NEXT_BET[proposedValue];
    if (!nextVal) return { ok: false, error: 'Não é possível aumentar mais que 12!' };
    match.betValue = proposedValue;
    match.lastTrucoTeam = byTeam;
    match.pendingTruco = {
      byTeam: team,
      byName: match.seats[seatIdx].playerName,
      proposedValue: nextVal
    };
    const label = nextVal === 6 ? 'SEIS!' : nextVal === 9 ? 'NOVE!' : 'DOZE!';
    match.statusText = `🔥 ${match.seats[seatIdx].playerName} pediu ${label} (valendo ${nextVal} tentos)!`;
    return { ok: true };
  }

  return { ok: false, error: 'Ação inválida.' };
}

export function needsTrucoBotAction(match) {
  if (!match || !match.active) return false;
  if (match.pendingTruco) {
    const oppTeam = match.pendingTruco.byTeam === 0 ? 1 : 0;
    const oppSeats = match.seats.filter((s) => s.team === oppTeam);
    // Se todos da dupla adversária são bots (ou há bot e nenhum humano respondeu), o bot responde!
    return oppSeats.every((s) => s.isBot);
  }
  const turnSeat = match.seats[match.turnIndex];
  return Boolean(turnSeat && turnSeat.isBot);
}

export function runTrucoBotStep(match) {
  if (!match || !match.active) return false;

  // 1. Responder a um pedido de Truco se a dupla adversária for de bots
  if (match.pendingTruco) {
    const oppTeam = match.pendingTruco.byTeam === 0 ? 1 : 0;
    const oppBot = match.seats.find((s) => s.team === oppTeam && s.isBot);
    if (!oppBot) return false;
    const hand = match.hands[oppBot.seatIndex] || [];
    const maxStr = hand.reduce((acc, c) => Math.max(acc, getCardStrength(c, match.manilhaRank)), 0);
    if (maxStr >= 100 && match.pendingTruco.proposedValue < 12 && Math.random() < 0.35) {
      respondTrucoBet(match, oppBot.clientId, 'raise');
    } else if (maxStr >= 7 || match.roundWinners.includes(oppTeam)) {
      respondTrucoBet(match, oppBot.clientId, 'accept');
    } else {
      respondTrucoBet(match, oppBot.clientId, 'fold');
    }
    return true;
  }

  // 2. Turno do bot jogar uma carta (ou pedir Truco se estiver com mão muito forte)
  const seat = match.seats[match.turnIndex];
  if (!seat || !seat.isBot) return false;
  const hand = match.hands[seat.seatIndex] || [];
  if (hand.length === 0) return false;

  const sorted = [...hand].sort((a, b) => getCardStrength(a, match.manilhaRank) - getCardStrength(b, match.manilhaRank));
  const strongest = sorted[sorted.length - 1];
  const strongestVal = getCardStrength(strongest, match.manilhaRank);

  // Chance moderada de pedir Truco se tiver Manilha ou 3 na mão
  if (
    strongestVal >= 9 &&
    match.betValue === 1 &&
    match.lastTrucoTeam !== seat.team &&
    Math.random() < 0.25
  ) {
    const callRes = callTrucoBet(match, seat.clientId);
    if (callRes.ok) return true;
  }

  // Tenta ganhar a vaza com a menor carta vencedora; senão descarta a menor carta
  let currentBest = -1;
  let currentBestTeam = -1;
  for (const play of match.tableCards) {
    const sVal = getCardStrength(play.card, match.manilhaRank);
    if (sVal > currentBest) {
      currentBest = sVal;
      currentBestTeam = play.seatIndex % 2;
    }
  }
  let chosen = sorted[0];
  if (currentBestTeam !== seat.team) {
    const winnerCard = sorted.find((c) => getCardStrength(c, match.manilhaRank) > currentBest);
    if (winnerCard) chosen = winnerCard;
  }
  playTrucoCard(match, seat.clientId, chosen.id);
  return true;
}

export function serializeTrucoForClient(match, clientId) {
  if (!match) return null;
  const mySeatIndex = match.seats.findIndex((s) => s.clientId === clientId);
  return {
    active: match.active,
    mySeatIndex,
    myTeam: mySeatIndex >= 0 ? mySeatIndex % 2 : -1,
    myHand: mySeatIndex >= 0 ? match.hands[mySeatIndex] : [],
    seats: match.seats.map((s, idx) => ({
      ...s,
      cardsLeft: match.hands[idx]?.length || 0
    })),
    scores: match.scores,
    handNumber: match.handNumber,
    winnerTeam: match.winnerTeam,
    statusText: match.statusText,
    vira: match.vira,
    manilhaRank: match.manilhaRank,
    turnIndex: match.turnIndex,
    roundIndex: match.roundIndex,
    roundWinners: match.roundWinners,
    tableCards: match.tableCards,
    betValue: match.betValue,
    nextBetValue: NEXT_BET[match.betValue] || null,
    lastTrucoTeam: match.lastTrucoTeam,
    pendingTruco: match.pendingTruco
  };
}

export function replaceTrucoSeatWithBot(match, leavingClientId) {
  if (!match || !Array.isArray(match.seats)) return false;
  const idx = match.seats.findIndex((s) => s.clientId === leavingClientId);
  if (idx < 0) return false;
  const oldName = match.seats[idx].playerName || 'Jogador';
  const usedNames = new Set(match.seats.map((s) => s.playerName));
  const prof = BOT_PROFILES.find((b) => !usedNames.has(b.playerName)) || {
    playerName: `Bot ${idx + 1}`,
    initials: `B${idx + 1}`,
    color: '#94a3b8'
  };
  match.seats[idx] = {
    ...match.seats[idx],
    clientId: `bot-sub-${idx}-${Date.now()}`,
    playerName: prof.playerName,
    initials: prof.initials,
    color: prof.color,
    isBot: true
  };
  const turnName = match.seats[match.turnIndex]?.playerName || '';
  match.statusText = `🤖 ${prof.playerName} assumiu o lugar de ${oldName}! ${match.active ? `Vez de ${turnName}` : ''}`.trim();
  return true;
}
