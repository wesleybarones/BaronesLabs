const { chromium } = require('playwright'), path = require('path');
const nome = 'planner-2027' + (process.argv.includes('--branco') ? '-branco' : '');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, nome + '.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.emulateMedia({ media: 'print' });
  // nada pode sair da área da página nem invadir as abas
  console.log('estouros:', await p.evaluate(() => [...document.querySelectorAll('.corpo')].flatMap(c => {
    const r = c.getBoundingClientRect();
    return [...c.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return !e.closest('svg') && (q.bottom > r.bottom + 1 || q.right > r.right + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth); })
      .map(e => c.className + ' ' + e.tagName + ' ' + e.textContent.slice(0, 20));
  })));
  console.log('título sobre atalhos:', await p.evaluate(() => [...document.querySelectorAll('.atalhos')].filter(a => { const g = document.createRange(); g.selectNodeContents(a.parentNode.querySelector('h1')); return g.getBoundingClientRect().right + 6 > a.getBoundingClientRect().left; }).map(a => a.closest('section').id)));
  await p.pdf({ path: path.join(__dirname, nome + '.pdf'), preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  await b.close();
})();
