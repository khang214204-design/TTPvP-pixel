from dia import *
from art import *
import pickle,sys
B8=np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]])/64-.49
D=np.tile(B8,(H//8+1,W//8+1))[:H,:W]
P=lambda s:np.array([[int(x[i:i+2],16) for i in (0,2,4)] for x in s.split()],float)
R={LANG:P('27304f 2f4f56 44714f 6b954f 9dba58 d6d470'),TRUC:P('17294a 1d4350 28614c 40834c 6da54f b0c95f'),DAO:P('352a52 5a3f63 6d6a5c 8f9553 c0b85d eedb86'),
 TUYET:P('333a72 5264a0 7f98c6 b0c8e0 dfe9ef fff8e8'),BIEN:P('35544f 4f7a50 7a9d55 b0bf62 dccf7c f3e5a0'),MA:P('190f24 2c1830 47253a 673541 8c4c47 b87456'),MINH:P('12132e 1c2344 2a3656 3d4d69 57697b 7f8f8e')}
NUOC=P('1b3b73 23568c 2f78a5 49a2ba 86cdc9 d8f3dc'); NMINH=P('121538 1a2452 233a6b 2f5a80 4b8c98 8fd8c4'); CAT=P('6a5570 94736f c39c72 e5c485 f7e3a6 fff3c8'); DA=P('25244a 3b3a66 5b5782 867c98 b6a3a6 e6d2b8'); DAMA=P('140c20 251529 3a1f35 573040 7a4348 a8674f'); DUONG=P('6a5560 8d7065 b59468 d8bc80 f0dc9f fbefc2')
Z=np.where(land,depth,600)
g=lambda a:samp(a,PX,Z)
_j=np.random.default_rng(5).normal(0,1,(2,H,W)); b2=samp(bio,PX+_j[0]*9,Z+_j[1]*9); b=g(bio); b=np.where((g(edge)<16)&(b!=BIEN)&(b2!=BIEN)&~g(water),b2,b); lt=.5*g(lam)+.20*g(n2)+.12*g(n3)+.30
lt=np.where(g(sh),lt*.5-.02,lt)
pn=np.random.default_rng(3).normal(0,.045,(H,W)); lv=np.clip((lt+pn)*5.4+D*.62,0,5).astype(int)
im=np.zeros((H,W,3))
for k,r in R.items(): im=np.where((b==k)[...,None],r[lv],im)
sl=g(slope); rock=(sl>.95)&(b!=TUYET)
im=np.where((rock&(b!=MA)&(b!=MINH))[...,None],DA[lv],im); im=np.where((rock&(b==MA))[...,None],DAMA[lv],im)
im=np.where(((b==TUYET)&(g(lam)<.62+.25*g(n3)+.2*g(n2))&(sl>.7))[...,None],DA[np.clip(lv,0,4)],im)
# ruộng bậc thang quanh làng
fx=PX*.97+Z*.24; fz=Z*.97-PX*.24; fa=(np.floor(fx/34)*7+np.floor(fz/26)*13).astype(int)
fu,fv=w2s(PX,Z); f=(b==LANG)&(g(kk)<4)&(g(riv)>12)&(g(rd)>7)&(sl<.4)&(g(noise(150,91))>.0)&land&(g(edge)>9)
FC=np.stack([P('2b3a52 4c5f4e 8a8f4a c0ac4e e8cb62 f8e78e'),P('27405a 2f5f58 4a8a50 78b052 a9ce62 dcea85'),P('29446a 33688a 4a93a0 7fbfae b7e0bd e6f5cf')])
im=np.where(f[...,None],FC[fa%3,np.clip(lv+(np.floor(fx/5)%2).astype(int)*(fa%3!=2),0,5)],im)
bo=f&((fx%34<2.6)|(fz%26<3.6)); im=np.where(bo[...,None],R[LANG][np.clip(lv-1,0,5)],im)
im=np.where((g(beach)&land)[...,None],CAT[lv],im)
rn=(g(rd)<3.4+.6*g(n3))&~g(water)&(g(kk)<30)&(b!=TUYET); im=np.where(rn[...,None],DUONG[np.clip(lv,0,4)],im)
# nước
wt=g(water)&land; vs=np.arange(H)[:,None]
wn=samp(noise(16,31,(nz,nx)),PX*.55,Z*1.0)*.5+samp(noise(60,32,(nz,nx)),PX,Z)*.5
dw=np.clip(g(db)*1.,-60,0)  # xa bờ
wl=np.where(b==BIEN,.34-.0*vs+.40*np.exp(dw/9)+.16*wn+.10*(150-vs)/60,.42+.2*wn)
wl=np.where(g(sh),wl-.12,wl); wi=np.clip(wl*5.2+D*.9,0,5).astype(int); um=(b==MINH)|((b==TRUC)&(PX<-230)&(Z<720))
im=np.where(wt[...,None],np.where(um[...,None],NMINH[wi],NUOC[wi]),im)
gl=wt&(wn>.42)&(D>.12)&~um; im[gl]=np.where(um[gl][:,None],NMINH[5],NUOC[5])
foam=(b==BIEN)&wt&(np.abs(g(db)+4+2*g(n3))<1.3); im[foam]=NUOC[5]
sho=land&~wt&(np.roll(wt,-1,0)); im[sho]=im[sho]*.62
# dung nham
lv2=g(lava)&land; ck=g(crack); T=P('7a1f34 c83a30 f5732e ffb545 fff0a0'); im[lv2]=T[np.clip(4-(ck[lv2]*150+D[lv2]*1.2),0,4).astype(int)]
glow=np.clip(1-(ck-.03)/.06,0,1)*(b==MA)*land*~lv2*(g(edge)>4); im+=np.where((glow>.35+D*.8)[...,None],np.array([70,18,-4]),0)
# viền bóng núi
up=np.roll(depth,1,0); jm=(up>depth*1.055)&land; jm[0]=0
SKYH=P('f4bd92')[0]
# sương xa: từng nấc
hz=np.clip((Z-1050)/1500,0,1)**1.1*.62; hz=np.round(hz*7+D*.8)/7; im=im*(1-hz[...,None])+np.array([198,168,196])*hz[...,None]
im=np.where(jm[...,None],im*.52+np.array([14,10,30]),im)
# --- trời và mây
sk=P('46508f 5f64a5 8a7bb4 b892b8 dfa5ac f3bb98 fbd39a'); ys=np.arange(H)[:,None]; t=np.clip(ys/98*6.4,0,6); si=np.clip(np.floor(t+D+.5),0,6).astype(int); sky=sk[si]
im=np.where(land[...,None],im,sky)
def may(cx,y,w,h,seed,pal=P('8d7db4 b795bd dcb1bf f6d2c0 fff1d8'),front=False,al=None):
    r=np.random.default_rng(seed); yy,xx=np.mgrid[:H,:W]; v=np.full((H,W),-9.)
    for i in range(int(8+w/6)):
        u=r.uniform(-1,1); R_=h*(1-.62*abs(u))*r.uniform(.45,.8); x=cx+u*w/2; Y=y-R_*.55-r.uniform(0,1)*h*.5*(1-u*u)
        q=1-((xx-x)/(R_*1.15))**2-((yy-Y)/R_)**2; l=-.55*(xx-x)/R_-.75*(yy-Y)/R_; v=np.where((q>0)&(l+.8>v),l+.8,v)
    m=(v>-9)&(yy<=y+D*3); 
    if not front: m&=~land
    im[m]=pal[np.clip(v[m]*2.6+D[m]*.8,0,4).astype(int)]
for a in [(60,82,150,34,1),(196,60,110,20,2),(585,88,170,42,3),(430,64,120,20,4),(330,40,70,9,5),(500,24,90,9,6),(120,24,80,8,7)]: may(*a)
# --- vật thể
spr=[]
def put(s,u=None,v=None,x=None,z=None,dy=0,force=False,hh=None):
    if x is None: x,z=s2w(u,v)
    hv=float(samp(h,np.array([x]),np.array([z]))[0]) if hh is None else hh
    sx,sy=w2s(x,z,max(hv,0)); spr.append((z-(3 if force else 0),s,int(round(sx-s.width/2)),int(round(sy-s.height+1+dy)),force))
rg=np.random.default_rng(21); bank={}
def tree(k,s):
    s=int(np.clip(s,4,24))
    if (k,s) not in bank: bank[k,s]=[cay(k,s,rg) for _ in range(6)]
    return bank[k,s][int(rg.integers(6))]
KC={LANG:('xanh',17,.15),TRUC:('truc',25,.80),DAO:('dao',19,.42),TUYET:('thong',21,.30),MINH:('chet',22,.10),BIEN:('xanh',18,.5)}
hv=lambda a,x,z:float(samp(a,np.array([x]),np.array([z]))[0])
clump=noise(70,77); keep=[s2w(*p)+(r,) for p,r in [((320,176),58),((352,186),40),((290,186),36),((95,158),42),((300,238),44),((322,262),30),((55,186),20),((180,150),30)]]
z=430.
while z<2100:
    st=9*max(1,(z/650)**.8); hw=(W/2+20)*z/F; x=-hw
    while x<hw:
        px=x+rg.uniform(-.5,.5)*st; pz=z+rg.uniform(-.5,.5)*st; x+=st
        B=int(hv(bio,px,pz)); 
        if B==MA or not(Z0<pz<Z1): continue
        k,s,p=KC[B]; cl=hv(clump,px,pz); p=p*np.clip(.62+cl*(1.2 if B==DAO else 2.6),0.02,1.25)
        if B==TRUC and cl<-.25: k,s='gia',20; p=.55
        if B==LANG and hv(kk,px,pz)>20: p=.5; s=15
        if rg.random()>p or hv(water,px,pz) or hv(rd,px,pz)<8 or hv(riv,px,pz)<5 or hv(slope,px,pz)>(1.5 if B==LANG else .9) or hv(beach,px,pz): continue
        if B==LANG and hv(noise_f,px,pz)>.0 and rg.random()<.85 and hv(kk,px,pz)<4 if 'noise_f' in globals() else False: continue
        if any(np.hypot(px-a,pz-c)<r for a,c,r in keep): continue
        put(tree(k,s*rg.uniform(.75,1.15)*560/pz),x=px,z=pz)
    z+=st*1.15
# làng chân núi
for u,v,w,m_ in [(300,170,13,'tranh'),(313,174,14,'xam'),(331,173,13,'tranh'),(345,177,15,'xam'),(303,181,15,'xam'),(336,184,16,'tranh'),(355,185,15,'tranh'),(290,186,14,'tranh'),(309,189,16,'tranh'),(350,193,16,'xam'),(368,180,13,'tranh'),(285,177,12,'xam')]: put(nha(w,1,m_,'vang',1),u,v)
put(cong(17),320,163)
x_,z_=s2w(320,146); put(nha(34,2,'xanh','go',3),x=x_,z=z_-6,force=True); 
for du in (-30,30): put(nha(15,1,'xanh','go',2),x=x_+du*1.25,z=z_-22,force=True)
x_,z_=s2w(358,150); put(thap(11,4,'xanh','go'),x=x_,z=z_-2,force=True); x_,z_=s2w(284,149); put(nha(13,1,'xanh','go',1),x=x_,z=z_-2,force=True)
# rừng trúc
put(nha(24,1,'xanh','vang',2),95,160); put(nha(14,1,'tranh','vang',1),74,166); put(nha(13,1,'tranh','vang',1),119,166); put(cot(17,rg),180,150); put(cot(13,rg),188,152); put(nha(12,1,'tranh','go',1),170,152)
# đồi đào
put(nha(24,1,'do','vang',2),300,240); put(cong(17,'do'),312,262)
# tuyết
put(thap(13,5,'bang','bang'),404,110,force=True); put(nha(18,1,'bang','bang',2),386,112,force=True)
# biển
for a in [(548,146,14),(540,150,11),(558,149,12),(551,153,13)]: put(nha(a[2],1,'san','san',1),a[0],a[1],force=True)
for i in range(22):
    t_=rg.uniform(0,6.28); u,v=549+rg.uniform(28,44)*np.cos(t_),150+rg.uniform(13,19)*np.sin(t_); put(san(int(rg.integers(4,8)),rg),u,v)
put(thuyen(15),592,146); put(thuyen(17),610,184); put(thuyen(12),505,140); put(thuyen(9),560,116)
# đất nứt
put(nha(30,2,'ma','ma',3),540,262,force=True); put(thap(12,5,'ma','ma'),512,268,force=True); put(thap(12,5,'ma','ma'),570,268,force=True)
# U Minh
put(nha(24,1,'xam','da',2),92,243); put(thap(10,4,'xam','da'),116,240); put(thuyen(21,False,True),70,266); put(thuyen(15,False,True),132,238)
def paste(s,x,y,zz=None,force=False):
    a=np.array(s).astype(float)
    for i in range(a.shape[0]):
        Y=y+i
        if not 0<=Y<H: continue
        for j in range(a.shape[1]):
            X=x+j
            if 0<=X<W and a[i,j,3]>0:
                if zz is not None and not force and depth[Y,X]<zz*.985: continue
                c=a[i,j,:3]
                if zz is not None: q=np.clip((zz-1050)/1500,0,1)**1.1*.62; c=c*(1-q)+np.array([198,168,196])*q
                im[Y,X]=c
# bóng cây đổ sang phải
for zz,s,x,y,fo in spr:
    Y=y+s.height-2; n=int(s.width*.9)
    for k in range(n):
        for q in (0,1) if k<n*.7 else (0,):
            X=x+s.width//2+k; yy=Y+q
            if 0<=X<W and 0<=yy<H and land[yy,X] and not wt[yy,X] and abs(depth[yy,X]-zz)<zz*.05: im[yy,X]*=np.array([.62,.62,.78])
for zz,s,x,y,fo in sorted(spr,key=lambda a:-a[0]): paste(s,x,y,zz,fo)
# đảo treo
def daotreo(cx,cy,w,seed,ds,q=.18):
    r=np.random.default_rng(seed); s,top=dao(w,r); e=Image.new('RGBA',(w+10,s.height+18)); e.paste(s,(5,18),s)
    for kind,dx,dy in ds:
        o=kind; e.paste(o,(5+w//2+dx-o.width//2,18+top+dy-o.height+2),o)
    e=vien(e); a=np.array(e).astype(float); a[...,:3]=a[...,:3]*(1-q)+np.array([205,170,200])*q; paste(Image.fromarray(a.astype('uint8')),cx-e.width//2,cy-e.height//2)
daotreo(532,45,66,1,[(cay('xanh',11,rg),-20,1),(nha(22,2,'xanh','vang',2),-1,2),(cay('dao',11,rg),20,2),(cay('xanh',8,rg),-12,3)],.10)
daotreo(592,34,34,2,[(thap(9,4,'xanh','vang'),0,2),(cay('xanh',7,rg),-9,2)],.2); daotreo(484,34,26,3,[(cay('dao',9,rg),0,2)],.25); daotreo(614,66,20,4,[(cay('xanh',7,rg),0,1)],.25)
for a in [(536,91,120,19,13)]: may(*a,front=True)
# sương U Minh + ma trơi
def suong(cx,cy,w,hh_,seed,c,mx):
    n=fbm(28,seed,3,(H,W*2)); n=n[:,:W*2:2]; yy,xx=np.mgrid[:H,:W]; e=np.clip(1-((xx-cx)/w)**2-((yy-cy)/hh_)**2,0,1); a=np.clip(e*1.5*(.55+n*1.5),0,1)*mx; a=np.round(a*14+D*.8)/14; a=np.clip(a,0,mx)*land; im[:]=im*(1-a[...,None])+np.array(c)*a[...,None]
suong(40,262,130,22,41,(96,116,160),.32); suong(120,284,110,14,42,(90,110,155),.3); suong(18,228,70,12,43,(110,122,165),.4)
def ve(x,y,c,r=3,mx=.55):
    yy,xx=np.mgrid[:H,:W]; d=np.hypot(xx-x,yy-y)/r; a=np.clip(1-d,0,1)*mx; a=np.round(a*4+D*.8)/4; a=np.clip(a,0,mx); im[:]=np.minimum(im+np.array(c)*a[...,None],255)
for _ in range(16):
    x,y=int(rg.uniform(4,165)),int(rg.uniform(226,290)); 
    if b[y,x]==MINH: ve(x,y,(60,190,170),6); im[y,x]=(210,255,235); im[y-1,x]=(120,240,210)
ve(320,130,(120,70,20),26,.35); ve(320,180,(120,70,20),40,.22); ve(540,255,(150,40,10),34,.4)
Image.fromarray(np.clip(im,0,255).astype('uint8')).save('khong-nhan.png')
