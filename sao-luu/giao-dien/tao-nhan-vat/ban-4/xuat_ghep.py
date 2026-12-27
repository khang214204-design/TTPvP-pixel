"""Tách nhân vật thành từng lớp để trang tạo nhân vật ghép và đổi màu ngay trên máy người chơi.
python3 xuat_ghep.py <thư mục> <ảnh nền sân môn>  ->  index.html (khung trang lấy từ trang_ghep.html)"""
import base64
import io
import json
import sys
import zlib
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
import tuy_bien as tb
from pix import ramp

CUA = (44, 18, 164, 154)  # cửa sổ cắt trong khung 208x176
GIOI, TUOI = ('nam', 'nu'), ('thieu', 'thanh', 'trung', 'lao')
MAT = ('tron', 'trai-xoan', 'nhon', 'vuong', 'dai')
MAT_KIEU = ('tron', 'thuong', 'phuong', 'dao-hoa', 'hep', 'sup', 'nham')
MAY = ('ngang', 'lieu', 'kiem', 'cau', 'ram', 'xuoi')
MIENG = ('cuoi', 'mim', 'nhech', 'son', 'xe', 'ranh')
RAU = ('ria', 'de', 'ba-chom', 'quai-non')
TOC = ('duoi-ngua', 'xoa', 'nua-bui', 'bui-cao', 'bui-thap', 'hai-bui', 'tet', 'ngan', 'roi', 'troc')
MAI = ('hai-ben', 'roi', 'lech', 'ngang')
DAU = ('ma-hong', 'tan-nhang', 'not-ruoi', 'le-ruoi', 'van-tran', 'seo-mat', 'seo-ma', 'bang-tran', 'khan-che')
AO = ('vo', 'dai')
DA_DEM, TOC_DEM = ('#ff0101', '#ff0202', '#ff0303', '#ff0404'), ('#01ff01', '#02ff02', '#03ff03', '#04ff04', '#05ff05')  # màu đánh dấu, trang web đổi sang màu thật
DAU_MAT, DAU_MAY = '#0101ff', '#0202ff'


def than(gt):
    gioi, tuoi = gt
    tb.DA['trang'] = ramp(*DA_DEM)
    tb.TOC['nau'] = tb.TOC['muoi'] = ramp(*TOC_DEM)
    nen = dict(gioi=gioi, tuoi=tuoi, phai='vai-tho', toc_nguoi='nhan', da='trang', mat='tron', mat_kieu='tron', trong=DAU_MAT, may='ngang', may_mau=DAU_MAY, mieng='', toc='duoi-ngua', toc_mau='nau', day='#8a4a3a', tram='#c98a4a', ao='vo', khong_gioi=True, tay=(-15, 79), phu=(15, 79))
    o = {}

    def lop(ten, ham, toc=False, dau=True):
        s = tb.Hinh(tb.W, tb.H, tb.OX, tb.OY)
        s.co = tb.THAN[gioi, tuoi]
        s.dau, s.toc = dau, toc
        ham(s)
        o[f'{gioi}-{tuoi}/{ten}'] = s.px[CUA[1]:CUA[3], CUA[0]:CUA[2]].copy()
    giu = tb.toc_sau, tb.mat, tb.rau, tb.toc_truoc, tb.net_toc, tb.Hinh.outline
    for a in AO:  # thân áo, tay, cổ
        tb.toc_sau = tb.mat = tb.rau = tb.toc_truoc = tb.net_toc = lambda *_: None
        tb.Hinh.outline = lambda *_: None
        o[f'{gioi}-{tuoi}/ao-{a}'] = tb.ve(nen | dict(ao=a)).px[CUA[1]:CUA[3], CUA[0]:CUA[2]].copy()
        tb.toc_sau, tb.mat, tb.rau, tb.toc_truoc, tb.net_toc, tb.Hinh.outline = giu
    for k in MAT:
        lop('mat-' + k, lambda s: tb.mat(s, nen | dict(mat=k), ('nen',)))
    for k in (*MAT_KIEU, 'nhay'):
        lop('mk-' + k, lambda s: tb.mat(s, nen | dict(mat_kieu=k), ('mat',)))
    for k in MAY:
        lop('may-' + k, lambda s: tb.mat(s, nen | dict(may=k), ('may',)))
    for k in MIENG:
        for dai in (0, 1):
            lop(f'mieng{dai}-{k}', lambda s: tb.mat(s, nen | dict(mieng=k, mat='dai' if dai else 'tron'), ('mieng',)))
    for k in RAU if gioi == 'nam' and tuoi != 'thieu' else ():
        lop('rau-' + k, lambda s: tb.rau(s, nen | dict(rau=k)), toc=True)
    for sang, mau in enumerate(('nau', 'muoi')):  # tóc sẫm và tóc bạc chia khối sáng khác nhau
        for k in TOC:
            d = nen | dict(toc=k, toc_mau=mau)
            if not sang:
                lop('sau-' + k, lambda s: tb.toc_sau(s, d), toc=True)
            lop(f'dinh{sang}-{k}', lambda s: tb.toc_truoc(s, d, ('dinh',)))
            if k != 'troc':
                lop(f'bui{sang}-{k}', lambda s: tb.toc_truoc(s, d, ('bui',)))
        for k in MAI:
            lop(f'mai{sang}-{k}', lambda s: tb.toc_truoc(s, nen | dict(toc_mau=mau, mai=k), ('mai',)))
    for k in DAU:
        lop('dau-' + k, lambda s: tb.dau_rieng(s, (k,)))
    return o


