const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const C='#00F0FF',M='#E33BE0',Y='#FFE600',WH='#F4F7FA',N=9,J=930;
// traco neon da marca: magenta deslocado atras, ciano na frente
const neon=(d,w=7)=>`<path d="${d}" stroke="${M}" stroke-width="${w}" transform="translate(-6 5)" class="g m"/><path d="${d}" stroke="${C}" stroke-width="${w}" class="g c"/>`;
const dot=(x,y,r=15)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${Y}" class="d"/>`;
const hex=(x,y,r)=>'M'+Array.from({length:6},(_,i)=>{const a=-Math.PI/6+i*Math.PI/3;return(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const rr=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
const svg=s=>`<svg viewBox="0 0 1080 1350" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const T=(x,y,s,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${WH}" font-family="Ox" font-weight="700" ${o}>${t}</text>`;
const box=(x,y,w,h,st,inner)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}">${inner}</div>`;
const head=(h,p)=>`<div class="top"><h2>${h}</h2><p>${p}</p></div>`;
const mid='text-anchor="middle"';
const ico={ // icones simples, mesmo traco
 agenda:'M4 9H44M12 2V12M36 2V12M4 6H44V44H4ZM15 27L22 34L34 20',
 pedido:'M8 4H40V44L32 38L24 44L16 38L8 44ZM16 15H32M16 25H32',
 cliente:'M24 22A9 9 0 1 0 24 4A9 9 0 0 0 24 22ZM6 44C6 24 42 24 42 44',
 caixa:'M4 44H44M10 44V28M24 44V16M38 44V6'};
const tile=(x,y,k,t,s)=>box(x,y,366,196,'',`<svg style="position:absolute;left:28px;top:28px;width:56px;height:56px" viewBox="0 0 48 48" fill="none" stroke="${Y}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${ico[k]}"/></svg><b class="tt">${t}</b><span class="ts">${s}</span>`);
const nota=(x,y,r,t)=>box(x,y,330,120,`transform:rotate(${r}deg);background:#1A1E2B;border-radius:10px;display:flex;align-items:center;justify-content:center;font:600 36px Inter;color:#C9D1DE`,t);
const phone=(x,y,w,h,t,rows,btn)=>box(x,y,w,h,'background:#12151F;border-radius:38px;padding:44px 24px;box-sizing:border-box',`<b class="pt">${t}</b>${rows.map(r=>`<i class="pr ${r[1]||''}">${r[0]}</i>`).join('')}<i class="pb">${btn}</i>`);

const S=[
// 1 capa
`<img class="foto" src="foto.jpg"><div class="sh"></div><h1>Site,<br>sistema<br>ou <em>app?</em></h1><p class="sub">Descubra do que o seu negócio precisa.</p>`+svg(neon('M760 930H1086')+dot(760,930)),
// 2
head('Cada um resolve <em>um problema.</em>','Se a ferramenta é errada, você paga e o problema continua. Veja qual é o seu caso.')+
 svg(neon(`M-6 ${J}H150M150 ${J}L${150} 800Q150 760 205 760H330M150 ${J}V1045Q150 1100 205 1100H330M150 ${J}H590`)+neon(`M830 ${J}H1086`)+dot(150,J)+
 [[445,760,'Site'],[710,J,'Sistema'],[445,1100,'App']].map(h=>`<path d="${hex(h[0],h[1],118)}" fill="#0B0C11"/>`+neon(hex(h[0],h[1],118))+T(h[0],h[1]+15,44,h[2],mid)).join('')),
// 3 site
head('Ninguém te acha no Google? <em>Site.</em>','Quem procura o seu serviço precisa encontrar você, entender o que faz e chamar no WhatsApp.')+
 box(110,700,860,490,'border-radius:26px;overflow:hidden;background:#12151F',`<img src="lizano-desktop.webp" style="position:absolute;top:56px;width:860px"><i style="position:absolute;left:30px;top:20px;width:18px;height:18px;border-radius:9px;background:${M};box-shadow:32px 0 ${C},64px 0 #4A536B"></i><span style="position:absolute;right:30px;top:10px;font:600 28px Inter;color:#AEB8C8">lizano.com.br</span>`)+
 svg(neon(`M-6 ${J}H110`)+neon(rr(110,700,860,490,26))+neon(`M970 ${J}H1086`)+dot(970,700)),
// 4 sistema problema
head('Controla tudo no caderno? <em>Sistema.</em>','Agenda num lugar, pedido em outro, cobrança na cabeça. Uma hora alguma coisa se perde.')+
 svg(neon(`M-6 ${J}C160 ${J} 250 690 420 760S330 1130 520 1120S760 820 590 790S330 960 480 1010S860 1010 800 880S560 860 640 960S860 ${J} 960 ${J}H1086`)+dot(960,J))+nota(130,735,-7,'Ana, quinta 15h?')+nota(590,715,5,'cobrar o João')+nota(160,1030,6,'3 pedidos no zap')+nota(620,1040,-6,'ligar p/ cliente'),
// 5 sistema solucao
head('Um sistema junta tudo <em>numa tela só.</em>','Feito pro jeito que você trabalha. Você abre e sabe como está o dia.')+
 box(150,700,780,490,'',tile(0,24,'agenda','Agenda','Quem vem hoje').replace(/left:0px/,'left:12px')+tile(402,24,'pedido','Pedidos','O que falta entregar')+tile(12,262,'cliente','Clientes','Histórico de cada um')+tile(402,262,'caixa','Financeiro','O que entrou e saiu'))+
 svg(`<path d="M540 720V1170M170 945H910" stroke="#2C3346" stroke-width="3"/>`+neon(`M-6 ${J}H130`)+neon(rr(130,700,820,490,26))+neon(`M950 ${J}H1086`)+dot(950,700)),
// 6 app problema
head('Seu cliente volta sempre? <em>App.</em>','Com o seu ícone no celular dele, marcar de novo ou repetir o pedido leva poucos toques.')+
 box(330,660,420,540,'background:linear-gradient(#171B28,#0E1018);border-radius:56px;overflow:hidden',
  `<div style="margin:44px 24px 0;background:#262C3D;border-radius:24px;padding:20px 24px;font:500 28px/1.35 Inter;color:#DDE3EC"><b style="font:700 30px Ox;color:${WH}">Seu negócio</b><br>Seu horário é amanhã às 15h</div><div style="display:grid;grid-template-columns:repeat(3,92px);gap:30px 27px;margin:36px 45px">${Array.from({length:6},(_,i)=>`<i style="height:92px;border-radius:24px;background:#232838;${i==4?`background:${C};box-shadow:0 0 34px ${C}88;font:800 32px/92px Ox;text-align:center;color:#0B0C11`:''}">${i==4?'Você':''}</i>`).join('')}</div>`)+
 svg(neon(`M-6 ${J}H330`)+neon(rr(330,660,420,540,56))+neon(`M750 ${J}H1086`)+dot(750,J)),
// 7 app solucao
head('O que cabe no <em>seu app:</em>','Cada negócio pede o seu. Estes são três caminhos comuns.')+
 phone(70,650,290,540,'Agendar',[['Qui, 14h'],['Qui, 15h','on'],['Qui, 16h']],'Confirmar')+phone(395,650,290,540,'Pedir',[['Combo 1','on'],['Combo 2'],['Bebidas']],'Fazer pedido')+phone(720,650,290,540,'Clube',[['Plano ativo','on'],['Meus cortes'],['Benefícios']],'Usar hoje')+
 svg(neon(`M-6 ${J}H70M360 ${J}H395M685 ${J}H720M1010 ${J}H1086`)+[70,395,720].map(x=>neon(rr(x,650,290,540,38))).join('')+dot(1010,J)),
// 8 resumo
`<div class="top"><h2>Qual é o <em>seu caso?</em></h2></div>`+[['Ninguém me acha','Site'],['Vivo apagando incêndio','Sistema'],['Meu cliente volta sempre','App']].map((r,i)=>box(110,400+i*250,860,210,'',`<span style="position:absolute;left:0;top:18px;font:500 42px Inter;color:#C9D1DE">${r[0]}</span><b style="position:absolute;left:0;top:78px;font:700 104px/1 Ox;color:${C}">${r[1]}</b>`)).join('')+
 svg(`<path d="M110 625H970M110 875H970" stroke="#2C3346" stroke-width="3"/>`+neon(`M-6 ${J}H30Q60 ${J} 60 960V1100Q60 1160 120 1160H960Q1020 1160 1020 1100V960Q1020 ${J} 1050 ${J}H1086`)+dot(1020,1030)),
// 9 CTA
`<div class="top"><h2>Me chama no <em>direct.</em></h2><p>Conta em uma frase o que está travando no seu negócio. Eu te digo se é site, sistema ou app.</p></div>`+
 `<img src="../../../motion/brand/logo-neon-icone.png" style="position:absolute;left:315px;top:${J-245}px;width:490px">`+
 svg(neon(`M-6 ${J}H340`)+T(556,1222,58,'BARONESLABS',mid+' letter-spacing="6"'))
];
const css=`@font-face{font-family:Ox;src:url(ox.woff2);font-weight:200 800}@font-face{font-family:Inter;src:url(Inter-Medium.otf);font-weight:500}@font-face{font-family:Inter;src:url(Inter-SemiBold.otf);font-weight:600}
body{margin:0}section{position:relative;width:1080px;height:1350px;overflow:hidden;background:#0B0C11;color:${WH}}svg{position:absolute;inset:0}section>svg{width:1080px;height:1350px}
.g.c{filter:drop-shadow(0 0 9px ${C}99)}.g.m{filter:drop-shadow(0 0 9px ${M}99)}.d{filter:drop-shadow(0 0 14px ${Y})}
em{font-style:normal;color:${C}}i{font-style:normal;display:block}
h1{position:absolute;left:120px;top:688px;margin:0;font:700 158px/.95 Ox;letter-spacing:-2px}h1 em{color:${Y}}
.sub{position:absolute;left:124px;top:1152px;margin:0;font:500 42px Inter;color:#DDE3EC}
.foto{position:absolute;width:1080px;top:-70px}.sh{position:absolute;inset:0;background:linear-gradient(rgba(11,12,17,0) 40%,rgba(11,12,17,.9) 64%,#0B0C11 82%)}
.top{position:absolute;left:110px;right:100px;top:110px}h2{margin:0;font:700 96px/1.04 Ox;letter-spacing:-1px;text-wrap:balance}.top p{margin:30px 0 0;font:500 41px/1.4 Inter;color:#C9D1DE;text-wrap:pretty}
.tt{position:absolute;left:28px;top:98px;font:700 46px Ox}.ts{position:absolute;left:28px;top:154px;font:500 32px Inter;color:#AEB8C8;white-space:nowrap}
.pt{font:700 46px Ox;display:block;margin-bottom:28px}.pr{font:500 32px/76px Inter;background:#1F2433;border-radius:16px;padding:0 20px;margin-bottom:16px;color:#C9D1DE}.pr.on{background:#0B3A43;color:${C};font-weight:600}.pb{font:700 32px/80px Ox;background:${C};color:#0B0C11;border-radius:18px;text-align:center;margin-top:26px}
.f{position:absolute;left:110px;right:110px;bottom:46px;display:flex;justify-content:space-between;font:600 32px Inter;color:#AEB8C8}`;
fs.writeFileSync('index.html',`<!DOCTYPE html><meta charset=utf-8><style>${css}</style>`+S.map((s,i)=>`<section>${s}<div class="f"><span>@wesleybarones</span><span>${i+1}/${N}</span></div></section>`).join(''));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350}});await p.goto('file://'+path.resolve('index.html'));await p.evaluate(()=>document.fonts.ready);
const s=await p.$$('section');for(let i=0;i<s.length;i++)await s[i].screenshot({path:`../${i+1}.png`});await b.close()})();
