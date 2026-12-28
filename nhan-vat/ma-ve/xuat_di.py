"""Tách nhân vật thành lớp ba hướng để trình duyệt ghép người chơi tự tạo rồi cho đi trên map.
python3 xuat_di.py <thư mục> [vóc,vóc] [áo,áo] [loại,loại]     (áo là - thì chỉ xuất đầu, đuôi; vóc, áo để trống "" là lấy hết; loại: ao, danh, bay, duoi, dau)
  chung.json          nhịp nhún, chồm của từng khung, bảng màu, chỗ đặt đầu
  dau-<vóc>.json      tóc, mặt, tai, sừng nhìn từ trước, từ lưng, từ bên
  duoi-<vóc>-<đuôi>.json  đuôi, cánh, từng khung hình
  ao-<vóc>-<áo>.json  thân áo, từng khung hình
  danh-<vóc>-<áo>.json  thân áo cầm vũ khí của Kiếm tông, Đan tông, Nho môn, đủ động tác đánh, bốn hướng (trai vẽ như quay phải, di.js lật lại)
  bay-<vóc>-<áo>.json   thân áo lúc gọi vật bay, nhảy lên, đứng trên vật bay, đáp đất; khung ở bay_tren_vat.py
Vóc là giới-tuổi, thêm -cu cho Cự nhân. Đầu chỉ vẽ một lần rồi dời theo người; tóc bay thì di.js đẩy lệch từng hàng điểm."""
import base64
import json
import sys
import zlib
from multiprocessing import Pool
from pathlib import Path
import numpy as np
import ao_huong
import bang_chon as b
import bay_tren_vat
import di_map
import dongtac_huong
import toc_huong
import tuy_bien as tb
import xuat_ghep as xg
import xuat_huong
import xuat_tuy_bien
from pix import ramp

HUONG = di_map.HUONG
KHUNG = {h: [(k, i, q) for k, qs in di_map.bang(h).items() for i, q in enumerate(qs)] for h in HUONG}
DT_DANH = ('dung', 'chay', 'danh1', 'danh2', 'danh3', 'dam', 'phep', 'tuyet', 'ne', 'do', 'trung')  # đúng thứ tự hàng của bộ chiêu
VU_KHI = {'kiem-tong': 'kiem', 'dan-tong': 'truong', 'nho-mon': 'but', 'dao-mon': None, 'tho-ngan': 'kiem'}  # None: tay không
GOC = {k: getattr(tb, k) for k in ('toc_sau', 'dau_day_du', 'duoi', 'canh_vu', 'mat_ngang', 'rau_ngang', 'toc_ngang')}
CHAM = []
TRONG = lambda *a, **k: None


def dat_mau():
    """Da, tóc, viền da vẽ bằng màu đánh dấu, di.js đổi sang màu người chơi chọn."""
    tb.DA['trang'] = ramp(*xg.DA_DEM)
    tb.TOC['nau'] = tb.TOC['muoi'] = ramp(*xg.TOC_DEM)
    tb.VIEN_DA = xg.VIEN_DEM
    tb.Hinh.outline = TRONG
    for k, f in GOC.items():  # than_ao tắt các hàm này, việc sau trong cùng tiến trình cần lại
        setattr(tb, k, f)


def nen(voc):
    gioi, tuoi, *cu = voc.split('-')
    co = tb.THAN[gioi, tuoi]
    return dict(gioi=gioi, tuoi=tuoi, phai='vai-tho', ao='vo', toc_nguoi='nhan', da='trang', mat='tron', mat_kieu='thuong', trong=xg.DAU_MAT, may='ngang', may_mau=xg.DAU_MAY, mieng='', toc='troc', toc_mau='nau', mai=None, day='#a5382c', tram='#d8b45a',
                khong_gioi=True, dang=tuple(v * k for v, k in zip(co, xg.CU)) + (co[4],) if cu else co)


