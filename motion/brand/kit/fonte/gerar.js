// node gerar.js : gera o kit a partir de ../../logo-neon-icone.png (sem redesenhar a logo)
const {chromium}=require('playwright'),fs=require('fs'),p=require('path');
const b=(f,m)=>`data:${m};base64,${fs.readFileSync(p.join(__dirname,f)).toString('base64')}`;
const L=b('../../logo-neon-icone.png','image/png'),F7=b('cp700.woff2','font/woff2'),F5=b('cp500.woff2','font/woff2'),FOTO=b('../../../../8k.webp','image/webp');
// r = raio do hexagono; o arquivo tem 1024px, centro em (504,512) e raio 396
const logo=(x,y,r)=>{const k=r/396;return `<img src="${L}" style="position:absolute;left:${x-504*k}px;top:${y-512*k}px;width:${1024*k}px">`};
const txt=(s,x,y,z,o={})=>`<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);font:${o.w||700} ${z}px/1 CP;letter-spacing:${o.ls||'.04em'};color:${o.c||'#F4F7FA'};white-space:nowrap">${s}</div>`;
const fundo=(w,h,gx,gy,g)=>{const R=Math.max(70,Math.min(w,h)*.09),W=Math.sqrt(3)*R;let d='';for(let j=-1;j*1.5*R<h+2*R;j++)for(let i=-1;i*W<w+W;i++){const cx=i*W+(j&1?W/2:0),cy=j*1.5*R;d+='M'+[0,1,2,3,4,5].map(n=>{const a=Math.PI/6+n*Math.PI/3;return (cx+R*Math.cos(a)).toFixed(1)+' '+(cy+R*Math.sin(a)).toFixed(1)}).join('L')+'Z'}
 return `<svg width="${w}" height="${h}" style="position:absolute;inset:0"><defs><radialGradient id="m" gradientUnits="userSpaceOnUse" cx="${gx}" cy="${gy}" r="${g*2.2}"><stop offset=".25" stop-color="#000"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#777"/></radialGradient><mask id="k"><rect width="100%" height="100%" fill="url(#m)"/></mask></defs><path d="${d}" fill="none" stroke="#00F0FF" stroke-opacity=".11" stroke-width="2" mask="url(#k)"/></svg>`};
const D='sites, sistemas e apps',U='baroneslabs.com.br',G='#9AA9BC',C='#00F0FF';
const full=(w,h,x,y,r,o={})=>fundo(w,h,x,y,r*1.6)+logo(x,y,r)+txt('BARONESLABS',x,y+r*1.35,r*.37)+(o.d?txt(D,x,y+r*1.78,r*.21,{w:500,c:G}):'')+(o.u?txt(U,x,y+r*2.1,r*.2,{w:500,c:C}):'');
const A={
'logo-com-nome':[1200,1200,logo(600,500,400)+txt('BARONESLABS',600,1040,126),0],
'logo-fundo-claro':[1200,1200,`<div style="position:absolute;inset:60px;border-radius:120px;background:#0B0C11"></div>`+logo(600,500,320)+txt('BARONESLABS',600,940,108),0],
'marca-dagua':[400,400,logo(200,200,165),0],
'foto-de-perfil':[1080,1080,logo(540,540,350)],
'capa-reels':[1080,1920,fundo(1080,1920,540,1400,300)+logo(540,1400,130)+txt('BARONESLABS',540,1580,56)],
'capa-reels-foto':[1080,1920,`<img src="${FOTO}" style="position:absolute;height:1920px;left:-233px;top:-60px"><div style="position:absolute;inset:0;background:linear-gradient(transparent 45%,rgba(11,12,17,.94) 66%,#0B0C11 95%)"></div>`+logo(540,1490,95)+txt('BARONESLABS',540,1625,42)],
'capa-post-carrossel':[1080,1350,fundo(1080,1350,540,1130,250)+logo(540,1100,105)+txt('BARONESLABS',540,1248,46)],
'story-encerramento':[1080,1920,full(1080,1920,540,760,320,{d:1})+txt('Me chama no direct',540,1460,68,{c:C})],
'capa-youtube':[2560,1440,full(2560,1440,1280,672,130,{d:1})],
'capa-facebook':[1640,624,full(1640,624,820,235,150,{d:1,u:1})],
'capa-linkedin':[1584,396,full(1584,396,1150,145,105)+txt(U,1150,343,30,{w:500,c:C})],
'capa-google':[1920,1080,full(1920,1080,960,420,260,{d:1,u:1})],
'imagem-de-link':[1200,630,full(1200,630,600,235,155,{d:1,u:1})]};
(async()=>{const br=await chromium.launch(),pg=await br.newPage();for(const[n,[w,h,c,bg=1]]of Object.entries(A)){await pg.setViewportSize({width:w,height:h});await pg.setContent(`<style>@font-face{font-family:CP;font-weight:700;src:url(${F7})}@font-face{font-family:CP;font-weight:500;src:url(${F5})}body{margin:0;overflow:hidden;${bg?'background:#0B0C11':''}}</style>${c}`);await pg.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));await pg.screenshot({path:p.join(__dirname,'..',n+'.png'),omitBackground:!bg})}await br.close()})()
