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
  const translations = {"pt-BR": {"online": "JOGO MULTIPLAYER", "eyebrow": "🎉 CHAME A FAMÍLIA E OS AMIGOS", "heroTitle": "Quem é o mais<br><em>rápido</em> no alfabeto?", "heroDesc": "Crie uma sala, compartilhe o código e comece uma partida de Adedanha em tempo real!", "createTitle": "Criar uma sala", "createDesc": "Você é o anfitrião e controla o início das rodadas.", "yourName": "Seu nome", "rounds": "Número máximo de rodadas", "matchType": "Tipo de partida", "private": "Privada", "public": "Pública", "create": "Criar sala", "joinTitle": "Entrar numa sala", "joinDesc": "Já tem um código? Entre na partida dos seus amigos.", "joinName": "Seu nome", "roomCode": "Código da sala", "join": "Entrar na sala", "footerTag": "🌈 Grátis para jogar • Sem instalar nada • Funciona no celular e computador", "account": "Conta de jogador", "accountIntro": "Crie uma conta gratuita para ter um perfil permanente e participar do ranking semanal.", "username": "Nome de usuário", "displayName": "Nome público", "email": "E-mail", "password": "Senha", "authGuest": "Você pode continuar como convidado em uma partida privada.", "accountButton": "Conta", "roundSuffix": "rodadas", "roomLanguage": "Idioma da partida", "weeklyEyebrow": "RANKING GLOBAL", "weeklyTitle": "🏆 Ranking semanal", "weeklyInfo": "Partidas públicas e privadas concluídas. Apenas jogadores com conta.", "refreshRanking": "Atualizar ranking", "profileTitle": "O meu perfil", "avatarLabel": "Avatar", "saveProfile": "Guardar perfil", "matchesLabel": "partidas", "pointsLabel": "pontos", "noRanking": "Ainda não há resultados nesta semana.", "loginRanking": "Entre na sua conta para participar do ranking semanal.", "achievementsTitle": "Conquistas", "historyTitle": "Histórico de partidas", "playedLabel": "Partidas", "winsLabel": "Vitórias", "bestScoreLabel": "Melhor pontuação", "achievementFirstMatch": "Primeira partida", "achievementFirstMatchDesc": "Concluiu a primeira partida.", "achievementFiveMatches": "Presença constante", "achievementFiveMatchesDesc": "Concluiu 5 partidas.", "achievementTenMatches": "Veterano", "achievementTenMatchesDesc": "Concluiu 10 partidas.", "achievementFirstWin": "Primeira vitória", "achievementFirstWinDesc": "Venceu uma partida.", "achievementFiveWins": "Campeão recorrente", "achievementFiveWinsDesc": "Venceu 5 partidas.", "achievementThousand": "Mil pontos", "achievementThousandDesc": "Acumulou 1.000 pontos.", "noAchievements": "Continue jogando para desbloquear conquistas.", "noHistory": "Ainda não concluiu nenhuma partida.", "won": "Vitória", "lost": "Participação", "draw": "Empate", "roundsPlayed": "rodadas", "matchPublic": "Pública", "matchPrivate": "Privada", "socialEyebrow": "JOGUE COM A GALERA", "socialTitle": "🤝 Comunidade", "findPlayer": "Encontrar jogador por username", "findPlayerBtn": "Buscar", "comparePlayer": "Comparar com um amigo", "compareBtn": "Comparar", "profileTheme": "Tema do cartão", "themeViolet": "Violeta", "themeSunshine": "Sol", "themeMint": "Menta", "themeRose": "Rosa", "shareProfile": "Copiar link do meu perfil", "profileNotFound": "Jogador não encontrado.", "profilePublic": "Perfil público", "publicMatches": "Partidas", "publicWins": "Vitórias", "publicPoints": "Pontos", "publicBest": "Melhor pontuação", "publicWinRate": "Taxa de vitória", "comparisonTitle": "Comparação entre jogadores", "you": "Você", "friend": "Amigo", "profileLinkCopied": "Link do perfil copiado!", "challengesTitle": "⚔️ Desafios entre amigos", "sendChallenge": "Enviar desafio", "friendsRanking": "🏅 Ranking entre amigos", "challengeSent": "Desafio enviado!", "challengeIncoming": "Desafio recebido", "challengeOutgoing": "Desafio enviado", "acceptChallenge": "Aceitar", "declineChallenge": "Recusar", "challengeAccepted": "Desafio aceite. Combina a sala com o teu amigo e começa a partida!", "challengeDeclined": "Desafio recusado.", "challengeNoItems": "Ainda não tens desafios.", "friendsEmpty": "Adiciona amigos enviando desafios para veres o ranking.",  "challengeSelf": "Não podes desafiar a tua própria conta.", "notificationsTitle":"🔔 Notificações", "noNotifications":"Não tens notificações novas.", "roomInvite":"Convidar amigos para esta sala", "roomInviteSent":"Convites para a sala enviados!", "scheduleTitle":"📅 Agendar partida", "scheduleWhen":"Data e hora", "scheduleFriend":"Convidar amigo (username)", "scheduleBtn":"Agendar", "scheduledTitle":"Próximas partidas", "noScheduled":"Não tens partidas agendadas.", "scheduleCreated":"Partida agendada e convite enviado!", "scheduleAccepted":"Partida aceite.", "scheduleDeclined":"Convite recusado.", "openRoom":"Abrir sala", "acceptSchedule":"Aceitar", "declineSchedule":"Recusar", "notificationRoom":"convidou-te para uma sala", "notificationChallenge":"enviou-te um desafio", "notificationSchedule":"convidou-te para uma partida agendada"}, "en-US": {"online": "MULTIPLAYER GAME", "eyebrow": "🎉 GATHER FAMILY AND FRIENDS", "heroTitle": "Who is the<br><em>fastest</em> with the alphabet?", "heroDesc": "Create a room, share the code and start a real-time Adedanha game!", "createTitle": "Create a room", "createDesc": "You are the host and control when rounds begin.", "yourName": "Your name", "rounds": "Maximum rounds", "matchType": "Match type", "private": "Private", "public": "Public", "create": "Create room", "joinTitle": "Join a room", "joinDesc": "Have a code? Join your friends' game.", "joinName": "Your name", "roomCode": "Room code", "join": "Join room", "footerTag": "🌈 Free to play • No installation • Works on mobile and desktop", "account": "Player account", "accountIntro": "Create a free account for a permanent profile and weekly leaderboard access.", "username": "Username", "displayName": "Display name", "email": "Email", "password": "Password", "authGuest": "You can continue as a guest in a private match.", "accountButton": "Account", "roundSuffix": "rounds", "roomLanguage": "Game language", "weeklyEyebrow": "GLOBAL LEADERBOARD", "weeklyTitle": "🏆 Weekly leaderboard", "weeklyInfo": "Completed public and private matches. Registered players only.", "refreshRanking": "Refresh leaderboard", "profileTitle": "My profile", "avatarLabel": "Avatar", "saveProfile": "Save profile", "matchesLabel": "matches", "pointsLabel": "points", "noRanking": "No results this week yet.", "loginRanking": "Sign in to take part in the weekly leaderboard.", "achievementsTitle": "Achievements", "historyTitle": "Match history", "playedLabel": "Matches", "winsLabel": "Wins", "bestScoreLabel": "Best score", "achievementFirstMatch": "First match", "achievementFirstMatchDesc": "Completed your first match.", "achievementFiveMatches": "Regular player", "achievementFiveMatchesDesc": "Completed 5 matches.", "achievementTenMatches": "Veteran", "achievementTenMatchesDesc": "Completed 10 matches.", "achievementFirstWin": "First win", "achievementFirstWinDesc": "Won a match.", "achievementFiveWins": "Repeat champion", "achievementFiveWinsDesc": "Won 5 matches.", "achievementThousand": "One thousand points", "achievementThousandDesc": "Earned 1,000 points.", "noAchievements": "Keep playing to unlock achievements.", "noHistory": "You haven't completed a match yet.", "won": "Won", "lost": "Played", "draw": "Draw", "roundsPlayed": "rounds", "matchPublic": "Public", "matchPrivate": "Private", "socialEyebrow": "PLAY WITH FRIENDS", "socialTitle": "🤝 Community", "findPlayer": "Find a player by username", "findPlayerBtn": "Search", "comparePlayer": "Compare with a friend", "compareBtn": "Compare", "profileTheme": "Profile card theme", "themeViolet": "Violet", "themeSunshine": "Sunshine", "themeMint": "Mint", "themeRose": "Rose", "shareProfile": "Copy my profile link", "profileNotFound": "Player not found.", "profilePublic": "Public profile", "publicMatches": "Matches", "publicWins": "Wins", "publicPoints": "Points", "publicBest": "Best score", "publicWinRate": "Win rate", "comparisonTitle": "Player comparison", "you": "You", "friend": "Friend", "profileLinkCopied": "Profile link copied!", "challengesTitle": "⚔️ Friend challenges", "sendChallenge": "Send challenge", "friendsRanking": "🏅 Friends leaderboard", "challengeSent": "Challenge sent!", "challengeIncoming": "Challenge received", "challengeOutgoing": "Challenge sent", "acceptChallenge": "Accept", "declineChallenge": "Decline", "challengeAccepted": "Challenge accepted. Arrange a room with your friend and start playing!", "challengeDeclined": "Challenge declined.", "challengeNoItems": "You have no challenges yet.", "friendsEmpty": "Add friends by sending challenges to see the leaderboard.",  "challengeSelf": "You cannot challenge your own account.", "notificationsTitle":"🔔 Notifications", "noNotifications":"You have no new notifications.", "roomInvite":"Invite friends to this room", "roomInviteSent":"Room invitations sent!", "scheduleTitle":"📅 Schedule a match", "scheduleWhen":"Date and time", "scheduleFriend":"Invite friend (username)", "scheduleBtn":"Schedule", "scheduledTitle":"Upcoming matches", "noScheduled":"You have no scheduled matches.", "scheduleCreated":"Match scheduled and invitation sent!", "scheduleAccepted":"Match accepted.", "scheduleDeclined":"Invitation declined.", "openRoom":"Open room", "acceptSchedule":"Accept", "declineSchedule":"Decline", "notificationRoom":"invited you to a room", "notificationChallenge":"sent you a challenge", "notificationSchedule":"invited you to a scheduled match"}};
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
  let realtimeChannel = null;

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
        configureRealtime();
      });
      configureRealtime();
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
    $("accountButtonText").textContent = loggedIn ? (cachedProfile?.display_name || authUser.user_metadata?.display_name || (uiLanguage === "en-US" ? "My account" : "Minha conta")) : translations[uiLanguage].accountButton;
    if (loggedIn) loadProfile(); else { cachedProfile = null; $("profileEditor").classList.add("hidden"); }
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


  let profileAvatar = "🎮";
  let selectedProfileTheme = "violet";
  let cachedProfile = null;
  async function loadProfile() {
    if (!supabaseClient || !authUser) {
      $("profileEditor").classList.add("hidden");
      return;
    }
    const { data, error } = await supabaseClient.from("profiles")
      .select("id,username,display_name,avatar,preferred_language,total_points,created_at,profile_theme")
      .eq("id", authUser.id).single();
    if (error) {
      $("profileStats").textContent = error.message;
      $("profileEditor").classList.remove("hidden");
      return;
    }
    cachedProfile = data;
    profileAvatar = data.avatar || "🎮";
    selectedProfileTheme = data.profile_theme || "violet";
    selectOption("[data-theme]", "theme", selectedProfileTheme);
    $("profileUsername").value = data.username || "";
    $("profileDisplayName").value = data.display_name || "";
    $("profileStats").textContent = `${Number(data.total_points || 0)} ${translations[uiLanguage].pointsLabel} · ${uiLanguage === "en-US" ? "Member since" : "Conta criada em"} ${new Date(data.created_at).toLocaleDateString(uiLanguage)}`;
    document.querySelectorAll("[data-avatar]").forEach(b => b.classList.toggle("selected", b.dataset.avatar === profileAvatar));
    await loadPlayerHistory();
    $("profileEditor").classList.remove("hidden");
  }


  async function loadPlayerHistory() {
    const t = translations[uiLanguage];
    const summary = $("profileSummary"), achievements = $("achievementList"), history = $("matchHistory");
    summary.replaceChildren(); achievements.replaceChildren(); history.replaceChildren();
    const { data: rows, error } = await supabaseClient.from("player_match_history")
      .select("match_id,completed_at,visibility,language,rounds_played,final_points,placement,player_count")
      .eq("player_id", authUser.id).order("completed_at", { ascending: false }).limit(100);
    if (error) {
      history.textContent = error.message;
      return;
    }
    const matches = rows || [];
    const played = matches.length;
    const wins = matches.filter(x => x.placement === 1).length;
    const best = matches.reduce((max,x) => Math.max(max, Number(x.final_points || 0)), 0);
    const cards = [
      [t.playedLabel, played], [t.winsLabel, wins], [t.bestScoreLabel, best]
    ];
    cards.forEach(([label,value]) => {
      const card = document.createElement("div"); card.className = "profile-stat-card";
      const strong = document.createElement("strong"); strong.textContent = value;
      const small = document.createElement("small"); small.textContent = label;
      card.append(strong,small); summary.append(card);
    });
    const definitions = [
      ["first", played >= 1, "🏁", t.achievementFirstMatch, t.achievementFirstMatchDesc],
      ["five", played >= 5, "🎯", t.achievementFiveMatches, t.achievementFiveMatchesDesc],
      ["ten", played >= 10, "🏅", t.achievementTenMatches, t.achievementTenMatchesDesc],
      ["win", wins >= 1, "🥇", t.achievementFirstWin, t.achievementFirstWinDesc],
      ["fivewins", wins >= 5, "🏆", t.achievementFiveWins, t.achievementFiveWinsDesc],
      ["thousand", Number(dataPointsFallback()) >= 1000, "💎", t.achievementThousand, t.achievementThousandDesc]
    ];
    definitions.forEach(([,unlocked,icon,title,description]) => {
      const item = document.createElement("div"); item.className = `achievement-item${unlocked ? " unlocked" : ""}`;
      const mark = document.createElement("span"); mark.className = "achievement-icon"; mark.textContent = unlocked ? icon : "🔒";
      const text = document.createElement("div"); const heading = document.createElement("strong"); heading.textContent = title;
      const detail = document.createElement("small"); detail.textContent = description;
      text.append(heading,detail); item.append(mark,text); achievements.append(item);
    });
    if (!matches.length) {
      history.textContent = t.noHistory;
    } else {
      matches.forEach(match => {
        const item = document.createElement("div"); item.className = "history-item";
        const top = document.createElement("div"); top.className = "history-main";
        const label = document.createElement("strong");
        label.textContent = match.placement === 1 ? `🥇 ${t.won}` : match.placement > 1 ? t.lost : t.draw;
        const points = document.createElement("strong"); points.className = "points"; points.textContent = `${match.final_points} ${t.pointsLabel}`;
        top.append(label,points);
        const meta = document.createElement("small");
        const date = new Date(match.completed_at).toLocaleString(uiLanguage);
        meta.textContent = `${date} · ${match.visibility === "public" ? t.matchPublic : t.matchPrivate} · ${match.rounds_played} ${t.roundsPlayed}`;
        item.append(top,meta); history.append(item);
      });
    }
  }
  function dataPointsFallback() {
    return cachedProfile?.total_points || 0;
  }

  async function saveProfile() {
    if (!supabaseClient || !authUser) return toast(uiLanguage === "en-US" ? "Sign in first." : "Inicia sessão primeiro.");
    const username = $("profileUsername").value.trim();
    const displayName = $("profileDisplayName").value.trim();
    if (!/^[A-Za-z0-9_]{3,18}$/.test(username)) return toast(uiLanguage === "en-US" ? "Username must be 3–18 letters, numbers or underscores." : "O username deve ter 3 a 18 caracteres: letras, números ou _.");
    if (!displayName) return toast(uiLanguage === "en-US" ? "Enter a display name." : "Indica o nome público.");
    const { error } = await supabaseClient.from("profiles").update({
      username, display_name: displayName, avatar: profileAvatar, preferred_language: uiLanguage, profile_theme: selectedProfileTheme
    }).eq("id", authUser.id);
    if (error) return toast(error.message);
    await supabaseClient.auth.updateUser({ data: { username, display_name: displayName, avatar: profileAvatar } });
    cachedProfile = { ...(cachedProfile || {}), username, display_name: displayName, avatar: profileAvatar, profile_theme: selectedProfileTheme };
    $("accountButtonText").textContent = displayName;
    toast(uiLanguage === "en-US" ? "Profile saved." : "Perfil guardado.");
  }

  async function getPublicPlayer(username) {
    if (!supabaseClient) throw new Error(uiLanguage==="en-US"?"Connect Supabase first.":"Liga o Supabase primeiro.");
    const clean=String(username||"").trim().replace(/^@/,"");
    if (!/^[A-Za-z0-9_]{3,18}$/.test(clean)) throw new Error(uiLanguage==="en-US"?"Enter a valid username (3–18 characters).":"Indica um username válido (3 a 18 caracteres).");
    const {data,error}=await supabaseClient.from("public_player_cards").select("player_id,username,display_name,avatar,profile_theme,total_points,completed_matches,wins,best_score").ilike("username",clean).maybeSingle();
    if(error) throw error; return data ? {...data,win_rate:data.completed_matches?Math.round(data.wins*100/data.completed_matches):0}:null;
  }
  function renderPublicPlayer(target,p) {
    target.replaceChildren(); if(!p){target.textContent=translations[uiLanguage].profileNotFound;return;}
    const card=document.createElement("article");card.className=`public-player-card theme-${p.profile_theme||"violet"}`;
    const head=document.createElement("div");head.className="public-player-head";
    const avatar=document.createElement("span");avatar.className="public-player-avatar";avatar.textContent=p.avatar||"🎮";
    const ident=document.createElement("div"),name=document.createElement("strong"),user=document.createElement("small");
    name.textContent=p.display_name||p.username;user.textContent=`@${p.username}`;ident.append(name,user);head.append(avatar,ident);card.append(head);
    const title=document.createElement("h3");title.textContent=translations[uiLanguage].profilePublic;card.append(title);
    const stats=document.createElement("div");stats.className="public-player-stats";
    [[translations[uiLanguage].publicMatches,p.completed_matches],[translations[uiLanguage].publicWins,p.wins],[translations[uiLanguage].publicPoints,p.total_points],[translations[uiLanguage].publicBest,p.best_score],[translations[uiLanguage].publicWinRate,`${p.win_rate}%`]].forEach(([l,v])=>{const cell=document.createElement("div"),a=document.createElement("strong"),b=document.createElement("small");a.textContent=v;b.textContent=l;cell.append(a,b);stats.append(cell);});
    card.append(stats);target.append(card);
  }
  async function findPublicProfile() {
    const target=$("publicProfileResult");target.textContent=uiLanguage==="en-US"?"Searching…":"A procurar…";
    try{renderPublicPlayer(target,await getPublicPlayer($("publicProfileUsername").value));}catch(e){target.textContent=e.message;}
  }
  async function comparePlayers() {
    const target=$("comparisonResult");target.replaceChildren();
    try{
      if(!authUser) throw new Error(uiLanguage==="en-US"?"Sign in to compare your stats.":"Inicia sessão para comparar as tuas estatísticas.");
      const mineName=cachedProfile?.username||authUser.user_metadata?.username||$("profileUsername").value;
      const [mine,friend]=await Promise.all([getPublicPlayer(mineName),getPublicPlayer($("compareUsername").value)]);
      if(!mine||!friend) throw new Error(translations[uiLanguage].profileNotFound);
      const title=document.createElement("h3");title.textContent=translations[uiLanguage].comparisonTitle;target.append(title);
      const table=document.createElement("div");table.className="comparison-table";
      const head=document.createElement("div");head.className="comparison-row comparison-header";
      [translations[uiLanguage].you,translations[uiLanguage].friend].forEach(v=>{const x=document.createElement("strong");x.textContent=v;head.append(x);});table.append(head);
      [[translations[uiLanguage].publicPoints,"total_points"],[translations[uiLanguage].publicMatches,"completed_matches"],[translations[uiLanguage].publicWins,"wins"],[translations[uiLanguage].publicBest,"best_score"]].forEach(([label,key])=>{const row=document.createElement("div");row.className="comparison-row";const a=document.createElement("span"),b=document.createElement("span");a.textContent=`${label}: ${mine[key]}`;b.textContent=`${label}: ${friend[key]}`;row.append(a,b);table.append(row);});target.append(table);
    }catch(e){target.textContent=e.message;}
  }


  async function sendFriendChallenge() {
    if (!authUser) return toast(uiLanguage==="en-US"?"Sign in to send challenges.":"Inicia sessão para enviar desafios.");
    const username=$("challengeUsername").value.trim().replace(/^@/,"");
    if (!/^[A-Za-z0-9_]{3,18}$/.test(username)) return toast(uiLanguage==="en-US"?"Enter a valid username.":"Indica um username válido.");
    const {data:target,error:findError}=await supabaseClient.from("profiles").select("id,username").ilike("username",username).maybeSingle();
    if(findError) return toast(findError.message);
    if(!target) return toast(translations[uiLanguage].profileNotFound);
    if(target.id===authUser.id) return toast(translations[uiLanguage].challengeSelf);
    const {error}=await supabaseClient.from("friend_challenges").insert({sender_id:authUser.id,receiver_id:target.id,status:"pending"});
    if(error) return toast(error.code==="23505"?(uiLanguage==="en-US"?"A pending challenge already exists.":"Já existe um desafio pendente.") : error.message);
    await createNotification(target.id,"friend_challenge",{sender_id:authUser.id,username:cachedProfile?.username||authUser.user_metadata?.username||"",display_name:cachedProfile?.display_name||authUser.user_metadata?.display_name||""});
    $("challengeUsername").value="";toast(translations[uiLanguage].challengeSent);loadChallenges();
  }
  async function loadChallenges() {
    const list=$("challengeList"), ranking=$("friendRankingList");
    list.replaceChildren();ranking.replaceChildren();
    if(!authUser||!supabaseClient){list.textContent=uiLanguage==="en-US"?"Sign in to view challenges.":"Inicia sessão para veres os desafios.";ranking.textContent=translations[uiLanguage].friendsEmpty;return;}
    const {data:rows,error}=await supabaseClient.from("friend_challenges")
      .select("id,status,created_at,sender:profiles!friend_challenges_sender_id_fkey(id,username,display_name,avatar),receiver:profiles!friend_challenges_receiver_id_fkey(id,username,display_name,avatar)")
      .or(`sender_id.eq.${authUser.id},receiver_id.eq.${authUser.id}`).order("created_at",{ascending:false}).limit(30);
    if(error){list.textContent=error.message;return;}
    const items=rows||[];
    if(!items.length)list.textContent=translations[uiLanguage].challengeNoItems;
    items.forEach(item=>{
      const incoming=item.receiver?.id===authUser.id;
      const other=incoming?item.sender:item.receiver;
      const row=document.createElement("div");row.className="challenge-row";
      const label=document.createElement("span");label.textContent=`${other?.avatar||"🎮"} ${other?.display_name||other?.username||"Player"} · ${incoming?translations[uiLanguage].challengeIncoming:translations[uiLanguage].challengeOutgoing}`;
      row.append(label);
      if(incoming&&item.status==="pending"){
        const actions=document.createElement("div");actions.className="challenge-actions";
        [["accepted",translations[uiLanguage].acceptChallenge],["declined",translations[uiLanguage].declineChallenge]].forEach(([status,text])=>{
          const btn=document.createElement("button");btn.className="copy-btn";btn.textContent=text;btn.addEventListener("click",()=>updateChallenge(item.id,status));actions.append(btn);
        });row.append(actions);
      }else{const state=document.createElement("small");state.textContent=item.status;row.append(state);}
      list.append(row);
    });
    const friendIds=new Set();
    items.forEach(x=>{if(x.status==="accepted"){friendIds.add(x.sender.id===authUser.id?x.receiver.id:x.sender.id);}});
    if(!friendIds.size){ranking.textContent=translations[uiLanguage].friendsEmpty;return;}
    const {data:cards,error:rankError}=await supabaseClient.from("public_player_cards").select("player_id,username,display_name,avatar,total_points,wins,completed_matches").in("player_id",[authUser.id,...friendIds]);
    if(rankError){ranking.textContent=rankError.message;return;}
    (cards||[]).sort((a,b)=>b.total_points-a.total_points).forEach((p,i)=>{
      const row=document.createElement("div");row.className="friend-rank-row";
      const name=document.createElement("span");name.textContent=`${i+1}. ${p.avatar||"🎮"} ${p.display_name||p.username}`;
      const points=document.createElement("strong");points.textContent=`${p.total_points} ${translations[uiLanguage].pointsLabel}`;
      row.append(name,points);ranking.append(row);
    });
  }
  async function updateChallenge(id,status) {
    const {data:challenge}=await supabaseClient.from("friend_challenges").select("sender_id").eq("id",id).maybeSingle();
    const {error}=await supabaseClient.from("friend_challenges").update({status,responded_at:new Date().toISOString()}).eq("id",id).eq("receiver_id",authUser.id).eq("status","pending");
    if(error)return toast(error.message);
    if(challenge?.sender_id) await createNotification(challenge.sender_id,"challenge_response",{status});
    toast(status==="accepted"?translations[uiLanguage].challengeAccepted:translations[uiLanguage].challengeDeclined);loadChallenges();
  }


  async function createNotification(userId, kind, payload={}) {
    if (!authUser || !supabaseClient || !userId || userId===authUser.id) return;
    const {error}=await supabaseClient.from("notifications").insert({user_id:userId,actor_id:authUser.id,kind,payload});
    if(error) console.warn("Notification could not be created:",error.message);
  }
  function configureRealtime() {
    if (!supabaseClient || !authUser) {
      if (realtimeChannel) supabaseClient?.removeChannel(realtimeChannel);
      realtimeChannel=null; return;
    }
    if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);
    realtimeChannel=supabaseClient.channel(`user-events-${authUser.id}`)
      .on("postgres_changes",{event:"*",schema:"public",table:"notifications",filter:`user_id=eq.${authUser.id}`},()=>{loadNotifications();loadScheduledMatches();loadChallenges();})
      .on("postgres_changes",{event:"*",schema:"public",table:"friend_challenges",filter:`receiver_id=eq.${authUser.id}`},()=>loadChallenges())
      .subscribe();
    loadNotifications(); loadScheduledMatches();
  }
  async function loadNotifications() {
    const target=$("notificationList"); if(!target)return; target.replaceChildren();
    if(!authUser||!supabaseClient){target.textContent=translations[uiLanguage].noNotifications;return;}
    const {data,error}=await supabaseClient.from("notifications").select("id,kind,payload,created_at,read_at").eq("user_id",authUser.id).order("created_at",{ascending:false}).limit(20);
    if(error){target.textContent=error.message;return;}
    if(!data?.length){target.textContent=translations[uiLanguage].noNotifications;return;}
    for(const n of data){
      const row=document.createElement("div");row.className="notification-row";
      const text=document.createElement("span");
      const actor=n.payload?.display_name||n.payload?.username||"Jogador";
      const label=n.kind==="room_invite"?`${actor} ${translations[uiLanguage].notificationRoom} (${n.payload?.room_code||""})`:n.kind==="friend_challenge"?`${actor} ${translations[uiLanguage].notificationChallenge}`:n.kind==="scheduled_match"?`${actor} ${translations[uiLanguage].notificationSchedule}`:`${actor}: ${n.payload?.status||""}`;
      text.textContent=label;row.append(text);
      if(n.kind==="room_invite"&&n.payload?.room_code){
        const btn=document.createElement("button");btn.className="copy-btn";btn.textContent=translations[uiLanguage].openRoom;
        btn.addEventListener("click",()=>{ $("roomCode").value=n.payload.room_code; $("joinName").value=cachedProfile?.display_name||authUser.user_metadata?.display_name||""; window.scrollTo({top:0,behavior:"smooth"}); $("joinBtn").focus();});
        row.append(btn);
      }
      if(!n.read_at){
        const btn=document.createElement("button");btn.className="copy-btn";btn.textContent="✓";
        btn.addEventListener("click",async()=>{await supabaseClient.from("notifications").update({read_at:new Date().toISOString()}).eq("id",n.id);loadNotifications();});
        row.append(btn);
      }
      target.append(row);
    }
  }
  async function inviteFriendsToRoom() {
    if(!authUser||!currentRoom?.code)return toast(uiLanguage==="en-US"?"Sign in to invite friends.":"Inicia sessão para convidar amigos.");
    const {data:links,error}=await supabaseClient.from("friend_challenges").select("sender_id,receiver_id").eq("status","accepted").or(`sender_id.eq.${authUser.id},receiver_id.eq.${authUser.id}`);
    if(error)return toast(error.message);
    const ids=[...new Set((links||[]).map(x=>x.sender_id===authUser.id?x.receiver_id:x.sender_id))];
    if(!ids.length)return toast(uiLanguage==="en-US"?"Accept a friend challenge first.":"Primeiro adiciona amigos aceitando um desafio.");
    const profileName=cachedProfile?.display_name||authUser.user_metadata?.display_name||"Um amigo";
    await Promise.all(ids.map(id=>createNotification(id,"room_invite",{room_code:currentRoom.code,display_name:profileName,join_url:`${location.origin}${location.pathname}?room=${currentRoom.code}`})));
    toast(translations[uiLanguage].roomInviteSent);
  }
  async function scheduleMatch() {
    if(!authUser)return toast(uiLanguage==="en-US"?"Sign in to schedule a match.":"Inicia sessão para agendar uma partida.");
    const username=$("scheduleFriend").value.trim().replace(/^@/,"");
    const when=$("scheduleWhen").value;
    if(!/^[A-Za-z0-9_]{3,18}$/.test(username)||!when)return toast(uiLanguage==="en-US"?"Enter a username and date/time.":"Indica o username e a data/hora.");
    const scheduledAt=new Date(when);
    if(Number.isNaN(scheduledAt.getTime())||scheduledAt.getTime()<Date.now()+5*60*1000)return toast(uiLanguage==="en-US"?"Choose a time at least 5 minutes from now.":"Escolhe um horário pelo menos 5 minutos à frente.");
    const {data:friend,error:findError}=await supabaseClient.from("profiles").select("id").ilike("username",username).maybeSingle();
    if(findError)return toast(findError.message);if(!friend)return toast(translations[uiLanguage].profileNotFound);if(friend.id===authUser.id)return toast(translations[uiLanguage].challengeSelf);
    const {data:match,error}=await supabaseClient.from("scheduled_matches").insert({host_id:authUser.id,invitee_id:friend.id,scheduled_at:scheduledAt.toISOString(),language:selectedRoomLanguage,max_rounds:selectedRounds,visibility:selectedVisibility}).select("id").single();
    if(error)return toast(error.message);
    await createNotification(friend.id,"scheduled_match",{scheduled_match_id:match.id,scheduled_at:scheduledAt.toISOString(),display_name:cachedProfile?.display_name||authUser.user_metadata?.display_name||""});
    $("scheduleFriend").value="";$("scheduleWhen").value="";toast(translations[uiLanguage].scheduleCreated);loadScheduledMatches();
  }
  async function loadScheduledMatches() {
    const target=$("scheduledList");if(!target)return;target.replaceChildren();
    if(!authUser||!supabaseClient){target.textContent=translations[uiLanguage].noScheduled;return;}
    const {data,error}=await supabaseClient.from("scheduled_matches").select("id,status,scheduled_at,language,max_rounds,host_id,invitee_id,host:profiles!scheduled_matches_host_id_fkey(username,display_name),invitee:profiles!scheduled_matches_invitee_id_fkey(username,display_name)").or(`host_id.eq.${authUser.id},invitee_id.eq.${authUser.id}`).gte("scheduled_at",new Date(Date.now()-86400000).toISOString()).order("scheduled_at").limit(20);
    if(error){target.textContent=error.message;return;}
    if(!data?.length){target.textContent=translations[uiLanguage].noScheduled;return;}
    data.forEach(item=>{
      const incoming=item.invitee_id===authUser.id,other=incoming?item.host:item.invitee;
      const row=document.createElement("div");row.className="notification-row";
      const info=document.createElement("span");info.textContent=`${new Date(item.scheduled_at).toLocaleString(uiLanguage)} · ${other?.display_name||other?.username||"Jogador"} · ${item.status}`;row.append(info);
      if(incoming&&item.status==="invited"){
        [["accepted",translations[uiLanguage].acceptSchedule],["declined",translations[uiLanguage].declineSchedule]].forEach(([status,label])=>{const btn=document.createElement("button");btn.className="copy-btn";btn.textContent=label;btn.addEventListener("click",async()=>{const {error}=await supabaseClient.from("scheduled_matches").update({status}).eq("id",item.id).eq("invitee_id",authUser.id);if(error)return toast(error.message);await createNotification(item.host_id,"schedule_response",{status});toast(status==="accepted"?translations[uiLanguage].scheduleAccepted:translations[uiLanguage].scheduleDeclined);loadScheduledMatches();});row.append(btn);});
      }
      target.append(row);
    });
  }

  async function loadWeeklyLeaderboard() {
    const list = $("leaderboardList");
    if (!supabaseClient) {
      list.textContent = uiLanguage === "en-US" ? "Connect Supabase to load the leaderboard." : "Liga o Supabase para carregar o ranking.";
      return;
    }
    list.textContent = uiLanguage === "en-US" ? "Loading…" : "A carregar…";
    const { data, error } = await supabaseClient.from("weekly_leaderboard")
      .select("week_start,player_id,username,display_name,avatar,points,completed_matches")
      .order("week_start", { ascending: false }).order("points", { ascending: false }).limit(200);
    if (error) {
      list.textContent = error.message;
      return;
    }
    const weeks = [...new Set((data || []).map(row => row.week_start))];
    const select = $("leaderboardWeek");
    const previous = select.value;
    select.replaceChildren();
    weeks.forEach(week => {
      const option = document.createElement("option"); option.value = week;
      option.textContent = new Date(`${week}T00:00:00Z`).toLocaleDateString(uiLanguage, { year:"numeric", month:"long", day:"numeric", timeZone:"UTC" });
      select.append(option);
    });
    if (previous && weeks.includes(previous)) select.value = previous;
    const chosen = select.value || weeks[0];
    const rows = (data || []).filter(row => row.week_start === chosen).sort((a,b) => Number(b.points)-Number(a.points));
    list.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("p"); empty.className = "tiny-note"; empty.textContent = translations[uiLanguage].noRanking; list.append(empty); return;
    }
    rows.slice(0,20).forEach((row,index) => {
      const item = document.createElement("div"); item.className = "leaderboard-row";
      const rank = document.createElement("strong"); rank.className = "leaderboard-rank"; rank.textContent = `#${index+1}`;
      const avatar = document.createElement("span"); avatar.className = "leaderboard-avatar"; avatar.textContent = row.avatar || "🎮";
      const nameWrap = document.createElement("div"); nameWrap.className = "leaderboard-name";
      const name = document.createElement("strong"); name.textContent = row.display_name || row.username;
      const meta = document.createElement("small"); meta.textContent = `${row.completed_matches} ${translations[uiLanguage].matchesLabel}`;
      nameWrap.append(name,meta);
      const points = document.createElement("strong"); points.className = "points"; points.textContent = `${row.points} ${translations[uiLanguage].pointsLabel}`;
      item.append(rank,avatar,nameWrap,points); list.append(item);
    });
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
  $("inviteFriendsBtn").addEventListener("click", inviteFriendsToRoom);
  $("sendChallengeBtn").addEventListener("click", sendFriendChallenge);
  $("scheduleBtn").addEventListener("click", scheduleMatch);
  const invitedRoom = new URLSearchParams(location.search).get("room");
  if (invitedRoom && /^[A-Z0-9]{6}$/.test(invitedRoom.toUpperCase())) $("roomCode").value=invitedRoom.toUpperCase();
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
  document.querySelectorAll("[data-ui-lang]").forEach(btn => btn.addEventListener("click", () => { applyUiLanguage(btn.dataset.uiLang); loadWeeklyLeaderboard(); loadChallenges(); loadNotifications(); loadScheduledMatches(); if (authUser) loadProfile(); }));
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
    $("authModal").classList.remove("hidden");
    if (authUser) loadProfile(); else $("authEmail").focus();
  });
  $("authCloseBtn").addEventListener("click", () => $("authModal").classList.add("hidden"));
  $("saveProfileBtn").addEventListener("click", saveProfile);
  document.querySelectorAll("[data-theme]").forEach(btn=>btn.addEventListener("click",()=>{selectedProfileTheme=btn.dataset.theme;selectOption("[data-theme]","theme",selectedProfileTheme);}));
  $("shareProfileBtn").addEventListener("click",async()=>{const username=cachedProfile?.username||$("profileUsername").value.trim();if(!username)return toast(uiLanguage==="en-US"?"Save your username first.":"Guarda primeiro o teu username.");const link=`${location.origin}${location.pathname}?player=${encodeURIComponent(username)}`;try{await navigator.clipboard.writeText(link);toast(translations[uiLanguage].profileLinkCopied);}catch{toast(link);}});
  $("findProfileBtn").addEventListener("click",findPublicProfile);
  $("publicProfileUsername").addEventListener("keydown",e=>{if(e.key==="Enter")findPublicProfile();});
  $("comparePlayerBtn").addEventListener("click",comparePlayers);
  $("compareUsername").addEventListener("keydown",e=>{if(e.key==="Enter")comparePlayers();});
  document.querySelectorAll("[data-avatar]").forEach(btn => btn.addEventListener("click", () => {
    profileAvatar = btn.dataset.avatar;
    document.querySelectorAll("[data-avatar]").forEach(b => b.classList.toggle("selected", b === btn));
  }));
  $("refreshLeaderboardBtn").addEventListener("click", loadWeeklyLeaderboard);
  $("leaderboardWeek").addEventListener("change", loadWeeklyLeaderboard);
  $("authModal").addEventListener("click", event => { if (event.target === $("authModal")) $("authModal").classList.add("hidden"); });
  applyUiLanguage("pt-BR");
  loadWeeklyLeaderboard();
  initAuth();
  loadChallenges();
  const sharedUsername=new URLSearchParams(location.search).get("player");
  if(sharedUsername){$("publicProfileUsername").value=sharedUsername;findPublicProfile();}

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
