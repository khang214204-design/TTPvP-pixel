"""Ảnh xem thử chân dung bản 2. python3 trang2.py <thư mục>"""
import sys
from thu2 import *
import tuy_bien as tb
from PIL import ImageDraw, ImageFont
R=Path(sys.argv[1]); f=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
A=[mot(f'k{i}',d,1080 if i==0 else 532) for i,d in enumerate(DS)]+[]
with ThreadPoolExecutor(3) as p: I=list(p.map(chup,A))
I[0].save('ban2.png')
P=dict(phai='kiem-tong',toc_nguoi='nhan',mat='tron',mat_kieu='tron',ao='vo',day='#6b95bd',phu_kien=('ngoc-boi',),tay=(-15,79),phu=(15,79),tuoi='thanh')
def px(d):
    e=P|{k:v for k,v in d.items() if k!='ao'}
    im=tb.ve(e).image(); im=im.crop(im.getbbox()); return im.resize((im.width*2,im.height*2),0)
w=350; h=round(w*1436/1080); s=Image.new('RGB',(1080,2*(h+250)),'#e9e3d6')
for i,(m,d) in enumerate(zip(I,DS)):
    x,y=5+i%3*360,5+i//3*(h+250)
    s.paste(m.resize((w,h),3),(x,y)); c=px(d); s.paste(c,(x+w//2-c.width//2,y+h+236-c.height),c)
s.save(R/'chan-dung-2-doi-lua-chon.png')
g=Image.open('/mnt/project-files/nhan-vat-tuy-bien/chan-dung/gemini-kiem-tong.png').convert('RGB'); H=round(532*1436/1080)
s=Image.new('RGB',(1080,H+58),'#e9e3d6'); dr=ImageDraw.Draw(s)
s.paste(I[0].resize((532,H),3),(4,54)); s.paste(g.resize((532,H),3),(544,54))
dr.text((270,28),'Vẽ bằng mã, bản 2','#33291f',f(26),anchor='mm'); dr.text((810,28),'Gemini','#33291f',f(26),anchor='mm')
s.save(R/'chan-dung-2-so-gemini.png')
