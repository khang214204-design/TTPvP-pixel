# Hình nhỏ trên map: cây, nhà, mốc từng vùng. Nguồn sáng bên trái.
import numpy as np
from PIL import Image, ImageDraw
def hx(s): return tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
OUT=hx('17162b')
def new(w,h): im=Image.new('RGBA',(w,h)); return im,ImageDraw.Draw(im)
def vien(im,c=OUT):
    a=np.array(im); m=a[...,3]>0; p=np.pad(m,1); 
    im2=Image.new('RGBA',(im.width+2,im.height+2)); b=np.array(im2); b[1:-1,1:-1]=a
    e=(np.roll(p,1,0)|np.roll(p,-1,0)|np.roll(p,1,1)|np.roll(p,-1,1))&~p; b[e]=c; return Image.fromarray(b)
LA={'xanh':['1d3a40','2a5a4a','41804f','6da457','a9c765'],'truc':['153439','1f5447','2f7a4e','5ba455','a3cd63'],'gia':['16293a','1d4144','2b5f4c','46814f','7aa653'],
    'dao':['5a2f5c','8c3f72','c25c8c','e88aa8','ffc4c8'],'thong':['1c2c4c','274a5e','4b7a83','a9c9d6','f7f7ee'],'chet':['1a1830','2b2947','45426a','5f5d88','7f80a6']}
