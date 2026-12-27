from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES = True
import numpy as np
im = Image.open('/mnt/user-data/uploads/8b14e1c2-1928.jpg').convert('RGB')
a = np.asarray(im).astype(float)[424:1860]
# app phủ tối dần ở trên và dưới: lấy nền trơn sát mép trái làm mốc để trả lại độ sáng
nen = np.median(a[500:700, 2:10].reshape(-1, 3), 0)
k = np.median(a[:, 2:9], 1) / nen
k = np.array([np.median(k[max(0, y - 15):y + 16], 0) for y in range(len(k))]).mean(1)[:, None, None]
print(nen, k.min(), k[-1], k[0])
g = Image.fromarray(np.clip(a / k, 0, 255).astype('uint8'))
g.save('out/gemini-kiem-tong.png')
W, H = g.size
w=532;h=round(H*w/W)
s=Image.new('RGB',(1080,h+430),'#e9e3d6')
p=Image.open('goc.png').convert('RGBA')
k=Image.new('RGBA',(W,H),'#8ea0cf');q=p.resize((round(1000*1.02),round(1120*1.02)),3);k.alpha_composite(q,((W-q.width)//2,H-q.height))
s.paste(k.convert('RGB').resize((w,h),3),(4,54));s.paste(g.resize((w,h),3),(544,54))
f=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
d=ImageDraw.Draw(s)
for x,t in ((270,'A. Vẽ bằng mã'),(810,'B. Gemini')): d.text((x,28),t,'#33291f',f(27),anchor='mm')
D='/tmp/w/dt/dong-tac/kiem-tong/'
for (t,i),x in zip((('dung-xuong',0),('dam-ngang',3),('danh3-ngang',5)),(200,540,890)):
    c=Image.open(D+t+'.png').convert('RGBA').crop((208*i,0,208*i+208,176));c=c.crop(c.getbbox());c=c.resize((c.width*3,c.height*3),0)
    s.paste(c,(x-c.width//2,h+54+330-c.height),c)
d.text((540,h+54+352),'Hình pixel trong game',"#33291f",f(22),anchor='mm')
s.save('out/so-sanh.png');print(s.size)