def cat(px):
    co = px[..., 3] > 0
    assert not (co[-1].any() or co[:, 0].any() or co[:, -1].any()), 'hình chạm mép khung'
    if co[0].any():  # Cự nhân đội sừng cao nhất bị cụt chóp, màn Tạo nhân vật cũng vậy
        CHAM.append(int(co[0].sum()))
    return px.copy()


def than_ao(a, loai='ao', khung=None):
    """Thân áo từng khung. Lớp 0 nằm dưới đầu tóc; lớp 1 là tay nằm đè lên đầu tóc."""
    voc, ao = a
    dat_mau()
    if ao in ('long', 'vu', 'cu'):
        kieu = dict(phai=ao, ao=ao)
    else:
        kieu = xg.AO_VE[ao] | (xg.AO_NU.get(ao, {}) if voc.startswith('nu') else {})
    d, o = nen(voc) | kieu, {}
    tach = []

    def moc(s, *_):  # tới lượt vẽ đầu: cất phần đã vẽ, vẽ tiếp lên tấm trống
        tach.append(cat(s.px))
        s.px[:] = 0
    for k in GOC:
        setattr(tb, k, TRONG)
    for h in HUONG:
        tb.dau_day_du = moc if h == 'xuong' else TRONG  # nhìn từ trước, vài áo có tay nằm đè lên tóc
        tb.toc_ngang = (lambda s, d, sau: None if sau else moc(s)) if h == 'ngang' else TRONG
        for k, i, q in (khung or KHUNG)[h]:
            tach.clear()
            s = tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q)
            if tach:
                o[f'{h}/{k}{i}/0'], o[f'{h}/{k}{i}/1'] = tach[0], cat(s.px)
            else:
                o[f'{h}/{k}{i}/0'] = cat(s.px)
    return f'{loai}-{voc}-{ao}', o


def than_bay(a):
    return than_ao(a, 'bay', {h: [(k, i, q) for k, qs in bay_tren_vat.bang(h, a[1]).items() for i, q in enumerate(qs)] for h in HUONG})


def bang_danh(ao, h):
    """Tư thế từng khung của động tác đánh, lấy từ bộ dong-tac/ đã duyệt."""
    ten = (xuat_tuy_bien.NGUOI | xuat_tuy_bien.THEM)[ao][1]
    A = xuat_huong.ngang(ten) if h in ('ngang', 'trai') else dongtac_huong.tat_ca(ten, h == 'len')
    A.setdefault('dam', A['phep'][:6])  # tay không thì không có đòn đâm
    return {k: A[k] for k in DT_DANH}


def than_danh(a):
    """Thân cầm vũ khí. Nhìn từ trước: lớp s là tay đưa ra sau lưng, 0 là thân, 1 là tay và vũ khí đè lên đầu tóc."""
    voc, ao = a
    dat_mau()
    d, o, tach = nen(voc) | xg.AO_VE[ao] | dict(vu_khi=VU_KHI[ao]), {}, {}

    def moc(s, ten):
        tach[ten] = cat(s.px)
        s.px[:] = 0
    for k in GOC:
        setattr(tb, k, TRONG)
    for h in HUONG + ('trai',):
        tb.toc_sau = (lambda s, d: moc(s, 's')) if h == 'xuong' else TRONG
        tb.dau_day_du = (lambda s, *_: moc(s, '0')) if h == 'xuong' else TRONG
        tb.toc_ngang = (lambda s, d, sau: None if sau else moc(s, '0')) if h in ('ngang', 'trai') else TRONG
        for k, qs in bang_danh(ao, h).items():
            for i, q in enumerate(qs):
                tach.clear()
                s = tb.ve_ngang(d, q, h == 'trai') if h in ('ngang', 'trai') else tb.ve(d, h == 'len', q)
                tach['1' if tach else '0'] = cat(s.px)
                for t, px in tach.items():
                    if px[..., 3].any():
                        o[f'{h}/{k}{i}/{t}'] = px
    return f'danh-{voc}-{ao}', o


