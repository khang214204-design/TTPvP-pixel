"""Cắt các món của màn Nhiệm vụ từ ảnh mẫu Khang tạo bằng Gemini (mau/anh-mau.webp).
python3 cat_mau.py  ->  ../trang/hinh/*.webp
Toạ độ đo trên ảnh rộng 2576. Khung bảng, hàng việc, bảng tên và nút vàng được lật đối xứng thành ô chín mảnh để kéo giãn bằng border-image."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = Path(__file__).resolve().parent
RA = D / '../trang/hinh'
RA.mkdir(exist_ok=True)
ANH = Image.open(D / '../mau/anh-mau.webp').convert('RGB')
K = ANH.width / 2576


def cat(x0, y0, x1, y1):
    return ANH.crop([round(v * K) for v in (x0, y0, x1, y1)]).convert('RGBA')


def luu(im, ten, ti_le=1., net=92):
    if ti_le != 1:
        im = im.resize((round(im.width * ti_le), round(im.height * ti_le)), Image.LANCZOS)
    im.save(RA / f'{ten}.webp', quality=net, method=6)
    return im


def mat_na(im, ve):  # ve(draw, s): vẽ mặt nạ, toạ độ theo ảnh 2576 tính từ góc miếng cắt
    m = Image.new('L', (im.width * 4, im.height * 4))
    ve(ImageDraw.Draw(m), K * 4)
    im.putalpha(m.resize(im.size, Image.LANCZOS))
    return im


def lat(im, ngang=True, doc=False):
    """Nửa trái (và nửa trên) lật sang bên kia."""
    a = np.asarray(im)
    if ngang:
        a = np.concatenate([a, a[:, ::-1]], 1)
    if doc:
        a = np.concatenate([a, a[::-1]], 0)
    return Image.fromarray(a)


def lien(m):  # giữ vùng liền lớn nhất, lấp lỗ
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, nh, tk, _ = cv2.connectedComponentsWithStats(m)
    s = (nh == 1 + tk[1:, 4].argmax()).astype(np.uint8)
    c, _ = cv2.findContours(s, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return cv2.drawContours(np.zeros_like(s), c, -1, 255, -1)


def mem(im, m, bot=1):
    m = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=bot)
    im.putalpha(Image.fromarray(m).filter(ImageFilter.GaussianBlur(.8)))
    return im


sang = lambda im: np.asarray(im.convert('RGB')).astype(int).mean(-1)

# góc khung bảng: chỉ lấy nét vàng, nền trong
g = cat(50, 254, 126, 330)
a = np.asarray(g).astype(float)
al = np.clip((a[..., 0] - a[..., 2] - 18) / 45, 0, 1) * np.clip((a[..., :3].mean(-1) - 62) / 40, 0, 1)
g = np.dstack([np.where(al[..., None] > .02, a[..., :3], (190, 150, 90)), al * 255]).astype(np.uint8)
v = round(50 * K)  # phần ngoài góc hoa văn chỉ giữ hai nét thẳng, tránh vệt sáng của ảnh mẫu khi kéo giãn
n = round(13 * K)
d = np.median(g[:n, v:], 1, keepdims=True)
g[:, v:] = 0
g[:n, v:] = d
d = np.median(g[v:, :n], 0, keepdims=True)
g[v:] = 0
g[v:, :n] = d
luu(lat(Image.fromarray(g), doc=True), 'khung', .8)

# hàng việc: lấy đầu phải, lật sang trái
for ten, y0, y1 in (('hang-chon', 418, 586), ('hang', 598, 757), ('hang-khoa', 1013, 1170)):
    p = cat(925, y0, 1008, y1)
    if ten == 'hang-chon':
        p = mat_na(p, lambda d, s: d.rounded_rectangle([-40 * s, 6 * s, 77 * s, (y1 - y0 - 6) * s], 9 * s, fill=255))
    else:
        p = mat_na(p, lambda d, s: d.rounded_rectangle([-40 * s, 3 * s, 76 * s, (y1 - y0 - 3) * s], 6 * s, fill=255))
    luu(lat(p.transpose(Image.FLIP_LEFT_RIGHT)), ten, .8)
for ten, x in (('the-chon', 108), ('the', 413)):
    p = mat_na(cat(x, 306, x + 90, 390), lambda d, s: d.polygon([(v * s, w * s) for v, w in ((1, 84), (1, 14), (13, 2), (92, 2), (92, 84))], fill=255))
    luu(lat(p), ten, .8)

# bảng tên sáu cạnh, nút tròn, huy hiệu
luu(lat(mat_na(cat(192, 50, 320, 160), lambda d, s: d.polygon([(v * s, w * s) for v, w in ((1, 55), (43, 2), (130, 2), (130, 108), (43, 108))], fill=255))), 'bang-ten', .8)
luu(mat_na(cat(48, 49, 160, 161), lambda d, s: d.ellipse([2.5 * s, 2.5 * s, 109.5 * s, 109.5 * s], fill=255)), 'nut-ve', .8)
for ten, y in (('huy-hieu', 677), ('huy-hieu-khoa', 1091)):
    def ve(d, s):
        d.ellipse([9 * s, 9 * s, 107 * s, 107 * s], fill=255)
        d.polygon([(v * s, w * s) for v, w in ((58, 3), (68, 14), (48, 14))], fill=255), d.polygon([(v * s, w * s) for v, w in ((58, 113), (68, 102), (48, 102))], fill=255)
        d.polygon([(v * s, w * s) for v, w in ((3, 58), (14, 68), (14, 48))], fill=255), d.polygon([(v * s, w * s) for v, w in ((113, 58), (102, 68), (102, 48))], fill=255)
    luu(mat_na(cat(133, y - 58, 249, y + 58), ve), ten, .8)

# đèn lồng: thân bầu, hai nắp, dây và tua
for ten, x in (('den', 2317), ('den-tat', 2414)):
    def ve(d, s):
        d.ellipse([6 * s, 13 * s, 74 * s, 72 * s], fill=255)
        for r in ((25, 10, 55, 24), (25, 62, 55, 75), (38, 0, 42, 14), (34, 74, 46, 97)):
            d.rectangle([v * s for v in r], fill=255)
    luu(mat_na(cat(x - 40, 146, x + 40, 244), ve), ten, 1)

# thẻ manh mối
the = {}
for i, x in enumerate((1166, 1490, 1814, 2139)):
    p = cat(x, 908, x + 330, 1140)
    a = np.asarray(p).astype(int)
    m = lien((sang(p) > (105 if i < 2 else 78)) | ((a[..., 0] - a[..., 1] > 45) & (a[..., 0] > 90)))
    the[i] = mem(p, m)
W, H = the[0].size
# giấy trống: lấy thẻ 1, lấp chỗ có hình bằng màu giấy quanh đó
goc = np.asarray(the[0]).copy()
q = lambda *v: [round(t * K) for t in v]
x0, y0, x1, y1 = q(92, 24, 272, 196)
trong = goc[..., :3].astype(np.float32)
la = np.ones((H, W), np.float32)
la[y0:y1, x0:x1] = 0
la[goc[..., 3] < 250] = 0
r_g = goc[..., 0].astype(int) - goc[..., 2]
la[(r_g > 75) | (trong.mean(-1) < 185)] = 0
f = lambda sg: (cv2.GaussianBlur(trong * la[..., None], (0, 0), sg), cv2.GaussianBlur(la, (0, 0), sg))
(l1, d1), (l2, d2) = f(18), f(60)
lap = (l1 + l2 * .01) / (d1 + d2 * .01 + 1e-6)[..., None]
rng = np.random.default_rng(3)
lap += cv2.GaussianBlur(rng.normal(0, 14, (H, W)).astype(np.float32), (0, 0), 3)[..., None]
me = cv2.GaussianBlur(np.pad(np.ones((y1 - y0, x1 - x0), np.float32), ((y0, H - y1), (x0, W - x1))), (0, 0), 5)[..., None]
giay = goc.copy()
giay[..., :3] = (trong * (1 - me) + lap * me).clip(0, 255)
giay = Image.fromarray(giay)
# bình không khói: tách theo khác màu giấy
bx = q(118, 82, 206, 194)
b = the[0].crop(bx).convert('RGBA')
gb = np.asarray(giay.crop(bx).convert('RGB')).astype(int)
bb = np.asarray(b.convert('RGB')).astype(int)
m = lien((np.abs(bb - gb).max(-1) > 34))
binh = mem(b, m)
# khói lấy theo độ tối so với giấy
may = np.asarray(the[2].convert('RGB')).astype(float).mean(-1)
nen = giay.copy()
ba = giay.copy()
for i, (cx, s) in enumerate(((92, .8), (168, .92), (244, .8))):
    v = binh.resize((round(binh.width * s), round(binh.height * s)), Image.LANCZOS)
    ba.alpha_composite(v, (round(cx * K - v.width / 2), round(176 * K - v.height)))
hoi = np.asarray(giay).astype(float).copy()
toi = cv2.GaussianBlur(np.clip((118 - may) / 80, 0, 1).astype(np.float32), (0, 0), 2)
yy, xx = np.mgrid[0:H, 0:W]
toi *= np.clip(1.25 - np.hypot((xx - W * .5) / (W * .42), (yy - H * .5) / (H * .42)), 0, 1)
hoi[..., :3] = hoi[..., :3] * (1 - toi[..., None] * .82) + np.array([44, 46, 54]) * toi[..., None] * .82
hoi = Image.fromarray(hoi.astype(np.uint8))
for ten, im in (('mm-binh', the[0]), ('mm-dau', the[1]), ('mm-an-1', the[2]), ('mm-an-2', the[3]), ('mm-ba-binh', ba), ('mm-hoi-tho', hoi)):
    luu(im, ten, 1, 88)


# thẻ có hình người kể: tranh nhân vật đã duyệt, đổi sang màu mực nâu trên giấy
def the_nguoi(ten, tep, rong, tren, dx=0):
    t = Image.open(tep).convert('RGBA')
    t = t.crop(t.getbbox())
    t = t.resize((round(rong * K), round(t.height * rong * K / t.width)), Image.LANCZOS)
    lop = Image.new('RGBA', (W, H))
    lop.paste(t, (round(W * .53 + dx * K - t.width / 2), round(tren * K)))
    a = np.asarray(lop).astype(float)
    x0, y0, x1, y1 = q(34, 24, 306, 212)  # trong viền giấy
    al = np.zeros((H, W))
    al[y0:y1, x0:x1] = a[y0:y1, x0:x1, 3] / 255
    al *= np.clip((y1 - np.mgrid[0:H, 0:W][0]) / (30 * K), 0, 1)
    con = (np.asarray(giay).astype(int)[..., 0] - np.asarray(giay).astype(int)[..., 2]) > 75  # dấu sáp nằm trên
    al[con & (np.mgrid[0:H, 0:W][1] < W * .32)] = 0
    xam = np.clip((a[..., :3] @ [.3, .59, .11]) / 255 * 1.12, 0, 1)[..., None]
    muc = np.array([58, 38, 24]) * (1 - xam) + np.array([246, 231, 202]) * xam
    muc = muc * .82 + a[..., :3] * .18
    g = np.asarray(giay).astype(float).copy()
    g[..., :3] = g[..., :3] * (1 - al[..., None]) + muc * al[..., None]
    luu(Image.fromarray(g.clip(0, 255).astype(np.uint8)), ten, 1, 88)


NPC = Path('/mnt/project-files/nhan-vat-tuy-bien')
the_nguoi('mm-ban-rong', NPC / 'npc/tranh/ban-rong.webp', 190, 30)
the_nguoi('mm-dau-gia', NPC / 'npc/tranh/dau-gia.webp', 190, 30)
the_nguoi('mm-tieu-man', NPC / 'npc/tranh/luc-tieu-man-gia.webp', 185, 30)
the_nguoi('mm-duong-khang', NPC / 'duong-khang/tranh.webp', 235, 32)

# tranh người liên quan và cảnh nền
for ten in ('chu-thu-dien', 'ong-giu-ruong', 'chu-tuu-quan', 'truong-lao', 'luc-tieu-man-gia'):
    t = Image.open(NPC / f'npc/tranh/{ten}.webp').convert('RGBA')
    luu(t.crop(t.getbbox()), f'ng-{ten}', 1, 90)
Image.open(D / '../../hoi-thoai/mau/mau-3-lang.png').convert('RGB').save(RA / 'nen.webp', quality=82, method=6)

# phần thưởng, nút vàng
for i, ten in enumerate(('linh-thach', 'cong-phap', 'dan-duoc', 'phu')):
    x = (1187, 1359, 1532, 1704)[i]
    luu(cat(x, 1199, x + 145, 1344), f'qua-{ten}', .9)
# ô phần thưởng có hình người, thú: ô xanh trống lấy viền từ ảnh mẫu, đặt tranh đã duyệt vào
def o_hinh(ten, tep, rong, cao):
    goc_o = np.asarray(cat(1359, 1199, 1504, 1344).convert('RGB'))
    o, v = goc_o.copy(), round(9 * K)
    s = o.shape[0] - 2 * v
    yy, xx = np.mgrid[-1:1:s * 1j, -1:1:s * 1j]
    w = np.clip(1 - np.hypot(xx, yy), 0, 1)[..., None]
    o[v:-v, v:-v] = (np.array([22, 30, 47]) * (1 - w) + np.array([58, 76, 102]) * w).astype(np.uint8)
    o = Image.fromarray(o).convert('RGBA')
    t = Image.open(tep).convert('RGBA')
    t = t.crop(t.getbbox())
    t = t.resize((round(rong * K), round(t.height * rong * K / t.width)), Image.LANCZOS)
    y = round(cao * K)
    t = t.crop((0, 0, t.width, min(t.height, o.height - v - y)))
    o.alpha_composite(t, ((o.width - t.width) // 2, y))
    x = np.asarray(o).copy()
    vang, g = goc_o.astype(int)[..., 0] - goc_o.astype(int)[..., 2] > 40, round(27 * K)
    m = np.zeros(vang.shape, bool)
    for i in (slice(0, g), slice(-g, None)):
        for j in (slice(0, g), slice(-g, None)):
            m[i, j] = vang[i, j]
    x[m, :3] = goc_o[m]
    luu(Image.fromarray(x), ten, .9)


o_hinh('qua-ao', NPC / 'npc/tranh/ngoai-mon.webp', 104, 14)
o_hinh('qua-duong-khang', NPC / 'duong-khang/tranh.webp', 116, 18)
p = cat(1954, 1190, 2212, 1352)
a = np.asarray(p).astype(int)
luu(lat(mem(p, lien((a[..., 0] - a[..., 2] > 42) & (sang(p) > 58)))), 'nut-vang', .8)
