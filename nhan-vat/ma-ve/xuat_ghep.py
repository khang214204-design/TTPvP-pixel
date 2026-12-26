"""Tách nhân vật thành từng lớp để màn Tạo nhân vật ghép và đổi màu ngay trên máy người chơi.
python3 xuat_ghep.py <thư mục>  ->  kho.json (dữ liệu lớp), ghep-day-du.js (ghep.js kèm dữ liệu)"""
import base64
import json
import sys
import zlib
from multiprocessing import Pool
from pathlib import Path
import numpy as np
import ao_phai
import ba_toc
import bang_chon as b
import tuy_bien as tb
from pix import ramp

CUA = (40, 0, 168, 154)  # cửa sổ cắt trong khung 208x176
DA_DEM, TOC_DEM = ('#ff0101', '#ff0202', '#ff0303', '#ff0404'), ('#01ff01', '#02ff02', '#03ff03', '#04ff04', '#05ff05')  # màu đánh dấu, trang web đổi sang màu thật
VIEN_DEM, DAU_MAT, DAU_MAY = '#ff0505', '#0101ff', '#0202ff'
CU = (1.27, 1.34, 1.23, 1.12)  # Cự nhân to hơn người thường: hông, vai, cao, đầu
VIEN_DA = {'ngam': '#5a3020', 'nau': '#5a3020', 'sam': '#2e1812', 'tai': '#6a5a6e', 'lam': '#3f6a7c', 'luc': '#4c6a4a', 'do': '#6a2428', 'am': '#4a5080'}
AO_VE = {'tho-ngan': dict(phai='vai-tho', ao='vo'), 'tho-dai': dict(phai='vai-tho', ao='dai'), 'kiem-tong': dict(phai='kiem-tong', ao='vo', phu_kien=('ngoc-boi',)), 'dao-mon': dict(phai='dao-mon', ao='dai'),
         'nho-mon': dict(phai='nho-mon', ao='dai'), 'hop-hoan': dict(phai='hop-hoan', ao='dai'), 'huyet-sat': dict(phai='huyet-sat', ao='vo', vai_giap=True, dung_rong=True),
         'phat-mon': dict(phai='phat-mon', ao='ca-sa', phu_kien=('trang-hat',)), 'dan-tong': dict(phai='dan-tong', ao='dai', phu_kien=('ho-lo',)), 'khi-tong': dict(phai='khi-tong', ao='vo', tay_tran=True, dung_rong=True, phu_kien=('tap-de',)),
         'am-luat': dict(phai='am-luat', ao='dai'), 'sat-thu': dict(phai='sat-thu', ao='vo', phu_kien=('phi-tieu',))} | {k: dict(phai=k, **v) for k, v in ao_phai.MAC.items()}
AO_NU = {'am-luat': dict(ao='vay')}  # nữ mặc khác nam


def than(gt):
    gioi, tuoi, cu = gt
    nu = gioi == 'nu'
    tb.DA['trang'] = ramp(*DA_DEM)
    tb.TOC['nau'] = tb.TOC['muoi'] = ramp(*TOC_DEM)
    tb.VIEN_DA = VIEN_DEM
    co = tb.THAN[gioi, tuoi]
    if cu:
        co = tb.THAN[gioi, tuoi] = tuple(v * k for v, k in zip(co, CU)) + (co[4],)
    nen = dict(gioi=gioi, tuoi=tuoi, phai='vai-tho', toc_nguoi='nhan', da='trang', mat='tron', mat_kieu='tron', trong=DAU_MAT, may='ngang', may_mau=DAU_MAY, mieng='', toc='duoi-ngua', toc_mau='nau', day='#a5382c', tram='#d8b45a', ao='vo', khong_gioi=True, tay=(-15, 79), phu=(15, 79))
    o = {}

    def lop(ten, ham, dau=True):
        s = tb.Hinh(tb.W, tb.H, tb.OX, tb.OY)
        s.co, s.dau = co, dau
        ham(s)
        o[f'{gioi}-{tuoi}{"-cu" if cu else ""}/{ten}'] = s.px[CUA[1]:CUA[3], CUA[0]:CUA[2]].copy()

    giu = tb.toc_sau, tb.mat, tb.rau, tb.toc_truoc, tb.net_toc, tb.Hinh.outline
    tb.toc_sau = tb.mat = tb.rau = tb.toc_truoc = tb.net_toc = tb.Hinh.outline = lambda *_: None
    ao = {k: tb.ve(nen | v | (AO_NU.get(k, {}) if nu else {})).px for k, v in AO_VE.items()}
    tb.toc_sau, tb.mat, tb.rau, tb.toc_truoc, tb.net_toc, tb.Hinh.outline = giu
    for k, px in ao.items():
        lop('ao-' + k, lambda s: s.px.__setitem__(slice(None), px), dau=False)
    for k, f in (('long', ba_toc.ao_long), ('vu', ba_toc.ao_vu), ('cu', ba_toc.ao_cu)):
        lop('ao-' + k, lambda s: f(s, nu, 'trang'), dau=False)
    for k, *_ in b.SAU_NGUOI[1:]:
        lop('sn-' + k, lambda s: tb.sau_nguoi(s, k, tb.TOC['nau']), dau=False)
    for k, _ in b.MAT:
        lop('mat-' + k, lambda s: tb.mat(s, nen | dict(mat=k), ('nen',)))
    for k in [k for k, _ in b.MAT_KIEU] + ['nhay']:
        lop('mk-' + k, lambda s: tb.mat(s, nen | dict(mat_kieu=k), ('mat',)))
    for k, _ in b.MAY:
        lop('may-' + k, lambda s: tb.mat(s, nen | dict(may=k), ('may',)))
    for k, _ in b.MIENG:
        for dai in (0, 1):
            lop(f'mieng{dai}-{k}', lambda s: tb.mat(s, nen | dict(mieng=k, mat='dai' if dai else 'tron'), ('mieng',)))
    for k, _ in b.RAU[1:] if gioi == 'nam' and tuoi != 'thieu' else ():
        lop('rau-' + k, lambda s: tb.rau(s, nen | dict(rau=k)))
    for sang, mau in enumerate(('nau', 'muoi')):  # tóc sẫm và tóc sáng chia khối khác nhau
        for k, _ in b.TOC:
            d = nen | dict(toc=k, toc_mau=mau)
            if not sang:
                lop('sau-' + k, lambda s: tb.toc_sau(s, d))
            lop(f'dinh{sang}-{k}', lambda s: tb.toc_truoc(s, d, ('dinh',)))
            if k != 'troc':
                lop(f'bui{sang}-{k}', lambda s: tb.toc_truoc(s, d, ('bui',)))
        for k, _ in b.MAI[1:]:
            lop(f'mai{sang}-{k}', lambda s: tb.toc_truoc(s, nen | dict(toc_mau=mau, mai=k), ('mai',)))
    for k, *_ in b.TRANG_DIEM[1:] + b.DAU:
        lop('dau-' + k, lambda s: tb.dau_rieng(s, (k,)))
    for k, *_ in b.DAC_DIEM[1:]:
        lop('dd-' + k, lambda s: tb.dac_diem(s, k, tb.TOC['nau'], tb.DA['trang']))
    return o


