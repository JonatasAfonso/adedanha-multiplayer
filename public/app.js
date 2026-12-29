(() => {
  const $ = id => document.getElementById(id);
  const categories = ["Nome", "Objeto", "Lugar", "Brinquedo", "Comida", "Animal", "Fruta"];
  const categoryIcons = ["👤","📦","📍","🧸","🍕","🐾","🍓"];
  const categoryLabels = {
    "pt-BR": ["Nome", "Objeto", "Lugar", "Brinquedo", "Comida", "Animal", "Fruta"],
    "en-US": ["Name", "Object", "Place", "Toy", "Food", "Animal", "Fruit"]
  };
  const uiText = {
    "pt-BR": { round:"RONDA", delivered:"entregues", submitted:"Respostas entregues! Aguarda pela ronda terminar.", prompt:"Sê rápido, mas pensa bem! 🚀", valid:"Válida", invalid:"Letra incorreta", review:"Revisão", empty:"Em branco", next:"Próxima ronda →", finish:"Finalizar partida 🏆", waiting:"O anfitrião vai iniciar a próxima ronda.", hostReady:"És o anfitrião. Quando estiverem prontos, avança!" },
    "en-US": { round:"ROUND", delivered:"submitted", submitted:"Answers submitted! Wait for the round to end.", prompt:"Be quick, but think carefully! 🚀", valid:"Valid", invalid:"Wrong letter", review:"Review", empty:"Blank", next:"Next round →", finish:"Finish game 🏆", waiting:"The host will start the next round.", hostReady:"You are the host. Start when everyone is ready!" }
  };
  const labelsFor = room => categoryLabels[room?.language || "pt-BR"] || categoryLabels["pt-BR"];
  const textFor = room => uiText[room?.language || "pt-BR"] || uiText["pt-BR"];
  const translations = {"pt-BR": {"online": "JOGO MULTIPLAYER", "eyebrow": "🎉 CHAME A FAMÍLIA E OS AMIGOS", "heroTitle": "Quem é o mais<br><em>rápido</em> no alfabeto?", "heroDesc": "Crie uma sala, compartilhe o código e comece uma partida de Adedanha em tempo real!", "createTitle": "Criar uma sala", "createDesc": "Você é o anfitrião e controla o início das rodadas.", "yourName": "Seu nome", "rounds": "Número máximo de rodadas", "matchType": "Tipo de partida", "private": "Privada", "public": "Pública", "create": "Criar sala", "joinTitle": "Entrar numa sala", "joinDesc": "Já tem um código? Entre na partida dos seus amigos.", "joinName": "Seu nome", "roomCode": "Código da sala", "join": "Entrar na sala", "footerTag": "🌈 Grátis para jogar • Sem instalar nada • Funciona no celular e computador", "account": "Conta de jogador", "accountIntro": "Crie uma conta gratuita para ter um perfil permanente e participar do ranking semanal.", "username": "Nome de usuário", "displayName": "Nome público", "email": "E-mail", "password": "Senha", "authGuest": "Você pode continuar como convidado em uma partida privada.", "accountButton": "Conta", "roundSuffix": "rodadas", "roomLanguage": "Idioma da partida"}, "en-US": {"online": "MULTIPLAYER GAME", "eyebrow": "🎉 GATHER FAMILY AND FRIENDS", "heroTitle": "Who is the<br><em>fastest</em> with the alphabet?", "heroDesc": "Create a room, share the code and start a real-time Adedanha game!", "createTitle": "Create a room", "createDesc": "You are the host and control when rounds begin.", "yourName": "Your name", "rounds": "Maximum rounds", "matchType": "Match type", "private": "Private", "public": "Public", "create": "Create room", "joinTitle": "Join a room", "joinDesc": "Have a code? Join your friends' game.", "joinName": "Your name", "roomCode": "Room code", "join": "Join room", "footerTag": "🌈 Free to play • No installation • Works on mobile and desktop", "account": "Player account", "accountIntro": "Create a free account for a permanent profile and weekly leaderboard access.", "username": "Username", "displayName": "Display name", "email": "Email", "password": "Password", "authGuest": "You can continue as a guest in a private match.", "accountButton": "Account", "roundSuffix": "rounds", "roomLanguage": "Game language"}};
  let uiLanguage = "pt-BR";
  let selectedRoomLanguage = "pt-BR";
  let selectedRounds = 10;
  let selectedVisibility = "private";
  function applyUiLanguage(language) {
    uiLanguage = language === "en-US" ? "en-US" : "pt-BR";
    const t = translations[uiLanguage];
    document.documentElement.lang = uiLanguage;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (t[key]) el.innerHTML = t[key];
    });
    document.querySelectorAll("[data-ui-lang]").forEach(btn => btn.classList.toggle("selected", btn.dataset.uiLang === uiLanguage));
    $("accountButtonText").textContent = authUser ? (uiLanguage === "en-US" ? "My account" : "Minha conta") : t.accountButton;
    $("authTitle").textContent = t.account;
    $("authSubmitBtn").textContent = authMode === "signup" ? (uiLanguage === "en-US" ? "Create account" : "Criar conta") : (uiLanguage === "en-US" ? "Sign in" : "Entrar");
    $("authModeBtn").textContent = authMode === "signup" ? (uiLanguage === "en-US" ? "I already have an account" : "Já tenho conta") : (uiLanguage === "en-US" ? "Create account" : "Criar conta");
    $("authResetBtn").textContent = uiLanguage === "en-US" ? "Reset password" : "Recuperar senha";
    $("authLogoutBtn").textContent = uiLanguage === "en-US" ? "Sign out" : "Terminar sessão";
    $("authCloseBtn").setAttribute("aria-label", uiLanguage === "en-US" ? "Close" : "Fechar");
    $("authUsername").placeholder = uiLanguage === "en-US" ? "e.g. player_123" : "Ex.: jogador_123";
    $("authDisplayName").placeholder = uiLanguage === "en-US" ? "Your public game name" : "Como aparecerá no jogo";
    $("authEmail").placeholder = uiLanguage === "en-US" ? "you@email.com" : "teu@email.com";
    $("authPassword").placeholder = uiLanguage === "en-US" ? "At least 8 characters" : "Mínimo de 8 caracteres";
  }
  function selectOption(selector, attr, value) {
    document.querySelectorAll(selector).forEach(btn => btn.classList.toggle("selected", btn.dataset[attr] === String(value)));
  }
  const views = ["homeView", "roomView", "gameView", "votingView", "resultsView", "finishedView"];
  const votedItems = new Set();
  let ws, currentRoom = null, playerId = null, reconnectToken = null, isHost = false;
  let timerInterval = null, toastTimer = null, latestPhase = null;
  let supabaseClient = null, authUser = null, authMode = "signup";

  function showView(id) { views.forEach(v => $(v).classList.toggle("hidden", v !== id)); }
  function toast(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }
  async function initAuth() {
    try {
      const response = await fetch("/config");
      if (!response.ok) throw new Error("Configuração do Supabase indisponível.");
      const config = await response.json();
      if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase?.createClient) {
        $("authStatus").textContent = "Autenticação ainda não configurada no servidor. Podes jogar como convidado.";
        return;
      }
      supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
      const { data } = await supabaseClient.auth.getSession();
      authUser = data.session?.user || null;
      renderAuthState();
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        authUser = session?.user || null;
        renderAuthState();
      });
    } catch (error) {
      $("authStatus").textContent = error.message || "Não foi possível iniciar a autenticação.";
    }
  }
  function renderAuthState() {
    const loggedIn = Boolean(authUser);
    $("authNameFields").classList.toggle("hidden", authMode !== "signup" || loggedIn);
    $("authSubmitBtn").classList.toggle("hidden", loggedIn);
    $("authModeBtn").classList.toggle("hidden", loggedIn);
    $("authResetBtn").classList.toggle("hidden", loggedIn);
    $("authLogoutBtn").classList.toggle("hidden", !loggedIn);
    $("authStatus").textContent = loggedIn
      ? (uiLanguage === "en-US" ? `Signed in as ${authUser.email}. Your account is authenticated.` : `Sessão iniciada como ${authUser.email}. A tua conta está autenticada.`)
      : authMode === "signup" ? (uiLanguage === "en-US" ? "Free registration. Confirm your email if enabled in Supabase." : "Registo gratuito. Confirma o e-mail se essa opção estiver ativa no Supabase.") : (uiLanguage === "en-US" ? "Sign in with your email and password." : "Entra com o teu e-mail e palavra-passe.");
    $("accountButtonText").textContent = loggedIn ? (uiLanguage === "en-US" ? "My account" : "Minha conta") : translations[uiLanguage].accountButton;
    $("authSubmitBtn").textContent = authMode === "signup" ? (uiLanguage === "en-US" ? "Create account" : "Criar conta") : (uiLanguage === "en-US" ? "Sign in" : "Entrar");
    $("authPassword").autocomplete = authMode === "signup" ? "new-password" : "current-password";
  }
  async function accessToken() {
    if (!supabaseClient) return null;
    const { data } = await supabaseClient.auth.getSession();
    return data.session?.access_token || null;
  }
  async function submitAuth() {
    if (!supabaseClient) return toast("Configura primeiro o Supabase no Netlify.");
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    if (!email || !password) return toast("Indica o e-mail e a palavra-passe.");
    try {
      $("authSubmitBtn").disabled = true;
      if (authMode === "signup") {
        const username = $("authUsername").value.trim();
        const displayName = $("authDisplayName").value.trim() || username;
        if (!/^[A-Za-z0-9_]{3,18}$/.test(username)) throw new Error("O username deve ter 3 a 18 caracteres: letras, números ou _.");
        if (password.length < 8) throw new Error("A palavra-passe deve ter pelo menos 8 caracteres.");
        const { data, error } = await supabaseClient.auth.signUp({
          email, password,
          options: { data: { username, display_name: displayName, avatar: "🎮" } }
        });
        if (error) throw error;
        if (data.session) {
          authUser = data.user; renderAuthState();
          toast("Conta criada e sessão iniciada!");
        } else {
          toast("Conta criada. Confirma o e-mail para concluir o registo.");
        }
      } else {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        authUser = data.user; renderAuthState(); $("authModal").classList.add("hidden"); toast(uiLanguage === "en-US" ? "Signed in!" : "Sessão iniciada!");
      }
    } catch (error) {
      toast(error.message || "Não foi possível autenticar.");
    } finally { $("authSubmitBtn").disabled = false; }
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
        if (currentRoom.phase === "voting") showView("votingView");
        if (currentRoom.phase === "finished") showView("finishedView");
      }
      renderRoom(currentRoom);
      if (currentRoom.phase === "playing") renderGame(currentRoom);
      if (currentRoom.phase === "results") renderResults(currentRoom);
      if (currentRoom.phase === "voting") renderVoting(currentRoom);
      if (currentRoom.phase === "finished") renderFinished(currentRoom);
      return;
    }
    if (msg.type === "notice") toast(msg.message);
    if (msg.type === "left") {
      currentRoom = null; playerId = null; reconnectToken = null; isHost = false;
      sessionStorage.removeItem("adedanha-session"); latestPhase = null;
      if (ws && ws.readyState === WebSocket.OPEN) ws.close();
      showView("homeView");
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
    $("hostControls").classList.toggle("hidden", !isHost || room.phase === "finished");
    $("startBtn").classList.toggle("hidden", room.phase !== "lobby");
    $("globalFinishBtn").classList.toggle("hidden", !isHost || room.phase === "finished");
    $("globalLeaveBtn").classList.toggle("hidden", isHost || room.phase === "finished");
    $("waitingHost").classList.toggle("hidden", isHost || room.phase !== "lobby");
    $("startBtn").disabled = !isHost || room.players.filter(p => p.connected).length < 1;
    if (room.phase === "lobby") showView("roomView");
  }
  let renderedRoundKey = null;
  function renderGame(room) {
    $("roundLabel").textContent = `${textFor(room).round} ${room.round} / ${room.maxRounds || 10}`;
    $("gameLetter").textContent = room.letter || "?";
    const submitted = room.players.filter(p => p.submitted).length;
    $("submittedCount").textContent = `${submitted}/${room.players.length} ${textFor(room).delivered}`;
    const me = room.players.find(p => p.id === playerId);
    const locked = Boolean(me?.submitted);
    const roundKey = `${room.code}:${room.round}:${room.letter}`;
    if (renderedRoundKey !== roundKey) {
      renderedRoundKey = roundKey;
      $("answersForm").replaceChildren();
      categories.forEach((category, i) => {
        const wrap = document.createElement("div"); wrap.className = "answer-field";
        const label = document.createElement("label"); label.htmlFor = `answer-${i}`; label.textContent = `${categoryIcons[i]} ${category}`;
        const input = document.createElement("input"); input.id = `answer-${i}`; input.name = category; input.maxLength = 40;
        input.placeholder = `${room.letter}…`; input.autocomplete = "off"; input.disabled = locked;
        wrap.append(label, input); $("answersForm").append(wrap);
      });
    }
    labelsFor(room).forEach((category, i) => { const input = $(`answer-${i}`); if (input) input.disabled = locked; });
    $("submitBtn").disabled = locked; $("stopBtn").disabled = locked;
    $("spectatorNotice").classList.toggle("hidden", !locked);
    $("gameMessage").textContent = locked ? textFor(room).submitted : textFor(room).prompt;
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
    labelsFor(currentRoom).forEach((c, i) => answers[c] = $(`answer-${i}`)?.value || "");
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
    if (mine) labelsFor(room).forEach(c => {
      const item = mine.breakdown[c]; const row = document.createElement("div"); row.className = "answer-review-row";
      const title = document.createElement("strong"); title.textContent = c;
      const answer = document.createElement("span"); answer.textContent = item.answer || "—";
      const pts = document.createElement("small"); pts.textContent = `+${item.points}`;
      const status = document.createElement("em");
      const labels = { valid: textFor(room).valid, invalid: textFor(room).invalid, review: textFor(room).review, empty: textFor(room).empty };
      status.className = `answer-status status-${item.status || "empty"}`;
      status.textContent = labels[item.status] || "Sem validação";
      const reason = document.createElement("small"); reason.className = "answer-reason";
      reason.textContent = item.reason || "";
      row.append(title, answer, status, pts, reason); $("answersReview").append(row);
    });
    $("nextBtn").classList.toggle("hidden", !isHost);
    $("nextBtn").textContent = room.round >= (room.maxRounds || 10) ? textFor(room).finish : textFor(room).next;
    $("backLobbyBtn").classList.toggle("hidden", isHost);
    $("nextRoundHint").textContent = isHost ? textFor(room).hostReady : textFor(room).waiting;
  }


  function renderVoting(room) {
    showView("votingView");
    const list = $("voteList"); list.replaceChildren();
    (room.voteItems || []).forEach(item => {
      const card = document.createElement("article"); card.className = "vote-card";
      const info = document.createElement("div");
      const title = document.createElement("h3"); title.textContent = `${item.category}: ${item.answer}`;
      const count = document.createElement("small"); count.textContent = `${item.votes}/${item.totalVoters} votos registados`;
      info.append(title, count);
      const actions = document.createElement("div"); actions.className = "vote-actions";
      const yes = document.createElement("button"); yes.type = "button"; yes.className = "btn btn-primary"; yes.textContent = "Sim, existe";
      const no = document.createElement("button"); no.type = "button"; no.className = "btn btn-stop"; no.textContent = "Não existe";
      const voted = votedItems.has(item.id);
      yes.disabled = no.disabled = voted;
      yes.addEventListener("click", () => {
        if (votedItems.has(item.id)) return;
        votedItems.add(item.id); send("vote", { itemId: item.id, choice: "yes" });
        yes.disabled = no.disabled = true;
        count.textContent = "Voto registado. A aguardar os restantes jogadores…";
      });
      no.addEventListener("click", () => {
        if (votedItems.has(item.id)) return;
        votedItems.add(item.id); send("vote", { itemId: item.id, choice: "no" });
        yes.disabled = no.disabled = true;
        count.textContent = "Voto registado. A aguardar os restantes jogadores…";
      });
      actions.append(yes, no); card.append(info, actions); list.append(card);
    });
    if (!(room.voteItems || []).length) list.textContent = "Não há palavras pendentes de votação.";
  }
  function renderFinished(room) {
    showView("finishedView");
    const list = $("finalScoreList"); list.replaceChildren();
    (room.finalScores || []).forEach((s, i) => {
      const row = document.createElement("div"); row.className = "score-row";
      const name = document.createElement("strong"); name.textContent = `${i+1}. ${s.name}`;
      const points = document.createElement("span"); points.className = "points"; points.textContent = `${s.total} pts`;
      row.append(name, points); list.append(row);
    });
  }

  $("createBtn").addEventListener("click", async () => {
    const name = authUser ? (authUser.user_metadata?.display_name || authUser.user_metadata?.username) : $("hostName").value.trim();
    if (!name) return toast("Escreve o teu nome primeiro.");
    const token = await accessToken();
    $("createBtn").disabled = true;
    const maxRounds = selectedRounds;
    const visibility = selectedVisibility;
    const language = selectedRoomLanguage;
    connect(() => send("create", { name, accessToken: token, maxRounds, visibility, language }));
  });
  $("joinBtn").addEventListener("click", async () => {
    const name = authUser ? (authUser.user_metadata?.display_name || authUser.user_metadata?.username) : $("joinName").value.trim();
    const code = $("roomCode").value.trim().toUpperCase();
    if (!name || code.length !== 6) return toast("Indica o teu nome e o código de 6 caracteres.");
    const token = await accessToken();
    $("joinBtn").disabled = true;
    connect(() => send("join", { name, code, accessToken: token }));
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
  $("nextBtn").addEventListener("click", () => {
    if (currentRoom && currentRoom.round >= (currentRoom.maxRounds || 10)) send("finish");
    else send("next");
  });
  $("globalFinishBtn").addEventListener("click", () => {
    if (isHost && confirm("Finalizar a jogatina para todos os jogadores?")) send("finish");
  });
  $("globalLeaveBtn").addEventListener("click", () => {
    if (!isHost && confirm("Queres sair desta sala?")) send("leave");
  });
  $("finishedExitBtn").addEventListener("click", () => {
    currentRoom = null; playerId = null; reconnectToken = null; isHost = false; latestPhase = null;
    sessionStorage.removeItem("adedanha-session");
    if (ws && ws.readyState === WebSocket.OPEN) ws.close();
    showView("homeView");
  });
  $("backLobbyBtn").addEventListener("click", () => toast("Aguarda que o anfitrião inicie a próxima ronda."));

  $("authSubmitBtn").addEventListener("click", submitAuth);
  $("authModeBtn").addEventListener("click", () => {
    authMode = authMode === "signup" ? "login" : "signup";
    $("authModeBtn").textContent = authMode === "signup" ? "Já tenho conta" : "Criar conta";
    renderAuthState();
  });
  $("authResetBtn").addEventListener("click", async () => {
    if (!supabaseClient) return toast("Configura primeiro o Supabase no Netlify.");
    const email = $("authEmail").value.trim();
    if (!email) return toast("Indica o teu e-mail primeiro.");
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    toast(error ? error.message : "Enviámos as instruções de recuperação, se a conta existir.");
  });
  $("authLogoutBtn").addEventListener("click", async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    authUser = null; renderAuthState(); toast("Sessão terminada.");
  });
  document.querySelectorAll("[data-ui-lang]").forEach(btn => btn.addEventListener("click", () => applyUiLanguage(btn.dataset.uiLang)));
  document.querySelectorAll("[data-room-language]").forEach(btn => btn.addEventListener("click", () => {
    selectedRoomLanguage = btn.dataset.roomLanguage; selectOption("[data-room-language]", "roomLanguage", selectedRoomLanguage);
  }));
  document.querySelectorAll("[data-rounds]").forEach(btn => btn.addEventListener("click", () => {
    selectedRounds = Number(btn.dataset.rounds); selectOption("[data-rounds]", "rounds", selectedRounds);
  }));
  document.querySelectorAll("[data-visibility]").forEach(btn => btn.addEventListener("click", () => {
    selectedVisibility = btn.dataset.visibility; selectOption("[data-visibility]", "visibility", selectedVisibility);
  }));
  $("accountOpenBtn").addEventListener("click", () => {
    $("authModal").classList.remove("hidden"); $("authEmail").focus();
  });
  $("authCloseBtn").addEventListener("click", () => $("authModal").classList.add("hidden"));
  $("authModal").addEventListener("click", event => { if (event.target === $("authModal")) $("authModal").classList.add("hidden"); });
  applyUiLanguage("pt-BR");
  initAuth();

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
