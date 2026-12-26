"""Hình cho lúc đi map: python3 lay_hinh_di.py <map/trung-chau/choi>  ->  ../trang/hinh/nguoi-di.webp (đứng, đi, chạy, ba hướng), anh-dai-dien.webp, ../trang/icon/"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parent
RA = D / '../trang'
HT = D / '../../hoi-thoai/trang'
# áo vải ngắn, tóc nâu đổi sang đen xanh cho khớp người chơi ở màn Hội thoại
a = np.asarray(Image.open(Path(sys.argv[1]) / 'nguoi/ao/tho-ngan.webp').convert('RGBA')).copy()
y = np.arange(a.shape[0])[:, None] % 176
for cu, moi in (((96, 61, 48), (44, 50, 78)), ((125, 84, 64), (66, 74, 108)), ((138, 88, 70), (76, 84, 120)), ((69, 43, 36), (30, 33, 54))):
    a[(a[..., :3] == cu).all(-1) & (y < 106), :3] = moi
Image.fromarray(a).save(RA / 'hinh/nguoi-di.webp', lossless=True, method=6)
# ảnh đại diện: chân dung đã duyệt, thêm miệng
m = Image.open(HT / 'cd-nguoi-choi.webp').convert('RGBA')
n = Image.open(HT / 'cd-nguoi-choi-net.webp').convert('RGBA')
m.alpha_composite(n.crop((0, 242, 77, 284)), (258, 446))
o = Image.new('RGBA', (470, 470), (33, 48, 80, 255))
o.alpha_composite(m.crop((60, 60, 530, 530)))
o.resize((192, 192), Image.LANCZOS).convert('RGB').save(RA / 'hinh/anh-dai-dien.webp', quality=88)
for t in ('danh', 'ne', 'do', 'nguyet', 'quang', 'phong', 'tuyet', 'dan', 'tui', 'nguoi', 'sach'):
    Image.open(f'/mnt/project-files/giao-dien/icon/{t}.png').save(RA / f'icon/{t}.webp', lossless=True)
