# Caos na Sala: plano de implementação

> Execução nativa, tarefa por tarefa (superpowers:executing-plans).

**Objetivo:** jogo de festa em um celular, 4 a 10 pessoas, 4 minijogos.
**Arquitetura:** `jogos/caos-na-sala/index.html` com três scripts: `cartas` (baralhos), `regras` (funções puras, sem DOM) e a tela. Os testes extraem `cartas` e `regras` do HTML.
**Tecnologia:** HTML, CSS e JavaScript puros; fonte embutida; `node --test`; Playwright.
**Spec:** `docs/superpowers/specs/2027-01-01-caos-na-sala-design.md`

## Foco de revisão
- Celular bloqueado ou app trocado no meio do cronômetro: o tempo pausa.
- Página recarregada no meio da rodada: volta ao início dela, com placar intacto e carta nova.
- Nomes repetidos, vazios ou com `<`, `&`: recusados ou mostrados como texto.
- Toque longo na carta do impostor: sem menu nem seleção, e a palavra some ao soltar.
- Armazenamento bloqueado: o jogo funciona, só não lembra depois.

## Tarefa 1: regras e cartas
Interfaces (jogadores são índices de 0 a n-1; `rng` devolve [0,1)):
- `validarNomes(nomes) -> {ok, erro, nomes}`
- `montarOrdem(total, rng) -> string[]`, blocos de 4 sem repetição seguida
- `sacar(base, familia, usados, rng) -> {carta, usados}`
- `duracaoBomba(n, rng) -> segundos`; `sortearImpostores(n, rng) -> number[]`
- `pontosBomba(n, quem)`, `pontosImpostor(n, impostores, votado|null)`, `pontosMimica(n, mimico, acertos[])`, `pontosProvavel(n, acertaram[])` -> `number[]`
- `classificar(pontos) -> [{i, pts, lugar}]`

- [x] Testes com os valores da spec, baralho sem repetição e quantidade mínima de cartas; ver falhar; implementar; ver passar.

## Tarefa 2: telas
- [x] Início, jogadores, cartas da família, sorteio, quatro minijogos, mico, placar com correção, pódio.
- [x] Playwright: partidas completas com 4, 7 e 10 pessoas em tela de 360 e 390 px, sem erro de console nem rolagem lateral; casos do foco de revisão.

## Tarefa 3: entrega
- [x] Olhar as telas, publicar o link privado, enviar ao repositório.
