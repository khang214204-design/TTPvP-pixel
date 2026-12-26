"""Đứng, đi, chạy trên map cho nhân vật tay không, ba hướng (trái là lật của phải).
python3 di_map.py <thư mục>  ->  di-map/<tên>/<động tác>-<hướng>.png và di-map/di-map.json, cùng khung 208x176 với bộ dong-tac/"""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
import ao_phai
import tuy_bien as tb
from pix import sheet

FPS = dict(dung=6, di=12, chay=12)
HUONG = ('xuong', 'len', 'ngang')
_N = dict(mat_kieu='thuong', may='ngang', mieng='cuoi', mai='hai-ben', toc_nguoi='nhan')
NGUOI = {
    'ngu-thu': _N | dict(phai='ngu-thu', gioi='nam', tuoi='thanh', da='trang', mat='trai-xoan', trong='#6a4a2c', may='kiem', toc='nua-bui', toc_mau='nau', day='#357a76', tram='#c98a4a') | ao_phai.MAC['ngu-thu'],
    'vu-toc': _N | dict(phai='vu-toc', gioi='nu', tuoi='thanh', da='hong', mat='trai-xoan', trong='#3f6fb0', may='lieu', mieng='son', toc='xoa', toc_mau='huyen', dac_diem='cai-vu', sau_nguoi='canh-vu') | ao_phai.MAC['vu-toc'],
}
BIEN = dict(di=(9, 9, 3.4, 1.2), chay=(13, 15, 4.6, 2.4))  # sải chân, tay vung, chân lên xuống màn hình, nhún


def bang(huong):
    """Tư thế từng khung cho một hướng."""
    A = dict(dung=[], di=[], chay=[])
    ngang, m = huong == 'ngang', -1 if huong == 'len' else 1
    for i in range(6):
        t = i / 6 * math.tau
        b, w = round(.5 - .5 * math.cos(t)), math.sin(t - .8)
        q = dict(bob=b, sway=w * 1.1, blink=i == 4, canh=w * 1.4)
        A['dung'].append(q | (dict(near=(46, 79 + b * .5), far=(60, 77 + b * .5)) if ngang else dict(tay=(15, 0, 0), phu=(15, 0, 0))))
    for k, (sai, vung, doc, nhun) in BIEN.items():
        chay = k == 'chay'
        for i in range(8):
            t = i / 8 * math.tau
            c, d = math.cos(t), math.sin(t)
            nhac = lambda v: -max(0, v) * (7 if chay else 3.4)  # chân đang đưa tới thì nhấc lên
            q = dict(bob=round(-abs(d) * nhun) + chay, sway=d * (2 if chay else 1.3), hem=(2.4 if chay else .8) + abs(c) * (2 if chay else 1.4), canh=(4 if chay else 1) + math.sin(t * 2) * (5 if chay else 2))
            if ngang:
                L, gap = 2.4 if chay else .8, 5 if chay else 0
                q.update(lean=L, sway=3 + d * 2 if chay else 1 + d, feet=(3 + sai * c, nhac(-d), -4 - sai * c, nhac(d)))
                for ten, x0, v in (('near', 47, -c), ('far', 57, c)):
                    q[ten] = (x0 + L + v * vung * (.85 if v < 0 else 1), 79 - abs(v) * (1.5 + gap * .9) - gap * .8 + q['bob'])
                vai, h = (44 + L, 59.5 + q['bob']), q['near']
                q['nel'] = ((vai[0] + h[0]) / 2 - 2.6 - gap * .5, (vai[1] + h[1]) / 2 + 1 + gap * .6)
            else:
                # feet[0:2] là chân bên trái màn hình; tay cùng bên vung ngược chân; tay (vũ khí) ở bên trái khi nhìn mặt
                q.update(lean=d * .6, feet=(d * .6 + .5, c * doc * m + nhac(-d), d * .6 - .5, -c * doc * m + nhac(d)))
                tr, ph = (-c, c) if m > 0 else (c, -c)
                len_ = 4 if chay else 1
                q.update(tay=(15.4, tr * vung * .72 * m, len_ + abs(c) * 1.5), phu=(15.4, ph * vung * .72 * m, len_ + abs(c) * 1.5))
            A[k].append(q)
    return A


def khung(a):
    n, h = a
    d = NGUOI[n]
    return {k: [(tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q)).image() for q in qs] for k, qs in bang(h).items()}


def lam():
    viec = [(n, h) for n in NGUOI for h in HUONG]
    with Pool(4) as p:
        return dict(zip(viec, p.map(khung, viec, chunksize=1)))


if __name__ == '__main__':
    R, D = Path(sys.argv[1]) / 'di-map', lam()
    J = dict(khung=[208, 176], chan=[104, 144], nhan_vat={})
    for (n, h), A in D.items():
        (R / n).mkdir(parents=True, exist_ok=True)
        for k, fs in A.items():
            for i, im in enumerate(fs):
                b = im.getbbox()
                if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                    print('chạm mép', n, k, h, i, b)
            sheet(fs).save(R / n / f'{k}-{h}.png')
            J['nhan_vat'].setdefault(n, {}).setdefault(k, dict(fps=FPS[k], so_khung=len(fs), lap=True, huong={}))['huong'][h] = f'{n}/{k}-{h}.png'
    (R / 'di-map.json').write_text(json.dumps(J, ensure_ascii=False, indent=1))
