# 4 khung hình: ra và vào map lớn
import sys; sys.path.insert(0,'/tmp/map')
import numpy as np; from PIL import Image, ImageDraw, ImageFont
from art import hx, vien, cay
F=lambda s: ImageFont.truetype('VT323.ttf',s); G='/mnt/project-files/giao-dien/'
W,H=930,432; nen=Image.open('nen.png').convert('RGB')
def nho(k=0):
    im=Image.new('RGBA',(13,17)); d=ImageDraw.Draw(im); T,S,A,B,O=hx('262a4c'),hx('f2cfae'),hx('eef1fb'),hx('7f9fdc'),hx('c8485a')
    d.ellipse([2,0,10,8],fill=T); d.rectangle([4,4,9,7],fill=S); d.point((6,5),fill=T); d.point((9,5),fill=T); d.line([(0,3),(2,5+k)],fill=O); d.line([(1,4),(1,9)],fill=T)
    d.polygon([(4,8),(9,8),(10,13),(3,13)],fill=A); d.line([(4,11),(9,11)],fill=B); d.line([(9,9),(9,13)],fill=B); d.line([(4 if k else 5,14),(3 if k else 5,15)],fill=T); d.line([(8,14),(9 if k else 8,15)],fill=T); d.line([(10,9),(12,7)],fill=hx('cfe6ff')); return vien(im)
def crop(cx,cy,k):
    w,h=W//k+1,H//k+1; x=int(np.clip(cx-w/2,0,640-w)); y=int(np.clip(cy-h/2,0,296-h)); return nen.crop((x,y,x+w,y+h)).resize((w*k,h*k),0).crop((0,0,W,H)).convert('RGBA'),x,y
def hop(d,x,y,t,s=30,vang=0,mo=0):
    w=d.textlength(t,font=F(s)); a,b=x-w/2-10,x+w/2+10; d.rectangle([a-3,y-3,b+3,y+s+3],fill=(10,10,24)); d.rectangle([a,y,b,y+s],fill=(16,18,40),outline=(240,196,92) if vang else (92,104,152),width=3); d.text((x,y+s/2),t,font=F(s),fill=(255,216,120) if vang else (150,154,186) if mo else (244,234,208),anchor='mm')
def cham(d,x,y,r=30): 
    d.ellipse([x-r-6,y-r-6,x+r+6,y+r+6],outline=(10,10,24),width=5); d.ellipse([x-r,y-r,x+r,y+r],outline=(255,236,150),width=6)