def duoi_canh(a):
    """Đuôi, cánh từng khung. Khi đi ngang, cánh bên kia (lớp 0) nằm sau người, cánh gần (lớp 1) nằm trên áo."""
    voc, ten = a
    dat_mau()
    o, co = {}, nen(voc)
    d = co | dict(sau_nguoi=ten)
    for h in HUONG:
        for k, i, q in KHUNG[h]:
            s = tb.Hinh(tb.W, tb.H, tb.OX, tb.OY)
            s.co, s.bob, s.lean, s.sway, s.hem, s.vay_canh = co['dang'], q.get('bob', 0), q.get('lean', 0), q.get('sway', 0), q.get('hem', 0), q.get('canh', 0)
            goc, L, bo, t = q.get('canh', 0), q.get('lean', 0), q.get('bob', 0), f'{h}/{k}{i}'
            if h == 'ngang' and ten == 'canh-vu':
                s.bob = s.lean = 0  # đã cộng sẵn vào toạ độ
                tb.canh_vu(s, ben=(-1,), dat=lambda a, y: (50 + L - a * .78, y - 4 + bo))
                o[t + '/0'] = cat(s.px)
                s.px[:] = 0
                tb.canh_vu(s, ben=(-1,), dat=lambda a, y: (46 + L - a * .82, y + bo))
                o[t + '/1'] = cat(s.px)
                continue
            if ten == 'canh-vu':
                tb.sau_nguoi(s, ten, None, h == 'len')
            elif h == 'ngang':
                s.lean = L * .5
                tb.duoi(s, d, True, -goc, -3)
            else:
                tb.duoi(s, d, h == 'len', -goc if h == 'len' else goc)
            o[t + '/0'] = cat(s.px)
    return f'duoi-{voc}-{ten}', o


def dau_truoc(voc):
    """Đầu nhìn từ trước (t-), lấy đúng các lớp của màn Tạo nhân vật."""
    gioi, tuoi, *cu = voc.split('-')
    giu = tb.THAN[gioi, tuoi]
    o = xg.than((gioi, tuoi, bool(cu)))
    tb.THAN[gioi, tuoi] = giu
    c, ra = xg.CUA, {}
    for k, v in o.items():
        ten = k.split('/')[1]
        if not ten.startswith(('ao-', 'sn-')):
            ra['t-' + ten] = np.zeros((tb.H, tb.W, 4), np.uint8)
            ra['t-' + ten][c[1]:c[3], c[0]:c[2]] = v
    return ra


