import sys
from multiprocessing import Pool
from PIL import Image, ImageDraw
import nhanvat_huong as h, dongtac_huong as d
def lam(a):
    n,sau=a; A=d.tat_ca(n,sau)
    return {k:[h.ve(n,sau,**p).image() for p in v] for k,v in A.items()}
if __name__=='__main__':
    with Pool(2) as p: D=p.map(lam,[(sys.argv[1],False),(sys.argv[1],True)])
    ks=list(D[0]); w=max(len(D[0][k]) for k in ks); c=(30,20,190,170)
    cw,ch=c[2]-c[0],c[3]-c[1]
    col=[('dung','chay','ne','do'),('trung','nga','danh1','danh2'),tuple(k for k in ks if k in('danh3','phep','tuyet','dam'))]
    for j,g in enumerate(col):
        im=Image.new('RGBA',(cw*max(len(D[0][k]) for k in g),ch*2*len(g)),'#8a6248')
        for r,k in enumerate(g):
            for q in (0,1):
                for i,f in enumerate(D[q][k]):
                    f=f.crop(c); im.paste(f,(i*cw,(r*2+q)*ch),f)
            ImageDraw.Draw(im).text((2,r*2*ch),k,fill='white')
        im=im.resize((im.width*2,im.height*2),0) if len(sys.argv)>2 else im; im.save(f'/tmp/w/h{j}.png')
