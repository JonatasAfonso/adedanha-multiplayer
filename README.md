# Adedanha Party — Multiplayer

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