def hexm(r):
    return ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in r]


if __name__ == '__main__':
    R = Path(sys.argv[1])
    DA = {k: hexm(tb.DA[k]) + ['#5a3020' if k in ('nau', 'ngam') else tb.VIEN_DA] for k in ('trang', 'hong', 'ngam', 'nau')}
    T = {k: hexm(tb.TOC[k]) for k in ('den', 'huyen', 'nau', 'do', 'muoi', 'bac', 'lam')}
    with Pool(4) as p:
        D = {k: v for o in p.map(than, [(g, t) for g in GIOI for t in TUOI], chunksize=1) for k, v in o.items()}
    vt, hinh = {}, {}
    for k, a in D.items():
        ys, xs = np.nonzero(a[..., 3])
        if not len(ys):
            continue
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        c = a[y0:y1, x0:x1]
        hinh.setdefault((c.shape, c.tobytes()), [c, []])[1].append((k, int(x0), int(y0)))
    W, x, y, cao = 512, 0, 0, 0
    ds = sorted(hinh.values(), key=lambda q: -q[0].shape[0])
    dat = []
    for c, ks in ds:
        h, w = c.shape[:2]
        if x + w > W:
            x, y, cao = 0, y + cao, 0
        dat.append((c, x, y))
        for k, dx, dy in ks:
            vt[k] = [x, y, w, h, dx, dy]
        x, cao = x + w, max(cao, h)
    im = np.zeros((y + cao, W, 4), np.uint8)
    for c, x, y in dat:
        im[y:y + c.shape[0], x:x + c.shape[1]] = c
    # mỗi điểm là một số: 0 trống, còn lại là số thứ tự màu; trang web tra bảng để đổi màu da, tóc, mắt
    mau = sorted({tuple(int(v) for v in c[:3]) for c in im.reshape(-1, 4) if c[3]})
    so = np.zeros(im.shape[:2], np.uint8)
    for i, c in enumerate(mau):
        so[(im[..., 3] > 0) & (im[..., :3] == c).all(-1)] = i + 1
    nen = Image.open(sys.argv[2]).convert('RGB').crop((300, 60, 900, 430)).quantize(128)
    b = io.BytesIO()
    nen.save(b, 'PNG')
    kho = dict(cua=[CUA[2] - CUA[0], CUA[3] - CUA[1]], chan=[104 - CUA[0], 144 - CUA[1]], nen=[297, 226], vien=tb.OUT, da=DA, toc=T, dau_da=[*DA_DEM, tb.VIEN_DA], dau_toc=TOC_DEM,
               dau_mat=DAU_MAT, dau_may=DAU_MAY, mau=['#%02x%02x%02x' % c for c in mau], rong=W, lop=vt, diem=base64.b64encode(zlib.compress(so.tobytes(), 9)).decode())
    trang = Path(__file__).with_name('trang_ghep.html').read_text()
    trang = trang.replace('/*KHO*/null', json.dumps(kho, separators=(',', ':'))).replace('/*NEN*/', 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode())
    R.mkdir(parents=True, exist_ok=True)
    (R / 'index.html').write_text(trang)
    (R / 'kho.json').write_text(json.dumps(kho, separators=(',', ':')))  # dữ liệu lớp cho màn hình khác dùng, cách đọc: moKho và ghep trong trang_ghep.html
    print(len(D), 'lớp,', len(ds), 'hình khác nhau,', len(mau), 'màu,', len(trang) // 1024, 'KB')
