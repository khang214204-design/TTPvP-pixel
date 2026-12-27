"""Đứng, đi, chạy trên map cho nhân vật tay không, ba hướng (trái là lật của phải).
python3 di_map.py <thư mục>  ->  di-map/<tên>/<động tác>-<hướng>.png và di-map/di-map.json, cùng khung 208x176 với bộ dong-tac/"""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path
import ba_toc
import tuy_bien as tb
import xuat_ghep
from pix import sheet

FPS = dict(dung=6, di=12, chay=12)
HUONG = ('xuong', 'len', 'ngang')


def _ao(ma, gioi):
    """Tuỳ chọn áo lấy từ bảng áo của màn Tạo nhân vật; áo Long, Vu, Cự nhân vẽ riêng."""
    if ma in ('long', 'vu', 'cu'):
        return dict(phai=ma, ao=ma) | (dict(dang=ba_toc.THAN['cu-' + gioi]) if ma == 'cu' else {})
    return xuat_ghep.AO_VE[ma] | (xuat_ghep.AO_NU.get(ma, {}) if gioi == 'nu' else {})


# áo -> người mặc thử: giới, tuổi, da, mặt, kiểu mắt, màu mắt, mày, miệng, tóc, màu tóc, mái, dây buộc, trâm, món riêng
_BANG = """
tho-ngan  nam thieu hong  tron      tron    #6b4128 ngang cuoi duoi-ngua nau   roi     #8c2733 #c98a4a
tho-dai   nu  trung trang trai-xoan thuong  #6b4128 lieu  cuoi bui-thap  nau   hai-ben #7a5a3c #c98a4a
kiem-tong nam thieu trang tron      tron    #6b4128 kiem  cuoi duoi-ngua den   lech    #6b95bd #dfe5ee
dao-mon   nam trung trang dai       phuong  #2e2a3a kiem  mim  bui-cao   den   -       #2b5489 #e6eaee rau=de
phat-mon  nam trung ngam  vuong     hep     #3a2418 ram   mim  troc      den   -       #8f3d26 #c98a4a
nho-mon   nam thanh trang trai-xoan thuong  #2e2a3a ngang cuoi bui-cao   huyen hai-ben #2b2b35 #e8e2d4
dan-tong  nu  thanh hong  tron      tron    #3f8a5c lieu  cuoi bui-thap  nau   ngang   #498757 #c9a751
khi-tong  nam trung ngam  vuong     hep     #6b4128 ram   mim  ngan      do    -       #d2621e #c98a4a rau=quai-non
am-luat   nu  thanh trang trai-xoan dao-hoa #7a52a8 lieu  son  xoa       tim   hai-ben #d0c4e7 #e8e0f5
hop-hoan  nu  thanh hong  nhon      dao-hoa #b4771e lieu  son  nua-bui   huyen hai-ben #d9ae4a #f4d983
huyet-sat nam thanh tai   nhon      phuong  #c23a2e cau   ranh duoi-ngua huyen lech    #8f3a3a #c98a4a
sat-thu   nu  thanh trang nhon      phuong  #8a94a2 kiem  mim  ngan      huyen lech    #6e2230 #c98a4a
tran-tong nam trung trang dai       phuong  #2e2a3a kiem  mim  nua-bui   den   hai-ben #858b9b #dfe3ea
ngu-thu   nam thanh trang trai-xoan thuong  #6a4a2c kiem  cuoi nua-bui   nau   hai-ben #357a76 #c98a4a
quy-tong  nam thanh tai   nhon      hep     #7a52a8 cau   nhech nua-bui  huyen lech    #2fa35c #4b9c6c
ngu-doc   nu  thanh trang trai-xoan phuong  #7a52a8 lieu  son  nua-bui   huyen hai-ben #7450a0 #b9bfca
khoi-loi  nam trung hong  vuong     thuong  #6b4128 ngang mim  bui-cao   nau   -       #7a5032 #c98a4a
thuong-hoi nu trung hong  trai-xoan thuong  #6b4128 lieu  son  bui-thap  huyen hai-ben #bf9234 #f0cf6e
long      nam lao   trang dai       sup     #3f6fb0 xuoi  mim  nua-bui   bac   -       #5a8cae #dccdb0 rau=ba-chom dac_diem=sung-rong dau=vay-ma
yeu       nam thanh ngam  vuong     phuong  #b4771e ram   nhech roi      huyen roi     #6f6238 #c98a4a dac_diem=tai-soi sau_nguoi=duoi-soi
vu-toc    nu  thanh hong  trai-xoan thuong  #3f6fb0 lieu  son  xoa       huyen hai-ben #8c2733 #c98a4a dac_diem=cai-vu sau_nguoi=canh-vu
quy       nam thanh am    trai-xoan hep     #8a94a2 ngang mim  xoa       den   hai-ben #5e5b80 #b4b3cf
vu        nu  thieu ngam  trai-xoan thuong  #6b4128 ngang mim  bim-nho   huyen -       #c49a3c #efe5c8 dac_diem=long-chim dau=xam-vu
cu        nam trung ngam  vuong     hep     #6b4128 ram   mim  nua-bui   huyen -       #8f6420 #b2c8b8 dac_diem=tram-da dau=van-da
ban-yeu   nu  thieu trang tron      tron    #b4771e lieu  cuoi xoa       nau   ngang   #e07f71 #c98a4a dac_diem=tai-meo sau_nguoi=duoi-meo
"""


def _nguoi(dong):
    ma, *o = dong.split()
    d = dict(zip(('gioi', 'tuoi', 'da', 'mat', 'mat_kieu', 'trong', 'may', 'mieng', 'toc', 'toc_mau', 'mai', 'day', 'tram'), o)) | dict(toc_nguoi='nhan')
    d['mai'] = None if d['mai'] == '-' else d['mai']
    d['may_mau'] = '#a49a98' if d['toc_mau'] == 'bac' else '#2b2428'
    rieng = dict(x.split('=') for x in o[13:])
    if 'dau' in rieng:
        rieng['dau'] = (rieng['dau'],)
    return ma, d | rieng | _ao(ma, d['gioi'])


NGUOI = dict(_nguoi(x) for x in _BANG.strip().splitlines())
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
