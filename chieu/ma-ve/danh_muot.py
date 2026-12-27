"""Bản thử đòn đánh thường mượt của Kiếm tông: ba nhát nối liền nhau, 30 hình mỗi giây, lúc vung kiếm 60 hình, hướng ngang và trái.
python3 danh_muot.py <thư mục nhan-vat/ma-ve> <thư mục ra>   (ghi kiem-tong-muot-ngang.webp, kiem-tong-muot-trai.webp, muot.json)

Tư thế ghi theo mốc thời gian rồi nội suy, nên nhát sau bắt đầu đúng chỗ nhát trước dừng. Đuôi tóc tính bằng dây treo, kéo theo thân.
muot.json kèm đường đi của lưỡi kiếm (luoi), để vệt chém trong game bám đúng lưỡi kiếm."""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, sys.argv[1])
import tuy_bien as tb  # noqa: E402
from pix import ramp  # noqa: E402,F401

F = 30
COT = 10
YEN = dict(tay=(48.5, 80), goc=28, L=0, nga=0, khuyu=0, bay=0, chan=(0, 0, 0, 0), phu=(60.5, 76), vat=0)
#  giây, bàn tay cầm kiếm, góc kiếm (0 là trước mặt, tăng là xuống), chồm tới, ngả cả người (độ), khuỵu, nhấc khỏi đất, chân sau x y, chân trước x y, tay kia, vạt áo
NHAT = [
    [(0, (48, 80), 40, 0, 0, 1, 0, (-1, 0, 1, 0), (61, 75), 0), (.045, (37, 77), 128, -3, -3, 5, 0, (-3, 0, 3, 0), (67, 65), 0), (.075, (37, 79), 150, -2, -2, 6, 0, (-4, 0, 6, -2), (68, 64), 1),
     (.1, (60, 82), 76, 5, 3, 6, 0, (-8, 0, 12, -1), (60, 72), 4), (.125, (80, 68), 2, 9, 5, 5, 0, (-10, 0, 14, 0), (50, 74), 6), (.16, (76, 49), -58, 7, 3, 2, 0, (-10, 0, 14, 0), (46, 77), 5),
     (.2, (74, 44), -88, 4, 1, 1, 0, (-8, 0, 12, 0), (46, 78), 3), (.26, (72, 42), -108, 1, -1, 1, 0, (-6, 0, 9, 0), (52, 76), 1), (.32, (70, 42), -120, -1, -2, 1, 0, (-5, 0, 8, 0), (58, 72), 0)],
    [(0, (70, 42), -120, -1, -2, 1, 0, (-5, 0, 8, 0), (58, 72), 0), (.05, (66, 41), -132, -4, -4, 0, 0, (-4, 0, 5, -3), (68, 64), -1), (.08, (72, 42), -92, 2, 1, 2, 0, (-7, 0, 13, -2), (64, 68), 3),
     (.11, (81, 62), -8, 10, 5, 6, 0, (-11, 0, 16, 0), (52, 74), 6), (.15, (73, 85), 62, 12, 6, 9, 0, (-12, 0, 17, 0), (44, 74), 7), (.2, (52, 90), 116, 10, 4, 9, 0, (-12, 0, 16, 0), (48, 70), 5),
     (.26, (40, 86), 142, 7, 2, 8, 0, (-10, 0, 14, 0), (58, 70), 3), (.32, (36, 83), 152, 5, 1, 7, 0, (-9, 0, 12, 0), (62, 69), 2)],
    [(0, (36, 83), 152, 5, 1, 7, 0, (-9, 0, 12, 0), (62, 69), 2), (.06, (33, 72), 184, -1, -4, 6, 0, (-5, 0, 6, 0), (68, 64), 0), (.11, (39, 50), 226, -4, -8, -1, 7, (-5, -2, 5, -4), (70, 58), -2),
     (.14, (54, 27), 262, -1, -4, -1, 12, (-9, -4, 8, -5), (66, 62), 1), (.17, (80, 54), 338, 10, 5, 2, 7, (-13, -5, 13, -3), (50, 74), 6), (.2, (80, 80), 404, 14, 8, 10, 0, (-15, 0, 18, 0), (42, 70), 9),
     (.24, (75, 88), 420, 14, 8, 12, 0, (-16, 0, 19, 0), (40, 68), 8), (.33, (72, 88), 424, 12, 7, 11, 0, (-15, 0, 18, 0), (42, 71), 5), (.46, (66, 86), 418, 8, 4, 8, 0, (-11, 0, 14, 0), (50, 74), 2)],
]
VUNG = [(.06, .17), (.07, .19), (.1, .24)]  # đoạn vung nhanh, vẽ dày gấp đôi
THU = .24  # giây thu kiếm về thế đứng


