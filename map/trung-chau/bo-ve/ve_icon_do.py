"""Vẽ hình món đồ 24x24 cho menu nhân vật: choi/icon/do.webp, một hàng, gồm hình tự vẽ rồi hình Gemini trong hinh-do/; tự ghi thứ tự tên vào choi/nhan-vat.js. Chạy: python3 ve_icon_do.py"""
from PIL import Image, ImageDraw
C, VIEN = '../choi/', (26, 18, 34, 255)
def tam(ve):
    im = Image.new('RGBA', (24, 24)); ve(ImageDraw.Draw(im)); a = im.load(); r = im.copy(); b = r.load()
    for y in range(24):  # viền tối một điểm quanh hình
        for x in range(24):
            if a[x, y][3] == 0 and any(0 <= x+i < 24 and 0 <= y+j < 24 and a[x+i, y+j][3] for i, j in ((1,0),(-1,0),(0,1),(0,-1))): b[x, y] = VIEN
    return r
def nanh(c1, c2, c3, cap=1):
    def ve(d):
        for k in range(cap):
            x = 0 if cap == 1 else k*8-4
            d.polygon([(7+x,4),(12+x,3),(14+x,8),(15+x,14),(18+x,20),(12+x,17),(8+x,11)], fill=c2); d.polygon([(8+x,5),(10+x,4),(11+x,10),(14+x,16),(10+x,12)], fill=c1); d.rectangle([7+x,3,12+x,5], fill=c3)
    return ve
def da(c1, c2, c3, cham=None):
    def ve(d):
        d.polygon([(5,4),(8,6),(12,3),(16,6),(19,4),(20,8),(17,11),(18,15),(21,19),(17,20),(13,18),(11,21),(8,18),(4,20),(3,17),(7,14),(6,10),(3,7)], fill=c2); d.polygon([(8,7),(12,5),(15,8),(14,15),(11,17),(8,14)], fill=c1); d.line([(6,18),(9,17)], fill=c3); d.line([(16,18),(18,18)], fill=c3); d.line([(17,7),(16,10)], fill=c3)
        for x, y in cham or []: d.rectangle([x,y,x+1,y+1], fill=c3)
    return ve
def goi(d): d.polygon([(4,8),(12,4),(20,8),(20,17),(12,21),(4,17)], fill='#c9a878'); d.polygon([(4,8),(12,4),(20,8),(12,12)], fill='#ecd7ab'); d.polygon([(12,12),(20,8),(20,17),(12,21)], fill='#a78354'); d.line([(8,6),(16,10),(16,19)], fill='#b03a2c'); d.line([(16,6),(8,10),(8,19)], fill='#b03a2c'); d.rectangle([11,7,13,9], fill='#d9503c')
def mu(d): d.polygon([(12,4),(16,9),(21,16),(3,16),(8,9)], fill='#b88a4c'); d.polygon([(12,5),(13,9),(10,15),(5,15),(9,9)], fill='#e0bb78'); d.rectangle([2,16,21,18], fill='#8a6234'); d.rectangle([10,3,13,5], fill='#b03a2c')
def ao(d): d.polygon([(8,3),(16,3),(22,8),(20,13),(17,11),(18,21),(6,21),(7,11),(4,13),(2,8)], fill='#6f9fc8'); d.polygon([(8,3),(12,9),(9,20),(7,20),(8,11),(4,12),(3,8)], fill='#a5cbe8'); d.line([(9,3),(12,9),(15,3)], fill='#f4f8ff', width=2); d.rectangle([7,13,17,14], fill='#35507c')
def quan(d): d.polygon([(6,4),(18,4),(20,20),(14,20),(12,10),(10,20),(4,20)], fill='#5a6c94'); d.polygon([(7,6),(11,6),(9,19),(5,19)], fill='#8295bd'); d.rectangle([6,3,18,5], fill='#2f3c60')
def giay(d): d.polygon([(8,4),(14,4),(14,12),(21,16),(21,19),(7,19)], fill='#7a5638'); d.polygon([(9,6),(11,6),(11,13),(15,17),(9,17)], fill='#a97e54'); d.rectangle([6,19,21,20], fill='#e8dcc0'); d.rectangle([8,3,14,5], fill='#d9c49a')
def nhan(d): d.ellipse([5,8,18,21], fill='#d9a544'); d.ellipse([8,11,15,18], fill=(0,0,0,0)); d.arc([6,9,17,20], 180, 270, fill='#ffe9a0'); d.polygon([(12,3),(15,6),(12,9),(9,6)], fill='#5fe0c0'); d.point([(11,5),(12,4)], fill='#eafff8')
def vong(d): d.ellipse([2,5,21,19], fill='#c98a2c'); d.ellipse([6,8,17,16], fill=(0,0,0,0)); d.arc([3,6,20,18], 170, 300, fill='#fff0b8', width=2); d.rectangle([10,16,13,19], fill='#e0503c')
def phu(d): d.rectangle([7,3,16,21], fill='#f0cf6c'); d.rectangle([7,3,8,21], fill='#fbe9a8'); d.line([(10,6),(14,6)], fill='#b8281c'); d.line([(12,6),(12,17)], fill='#b8281c'); d.line([(10,9),(14,11),(10,13),(14,15)], fill='#b8281c'); d.line([(10,18),(14,18)], fill='#b8281c')
def tim(d): d.polygon([(12,20),(4,12),(4,7),(8,5),(12,8),(16,5),(20,7),(20,12)], fill='#d8402f'); d.polygon([(6,8),(8,7),(10,9),(8,12)], fill='#ff9a86')
def giot(d): d.polygon([(12,3),(18,12),(18,16),(15,20),(9,20),(6,16),(6,12)], fill='#4a8fe0'); d.polygon([(11,7),(9,13),(9,17),(8,16),(8,12)], fill='#c6ecff')
def khien(d): d.polygon([(12,3),(20,6),(19,14),(12,21),(5,14),(4,6)], fill='#3f9c80'); d.polygon([(12,5),(12,18),(7,13),(6,7)], fill='#8ee0c0')
def nui(d): d.polygon([(12,3),(21,20),(3,20)], fill='#5a6ea8'); d.polygon([(12,3),(15,9),(12,11),(9,9)], fill='#f4f8ff'); d.polygon([(12,3),(9,9),(3,20),(9,20)], fill='#8ea4da')
def gio(d):
    for y, x, w in ((6,6,13),(11,3,15),(16,8,12)): d.rectangle([x,y,x+w,y+1], fill='#8fd0fa'); d.rectangle([x+w-1,y-2,x+w,y], fill='#d8f2ff')
