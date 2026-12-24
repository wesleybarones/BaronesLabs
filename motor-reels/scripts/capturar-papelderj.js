const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], hasTouch: false, isMobile: true, viewport: { width: 390, height: 796 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('https://www.papeldeparederj.com.br/', { waitUntil: 'networkidle', timeout: 60000 });
  const H = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += 500) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(150); }
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); });
  // recarrega pra pegar a abertura do hero
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, d: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(()=>{}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 780, maxHeight: 1592, everyNthFrame: 1 });
  const t0 = Date.now();
  const marca = []; const m = (n) => { marca.push([n, (Date.now() - t0) / 1000]); };
  const rolar = (de, ate, ms) => page.evaluate(async ([de, ate, ms]) => {
    const s = performance.now(); const e = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
    await new Promise(r => { const f = () => { const p = Math.min(1, (performance.now()-s)/ms); window.scrollTo(0, de + (ate-de)*e(p)); p < 1 ? requestAnimationFrame(f) : r(); }; f(); });
  }, [de, ate, ms]);
  const ir = async (y, ms = 700) => { const de = await page.evaluate(() => scrollY); await rolar(de, y, ms); };
  const yTxt = (t) => page.evaluate(t => { const e = [...document.querySelectorAll('h2,h3')].find(e => e.textContent.includes(t)); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; }, t);
  const topo = (sel, i = 0) => page.evaluate(([s, i]) => { const e = document.querySelectorAll(s)[i]; return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; }, [sel, i]);
  const arrastar = async (bx, de, ate, ms) => {
    const y = bx.y + bx.height * 0.5; const X = p => bx.x + bx.width * p / 100;
    await page.mouse.move(X(de), y); await page.mouse.down();
    const n = Math.max(4, Math.round(ms / 70));
    for (let k = 1; k <= n; k++) { const t = k / n; const e = t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2; await page.mouse.move(X(de + (ate-de)*e), y); }
    await page.mouse.up();
  };
  const clicar = async (txt, nth = 0) => { await page.locator('button', { hasText: txt }).nth(nth).click({ timeout: 2000, noWaitAfter: true }).catch(e => console.log('clique', txt, e.message.split('\n')[0])); };

  m('hero'); await page.waitForTimeout(3500); await rolar(0, 520, 2200); await page.waitForTimeout(1800);
  m('antes'); await ir(1640, 900); await page.waitForTimeout(400);
  const bx = await page.locator('.ba-handle').first().locator('xpath=..').boundingBox();
  console.log('ba', JSON.stringify(bx));
  await arrastar(bx, 50, 8, 900); await arrastar(bx, 8, 92, 1400); await arrastar(bx, 92, 50, 700);
  await ir(1880, 600);
  const th = page.locator('button:has(img)').nth(2); await th.click({ timeout: 2000 }).catch(e => console.log('thumb', e.message.split('\n')[0]));
  await page.waitForTimeout(700); await ir(1640, 600);
  await arrastar(bx, 50, 10, 800); await arrastar(bx, 10, 90, 1200); await arrastar(bx, 90, 50, 600);
  m('ambientes'); await ir(2720, 900); await page.waitForTimeout(800);
  await clicar('Escritórios e empresas'); await page.waitForTimeout(1500);
  await clicar('Área gourmet'); await page.waitForTimeout(1500);
  m('camada'); await ir(4150, 900); await page.waitForTimeout(600); await rolar(4150, 4600, 2200); await page.waitForTimeout(600);
  m('limpeza'); const yl = await topo('h3', 0); await ir(5080, 900); await page.waitForTimeout(500);
  await clicar('Vinil comum'); await page.waitForTimeout(2300); await clicar('Dupla Camada', 0); await page.waitForTimeout(2500);
  m('compar'); await ir(6080, 900); await page.waitForTimeout(500);
  await clicar('Pintura'); await page.waitForTimeout(1300); await clicar('Papel com cola'); await page.waitForTimeout(1300); await clicar('Dupla Camada', 1); await page.waitForTimeout(1500);
  m('video'); const yv = await topo('video'); console.log('yv', yv, await yTxt('Começamos'), await yTxt('Só paga')); await ir(yv - 120, 1000);
  await page.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 0; v.play(); }); await page.waitForTimeout(3500);
  m('paga'); await ir((await yTxt('Só paga quando')) - 60, 1000); await page.waitForTimeout(2000);
  m('faq'); await ir((await yTxt('Perguntas')) - 40, 1000); await page.waitForTimeout(500);
  await page.locator('button', { hasText: 'Dá para remover depois?' }).first().click({ noWaitAfter: true }).catch(e => console.log('faq', e.message.split('\n')[0]));
  await page.waitForTimeout(2300);
  m('fim');
  await cdp.send('Page.stopScreencast');
  console.log(JSON.stringify(marca));
  fs.mkdirSync(OUT, { recursive: true });
  const T0 = frames[0].t;
  const lista = frames.map((f, i) => { const n = `${OUT}/f${String(i).padStart(5, '0')}.jpg`; fs.writeFileSync(n, Buffer.from(f.d, 'base64')); return [n, f.t - T0]; });
  let txt = ''; for (let i = 0; i < lista.length; i++) { const d = i < lista.length - 1 ? lista[i+1][1] - lista[i][1] : 0.04; txt += `file '${lista[i][0]}'\nduration ${d.toFixed(4)}\n`; }
  txt += `file '${lista[lista.length-1][0]}'\n`;
  fs.writeFileSync(`${OUT}/lista.txt`, txt);
  fs.writeFileSync(`${OUT}/marcas.json`, JSON.stringify(marca));
  console.log('frames', frames.length, 'dur', lista[lista.length-1][1]);
  await b.close();
})();
