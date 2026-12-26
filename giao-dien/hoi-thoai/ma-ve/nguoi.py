"""Nhân vật pixel nhìn ngang của màn Hội thoại: người chơi mặc vải thô và trưởng làng chống gậy.
python3 nguoi.py  ->  ../trang/nguoi-choi.webp, ../trang/truong-lang.webp (6 khung đứng thở, khung 208x176, chân ở 104,144, quay mặt sang phải)"""
import math
import sys
from pathlib import Path
D = Path(__file__).resolve().parent
sys.path.insert(0, str(D / '../../../nhan-vat/ma-ve'))
import tuy_bien as tb
from pix import ramp, sheet

tb.P5['truong-lang'] = (ramp('#3e5348', '#567062', '#6f8b7a', '#8aa593', '#a9bfae'), ramp('#26382f', '#35493e', '#48604f'), ramp('#a8a48f', '#cfc9b2', '#e6e0ca'), ramp('#2c2420', '#40352d', '#564839', '#6d5c49'))
CHUNG = dict(gioi='nam', trong='#6b4128', toc_nguoi='nhan')
NGUOI = {
    'nguoi-choi': CHUNG | dict(tuoi='thanh', da='trang', mat='nhon', may='ngang', mat_kieu='thuong', mieng='mim', mai='chu-m', toc='duoi-ngua', toc_mau='den', phai='vai-tho', ao='vo', vu_khi='khong'),
    'truong-lang': CHUNG | dict(tuoi='lao', da='hong', mat='dai', may='bac-dai', may_mau='#e6dfd8', mat_kieu='sup', mieng='', mai='', toc='nua-bui', toc_mau='bac', rau='dai', phai='truong-lang', ao='dai', day='#46604f', tram='#7a5a3a', vu_khi='gay'),
}
rau_cu = tb.rau_ngang


def rau_ngang(s, d):
    """Thêm kiểu râu dài chấm ngực như trong ảnh mẫu."""
    if d.get('rau') != 'dai':
        return rau_cu(s, d)
    rp = tb.TOC[d['toc_mau']]
    s.part(s.poly([(52, 47, 1), (56, 50), (63.6, 49), (64.2, 58), (62.6, 68), (59.6, 77, 1), (56.4, 68), (53.4, 57)]), rp, '#5b5058', base=.62, folds=[(s.stroke([(58, 55), (59, 70)], 1), -.22, .6)])
    s.fill(s.stroke([(64.4, 48.6), (59.6, 50), (56.6, 53)], 2, .9), tuple(int(v) for v in rp[3]))


def gay(s, x, y, a, k, cao):
    """Gậy gỗ đầu cong, chống xuống đất."""
    for r, m in ((4.6, tb.OUT), (2.6, '#7a4c28')):
        s.fill(s.stroke([(x + 1, 119), (x + 1, y - 16), (x + 2.4, y - 21), (x + 7, y - 22), (x + 9.4, y - 18)], r), m)
    s.fill(s.stroke([(x + .4, 117), (x + .4, y - 15)], .9), '#a8703e')


tb.rau_ngang, tb.ghi_mui, tb.VU['gay'], tb.VU['khong'] = rau_ngang, lambda *_: None, gay, lambda *_: None


def the(i, gia):
    t = i / 6 * math.tau
    b = round(.5 - .5 * math.cos(t))
    tay = dict(near=(62, 80), far=(60, 78 + b * .5)) if gia else dict(near=(46, 79 + b * .5), far=(60, 77 + b * .5))
    return dict(bob=b, sway=math.sin(t - .8) * 1.1, blink=i == 4, ang=-90) | tay


if __name__ == '__main__':
    for ten, d in NGUOI.items():
        sheet([tb.ve_ngang(d, the(i, 'gay' in d.values())).image() for i in range(6)]).save(D / f'../trang/{ten}.webp', lossless=True)
