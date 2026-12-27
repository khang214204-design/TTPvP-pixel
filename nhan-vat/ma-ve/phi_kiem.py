"""Phi kiếm: thanh kiếm dưới chân, bóng dưới đất và tư thế đứng trên kiếm cho 25 áo và đệ tử chân truyền, ba hướng (trái là lật của ngang).
Khung 208x176; điểm (104,144) là chỗ bàn chân chạm lưỡi kiếm. Trong game: vẽ bóng ở mặt đất, rồi kiếm, rồi người, cả hai nhấc lên cùng một độ cao.
python3 phi_kiem.py <thư mục>  ->  phi-kiem/kiem-<hướng>.png, hien-<hướng>.png, bong.png, <tên>/bay-<hướng>.png, phi-kiem.json"""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
import ao_phai
import di_map
import npc
import npc_danh
import npc_thanh_son as ts
import tuy_bien as tb
from nhanvat import OUT
from ao_phai import net
from pix import dilate, erode, ramp, sheet

HUONG = di_map.HUONG
SO = 8
THEP = ramp('#55688c', '#8ea4c6', '#c4d4ea', '#eef5fd', '#ffffff')
VANG = ramp('#8a5a1e', '#c08a34', '#e6c462', '#fbe9a4')
CAN = ramp('#3a2218', '#5e3a26', '#8a5c3a')
TUA = ramp('#7a2028', '#b83c43', '#dc6a64')
LAM = ((150, 226, 255), (214, 245, 255))


def ct_lung_vay(s, d, ins, T):
    net(s, [(49, 80), (49, 106)], '#86aace', 1.4, ins)
    net(s, [(33, 105.6), (49, 108), (65, 105.6)], '#86aace', 1.8, ins)


def ct_lung_vai(s, d):
    ts.vai_canh(s, npc.XANH, '#eff3f8', 19.6)


def ct_ngang_than(s, d, b, L, hem, ins):
    net(s, [(55, 80 + b), (57 + hem * .4, 107)], '#86aace', 1.8, ins)
    net(s, [(33 - hem, 106), (45, 108.4), (63 + hem * .6, 107)], '#86aace', 1.8, ins)


def ct_ngang_vai(s, d, b, L, el):
    npc_danh.vai_ngang(s, npc.XANH, '#eff3f8', b, L, el, .4)


ao_phai.RIENG['chan-truyen'] = ao_phai.RIENG['chan-truyen'] | dict(lung_vay=ct_lung_vay, lung_vai=ct_lung_vai, ngang_than=ct_ngang_than, ngang_vai=ct_ngang_vai)


def tam():
    s = tb.Hinh(208, 176, 0, 0)
    s.neo, s._than = None, lambda x, y: (x, y)
    return s


def luoi(s, tren, duoi, song, loang):
    """Lưỡi kiếm hai mặt: nửa sáng, nửa sẫm, sống ở giữa, một vệt loáng chạy dọc."""
    ca = s.poly(tren + duoi[::-1], False)
    s.fill(dilate(ca), OUT)
    s.fill(ca, tuple(int(v) for v in THEP[2]))
    s.fill(s.poly(tren + song[::-1], False) & ca, tuple(int(v) for v in THEP[3]))
    s.fill(ca & ~erode(ca), tuple(int(v) for v in THEP[1]))
    s.fill(s.stroke(song, 1.1) & erode(ca), tuple(int(v) for v in THEP[1]))
    s.fill(s.stroke(loang, 4.4) & erode(ca), tuple(int(v) for v in THEP[4]))


