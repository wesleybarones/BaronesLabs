// usage: node render.js frames <out_dir> t1 t2 ...   |  node render.js video <out.mp4>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [mode, out, ...ts] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('file://' + path.join(__dirname, process.env.PAGE||'reel.html'));
  await page.evaluate(() => window.ready);
  if (mode === 'frames') {
    for (const t of ts) {
      await page.evaluate(t => new Promise(r => { render(+t); Promise.all([...document.images].map(i=>i.complete?0:i.decode().catch(()=>{}))).then(()=>requestAnimationFrame(() => requestAnimationFrame(r))); }), t);
      await page.screenshot({ path: `${out}/f_${t}.png` });
    }
  } else {
    const FPS = 30, N = 32 * FPS;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) {
      await page.evaluate(t => new Promise(r => { render(t); Promise.all([...document.images].map(i=>i.complete?0:i.decode().catch(()=>{}))).then(()=>requestAnimationFrame(() => requestAnimationFrame(r))); }), i / FPS);
      const buf = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 60 === 0) console.log('frame', i);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
