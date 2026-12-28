const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{const s=http.createServer((q,r)=>{const f=__dirname+'/'+q.url.slice(1);fs.existsSync(f)?(r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('jpg')?'image/jpeg':f.endsWith('png')?'image/png':'font/woff2'),r.end(fs.readFileSync(f))):(r.statusCode=404,r.end())}).listen(8146+(process.argv[2]=='still'?9:+process.argv[4]||0));
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${8146+(process.argv[2]=='still'?9:+process.argv[4]||0)}/index.html`);await p.evaluate(()=>ready.then(()=>1));
const shot=async t=>Buffer.from((await p.evaluate(t=>{draw(t);return c.toDataURL('image/jpeg',.96)},t)).split(',')[1],'base64');
const a=process.argv.slice(2);if(a[0]!='still'&&!(+a[0]))fs.writeFileSync('ev.json',JSON.stringify(await p.evaluate(()=>EV)));
if(a[0]=='still'){for(const [i,t] of a.slice(1).entries())fs.writeFileSync(`s_${String(i).padStart(2,'0')}.jpg`,await shot(+t))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','medium','-profile:v','high','-level','4.1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',process.argv[4]?`p${process.argv[4]}.mp4`:'silent.mp4'],{stdio:['pipe','inherit','inherit']});
const [A,B,K]=a.length?a.map(Number):[0,870,''];for(let i=A;i<B;i++){const d=await shot(i/30);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();s.close()})()