def may(im,cum,k=6):
    r=np.random.default_rng(5); a=np.array(im.resize((W//k+1,H//k+1),0)); h,w=a.shape[:2]; yy,xx=np.mgrid[:h,:w]; v=np.full((h,w),-9.); pal=np.array([hx(c)[:3] for c in ('8d7db4','b795bd','dcb1bf','f6d2c0','fff1d8')])
    for cx,cy,R in cum:
        for i in range(9):
            x=cx+r.uniform(-1,1)*R*1.5; y=cy+r.uniform(-.4,.4)*R; q=R*r.uniform(.5,.9); m=1-((xx-x)/(q*1.2))**2-((yy-y)/q)**2; l=-.5*(xx-x)/q-.7*(yy-y)/q+.8; v=np.where((m>0)&(l>v),l,v)
    m=v>-9; o=np.zeros((h,w,4),'uint8'); o[m,:3]=pal[np.clip(v[m]*2.6+.3*((xx+yy)[m]%2),0,4).astype(int)]; o[m,3]=255
    im.alpha_composite(Image.fromarray(o).resize((w*k,h*k),0).crop((0,0,W,H)))
P=[]
# 1: sảnh đã có, bấm Bản đồ
a=Image.open(G+'anh/2-sanh.png').convert('RGBA').resize((W,round(780*W/1688)),Image.LANCZOS).crop((0,0,W,H-2)); q=Image.new('RGBA',(W,H),(18,20,42,255)); q.paste(a,(0,0)); d=ImageDraw.Draw(q); cham(d,493,361,28); P.append((q,'1. Đang ở trong làng, bấm nút Bản đồ'))
# 2: máy quay bay lên
q,x,y=crop(320,170,6); s=Image.open(G+'nen/sanmon-tu-tren.png').convert('RGBA'); w2=420; s=s.resize((w2,round(520*w2/1126)),Image.LANCZOS); mk=Image.new('L',s.size); ImageDraw.Draw(mk).ellipse([4,4,s.width-5,s.height-5],fill=235); s.putalpha(mk); q.alpha_composite(s,(W//2-w2//2,H//2-s.height//2))
may(q,[(8,8,15),(38,2,11),(146,10,17),(118,1,10),(4,62,14),(40,72,11),(150,64,16),(112,73,11)]); P.append((q,'2. Máy quay bay lên qua lớp mây, khoảng 2 giây'))
# 3: map lớn
q,x,y=crop(300,180,3); d=ImageDraw.Draw(q); ov=Image.new('RGBA',(W,H)); 
def khoa(cx,cy,rx,ry):
    global q
    yy,xx=np.mgrid[:H//3,:W//3]; e=((xx-cx)/rx)**2+((yy-cy)/ry)**2; b=((xx%4)*1.0+(yy%4)*.7)%4/4; m=e<.62+b*.4; o=np.zeros((H//3,W//3,4),'uint8'); o[m]=(26,28,58,214); q.alpha_composite(Image.fromarray(o).resize((W,H),0))
khoa(272,14,88,40); khoa(130,3,95,30); d=ImageDraw.Draw(q)
for i,(u,v) in enumerate([(320,207)]): 
    s=nho(1); s=s.resize((s.width*3,s.height*3),0); q.alpha_composite(s,((u-x)*3-s.width//2,(v-y)*3-s.height))
X=lambda u,v:((u-x)*3,(v-y)*3)
def tham(u,v):
    a,b=X(u,v); d.rectangle([a-7,b-34,a+7,b-8],fill=(10,10,24)); d.rectangle([a-4,b-31,a+4,b-14],fill=(255,196,60)); d.rectangle([a-4,b-11,a+4,b-4],fill=(255,196,60)); d.rectangle([a-7,b-14,a+7,b-1],outline=(10,10,24),width=3)
for t,u,v,vg in [('Làng chân núi',322,142,1),('Rừng trúc',192,186,0),('Đồi hoa đào',338,239,0)]: hop(d,*X(u,v),t,28,vg)
tham(368,196); tham(216,182)
hop(d,240,22,'Tuyết Nguyên: cần Kim Đan',26,0,1); hop(d,768,60,'Biển san hô: cần Kim Đan',26,0,1)
cx,cy=100,345; d.ellipse([cx-62,cy-62,cx+62,cy+62],outline=(200,208,240),width=5); d.ellipse([cx+4,cy-30,cx+58,cy+24],fill=(200,208,240))
P.append((q,'3. Map lớn: nhân vật nhỏ chạy bằng cần điều khiển'))
# 4: tới gần
q,x,y=crop(322,172,6); d=ImageDraw.Draw(q); s=nho(0); s=s.resize((s.width*6,s.height*6),0); q.alpha_composite(s,((322-x)*6-s.width//2,(196-y)*6-s.height))
d.rectangle([570,226,904,412],fill=(10,10,24)); d.rectangle([574,230,900,408],fill=(16,18,40),outline=(240,196,92),width=4); d.text((592,240),'Làng chân núi',font=F(40),fill=(255,216,120)); d.text((592,282),'6 khu nhỏ, có 2 nhiệm vụ',font=F(28),fill=(244,234,208)); d.rectangle([594,328,880,392],fill=(146,46,42),outline=(240,196,92),width=4); d.text((737,360),'Vào',font=F(44),fill=(255,240,200),anchor='mm')
P.append((q,'4. Tới gần thì hiện bảng, bấm Vào là sang khu nhỏ'))
S=Image.new('RGB',(1920,1010),(18,20,42)); d=ImageDraw.Draw(S)
for i,(p,t) in enumerate(P):
    X0,Y0=20+(i%2)*950,18+(i//2)*498; S.paste((92,104,152),(X0-4,Y0-4,X0+W+4,Y0+H+4)); S.paste(p.convert('RGB'),(X0,Y0)); d.text((X0+4,Y0+H+6),t,font=F(38),fill=(255,216,120))
S.save('ra-vao-map.png')
