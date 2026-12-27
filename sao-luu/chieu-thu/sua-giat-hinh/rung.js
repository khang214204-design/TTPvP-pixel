// đi thật trong trang với nhịp hình không đều như điện thoại; đếm số lần người rung so với nền và so ảnh vẽ
const G=process.argv[2],{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const p=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'x'});r.end(fs.readFileSync(p))}).listen(0);
const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:800,height:360},deviceScaleFactor:1})).newPage();let e=0;p.on('pageerror',x=>{if(e++<5)console.log('LOI',x.stack.slice(0,300))});
await p.addInitScript(()=>{const r=window.requestAnimationFrame;window.requestAnimationFrame=f=>r(t=>{if(window.__dung)return;f(t)})});
await p.goto(`http://localhost:${sv.address().port}/index.html`);await p.waitForFunction(()=>window.Di&&window.Chieu?.BC,null,{timeout:40000});
const r=await p.evaluate(async()=>{await Di.sangCanh('ruong',{x:900,y:900});window.__dung=true;await new Promise(r=>setTimeout(r,120));
 let cx=0,cy=0;const S=Di.canh(),v0=S.ve;S.ve=o=>{cx=o.cx;cy=o.cy;return v0(o)};let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const kq={};
 for(const [ten,ph,x,y] of [['ngang',['ArrowRight'],760,1010],['chéo',['ArrowRight','ArrowDown'],900,830],['dọc',['ArrowDown'],1207,800],['sát mép',['ArrowRight'],300,2060]]){
  Di.ng.x=x;Di.ng.y=y;for(let i=0;i<40;i++)Di.buoc(.05);for(const k of ph)dispatchEvent(new KeyboardEvent('keydown',{code:k}));for(let i=0;i<12;i++)Di.buoc(1/60);
  let rung=0,lui=0,lc=null,n=0,cu=null,dc=null;const x0=Di.ng.x,y0=Di.ng.y;
  for(let i=0;i<70;i++){Di.buoc(rnd()<.15?1/30:1/60);Di.ve(1/60);const u=Math.round(Di.ng.x)-cx,w=Math.round(Di.ng.y)-cy;if(lc){const a=u-lc[0],b=w-lc[1];if(a||b){rung++;if(dc&&(a*dc[0]<0||b*dc[1]<0))lui++;dc=[a,b]}}lc=[u,w];n++}
  for(const k of ph)dispatchEvent(new KeyboardEvent('keyup',{code:k}));kq[ten]=`${n} khung, người lệch so với khung hình ${rung} lần, giật ngược ${lui}, đi ${Math.round(Di.ng.x-x0)},${Math.round(Di.ng.y-y0)}`}
 Di.ng.x=1300;Di.ng.y=1530;for(let i=0;i<60;i++)Di.buoc(.05);
 return kq});console.log(r);
// tốc độ vẽ
console.log(await p.evaluate(()=>{const g=document.getElementById('man').getContext('2d');const t=performance.now();for(let i=0;i<60;i++){Di.ve(1/60);g.getImageData(0,0,1,1)}return 'vẽ '+((performance.now()-t)/60).toFixed(2)+' ms một khung'}));
for(const h of [11,18,22]){await p.evaluate(h=>{Buoi.h=h;Di.may.x=Math.round(Di.may.x);Di.may.y=Math.round(Di.may.y);Di.ve(0)},h);await p.locator('#man').screenshot({path:`/tmp/ch/r${process.argv[3]}-${h}.png`})}
await b.close();sv.close()})()
