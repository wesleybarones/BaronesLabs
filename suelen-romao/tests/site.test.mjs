// Testes do site. Rodar: node suelen-romao/tests/site.test.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8765;
const URL = `http://127.0.0.1:${PORT}/`;
const WA = 'https://api.whatsapp.com/send?phone=5521971094507';

const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));

const browser = await chromium.launch();
const results = [];
async function test(name, fn, ctxOpts = {}) {
  const { freshVisit, oldVisitor, ...opts } = ctxOpts;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  // Visita de retorno por padrão: a abertura não aparece e não cobre a página nos outros testes.
  if (!freshVisit) await ctx.addInitScript(() => { try { sessionStorage.setItem('sr-intro', '1'); } catch (e) {} });
  // Quem já visitou antes (marca antiga, guardada para sempre) deve ver a abertura de novo.
  if (oldVisitor) await ctx.addInitScript(() => { try { localStorage.setItem('sr-intro', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(URL, { waitUntil: 'load' });
    await fn(page);
    if (errors.length) throw new Error('erros JS: ' + errors.join(' | '));
    results.push([name, true]);
  } catch (e) {
    results.push([name, false, e.message.split('\n')[0]]);
  } finally { await ctx.close(); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

await test('whatsapp buttons', async p => {
  const hrefs = await p.$$eval('a[data-cta="whatsapp"]', as => as.map(a => a.href));
  assert(hrefs.length >= 3, `esperava ≥3 botões WhatsApp, achei ${hrefs.length}`);
  for (const h of hrefs) assert(h.startsWith(WA), `href errado: ${h}`);
});

await test('menu renders all categories', async p => {
  assert(await p.locator('#menu button.cat').count() === 9, 'esperava 9 categorias');
  const txt = await p.locator('#menu').textContent();
  for (const s of ['R$ 146,70', 'R$ 186,60', 'À partir de R$ 950', 'R$ 70', 'Alta frequência'])
    assert(txt.includes(s), `menu sem "${s}"`);
});

await test('menu category toggles aria-expanded', async p => {
  const b = p.locator('#menu button.cat').first();
  assert(await b.getAttribute('aria-expanded') === 'false', 'deveria começar fechado');
  await b.click();
  assert(await b.getAttribute('aria-expanded') === 'true', 'clique não abriu');
  await b.focus(); await p.keyboard.press('Enter');
  assert(await b.getAttribute('aria-expanded') === 'false', 'Enter não fechou');
});

await test('hero video has poster', async p => {
  const v = await p.$eval('#topo video', v => ({ poster: v.getAttribute('poster'), muted: v.muted, pi: v.hasAttribute('playsinline'), loop: v.loop }));
  assert(v.poster && v.muted && v.pi && v.loop, JSON.stringify(v));
});

await test('no horizontal overflow at 375px', async p => {
  await p.waitForTimeout(300);
  const w = await p.evaluate(() => document.documentElement.scrollWidth);
  assert(w <= 375, `scrollWidth ${w}`);
}, { viewport: { width: 375, height: 812 } });

await test('reduced motion pauses hero video', async p => {
  await p.waitForTimeout(500);
  assert(await p.$eval('#topo video', v => v.paused), 'vídeo do topo deveria estar pausado');
}, { reducedMotion: 'reduce' });

await test('reel modal plays one and pauses on close', async p => {
  await p.locator('.reel').first().scrollIntoViewIfNeeded();
  await p.locator('.reel').first().click();
  const dlg = p.locator('#player');
  assert(await dlg.isVisible(), 'player não abriu');
  await p.waitForFunction(() => { const v = document.querySelector('#player video'); return v && !v.paused; }, null, { timeout: 5000 });
  assert(await p.$eval('#player video', v => v.muted === false), 'player deveria ter som');
  await p.locator('#player [data-close]').click();
  assert(await p.$eval('#player video', v => v.paused), 'fechar não pausou');
  assert(!(await dlg.isVisible()), 'player não fechou');
});

await test('hero shows three video columns on desktop', async p => {
  await p.waitForTimeout(600);
  const vis = await p.$$eval('#topo video', vs => vs.filter(v => v.getBoundingClientRect().width > 0).map(v => ({ w: v.getBoundingClientRect().width, paused: v.paused })));
  assert(vis.length === 3, `esperava 3 vídeos visíveis, achei ${vis.length}`);
  assert(vis.every(v => v.w < 600), 'colunas largas demais (vídeo esticado)');
  assert(vis.every(v => !v.paused), 'todos deveriam tocar');
}, { viewport: { width: 1440, height: 900 } });

await test('hero shows one video on phone', async p => {
  const n = await p.$$eval('#topo video', vs => vs.filter(v => v.getBoundingClientRect().width > 0).length);
  assert(n === 1, `esperava 1 vídeo visível no celular, achei ${n}`);
}, { viewport: { width: 390, height: 844 } });

await test('reel strip uses short muted loops', async p => {
  const srcs = await p.$$eval('.reel video[data-src]', vs => vs.map(v => v.dataset.src));
  assert(srcs.length === 4, `esperava 4 reels, achei ${srcs.length}`);
  for (const s of srcs) {
    assert(/-loop\.mp4$/.test(s), `reel usa arquivo completo: ${s}`);
    const r = await p.request.head(URL + s);
    const len = Number(r.headers()['content-length']);
    assert(r.ok() && len < 1200000, `${s} com ${len} bytes`);
  }
});

await test('player close button visible on small phone', async p => {
  await p.locator('.reel-open').click();
  const top = await p.locator('#player [data-close]').evaluate(b => b.getBoundingClientRect().top);
  assert(top >= 0, `botão fechar fora da tela (top ${top})`);
}, { viewport: { width: 375, height: 667 } });

await test('reels exposed as buttons', async p => {
  const n = await p.getByRole('button', { name: 'Essa reação diz tudo' }).count();
  assert(n === 1, `reel não aparece como botão (achei ${n})`);
});

await test('small copper text on cream meets AA contrast', async p => {
  const ratios = await p.$$eval('.light .eyebrow, .light .accent, .book__facts dt', els => {
    const lum = c => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    const bg = lum('rgb(244, 236, 227)');
    return els.map(e => { const l = lum(getComputedStyle(e).color); return (Math.max(l, bg) + .05) / (Math.min(l, bg) + .05); });
  });
  assert(ratios.length > 0, 'nenhum elemento');
  const min = Math.min(...ratios);
  assert(min >= 4.5, `contraste mínimo ${min.toFixed(2)}`);
});

await test('map follows SR.ADDRESS', async p => {
  const ok = await p.evaluate(() => document.querySelector('.book__map').src.includes(encodeURIComponent(window.SR.ADDRESS)));
  assert(ok, 'mapa não usa SR.ADDRESS');
});

await test('studio logo in nav and as favicon', async p => {
  const logo = await p.$eval('.nav__brand img', i => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 }));
  assert(/logo-s\.(webp|png)$/.test(logo.src) && logo.ok, `logo ausente: ${JSON.stringify(logo)}`);
  assert(await p.locator('.nav__mono').count() === 0, 'monograma antigo ainda presente');
  const icon = await p.$eval('link[rel="icon"]', l => l.getAttribute('href'));
  const r = await p.request.get(URL + icon);
  assert(r.ok(), `favicon ${icon} não encontrado`);
});

await test('address shown', async p => {
  const addr = await p.evaluate(() => window.SR.ADDRESS);
  const txt = await p.locator('#agende').textContent();
  assert(addr && txt.includes(addr), 'endereço ausente em #agende');
});

await test('academy section sells via masterclass whatsapp', async p => {
  assert(await p.locator('#academy').count() === 1, 'seção #academy ausente');
  assert(await p.locator('.nav__links a[href="#academy"]').count() === 1, 'menu sem link Academy');
  const hrefs = await p.$$eval('#academy a[data-cta="academy"]', as => as.map(a => a.href));
  assert(hrefs.length >= 1, 'sem botão da masterclass');
  for (const h of hrefs) assert(h.startsWith('https://api.whatsapp.com/send?phone=5521966298323'), `href errado: ${h}`);
  const img = p.locator('#academy img');
  await img.scrollIntoViewIfNeeded();
  await p.waitForFunction(() => { const i = document.querySelector('#academy img'); return i && i.complete && i.naturalWidth > 0; });
});

await test('intro plays on first visit, counts to 100, then reveals site', async p => {
  assert(await p.evaluate(() => document.documentElement.classList.contains('opening-on')), 'abertura não começou');
  assert(await p.locator('.opening').isVisible(), 'abertura invisível');
  await p.waitForFunction(() => document.querySelector('.opening__count')?.textContent === '100', null, { timeout: 4000 });
  await p.waitForFunction(() => !document.documentElement.classList.contains('opening-on'), null, { timeout: 3000 });
  assert(await p.locator('.opening').count() === 0 || !(await p.locator('.opening').isVisible()), 'abertura não saiu');
  assert(await p.evaluate(() => sessionStorage.getItem('sr-intro')) === '1', 'não marcou a visita');
  await p.reload();
  assert(!(await p.evaluate(() => document.documentElement.classList.contains('opening-on'))), 'abertura repetiu ao recarregar');
}, { freshVisit: true });

await test('intro plays again on a new visit, even after an old visit', async p => {
  assert(await p.evaluate(() => document.documentElement.classList.contains('opening-on')), 'abertura não tocou numa nova visita');
}, { freshVisit: true, oldVisitor: true });

await test('intro can be skipped with a tap', async p => {
  await p.locator('.opening').click();
  await p.waitForFunction(() => !document.documentElement.classList.contains('opening-on'), null, { timeout: 1500 });
}, { freshVisit: true });

await test('intro skipped when already seen in this visit', async p => {
  assert(!(await p.evaluate(() => document.documentElement.classList.contains('opening-on'))), 'abertura apareceu de novo');
});

await test('intro skipped with reduced motion', async p => {
  assert(!(await p.evaluate(() => document.documentElement.classList.contains('opening-on'))), 'abertura com movimento reduzido');
}, { freshVisit: true, reducedMotion: 'reduce' });

await test('titles rise word by word and keep their text', async p => {
  const h = p.locator('#sobre h2.title');
  assert(await h.locator('.w').count() >= 4, 'título não foi dividido em palavras');
  assert((await h.textContent()).replace(/\s+/g, ' ').trim() === 'Da favela para o mundo.', 'texto do título mudou');
  assert(!(await h.evaluate(e => e.classList.contains('is-in'))), 'título já revelado antes de rolar');
  await h.scrollIntoViewIfNeeded();
  await p.waitForFunction(() => document.querySelector('#sobre h2.title').classList.contains('is-in'), null, { timeout: 3000 });
  await p.waitForTimeout(1800);
  const t = await h.locator('.w > span').last().evaluate(e => getComputedStyle(e).transform);
  assert(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)', `palavra ainda deslocada: ${t}`);
});

await test('photos open like a curtain', async p => {
  for (const sel of ['.intro__photo', '.about__portrait', '.academy__photo']) {
    const f = p.locator(sel);
    const before = await f.evaluate(e => getComputedStyle(e).clipPath);
    assert(before !== 'none' && !/inset\(0px\)|circle\(50%/.test(before), `${sel} não começa fechada: ${before}`);
    await f.scrollIntoViewIfNeeded();
    await p.waitForFunction(s => document.querySelector(s).classList.contains('is-in'), sel, { timeout: 3000 });
  }
  await p.waitForTimeout(1800);
  for (const sel of ['.intro__photo', '.about__portrait', '.academy__photo']) {
    const after = await p.locator(sel).evaluate(e => getComputedStyle(e).clipPath);
    assert(/^(none|inset\(0px\)|circle\(75% at 50% 50%\))$/.test(after), `${sel} não abriu: ${after}`);
  }
});

await test('gallery and menu appear in sequence', async p => {
  const delays = await p.$$eval('.gallery img', els => els.map(e => parseFloat(getComputedStyle(e).transitionDelay)));
  assert(delays.length === 6 && delays.every((d, i) => i === 0 || d > delays[i - 1]), `galeria sem sequência: ${delays}`);
  const rows = await p.$$eval('#menu-list .cat-wrap', els => els.map(e => parseFloat(getComputedStyle(e).transitionDelay)));
  assert(rows.length >= 5 && rows.every((d, i) => i === 0 || d > rows[i - 1]), `menu sem cascata: ${rows}`);
  await p.locator('.gallery').scrollIntoViewIfNeeded();
  await p.waitForFunction(() => document.querySelector('.gallery').classList.contains('is-in'), null, { timeout: 3000 });
  await p.locator('#menu-list').scrollIntoViewIfNeeded();
  await p.waitForFunction(() => document.querySelector('#menu-list').classList.contains('is-in'), null, { timeout: 3000 });
});

await test('salon photo has parallax', async p => {
  const el = p.locator('.intro__parallax');
  assert(await el.count() === 1, 'sem camada de parallax');
  await p.evaluate(() => { const f = document.querySelector('.intro__photo'); window.scrollTo(0, f.offsetTop - innerHeight); });
  await p.waitForTimeout(300);
  const a = await el.evaluate(e => getComputedStyle(e).transform);
  await p.evaluate(() => window.scrollBy(0, 500));
  await p.waitForTimeout(300);
  const b = await el.evaluate(e => getComputedStyle(e).transform);
  assert(a !== b, `foto não se moveu: ${a} = ${b}`);
});

await test('reduced motion shows reveals static', async p => {
  assert(await p.locator('#sobre h2.title').evaluate(e => e.classList.contains('is-in')), 'título escondido');
  const c = await p.locator('.intro__photo').evaluate(e => getComputedStyle(e).clipPath);
  assert(c === 'none', `foto recortada com movimento reduzido: ${c}`);
  const t = await p.locator('.intro__parallax').evaluate(e => getComputedStyle(e).transform);
  assert(t === 'none', `parallax ativo com movimento reduzido: ${t}`);
}, { reducedMotion: 'reduce' });

await test('footer shows icons, handles, number, brand and logo watermark', async p => {
  const f = p.locator('footer');
  for (const h of ['@suelenromaobarra', '@suelenromao_']) {
    const a = f.locator('a', { hasText: h });
    assert(await a.count() === 1, `sem link ${h}`);
    assert(await a.locator('svg.icon-ig').count() === 1, `sem ícone do Instagram em ${h}`);
  }
  const wa = f.locator('a[data-cta="whatsapp"]');
  assert((await wa.textContent()).includes('(21) 97109-4507'), 'número do WhatsApp ausente');
  assert(await wa.locator('svg.icon-wa').count() === 1, 'sem ícone do WhatsApp');
  assert(await f.locator('.footer__mark').count() === 1, 'sem logo ao fundo');
  const font = await f.locator('.nav__name').evaluate(e => getComputedStyle(e).fontFamily);
  assert(/Montserrat/.test(font), `nome sem a fonte do cabeçalho: ${font}`);
  assert(await f.locator('.nav__logo').count() === 1, 'sem logo ao lado do nome');
});

await test('share preview uses absolute image and url', async p => {
  const meta = await p.evaluate(() => {
    const g = n => document.querySelector(`meta[property="${n}"], meta[name="${n}"]`)?.content;
    return { img: g('og:image'), url: g('og:url'), card: g('twitter:card'), w: g('og:image:width') };
  });
  const SITE = 'https://suelen-romao-barra.vercel.app/';
  assert(meta.img && meta.img.startsWith(SITE), `og:image não é absoluta: ${meta.img}`);
  assert(meta.url === SITE, `og:url errada: ${meta.url}`);
  assert(meta.card === 'summary_large_image', 'sem twitter:card');
  assert(meta.w === '1200', 'sem tamanho da imagem');
  const r = await p.request.get(URL + meta.img.slice(SITE.length));
  assert(r.ok(), 'imagem de compartilhamento não existe');
  assert(meta.img.endsWith('/compartilhar-cabelos.jpg'), `prévia não é a das 6 fotos de cabelos: ${meta.img}`);
  const ld = await p.evaluate(() => document.querySelector('script[type="application/ld+json"]')?.textContent || '');
  assert(ld.includes('compartilhar-cabelos.jpg'), 'dados do Google com imagem antiga');
});

await test('error page offers a way back', async p => {
  const r = await p.goto(URL + '404.html');
  assert(r.ok(), '404.html ausente');
  assert(/não encontrada/i.test(await p.locator('h1').textContent()), 'título da página de erro');
  assert(await p.locator('a[href="/"]').count() >= 1, 'sem link para o início');
  await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
});

await test('offline page shows when there is no internet', async p => {
  const ok = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 4000))]));
  assert(ok, 'service worker não registrado');
  await p.reload();
  await p.context().setOffline(true);
  await p.reload();
  const txt = await p.locator('body').textContent();
  assert(/sem internet/i.test(txt), 'página sem internet não apareceu');
  assert(await p.locator('a[href^="tel:"]').count() === 1, 'sem telefone para ligar');
  await p.context().setOffline(false);
});

await browser.close();
server.kill();
let fail = 0;
for (const [n, ok, m] of results) { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok ? '' : ' — ' + m}`); if (!ok) fail++; }
console.log(`${results.length - fail}/${results.length} passed`);
process.exit(fail ? 1 : 0);
