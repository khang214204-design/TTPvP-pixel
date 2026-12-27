"""Nhân vật cho cảnh nhìn từ trên: phóng x3 để hiện ở x0.75 không bị méo điểm ảnh."""
import numpy as np
from PIL import Image
from pix import dilate, rgb
O='/tmp/ui/art/'; SP='/mnt/project-files/nhan-vat-hinh-mau/bo-dau/'
def fr(ps,flip=0,glow=None):
    b=Image.new('RGBA',(176,128))
    for p,i in ps: b.alpha_composite(Image.open(SP+p).convert('RGBA').crop((i*176,0,i*176+176,128)))
    if flip: b=b.transpose(Image.FLIP_LEFT_RIGHT)
    if glow:
        a=np.array(b); m=a[...,3]>0; o=np.zeros_like(a)
        for r,al in ((5,70),(3,140),(1,240)):
            q=m.copy()
            for _ in range(r): q=dilate(q)
            o[q]=(*rgb(glow),al)
        o[m]=a[m]; b=Image.fromarray(o)
    return b
def sv(n,*a,**k): fr(*a,**k).resize((528,384),0).save(O+n+'.png')
sv('t-kiem',[('kiem-khach/dung.png',0)]); sv('t-kiem-di',[('kiem-khach/di.png',2)])
sv('t-kiem-chem',[('kiem-khach/danh2.png',3),('kiem-khach/danh2-vet.png',3)]); sv('t-kiem-do',[('kiem-khach/do.png',2)]); sv('t-kiem-ne',[('kiem-khach/ne.png',2)],1); sv('t-kiem-the',[('kiem-khach/danh1.png',1)])
sv('t-lao',[('lao-gia/dung.png',0)],1); sv('t-lao-do',[('lao-gia/do.png',2)],1); sv('t-lao-di',[('lao-gia/di.png',2)],1)
sv('t-lao-xanh',[('lao-gia/phep.png',3)],1,'#5ab0ff'); sv('t-lao-do2',[('lao-gia/phep.png',3)],1,'#ff5a48')
