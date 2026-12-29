# Adedanha Party 4.0 — Multiplayer

Jogo de Adedanha em tempo real com HTML, CSS, JavaScript e WebSockets, preparado para Netlify Server.

## Funcionalidades

- Criar sala como anfitrião e entrar por código de 6 caracteres.
- Até 24 jogadores por sala nesta configuração inicial.
- Estado da sala sincronizado por WebSocket.
- Letras A–Z sem repetição até esgotar o alfabeto.
- Rondas de 90 segundos, entrega de respostas e botão STOP.
- Classificação por pontos: 10 para resposta única, 5 para resposta repetida e 0 para campo vazio.
- Histórico de pontos acumulados por jogador.
- Reconexão básica com token de sessão após refresh ou perda temporária de ligação.
- Interface responsiva em português.

## Requisitos

- Node.js 24 ou superior (obrigatório para Netlify Server).
- Conta Netlify com acesso ao **Netlify Server**. Atualmente a funcionalidade está em Early Access e pode exigir um plano com créditos.

## Executar localmente

```bash
npm install
npx netlify dev  # CLI 27.17.0 ou superior
```

Abre o endereço local indicado pelo Netlify CLI. Para testar multiplayer, abre várias janelas/anónimas ou dispositivos usando o mesmo endereço.

## Publicar no Netlify

1. Cria um repositório Git e envia todo o conteúdo desta pasta.
2. No Netlify, escolhe **Add new project → Import an existing project** e liga o repositório.
3. Build command: deixa vazio.
4. Publish directory: `public`.
5. Confirma que o projeto tem acesso ao **Netlify Server** e faz o deploy.
6. Abre o URL publicado em vários dispositivos e testa criar/entrar numa sala.

O servidor WebSocket fica em `/ws`. O frontend escolhe automaticamente `ws://` em desenvolvimento e `wss://` em HTTPS.

## Estrutura

```text
adedanha-multiplayer/
├── netlify/
│   └── server/
│       └── index.mjs
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── netlify.toml
└── package.json
```

## Importante: escala e persistência

Esta versão é um MVP funcional e mantém as salas em memória no processo do servidor. É adequada para validar o jogo e jogar em pequena escala numa única instância.

- As salas desaparecem se o servidor reiniciar ou for substituído.
- Em configurações com várias instâncias, os jogadores de uma mesma sala podem ser encaminhados para processos diferentes. Para escalar de verdade, é necessário trocar o estado em memória por um armazenamento partilhado (por exemplo, Netlify Database/Postgres) e coordenar eventos entre instâncias com um mecanismo pub/sub.
- O Netlify Server está em Early Access e os limites de instâncias, conexões e duração de WebSocket dependem do plano e podem mudar. O cliente já tenta reconectar, mas a ronda em curso pode ser perdida num reinício.
- O limite de 24 jogadores é uma regra da aplicação, não uma garantia de capacidade da infraestrutura.

## Regras de pontuação desta versão

A pontuação é calculada automaticamente pelo servidor:
- 10 pontos: resposta preenchida e única naquela categoria.
- 5 pontos: resposta preenchida mas repetida por outro jogador.
- 0 pontos: resposta vazia.

O jogo não faz validação semântica das palavras; os jogadores devem combinar previamente as regras de aceitação das respostas.


## Novidades da versão 3.0

- Bónus de velocidade: +5 pontos para o primeiro jogador cuja entrega é registada pelo servidor.
- Bónus da palavra mais comprida: +5 pontos por categoria; todos os empatados no maior comprimento recebem o bónus.
- Fase de votação anónima para respostas que não constam do léxico.
- Resposta desconhecida repetida por mais de um participante é aceite automaticamente.
- Em empate, o voto do anfitrião desempata; se o anfitrião for autor da resposta, ela é rejeitada.
- O anfitrião pode finalizar a jogatina e todos veem a classificação final.
- Convidados podem sair da sala através do botão no topo.

### Notas de regras e limitações

- A votação tem um limite de 60 segundos. Se não houver maioria, aplica-se a regra de empate descrita acima.
- O voto é secreto durante a votação: os participantes veem a palavra, a categoria e a quantidade de votos, mas não os autores nem a distribuição SIM/NÃO.
- O bónus de velocidade é atribuído ao primeiro envio aceite pelo servidor, incluindo STOP.
- O léxico continua a ser uma lista inicial e não contém 500 mil palavras. Termos desconhecidos passam por votação.
- O estado das salas continua em memória do processo Netlify Server. Um reinício pode perder salas e pontuações; esta versão não inclui persistência externa.
- O servidor mantém o limite de 24 participantes por sala.


