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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...ctxOpts });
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

await test('address shown', async p => {
  const addr = await p.evaluate(() => window.SR.ADDRESS);
  const txt = await p.locator('#agende').textContent();
  assert(addr && txt.includes(addr), 'endereço ausente em #agende');
});

await browser.close();
server.kill();
let fail = 0;
for (const [n, ok, m] of results) { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok ? '' : ' — ' + m}`); if (!ok) fail++; }
console.log(`${results.length - fail}/${results.length} passed`);
process.exit(fail ? 1 : 0);
