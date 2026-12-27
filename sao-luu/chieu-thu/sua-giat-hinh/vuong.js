// đi sát vật cản theo 16 hướng từ nhiều chỗ: đo bước có đều không (giật khi trượt)
const G=process.argv[2],{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const p=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'x'});r.end(fs.readFileSync(p))}).listen(0);
const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:800,height:360}})).newPage();p.on('pageerror',x=>console.log('LOI',x.stack.slice(0,300)));
await p.addInitScript(()=>{const r=window.requestAnimationFrame;window.requestAnimationFrame=f=>r(t=>{if(window.__dung)return;f(t)})});
await p.goto(`http://localhost:${sv.address().port}/index.html`);await p.waitForFunction(()=>window.Di&&window.Chieu?.BC,null,{timeout:40000});
console.log(await p.evaluate(async()=>{window.__dung=true;await new Promise(r=>setTimeout(r,100));const {ng}=Di;const out=[],P={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 for(const ma of ['ruong','lang','thanh']){await Di.sangCanh(ma);const S=Di.canh();S.cua=[];const [x0,y0,x1,y1]=S.gioiHan;let n=0,giat=0,lui=0,ket=0,cho=0,vd=[];
 for(let c=0;c<900&&cho<220;c++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);if(S.chan(x,y))continue;cho++;ng.x=x;ng.y=y;Chieu.n.mau=100;for(let i=0;i<3;i++)Di.buoc(1/60);const g=rnd()*6.283,vx=Math.cos(g),vy=Math.sin(g);
  const kh=document.getElementById('khung');const goc=[200,200];
  const r=kh.getBoundingClientRect();const E=(t,X,Y)=>kh.dispatchEvent(new PointerEvent(t,{pointerId:5,clientX:X,clientY:Y,bubbles:true}));E('pointerdown',200,250);E('pointermove',200+vx*60,250+vy*60);
  let px=ng.x,py=ng.y,ux=0,uy=0,d0=0;const X=ng.x,Y=ng.y;let g1=0,l1=0;for(let i=0;i<90;i++){const xx=ng.x,yy=ng.y;if(ng.can&&0);Di.buoc(1/60);if(Di.canh()!==S||Math.hypot(ng.x-xx,ng.y-yy)>40)break;const dx=ng.x-xx,dy=(ng.y-yy)/.82,d=Math.hypot(dx,dy);n++;if(i>3){if(dx*ux+dy*uy<-.2)l1++;if(Math.abs(d-d0)>1.2)g1++;if(d<.05)ket++}ux=dx;uy=dy;d0=d}
  E('pointerup',200,250);giat+=g1;lui+=l1;if(l1>5||g1>12)vd.push([Math.round(X),Math.round(Y),g.toFixed(2),g1,l1,Math.round(ng.x),Math.round(ng.y)].join(','))}
 await new Promise(r=>setTimeout(r,700));out.push(`${ma}: ${cho} chỗ, ${n} khung, bước không đều ${giat}, quay ngược ${lui}, đứng ${ket}; ${vd.length} chỗ nặng: ${vd.slice(0,14).join(' ')}`)}
 return out.join('\n')}));await b.close();sv.close()})()