def dau(voc):
    """Đầu nhìn từ trước (t-), từ lưng (l-) và từ bên (n-). Tóc sẫm 0, tóc sáng 1 chia khối khác nhau."""
    dat_mau()
    o, co = dau_truoc(voc), nen(voc)

    def lop(ten, ham, toc=False):
        s = tb.Hinh(tb.W, tb.H, tb.OX, tb.OY)
        s.co, s.dau, s.toc = co['dang'], True, toc
        ham(s)
        o[ten] = cat(s.px)
    for sg, mau in enumerate(('nau', 'muoi')):
        for k, _ in b.TOC:
            d = co | dict(toc=k, toc_mau=mau)
            lop(f'l-toc{sg}-{k}', lambda s: tb.dau_sau(s, d))
            lop(f'n-sau{sg}-{k}', lambda s: tb.toc_ngang(s, d, True))
            if k in ('sam', 'buoc-thap'):
                lop(f'n-nguc{sg}-{k}', lambda s: toc_huong.NGANG[k](s, d, toc_huong.Mau(d, tb.TOC), 'nguc'), True)
            for m, _ in b.MAI if k not in b.KHONG_MAI else b.MAI[:1]:
                lop(f'n-toc{sg}-{k}-{m}', lambda s: tb.toc_ngang(s, d | dict(mai=m or None), False))
    for k, *_ in b.DAC_DIEM[1:]:
        def lung(s):
            s.guong = True
            tb.dac_diem(s, k, tb.TOC['nau'], tb.DA['trang'], None, True)
        lop('l-dd-' + k, lung)
        if k in ao_huong.DAU_NGANG:
            lop('n-ddx-' + k, lambda s: ao_huong.DAU_NGANG[k](s, tb.TOC['nau'], True))
            lop('n-dd-' + k, lambda s: ao_huong.DAU_NGANG[k](s, tb.TOC['nau'], False))
        elif k == 'cai-vu':
            lop('n-dd-' + k, tb.cai_vu_ngang)
        elif k in ('tai-nhon', 'tai-vay'):
            lop('n-dd-' + k, lambda s: toc_huong.tai_ngang(s, k, tb.DA['trang'], tb.VIEN_DA))
    # khuôn mặt nhìn ngang: vẽ trọn rồi lấy phần khác với khuôn mặt trơn, nên từng món thành một lớp
    def mat(ten, them, goc_=None, blink=False):
        a, c = (tb.Hinh(tb.W, tb.H, tb.OX, tb.OY) for _ in range(2))
        for s, d, bl in ((a, co | them, blink), (c, co | (goc_ or {}), False)):
            s.co, s.dau = co['dang'], True
            tb.mat_ngang(s, d, bl)
        o[ten] = cat(np.where((a.px != c.px).any(-1, keepdims=True), a.px, 0))
    TRON = dict(mai='ngang')  # mái che mày: khuôn mặt không có lông mày
    for k, _ in b.MAT:
        lop('n-mat-' + k, lambda s: tb.mat_ngang(s, co | TRON | dict(mat=k, mat_kieu='bo-trong'), False))
    for k, _ in b.MAT_KIEU:
        mat('n-mk-' + k, TRON | dict(mat_kieu=k), TRON | dict(mat_kieu='bo-trong'))
    mat('n-mk-nhay', TRON, TRON | dict(mat_kieu='bo-trong'), True)
    for k, _ in b.MAY:
        mat('n-may-' + k, dict(may=k, mat_kieu='bo-trong'), TRON | dict(mat_kieu='bo-trong'))
    for k, _ in b.MIENG:
        for dai, m in enumerate(('tron', 'dai')):
            mat(f'n-mieng{dai}-{k}', TRON | dict(mieng=k, mat=m, mat_kieu='bo-trong'), TRON | dict(mat=m, mat_kieu='bo-trong'))
    for k in ('bang-tran', 'khan-che'):
        lop('n-dau-' + k, lambda s: tb.ngoai_mat_ngang(s, (k,)))
        lop('l-dau-' + k, lambda s: tb.buoc_sau(s, (k,)))
    for k in [k for k, *_ in b.TRANG_DIEM[1:] + b.DAU if k not in ('bang-tran', 'khan-che')]:
        mat('n-dau-' + k, TRON | dict(dau=(k,), mat_kieu='bo-trong'), TRON | dict(mat_kieu='bo-trong'))
    for k, _ in b.RAU[1:]:
        lop('n-rau-' + k, lambda s: tb.rau_ngang(s, co | dict(rau=k)), True)
    return f'dau-{voc}', {k: v for k, v in o.items() if v[..., 3].any()}


def goi(D):
    im, vt = xg.xep(D, 512)
    so = np.where(im[..., 3] > 0, (im[..., 0].astype(int) << 16 | im[..., 1].astype(int) << 8 | im[..., 2]) + 1, 0)
    mau, chi = np.unique(so, return_inverse=True)
    assert mau[0] == 0
    chi = chi.reshape(-1)
    hai = len(mau) > 256
    thap = (chi & 255).astype(np.uint8).tobytes() + ((chi >> 8).astype(np.uint8).tobytes() if hai else b'')
    return json.dumps(dict(mau=['#%06x' % (v - 1) for v in mau[1:]], rong=im.shape[1], hai=hai, lop=vt, diem=base64.b64encode(zlib.compress(thap, 9)).decode()), separators=(',', ':'))


