"""Nhân vật pixel nhìn ngang của màn Hội thoại: người chơi mặc vải thô và thôn trưởng Chu Thủ Điền.
python3 nguoi.py  ->  ../trang/nguoi-choi.webp, ../trang/chu-thu-dien.webp (6 khung đứng thở, khung 208x176, chân ở 104,144, quay mặt sang phải)"""
import math
import sys
from pathlib import Path
D = Path(__file__).resolve().parent
sys.path.insert(0, str(D / '../../../nhan-vat/ma-ve'))
import tuy_bien as tb
from pix import ramp, sheet

tb.P5['chu-thu-dien'] = (ramp('#3b2c24', '#57443a', '#6e5749', '#846a5a', '#9c8270'), ramp('#241a15', '#35271f', '#463429'), ramp('#a8a08c', '#cfc7b2', '#e6dfca'), ramp('#241a15', '#35271f', '#463429', '#5a4536'))
CHUNG = dict(gioi='nam', trong='#6b4128', toc_nguoi='nhan')
NGUOI = {
    'nguoi-choi': CHUNG | dict(tuoi='thanh', da='trang', mat='nhon', may='ngang', mat_kieu='thuong', mieng='mim', mai='chu-m', toc='duoi-ngua', toc_mau='den', phai='vai-tho', ao='vo', vu_khi='khong'),
    'chu-thu-dien': CHUNG | dict(tuoi='trung', da='trang', mat='vuong', may='kiem', may_mau='#4a444a', mat_kieu='hep', trong='#3a2f2a', mieng='', mai='', toc='bui-cao', toc_mau='muoi', rau='chom', phai='chu-thu-dien', ao='dai', day='#4a3930', tram='#a8743e', vu_khi='khong'),
}
rau_cu = tb.rau_ngang


def rau_ngang(s, d):
    """Thêm kiểu râu chòm ngắn: ria mép nối xuống cằm."""
    if d.get('rau') != 'chom':
        return rau_cu(s, d)
    rp = tb.TOC[d['toc_mau']]
    s.part(s.poly([(56, 50, 1), (60, 49.5), (64, 49), (64.4, 54), (63, 60), (60.4, 63.5, 1), (57.6, 57)]), rp, '#3a3540', base=.55, folds=[(s.stroke([(60.4, 53), (60.8, 61)], 1), -.22, .6)])


tb.rau_ngang, tb.ghi_mui, tb.VU['khong'] = rau_ngang, lambda *_: None, lambda *_: None


def the(i):
    t = i / 6 * math.tau
    b = round(.5 - .5 * math.cos(t))
    tay = dict(near=(46, 79 + b * .5), far=(60, 77 + b * .5))
    return dict(bob=b, sway=math.sin(t - .8) * 1.1, blink=i == 4, ang=-90) | tay


if __name__ == '__main__':
    for ten, d in NGUOI.items():
        sheet([tb.ve_ngang(d, the(i)).image() for i in range(6)]).save(D / f'../trang/{ten}.webp', lossless=True)