## Correção 3.0.1 — controlos e votação

- Corrigida a ausência dos elementos HTML da vista de votação e do ecrã de fim de jogo.
- Adicionados os botões globais de host/convidado no cabeçalho.
- Corrigidos os listeners que apontavam para IDs inexistentes e interrompiam a execução do JavaScript.
- O convidado pode sair e regressar ao ecrã inicial; o host pode finalizar a partida para todos.
- Validação de sintaxe JavaScript executada com `node --check`.


## v4.0 — Supabase foundation (increment 1)

This increment establishes the persistent data model for authenticated player profiles,
completed matches, historical weekly rankings, rounds, answers, and the community lexicon.
The existing v3.0.1 WebSocket gameplay remains in place for this first migration.

### Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and execute `supabase/migrations/202612290001_initial_schema.sql`.
3. Copy `.env.example` to `.env` for local server configuration and fill in the project values.
4. Configure the same variables in Netlify site environment variables.
5. Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only. Never put it in `public/`, HTML,
   browser JavaScript, or a public environment variable.

### Data model

- `profiles`: permanent account profile, unique username, display name, emoji avatar and language.
- `matches` / `match_players`: public and private games, with completed games retained for history.
- `match_rounds` / `round_answers`: per-round data and answer scoring.
- `weekly_leaderboard`: historical UTC weekly aggregation over completed matches only.
- `lexicon_entries` / `lexicon_game_approvals`: language-specific official/community lexicon and
  one approval record per distinct match.

### Important implementation boundary

The SQL schema is the first v4 increment; it does not yet switch the live WebSocket game flow
to database persistence or enable sign-up/login in the UI. Those are the next integration steps.
The existing in-memory room state still resets when the Netlify Server process restarts.


## v4.0 — Incremento 2: autenticação Supabase

### O que foi acrescentado

- Registo gratuito com e-mail, palavra-passe, username e nome público.
- Login e logout com Supabase Auth.
- Recuperação de palavra-passe por e-mail.
- Recuperação da sessão de autenticação após atualizar a página.
- O frontend obtém a configuração pública através de `GET /config`; as chaves não ficam hardcoded no JavaScript.
- Ao criar/entrar numa sala com conta, o browser envia o access token e o servidor valida-o diretamente com Supabase Auth (`/auth/v1/user`).
- O servidor usa o nome público associado à conta autenticada, em vez de confiar no nome enviado pelo browser.
- O modo convidado continua disponível para experimentar o jogo.

### Configuração no Supabase e Netlify

1. No Supabase, executa também a migração `202612290001_initial_schema.sql` se ainda não o fizeste.
2. Em **Authentication → URL Configuration**, adiciona o URL do site Netlify à lista de URLs permitidos.
3. Em **Authentication → Providers → Email**, configura a confirmação de e-mail conforme preferires.
4. Em **Project Settings → API**, copia Project URL e anon/public key.
5. No Netlify, configura `SUPABASE_URL` e `SUPABASE_ANON_KEY` nas variáveis de ambiente do servidor e faz novo deploy.
6. Não coloques `SUPABASE_SERVICE_ROLE_KEY` no frontend. Nesta fase a autenticação usa apenas a anon key no cliente e a validação do token no servidor.

### Limites desta entrega

- A autenticação já identifica o utilizador no servidor, mas os resultados das partidas ainda não são gravados em `matches` e `match_players`.
- A sala e o estado das rondas continuam em memória.
- O modo convidado ainda não tem uma opção explícita de visibilidade pública/privada; o convite por código continua a funcionar como antes.
- O ranking semanal ainda não recebe pontuações. Isso será implementado quando ligarmos o ciclo de vida da partida ao PostgreSQL.
- A recuperação envia o e-mail do Supabase; a página dedicada para definir uma nova palavra-passe após abrir o link será refinada na integração seguinte.


## v4.0 — Incremento 3: persistência de partidas e ranking semanal

### O que foi acrescentado

