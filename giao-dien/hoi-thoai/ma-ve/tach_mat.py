"""Tách lông mày khỏi chân dung NPC để mặt cử động được.
python3 tach_mat.py  ->  ../trang/cd-truong-lang.webp (mặt đã xoá mày), ../trang/cd-truong-lang-may.webp (hai lông mày)
Chạy sau chan_dung.py. Toạ độ dưới đây tính trong chân dung 735 x 860; trang/net-mat.js dùng cùng toạ độ."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parent
P = D / '../trang/cd-truong-lang.webp'
T = lambda ds: np.array([[340 + x / 5, 150 + y / 5] for x, y in ds], np.float32)  # đo trên ảnh phóng 5 lần, góc ở (340, 150)
MAY = [T([(203, 378), (215, 335), (300, 258), (480, 240), (640, 218), (686, 200), (704, 222), (684, 290), (610, 316), (420, 336), (330, 346), (232, 388)]),
       T([(836, 215), (858, 200), (880, 225), (905, 240), (1000, 270), (1060, 315), (1100, 366), (1088, 400), (1040, 384), (960, 344), (870, 324), (834, 296)])]

im = Image.open(P).convert('RGBA')
a = np.asarray(im).copy()
rgb = a[..., :3]
H, W = a.shape[:2]


def vung(ds):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.round(ds * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m


da = np.array([236, 200, 160], np.float32)
may = np.zeros_like(a)
xoa = np.zeros((H, W), np.uint8)
for ds in MAY:
    m = vung(ds)
    khac = np.abs(rgb.astype(np.float32) - da)
    mau = (khac.max(-1) > 34) & (m > 0)
    # giữ vùng liền lớn nhất rồi lấp lỗ
    n, nh, tk, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(mau.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3))))
    s = (nh == 1 + tk[1:, 4].argmax()).astype(np.uint8)
    c, _ = cv2.findContours(s, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    s = cv2.drawContours(np.zeros_like(s), c, -1, 255, -1)
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    da_dinh = (s > 0) & (r - b > 26) & (r > 95)  # nét viền lẫn màu da: đổi thành nét tối có độ trong
    al = np.where(s > 0, 255, 0).astype(np.float32)
    al[da_dinh] = np.clip((178 - rgb.mean(-1)[da_dinh]) / 110, 0, 1) * 255
    mau_may = np.where(da_dinh[..., None], np.array([44, 32, 28]), rgb)
    may[s > 0, :3] = mau_may[s > 0]
    may[s > 0, 3] = al[s > 0]
    xoa |= cv2.dilate(s, np.ones((7, 7)), anchor=(3, 1)) | cv2.dilate(s, np.ones((5, 5)))
cv2.line(xoa, (485, 189), (473, 217), 255, 7)  # nếp cau giữa trán dính với mày, để lại thì nằm chơ vơ khi mày cử động
xoa[:, 340 + 1062 // 5:] = 0  # đuôi mày bên kia dính nét viền mặt, để nguyên
nen = cv2.inpaint(rgb.copy(), (xoa > 0).astype(np.uint8), 4, cv2.INPAINT_TELEA)
sang = cv2.GaussianBlur(nen, (0, 0), 5)
da_tran = rgb[int(150 + 190 / 5), 340 + 100].astype(np.float32)  # nửa trên chỗ vừa xoá là da trán, nửa dưới là bóng hốc mắt
yy = np.arange(H)[:, None]
k = np.maximum(np.clip((150 + 318 / 5 - yy) / 5, 0, 1), np.clip((340 + 600 / 5 - np.arange(W)[None]) / 10, 0, 1))[..., None]
nen = (nen * (1 - k) + (sang * .25 + da_tran * .75) * k).astype(np.uint8)
a[..., :3] = np.where((xoa > 0)[..., None], nen, rgb)
Image.fromarray(a).save(P, quality=90, method=6)
x0, y0, x1, y1 = 376, 186, 562, 232
Image.fromarray(may).crop((x0, y0, x1, y1)).save(D / '../trang/cd-truong-lang-may.webp', lossless=True)