def xep(D, W=1024):
    """Xếp mọi lớp vào một tấm, lớp giống nhau dùng chung chỗ."""
    vt, hinh = {}, {}
    for k, a in D.items():
        ys, xs = np.nonzero(a[..., 3])
        if len(ys):
            x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            c = a[y0:y1, x0:x1]
            hinh.setdefault((c.shape, c.tobytes()), [c, []])[1].append((k, int(x0), int(y0)))
    x = y = cao = 0
    dat = []
    for c, ks in sorted(hinh.values(), key=lambda q: -q[0].shape[0]):
        h, w = c.shape[:2]
        if x + w > W:
            x, y, cao = 0, y + cao, 0
        dat.append((c, x, y))
        vt.update({k: [x, y, w, h, dx, dy] for k, dx, dy in ks})
        x, cao = x + w, max(cao, h)
    im = np.zeros((y + cao, W, 4), np.uint8)
    for c, x, y in dat:
        im[y:y + c.shape[0], x:x + c.shape[1]] = c
    return im, vt


if __name__ == '__main__':
    R = Path(sys.argv[1])
    hexm = lambda r: ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in r]
    DA = {k: hexm(tb.DA[k]) + [VIEN_DA.get(k, tb.VIEN_DA)] for k, _ in b.DA}
    T = {k: hexm(tb.TOC[k]) for k, _ in b.TOC_MAU}
    with Pool(4) as p:
        D = {k: v for o in p.map(than, [(g, t, cu) for cu in (0, 1) for g, _ in b.GIOI for t, _ in b.TUOI], chunksize=1) for k, v in o.items()}
    im, vt = xep(D)
    # mỗi điểm là một số: 0 trống, còn lại là số thứ tự màu; trang web tra bảng để đổi màu da, tóc, mắt
    so_mau = np.where(im[..., 3] > 0, (im[..., 0].astype(int) << 16 | im[..., 1].astype(int) << 8 | im[..., 2]) + 1, 0)
    mau, so = np.unique(so_mau, return_inverse=True)
    assert mau[0] == 0 and len(mau) < 65536, len(mau)
    so = so.reshape(-1)
    chon = {k: getattr(b, k) for k in ('GIOI', 'TUOI', 'DA', 'TOC', 'MAI', 'KHONG_MAI', 'TOC_MAU', 'MAT', 'MAY', 'MAT_KIEU', 'TRONG', 'MIENG', 'RAU', 'TRANG_DIEM', 'DAU', 'DAC_DIEM', 'SAU_NGUOI', 'AO', 'TOC_NGUOI')}
    kho = dict(cua=[CUA[2] - CUA[0], CUA[3] - CUA[1]], chan=[104 - CUA[0], 144 - CUA[1]], vien=tb.OUT, da=DA, toc=T, dau_da=[*DA_DEM, VIEN_DEM], dau_toc=TOC_DEM, dau_mat=DAU_MAT, dau_may=DAU_MAY,
               mau=['#%06x' % (v - 1) for v in mau[1:]], rong=im.shape[1], chon=chon, lop=vt, diem=base64.b64encode(zlib.compress(np.concatenate([so & 255, so >> 8]).astype(np.uint8).tobytes(), 9)).decode())
    kho = json.dumps(kho, separators=(',', ':'), ensure_ascii=False)
    R.mkdir(parents=True, exist_ok=True)
    (R / 'kho.json').write_text(kho)
    (R / 'ghep-day-du.js').write_text(Path(__file__).with_name('ghep.js').read_text() + '\nconst KHO = ' + kho + ';\n')
    print(len(D), 'lớp,', im.shape, len(mau) - 1, 'màu,', len(kho) // 1024, 'KB')
