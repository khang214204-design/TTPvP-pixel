"""Chuẩn bị chân dung NPC cho màn Hội thoại: lật cho quay vào giữa màn, cắt lấy nửa trên, cao 860, tách lông mày và nếp cau, xoá miệng để net-mat.js vẽ lại.
python3 chan_dung_npc.py  ->  ../trang/cd-<tên>.webp (mặt đã xoá mày, miệng), cd-<tên>-may.webp (hai lông mày, nếp cau), cd-<tên>.json (chỗ đặt)
Thêm NPC: chép tranh nửa người vào ../mau/npc/, thêm một mục vào NPC rồi chạy lại. Toạ độ đo trên hình phóng 8 lần, góc ở `goc` của tranh gốc."""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parent
RA, H = D / '../trang', 860
NPC = {
    'chu-thu-dien': dict(
        lat=True, goc=(150, 70), cao=505,  # cao: lấy bao nhiêu điểm ảnh tính từ đỉnh tranh
        # người xem thấy bên trái trước, bên phải sau
        may=[[(588, 556), (640, 565), (700, 545), (780, 503), (880, 478), (935, 488), (1018, 550), (960, 562), (860, 573), (760, 598), (690, 622), (648, 624), (600, 592)],
             [(178, 584), (208, 533), (260, 505), (330, 527), (420, 567), (482, 577), (468, 616), (410, 616), (330, 594), (250, 594), (190, 596)]],
        truc=[(660, 590), (440, 592)],  # điểm xoay của mày, gần đầu trong
        nep=[[(452, 515), (470, 560), (480, 605)], [(586, 492), (572, 545), (585, 590), (612, 612)], [(498, 598), (512, 628), (548, 640)]],
        mi=[[(912, 650), (850, 610), (745, 612), (690, 692)], [(452, 694), (420, 626), (320, 622), (250, 682)]],  # mí trên: điểm đầu, hai điểm uốn, điểm cuối
        day=[[(912, 650), (870, 712), (750, 716), (690, 692)], [(452, 694), (425, 724), (325, 730), (250, 682)]],  # mí dưới
        mieng=[(790, 1172), (690, 1148), (520, 1146), (418, 1178)], moi=(598, 1218, 92),
        lech=dict(a=[-3.5, -24], b=[-3.5, 24]), he_mi=.55,  # tranh gốc đang cau mày, net-mat.js lấy nét lo làm gốc; he_mi: mắt vốn hẹp nên khép ít hơn
        da=(820, 850), mi_da=[(870, 800), (300, 800)], mat=[(1060, 440), (170, 1300)],
    ),
}


