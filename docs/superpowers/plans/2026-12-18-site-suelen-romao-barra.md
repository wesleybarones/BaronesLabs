# Site Studio Suelen Romão Barra — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page de uma página para o Studio Suelen Romão Barra, levando a agendar pelo WhatsApp.

**Architecture:** Site estático: `index.html` + `styles.css` + `main.js`, mídia otimizada em `assets/`. O conteúdo do menu fica em `menu.js` (dados) e é renderizado por `main.js`, para editar preços sem mexer no HTML. Testes com Playwright (já instalado) num script Node.

**Tech Stack:** HTML/CSS/JS puro, Google Fonts (Instrument Serif + Inter), ffmpeg e Pillow para mídia, Playwright para testes.

**Spec:** `docs/superpowers/specs/2026-12-18-site-suelen-romao-barra-design.md`

## Global Constraints
- Todo o texto em português do Brasil.
- WhatsApp: `https://api.whatsapp.com/send?phone=5521971094507&text=Ol%C3%A1!%20Quero%20agendar%20um%20hor%C3%A1rio.`
- Endereço exibido: "Av. Olegário Maciel, 75 — Sala 203 · Barra da Tijuca, Rio de Janeiro" (pendente de confirmação; um único lugar no código: constante `ADDRESS` em `menu.js`).
- Dias: "Segunda, Quarta, Sexta e Sábado".
- Cores: escuro `#0B0A09`, bege `#F4ECE3`, cobre `#B87346`, cobre claro `#E9B48A`.
- Vídeo de fundo do topo ≤ 2,5 MB cada, sem áudio; demais vídeos 720p H.264 com `preload="none"` e capa (poster).
- Nenhuma foto pessoal/de família (slides 4 e 5 do post DVj5er-D0y3).
- Funciona em 375 px de largura sem rolagem horizontal.

## Review Focus
- Celular estreito (375 px): nada transborda na horizontal → teste `no horizontal overflow at 375px`.
- Usuário com `prefers-reduced-motion`: vídeo de fundo e faixa rolando param → teste `reduced motion pauses hero video`.
- Vídeo não carrega/autoplay bloqueado: o topo continua legível com o poster → `poster` obrigatório no `<video>` do topo, checado no teste `hero video has poster`.
- Abrir vídeo com som e fechar: só um vídeo toca por vez; fechar pausa → teste `reel modal plays one and pauses on close`.
- Teclado: categorias do menu abrem com Enter/Espaço (são `<button>` com `aria-expanded`) → teste `menu category toggles aria-expanded`.

---

### Task 1: Mídia otimizada

**Files:**
- Create: `suelen-romao/tools/build-media.sh`, `suelen-romao/assets/img/*.webp`, `suelen-romao/assets/video/*.mp4`, `suelen-romao/assets/video/*-poster.webp`

**Interfaces:**
- Produces (nomes usados no HTML):
  - Topo: `video/hero-1.mp4` (de DgyEGR0JRTv_7), `video/hero-2.mp4` (DgyEGR0JRTv_9), `hero-1-poster.webp`
  - Sobre: `video/historia.mp4` (DNoVfyvyCRU_0), `img/suelen-retrato.webp` (recorte de DVj5er-D0y3_0, só a Suelen), `img/suelen-sorriso.webp` (DVj5er-D0y3_6)
  - Reels: `video/reacao.mp4` (Dgp7NJWucCZ), `video/gestante.mp4` (DgupTxIRKoQ), `video/renovada.mp4` (DgvY7UdzlTT), `video/luz.mp4` (Dfs1Oi8TbQ_), cada um com `-poster.webp`
  - Como chegar: `video/como-chegar.mp4` (DQEeh2ujILu), `video/caminho.mp4` (Dg8qpzfC4WF)
  - Galeria: `img/resultado-1..8.webp` de Dg56FpETsrg, Dg7_zcuvvLj, DgpY1vjmJ7h_0, DgpY1vjmJ7h_1, DgyEGR0JRTv_0, DgyEGR0JRTv_2, DgyEGR0JRTv_6, Dg8qpzfC4WF (capa). Fora: Dgh4jn0x7gN (arte de aniversário)
  - Espaço: `img/espaco-salao.webp` (foto da pág. 1 do PDF), `img/espaco-lavatorio.webp` (DQEeh2ujILu capa)
  - Marca: `img/og.jpg` 1200×630

