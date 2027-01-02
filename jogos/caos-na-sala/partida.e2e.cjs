// Joga partidas inteiras no navegador. Uso: node partida.e2e.cjs [4|7|10|casos|casos1|casos2|tudo] [pasta-para-fotos]
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const url = 'file://' + path.join(__dirname, 'index.html');
const parte = process.argv[2] || 'tudo', fotos = process.argv[3];
const NOMES = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fabi', 'Guga', 'Maximiliano JR', 'Iara', 'João <b>&'];

(async () => {
  const nav = await chromium.launch();
  const erros = [];
  const abrir = async (larg, alt) => {
    const ctx = await nav.newContext({ viewport: { width: larg, height: alt }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => erros.push(e.message));
    p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    await p.clock.install(); await p.goto(url);
    return p;
  };
  const jogo = p => p.evaluate(() => JSON.parse(localStorage.getItem('caos-na-sala')).jogo);
  const toca = async (p, sel, n = 0) => { await p.clock.runFor(300); await p.locator(sel).nth(n).click(); };
  const vistas = new Set();
  const confere = async (p, rotulo) => {
    const r = await p.evaluate(() => ({ s: document.documentElement.scrollWidth, c: innerWidth,
      vaza: [...document.querySelectorAll('#app button,#app .carta,#app h2,#app p')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < -1 || b.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2); }).map(e => e.textContent) }));
    if (await p.locator('body.jogo, #btn-sair').count()) assert.equal(await p.locator('#btn-pausa').count(), 1, `${rotulo}: sem pausa`);
    assert.ok(r.s <= r.c && !r.vaza.length, `${rotulo}: ${JSON.stringify(r)}`);
    if (fotos && !vistas.has(rotulo)) { vistas.add(rotulo); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch {} })); await p.screenshot({ path: `${fotos}/${rotulo}.png` }); }
  };
  const preencher = async (p, n) => {
    await toca(p, '[data-a=jogar]');
    while (await p.locator('.nomes input').count() < n) await toca(p, '#mais');
    for (let i = 0; i < n; i++) await p.fill(`#nome-${i}`, NOMES[i]);
  };
  const rodada = async (p, n) => {
    const antes = await jogo(p), tipo = antes.ordem[antes.rodada], v = `${n}-`;
    await p.clock.runFor(3000); await p.waitForSelector('[data-a=vai]'); await confere(p, v + tipo + '-regra'); assert.equal(await p.locator('.passos li').count(), 3); { const ultima = antes.rodada === antes.ordem.length - 1; assert.equal(await p.locator('.dobro').count(), ultima ? 1 : 0); if (ultima) await confere(p, v + 'regra-dobro'); } await toca(p, '[data-a=vai]');
    const certo = Array(n).fill(0);
    if (tipo === 'bomba') {
      await confere(p, v + 'bomba-tema'); await toca(p, '[data-a=vai]'); await p.clock.runFor(5000); await confere(p, v + 'bomba-acesa');
      await p.clock.runFor(90000); await confere(p, v + 'bomba-bum'); await toca(p, '[data-a=quem]', 1);
      certo.fill(1)[1] = 0;
    } else if (tipo === 'impostor') {
      const imp = [], palavras = new Set();
      for (let i = 0; i < n; i++) {
        assert.ok(await p.locator('[data-a=vai]').isDisabled());
        await p.clock.runFor(300);
        await p.dispatchEvent('#segura', 'pointerdown');
        const t = await p.locator('#papel .carta').textContent();
        if (/^Você é o/.test(await p.locator('#papel').textContent())) { assert.equal(t, 'impostor'); imp.push(i); assert.match(await p.locator('.pista').textContent(), /^\S+$/); if (fotos) await p.screenshot({ path: `${fotos}/${n}-pista.png` }); } else palavras.add(t);
        if (i < 2) await confere(p, v + 'impostor-papel' + i);
        await p.dispatchEvent('#segura', 'pointerup');
        assert.equal(await p.locator('#papel .carta').count(), 0, 'a palavra some ao soltar');
        await toca(p, '[data-a=vai]');
      }
      assert.equal(imp.length, n >= 7 ? 2 : 1); assert.equal(palavras.size, 1);
      await p.clock.runFor(10000); await confere(p, v + 'impostor-conversa'); await toca(p, '[data-a=votar]'); await confere(p, v + 'impostor-voto');
      await toca(p, '[data-a=quem]', imp[0]); certo.fill(1); imp.forEach(i => certo[i] = 0);
    } else if (tipo === 'mimica') {
      const eu = antes.mimico % n, outros = [...Array(n).keys()].filter(i => i !== eu);
      await confere(p, v + 'mimica-cena'); await toca(p, '[data-a=pular]'); await toca(p, '[data-a=acertou]'); await confere(p, v + 'mimica-quem');
      await p.clock.runFor(antes.feitos?.cenas ? 3000 : 120000); assert.ok(await p.locator('[data-a=ninguem]').isVisible(), 'o tempo pausa na escolha');
      await toca(p, '[data-a=quem]', 0); certo[outros[0]]++; certo[eu]++;
      await p.clock.runFor(70000); assert.equal(await p.locator("#seg").count(), 1, "a mímica dura 90 s"); await p.clock.runFor(21000);
    } else if (tipo === 'duelo') {
      for (let k = 0; k < Math.ceil(n / 2); k++) {
        await confere(p, v + 'duelo-chama'); await toca(p, '[data-a=vai]'); await confere(p, v + 'duelo-sinal');
        if (k === 0) { // alguém caiu na pegadinha: o ponto é do outro
          await toca(p, '[data-a=queimou]'); await confere(p, v + 'duelo-queimou'); certo[+await p.locator('[data-a=quem]').nth(1).getAttribute('data-v')]++; await toca(p, '[data-a=quem]', 0); continue;
        }
        for (let i = 0; i < 40 && !await p.locator('[data-a=quem]').count(); i++) await p.clock.runFor(700);
        assert.equal(await p.evaluate(() => document.body.dataset.t), 'sinal-verde'); await confere(p, v + 'duelo-verde'); certo[+await p.locator('[data-a=quem]').nth(0).getAttribute('data-v')]++; await toca(p, '[data-a=quem]', 0);
      }
    } else if (tipo === 'eu') {
      const eu = antes.adivinha % n, palavra = () => p.locator('#cena .carta').textContent();
      const temaAgora = (await jogo(p)).temaEu; assert.ok((await p.locator('.pista').textContent()).includes(temaAgora), 'o tema aparece');
      await p.clock.runFor(300); await confere(p, v + 'eu-palavra'); const a = await palavra(); await toca(p, '[data-a=pular]'); assert.notEqual(await palavra(), a);
      await toca(p, '[data-a=acertou]'); await toca(p, '[data-a=acertou]'); assert.match(await p.locator('#conta').textContent(), /^2 de 3/); certo[eu] = 1;
      await p.clock.runFor(110000); assert.equal(await p.locator('#seg').count(), 1, 'dura 2 minutos'); await p.clock.runFor(12000); assert.equal((await jogo(p)).adivinha, eu + 1, 'passa a vez');
    } else {
      await confere(p, v + 'provavel-pergunta'); await toca(p, '[data-a=vai]'); await p.clock.runFor(200); await confere(p, v + 'provavel-3'); await p.clock.runFor(5000);
      await toca(p, '[data-a=quem]', 2); await toca(p, '[data-a=ok]'); await confere(p, v + 'provavel-quem');
      await toca(p, '[data-a=quem]', 0); await toca(p, '[data-a=quem]', 3); await toca(p, '[data-a=ok]'); certo[0] = certo[3] = 1;
    }
    const depois = await jogo(p), dobro = antes.rodada === antes.ordem.length - 1;
    if (dobro) { certo.forEach((c, i) => certo[i] = c * 2); await confere(p, v + 'dobro'); } assert.equal(await p.locator('.dobro').count(), dobro ? 1 : 0);
    assert.deepEqual(depois.pontos.map((x, i) => x - antes.pontos[i]), certo, tipo);
    await confere(p, v + tipo + '-resultado'); await toca(p, '[data-a=vai]');
    if (!['mimica', 'eu'].includes(tipo)) { await confere(p, v + 'mico'); await toca(p, '[data-a=vai]'); }
    await confere(p, v + 'placar');
  };

  for (const [n, l, a] of [[4, 390, 844], [7, 360, 640], [10, 360, 640]].filter(x => parte === 'tudo' || +parte === x[0])) {
    const p = await abrir(l, a); await confere(p, `${n}-inicio`);
    await preencher(p, n); if (n === 7) await toca(p, '[data-v="12"]'); await confere(p, `${n}-jogadores`); await toca(p, '[data-a=vai]');
    const total = n === 7 ? 12 : 8;
    for (let r = 0; r < total; r++) {
      await rodada(p, n);
      if (r === 0) { // corrigir pontos
        const x = await jogo(p); await toca(p, '[data-a=corrige]'); await confere(p, `${n}-corrigir`); await toca(p, '[data-a=mais]', 0); await toca(p, '[data-a=ok]');
        assert.equal((await jogo(p)).pontos[0], x.pontos[0] + 1);
      }
      if (r === 2) { // fechar a página no meio da rodada
        await toca(p, '[data-a=vai]'); await p.clock.runFor(3000); await toca(p, '[data-a=vai]'); const x = await jogo(p);
        await p.reload(); await confere(p, `${n}-volta`); await toca(p, '[data-a=continuar]'); assert.deepEqual(await jogo(p), x);
      } else await toca(p, '[data-a=vai]');
    }
    assert.equal(await p.locator('.podio').count(), 1); await p.clock.runFor(8000);
    { const t = await p.locator('.faixas b').allTextContents(), f = (await jogo(p)).feitos; assert.equal(new Set(t).size, n, 'um título diferente por pessoa'); const z = await jogo(p); assert.ok(z.final.lanterna && z.final.vitoria && await p.locator('.faixas li').count() === n); { const d = await p.locator('.faixas small').allTextContents(); assert.ok(d.length > 0); }
      const soma = k => (f[k] || []).reduce((a, x) => a + x, 0); const ordem = (await jogo(p)).ordem; assert.equal(new Set(ordem).size, 6); assert.equal(soma('explodiu'), ordem.filter(t => t === 'bomba').length); assert.equal(soma('pagou'), ordem.filter(t => !['mimica', 'eu'].includes(t)).length); assert.ok(soma('descobriu') && soma('venceu') && soma('queimou')); assert.ok(soma('famoso') && soma('cenas') && soma('pego')); }
    await confere(p, `${n}-podio`);
    await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async d => { window.foto = d.files[0]; }; });
    await p.waitForTimeout(600); await toca(p, '[data-a=manda]'); assert.ok(await p.evaluate(() => window.foto?.size > 20000 && foto.type === 'image/png'), 'imagem do resultado');
    if (fotos) require('node:fs').writeFileSync(`${fotos}/${n}-imagem.png`, Buffer.from(await p.evaluate(async () => [...new Uint8Array(await foto.arrayBuffer())])));
    { // reabrir mantém as frases; se os pontos mudarem, as frases acompanham a nova colocação
      const podio = async () => { await p.reload(); await toca(p, '[data-a=continuar]'); if (!await p.locator('.podio').count()) await toca(p, '[data-a=vai]'); return (await jogo(p)).final; };
      const x = (await jogo(p)).final; assert.deepEqual(await podio(), x);
      await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.pontos[0] += 99; localStorage['caos-na-sala'] = JSON.stringify(s); });
      const y = await podio(); assert.equal(y.pontos[0], x.pontos[0] + 99); assert.notDeepEqual(y.pessoas, x.pessoas);
    }
    await toca(p, '[data-a=denovo]'); assert.equal((await jogo(p)).rodada, 0);
    console.log(`ok: partida com ${n}`); await p.context().close();
  }

  if (['tudo', 'casos', 'casos1'].includes(parte)) {
  { // celular bloqueado: a bomba espera
    const p = await abrir(390, 844); await preencher(p, 4); await p.fill('#nome-1', 'ana'); await toca(p, '[data-a=vai]');
    assert.match(await p.locator('#erro').textContent(), /repetido/); await p.fill('#nome-1', 'Bia'); await toca(p, '[data-a=vai]');
    await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.ordem[0] = 'bomba'; localStorage['caos-na-sala'] = JSON.stringify(s); });
    await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); await toca(p, '[data-a=vai]'); await toca(p, '[data-a=vai]');
    await p.evaluate(() => Object.defineProperty(document, 'hidden', { value: true, configurable: true })); await p.clock.runFor(200000);
    assert.equal(await p.locator('[data-a=quem]').count(), 0);
    await p.evaluate(() => Object.defineProperty(document, 'hidden', { value: false, configurable: true })); await p.clock.runFor(65000);
    assert.equal(await p.locator('[data-a=quem]').count(), 4); console.log('ok: pausa quando o celular bloqueia');
  }
  for (const tipo of ['bomba', 'impostor', 'mimica', 'mudo']) { // sons: relógio antes, explosão na bomba, sirene no fim do tempo
    const p = await abrir(390, 844);
    await p.addInitScript(() => { const nos = []; for (const k of ['createBiquadFilter', 'createWaveShaper']) { const c = AudioContext.prototype[k]; AudioContext.prototype[k] = function () { const n = c.call(this); nos.push(n); return n; }; }
      window.sons = () => ({ sirene: nos.filter(n => n.frequency?.value === 2600).length, relogio: nos.filter(n => n.type === 'bandpass').length / 2, explosao: nos.filter(n => n.curve).length }); });
    await preencher(p, 4); await toca(p, '[data-a=vai]');
    await p.evaluate(t => { const s = JSON.parse(localStorage['caos-na-sala']); s.mudo = t === 'mudo'; s.jogo.ordem[0] = t === 'mudo' ? 'mimica' : t; localStorage['caos-na-sala'] = JSON.stringify(s); }, tipo);
    await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); await toca(p, '[data-a=vai]');
    if (tipo === 'bomba') await toca(p, '[data-a=vai]');
    if (tipo === 'impostor') for (let i = 0; i < 4; i++) { await p.clock.runFor(300); await p.dispatchEvent('#segura', 'pointerdown'); await p.dispatchEvent('#segura', 'pointerup'); await toca(p, '[data-a=vai]'); }
    await p.clock.runFor(15000); let s = await p.evaluate(() => sons()); assert.equal(s.sirene + s.explosao, 0); assert.ok(tipo === 'bomba' ? s.relogio >= 12 : !s.relogio, `${tipo} ${s.relogio}`);
    await p.clock.runFor(95000); s = await p.evaluate(() => sons()); assert.equal(s.sirene, tipo === 'mudo' ? 0 : 1, tipo); assert.equal(s.explosao, tipo === 'bomba' ? 1 : 0, tipo);
    await p.clock.runFor(300); await p.locator('#app button').last().click(); await p.context().close();
  }
  console.log('ok: relógio, explosão e sirene');
  { // capa: os personagens respondem ao toque e o botão afunda
    const p = await abrir(390, 844); await p.clock.runFor(300); await p.locator('[data-v=bomba]').click({ force: true }); assert.match(await p.locator('b.fala').textContent(), /\S/);
    await p.clock.runFor(2500); assert.equal(await p.locator('.fala').count(), 0);
    await p.locator('.pop.um').hover(); // espera a tela parar de entrar
    for (const [w, h] of [[390, 844], [360, 640], [430, 932]]) { // o Mico fica no alto, sem cobrir o nome nem encostar na turma
      await p.setViewportSize({ width: w, height: h });
      const m = await p.locator('.galho button').boundingBox(), t = await p.locator('.turma').boundingBox(), l = await p.evaluate(() => Math.max(...[...document.querySelectorAll('h1 i')].map(x => x.getBoundingClientRect().right)));
      assert.ok(m.x >= l && m.y + m.height < t.y - 100, JSON.stringify({ w, m, t, l }));
    }
    await p.setViewportSize({ width: 390, height: 844 }); await p.locator('.galho button').dispatchEvent('click'); assert.match(await p.locator('.galho b.fala').textContent(), /\S/);
    assert.equal(await p.locator('.credito').textContent(), 'Desenvolvido por BaronesLabs');
    const b = await p.locator('.pop.um').boundingBox(); await p.mouse.move(b.x + 50, b.y + 30); await p.mouse.down(); await new Promise(r => setTimeout(r, 200));
    assert.ok((await p.locator('.pop.um').boundingBox()).y > b.y + 1); await p.mouse.up(); console.log('ok: capa interativa'); await p.context().close();
  }
  { // amarelar custa 1 ponto, mesmo para quem tem zero
    const p = await abrir(360, 640); await preencher(p, 4); await toca(p, '[data-a=vai]');
    await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.ordem[0] = 'bomba'; localStorage['caos-na-sala'] = JSON.stringify(s); });
    await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); await toca(p, '[data-a=vai]'); await toca(p, '[data-a=vai]'); await p.clock.runFor(70000);
    await toca(p, '[data-a=quem]', 1); await toca(p, '[data-a=vai]'); await confere(p, 'amarelar');
    const antes = await p.locator('.carta').textContent(); await toca(p, '[data-a=troca]'); assert.notEqual(await p.locator('.carta').textContent(), antes);
    assert.equal(await p.locator('[data-a=troca]').count(), 0, 'só uma troca por mico'); await confere(p, 'trocado'); await toca(p, '[data-a=foge]');
    assert.deepEqual((await jogo(p)).pontos, [1, -1, 1, 1]); assert.equal(await p.locator('.menos').textContent(), '−1'); await confere(p, 'amarelou');
    await toca(p, '[data-a=corrige]'); await toca(p, '[data-a=mais]', 1); await toca(p, '[data-a=ok]'); assert.deepEqual((await jogo(p)).pontos, [1, 0, 1, 1]);
    console.log('ok: uma troca por mico e amarelar perde ponto'); await p.context().close();
  }
  { // configurações: jogos que entram, sons e musiquinha
    const p = await abrir(360, 640), estado = () => p.evaluate(() => JSON.parse(localStorage['caos-na-sala']));
    await p.addInitScript(() => { window.notas = 0; const c = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { notas++; return c.call(this); }; }); await p.reload();
    const ouvir = async () => { await p.evaluate(() => { notas = 0; }); for (let i = 0; i < 8; i++) { await p.waitForTimeout(100); await p.clock.runFor(100); } return p.evaluate(() => notas); };
    await toca(p, '[data-a=config]'); await confere(p, 'configuracoes'); assert.ok(await ouvir() > 4, 'a musiquinha toca');
    await toca(p, '[data-a=musica]', 0); await p.clock.runFor(500); assert.equal(await ouvir(), 0, 'música desligada'); await toca(p, '[data-a=sons]'); assert.equal((await estado()).mudo, true); await toca(p, '[data-a=sons]'); await toca(p, '[data-a=musica]', 1);
    for (const t of ['bomba', 'impostor', 'mimica', 'eu', 'duelo']) await toca(p, `[data-v=${t}]`);
    await toca(p, '[data-v=provavel]'); assert.match(await p.locator('#erro').textContent(), /pelo menos um/); await confere(p, 'configuracoes-um'); await toca(p, '[data-a=ok]');
    await preencher(p, 4); await toca(p, '[data-a=vai]'); assert.deepEqual([...new Set((await jogo(p)).ordem)], ['provavel']);
    await rodada(p, 4); await toca(p, '[data-a=config]'); await toca(p, '[data-v=bomba]'); await toca(p, '[data-v=provavel]'); await toca(p, '[data-a=ok]');
    const o = (await jogo(p)).ordem; assert.equal(o.length, 8); assert.equal(o[0], 'provavel'); assert.deepEqual([...new Set(o.slice(1))], ['bomba']); assert.equal(await p.locator('.placar').count(), 1);
    await toca(p, '#btn-som'); let e = await estado(); assert.ok(e.mudo && e.musica === 0); await toca(p, '#btn-som'); e = await estado(); assert.ok(!e.mudo && e.musica === 1, 'volta como estava');
    await toca(p, '[data-a=vai]'); await p.clock.runFor(300); await toca(p, '[data-a=vai]'); await toca(p, '[data-a=vai]'); await p.clock.runFor(600);
    assert.equal(await p.evaluate(() => JSON.parse(localStorage['caos-na-sala']).jogos.join()), 'bomba'); console.log('ok: configurações'); await p.context().close();
  }
  }
  if (['tudo', 'casos', 'casos2'].includes(parte)) {
  { // o que sou eu: chega ligado em quem já jogava, três acertos encerram, zero acerto dá mico
    const p = await abrir(360, 640); await preencher(p, 4); await toca(p, '[data-a=vai]');
    for (const acertos of [3, 0]) {
      await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.ordem = s.jogo.ordem.map(() => 'eu'); s.jogos = ['bomba', 'mimica']; delete s.conhece; delete s.jogo.adivinha; delete s.usados.eu; delete s.familia.eu; localStorage['caos-na-sala'] = JSON.stringify(s); });
      await p.reload(); await toca(p, '[data-a=config]'); assert.equal(await p.locator('[data-v=eu][aria-pressed=true]').count(), 1); await confere(p, 'config-cinco'); await toca(p, '[data-a=ok]');
      await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.ordem = s.jogo.ordem.map(() => 'eu'); localStorage['caos-na-sala'] = JSON.stringify(s); }); await p.reload();
      const x = await jogo(p); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); await toca(p, '[data-a=vai]');
      for (let i = 0; i < acertos; i++) await toca(p, '[data-a=acertou]');
      if (!acertos) await p.clock.runFor(121000);
      const d = await jogo(p); assert.equal(d.pontos.reduce((s, v) => s + v, 0) - x.pontos.reduce((s, v) => s + v, 0), acertos ? 2 : 0);
      assert.match(await p.locator('#app footer').textContent(), acertos ? /Ver placar/ : /Mico para/); await confere(p, 'eu-fim' + acertos);
    }
    { // trocar o tema: todas as palavras saem dele, e um tema da família vale também
      const doTema = await p.evaluate(() => Object.fromEntries(CARTAS.eu.map(c => [c.p, c.c]))); await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.familia.eu = ['Panela do tio']; localStorage['caos-na-sala'] = JSON.stringify(s); });
      await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); await toca(p, '[data-a=tema]'); await confere(p, 'eu-temas'); await toca(p, '[data-v="Comida"]'); await confere(p, 'eu-regra-comida');
      assert.match(await p.locator('.pista').textContent(), /Comida/); await toca(p, '[data-a=vai]');
      for (let i = 0; i < 24; i++) { assert.equal(doTema[await p.locator('#cena .carta').textContent()], 'Comida'); await toca(p, '[data-a=pular]'); }
      await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); assert.match(await p.locator('.pista').textContent(), /Comida/); await toca(p, '[data-a=tema]'); await toca(p, '[data-a=sorteia]'); assert.doesNotMatch(await p.locator('.pista').textContent(), /Comida/);
      await toca(p, '[data-a=tema]'); await toca(p, '[data-v="*familia"]'); await toca(p, '[data-a=vai]'); assert.equal(await p.locator('#cena .carta').textContent(), 'Panela do tio');
      await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.familia.eu = []; localStorage['caos-na-sala'] = JSON.stringify(s); });
    }
    await p.reload(); await toca(p, '[data-a=familia]'); await toca(p, '[data-v=eu]'); await p.fill('#carta-texto', 'Panela da vó'); await p.click('#nova .b'); assert.equal(await p.locator('.cartas .tira').count(), 1);
    console.log('ok: o que sou eu'); await p.context().close();
  }
  { // contagem falada: quatro falas na ordem, nenhuma no mudo; recolocar um jogo refaz a partida em andamento
    for (const mudo of [false, true]) {
      const p = await abrir(360, 640); await preencher(p, 4); await toca(p, '[data-a=vai]');
      await p.evaluate(m => { const s = JSON.parse(localStorage['caos-na-sala']); s.mudo = m; s.jogo.ordem = s.jogo.ordem.map(() => 'provavel'); localStorage['caos-na-sala'] = JSON.stringify(s); }, mudo);
      await p.addInitScript(() => { window.falas = []; const c = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer.duration < 2.4) falas.push(this.buffer.duration); return c.apply(this, a); }; });
      await p.reload(); await toca(p, '[data-a=continuar]'); await p.waitForTimeout(400); await p.clock.runFor(3000); await toca(p, '[data-a=vai]'); await toca(p, '[data-a=vai]');
      const ditas = []; for (let k = 0; k < 4; k++) { ditas.push(await p.evaluate(() => falas.length)); if (k < 3) await p.clock.runFor(1000); }
      await confere(p, 'aponta'); assert.equal(await p.locator('.num').textContent(), 'Apontar!'); assert.deepEqual(ditas, mudo ? [0, 0, 0, 0] : [1, 2, 3, 4]);
      if (!mudo) { const f = await p.evaluate(() => falas); assert.ok(f.slice(0, 3).every(x => x < 1) && f[3] > 1.2, String(f)); }
      await p.clock.runFor(2500); assert.match(await p.locator('h2').first().textContent(), /mais dedos/);
      if (!mudo) { await p.reload(); await toca(p, '[data-a=config]'); await toca(p, '[data-v=eu]'); await toca(p, '[data-v=eu]'); await toca(p, '[data-a=ok]'); assert.ok((await jogo(p)).ordem.includes('eu'), 'refez a ordem'); }
      await p.context().close();
    }
    { // mão na cabeça: a buzina de ar toca no verde
      const p = await abrir(360, 640); await p.addInitScript(() => { window.falas = []; const c = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer.duration < 2.4) falas.push([this.buffer.duration, document.body.dataset.t]); return c.apply(this, a); }; });
      await p.reload(); await preencher(p, 4); await toca(p, '[data-a=vai]'); await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.musica = 0; s.jogo.ordem = s.jogo.ordem.map(() => 'duelo'); localStorage['caos-na-sala'] = JSON.stringify(s); });
      await p.reload(); await toca(p, '[data-a=continuar]'); await p.waitForTimeout(400); await p.clock.runFor(3000); await toca(p, '[data-a=vai]'); await toca(p, '[data-a=vai]');
      for (let i = 0; i < 40 && !await p.locator('[data-a=quem]').count(); i++) await p.clock.runFor(700);
      const f = (await p.evaluate(() => falas)).filter(x => x[1] === 'sinal-verde'); assert.equal(f.length, 1); assert.ok(f[0][0] > .8 && f[0][0] < 1.2); await p.context().close();
    }
    console.log('ok: contagem falada e buzina');
  }
  { // pausa: bomba, contagem falada, escolha da mímica, palavra coberta e som parado
    const comecar = async (tipo, toques) => {
      const p = await abrir(360, 640); await p.addInitScript(() => { const A = AudioContext; window.AudioContext = class extends A { constructor() { super(); window.ctx = this; } }; });
      await p.reload(); await preencher(p, 4); await toca(p, '[data-a=vai]');
      await p.evaluate(t => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.ordem = s.jogo.ordem.map(() => t); localStorage['caos-na-sala'] = JSON.stringify(s); }, tipo);
      await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000); for (let i = 0; i < toques; i++) await toca(p, '[data-a=vai]'); return p;
    };
    const pausa = async p => { await toca(p, '#btn-pausa'); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => ctx.state), 'suspended');
      const q = await p.locator('#pausa').boundingBox(); assert.ok(q.x <= 0 && q.y <= 0 && q.width >= 360 && q.height >= 640, 'cobre a tela'); };
    const volta = async p => { await p.click('#pausa-volta'); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => ctx.state), 'running'); };
    let p = await comecar('bomba', 2); await pausa(p); await confere(p, 'pausa'); await p.clock.runFor(100000); assert.equal(await p.locator('[data-a=quem]').count(), 0); await volta(p);
    await p.clock.runFor(65000); assert.equal(await p.locator('[data-a=quem]').count(), 4, 'a bomba volta a contar'); await p.context().close();
    p = await comecar('provavel', 2); assert.equal(await p.locator('.num').textContent(), '3'); await pausa(p); await p.clock.runFor(20000); assert.equal(await p.locator('.num').textContent(), '3', 'a contagem espera');
    await volta(p); await p.clock.runFor(1000); assert.equal(await p.locator('.num').textContent(), '2'); await p.clock.runFor(5000); assert.match(await p.locator('h2').first().textContent(), /mais dedos/); await p.context().close();
    p = await comecar('mimica', 1); await p.clock.runFor(5000); await toca(p, '[data-a=acertou]'); const t = await p.locator('#seg').textContent(); await pausa(p); await volta(p); await p.clock.runFor(20000);
    assert.equal(await p.locator('#seg').textContent(), t, 'a escolha continua sem gastar tempo'); await toca(p, '[data-a=ninguem]'); await p.clock.runFor(5000); assert.notEqual(await p.locator('#seg').textContent(), t); await p.context().close();
    console.log('ok: pausa');
  }
  { // escolher temas do impostor
    const p = await abrir(360, 640); await preencher(p, 4); await toca(p, '[data-a=vai]');
    await p.evaluate(() => { const s = JSON.parse(localStorage['caos-na-sala']); s.jogo.ordem[0] = 'impostor'; s.familia.impostor = [{ p: 'Tia <b>Lu</b>', c: 'Lendas' }]; delete s.temas; localStorage['caos-na-sala'] = JSON.stringify(s); });
    await p.reload(); await toca(p, '[data-a=continuar]'); await p.clock.runFor(3000);
    assert.match(await p.locator('[data-a=temas]').textContent(), /todos/); await confere(p, 'temas-regra'); await toca(p, '[data-a=temas]');
    await toca(p, '[data-v="Comida"]'); await toca(p, '[data-v="Filmes e séries"]'); await confere(p, 'temas');
    assert.equal(await p.locator('.gente [aria-pressed=true]').count(), 2); await toca(p, '[data-a=ok]');
    assert.match(await p.locator('[data-a=temas]').textContent(), /Comida e Filmes e séries/); await confere(p, 'temas-escolhidos');
    await toca(p, '[data-a=temas]'); await toca(p, '[data-v=""]'); assert.equal(await p.locator('.gente [aria-pressed=true]').count(), 1);
    await toca(p, '[data-v="*familia"]'); await toca(p, '[data-a=ok]'); await toca(p, '[data-a=vai]');
    const visto = []; for (let i = 0; i < 4; i++) { await p.clock.runFor(300); await p.dispatchEvent('#segura', 'pointerdown'); visto.push(await p.locator('#papel').textContent()); await p.dispatchEvent('#segura', 'pointerup'); await toca(p, '[data-a=vai]'); }
    assert.equal(visto.filter(x => x.includes('Tia <b>Lu</b>')).length, 3); assert.equal(visto.filter(x => x.includes('Lendas')).length, 1);
    console.log('ok: temas do impostor'); await p.context().close();
  }
  { // cartas da família
    const p = await abrir(360, 640); await toca(p, '[data-a=familia]'); await toca(p, '[data-v=impostor]');
    await p.fill('#carta-texto', 'Carro do <i>vô</i>'); await p.click('#nova .b'); assert.match(await p.locator('#erro').textContent(), /Falta/);
    await p.fill('#carta-categoria', 'duas palavras'); await p.click('#nova .b'); assert.match(await p.locator('#erro').textContent(), /uma palavra só/); await p.fill('#carta-categoria', 'Tragédias'); await p.click('#nova .b'); assert.match(await p.locator('.cartas').textContent(), /<i>vô<\/i> \(Tragédias\)/);
    await confere(p, 'familia'); await p.reload(); await toca(p, '[data-a=familia]'); await toca(p, '[data-v=impostor]'); assert.equal(await p.locator('.cartas .tira').count(), 1);
    await toca(p, '[data-a=apaga]'); assert.equal(await p.locator('.cartas .tira').count(), 0); console.log('ok: cartas da família');
  }
  { // sem armazenamento
    const ctx = await nav.newContext(); const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } }));
    await p.clock.install(); await p.goto(url); await preencher(p, 4); await toca(p, '[data-a=vai]'); await p.clock.runFor(3000); await toca(p, '[data-a=vai]'); console.log('ok: sem armazenamento');
  }
  }
  assert.deepEqual(erros, []); console.log('ok: nenhum erro no console');
  await nav.close();
})().catch(e => { console.error(e); process.exit(1); });
