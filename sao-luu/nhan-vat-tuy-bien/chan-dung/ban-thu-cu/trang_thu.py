"""Hai ảnh xem thử: chân dung + dáng đánh pixel, và đổi màu theo bảng chọn. python3 trang_thu.py <thư mục>"""
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/tmp/w/tx')
import chan_dung as cd
import tuy_bien as tb
R = Path(sys.argv[1]); R.mkdir(exist_ok=True)
D = '/mnt/project-files/nhan-vat-tuy-bien/dong-tac/kiem-tong/'


def chup(ten, w, h, **mau):
    Path(ten + '.svg').write_text(cd.ve(**mau))
    subprocess.run(['node', 'chup.js', ten + '.svg', ten + '.png', str(w), str(h)], check=True)
    return Image.open(ten + '.png').convert('RGBA')


def khung(ten, i, k):
    a = Image.open(D + ten + '.png').convert('RGBA').crop((208 * i, 0, 208 * i + 208, 176))
    b = a.getbbox()
    return a.crop(b).resize(((b[2] - b[0]) * k, (b[3] - b[1]) * k), 0)


def chu(im, x, y, t, co=30):
    ImageDraw.Draw(im).text((x, y), t, '#24304f', ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', co), anchor='mm')


s = Image.new('RGBA', (1080, 1500), '#8ea0cf')
for (t, i), x in zip((('dam-ngang', 3), ('danh2-ngang', 4), ('danh3-ngang', 5)), (200, 545, 880)):
    a = khung(t, i, 3)
    s.alpha_composite(a, (x - a.width // 2, 400 - a.height))
p = chup('goc', 1000, 1120)
s.alpha_composite(p, (30, 380))
s.convert('RGB').save(R / 'chan-dung-kiem-tong.png')

hexm = lambda r: ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in r]


def nhat(h, k):
    return '#' + ''.join('%02x' % round(int(h[i:i + 2], 16) + (255 - int(h[i:i + 2], 16)) * k) for i in (1, 3, 5))


s = Image.new('RGBA', (1080, 760), '#8ea0cf')
nen = dict(gioi='nam', tuoi='thieu', phai='kiem-tong', toc_nguoi='nhan', mat='tron', mat_kieu='tron', may='ngang', mieng='cuoi', dau=('tan-nhang',), ma='#eeb092', toc='duoi-ngua', mai='roi', day='#6b95bd', ao='vo', phu_kien=('ngoc-boi',), tay=(-15, 79), phu=(15, 79))
for n, (tm, da, tr, ten) in enumerate((('den', 'trang', '#3f6fb0', 'Tóc đen, mắt lam'), ('bac', 'trang', '#7a52a8', 'Tóc bạc, mắt tím'), ('do', 'ngam', '#3f8a5c', 'Tóc nâu đỏ, da ngăm'))):
    t, q = hexm(tb.TOC[tm]), hexm(tb.DA[da])
    ng = [int(tr[i:i + 2], 16) for i in (1, 3, 5)]
    toi = lambda k: '#%02x%02x%02x' % tuple(round(v * k) for v in ng)
    a = chup('v%d' % n, 350, 392, TOC=dict(toi=t[0], dam=t[1], giua=t[2], sang=t[3], loe=t[4]), DA=dict(sang=q[3], bong=q[2], dam=q[1]), TRONG=dict(toi=toi(.5), giua=tr, sang=nhat(tr, .4), dong=toi(.25)))
    x = 5 + n * 360
    s.alpha_composite(a, (x, 0))
    ImageDraw.Draw(s).rectangle((x + 355, 0, x + 360, 760), '#7f92c4')
    b = tb.ve(nen | dict(toc_mau=tm, da=da, trong=tr)).image()
    c = b.crop(b.getbbox()); c = c.resize((c.width * 3, c.height * 3), 0)
    s.paste('#a9b7dc', (x - 5, 392, x + 355, 760))
    s.alpha_composite(c, (x + 175 - c.width // 2, 706 - c.height))
    chu(s, x + 175, 734, ten, 24)
s.convert('RGB').save(R / 'chan-dung-doi-mau.png')
