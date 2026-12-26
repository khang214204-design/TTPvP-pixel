import sys; sys.path.insert(0,'/tmp/map')
import numpy as np; from PIL import Image; from art import *
P=np.array([[int(x[i:i+2],16) for i in (0,2,4)] for x in '4a3560 7a4f68 a8745f d09c62 ecc67e fbe6ae'.split()],float)
W,H=187,110; a=np.zeros((H,W,3)); r=np.random.default_rng(4); yy,xx=np.mgrid[:H,:W]; D=np.tile(np.array([[0,2],[3,1]])/4-.4,(H//2+1,W//2+1))[:H,:W]
a[:]=P[np.clip(3.2+(yy-0)/22+D,0,5).astype(int)]*.55+np.array([150,110,150])*.45
for i in range(7):
    b=34+i*11; A=5+i*1.3; f=.028+.01*r.random(); p=r.random()*6; h=b-A*np.abs(np.sin(xx[0]*f+p))**1.5; s=np.gradient(h); m=yy>=h
    v=3.4-s[None,:]*-3.2-(yy-h)*.05+D*.9+(np.sin((yy-h)*1.1+xx*.15)>.8)*.35; a[m]=P[np.clip(v,0,5).astype(int)][m]
im=Image.fromarray(a.clip(0,255).astype('uint8')).convert('RGBA')
for s,x,y in [(thap(11,4,'tranh','vang'),140,52),(nha(20,1,'tranh','vang',2),112,60),(cong(15,'tranh'),92,70),(cay('xanh',11,r),40,66),(cay('xanh',9,r),52,70)]: im.paste(s,(x,y-s.height+12),s)
im.convert('RGB').resize((561,330),0).save('sa.png')