def cay(kind,s,rng):
    c=[hx(x) for x in LA[kind]]; th=hx('3a2a3a')
    if kind=='truc':
        w=max(5,int(s*.75)); im,d=new(w,s)
        for i in range(max(2,w//3)):
            x=int(rng.integers(1,w-1)); t=int(rng.integers(0,max(1,s//4))); d.line([(x,t+2),(x,s-1)],fill=c[2])
            for y in range(t,int(s*.72),2):
                k=2+(i%2)+(1 if x<w/2 else 0); d.line([(x-int(rng.integers(1,3)),y+1),(x+int(rng.integers(0,3)),y)],fill=c[min(4,k-(y>s*.45))])
        return vien(im,hx('10202c'))
    if kind=='thong':
        w=max(5,int(s*.62))|1; im,d=new(w,s); m=w//2; d.line([(m,s-3),(m,s-1)],fill=th)
        for y in range(s-2):
            t=y/(s-2); r=int(((t*3)%1*.55+t*.6)*m+.4)
            for x in range(-r,r+1): d.point((m+x,y),fill=c[4 if (x<0 and (t*3)%1<.55) else 3 if x<r*.3 and (t*3)%1<.35 else 2 if x<0 else 1])
        return vien(im)
    if kind=='chet':
        w=max(5,int(s*.8)); im,d=new(w,s); m=w//2; d.line([(m,s//3),(m,s-1)],fill=c[2]); d.line([(m,s//2),(1,s//5)],fill=c[2]); d.line([(m,s*2//3),(w-1,s//3)],fill=c[1]); d.line([(m,s//3),(m+1,0)],fill=c[3]); return vien(im)
    w=max(5,int(s*1.05)); im,d=new(w,s); a=np.zeros((s,w)); 
    B=[(w/2,s*.42,w*.36)]+[(w/2+w*.27*np.cos(t),s*.45+s*.2*np.sin(t),w*rng.uniform(.17,.27)) for t in rng.uniform(0,6.28,4)]
    yy,xx=np.mgrid[:s,:w]; z=np.full((s,w),-1.)
    for x,y,r in B:
        q=1-((xx+.5-x)/r)**2-((yy+.5-y)/r)**2; l=np.sqrt(np.clip(q,0,1)); v=.35*l+.42*(-(xx-x)/r)+.5*(-(yy-y)/r)+.2; z=np.where((q>0),np.maximum(z,v+.32),z)
    leaf=np.repeat(np.repeat(rng.normal(0,.16,(s//2+1,w//2+1)),2,0),2,1)[:s,:w]; z=np.where(z>-1,np.maximum(z+leaf-.02,-.9),z); A=np.array(im)
    for i in range(s):
        for j in range(w):
            if z[i,j]>-1: A[i,j]=c[int(np.clip(z[i,j]*3.5,0,4))]
    im=Image.fromarray(A); d=ImageDraw.Draw(im)
    if s>8: 
        for y in range(int(s*.72),s):
            if im.getpixel((w//2,y))[3]==0: d.point((w//2,y),fill=th)
    return vien(im)
MAI={'xanh':['1d3a52','2d6272','4b9290','93cdb4'],'do':['4d2036','85323f','bd5546','ee9a5f'],'xam':['25284a','3e4670','66719c','a5aec9'],'tranh':['4a3340','7c5a4a','b08a55','e2c37c'],'ma':['1b0f22','3a1a35','692a45','b0454b'],'bang':['3f5f95','6d9bc5','aed6e6','f5fbf5'],'san':['7a2f55','c4527a','f08a94','ffd0b8']}
TUONG={'go':('8d4440','5e2b3a'),'vang':('e0b981','a0745f'),'da':('7d7f9e','50527a'),'ma':('3d2239','25132a'),'bang':('c8dfee','7f9cc8'),'san':('f1d3b5','b98a9b')}
def mai(d,x0,x1,y,h,c,cong=1):
    # mái cong: nóc hẹp, chân mái vểnh ở hai đầu
    m=(x0+x1)/2; hw=(x1-x0)/2
    for i in range(h):
        t=(i+1)/h; r=hw*(.55+.45*t**1.6)
        a,b=int(round(m-r)),int(round(m+r))
        for x in range(a,b+1):
            u=(x-m)/max(r,1); k=1 if x%2 else 2
            if i==0:k=3
            elif u<-.4:k=min(3,k+1)
            elif u>.55:k=max(0,k-1)
            d.point((x,y+i),fill=c[k])
    for sg in (-1,1):
        x=int(round(m+sg*hw)); d.point((x+sg,y+h-2),fill=c[3 if sg<0 else 1]); d.point((x+sg*(2 if cong else 1),y+h-3),fill=c[3 if sg<0 else 1])
def nha(w,tang=1,m='xanh',t='go',be=2,sang=True):
    c=[hx(x) for x in MAI[m]]; tw,td=[hx(x) for x in TUONG[t]]; rh=max(3,w//5); wh=max(3,w//6); hh=tang*(rh+wh)+be+3
    im,d=new(w+8,hh); y=hh-be; cx=(w+8)/2
    d.rectangle([4,y,w+3,hh-1],fill=hx('6a6d92')); d.line([(4,y),(w+3,y)],fill=hx('a9a9bd'))
    for k in range(tang):
        ww=w*(1-.2*k)-4; a,b=int(cx-ww/2+1),int(cx+ww/2-1); d.rectangle([a,y-wh,b,y-1],fill=tw); d.rectangle([(a+b)//2+ (b-a)//5,y-wh,b,y-1],fill=td); d.line([(a,y-wh),(b,y-wh)],fill=OUT)
        if sang:
            st=max(3,(b-a)//5)
            for x in range(a+2,b-1,st): d.rectangle([x,y-wh+1,x+(1 if w>18 else 0),y-2],fill=hx('ffd982'))
        y-=wh; mai(d,cx-ww/2-3,cx+ww/2+2,y-rh,rh,c); y-=rh
    return vien(im)
def thap(w,n,m='do',t='vang'):
    c=[hx(x) for x in MAI[m]]; tw,td=[hx(x) for x in TUONG[t]]; im,d=new(w+8,n*5+8); y=im.height; cx=im.width//2
    for k in range(n):
        ww=max(7,int(w*(1-.5*k/n))); a,b=cx-ww//2+2,cx+ww//2-2; d.rectangle([a,y-2,b,y-1],fill=tw); d.line([(cx+1,y-2),(cx+1,y-1)],fill=td); d.rectangle([min(cx+2,b),y-2,b,y-1],fill=td); d.point((cx,y-1),fill=hx('ffd982')); y-=2; mai(d,cx-ww/2,cx+ww/2,y-3,3,c,0); y-=3
    d.line([(cx,y-4),(cx,y-1)],fill=hx('f0c860')); return vien(im)
def cong(w,m='xanh'):
    c=[hx(x) for x in MAI[m]]; im,d=new(w+6,w); a,b=3,w+2
    for x in (a+2,a+w//3,b-w//3,b-2): d.line([(x,w//3),(x,w-1)],fill=hx('b0524a')); d.point((x,w-1),fill=hx('6a6d92'))
    d.line([(a,w//2),(b,w//2)],fill=hx('8d4440')); mai(d,a+w//4,b-w//4,1,max(3,w//5),c,0); mai(d,a-1,a+w//3,w//4,3,c,0); mai(d,b-w//3,b+1,w//4,3,c,0); return vien(im)
def san(s,rng):
    im,d=new(s,s); c=[[hx('8c2f5e'),hx('e05c7e'),hx('ffa59a')],[hx('7a3f93'),hx('b874c4'),hx('ecb6e0')],[hx('a8553c'),hx('f09a4e'),hx('ffd98a')]][int(rng.integers(3))]
    for i in range(5):
        x=s//2; y=s-1; dx=rng.uniform(-.8,.8)
        for k in range(int(s*rng.uniform(.6,1))): d.rectangle([int(x),int(y),int(x)+(1 if k<s*.4 else 0),int(y)],fill=c[1 if dx<0 else 0]); x=np.clip(x+dx,0,s-1); y-=1
        d.point((int(x),int(y+1)),fill=c[2])
    return vien(im)
def thuyen(w,buom=True,den=False):
    im,d=new(w,w); m=w//2; y=w-1; d.line([(2,y),(w-4,y)],fill=hx('4a2c3a')); d.line([(0,y-1),(w-1,y-1)],fill=hx('9a6248')); d.line([(0,y-2),(1,y-2)],fill=hx('9a6248'))
    if buom:
        d.line([(m,1),(m,y-2)],fill=hx('4a2c3a'))
        for i in range(1,y-3): d.line([(m-int(w*.32*(.5+i/w)),i+1),(m+int(w*.2),i)],fill=hx('f3dfb8' if i%3 else 'c79a7c'))
    if den: d.line([(w-4,y-6),(w-4,y-2)],fill=hx('4a2c3a')); d.rectangle([w-6,y-5,w-5,y-4],fill=hx('8dffd8')); d.rectangle([m-3,y-5,m+1,y-2],fill=hx('3e4670'))
    return vien(im)
def dao(w,rng,m='xanh',nhat=1):
    # đảo treo: mặt cỏ, đáy đá nhọn dần
    h=int(w*.75); top=int(w*.34); im,d=new(w,h+top); rk=[hx(x) for x in ('2c2a52','4a4776','7a719a','c0a8b4')]; g=[hx(x) for x in LA['xanh']]
    for x in range(w):
        u=(x-w/2+.5)/(w/2); e=np.sqrt(max(0,1-u*u)); dep=int(h*(e**1.7)*(.80+.20*np.sin((x//3)*1.9+w)*np.sin((x//3)*.7+1))); y0=top+int(w*.07*(1-e))
        for y in range(dep): d.point((x,y0+2+y),fill=rk[int(np.clip(2.6-u*1.6-y/h*1.6+.7*((x*7+y*3)%5==0),0,3))])
        for y in range(-int(w*.06*e),3): d.point((x,y0+y),fill=g[4 if u<-.1 and y<1 else 3 if y<1 else 2])
    return im,top
def cot(h,rng):   # cột vật tổ
    im,d=new(5,h); 
    for y in range(h): d.line([(1,y),(3,y)],fill=hx(['c96a4a','8d4440','e0b981','5a8f86'][(y//3)%4])); d.point((3,y),fill=hx('4d2036'))
    d.line([(0,2),(4,2)],fill=hx('e0b981')); return vien(im)
def tuong(h):     # tượng đá khổng lồ
    w=int(h*.8); im,d=new(w,h); a,b,c=hx('9d9ab5'),hx('6a6890'),hx('45446c'); m=w//2
    d.rectangle([m-h//9,0,m+h//9,h//4],fill=b); d.rectangle([m-h//9,0,m-1,h//4],fill=a); d.polygon([(m-w//2+1,h//2),(m-h//6,h//4),(m+h//6,h//4),(w-2,h//2),(w-2,h-1),(1,h-1)],fill=b); d.polygon([(1,h-1),(1,h//2),(m-h//6,h//4),(m-1,h//4),(m-2,h-1)],fill=a); d.rectangle([w-3,h//2,w-2,h-1],fill=c); d.line([(m-2,h//8),(m+1,h//8)],fill=c); d.line([(m,h//3),(m,h-1)],fill=c); return vien(im)
