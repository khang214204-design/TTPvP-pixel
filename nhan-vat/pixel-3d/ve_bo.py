"""Vẽ nhân vật pixel 3D. python3 ve_bo.py thu <thư mục> : vài khung xem thử; python3 ve_bo.py <thư mục> : cả bộ, 8 hướng, ra <0..7>.webp và so.json cho game (choi/nguoi-3d/)."""
import json, os, sys, numpy as np
from multiprocessing import Pool
from PIL import Image
import nguoi as N, dong_tac as D
CON = 1 / 150; RONG = 2048


def mo_phong(f, T, gio=0, vong=False, day=None, lay=()):  # chạy vật lý theo giờ thật, chụp xương và dây ở các mốc lay
    lay = list(lay); ra = []; f0 = f(0); day = day or N.Day(N.xuong(f0)); g = N.V(0, -gio, 0)
    if vong:
        for i in range(int(T * 3 / CON)): day.buoc(N.xuong(f((i * CON / T) % 1)), CON, g)
    t = 0; i = 0
    while i < len(lay):
        while i < len(lay) and t >= lay[i] - 1e-6: J = N.xuong(f((t / T) % 1 if vong else t)); ra.append((J, [q.copy() for q in day.q])); i += 1
        t += CON; day.buoc(N.xuong(f((t / T) % 1 if vong else t)), CON, g)
    return ra, day
def yen(f0): d = N.Day(N.xuong(f0)); [d.buoc(N.xuong(f0), CON, N.V(0, 0, 0)) for _ in range(90)]; return d


def khung_hinh():
    """{ dáng: [(J, dây), ...] } và giờ của ba nhát mượt."""
    ten = [*D.VONG, *D.RA]
    with Pool(4) as p: m = p.map_async(mot_dang, ten, 1); muot, gio, luoi = p.apply(nhat_muot); K = dict(zip(ten, m.get()))
    K['muot'] = muot; return K, gio, luoi
def mot_dang(ten):
    if ten in D.VONG: T, n, f, gio = D.VONG[ten]; return mo_phong(f, T, gio, True, lay=[T * i / n for i in range(n)])[0]
    T, n, f = D.RA[ten]; return mo_phong(lambda t: f(t / T), T, day=yen(f(0)), lay=[T * (i + .5) / n for i in range(n)])[0]
def nhat_muot():
    gio = [[0, .0333, .0667, .0833, .1, .1167, .1333, .15, .1667, .1833, .2, .2333, .2667, .3, .3667, .45], [0, .0333, .05, .0667, .0833, .1, .1167, .1333, .15, .1667, .1833, .2, .2333, .2667, .3, .3667, .45], [0, .0333, .0667, .1, .1167, .1333, .15, .1667, .1833, .2, .2167, .2333, .2667, .3, .3667, .4333, .5, .6]]; day = yen(D.NHAT[0](0)); muot = []; luoi = []
    for f, g in zip(D.NHAT, gio): r, _ = mo_phong(f, 1, day=day, lay=g + [.62]); muot += r[:-1]; luoi.append([[round(float(x), 2) for i in range(int(.62 * 120)) for x in N.luoi(N.xuong(f(i / 120)), h * 45)] for h in range(8)])
    return muot, gio, luoi


def viec(a): J, day, goc, nham = a; return N.anh(J, day, goc, nham)
if __name__ == '__main__':
    thu = sys.argv[1] == 'thu'; ra = sys.argv[-1]; os.makedirs(ra, exist_ok=True); K, gio, luoi = khung_hinh(); N.loi()
    if thu:
        ds = [(*K['dung'][0], h * 45, False) for h in range(8)] + [(*K['chay'][i], 45 if i < 7 else 90, False) for i in (0, 2, 4, 6, 8, 10, 12)] + [(*K['chay'][3], 0, False)] + [(*K['muot'][i], 45, False) for i in (2, 6, 13, 18, 23, 30, 36, 38)] + [(*K['muot'][i], 0, False) for i in (6, 13, 25, 42)] + [(*K[t][i], 90, False) for t, i in (('dam', 5), ('phep', 7), ('tuyet', 3), ('tuyet', 8))] + [(*K[t][i], g, False) for t, i, g in (('ne', 3, 45), ('do', 4, 45), ('trung', 2, 45), ('di', 3, 45), ('di', 6, 90), ('danh3', 6, 135), ('phep', 7, 0), ('dam', 5, 315))]
        with Pool(4) as p: kq = p.map(viec, ds, 1)
        T = Image.new('RGBA', (N.W * 8, N.H * (len(ds) // 8)), (84, 96, 146, 255))
        for i, k in enumerate(kq): T.alpha_composite(Image.fromarray(k), (i % 8 * N.W, i // 8 * N.H))
        T.save(ra + '/thu.png'); sys.exit()
    dang, o, i = {}, [], 0
    for t, v in K.items(): dang[t] = [i, len(v)]; i += len(v)
    with Pool(4) as p: kq = p.map(viec, [(J, d, h * 45, t == 'dung' and k == len(v) - 2) for h in range(8) for t, v in K.items() for k, (J, d) in enumerate(v)], 8)
    for h in range(8):
        cat = []
        for im in kq[h * i:(h + 1) * i]: y, x = np.nonzero(im[..., 3]); cat.append((x.min(), y.min(), x.max() + 1, y.max() + 1))
        x = y = cao = 0; dat = [None] * i
        for k in sorted(range(i), key=lambda k: cat[k][1] - cat[k][3]):
            a, b, c, d = cat[k]; w, l = int(c - a), int(d - b)
            if x + w > RONG: x, y, cao = 0, y + cao, 0
            dat[k] = [x, y, w, l, int(a), int(b)]; x += w; cao = max(cao, l)
        T = np.zeros((y + cao, RONG, 4), np.uint8)
        for k, (x, y, w, l, a, b) in enumerate(dat): T[y:y + l, x:x + w] = kq[h * i + k][b:b + l, a:a + w]
        Image.fromarray(T).save(f'{ra}/{h}.webp', lossless=True, method=6, exact=False); o.append(dat); print(h, T.shape, os.path.getsize(f'{ra}/{h}.webp') // 1024, 'KB')
    dau = np.cumsum([0] + [len(g) for g in gio]).tolist(); json.dump(dict(chan=[N.CX, N.CY], dang=dang, o=o, nhat=[dict(dau=dau[j], gio=gio[j], luoi=luoi[j]) for j in range(3)]), open(f'{ra}/so.json', 'w'), separators=(',', ':'))