- [ ] **Step 1:** Escrever `build-media.sh` que lê de `$SRC` (pasta dos downloads) e gera os arquivos acima: fotos → WebP q=80, lado maior 1400 px; vídeos de fundo → `-an -crf 30 -vf scale=540:-2`, demais → `-crf 27 -vf scale=720:-2 -movflags +faststart`; posters = primeiro quadro em WebP.
- [ ] **Step 2:** Rodar e verificar: `du -h assets/video/hero-*.mp4` ≤ 2,5 MB cada; `ffprobe` de `hero-1.mp4` sem stream de áudio.
- [ ] **Step 3:** Commit `suelen-romao/assets suelen-romao/tools`.

### Task 2: Estrutura, estilo e conteúdo

**Files:**
- Create: `suelen-romao/index.html`, `suelen-romao/styles.css`, `suelen-romao/menu.js`, `suelen-romao/main.js`, `suelen-romao/tests/site.test.mjs`, `suelen-romao/vercel.json`

**Interfaces:**
- `menu.js` define `window.SR = { ADDRESS, DAYS, WHATSAPP, MENU }`, onde `MENU: Array<{ id, title, brands?, items: Array<{ name, price }>, notes?: string[], featured?: boolean }>` com as 9 categorias do PDF na ordem: Escova, Coloração Wella/L'Oréal, Mega Hair, Corte, Tratamentos, Combo Especial, Cronograma Capilar, Alinhamento, Unhas (Combo e Cronograma com `featured: true`). Preços copiados literalmente do PDF.
- `main.js`: `renderMenu(container: HTMLElement, menu)`; `initReels()`; `initReveal()`; `initMarquee()`.
- Seções com ids: `#topo`, `#sobre`, `#menu`, `#resultados`, `#instagram`, `#agende`.

- [ ] **Step 1: Escrever os testes** em `tests/site.test.mjs` (Playwright, servidor `python3 -m http.server` na pasta):
  - `whatsapp buttons`: todo `a[data-cta="whatsapp"]` tem `href` começando com `https://api.whatsapp.com/send?phone=5521971094507`; existem ≥ 3.
  - `menu renders all categories`: `#menu button.cat` count = 9 e o texto contém "R$ 146,70", "R$ 186,60", "À partir de R$ 950".
  - `menu category toggles aria-expanded`: clicar no 1º `.cat` muda `aria-expanded` de `false` para `true`; Enter no foco volta a `false`.
  - `hero video has poster`: `#topo video` tem `poster`, `muted`, `playsinline`, `loop`.
  - `no horizontal overflow at 375px`: `document.documentElement.scrollWidth <= 375`.
  - `reduced motion pauses hero video`: com `reducedMotion: 'reduce'`, `#topo video` está `paused`.
  - `reel modal plays one and pauses on close`: clicar no 1º `.reel` abre `#player` com vídeo tocando e `muted === false`; fechar → vídeo `paused`.
  - `address shown`: `#agende` contém o texto de `ADDRESS`.
- [ ] **Step 2:** Rodar `node suelen-romao/tests/site.test.mjs` → falha (arquivos não existem).
- [ ] **Step 3:** Implementar HTML/CSS/JS conforme as 9 seções do spec. Textos-chave fixos:
  - Topo: rótulo "Barra da Tijuca · Rio de Janeiro"; título "Seu cabelo, *do seu jeito.*"; tags "Mega hair · Mechas · Colorimetria · Corte".
  - Intro: "Um espaço intimista onde técnica e cuidado *se encontram.*"
  - Sobre: título "Da favela *para o mundo.*"; texto baseado no post "Quem é Suelen Romão?" (Expert Master RJ; começou na Rocinha; hoje comanda dois espaços; mega hair, colorimetria e mechas; "não é apenas sobre transformar cabelos — é sobre transformar vidas").
  - Agende: título "Reserve *sua cadeira.*"; mapa via iframe `https://www.google.com/maps?q=Av.+Oleg%C3%A1rio+Maciel,+75+Barra+da+Tijuca&output=embed` com `loading="lazy"`.
  - Instagram: links para `@suelenromaobarra` e `@suelenromao_`.
  - `<head>`: title "Studio Suelen Romão Barra · Mega hair, mechas e corte na Barra da Tijuca", meta description, Open Graph com `img/og.jpg`, JSON-LD `HairSalon` com endereço e telefone.
- [ ] **Step 4:** Rodar os testes → todos passam.
- [ ] **Step 5:** Screenshots em 390×844 e 1440×900 (deviceScaleFactor 1) e conferir visualmente.
- [ ] **Step 6:** Commit `suelen-romao/`.

### Task 3: Entrega
- [ ] **Step 1:** Rodar `mcp__21dev__check` nos três arquivos e corrigir o que se aplicar; testes continuam passando.
- [ ] **Step 2:** Push para `claude/wonderful-wozniak-7h8f6y`.
- [ ] **Step 3:** Mostrar screenshots ao usuário e perguntar se quer publicar na Vercel (não publicar sem pedido).
