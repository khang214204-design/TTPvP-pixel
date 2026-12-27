const G=process.argv[2],{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const p=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'x'});r.end(fs.readFileSync(p))}).listen(0);
const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:800,height:360}})).newPage();p.on('pageerror',x=>console.log('LOI',x.stack.slice(0,300)));
await p.addInitScript(()=>{const r=window.requestAnimationFrame;window.requestAnimationFrame=f=>r(t=>{if(window.__dung)return;f(t)})});
await p.goto(`http://localhost:${sv.address().port}/index.html`);await p.waitForFunction(()=>window.Di&&window.Chieu?.BC,null,{timeout:40000});
console.log(await p.evaluate(async()=>{window.__dung=true;await new Promise(r=>setTimeout(r,100));const {ng}=Di,out=[];let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 for(const ma of ['lang','ruong','thanh']){await Di.sangCanh(ma);const S=Di.canh(),[x0,y0,x1,y1]=S.gioiHan,cua=S.cua;let ok=0,n=0,ls=[],lui=0;if(S.quai&&Chieu.vaoCanh)Chieu.vaoCanh({hinhNom:[],quai:[],chan:S.chan});
 while(n<25){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);if(S.chan(x,y))continue;S.cua=cua;ng.x=x;ng.y=y;document.querySelector('#theo').click();if(!NutMap.tuDi)continue;const D=NutMap.duong.at(-1).slice();S.cua=[];n++;let i=0,ux=0,uy=0;for(;i<2400&&NutMap.tuDi&&Math.hypot(ng.x-D[0],ng.y-D[1])>14;i++){const a=ng.x,c=ng.y;Di.buoc(1/60);const dx=ng.x-a,dy=ng.y-c;if(dx*ux+dy*uy<-.2)lui++;ux=dx;uy=dy}
  if(Math.hypot(ng.x-D[0],ng.y-D[1])<20)ok++;else ls.push([x|0,y|0,ng.x|0,ng.y|0,D.map(Math.round)].join(','));NutMap.dung()}
 out.push(`${ma}: tới nơi ${ok}/${n}, quay ngược ${lui} ${ls.join(' | ')}`)}return out.join('\n')}));await b.close();sv.close()})()
