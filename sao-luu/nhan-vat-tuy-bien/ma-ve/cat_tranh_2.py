import numpy as np, cv2, os
from PIL import Image
from scipy import ndimage as nd
from cat_ten import TEN
os.makedirs('tranh',exist_ok=True)
DEM=[(60,560),(590,1040),(1080,1580),(1590,2130),(2070,2688)],[(60,560),(560,1070),(1060,1640),(1630,2150),(2150,2688)]
GIU1=[(165,216,729,932),(1188,1245,638,901),(1442,1499,640,886)]
o=[]
for k in (0,1):
    im=np.asarray(Image.open(f'goc{k+1}.png')); z=np.load(f'lab{k+1}.npz'); lab,ng=z['lab'],z['ngoai'].copy()
    sz=np.bincount(lab.ravel()); ob=nd.find_objects(lab)
    for i,s in enumerate(ob,1):
        if s is None or sz[i]<(40 if k else 900): continue
        b=(s[1].start,s[1].stop,s[0].start,s[0].stop)
        if k==1 or b in GIU1: ng|=lab==i
    bl=cv2.GaussianBlur(im.astype(np.float32),(0,0),.7); bg=np.array([185.4,199.2,208.] if k==0 else [188.1,201.8,210.1]); gan=np.abs(bl-bg).max(2)<20
    if k==0: q=gan.copy(); gan[:]=False; gan[330:470,355:420]=q[330:470,355:420]  # áo trắng xanh gần màu nền, không quét thêm
    lg,_=nd.label(gan); s2=np.bincount(lg.ravel()); ng|=gan&(s2[lg]>14)
    if k==1: ng[250:520,250:400]&=z['ngoai'][250:520,250:400]  # ánh sáng trên tóc bạc, không phải nền
    v=~ng; lb,n=nd.label(v)
    for j,(a,b) in enumerate(DEM[k]):
        c=np.bincount(lb[200:1200,a:b][lb[200:1200,a:b]>0]).argmax(); m=lb==c; m|=(lb>0)&np.isin(lb,np.unique(lb[60:800,a+20:b-20]))&(np.bincount(lb.ravel())[lb]>12)&(np.abs(np.arange(m.shape[1])-(a+b)/2)<(b-a)/2)[None]; Y=800 if k else 480; m[Y:]&=(lb==c)[Y:]
        ys,xs=np.nonzero(m); top,bot=ys.min(),1385 if k==0 else 1370
        y1=int(top+(bot-top)*.56); mm=m[:y1]; xs=np.nonzero(mm.any(0))[0]; x0,x1=xs.min()-6,xs.max()+7
        g=nd.binary_erosion(m,iterations=2)|(nd.binary_erosion(m,iterations=1)&~nd.binary_dilation(nd.binary_erosion(m,iterations=4),iterations=6))
        al=cv2.GaussianBlur((g*255).astype(np.uint8),(0,0),.8)
        r=np.dstack([im,al])[top-8:y1,x0:x1]
        p=Image.fromarray(r,'RGBA'); p.save(f'tranh/{TEN[k][j]}.png',compress_level=1); o.append(p); print(TEN[k][j],p.size)
S=.62; W=2100
c=Image.new('RGB',(W,1150),'#2c3350')
for i,p in enumerate(o):
    q=p.resize((int(p.width*S),int(p.height*S)),1); c.paste(q,(i%5*420+210-q.width//2,(i//5+1)*570-q.height),q)
c.save('xem.png')
