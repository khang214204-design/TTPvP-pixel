"""Xuất chân dung thành từng lớp. python3 xuat_cd.py <thư mục>  ->  kho-chan-dung.json, chan-dung-day-du.js"""
import base64
import json
import sys
import zlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'ma-ve'))
import ao3
import co_so
import dd3
import mat3
import toc3
import bang_chon as b
import tuy_bien as tb

LOP = {}


def lop(ten, ham, *a):
    co_so.o.clear()
    ham(*a)
    if co_so.o:
        LOP[ten] = ''.join(co_so.o)


if __name__ == '__main__':
    R = Path(sys.argv[1])
    R.mkdir(parents=True, exist_ok=True)
    for k, _ in b.TOC:
        for t, f in (('sau', toc3.sau), ('khoi', toc3.khoi), ('xa', toc3.lon_xa), ('gan', toc3.lon_gan), ('truoc', toc3.truoc)):
            lop(f'{t}-{k}', f, k)
        if k in toc3.KHONG_MAI:
            lop(f'rieng-{k}', toc3.rieng, k)
            lop(f'bong-rieng-{k}', toc3.rieng, k, True)
    for k, _ in b.MAI:
        lop(f'mai-{k}', toc3.mai, k)
        lop(f'bong-mai-{k}', toc3.mai, k, True)
    for k, _ in b.MAT:
        lop(f'mat-{k}', mat3.nen, k)
        LOP[f'cl-{k}'] = co_so.duong(*mat3.duong_mat(k))
    lop('tai', mat3.tai)
    lop('mui', mat3.mui)
    lop('ma', mat3.ma)
    for g, _ in b.GIOI:
        for k in [k for k, _ in b.MAT_KIEU] + ['nhay']:
            lop(f'mk-{k}-{g}', mat3.mat, k, g == 'nu')
        for k, _ in b.AO:
            lop(f'ao-{k}-{g}', ao3.ao, k, g == 'nu')
    for k, _ in b.MAY:
        lop(f'may-{k}', mat3.may, k)
    for k, _ in b.MIENG:
        lop(f'mieng-{k}', mat3.mieng, k)
    for k, _ in b.RAU[1:]:
        lop(f'rau-{k}', mat3.rau, k)
    for k, _ in b.TUOI:
        lop(f'tuoi-{k}', mat3.tuoi, k)
    for k, _ in b.TRANG_DIEM[1:] + b.DAU[:5]:
        lop(f've-{k}', mat3.ve_mat, k)
    for k, _ in b.DAU[5:]:
        lop(f'ng-{k}', mat3.ngoai, k)
    for k, *_ in b.DAC_DIEM[1:]:
        lop(('ds-' if k in dd3.SAU else 'dt-' if k in dd3.TAI else 'dd-') + k, dd3.dau, k)
    for k, *_ in b.SAU_NGUOI[1:]:
        lop(f'sn-{k}', dd3.sau_nguoi, k)
    hx = lambda r: ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in r]
    da = {k: (hx(tb.DA[k]) + hx(tb.DA[k])[-1:])[:4] for k, _ in b.DA}
    day = {k: (c[2], c[3], c[6]) if k != 'kiem-tong' else ('#a3cbe0', '#6f95b5', '#22304d') for k, c in ao3.BO.items()}
    tho = json.dumps(LOP, separators=(',', ':'), ensure_ascii=False)
    kho = json.dumps(dict(tren=-60, khong_mai=toc3.KHONG_MAI, toc={k: hx(tb.TOC[k]) for k, _ in b.TOC_MAU}, da=da, day=day, lop=base64.b64encode(zlib.compress(tho.encode(), 9)).decode()), separators=(',', ':'))
    (R / 'kho-chan-dung.json').write_text(kho)
    (R / 'chan-dung-day-du.js').write_text(Path(__file__).with_name('chan-dung.js').read_text() + '\nconst KHO_CD = ' + kho + ';\n')
    print(len(LOP), 'lớp,', len(tho) // 1024, 'KB, nén', len(kho) // 1024, 'KB')
    thieu = [k for k in LOP if any(x in LOP[k] for x in ('nan', 'inf'))]
    assert not thieu, thieu
