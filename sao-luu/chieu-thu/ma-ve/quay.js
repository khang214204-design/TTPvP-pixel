const {chromium}=require('playwright'),{spawn}=require('child_process'),http=require('http'),fs=require('fs'),path=require('path');
const G='/tmp/ch/game';const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'x'});r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('LOI',e.message));p.on('console',m=>console.log(m.text()));
await p.goto(`http://localhost:${sv.address().port}/chieu-thu.html`);const N=await p.evaluate(()=>window.sanSang);console.log(N,N/60);
const lay=(n)=>p.evaluate(n=>{khungSo(n);return document.getElementById('ra').toDataURL('image/jpeg',.93).slice(23)},n);
if(process.argv[2]==='xem'){const[a,z]=[+process.argv[3],process.argv[4]];const ds=await p.evaluate(([c,g])=>DS.map((d,i)=>[d,i]).filter(([d])=>d[0]===c&&d[3]===g).map(x=>x[1]),[a,z==='gan'?1:0]);
 const buoc=+process.argv[5]||10,t0=+process.argv[6]||0,t1=+process.argv[7]||1e9;fs.rmSync('/tmp/ch/thu',{recursive:true,force:true});fs.mkdirSync('/tmp/ch/thu');let k=0;for(let i=t0;i<Math.min(ds.length,t1);i+=buoc)fs.writeFileSync(`/tmp/ch/thu/${String(k++).padStart(3,'0')}.jpg`,Buffer.from(await lay(ds[i]),'base64'));console.log(k)}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','60','-i','-','-c:v','libx264','-crf','19','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',process.argv[3]],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<N;i++){if(!ff.stdin.write(Buffer.from(await lay(i),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',c=>{console.log('ffmpeg',c);r()}))}
await b.close();sv.close()})();