def lam(ten, N):
    im = Image.open(D / f'../mau/npc/{ten}.webp').convert('RGBA')
    w0, s = im.width, H / N['cao']
    W = round(w0 * s)
    if N['lat']:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(im.resize((W, round(im.height * s)), Image.LANCZOS).crop((0, 0, W, H))).copy()
    gx, gy = N['goc']

    def T(p):
        x, y = gx + p[0] / 8, gy + p[1] / 8
        return [round((w0 - x if N['lat'] else x) * s, 1), round(y * s, 1)]

    rgb, mau = a[..., :3], lambda p: a[int(T(p)[1]), int(T(p)[0]), :3].astype(int)
    vung = lambda ds: cv2.fillPoly(np.zeros((H, W), np.uint8), [np.round(np.array([T(p) for p in ds]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    net = lambda ds, d: cv2.polylines(np.zeros((H, W), np.uint8), [np.round(np.array([T(p) for p in ds]) * 16).astype(np.int32)], False, 255, d, cv2.LINE_AA, 4)
    may, xoa = np.zeros_like(a), np.zeros((H, W), np.uint8)
    da = np.array(mau(N['da']), float)
    for ds in N['may']:
        m = vung(ds) / 255.
        khac = np.linalg.norm(rgb - da, axis=-1)
        al = np.clip((khac - 45) / 45, 0, 1) * m
        may[al > 0, :3] = rgb[al > 0]
        may[..., 3] = np.maximum(may[..., 3], (al * 255).astype(np.uint8))
        xoa |= cv2.dilate((m > .1).astype(np.uint8), np.ones((9, 9), np.uint8))
    nep = np.zeros_like(a)
    for ds in N['nep']:
        m = cv2.GaussianBlur(net(ds, 8), (0, 0), 1.2)
        dam = np.clip((da.mean() - rgb.mean(-1)) / 70, 0, 1) * (m / 255.)
        chon = dam * 255 > nep[..., 3]
        nep[chon, :3], nep[chon, 3] = (92, 50, 34), (dam[chon] * 255).astype(np.uint8)
        xoa |= (net(ds, 9) > 60).astype(np.uint8)
    # đường cong miệng: lấy mẫu trên Bezier
    p = np.array(N['mieng'], float)
    t = np.linspace(0, 1, 30)[:, None]
    duong = (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3]
    mx, my, mr = N['moi']
    xoa |= (net(duong, 9) > 60).astype(np.uint8) | (net([(mx - mr, my), (mx + mr, my + 4)], 11) > 60).astype(np.uint8)
    # lấp bằng màu da quanh đó, chỉ lấy điểm ảnh thật sự là da nên không kéo vệt mày hay râu vào
    r, b = rgb[..., 0].astype(int), rgb[..., 2].astype(int)
    la_da = ((xoa == 0) & (np.linalg.norm(rgb - da, axis=-1) < 60) & (r - b > 64)).astype(np.float32)
    lap, dem = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
    for sg, he in ((4, 1), (9, .02), (20, .0005)):
        lap += cv2.GaussianBlur(rgb * la_da[..., None], (0, 0), sg).astype(np.float32) * he
        dem += cv2.GaussianBlur(la_da, (0, 0), sg) * he
    me = cv2.GaussianBlur(xoa.astype(np.float32), (0, 0), .8)[..., None] * (cv2.dilate(xoa, np.ones((3, 3), np.uint8))[..., None])
    a[..., :3] = (rgb * (1 - me) + lap / np.maximum(dem, 1e-6)[..., None] * me).clip(0, 255).astype(np.uint8)
    Image.fromarray(a).save(RA / f'cd-{ten}.webp', quality=92, method=6)

    hop = lambda al: (lambda y, x: [int(x.min()) - 1, int(y.min()) - 1, int(x.max()) + 2, int(y.max()) + 2])(*np.nonzero(al))
    lop, o, x = [], [], 0
    for ds, tr in zip(N['may'], N['truc']):
        lop.append((np.where((vung(ds) > 0)[..., None], may, 0), tr))
    lop.append((nep, None))
    for l, tr in lop:
        x0, y0, x1, y1 = hop(l[..., 3])
        o.append([x, x0, y0, x1 - x0, y1 - y0] + (T(tr) if tr else []))
        x += x1 - x0
    tam = Image.new('RGBA', (x, max(v[4] for v in o)))
    for (l, _), v in zip(lop, o):
        tam.paste(Image.fromarray(l.astype(np.uint8)).crop((v[1], v[2], v[1] + v[3], v[2] + v[4])), (v[0], 0))
    tam.save(RA / f'cd-{ten}-may.webp', lossless=True)
    hexa = lambda c: '#%02x%02x%02x' % tuple(int(v) for v in c)
    (x0, y0), (x1, y1) = T(N['mat'][0]), T(N['mat'][1])
    (RA / f'cd-{ten}.json').write_text(json.dumps(dict(mat=[int(x0), int(y0), int(x1 - x0), int(y1 - y0)], may=o[:2], nep=o[2], mi=[[T(q) for q in m] for m in N['mi']], day=[[T(q) for q in m] for m in N['day']], mieng=[T(q) for q in N['mieng']], moi=T((mx, my)) + [round(mr / 8 * s, 1)], da=[hexa(mau(q)) for q in N['mi_da']], lech=N["lech"], he_mi=N["he_mi"])))
    print(ten, tam.size, o)


for ten, N in NPC.items():
    lam(ten, N)
