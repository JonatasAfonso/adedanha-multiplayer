import { upgradeWebSocket } from "@netlify/server";
import { randomBytes, randomUUID } from "node:crypto";
import ptLexicon from "../../public/lexicon.json" with { type: "json" };
import enLexicon from "../../public/lexicon-en-US.json" with { type: "json" };

const rooms = new Map();
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CATEGORIES_BY_LANGUAGE = { "pt-BR": ["Nome", "Objeto", "Lugar", "Brinquedo", "Comida", "Animal", "Fruta"], "en-US": ["Name", "Object", "Place", "Toy", "Food", "Animal", "Fruit"] };
const lexiconFor = language => language === "en-US" ? enLexicon : ptLexicon;
const MAX_PLAYERS = 24;
const ROUND_SECONDS = 90;

async function verifySupabaseUser(accessToken) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!accessToken) return null;
  if (!supabaseUrl || !anonKey) throw new Error("Autenticação indisponível: configura SUPABASE_URL e SUPABASE_ANON_KEY.");
  const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` }
  });
  if (!response.ok) throw new Error("A sessão da conta expirou ou é inválida. Entra novamente.");
  return await response.json();
}


function supabaseReady() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
async function dbRequest(table, method, body, query = "", prefer = "return=representation") {
  if (!supabaseReady()) return null;
  const base = process.env.SUPABASE_URL.replace(/\/$/, "");
  const response = await fetch(`${base}/rest/v1/${table}${query}`, {
    method,
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: prefer
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const payload = await response.text();
  if (!response.ok) {
    console.error(`Supabase ${method} ${table} failed (${response.status}): ${payload}`);
    throw new Error(`Falha ao persistir dados (${table}).`);
  }
  return payload ? JSON.parse(payload) : [];
}
async function persistMatchCreate(room, accountId) {
  if (!supabaseReady()) return;
  const rows = await dbRequest("matches", "POST", {
    room_code: room.code,
    host_id: accountId || null,
    visibility: room.visibility || "private",
    language: room.language || "pt-BR",
    max_rounds: room.maxRounds || 10,
    status: "lobby"
  });
  room.dbMatchId = rows?.[0]?.id || null;
}
async function persistMatchPlayer(room, player) {
  if (!room.dbMatchId || !player.accountId) return;
  await dbRequest("match_players", "POST", {
    match_id: room.dbMatchId,
    player_id: player.accountId,
    final_points: 0
  });
}
async function persistRoundStart(room) {
  if (!room.dbMatchId) return;
  const rows = await dbRequest("match_rounds", "POST", {
    match_id: room.dbMatchId,
    round_number: room.round,
    letter: room.letter
  });
  room.dbRoundId = rows?.[0]?.id || null;
  await dbRequest("matches", "PATCH", {
    status: "in_progress",
    started_at: room.startedAt || new Date().toISOString(),
    rounds_played: room.round
  }, `?id=eq.${room.dbMatchId}`);
}
async function persistRoundResults(room) {
  if (!room.dbRoundId) return;
  const rows = [];
  const scoredByPlayer = new Map((room.results?.scores || []).map(score => [score.playerId, score]));
  for (const [playerId, answers] of room.validated || []) {
    const player = room.players.get(playerId);
    if (!player?.accountId) continue; // Guests never enter persistent/global ranking.
    const scored = scoredByPlayer.get(playerId);
    for (const [category, item] of Object.entries(answers)) {
      const scoredItem = scored?.breakdown?.[category];
      rows.push({
        round_id: room.dbRoundId,
        player_id: player.accountId,
        category_key: category,
        answer: item.answer || "",
        normalized_answer: item.canonical || normalizeWord(item.answer || "", room.language),
        validation_status: item.status,
        points: scoredItem?.points || 0
      });
    }
  }
  if (rows.length) {
    // Batch in modest chunks to avoid oversized REST payloads.
    for (let i = 0; i < rows.length; i += 100) {
      await dbRequest("round_answers", "POST", rows.slice(i, i + 100));
    }
  }
  await dbRequest("match_rounds", "PATCH", {
    completed_at: new Date().toISOString()
  }, `?id=eq.${room.dbRoundId}`);
}
async function persistMatchCompletion(room) {
  if (!room.dbMatchId) return;
  const completedAt = new Date().toISOString();
  for (const player of room.players.values()) {
    if (!player.accountId) continue;
    await dbRequest("match_players", "PATCH", {
      final_points: player.score,
      completed_at: completedAt
    }, `?match_id=eq.${room.dbMatchId}&player_id=eq.${player.accountId}`);
  }
  const status = room.round > 0 ? "completed" : "cancelled";
  await dbRequest("matches", "PATCH", {
    status,
    completed_at: status === "completed" ? completedAt : null,
    rounds_played: room.round
  }, `?id=eq.${room.dbMatchId}`);
  if (status === "completed") {
    try { await persistCommunityApprovals(room); } catch (error) { console.error("Community lexicon persistence failed:", error); }
  }
}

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
    maxRounds: room.maxRounds || 10,
    language: room.language || "pt-BR",
    roundSeconds: ROUND_SECONDS,
    deadline: room.deadline,
    categories: room.categories,
    players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, connected: p.connected,
      submitted: Boolean(p.submitted), score: p.score
    })),
    results: room.phase === "results" ? room.results : undefined,
    finalScores: room.phase === "finished" ? room.finalScores : undefined,
    voteItems: room.phase === "voting" ? room.voteItems.map(v => ({ id: v.id, category: v.category, answer: v.answer, votes: Object.keys(v.votes).length, totalVoters: room.players.size })) : undefined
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

function normalizeWord(value, language = "pt-BR") {
  return String(value || "").trim().toLocaleLowerCase(language === "en-US" ? "en-US" : "pt-BR").normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "").replace(/[’']/g, "'")
    .replace(/\\s+/g, " ");
}
function canonicalWord(value, language = "pt-BR") {
  const lexicon = lexiconFor(language);
  const normalized = normalizeWord(value, language);
  return lexicon.aliases[normalized] || normalized;
}
function validateAnswer(category, answer, letter, language = "pt-BR", communityLexicon = new Set()) {
  const value = String(answer || "").trim();
  if (!value) return { status: "empty", points: 0, reason: language === "en-US" ? "Blank answer." : "Resposta em branco." };
  const normalized = normalizeWord(value, language);
  const expected = normalizeWord(letter, language);
  if (!normalized.startsWith(expected)) {
    return { status: "invalid", points: 0, reason: language === "en-US" ? `The answer must start with ${letter}.` : `A resposta não começa com ${letter}.` };
  }
  const lexicon = lexiconFor(language);
  const known = (lexicon.categories[category] || []).some(word => normalizeWord(word, language) === normalized)
    || communityLexicon.has(`${category}:${normalized}`);
  if (!known) {
    return { status: "review", points: 0, reason: language === "en-US" ? "Not found in the starter lexicon; community review required." : "Palavra não encontrada no léxico inicial; necessita revisão.", canonical: canonicalWord(value, language) };
  }
  return { status: "valid", points: 0, reason: language === "en-US" ? "Recognized word." : "Palavra reconhecida.", canonical: canonicalWord(value, language) };
}
async function loadCommunityLexicon(language) {
  if (!supabaseReady()) return new Set();
  try {
    const rows = await dbRequest("lexicon_entries", "GET", undefined,
      `?language=eq.${encodeURIComponent(language)}&status=eq.community&select=category_key,normalized_word`);
    return new Set((rows || []).map(row => `${row.category_key}:${row.normalized_word}`));
  } catch (error) {
    console.error("Could not load community lexicon:", error);
    return new Set();
  }
}
async function persistCommunityApprovals(room) {
  if (!room.dbMatchId || !room.communityWords?.size || !supabaseReady()) return;
  for (const entry of room.communityWords.values()) {
    const normalized = normalizeWord(entry.word, room.language);
    const rows = await dbRequest("lexicon_entries", "POST", {
      language: room.language, category_key: entry.category, word: entry.word,
      normalized_word: normalized, status: "pending"
    }, "?on_conflict=language,category_key,normalized_word", "resolution=merge-duplicates,return=representation");
    const lexiconEntryId = rows?.[0]?.id;
    if (!lexiconEntryId) continue;
    await dbRequest("lexicon_game_approvals", "POST", {
      lexicon_entry_id: lexiconEntryId, match_id: room.dbMatchId, approved: true
    }, "?on_conflict=lexicon_entry_id,match_id", "resolution=ignore-duplicates,return=minimal");
  }
}

async function scoreRound(room, reason) {
  const validated = room.validated;
  const counts = new Map();
  for (const perCategory of validated.values()) for (const item of Object.values(perCategory)) {
    if (item.status === "valid") {
      const key = `${item.category}:${item.canonical}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }
  const firstSubmitter = [...room.players.values()].filter(p => p.submittedAt).sort((a,b) => a.submittedAt-b.submittedAt)[0];
  const longestByCategory = new Map();
  for (const [pid, perCategory] of validated) for (const [category, item] of Object.entries(perCategory)) {
    if (item.status !== "valid") continue;
    const length = [...item.answer.replace(/\s/g, "")].length;
    const current = longestByCategory.get(category);
    if (!current || length > current.length) longestByCategory.set(category, { length, ids: [pid] });
    else if (length === current.length) current.ids.push(pid);
  }
  const scores = [];
  for (const p of room.players.values()) {
    let roundPoints = 0;
    const breakdown = {};
    for (const category of room.categories) {
      const item = validated.get(p.id)[category];
      const key = `${category}:${item.canonical}`;
      let points = item.status === "valid" ? (counts.get(key) === 1 ? 10 : 5) : 0;
      const speedBonus = firstSubmitter?.id === p.id ? 5 : 0;
      const longest = longestByCategory.get(category);
      const wordBonus = item.status === "valid" && longest?.ids.includes(p.id) ? 5 : 0;
      points += wordBonus;
      breakdown[category] = { ...item, points, wordBonus };
      roundPoints += points;
    }
    const speedBonus = firstSubmitter?.id === p.id ? 5 : 0;
    roundPoints += speedBonus;
    p.score += roundPoints;
    scores.push({ playerId: p.id, name: p.name, roundPoints, total: p.score, speedBonus, breakdown });
  }
  scores.sort((a,b) => b.total-a.total);
  room.results = { reason, scores, validationVersion: lexiconFor(room.language).version, speedWinnerId: firstSubmitter?.id || null };
  room.phase = "results"; room.deadline = null; room.voteItems = [];
  try { await persistRoundResults(room); } catch (error) { console.error(error); }
  if (room.round >= (room.maxRounds || 10)) {
    room.phase = "finished";
    room.finalScores = [...room.players.values()]
      .map(p => ({ playerId: p.id, name: p.name, total: p.score }))
      .sort((a, b) => b.total - a.total);
    try { await persistMatchCompletion(room); } catch (error) { console.error(error); }
  }
  sync(room);
  broadcast(room, "notice", { message: room.phase === "finished" ? "Limite de rondas atingido. Partida concluída!" : "Ronda apurada! Pontuação atualizada." });
}
async function closeRound(room, reason) {
  if (room.phase !== "playing") return;
  if (room.roundTimer) clearTimeout(room.roundTimer);
  const validated = new Map();
  const reviewGroups = new Map();
  for (const p of room.players.values()) {
    const perCategory = {};
    for (const category of room.categories) {
      const answer = p.submitted ? String(p.answers?.[category] || "").trim() : "";
      const result = validateAnswer(category, answer, room.letter, room.language, room.communityLexicon);
      const item = { answer, category, ...result };
      perCategory[category] = item;
      if (result.status === "review") {
        const key = `${category}:${result.canonical}`;
        if (!reviewGroups.has(key)) reviewGroups.set(key, { id: randomUUID(), category, answer, canonical: result.canonical, authorIds: [], votes: {} });
        reviewGroups.get(key).authorIds.push(p.id);
      }
    }
    validated.set(p.id, perCategory);
  }
  room.communityWords ||= new Map();
  // An unknown answer submitted by multiple players is accepted automatically.
  for (const group of reviewGroups.values()) {
    if (group.authorIds.length > 1) {
      for (const pid of group.authorIds) {
        const item = validated.get(pid)[group.category];
        item.status = "valid"; item.reason = room.language === "en-US" ? "Automatically accepted: submitted by multiple players." : "Aceite automaticamente: repetida por mais de um jogador.";
      }
      room.communityWords.set(`${group.category}:${group.canonical}`, { category: group.category, word: group.answer });
    }
  }
  const pending = [...reviewGroups.values()].filter(g => g.authorIds.length === 1);
  room.validated = validated;
  if (pending.length) {
    room.voteItems = pending;
    room.phase = "voting";
    room.voteDeadline = Date.now() + 60000;
    room.voteTimer = setTimeout(() => { finalizeVotes(room).catch(console.error); }, 60000);
    sync(room);
    broadcast(room, "notice", { message: "Há palavras para votação. Decide se são válidas!" });
  } else await scoreRound(room, reason);
}
async function finalizeVotes(room) {
  if (room.phase !== "voting") return;
  if (room.voteTimer) clearTimeout(room.voteTimer);
  for (const item of room.voteItems) {
    const yes = Object.values(item.votes).filter(v => v === "yes").length;
    const no = Object.values(item.votes).filter(v => v === "no").length;
    let accepted = yes > no;
    if (yes === no) {
      const hostIsAuthor = item.authorIds.includes(room.hostId);
      accepted = !hostIsAuthor && item.votes[room.hostId] === "yes";
    }
    const target = room.validated.get(item.authorIds[0])?.[item.category];
    if (target) {
      target.status = accepted ? "valid" : "invalid";
      target.reason = accepted
        ? (room.language === "en-US" ? "Accepted by player vote." : "Aceite pela votação dos participantes.")
        : (room.language === "en-US" ? "Rejected by player vote." : "Rejeitada pela votação dos participantes.");
      if (accepted) {
        room.communityWords ||= new Map();
        room.communityWords.set(`${item.category}:${item.canonical}`, { category: item.category, word: item.answer });
      }
    }
  }
  await scoreRound(room, "voted");
}