def noi(ts, vs, t):
    """Nội suy trơn mà không vọt quá mốc (Fritsch-Carlson)."""
    ts, vs = np.array(ts, float), np.array(vs, float)
    if t <= ts[0]:
        return vs[0]
    if t >= ts[-1]:
        return vs[-1]
    h, d = np.diff(ts), np.diff(vs, axis=0) / np.diff(ts)[:, None]
    m = np.zeros_like(vs)
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(ts) - 1):
        w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
        cung = d[i - 1] * d[i] > 0
        m[i] = np.where(cung, (w1 + w2) / (w1 / np.where(cung, d[i - 1], 1) + w2 / np.where(cung, d[i], 1)), 0)
    i = min(np.searchsorted(ts, t, 'right') - 1, len(h) - 1)
    u = (t - ts[i]) / h[i]
    return (2*u**3-3*u*u+1)*vs[i] + (u**3-2*u*u+u)*h[i]*m[i] + (3*u*u-2*u**3)*vs[i+1] + (u**3-u*u)*h[i]*m[i+1]


phang = lambda k: [*k[1], k[2], *k[3:7], *k[7], *k[8], k[9]]


def tu_the(bang, thu):
    """Mốc của một nhát, rồi thu về thế đứng nếu thu."""
    ts, vs = [k[0] for k in bang], [phang(k) for k in bang]
    if thu:
        g = 28 + 360 * round((vs[-1][2] - 28) / 360)
        ts.append(ts[-1] + THU)
        vs.append([48.5, 80, g, 0, 0, 0, 0, 0, 0, 0, 0, 60.5, 76, 0])
    return ts, vs


def tham_so(v):
    x, y, g, L, nga, khuyu, bay, a, b, c, d, px, py, vat = v
    # khuỷu tay nằm giữa vai và bàn tay, gập ra sau
    vai = (44 + L, 59.5 + khuyu)
    dx, dy = x - vai[0], y - vai[1]
    xa = math.hypot(dx, dy) or 1
    gap = max(0, 34 - xa) * .32
    k = -1 if g % 360 > 180 and x < 62 else 1
    el = (vai[0] + dx * .5 - dy / xa * gap * k, vai[1] + dy * .5 + dx / xa * gap * k)
    return dict(near=(x, y), ang=(g + 180) % 360 - 180, lean=L, bob=khuyu, nel=el, far=(px, py), feet=(a, b, c, d), hem=max(-1, vat), xf=(nga, 0, -bay, 49, 118))


# ---------- đuôi tóc: dây sáu mắt treo sau đầu ----------
MAT_DAY = 5
DAI = 9.4


def goc_toc(q):
    s = tb.Hinh(208, 176, 55, 26)
    s.co, s.xf, s.dau, s.bob, s.lean = tb.THAN['nam', 'thieu'], q['xf'], True, q['bob'], q['lean'] * 1.1
    return np.array(s.tp(37.4, 20))


def chay_toc(goc, dt, lui):
    """goc: điểm buộc tóc theo từng bước dt; lui: người tiến bao nhiêu px mỗi bước. Trả về các mắt dây."""
    P = np.array([goc[0] + (-min(i, 1.4) * 5, i * DAI * .92) for i in range(MAT_DAY + 1)])
    cu, ra = P.copy(), []
    for g, l in zip(goc, lui):
        v = (P - cu) * .93
        cu = P.copy()
        P = P + v
        P[:, 1] += 2600 * dt * dt
        P[:, 0] -= l * .6  # khung hình đứng yên theo người, nên tóc bị bỏ lại phía sau
        for _ in range(8):
            P[0] = g
            for i in range(MAT_DAY):
                d = P[i + 1] - P[i]
                n = math.hypot(*d) or 1
                e = d * (n - DAI) / n
                if i == 0:
                    P[1] -= e
                else:
                    P[i] += e / 2
                    P[i + 1] -= e / 2
            for i in range(2, MAT_DAY + 1):  # tóc hơi cứng, không gập khúc
                e = (P[i - 2] + P[i]) / 2 - P[i - 1]
                P[i - 1] += e * .12
                P[i] -= e * .06
            P[1:, 1] = np.maximum(P[1:, 1], g[1] - 3 - np.arange(1, MAT_DAY + 1) * 2.4)  # không dựng ngược lên
            P[1:, 0] = np.minimum(P[1:, 0], g[0] - 1.5 + np.arange(MAT_DAY) * .8)  # tóc không xuyên qua mặt
        ra.append(P.copy())
    return ra


_cu = tb.toc_ngang


