const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], hasTouch: false, isMobile: true, viewport: { width: 390, height: 796 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('https://dralaryssavargas.com.br/', { waitUntil: 'networkidle' });
  // pré-carrega tudo
  const H = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += 600) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelectorAll('video').forEach(v => { v.muted = true; v.loop = true; v.currentTime = 0; v.play().catch(()=>{}); }); });
  await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, d: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(()=>{}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 780, maxHeight: 1592, everyNthFrame: 1 });
  const t0 = Date.now();
  const marca = []; const m = (n) => marca.push([n, (Date.now() - t0) / 1000]);
  const rolar = (de, ate, ms) => page.evaluate(async ([de, ate, ms]) => {
    const s = performance.now(); const e = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
    await new Promise(r => { const f = () => { const p = Math.min(1, (performance.now()-s)/ms); window.scrollTo(0, de + (ate-de)*e(p)); p < 1 ? requestAnimationFrame(f) : r(); }; f(); });
  }, [de, ate, ms]);
  const ir = async (y, ms = 700) => { const de = await page.evaluate(() => scrollY); await rolar(de, y, ms); };
  const slider = async (i, de, ate, ms) => {
    const bx = await page.locator('[data-sem-swipe]').nth(i).boundingBox();
    const y = bx.y + bx.height * 0.62; const X = p => bx.x + bx.width * p / 100;
    await page.mouse.move(X(de), y); await page.mouse.down();
    const n = Math.round(ms / 70);
    for (let k = 1; k <= n; k++) { const t = k / n; const e = t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2; await page.mouse.move(X(de + (ate-de)*e), y); }
    await page.mouse.up();
  };
  await page.waitForTimeout(500);
  m('hero'); await page.waitForTimeout(1200); await rolar(0, 420, 2200); await page.waitForTimeout(800);
  m('sobre'); await ir(1420); await page.waitForTimeout(2200);
  m('proced'); await ir(2760); await page.waitForTimeout(500); await rolar(2760, 3700, 2400);
  m('antes'); await ir(7440); await page.waitForTimeout(300);
  const ys = await page.evaluate(() => [...document.querySelectorAll('input[type=range]')].map(e => e.getBoundingClientRect().top + scrollY));
  console.log('sliders', ys);
  await slider(0, 50, 10, 900); await slider(0, 10, 90, 1300); await slider(0, 90, 50, 700);
  await rolar(7440, 7880, 900); await slider(1, 50, 90, 800); await slider(1, 90, 15, 1100); await slider(1, 15, 50, 600);
  m('depo'); await ir(9280); await page.waitForTimeout(600); await rolar(9280, 9700, 1800);
  m('quiz'); await ir(10300); await page.waitForTimeout(500);
  for (const t of ['Lábios', 'Linhas de expressão']) { await page.locator('button', { hasText: t }).first().click({ timeout: 1500 }).catch(e => console.log('quiz', e.message)); await page.waitForTimeout(600); }
  await rolar(10300, 10550, 900); await page.waitForTimeout(600);
  m('faq'); await ir(13620); await page.waitForTimeout(400);
  await page.getByText('O procedimento dói?').first().click().catch(e => console.log('faq', e.message));
  await page.waitForTimeout(2200);
  m('fim');
  await cdp.send('Page.stopScreencast');
  console.log(JSON.stringify(marca));
  fs.mkdirSync(OUT, { recursive: true });
  const T0 = frames[0].t;
  const lista = frames.map((f, i) => { const n = `${OUT}/f${String(i).padStart(5, '0')}.jpg`; fs.writeFileSync(n, Buffer.from(f.d, 'base64')); return [n, f.t - T0]; });
  let txt = ''; for (let i = 0; i < lista.length; i++) { const d = i < lista.length - 1 ? lista[i+1][1] - lista[i][1] : 0.04; txt += `file '${lista[i][0]}'\nduration ${d.toFixed(4)}\n`; }
  txt += `file '${lista[lista.length-1][0]}'\n`;
  fs.writeFileSync(`${OUT}/lista.txt`, txt);
  fs.writeFileSync(`${OUT}/marcas.json`, JSON.stringify({ marca, inicioScreencast: (frames[0].t*1000 - t0)/1000 }));
  console.log('frames', frames.length, 'dur', lista[lista.length-1][1]);
  await b.close();
})();