async function handleMessage(socket, raw, session) {
  let msg;
  try { msg = JSON.parse(String(raw)); } catch { return fail(socket, "Mensagem inválida."); }
  const action = msg.action;

  if (action === "create") {
    let account = null;
    try { account = await verifySupabaseUser(msg.accessToken); }
    catch (error) { return fail(socket, error.message); }
    const name = normalizeName(account?.user_metadata?.display_name || account?.user_metadata?.username || msg.name);
    if (!name) return fail(socket, "Escreve o teu nome.");
    const code = makeCode();
    const id = randomUUID();
    const reconnectToken = token();
    const room = {
      code, hostId: id, phase: "lobby", letter: null, round: 0,
      deadline: null, roundTimer: null, cleanupTimer: null,
      usedLetters: [], players: new Map(), results: null, voteItems: [], validated: null, voteTimer: null,
      dbMatchId: null, dbRoundId: null,
      maxRounds: Math.min(26, Math.max(1, Number.parseInt(msg.maxRounds, 10) || 10)),
      visibility: msg.visibility === "public" ? "public" : "private",
      language: msg.language === "en-US" ? "en-US" : "pt-BR",
      categories: CATEGORIES_BY_LANGUAGE[msg.language === "en-US" ? "en-US" : "pt-BR"],
      communityWords: new Map(),
      communityLexicon: new Set(),
      startedAt: null
    };
    room.communityLexicon = await loadCommunityLexicon(room.language);
    room.players.set(id, { id, name, accountId: account?.id || null, reconnectToken, socket, connected: true, submitted: false, answers: {}, score: 0 });
    rooms.set(code, room);
    try { await persistMatchCreate(room, account?.id); }
    catch (error) { console.error(error); }
    const hostPlayer = room.players.get(id);
    try { await persistMatchPlayer(room, hostPlayer); }
    catch (error) { console.error(error); }
    session.playerId = id; session.roomCode = code;
    send(socket, "joined", { room: publicRoom(room), playerId: id, reconnectToken, isHost: true });
    sync(room);
    return;
  }

  if (action === "join") {
    let account = null;
    try { account = await verifySupabaseUser(msg.accessToken); }
    catch (error) { return fail(socket, error.message); }
    const code = String(msg.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const name = normalizeName(account?.user_metadata?.display_name || account?.user_metadata?.username || msg.name);
    const room = rooms.get(code);
    if (!room) return fail(socket, "Não encontrámos essa sala. Confirma o código.");
    if (!name) return fail(socket, "Escreve o teu nome.");
    if (room.phase !== "lobby") return fail(socket, "Esta partida já começou.");
    if (room.players.size >= MAX_PLAYERS) return fail(socket, "A sala está cheia.");
    const id = randomUUID();
    const reconnectToken = token();
    const joinedPlayer = { id, name, accountId: account?.id || null, reconnectToken, socket, connected: true, submitted: false, answers: {}, score: 0 };
    room.players.set(id, joinedPlayer);
    try { await persistMatchPlayer(room, joinedPlayer); }
    catch (error) { console.error(error); }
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
    room.dbRoundId = null;
    room.startedAt = new Date().toISOString();
    room.phase = "playing";
    room.results = null;
    room.deadline = Date.now() + ROUND_SECONDS * 1000;
    for (const p of room.players.values()) { p.submitted = false; p.answers = {}; }
    room.roundTimer = setTimeout(() => { closeRound(room, "timeout").catch(console.error); }, ROUND_SECONDS * 1000);
    try { await persistRoundStart(room); } catch (error) { console.error(error); }
    sync(room);
    broadcast(room, "notice", { message: `Ronda ${room.round}: letra ${letter}!` });
    return;
  }

  if (action === "submit" || action === "stop") {
    if (room.phase !== "playing") return fail(socket, "Não há nenhuma ronda ativa.");
    if (player.submitted) return fail(socket, "Já entregaste as tuas respostas.");
    const answers = {};
    for (const category of room.categories) {
      const value = String(msg.answers?.[category] || "").trim().slice(0, 40);
      answers[category] = value;
    }
    player.answers = answers;
    player.submitted = true;
    player.submittedAt = Date.now();
    if (action === "stop") await closeRound(room, "stop");
    else {
      sync(room);
      const activePlayers = [...room.players.values()].filter(p => p.connected);
      if (activePlayers.length && activePlayers.every(p => p.submitted)) await closeRound(room, "all_submitted");
    }
    return;
  }


  if (action === "vote") {
    if (room.phase !== "voting") return fail(socket, "Não há votação ativa.");
    const item = room.voteItems.find(v => v.id === String(msg.itemId || ""));
    if (!item) return fail(socket, "Esta palavra já não está em votação.");
    if (!["yes", "no"].includes(msg.choice)) return fail(socket, "Voto inválido.");
    if (item.votes[player.id]) return fail(socket, "Já votaste nesta palavra.");
    item.votes[player.id] = msg.choice;
    const allVoted = room.voteItems.every(v => Object.keys(v.votes).length >= room.players.size);
    sync(room);
    if (allVoted) await finalizeVotes(room);
    return;
  }

  if (action === "finish") {
    if (room.hostId !== player.id) return fail(socket, "Só o anfitrião pode finalizar a jogatina.");
    if (room.phase === "playing") await closeRound(room, "host_finish");
    if (room.phase === "voting") await finalizeVotes(room);
    if (room.roundTimer) clearTimeout(room.roundTimer);
    if (room.voteTimer) clearTimeout(room.voteTimer);
    room.phase = "finished";
    room.deadline = null;
    const finalScores = [...room.players.values()].map(p => ({ playerId: p.id, name: p.name, total: p.score })).sort((a,b) => b.total-a.total);
    room.finalScores = finalScores;
    try { await persistMatchCompletion(room); } catch (error) { console.error(error); }
    sync(room);
    broadcast(room, "notice", { message: "O anfitrião finalizou a jogatina." });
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
  if (url.pathname === "/config") {
    return Response.json({
      supabaseUrl: process.env.SUPABASE_URL || "",
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ""
    }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.pathname !== "/ws") return new Response("Adedanha multiplayer server is running.", { status: 200 });
  if (req.headers.get("upgrade") !== "websocket") {
    return new Response("WebSocket connection required.", { status: 426 });
  }

  const { socket, response } = upgradeWebSocket(req);
  const session = { playerId: null, roomCode: null };

  socket.addEventListener("message", event => {
    handleMessage(socket, event.data, session).catch(error => fail(socket, "Erro interno ao processar a ação."));
  });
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
