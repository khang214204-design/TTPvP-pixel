# Nền map nhìn từ trên cao: đất, đường, nước, núi, đặt hình nhỏ. Chép từ bộ vẽ bản đồ vùng của phần map.
import numpy as np
from PIL import Image, ImageDraw
from art import cay
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
P=lambda s:np.array([[int(x[i:i+2],16) for i in (0,2,4)] for x in s.split()],float)
CO=P('44714f 5c8a52 7ba656 9dba58'); LUA=P('8a8f4a c0ac4e e8cb62'); MA=P('4a8a50 78b052 a9ce62'); DAT=P('b59468 d8bc80 f0dc9f'); DA=P('5b5782 7a719a 9d98b4 b6b0c4'); GACH=P('8f8aa6 aaa4b8 c6bfca')
NUOC=P('23568c 2f78a5 49a2ba 86cdc9'); HANG=P('241f3f 322c55 453d6c 574d80'); TOI=P('1b1830 2a2546 3b3458 4d4468'); NUI=P('3b3a66 5b5782 867c98 b6a3a6'); TRUC=P('28614c 34754c 40834c 58984e')
def nhieu(h,w,o,seed):
    r=np.random.default_rng(seed); a=r.random((h//o+3,w//o+3)); y=np.arange(h)/o; x=np.arange(w)/o; i=y.astype(int); j=x.astype(int); u=(y-i)[:,None]; v=(x-j)[None]; u=u*u*(3-2*u); v=v*v*(3-2*v)
    g=lambda p,q:a[np.ix_(i+p,j+q)]
    return (g(0,0)*(1-v)+g(0,1)*v)*(1-u)+(g(1,0)*(1-v)+g(1,1)*v)*u
class Nen:
    def __init__(s,w,h,pal=CO,seed=1):
        s.w,s.h=w,h; s.n=nhieu(h,w,14,seed)*.6+nhieu(h,w,5,seed+9)*.4; s.d=np.tile(B4,(h//4+1,w//4+1))[:h,:w]; s.yy,s.xx=np.mgrid[:h,:w]; s.a=np.zeros((h,w,3)); s.spr=[]; s.to(pal,np.ones((h,w),bool)); s.seed=seed
    def to(s,pal,m,sang=0.):
        i=np.clip(s.n*len(pal)*1.25-.15+s.d*.8+sang,0,len(pal)-1).astype(int); s.a[m]=pal[i][m]
    def kc(s,pts):
        r=np.full((s.h,s.w),1e9)
        for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
            dx,dy=x2-x1,y2-y1; t=np.clip(((s.xx-x1)*dx+(s.yy-y1)*dy)/max(dx*dx+dy*dy,1e-6),0,1); r=np.minimum(r,np.hypot(s.xx-x1-t*dx,(s.yy-y1-t*dy)*1.25))
        return r+(s.n-.5)*3
    def duong(s,pts,r=4,pal=DAT):
        d=s.kc(pts); m=d<r+1; s.a[m]=s.a[m]*.68; s.to(pal,d<r)
    def nuoc(s,pts,r=8,pal=NUOC):
        d=s.kc(pts); s.a[d<r+2]=P('c39c72')[0] if pal is NUOC else s.a[d<r+2]*.6; s.to(pal,d<r)
    def oval(s,x,y,rx,ry,pal,vien=.6):
        d=np.hypot((s.xx-x)/rx,(s.yy-y)/ry)+(s.n-.5)*.22; m=d<1+2.5/max(rx,ry); s.a[m]=s.a[m]*vien; s.to(pal,d<1)
    def hop(s,x,y,w,h,pal,vien=.55):
        m=(abs(s.xx-x)<w/2+1)&(abs(s.yy-y)<h/2+1); s.a[m]=s.a[m]*vien; s.to(pal,(abs(s.xx-x)<w/2)&(abs(s.yy-y)<h/2))
    def bac(s,y,cao,x0=0,x1=None,pal=NUI):   # vách đá thấp ngang
        m=(s.yy>=y)&(s.yy<y+cao)&(s.xx>=x0)&(s.xx<(x1 or s.w)); s.to(pal,m,-.4); s.a[(s.yy==y)&(s.xx>=x0)&(s.xx<(x1 or s.w))]=P('e6d2b8')[0]
    def dat(s,im,x,y): s.spr.append((y,x,im))   # chân hình ở (x,y)
    def cay(s,kind,n,x0,y0,x1,y1,c=(12,18),tranh=()):
        r=np.random.default_rng(s.seed+n+x0)
        for _ in range(n):
            x,y=int(r.integers(x0,x1+1)),int(r.integers(y0,y1+1))
            if any(abs(x-a)<w and abs(y-b)<h for a,b,w,h in tranh): continue
            s.dat(cay(kind,int(r.integers(*c)),r),x,y)
    def xong(s):
        im=Image.fromarray(np.clip(s.a,0,255).astype('uint8')).convert('RGBA')
        for y,x,g in sorted(s.spr,key=lambda t:t[0]):
            q=Image.new('RGBA',im.size); ImageDraw.Draw(q).ellipse([x-g.width*.42,y-3,x+g.width*.46,y+2],fill=(14,12,34,90)); im=Image.alpha_composite(im,q); im.alpha_composite(g,(max(0,x-g.width//2),max(0,y-g.height+1))) if x-g.width//2>=0 and y-g.height+1>=0 else im.paste(g.crop((max(0,g.width//2-x),max(0,g.height-1-y),g.width,g.height)),(max(0,x-g.width//2),max(0,y-g.height+1)),g.crop((max(0,g.width//2-x),max(0,g.height-1-y),g.width,g.height)))
        return im.convert('RGB')