def toc_ngang(s, d, sau_lung):
    if not (sau_lung and getattr(s, 'day_toc', None) is not None):
        return _cu(s, d, sau_lung)
    P = s.day_toc - (s.ox, s.oy)
    giu = s.dau, s.xf, s.co, s.toc
    s.dau, s.xf, s.co, s.toc = False, (0, 0, 0, 0, 0), (1, 1, 1, 1, 0), False
    lean, bob, s.lean, s.bob = s.lean, s.bob, 0, 0
    rong = [4.4, 6, 6, 5, 3.4, .6]
    tr, ph = [], []
    for i, (x, y) in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]
        n = math.hypot(*(b - a)) or 1
        nx, ny = -(b - a)[1] / n * rong[i], (b - a)[0] / n * rong[i]
        tr.append((x + nx, y + ny))
        ph.append((x - nx, y - ny))
    rp = tb.TOC[d['toc_mau']]
    m = s.poly(tr[:-1] + [(*P[-1], 1)] + ph[:-1][::-1]) | s.ell(*P[0], 4.6, 4.6)
    giua = [tuple(p) for p in P[:-1]]
    lech = [tuple((np.array(a) + p) / 2) for a, p in zip(tr, P)][:-1]
    s.part(m, rp, tb.OUT, base=.46, folds=[(s.stroke(giua, 1.3), -.26, .6), (s.stroke(lech, 1.2), .18, .6)])
    s.dau, s.xf, s.co, s.toc = giu
    s.lean, s.bob = lean, bob


tb.toc_ngang = toc_ngang


def ve(a):
    q, day, trai = a
    q = dict(q)
    hinh = tb.Hinh

    class H(hinh):
        day_toc = day
    tb.Hinh = H
    s = tb.ve_ngang(tb.MAU[0][3], q, trai)
    tb.Hinh = hinh
    im = s.image()
    return im.transpose(0) if trai else im


TIEN = [14, 14, 26]  # px người tiến theo mỗi nhát
MOC = [(.07, .14), (.07, .14), (.1, .21)]  # tiến từ giây nào tới giây nào

if __name__ == '__main__':
    R = Path(sys.argv[2])
    viec, J = [], dict(cot=COT, nhat=[])
    con = 4  # bước mô phỏng tóc trong 1/30 giây
    for j, bang in enumerate(NHAT):
        # chạy các nhát trước cho tóc có đà
        truoc = [(b, False) for b in NHAT[:j]] or [([(0, *NHAT[0][0][1:]), (.4, *NHAT[0][0][1:])], False)]
        goc, lui, danh, gio = [], [], [], []
        for k, (b, thu) in enumerate(truoc + [(bang, True)]):
            ts, vs = tu_the(b, thu)
            n = round(ts[-1] * F * con)
            la = j if thu else k if j else None
            for i in range(n):
                t = i / F / con
                q = tham_so(noi(ts, vs, t))
                goc.append(goc_toc(q))
                a, e = MOC[la] if la is not None else (9, 10)
                lui.append(TIEN[la] / (e - a) / F / con if la is not None and a <= t < e else 0)
                if thu and (i % con == 0 or i % 2 == 0 and VUNG[j][0] <= t <= VUNG[j][1]):
                    gio.append(round(t, 4))
                    danh.append((q, len(goc) - 1))
        day = chay_toc(goc, 1 / F / con, lui)
        J['nhat'].append(dict(dau=len(viec), gio=gio, tien=TIEN[j], moc=MOC[j]))
        viec += [(q, day[i]) for q, i in danh]
        # đường lưỡi kiếm 120 mốc mỗi giây: chỗ nắm tính từ chân, góc kiếm đã tính cả độ ngả người
        ts, vs = tu_the(bang, True)
        duong = []
        for i in range(round(bang[-1][0] * 120) + 1):
            q = tham_so(noi(ts, vs, i / 120))
            s = tb.Hinh(208, 176, 55, 26)
            s.co, s.xf, s.bob, s.lean = (1, 1, 1, 1, 0), q['xf'], 0, 0
            x, y = s.tp(*q['near'])
            duong.append([round(x - 104, 1), round(y - 144, 1), round(float(noi(ts, vs, i / 120)[2]) + q['xf'][0], 1)])
        J['nhat'][-1]['luoi'] = duong
    with Pool(4) as p:
        for h, trai in (('ngang', False), ('trai', True)):
            fr = p.map(ve, [(q, d, trai) for q, d in viec], chunksize=2)
            tam = Image.new('RGBA', (208 * COT, 176 * -(-len(fr) // COT)))
            for i, im in enumerate(fr):
                b = im.getbbox()
                if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                    print('chạm mép', h, i, b)
                tam.paste(im, (i % COT * 208, i // COT * 176))
            tam.save(R / f'kiem-tong-muot-{h}.webp', lossless=True, quality=100, method=6)
    (R / 'muot.json').write_text(json.dumps(J, separators=(',', ':')))
    print(len(viec), 'hình')
