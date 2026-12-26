// Đo tải và vẽ khi CPU chậm hơn 1, 6 lần. node do-toc-do.js <ghep> <chandung>
const {chromium}=require('playwright');const fs=require('fs');const [,,g,c]=process.argv;
(async()=>{const b=await chromium.launch();for(const cham of [1,6]){const p=await b.newPage({viewport:{width:740,height:360},deviceScaleFactor:2});const s=await p.context().newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:cham});
await p.setContent('<body></body>');
const kq=await p.evaluate(async([g,c])=>{const r={};const tb=a=>{a.sort((x,y)=>x-y);return [a[a.length>>1],a[Math.floor(a.length*.95)]].map(v=>+v.toFixed(1))};
let t=performance.now();(0,eval)(g+';window.taoGhep=taoGhep;window.KHO=KHO');(0,eval)(c+';window.taoChanDung=taoChanDung;window.KHO_CD=KHO_CD');r.doc=performance.now()-t;
t=performance.now();const G=await taoGhep(KHO);r.moG=performance.now()-t;t=performance.now();const C=await taoChanDung(KHO_CD);r.moC=performance.now()-t;
const d=document.createElement('div');d.style.cssText='width:260px;height:360px';document.body.append(d);const N=[...Array(25)].map((_,i)=>({...G.ngauNhien(),ao:G.NHOM[4].muc[0].chon[i].v}));
let a=[];for(const n of N){t=performance.now();G.ghep(n);a.push(performance.now()-t)}r.ghep=tb(a);
a=[];const len=[];for(const n of N){t=performance.now();const v=C.svg(n);a.push(performance.now()-t);len.push(v.length)}r.svg=tb(a);r.kb=tb(len.map(x=>x/1024));
a=[];for(const n of N){const v=C.svg(n).replace('<svg ','<svg width="260" height="360" ');await new Promise(q=>requestAnimationFrame(q));t=performance.now();d.innerHTML=v;d.getBoundingClientRect();await new Promise(q=>requestAnimationFrame(()=>{const m=new MessageChannel();m.port1.onmessage=q;m.port2.postMessage(0)}));a.push(performance.now()-t)}r.lenTrang=tb(a);
a=[];for(const m of G.NHOM[4].muc[0].chon){t=performance.now();G.oNho('ao',m.v,N[0]);a.push(performance.now()-t)}r.oNho=tb(a);
for(const k in r)if(typeof r[k]=='number')r[k]=+r[k].toFixed(1);return r},[fs.readFileSync(g,'utf8'),fs.readFileSync(c,'utf8')]);console.log('chậm x'+cham,JSON.stringify(kq));await p.close()}await b.close()})()