def kiem(h, i):
    s, t = tam(), i / SO * math.tau
    w, k = math.sin(t), (i + .5) / SO
    if h == 'ngang':
        for a, n in ((0, 20), (1.4, 15)):  # tua đỏ bay ngược hướng đi
            P = [(47, 146), (41, 146 + w * 1.4 + a), (35, 146 + math.sin(t - 1) * 2.4 + a * 2), (47 - n, 146 + math.sin(t - 2) * 3.2 + a * 3)]
            m = s.stroke(P, 2.6, 1.2)
            s.fill(dilate(m), OUT)
            s.part(m, TUA, None, base=.66)
        s.part(s.stroke([(51, 146), (66, 146)], 5), CAN, OUT, base=.6, round_=1.4)
        for x in (54, 57.4, 60.8, 64):
            s.fill(s.stroke([(x - .8, 144), (x + .8, 148)], .9), '#b98a52')
        s.part(s.ell(49.4, 146, 3, 3.4), VANG, OUT, base=.66, round_=1.4)
        x = 72 + k * 100 - 6
        luoi(s, [(70, 141.6), (140, 141.6), (152, 144.6), (163, 147)], [(70, 150.4), (138, 150.4), (152, 149), (163, 147)], [(70, 146), (142, 146), (163, 147)], [(x + 4, 140), (x - 3, 152)])
        s.part(s.poly([(66, 138, 1), (71, 139.4), (73.4, 146), (71, 152.6), (66, 154, 1), (67.4, 146)]), VANG, OUT, base=.64, round_=1.4)
    elif h == 'xuong':  # mũi kiếm chĩa về phía người xem
        s.part(s.stroke([(104, 112), (104, 122)], 5), CAN, OUT, base=.6)
        y = 122 + k * 60 - 4
        luoi(s, [(98.4, 124), (97.2, 158), (100, 167), (104, 174)], [(109.6, 124), (110.8, 158), (108, 167), (104, 174)], [(104, 124), (104, 174)], [(96, y + 2.4), (112, y - 2.4)])
        s.part(s.poly([(95, 120.6, 1), (104, 122), (113, 120.6, 1), (112.4, 125), (104, 126.4), (95.6, 125)]), VANG, OUT, base=.64, round_=1.2)
    else:  # chuôi kiếm quay về phía người xem
        y = 158 - k * 60
        luoi(s, [(97.4, 153), (98.6, 122), (101, 114), (104, 108)], [(110.6, 153), (109.4, 122), (107, 114), (104, 108)], [(104, 153), (104, 108)], [(96, y + 2.4), (112, y - 2.4)])
        for a in (-1.2, 1.2):
            P = [(104, 168), (104 + a + w, 171), (104 + a * 1.6 + math.sin(t - 1) * 1.8, 174)]
            m = s.stroke(P, 2.4, 1.4)
            s.fill(dilate(m), OUT)
            s.part(m, TUA, None, base=.66)
        s.part(s.stroke([(104, 156), (104, 165)], 5.6), CAN, OUT, base=.6, round_=1.4)
        for y in (158, 160.8, 163.4):
            s.fill(s.stroke([(101.6, y), (106.4, y + .8)], .9), '#b98a52')
        s.part(s.ell(104, 166.6, 3.6, 2.8), VANG, OUT, base=.66, round_=1.4)
        s.part(s.poly([(94, 151, 1), (104, 152.4), (114, 151, 1), (113.4, 156), (104, 157.4), (94.6, 156)]), VANG, OUT, base=.64, round_=1.2)
    return s.image()


def quang(im, i):
    """Viền sáng lam mỏng quanh kiếm, thở theo nhịp."""
    a = np.asarray(im).copy()
    co = a[..., 3] > 0
    for buoc, (mau, do) in enumerate(((LAM[1], 170), (LAM[0], 90))):
        moi = dilate(co) & ~co
        a[moi] = (*mau, int(do * (.75 + .25 * math.sin(i / SO * math.tau + buoc))))
        co |= moi
    return Image.fromarray(a)


_HAT = np.random.default_rng(5).random((176, 208))