- Criação de registos em `matches` quando uma sala é criada.
- Registo de jogadores autenticados em `match_players`; convidados não são inseridos nesta tabela.
- Registo de cada ronda em `match_rounds`.
- Persistência das respostas e pontuações por categoria em `round_answers`.
- Fecho da partida com estado `completed` quando existe pelo menos uma ronda; uma sala terminada sem rondas fica `cancelled`.
- A view `weekly_leaderboard` passa a agregar os resultados persistidos de partidas concluídas, públicas ou privadas.
- Escolha do limite de rondas (5, 10, 15 ou 26) e da visibilidade (pública ou privada) ao criar a sala.
- Ao atingir o limite de rondas, a partida termina automaticamente.
- Se o anfitrião terminar durante uma ronda ou votação, o servidor fecha e pontua a ronda antes de concluir a partida.

### Novas variáveis obrigatórias no Netlify

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — usada exclusivamente no servidor para persistir dados.

### Importante

- Executa a migração inicial `202612290001_initial_schema.sql` antes de publicar esta versão.
- O servidor usa a chave service role apenas em `netlify/server/index.mjs`; nunca a exponhas no browser.
- A persistência é best-effort nesta entrega: falhas são registadas nos logs do servidor e não interrompem a partida. Antes de abrir ao público, devemos acrescentar monitorização/reconciliação de falhas de escrita.
- O estado em tempo real das salas ainda reside em memória no processo Netlify. A base de dados guarda o histórico, mas não permite ainda recuperar uma sala ativa após reinício ou coordenar múltiplas instâncias WebSocket.
- As partidas públicas ficam classificadas como públicas na base de dados, mas o sistema de descoberta/listagem pública de salas ainda não está implementado; a entrada continua por código.
- A view semanal usa semanas UTC e conserva as semanas anteriores.


## Incremento 4 — idiomas e léxico comunitário

- Cada sala escolhe o idioma na criação: Português (Brasil/Portugal) ou English (US). O idioma fica fixo para todos os jogadores daquela sala.
- O léxico português continua a aceitar palavras PT-BR e PT-PT no mesmo conjunto; o inglês usa `public/lexicon-en-US.json`, separado.
- Palavras desconhecidas aceites automaticamente por repetição entre jogadores ou por votação ficam registadas como candidatas comunitárias.
- Ao concluir uma partida, cada palavra/categoria é contabilizada no máximo uma vez nessa partida. Apenas partidas concluídas contam.
- A migração `202612290004_community_lexicon.sql` promove uma entrada para `community` após aprovação em 10 partidas concluídas distintas e regista a promoção em `lexicon_promotion_history`.
- O léxico comunitário promovido é carregado pelo servidor na criação de novas salas. Não substitui entradas `official`.

Aplicar as migrações em ordem: `202612290001_initial_schema.sql` e, depois, `202612290004_community_lexicon.sql` (além das migrações intermédias já existentes no teu projeto, se aplicável).


## Incremento 5 — perfil e ranking semanal

- O popup de conta também permite editar username, nome público e avatar (emoji).
- O perfil mostra pontos acumulados e data de criação.
- A página inicial mostra o ranking semanal global, com seleção de semanas históricas.
- O ranking usa `weekly_leaderboard`: apenas partidas concluídas; públicas e privadas têm o mesmo peso; convidados não entram.
- A migração `202612290005_profile_leaderboard.sql` soma pontos acumulados uma única vez quando o registo do jogador passa a concluído.
- Aplicar esta migração depois das migrações anteriores. O frontend consulta o Supabase com a chave pública; as atualizações de perfil são protegidas por RLS.


## Incremento 6 — histórico e conquistas

- O perfil apresenta estatísticas: partidas concluídas, vitórias e melhor pontuação.
- Histórico com data, tipo de partida, rondas, pontuação e colocação.
- Conquistas calculadas a partir do histórico: primeira partida, 5/10 partidas, primeira vitória, 5 vitórias e 1.000 pontos acumulados.
- A view `player_match_history` considera apenas partidas concluídas e calcula a colocação por partida. Não é necessário armazenar conquistas individualmente: são derivadas de resultados persistidos.
- Aplicar `202612290006_match_history_achievements.sql` depois das migrações anteriores.


## Incremento 7 — personalização e experiência social

- 22 avatares emoji e 4 temas de cartão (violeta, sol, menta e rosa).
- Link público de perfil partilhável através de `?player=username`.
- Pesquisa de perfis por username.
- Comparação de pontos, partidas concluídas, vitórias e melhor pontuação com outro jogador (requer login).
- A view `public_player_cards` disponibiliza apenas campos de apresentação e estatísticas agregadas, sem e-mail, códigos de sala ou histórico detalhado.
- Aplicar `202612290007_social_profiles.sql` depois das migrações anteriores.


