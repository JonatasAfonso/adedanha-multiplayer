import { upgradeWebSocket } from "@netlify/server";
import { randomBytes, randomUUID } from "node:crypto";
import lexiconData from "../../public/lexicon.json" with { type: "json" };

const rooms = new Map();
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CATEGORIES = ["Nome", "Objeto", "Lugar", "Brinquedo", "Comida", "Animal", "Fruta"];
const MAX_PLAYERS = 24;
const ROUND_SECONDS = 90;

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = Array.from(randomBytes(6), b => chars[b % chars.length]).join("");
  } while (rooms.has(code));
  return code;
}
function token() { return randomBytes(24).toString("hex"); }
function send(socket, type, payload = {}) {
  if (socket && socket.readyState === 1) socket.send(JSON.stringify({ type, ...payload }));
}
function broadcast(room, type, payload = {}) {
  for (const player of room.players.values()) send(player.socket, type, payload);
}
function publicRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    phase: room.phase,
    letter: room.letter,
    round: room.round,
    roundSeconds: ROUND_SECONDS,
    deadline: room.deadline,
    categories: CATEGORIES,
    players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, connected: p.connected,
      submitted: Boolean(p.submitted), score: p.score
    })),
    results: room.phase === "results" ? room.results : undefined
  };
}
function sync(room) { broadcast(room, "room_state", { room: publicRoom(room) }); }
function fail(socket, message) { send(socket, "error", { message }); }
function normalizeName(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, 18);
}
function findPlayer(room, playerId, reconnectToken) {
  const p = room?.players.get(playerId);
  return p && p.reconnectToken === reconnectToken ? p : null;
}
function cleanRoom(room) {
  if (room.cleanupTimer) clearTimeout(room.cleanupTimer);
  room.cleanupTimer = setTimeout(() => {
    if (![...room.players.values()].some(p => p.connected)) rooms.delete(room.code);
  }, 30 * 60 * 1000);
}

function normalizeWord(value) {
  return String(value || "").trim().toLocaleLowerCase("pt").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'")
    .replace(/\s+/g, " ");
}
function canonicalWord(value) {
  const normalized = normalizeWord(value);
  return lexiconData.aliases[normalized] || normalized;
}
function validateAnswer(category, answer, letter) {
  const value = String(answer || "").trim();
  if (!value) return { status: "empty", points: 0, reason: "Resposta em branco." };
  const normalized = normalizeWord(value);
  const expected = normalizeWord(letter);
  if (!normalized.startsWith(expected)) {
    return { status: "invalid", points: 0, reason: `A resposta não começa com ${letter}.` };
  }
  const known = (lexiconData.categories[category] || []).some(word => normalizeWord(word) === normalized);
  if (!known) {
    return { status: "review", points: 0, reason: "Palavra não encontrada no léxico inicial; necessita revisão." , canonical: canonicalWord(value) };
  }
  return { status: "valid", points: 0, reason: "Palavra reconhecida.", canonical: canonicalWord(value) };
}

function closeRound(room, reason) {
  if (room.phase !== "playing") return;
  if (room.roundTimer) clearTimeout(room.roundTimer);

  const validated = new Map();
  const answerCounts = new Map();
  for (const p of room.players.values()) {
    const perCategory = {};
    for (const category of CATEGORIES) {
      const answer = p.submitted ? String(p.answers?.[category] || "").trim() : "";
      const result = validateAnswer(category, answer, room.letter);
      perCategory[category] = { answer, ...result };
      if (result.status === "valid") {
        const key = `${category}:${result.canonical}`;
        answerCounts.set(key, (answerCounts.get(key) || 0) + 1);
      }
    }
    validated.set(p.id, perCategory);
  }

  const scores = [];
  for (const p of room.players.values()) {
    let roundPoints = 0;
    const breakdown = {};
    for (const category of CATEGORIES) {
      const item = validated.get(p.id)[category];
      let points = 0;
      if (item.status === "valid") {
        const key = `${category}:${item.canonical}`;
        points = answerCounts.get(key) === 1 ? 10 : 5;
      }
      breakdown[category] = { ...item, points };
      roundPoints += points;
    }
    p.score += roundPoints;
    scores.push({ playerId: p.id, name: p.name, roundPoints, total: p.score, breakdown });
  }
  scores.sort((a, b) => b.total - a.total);
  room.results = { reason, scores, validationVersion: lexiconData.version };
  room.phase = "results";
  room.deadline = null;
  sync(room);
  broadcast(room, "notice", { message: reason === "stop" ? "Alguém carregou em STOP!" : "O tempo terminou!" });
}

