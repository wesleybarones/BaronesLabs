const { chromium } = require('playwright');
const L=[
 ['laryssa','https://dralaryssavargas.com.br','d'],['duda','https://duda-corretora.vercel.app','d'],['papel','https://www.papeldeparederj.com.br','d'],
 ['fabio','https://fabio-gomes-barber.vercel.app','d'],['flix','https://flix-barbershop.vercel.app','d'],['lizano','https://www.lizano.com.br','d'],
 ['lizanoapp','https://lizano-app.vercel.app','m'],['inverno','https://casa-do-inverno.vercel.app','m'],['hidrovia','https://www.hidroviasegura.com.br','m']];
(async()=>{const b=await chromium.launch();
for(const [n,u,k] of L){try{
 const ctx=await b.newContext(k==='d'?{viewport:{width:1280,height:1480},deviceScaleFactor:1}:{viewport:{width:393,height:828},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const p=await ctx.newPage();await p.goto(u,{waitUntil:'networkidle',timeout:45000}).catch(e=>console.log(n,'goto',e.message));
 await p.waitForTimeout(2000);await p.getByText('Aceitar todos').first().click({timeout:1500}).catch(()=>{});await p.waitForTimeout(500);
 const H=await p.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<Math.min(H,7000);y+=400){await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(150)}
 await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(1500);
 await p.screenshot({path:`assets/shots/${n}_top.png`});
 await p.screenshot({path:`assets/shots/${n}_full.png`,fullPage:true,clip:{x:0,y:0,width:k==='d'?1280:393,height:Math.min(H,k==='d'?6000:4000)}});
 const R=await p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){if(/R\$|\/m[eê]s/.test(t.textContent)){let el=t.parentElement;if(t.textContent.trim().length<6&&el.parentElement)el=el.parentElement;const b=el.getBoundingClientRect();if(b.width>0)o.push([b.x+scrollX,b.y+scrollY,b.width,b.height])}}return o});
 require('fs').writeFileSync(`assets/shots/${n}_prices.json`,JSON.stringify(R));console.log(n,H,R.length);await ctx.close();
}catch(e){console.log(n,'ERR',e.message)}}
await b.close()})();