def co(d): d.rectangle([5,3,6,21], fill='#8a6234'); d.polygon([(7,4),(20,6),(16,9),(20,13),(7,13)], fill='#d8402f'); d.polygon([(7,4),(13,5),(12,12),(7,12)], fill='#ff8a6a')
icon = Image.open(C + 'man-chinh/icon.webp').convert('RGBA'); cat = lambda i: icon.crop((i*24, 0, i*24+24, 24)); le = lambda t: Image.open(C + f'icon/{t}.webp').convert('RGBA')
DO = [('dan', le('dan')), ('nanh-heo', nanh('#fff8e4','#e4cf9c','#b08a5a')), ('da-heo', da('#d99a5e','#a8683a','#6a3c20')), ('da-da', da('#aab0c0','#747c92','#474e62', [(10,8),(12,12),(9,12)])), ('nanh-nhen', nanh('#f0fff8','#a8ccc0','#3c5a64', 2)), ('da-nhen', da('#6f94a6','#456474','#263c4a', [(11,8),(11,12)])), ('goi', goi),
      ('vu-khi', cat(5)), ('mu', mu), ('ao', ao), ('quan', quan), ('giay', giay), ('nhan', nhan), ('phap-bao', vong), ('phu', phu), ('linh-thach', cat(10)), ('tim', tim), ('giot', giot), ('khien', khien), ('nui', nui), ('gio', gio), ('co', co), ('sach', le('sach')), ('tui', le('tui')), ('nguoi', le('nguoi'))]
ra = Image.new('RGBA', (24*len(DO), 24))
for i, (_, v) in enumerate(DO): ra.paste(v if isinstance(v, Image.Image) else tam(v), (i*24, 0))
ra.save(C + 'icon/do.webp', lossless=True); print(' '.join(t for t, _ in DO))

# ---- hình Gemini giao (hinh-do/, 48x48 trên lưới 24) nối sau các hình tự vẽ; nhan-vat.js nhận danh sách tên ở dòng ICON
import glob, os, re
cu = Image.open(C + 'icon/do.webp').convert('RGBA'); tep = sorted(glob.glob('hinh-do/*.png'))
ten = [os.path.basename(f)[:-4] for f in tep]
TEN = [t for t, _ in DO]; RIENG = {'tim', 'giot', 'khien', 'gio', 'co', 'sach', 'tui', 'nguoi'}; giu = [i for i, t in enumerate(TEN) if t in RIENG]
moi = Image.new('RGBA', (24 * (len(giu) + len(tep)), 24)); [moi.paste(cu.crop((i * 24, 0, i * 24 + 24, 24)), (k * 24, 0)) for k, i in enumerate(giu)]
for k, f in enumerate(tep): moi.paste(Image.open(f).convert('RGBA').resize((24, 24), 0), ((len(giu) + k) * 24, 0))
for k, i in enumerate(giu):  # chỉ số ChatGPT vẽ lại (hinh-chi-so/, 24x24) thay hình tự vẽ cùng tên
    if os.path.exists(f := f'hinh-chi-so/{TEN[i]}.png'): moi.paste(Image.open(f).convert('RGBA'), (k * 24, 0))
moi.save(C + 'icon/do.webp', lossless=True); p = C + 'nhan-vat.js'; js = open(p).read(); js, n = re.subn(r"const ICON = '[^']*'", "const ICON = '" + ' '.join([TEN[i] for i in giu] + ten) + "'", js); assert n == 1; open(p, 'w').write(js)