def viec(a):
    f, x = a
    CHAM.clear()
    ten, D = f(x)
    cham = f'chạm mép trên {CHAM}' if CHAM else ''
    s = goi(D)
    (Path(sys.argv[1]) / f'{ten}.json').write_text(s)
    return ten, len(D), len(s) // 1024, 'KB', cham


def bang_khung(bang=di_map.bang):
    """Nhún, chồm, tóc bay của từng khung, chung cho mọi người."""
    return {h: {k: [[q.get('bob', 0), round(q.get('lean', 0) * 1.2 * (1.1 if h == 'ngang' else 1), 3), round(q.get('sway', 0) * 1.2, 3), int(bool(q.get('blink')))] for q in qs] for k, qs in bang(h).items()} for h in HUONG}


def khung_danh():
    """Như bang_khung, thêm góc nghiêng cả người quanh điểm (49, 118): độ, ngang, dọc."""
    def so(q, h):
        xf = q.get('xf') or (0, 0, 0)
        return [q.get('bob', 0), round(q.get('lean', 0) * 1.2 * (1.1 if h in ('ngang', 'trai') else 1), 3), round(q.get('sway', 0) * 1.2, 3), int(bool(q.get('blink'))), *(round(v, 3) for v in xf[:3])]
    return dict(thu_tu=DT_DANH, tam=[49 + tb.OX, 118 + tb.OY], khung={ao: {h: {k: [so(q, h) for q in qs] for k, qs in bang_danh(ao, h).items()} for h in HUONG + ('trai',)} for ao in VU_KHI})


if __name__ == '__main__':
    R = Path(sys.argv[1])
    R.mkdir(parents=True, exist_ok=True)
    VOC = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else [f'{g}-{t}{c}' for c in ('', '-cu') for g, _ in b.GIOI for t, _ in b.TUOI]
    AO = [k for k in sys.argv[3].split(',') if k != '-'] if len(sys.argv) > 3 and sys.argv[3] else [k for k, _ in b.AO]
    hexm = lambda r: ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in r]
    J = dict(khung_hinh=[tb.W, tb.H], chan=[104, 144], vien=tb.OUT, khong_mai=b.KHONG_MAI, da={k: hexm(tb.DA[k]) + [xg.VIEN_DA.get(k, tb.VIEN_DA)] for k, _ in b.DA}, toc={k: hexm(tb.TOC[k]) for k, _ in b.TOC_MAU},
             dau_da=[*xg.DA_DEM, xg.VIEN_DEM], dau_toc=xg.TOC_DEM, dau_mat=xg.DAU_MAT, dau_may=xg.DAU_MAY, fps=di_map.FPS, khung=bang_khung(), dau={v: [round(120 + (54 - 120) * nen(v)['dang'][2] + (46 - 54) * nen(v)['dang'][3] + nen(v)['dang'][4] + tb.OY, 2), round(nen(v)['dang'][3], 3)] for v in VOC})
    (R / 'chung.json').write_text(json.dumps(J, separators=(',', ':')))
    (R / 'chung-danh.json').write_text(json.dumps(khung_danh(), separators=(',', ':')))
    (R / 'chung-bay.json').write_text(json.dumps(dict(cho=bay_tren_vat.CHO, khung=bang_khung(bay_tren_vat.bang)), separators=(',', ':')))
    LOAI = sys.argv[4].split(',') if len(sys.argv) > 4 else ('danh', 'ao', 'bay', 'duoi', 'dau')
    VIEC = dict(danh=[(than_danh, (v, a)) for v in VOC for a in AO if a in VU_KHI], ao=[(than_ao, (v, a)) for v in VOC for a in AO], bay=[(than_bay, (v, a)) for v in VOC for a in AO],
                duoi=[(duoi_canh, (v, k)) for v in VOC for k, *_ in b.SAU_NGUOI[1:]], dau=[(dau, v) for v in VOC])
    with Pool(4) as p:
        for r in p.imap_unordered(viec, [x for k in LOAI for x in VIEC[k]], chunksize=1):
            print(*r, flush=True)