def hien(im, t):
    """Kiếm tụ lại từ đốm sáng; t từ 0 tới 1. Chạy ngược là lúc thu kiếm."""
    a = np.asarray(im)
    o, co = np.zeros_like(a), a[..., 3] > 0
    o[co & (_HAT < t * 1.3 - .3)] = a[co & (_HAT < t * 1.3 - .3)]
    m = co & (_HAT >= t * 1.3 - .3) & (_HAT < t * 1.5)
    o[m] = (*LAM[1], 255)
    y, x = np.nonzero(co & (_HAT % .07 < .012 * (1 - t)))
    lech = ((_HAT[y, x] * 811 % 1 - .5) * 34 * (1 - t)).astype(int)
    o[np.clip(y + lech, 0, 175), x] = (*LAM[0], 255)
    return Image.fromarray(o)


def bong():
    """Bóng người và kiếm dưới đất, để riêng cho game thu nhỏ và làm nhạt khi bay cao."""
    a = np.zeros((24, 72, 4), np.uint8)
    y, x = np.mgrid[:24, :72] + .5
    r = ((x - 36) / 33) ** 2 + ((y - 12) / 9.4) ** 2
    a[r < 1] = (20, 24, 34, 70)
    a[r < .62] = (20, 24, 34, 105)
    return Image.fromarray(a)


def the(h):
    """Tư thế đứng trên kiếm: hai chân trước sau dọc lưỡi kiếm, một tay chắp sau lưng, một tay bắt kiếm quyết trước ngực."""
    A, m = [], -1 if h == 'len' else 1
    for i in range(SO):
        t = i / SO * math.tau
        w, c = math.sin(t), math.cos(t)
        q = dict(bob=round(.5 - .5 * c), blink=i == 5, canh=6 + w * 5)
        if h == 'ngang':
            b = q['bob']
            q.update(near=(38, 76 + b), nel=(35, 67 + b), far=(66, 62 + b), fel=(61, 69 + b), lean=1.6, sway=5.6 + w * 1.8, hem=4.2 + w * 1.2, feet=(-4, 0, 5, 0), ang=0, co_vk=False)
        else:
            phu = (5.4, 13, 21 + w * .5) if m > 0 else (13, 8, 7)  # nhìn từ lưng thì tay trước ngực khuất
            q.update(tay=(8, -13, 6), phu=phu, vk=None, sway=w * 2.6, hem=1.8 + abs(c) * 1.4, lean=w * .4, feet=(3.6, -2 * m, -3.6, 2.6 * m))
        A.append(q)
    return A


def khung(a):
    n, h = a
    d = npc.NPC[n][2] | dict(phai=n, toc_nguoi='nhan') if n == 'chan-truyen' else di_map.NGUOI[n]
    d = dict(toc_mau='huyen', mieng='') | d
    return [(tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q)).image() for q in the(h)]


if __name__ == '__main__':
    R = Path(sys.argv[1]) / 'phi-kiem'
    R.mkdir(parents=True, exist_ok=True)
    ds = sys.argv[2:] or [*di_map.NGUOI, 'chan-truyen']
    for h in HUONG:
        K = [quang(kiem(h, i), i) for i in range(SO)]
        sheet(K).save(R / f'kiem-{h}.png')
        sheet([hien(K[0], i / 7) for i in range(8)]).save(R / f'hien-{h}.png')
    bong().save(R / 'bong.png')
    viec = [(n, h) for n in ds for h in HUONG]
    with Pool(4) as p:
        for (n, h), fs in zip(viec, p.map(khung, viec, chunksize=1)):
            (R / n).mkdir(exist_ok=True)
            for i, im in enumerate(fs):
                b = im.getbbox()
                if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                    print('chạm mép', n, h, i, b)
            sheet(fs).save(R / n / f'bay-{h}.png')
    J = dict(ghi_chu='Vẽ theo thứ tự: bong ở mặt đất, kiem, người; kiem và người cùng nhấc lên. hien: kiếm hiện ra, chạy ngược là thu kiếm. Hướng trái là lật của ngang.', khung=[208, 176], chan=[104, 144],
             cao=34, nhun=2, fps=dict(kiem=10, hien=14, bay=8), so_khung=8, nguoi=ds)
    (R / 'phi-kiem.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))
