# Adedanha Party — versão 2.0

Jogo multiplayer de Adedanha/Stop em HTML, CSS e JavaScript, preparado para Netlify Server e WebSockets.

## Novidades da versão 2.0

- Validação da letra inicial no servidor (ignora maiúsculas, minúsculas e acentos).
- Validação lexical por categoria com um léxico local PT-BR + PT-PT.
- Comparação de respostas através de uma forma canónica: por exemplo, `Juliana` e `Juliane` são agrupadas pela equivalência configurada.
- Resultados mostram estados: válida, letra incorreta, revisão ou em branco.
- Pontuação: 10 pontos para resposta válida e única; 5 para resposta válida repetida; 0 para inválida, em branco ou pendente de revisão.
- O servidor é a autoridade da validação e da pontuação.

## Limitação importante do léxico

O ficheiro `public/lexicon.json` é uma **base inicial curada e expansível**, não contém 500.000 palavras. Não seria correto afirmar que existe um dicionário de 500 mil palavras nesta versão. Respostas que começam pela letra certa mas não constam do léxico ficam como **Revisão**, em vez de serem declaradas inexistentes. Assim evitamos rejeitar regionalismos, nomes próprios ou palavras válidas que ainda não foram adicionadas.

Para ampliar o vocabulário, acrescenta palavras aos arrays de cada categoria e equivalências ao objeto `aliases`. As equivalências são aplicadas apenas na comparação de respostas da mesma categoria; sinónimos comuns não são automaticamente tratados como a mesma resposta.

## Executar localmente

Requisitos: Node.js 24+.

```bash
npm install
npm run dev
```

Abre o endereço local apresentado pelo Netlify CLI.

## Publicar

Publica este projeto através de um repositório Git ligado ao Netlify. Mantém `netlify/server/index.mjs` no caminho indicado: o backend usa Netlify Server e WebSockets. A funcionalidade Netlify Server está em Early Access e requer versões compatíveis do Netlify CLI e Node.js.

## Estrutura

```text
adedanha-party-v2/
├── netlify/
│   └── server/
│       └── index.mjs
├── public/
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   └── lexicon.json
├── netlify.toml
├── package.json
└── README.md
```

## Nota sobre persistência

Tal como no MVP anterior, as salas e pontuações vivem em memória no processo do servidor. Um reinício do processo perde as salas; múltiplas instâncias não partilham estado. Para produção com escala, será necessário armazenamento partilhado e coordenação em tempo real.
