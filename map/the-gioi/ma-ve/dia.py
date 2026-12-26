# Địa hình map lớn: dựng heightmap theo vùng rồi chiếu phối cảnh (kiểu voxel space)
import numpy as np
from PIL import Image
W,H=640,296
F,CH,HY=400.,370.,-6.
X0,X1,Z0,Z1,S=-2000,2000,380,2300,2.
rng=np.random.default_rng(7)
nx,nz=int((X1-X0)/S),int((Z1-Z0)/S)
gx=(X0+S*np.arange(nx))[None,:].astype(np.float32); gz=(Z0+S*np.arange(nz))[:,None].astype(np.float32)
def noise(cell,seed,shape=(nz,nx)):
    r=np.random.default_rng(seed); a=r.random((int(shape[0]/cell)+3,int(shape[1]/cell)+3)).astype(np.float32)
    im=Image.fromarray(a,'F').resize((int(a.shape[1]*cell),int(a.shape[0]*cell)),Image.BICUBIC)
    return np.asarray(im)[:shape[0],:shape[1]]*2-1
def fbm(cell,seed,o=4,shape=(nz,nx)):
    s=0;a=1;t=0
    for i in range(o):
        s=s+a*noise(max(cell/2**i,1.01),seed+i*13,shape);t+=a;a*=.5
    return s/t
def drop(x,z): return 4.9e-5*x*x+1.6e-5*(z-500)**2
def w2s(x,z,h=0): return W/2+F*x/z, HY+F*(CH-h+drop(x,z))/z
def s2w(u,v):
    z=F*CH/(v-HY)
    for _ in range(30):
        x=(u-W/2)*z/F; z=.5*z+.5*F*(CH+drop(x,z))/(v-HY)
    return (u-W/2)*z/F,z
U=W/2+F*gx/gz; V=np.broadcast_to(HY+F*(CH+drop(gx,gz))/gz,U.shape)
LANG,TRUC,DAO,TUYET,BIEN,MA,MINH=range(7)
sites=[(LANG,320,165),(LANG,385,160),(LANG,250,175),(LANG,420,205),(TRUC,105,160),(TRUC,170,140),(TRUC,40,130),(TRUC,170,185),(TRUC,150,108),
 (DAO,300,245),(DAO,350,265),(DAO,250,280),(TUYET,310,92),(TUYET,220,86),(TUYET,390,90),(TUYET,60,88),(TUYET,440,84),
 (BIEN,560,150),(BIEN,620,120),(BIEN,530,115),(BIEN,640,180),(BIEN,600,95),(BIEN,700,150),
 (MA,540,255),(MA,600,280),(MA,480,285),(MA,650,240),(MA,470,245),(MINH,85,250),(MINH,20,235),(MINH,150,290),(MINH,10,290)]
wu=U+26*fbm(110,1)*np.clip(900/gz,.45,1.3); wv=V+13*fbm(90,2)*np.clip(900/gz,.45,1.3)
best=np.full(U.shape,1e9,np.float32); sec=best.copy(); bio=np.zeros(U.shape,np.uint8)
for b in range(7):
    d=np.min([np.hypot(wu-u,(wv-v)*1.7) for k,u,v in sites if k==b],axis=0).astype(np.float32)
    n=d<best; sec=np.where(n,best,np.minimum(sec,d)); best=np.where(n,d,best); bio[n]=b
edge=(sec-best)                       # xa ranh giới bao nhiêu (px màn hình)
def soft(b,w=14):                     # độ thuộc về vùng, mềm ở ranh
    return np.where(bio==b,np.clip(.5+edge/(2*w),0,1),np.clip(.5-edge/(2*w),0,1)*0)
def dseg(pts,wob=0,seed=0):
    P=[s2w(*p) for p in pts]; x=gx+wob*noise(40,seed) ; z=gz+wob*noise(40,seed+1); d=np.full(U.shape,1e9,np.float32); t=np.zeros_like(d)
    for i,((ax,az),(bx,bz)) in enumerate(zip(P,P[1:])):
        L=(bx-ax)**2+(bz-az)**2; s=np.clip(((x-ax)*(bx-ax)+(z-az)*(bz-az))/L,0,1); e=np.hypot(x-ax-s*(bx-ax),z-az-s*(bz-az)); n=e<d; d=np.where(n,e,d); t=np.where(n,(i+s)/(len(P)-1),t)
    return d,t
def curve(p,n=8):                     # Catmull-Rom
    p=[p[0]]+p+[p[-1]]; o=[]
    for a,b,c,d in zip(p,p[1:],p[2:],p[3:]):
        for t in np.arange(n)/n:
            o.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in (0,1)))
    return o+[p[-1]]
r1,t1=dseg(curve([(262,117),(250,124),(256,140),(238,165),(262,190),(330,203),(395,196),(440,182),(490,178),(520,172)]),16,50)
r2,t2=dseg(curve([(238,165),(205,195),(180,222),(125,236),(90,262),(40,272),(-30,268)]),16,60)
rw1=7+13*t1; rw2=8+34*t2
riv=np.minimum(r1-rw1,r2-rw2)
roads=[[(318,176),(320,205),(296,226),(300,250),(310,300)],[(318,176),(270,172),(200,172),(120,170),(30,168)],[(320,170),(345,130),(330,108)],[(320,205),(400,215),(470,232),(545,250)],
       [(318,176),(380,172),(450,160),(478,150)],[(200,172),(170,200),(120,228)]]
