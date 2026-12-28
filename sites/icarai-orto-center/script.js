{
  // Mensagem pronta por especialidade. Sem JavaScript, o link do WhatsApp continua funcionando.
  for (const a of document.querySelectorAll('a[data-msg]'))
    a.href = 'https://wa.me/5521977006446?text=' + encodeURIComponent(a.dataset.msg);

  // Abertura: mede onde o painel escuro deve parar; qualquer toque, tecla ou rolagem pula
  const root = document.documentElement;
  if (root.classList.contains('intro')) {
    const r = document.querySelector('.hero-text').getBoundingClientRect(), h = document.querySelector('.hero').getBoundingClientRect();
    const right = r.width < h.width ? h.left + h.width / 2 : h.right, bottom = r.width < h.width ? h.bottom : r.bottom;
    root.style.setProperty('--cut-r', Math.max(0, root.clientWidth - right) + 'px');
    root.style.setProperty('--cut-b', Math.max(0, innerHeight - bottom) + 'px');
    const evs = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'];
    const done = () => { root.classList.remove('intro'); evs.forEach(e => removeEventListener(e, done)); };
    evs.forEach(e => addEventListener(e, done, { passive: true }));
    setTimeout(done, 3600);
  }

  // Arcada: 14 dentes sobre meia elipse, do desalinhado ao alinhado
  const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('arch'), range = document.getElementById('etapa');
  const A = 158, B = 262, CX = 230, CY = 318;
  const el = (n, at, p = svg) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); return p.appendChild(e); };
  const pt = th => [CX + A * Math.sin(th), CY - B * Math.cos(th)];
  const table = [[0, 0]];
  for (let i = 1, [px, py] = pt(0), s = 0; i <= 600; i++) { const th = i * Math.PI / 1200, [x, y] = pt(th); s += Math.hypot(x - px, y - py); table.push([s, th]); px = x; py = y; }
  const at = s => table.find(r => r[0] >= s) || table[600];
  // largura, profundidade, raio e desvio inicial (lado direito, lado esquerdo)
  const kinds = [[41, 25, 9], [33, 23, 9], [35, 31, 14], [33, 41, 13], [33, 42, 13], [47, 47, 15], [47, 47, 15]];
  const off = [[[5, -9, 13], [-4, 7, -15]], [[-7, 13, -20], [6, -12, 17]], [[5, -15, 12], [-3, -13, -14]], [[-3, 9, -10], [4, 7, 12]], [[3, -6, 8], [-2, 6, -8]], [[0, 4, -4], [0, -3, 4]], [[0, 0, 2], [0, 0, -2]]];

  const teeth = [];
  let s = 0;
  const arc = [];
  for (let i = 0; i <= 40; i++) arc.push(i);
  kinds.forEach(([w, d, r], i) => {
    const [, th] = at(s + w / 2); s += w + 1.5;
    [1, -1].forEach((side, k) => {
      const [x, y] = pt(th), nx = Math.sin(th) / A, ny = -Math.cos(th) / B;
      const ang = Math.atan2(ny, nx) * 180 / Math.PI + 90;
      const g = el('g', {});
      el('rect', { x: -w / 2, y: -d / 2, width: w, height: d, rx: r, fill: '#fff', 'fill-opacity': .1, stroke: '#fff', 'stroke-width': 1.3 }, g);
      if (i > 2) el('path', { d: `M${-w * .24} 0h${w * .48}`, stroke: '#fff', opacity: .55, 'stroke-width': 1, 'stroke-linecap': 'round' }, g);
      teeth.push({ g, x: side > 0 ? x : 2 * CX - x, y, a: ang * side, o: off[i][k] });
    });
  });
  const end = at(s - 4)[1];
  // contorno fino da placa transparente, por fora e por dentro da arcada
  const side = o => arc.map(i => { const th = -end + 2 * end * i / 40, [x, y] = pt(th), n = [Math.sin(th) / A, -Math.cos(th) / B], m = Math.hypot(...n); return [x + n[0] / m * o, y + n[1] / m * o].map(v => v.toFixed(1)).join(' '); });
  el('path', { d: 'M' + side(33).join('L') + 'A33 33 0 0 1 ' + side(-33).at(-1) + 'L' + side(-33).reverse().join('L') + 'A33 33 0 0 1 ' + side(33)[0] + 'Z', fill: '#41D1F2', 'fill-opacity': .07, stroke: '#41D1F2', 'stroke-width': 1.3 });

  const draw = v => {
    const k = 1 - v / 100;
    for (const t of teeth) t.g.setAttribute('transform', `translate(${t.x + t.o[0] * k} ${t.y + t.o[1] * k}) rotate(${t.a + t.o[2] * k})`);
    range.style.setProperty('--v', v + '%');
    range.setAttribute('aria-valuetext', v < 5 ? 'Início' : v > 95 ? 'Fim do planejamento' : Math.round(v) + '% do planejamento');
  };
  draw(0);
  let touched = false;
  range.addEventListener('input', () => { touched = true; draw(+range.value); });

  // Uma única demonstração, quando o desenho entra na tela
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const seen = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      seen.disconnect();
      const t0 = performance.now() + 500;
      const step = now => {
        if (touched) return;
        const p = Math.min(1, Math.max(0, (now - t0) / 2600)), v = 100 * (p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
        range.value = v; draw(v);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: .6 });
    seen.observe(svg);
  }

  // Retrato em vídeo: carrega ao se aproximar, toca uma vez sem som e para no último quadro
  const face = document.getElementById('retrato');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const near = new IntersectionObserver(es => { if (es[0].isIntersecting) { near.disconnect(); face.preload = 'auto'; } }, { rootMargin: '600px' });
    const show = new IntersectionObserver(es => { if (es[0].isIntersecting) { show.disconnect(); face.play().catch(() => {}); } }, { threshold: .5 });
    near.observe(face); show.observe(face);
  }

  // Barra do celular: aparece depois do hero e some no contato, para nunca duplicar o botão
  const bar = document.getElementById('bar'), vis = {};
  const io = new IntersectionObserver(es => {
    for (const e of es) vis[e.target.id] = e.isIntersecting;
    const on = !vis.inicio && !vis.contato;
    bar.classList.toggle('on', on); document.body.classList.toggle('has-bar', on);
  });
  io.observe(document.getElementById('inicio')); io.observe(document.getElementById('contato'));
}