## Incremento 8 — desafios e competição entre amigos

- Jogadores autenticados podem enviar desafios por username.
- O destinatário recebe o desafio na área Comunidade e pode aceitar ou recusar.
- Desafios pendentes duplicados entre o mesmo par são bloqueados por índice único.
- A aceitação cria a relação social para o ranking entre amigos; os pontos são obtidos do cartão público agregado.
- O fluxo de desafio não cria automaticamente uma sala nem envia notificações push/e-mail: após aceitar, os jogadores combinam a sala pelo código. Notificações em tempo real ficam para uma etapa posterior.
- Aplicar `202612290008_friend_challenges.sql` depois das migrações anteriores.


## v4.0 — Incremento 9: convites, notificações em tempo real e partidas agendadas

### Incluído
- Ao enviar um desafio, o destinatário recebe uma notificação persistente.
- A resposta a um desafio também gera uma notificação para quem o enviou.
- O Supabase Realtime acompanha notificações, desafios recebidos e atualizações das partidas agendadas.
- Na sala, um jogador autenticado pode enviar convites aos amigos com relação aceite. O convite inclui o código da sala; o destinatário pode preencher o código e entrar.
- É possível agendar uma partida com um amigo, definindo data/hora local, idioma, número de rondas e visibilidade.
- O destinatário pode aceitar ou recusar o agendamento. As partidas agendadas aparecem na lista dos participantes.

### Aplicação da migração
Executa `supabase/migrations/202612290009_realtime_scheduling.sql` no SQL Editor do Supabase, depois das migrações anteriores.

Confirma em **Database → Replication** que `notifications`, `friend_challenges` e `scheduled_matches` estão incluídas na publicação `supabase_realtime`. A migração tenta adicioná-las automaticamente quando a publicação existe; confirma no painel após executar.

### Limites desta entrega
- O convite de sala é uma notificação in-app com código; não envia e-mail, push notification ou SMS.
- O link/código abre o formulário de entrada, mas o utilizador ainda confirma a entrada no botão.
- O agendamento regista o compromisso e a resposta; não inicia automaticamente uma sala na hora marcada, não cria lembretes push e não sincroniza com calendários externos.
- A hora é convertida do fuso horário local do navegador para UTC no armazenamento.
- O estado das salas continua em memória no Netlify Server. Um reinício pode perder uma sala, mesmo que o convite ou o agendamento permaneça na base de dados.
- As notificações e o Realtime dependem de Supabase configurado, migrações aplicadas e sessão autenticada.


---

## Open Source e participação

O Adedanha Party é um projeto open source comunitário, atualmente sem finalidade
comercial. Não é vendido como produto nem oferece, nesta versão, funcionalidades
pagas. Se este modelo mudar no futuro, a documentação e a elegibilidade para
programas de apoio serão revistas.

- **Licença:** [MIT](LICENSE), aprovada pela Open Source Initiative (OSI).
- **Código de Conduta:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), na raiz do repositório.
- **Atribuição Netlify:** a página principal inclui a indicação “This site is powered by Netlify” com ligação para https://www.netlify.com/.

A licença MIT permite utilização, modificação e redistribuição do código, incluindo
uso comercial por terceiros, desde que os avisos de copyright e licença sejam
mantidos. A declaração de projeto não comercial descreve a intenção atual dos
responsáveis pelo Adedanha Party; não altera os termos da licença MIT.

## Checklist para publicação e avaliação pela Netlify

1. Publicar o repositório através de **Netlify → Add new project → Import an existing project**.
2. Confirmar que o build usa `public` como publish directory e que o Netlify Server está disponível para o projeto.
3. Configurar no ambiente do servidor as variáveis `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`.
4. Aplicar todas as migrações SQL existentes em `supabase/migrations/`, pela ordem cronológica.
5. Configurar os URLs de autenticação permitidos no Supabase para o domínio Netlify publicado.
6. Testar criação e entrada numa sala em dois browsers/dispositivos, autenticação, ranking, desafios e notificações.
7. Copiar o endereço público `https://<nome-do-site>.netlify.app` e enviá-lo como resposta à equipa do programa Open Source.

**Nota de segurança:** nunca publicar o ficheiro `.env`, a chave `SUPABASE_SERVICE_ROLE_KEY` ou outras credenciais. O ficheiro `.env.example` contém apenas nomes e valores de exemplo.
