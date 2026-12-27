"""Cắt các món giao diện của màn Bản đồ từ ảnh mẫu Khang tạo bằng Gemini (../mau/anh-mau.webp).
python3 cat_mau.py  ->  ../../nhiem-vu/trang/hinh/bd-*.webp . Toạ độ đo trên ảnh rộng 1600."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = Path(__file__).resolve().parent
RA = D / '../../nhiem-vu/trang/hinh'
ANH = Image.open(D / '../mau/anh-mau.webp').convert('RGB')
K = ANH.width / 1600


def cat(x0, y0, x1, y1):
    return ANH.crop([round(v * K) for v in (x0, y0, x1, y1)])


def lat(a, doc=False):  # nửa trái (và nửa trên) lật sang bên kia
    a = np.asarray(a)
    a = np.concatenate([a, a[:, ::-1]], 1)
    return Image.fromarray(np.concatenate([a, a[::-1]], 0) if doc else a)


def luu(im, ten):
    im.save(RA / f'bd-{ten}.webp', quality=92, method=6)
    print(ten, im.size)


# thẻ tầng: thường và đang chọn
luu(lat(cat(533, 31, 583, 58), True), 'the')
luu(lat(cat(762, 32, 812, 58), True), 'the-chon')

# góc khung bảng: chỉ lấy nét vàng
g = np.asarray(cat(1158, 111, 1192, 145)).astype(float)
al = np.clip((g.mean(-1) - 34) / 40, 0, 1)
al[round(17.5 * K):, round(17.5 * K):] = 0  # chỗ này đã sang ảnh nơi chốn
luu(lat(np.dstack([np.where(al[..., None] > .02, g, (190, 150, 90)), al * 255]).astype(np.uint8), True), 'khung')

# nút vàng có đầu rồng: nửa trái, bỏ nền xanh
p = cat(1180, 752, 1362, 848)
g = np.asarray(p).astype(float)
m = ((g[..., 0] - g[..., 2]) > 26) & (g.mean(-1) > 50)
v = Image.fromarray((m * 255).astype(np.uint8))
v = v.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
to = Image.new('L', (v.width + 40, v.height + 40), 0)
to.paste(v, (20, 20))
to.paste(255, (to.width - 20, 20 + round(14 * K), to.width, 20 + round(80 * K)))
ngoai = to.copy()
ImageDraw.floodfill(ngoai, (0, 0), 128)  # phần nối với mép ngoài là nền
al = Image.fromarray(((np.asarray(ngoai) != 128) * 255).astype(np.uint8)).crop((20, 20, 20 + v.width, 20 + v.height))
al = al.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.9))
p = np.dstack([np.asarray(p), np.asarray(al)])
luu(lat(p), 'nut')

# bốn ô đồ nhặt được
for i, ten in enumerate(('tinh-the', 'binh', 'phu', 'cuon')):
    luu(cat(1355 + 50 * i, 695, 1395 + 50 * i, 735).resize((80, 80), Image.LANCZOS), 'do-' + ten)

# ảnh nơi chốn lấy từ ba khu đã vẽ lại: (tệp, ô cắt trên ảnh rộng 1366)
P = Path('/mnt/project-files/map-the-gioi/trung-chau')
for ten, f, o in (('lang', 'lang/goc-cheo/lang-ngay.jpg', (150, 40, 1010, 500)), ('thanh', 'thanh-lon/goc-cheo/ca-thanh-ngay.jpg', (300, 20, 1160, 480)), ('ruong', 'ruong-bac-thang/goc-cheo/ruong-ngay.jpg', (100, 322, 1050, 830))):
    if (P / f).exists():
        a = Image.open(P / f).convert('RGB')
        k = a.width / 1366
        luu(a.crop([round(v * k) for v in o]).resize((720, 385), Image.LANCZOS), 'noi-' + ten)
