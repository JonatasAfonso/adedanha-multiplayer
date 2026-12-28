(() => {
  const $ = id => document.getElementById(id);
  const categories = ["Nome", "Objeto", "Lugar", "Brinquedo", "Comida", "Animal", "Fruta"];
  const views = ["homeView", "roomView", "gameView", "resultsView"];
  let ws, currentRoom = null, playerId = null, reconnectToken = null, isHost = false;
  let timerInterval = null, toastTimer = null, latestPhase = null;

  function showView(id) { views.forEach(v => $(v).classList.toggle("hidden", v !== id)); }
  function toast(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }
  function send(action, extra = {}) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return toast("A ligação ainda não está pronta. Tenta novamente.");
    ws.send(JSON.stringify({ action, ...extra }));
  }
  function connect(onReady) {
    if (ws && ws.readyState === WebSocket.OPEN) return onReady();
    const scheme = location.protocol === "https:" ? "wss:" : "ws:";
    ws = new WebSocket(`${scheme}//${location.host}/ws`);
    ws.addEventListener("open", () => {
      $("createBtn").disabled = false; $("joinBtn").disabled = false;
      if (playerId && reconnectToken && currentRoom?.code) {
        send("rejoin", { code: currentRoom.code, playerId, reconnectToken });
      } else onReady();
    });
    ws.addEventListener("message", event => {
      let msg; try { msg = JSON.parse(event.data); } catch { return; }
      handleMessage(msg);
    });
    ws.addEventListener("close", () => {
      toast("Ligação perdida. A tentar reconectar…");
      clearInterval(timerInterval);
      setTimeout(() => {
        if (playerId && reconnectToken && currentRoom?.code) connect(() => {});
      }, 1800);
    });
    ws.addEventListener("error", () => toast("Não foi possível ligar ao servidor."));
  }
  function handleMessage(msg) {
    if (msg.type === "error") return toast(msg.message);
    if (msg.type === "joined") {
      playerId = msg.playerId; reconnectToken = msg.reconnectToken; isHost = msg.isHost;
      currentRoom = msg.room;
      sessionStorage.setItem("adedanha-session", JSON.stringify({ playerId, reconnectToken, code: currentRoom.code }));
      renderRoom(currentRoom);
      return;
    }
    if (msg.type === "room_state") {
      currentRoom = msg.room;
      if (latestPhase !== currentRoom.phase) {
        latestPhase = currentRoom.phase;
        if (currentRoom.phase === "lobby") { renderedRoundKey = null; showView("roomView"); }
        if (currentRoom.phase === "playing") showView("gameView");
        if (currentRoom.phase === "results") showView("resultsView");
      }
      renderRoom(currentRoom);
      if (currentRoom.phase === "playing") renderGame(currentRoom);
      if (currentRoom.phase === "results") renderResults(currentRoom);
      return;
    }
    if (msg.type === "notice") toast(msg.message);
    if (msg.type === "left") {
      currentRoom = null; playerId = null; reconnectToken = null; isHost = false;
      sessionStorage.removeItem("adedanha-session"); latestPhase = null; showView("homeView");
    }
  }
  function renderRoom(room) {
    $("roomTitle").textContent = "Sala de Adedanha";
    $("roomSubtitle").textContent = room.phase === "lobby" ? "À espera dos jogadores. Partilha o código!" : `Ronda ${room.round}`;
    $("roomCodeDisplay").textContent = room.code;
    $("playerCount").textContent = `${room.players.length}/24`;
    $("playersList").replaceChildren();
    const avatars = ["🦊","🐼","🐸","🦄","🐯","🐨","🐙","🐻","🐰","🐵"];
    room.players.forEach((p, i) => {
      const card = document.createElement("div"); card.className = "player-card";
      const avatar = document.createElement("span"); avatar.className = "avatar"; avatar.textContent = avatars[i % avatars.length];
      const info = document.createElement("div");
      const name = document.createElement("strong"); name.textContent = p.name + (p.id === playerId ? " (tu)" : "");
      const status = document.createElement("small"); status.textContent = !p.connected ? "Desligado" : p.submitted ? "Resposta entregue ✓" : "Na sala";
      info.append(name, status);
      const marker = document.createElement("span"); marker.className = "crown"; marker.textContent = p.id === room.hostId ? "👑" : "";
      card.append(avatar, info, marker); $("playersList").append(card);
    });
    isHost = room.hostId === playerId;
    $("hostControls").classList.toggle("hidden", !isHost || room.phase !== "lobby");
    $("waitingHost").classList.toggle("hidden", isHost || room.phase !== "lobby");
    $("startBtn").disabled = !isHost || room.players.filter(p => p.connected).length < 1;
    if (room.phase === "lobby") showView("roomView");
  }
  let renderedRoundKey = null;
  function renderGame(room) {
    $("roundLabel").textContent = `RONDA ${room.round}`;
    $("gameLetter").textContent = room.letter || "?";
    const submitted = room.players.filter(p => p.submitted).length;
    $("submittedCount").textContent = `${submitted}/${room.players.length} entregues`;
    const me = room.players.find(p => p.id === playerId);
    const locked = Boolean(me?.submitted);
    const roundKey = `${room.code}:${room.round}:${room.letter}`;
    if (renderedRoundKey !== roundKey) {
      renderedRoundKey = roundKey;
      $("answersForm").replaceChildren();
      categories.forEach((category, i) => {
        const wrap = document.createElement("div"); wrap.className = "answer-field";
        const label = document.createElement("label"); label.htmlFor = `answer-${i}`; label.textContent = `${["👤","📦","📍","🧸","🍕","🐾","🍓"][i]} ${category}`;
        const input = document.createElement("input"); input.id = `answer-${i}`; input.name = category; input.maxLength = 40;
        input.placeholder = `${room.letter}…`; input.autocomplete = "off"; input.disabled = locked;
        wrap.append(label, input); $("answersForm").append(wrap);
      });
    }
    categories.forEach((category, i) => { const input = $(`answer-${i}`); if (input) input.disabled = locked; });
    $("submitBtn").disabled = locked; $("stopBtn").disabled = locked;
    $("spectatorNotice").classList.toggle("hidden", !locked);
    $("gameMessage").textContent = locked ? "Respostas entregues! Aguarda pela ronda terminar." : "Sê rápido, mas pensa bem! 🚀";
    updateTimer(room.deadline);
  }
  function updateTimer(deadline) {
    clearInterval(timerInterval);
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      $("timer").textContent = `${String(Math.floor(left/60)).padStart(2,"0")}:${String(left%60).padStart(2,"0")}`;
      if (left <= 10) $("timer").style.color = "#e34f75"; else $("timer").style.color = "";
      if (!left) clearInterval(timerInterval);
    };
    tick(); timerInterval = setInterval(tick, 250);
  }
  function collectAnswers() {
    const answers = {};
    categories.forEach((c, i) => answers[c] = $(`answer-${i}`)?.value || "");
    return answers;
  }
  function renderResults(room) {
    clearInterval(timerInterval);
    const results = room.results;
    if (!results) return;
    $("resultsReason").textContent = results.reason === "stop" ? "Um jogador carregou em STOP!" : results.reason === "timeout" ? "O tempo acabou!" : "Todos entregaram as respostas!";
    $("scoreList").replaceChildren();
    results.scores.forEach((s, i) => {
      const row = document.createElement("div"); row.className = "score-row";
      const rank = document.createElement("span"); rank.className = "rank"; rank.textContent = ["🥇","🥈","🥉"][i] || `${i+1}.`;
      const info = document.createElement("div"); const name = document.createElement("strong"); name.textContent = s.name;
      const detail = document.createElement("small"); detail.textContent = `+${s.roundPoints} nesta ronda`; info.append(name, detail);
      const points = document.createElement("span"); points.className = "points"; points.textContent = `${s.total} pts`;
      row.append(rank, info, points); $("scoreList").append(row);
    });
    $("answersReview").replaceChildren();
    const mine = results.scores.find(s => s.playerId === playerId);
    if (mine) categories.forEach(c => {
      const item = mine.breakdown[c]; const row = document.createElement("div"); row.className = "answer-review-row";
      const title = document.createElement("strong"); title.textContent = c;
      const answer = document.createElement("span"); answer.textContent = item.answer || "—";
      const pts = document.createElement("small"); pts.textContent = `+${item.points}`;
      const status = document.createElement("em");
      const labels = { valid: "Válida", invalid: "Letra incorreta", review: "Revisão", empty: "Em branco" };
      status.className = `answer-status status-${item.status || "empty"}`;
      status.textContent = labels[item.status] || "Sem validação";
      const reason = document.createElement("small"); reason.className = "answer-reason";
      reason.textContent = item.reason || "";
      row.append(title, answer, status, pts, reason); $("answersReview").append(row);
    });
    $("nextBtn").classList.toggle("hidden", !isHost);
    $("backLobbyBtn").classList.toggle("hidden", isHost);
    $("nextRoundHint").textContent = isHost ? "És o anfitrião. Quando estiverem prontos, avança!" : "O anfitrião vai iniciar a próxima ronda.";
  }

  $("createBtn").addEventListener("click", () => {
    const name = $("hostName").value.trim();
    if (!name) return toast("Escreve o teu nome primeiro.");
    $("createBtn").disabled = true;
    connect(() => send("create", { name }));
  });
  $("joinBtn").addEventListener("click", () => {
    const name = $("joinName").value.trim(), code = $("roomCode").value.trim().toUpperCase();
    if (!name || code.length !== 6) return toast("Indica o teu nome e o código de 6 caracteres.");
    $("joinBtn").disabled = true;
    connect(() => send("join", { name, code }));
  });
  $("roomCode").addEventListener("input", e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6));
  $("startBtn").addEventListener("click", () => send("start"));
  $("copyCodeBtn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(currentRoom.code); toast("Código copiado! Partilha com os teus amigos."); }
    catch { toast(`Código da sala: ${currentRoom.code}`); }
  });
  $("answersForm").addEventListener("submit", e => {
    e.preventDefault(); send("submit", { answers: collectAnswers() });
  });
  $("stopBtn").addEventListener("click", () => send("stop", { answers: collectAnswers() }));
  $("nextBtn").addEventListener("click", () => send("next"));
  $("backLobbyBtn").addEventListener("click", () => toast("Aguarda que o anfitrião inicie a próxima ronda."));

  // Resume a previous session after a page refresh.
  try {
    const saved = JSON.parse(sessionStorage.getItem("adedanha-session") || "null");
    if (saved?.playerId && saved?.reconnectToken && saved?.code) {
      playerId = saved.playerId; reconnectToken = saved.reconnectToken;
      currentRoom = { code: saved.code };
      connect(() => {});
    }
  } catch {}
})();