function handleMessage(socket, raw, session) {
  let msg;
  try { msg = JSON.parse(String(raw)); } catch { return fail(socket, "Mensagem inválida."); }
  const action = msg.action;

  if (action === "create") {
    const name = normalizeName(msg.name);
    if (!name) return fail(socket, "Escreve o teu nome.");
    const code = makeCode();
    const id = randomUUID();
    const reconnectToken = token();
    const room = {
      code, hostId: id, phase: "lobby", letter: null, round: 0,
      deadline: null, roundTimer: null, cleanupTimer: null,
      usedLetters: [], players: new Map(), results: null
    };
    room.players.set(id, { id, name, reconnectToken, socket, connected: true, submitted: false, answers: {}, score: 0 });
    rooms.set(code, room);
    session.playerId = id; session.roomCode = code;
    send(socket, "joined", { room: publicRoom(room), playerId: id, reconnectToken, isHost: true });
    sync(room);
    return;
  }

  if (action === "join") {
    const code = String(msg.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const name = normalizeName(msg.name);
    const room = rooms.get(code);
    if (!room) return fail(socket, "Não encontrámos essa sala. Confirma o código.");
    if (!name) return fail(socket, "Escreve o teu nome.");
    if (room.phase !== "lobby") return fail(socket, "Esta partida já começou.");
    if (room.players.size >= MAX_PLAYERS) return fail(socket, "A sala está cheia.");
    const id = randomUUID();
    const reconnectToken = token();
    room.players.set(id, { id, name, reconnectToken, socket, connected: true, submitted: false, answers: {}, score: 0 });
    session.playerId = id; session.roomCode = code;
    send(socket, "joined", { room: publicRoom(room), playerId: id, reconnectToken, isHost: false });
    broadcast(room, "player_joined", { name });
    sync(room);
    return;
  }

  if (action === "rejoin") {
    const code = String(msg.code || "").toUpperCase();
    const room = rooms.get(code);
    const p = findPlayer(room, String(msg.playerId || ""), String(msg.reconnectToken || ""));
    if (!p) return fail(socket, "Não foi possível recuperar a tua sessão. Entra novamente na sala.");
    if (p.socket && p.socket !== socket) {
      try { p.socket.close(4001, "Sessão retomada noutro dispositivo"); } catch {}
    }
    p.socket = socket; p.connected = true;
    session.playerId = p.id; session.roomCode = code;
    send(socket, "joined", { room: publicRoom(room), playerId: p.id, reconnectToken: p.reconnectToken, isHost: room.hostId === p.id });
    sync(room);
    return;
  }

  const room = rooms.get(session.roomCode);
  const player = room?.players.get(session.playerId);
  if (!room || !player || player.socket !== socket) return fail(socket, "Entra numa sala primeiro.");

  if (action === "start") {
    if (room.hostId !== player.id) return fail(socket, "Só o anfitrião pode iniciar.");
    if (room.phase !== "lobby" && room.phase !== "results") return fail(socket, "A ronda já está em andamento.");
    if (room.players.size < 1) return fail(socket, "É necessário pelo menos um jogador.");
    if (room.usedLetters.length === LETTERS.length) room.usedLetters = [];
    const available = LETTERS.filter(l => !room.usedLetters.includes(l));
    const letter = available[Math.floor(Math.random() * available.length)];
    room.usedLetters.push(letter);
    room.letter = letter;
    room.round += 1;
    room.phase = "playing";
    room.results = null;
    room.deadline = Date.now() + ROUND_SECONDS * 1000;
    for (const p of room.players.values()) { p.submitted = false; p.answers = {}; }
    room.roundTimer = setTimeout(() => closeRound(room, "timeout"), ROUND_SECONDS * 1000);
    sync(room);
    broadcast(room, "notice", { message: `Ronda ${room.round}: letra ${letter}!` });
    return;
  }

  if (action === "submit" || action === "stop") {
    if (room.phase !== "playing") return fail(socket, "Não há nenhuma ronda ativa.");
    if (player.submitted) return fail(socket, "Já entregaste as tuas respostas.");
    const answers = {};
    for (const category of CATEGORIES) {
      const value = String(msg.answers?.[category] || "").trim().slice(0, 40);
      answers[category] = value;
    }
    player.answers = answers;
    player.submitted = true;
    if (action === "stop") closeRound(room, "stop");
    else {
      sync(room);
      const activePlayers = [...room.players.values()].filter(p => p.connected);
      if (activePlayers.length && activePlayers.every(p => p.submitted)) closeRound(room, "all_submitted");
    }
    return;
  }

  if (action === "next") {
    if (room.hostId !== player.id) return fail(socket, "Só o anfitrião pode avançar.");
    if (room.phase !== "results") return fail(socket, "A ronda ainda não terminou.");
    room.phase = "lobby";
    room.letter = null;
    room.results = null;
    sync(room);
    return;
  }

  if (action === "leave") {
    room.players.delete(player.id);
    if (room.hostId === player.id) {
      const next = room.players.values().next().value;
      room.hostId = next?.id || null;
    }
    send(socket, "left");
    sync(room);
    if (!room.players.size) cleanRoom(room);
    return;
  }

  return fail(socket, "Ação desconhecida.");
}

export default async function handler(req) {
  const url = new URL(req.url);
  if (url.pathname !== "/ws") return new Response("Adedanha multiplayer server is running.", { status: 200 });
  if (req.headers.get("upgrade") !== "websocket") {
    return new Response("WebSocket connection required.", { status: 426 });
  }

  const { socket, response } = upgradeWebSocket(req);
  const session = { playerId: null, roomCode: null };

  socket.addEventListener("message", event => handleMessage(socket, event.data, session));
  socket.addEventListener("close", () => {
    const room = rooms.get(session.roomCode);
    const player = room?.players.get(session.playerId);
    if (player && player.socket === socket) {
      player.connected = false;
      player.socket = null;
      sync(room);
      if (![...room.players.values()].some(p => p.connected)) cleanRoom(room);
    }
  });
  return response;
}
