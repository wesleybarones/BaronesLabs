// Casos e relatos: um de cada vez, com comparação arrastável. Funciona também com movimento reduzido.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.fala blockquote').forEach(b => {
    const texto = b.textContent.trim();
    const lido = document.createElement('span');
    lido.className = 'lido';
    lido.textContent = texto;
    const arte = document.createElement('span');
    arte.setAttribute('aria-hidden', 'true');
    texto.split(/\s+/).forEach((p, i) => {
      if (i) arte.append(' ');
      const t = document.createElement('span');
      t.className = 'termo';
      t.style.setProperty('--i', i);
      t.textContent = p;
      arte.append(t);
    });
    b.replaceChildren(lido, arte);
  });
  const dizer = f => requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('dito')));

  document.querySelectorAll('.comparar').forEach(area => {
    const faixa = area.querySelector('input');
    let vez = 0;
    const por = v => {
      v = Math.max(0, Math.min(100, v));
      area.style.setProperty('--p', v + '%');
      faixa.value = v;
    };
    const ir = x => { vez++; const r = area.getBoundingClientRect(); por((x - r.left) / r.width * 100); };
    faixa.addEventListener('input', () => { vez++; por(+faixa.value); });
    let pega = false;
    area.addEventListener('pointerdown', e => { if (e.button) return; pega = true; area.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') ir(e.clientX); });
    area.addEventListener('pointermove', e => { if (pega) ir(e.clientX); });
    area.addEventListener('pointerup', e => { if (pega) ir(e.clientX); pega = false; });
    area.addEventListener('pointercancel', () => { pega = false; });
    // mostra o antes inteiro e abre até o meio
    area.revelar = () => {
      if (calmo) return por(50);
      const minha = ++vez, t0 = performance.now();
      por(100);
      const passo = t => {
        if (minha !== vez) return;
        const k = Math.max(0, Math.min(1, (t - t0 - 650) / 1500));
        por(100 - 58 * (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2));
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
  });

  document.querySelectorAll('[data-grupo]').forEach(grupo => {
    const itens = [...grupo.querySelectorAll('.palco > figure')];
    const botoes = [...grupo.querySelectorAll('.indice button')];
    const entrar = f => { f.querySelector('.comparar')?.revelar(); if (f.matches('.fala')) dizer(f); };
    const mostrar = n => {
      n = (n + itens.length) % itens.length;
      if (itens[n].classList.contains('ativo')) return;
      itens.forEach((f, i) => { f.classList.toggle('ativo', i === n); f.classList.remove('dito'); });
      botoes.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      entrar(itens[n]);
    };
    botoes.forEach((b, i) => b.addEventListener('click', () => mostrar(i)));
    if ('desliza' in grupo.dataset) {
      let x0 = null;
      const palco = grupo.querySelector('.palco');
      palco.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      palco.addEventListener('touchend', e => {
        const d = e.changedTouches[0].clientX - x0;
        if (Math.abs(d) > 45) mostrar(itens.findIndex(f => f.classList.contains('ativo')) + (d < 0 ? 1 : -1));
      });
    }
    const olho = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      olho.disconnect();
      entrar(grupo.querySelector('.palco > .ativo'));
    }, { threshold: .35 });
    olho.observe(grupo.querySelector('.palco'));
  });
})();

(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calmo) return;

  // 1. Letras: o texto original continua inteiro para leitores de tela
  const alvos = document.querySelectorAll('.abertura [data-letras], h1, h2, h3');
  for (const el of alvos) {
    const texto = el.textContent.trim();
    const lido = document.createElement('span');
    lido.className = 'lido';
    lido.textContent = texto;
    const arte = document.createElement('span');
    arte.setAttribute('aria-hidden', 'true');
    let i = 0;
    texto.split(/\s+/).forEach((p, n) => {
      if (n) arte.append(' ');
      const palavra = document.createElement('span');
      palavra.className = 'palavra';
      for (const c of p) {
        const l = document.createElement('span');
        l.className = 'letra';
        l.style.setProperty('--i', i++);
        l.textContent = c;
        palavra.append(l);
      }
      arte.append(palavra);
    });
    el.replaceChildren(lido, arte);
    el.classList.add('pronto');
  }

  const formar = (el, espera = 0) => {
    el.style.setProperty('--espera', espera + 'ms');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('formado')));
  };
  const abertura = document.querySelector('.abertura');
  formar(abertura.querySelector('p'), 1500);
  formar(document.querySelector('h1'), 3400);

  const olho = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    formar(e.target);
    olho.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px', threshold: .3 });
  document.querySelectorAll('h2, h3').forEach(h => olho.observe(h));

  // Retrato em movimento: a foto de capa fica até o vídeo tocar de fato
  const video = document.querySelector('.retrato video');
  video.muted = true;
  video.src = video.dataset.src;
  video.addEventListener('playing', () => video.classList.add('tocando'), { once: true });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) video.play().catch(() => {});
    else video.pause();
  }).observe(video);

  // 2. Partículas muito pequenas, só nas seções visíveis
  const tons = { hero: ['240,214,172', .8], como: ['240,214,172', .75], casos: ['240,214,172', .6] };
  const campos = [];
  for (const nome of ['hero', 'sobre', 'calma', 'proc', 'casos', 'relatos', 'como', 'chegar']) {
    const secao = document.querySelector('.' + nome);
    const camada = document.createElement('div');
    camada.className = 'poeira';
    camada.setAttribute('aria-hidden', 'true');
    const tela = document.createElement('canvas');
    camada.append(tela);
    secao.append(camada);
    const [cor, forca] = tons[nome] || ['140,84,58', .6];
    const c = { tela, cor, forca, ctx: tela.getContext('2d'), visivel: false, graos: [], w: 0, h: 0 };
    campos.push(c);
    new ResizeObserver(() => {
      const w = tela.clientWidth, h = tela.clientHeight;
      if (w === c.w && Math.abs(h - c.h) < 120) return;
      const d = Math.min(devicePixelRatio || 1, 2);
      tela.width = w * d; tela.height = h * d;
      c.ctx.setTransform(d, 0, 0, d, 0, 0);
      c.w = w; c.h = h;
      c.graos = Array.from({ length: Math.min(110, Math.round(w * h / 6000)) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: .6 + Math.random() * 1,
        vx: (Math.random() - .5) * 5, vy: -(3 + Math.random() * 7),
        f: Math.random() * 6.28, a: .35 + Math.random() * .65
      }));
    }).observe(tela);
    new IntersectionObserver(([e]) => { c.visivel = e.isIntersecting; }).observe(secao);
  }

  let antes = performance.now();
  const quadro = agora => {
    const dt = Math.min(.05, (agora - antes) / 1000);
    antes = agora;
    for (const c of campos) {
      if (!c.visivel) continue;
      c.ctx.clearRect(0, 0, c.w, c.h);
      for (const g of c.graos) {
        g.x += (g.vx + Math.sin(agora / 2600 + g.f) * 4) * dt;
        g.y += g.vy * dt;
        if (g.y < -3) { g.y = c.h + 3; g.x = Math.random() * c.w; }
        if (g.x < -3) g.x = c.w + 3; else if (g.x > c.w + 3) g.x = -3;
        const brilho = .6 + .4 * Math.sin(agora / 1500 + g.f);
        c.ctx.fillStyle = `rgba(${c.cor},${(c.forca * g.a * brilho).toFixed(3)})`;
        c.ctx.beginPath();
        c.ctx.arc(g.x, g.y, g.r, 0, 6.283);
        c.ctx.fill();
      }
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
})();