rd=np.min([dseg(curve(r),12,70+i)[0] for i,r in enumerate(roads)],axis=0)
# --- độ cao
n1=fbm(120,3); n2=fbm(50,4); n3=fbm(18,5,3); ridge=1-np.abs(fbm(90,6,5))*2.2; ridge=np.clip(ridge,0,1)
h=10+8*n1+4*n2
def m(b,w): return np.where(bio==b,np.clip(edge/w,0,1),0)
h+=m(TRUC,30)*(10+16*np.clip(n1+.3,0,1)+6*n2)
h+=m(DAO,40)*(3+16*np.clip(n2+.3,0,1)**1.3+5*n1)
mt=m(TUYET,24); h+=mt*(24+95*np.clip(1-np.abs(fbm(150,6,3))*2.2,0,1)**1.6*np.clip(.65+n1,0.2,1.3)+4*n3)
def peak(u,v,Hp,r,p=4,j=.35,seed=0):
    x,z=s2w(u,v); d=np.hypot(gx-x,(gz-z)*1.15)/r; d=d*(1+j*n2+.16*n3)
    return Hp*np.exp(-np.clip(d,0,9)**p)
for a in [(300,100,150,95,1.3),(350,103,190,90,1.2),(232,100,150,85,1.3),(405,99,140,85,1.3),(160,97,130,90,1.3),(270,92,190,110,1.3),(455,93,110,80,1.3),(80,95,110,90,1.3)]: h=np.maximum(h,peak(*a,.25)+mt*3*n3)
# núi tông môn: đỉnh đứng kiểu cột đá, đỉnh giữa có sân bằng
karst=[(320,146,118,62),(284,149,80,30),(358,150,92,32),(258,142,64,27),(388,146,64,28),(344,134,150,36),(296,133,128,34)]
kk=np.zeros_like(h)
for a in karst: kk=np.maximum(kk,peak(*a,3.2,.45)*(1+.10*n3+.08*n2))
sx_,sz_=s2w(320,146); san=np.hypot(gx-sx_,gz-sz_+10)<44; kk=np.where(san,np.minimum(kk,84),kk)
h=np.maximum(h,kk)
for a in [(60,138,54,24),(92,128,70,22),(36,122,60,26),(140,132,48,20)]: h=np.maximum(h,peak(*a,4))
for a in [(585,238,100,34,1.6),(625,262,80,38,1.6),(500,262,44,22,2.5),(560,290,52,26,2),(612,225,70,30,1.7),(655,285,90,40,1.7)]: h=np.maximum(h,peak(*a,.3)+m(MA,10)*5*n3)
for a in [(18,222,46,24,2),(60,218,34,20,2),(140,285,30,18,2.5),(5,250,60,24,2)]: h=np.maximum(h,peak(*a,.3))
mm=m(MA,16); crack=np.abs(fbm(46,9,3)); lava=(bio==MA)&(crack<.045+.03*n1)&(edge>4)
h+=mm*(8+10*np.round(2*n2)/2); h-=np.where(bio==MA,np.clip(1-crack/.07,0,1)*10*mm,0)
sea=(bio==BIEN)
isl=np.zeros_like(h)
for a in [(548,140,30,20,3),(600,128,22,22,3),(575,172,18,15,3),(625,160,26,16,3),(505,122,18,18,3)]: isl=np.maximum(isl,peak(*a,.5))
isl=np.where(isl>5,isl,0)
sea&=isl==0
h=np.where(bio==BIEN,np.where(isl>0,isl-3,-2),np.where(np.isin(bio,[MA,TUYET]),h,h))
coast=np.zeros_like(h); near=np.zeros_like(h)
# khoảng cách tới biển ~ edge khi hàng xóm gần nhất là biển
db=np.min([np.hypot(wu-u,(wv-v)*1.7) for k,u,v in sites if k==BIEN],axis=0)-best
beach=(~sea)&(bio!=BIEN)&(db<7)&(bio!=MA); h=np.where((bio!=BIEN),np.minimum(h,np.maximum(1+db*1.3,0)+np.where(bio==MA,20,0)),h)
h=np.where((riv<26)&~sea,np.minimum(h,2+np.clip(riv,0,99)*1.1),h)
water=sea|((riv<0)&(bio!=BIEN)&(h<8))
h=np.where(water,-1,h); 
h=h.astype(np.float32)
# --- nắng: từ trái, hơi phía sau
gzv,gxv=np.gradient(h,S); L=np.array([-.66,.52,-.34]);L/=np.linalg.norm(L)
nn=1/np.sqrt(1+gxv**2+gzv**2); lam=(-gxv*L[0]+L[1]-gzv*L[2])*nn; slope=np.hypot(gxv,gzv)
sh=np.zeros(h.shape,bool)
for k in range(1,60):
    dx=int(round(-L[0]/.73*k*1.5)); dz=int(round(-L[2]/.73*k*1.5)); rise=k*1.5*S*.62
    s=np.roll(np.roll(h,dx,1),dz,0); sh|=(s-rise>h+1)
def samp(a,x,z):
    i=np.clip(((z-Z0)/S).astype(int),0,nz-1); j=np.clip(((x-X0)/S).astype(int),0,nx-1); return a[i,j]
# --- chiếu
depth=np.full((H,W),1e9,np.float32); PX=np.zeros((H,W),np.float32); 
yb=np.full(W,H,int); cols=np.arange(W); z=400.
while z<2250:
    x=(cols+.5-W/2)*z/F; hh=samp(h,x,np.full(W,z)); sy=np.floor(HY+F*(CH-hh+drop(x,z))/z).astype(int); sy=np.maximum(sy,0)
    c=np.where(sy<yb)[0]
    for q in c: depth[sy[q]:yb[q],q]=z; PX[sy[q]:yb[q],q]=x[q]
    yb=np.minimum(yb,sy); z*=1.0011
land=depth<1e8
def G(a): return samp(a,PX,np.where(land,depth,600))
