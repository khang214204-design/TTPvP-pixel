"""Tách bộ vẽ tuy_bien.py thành từng lớp (thân, mặt, mắt, tóc...) để màn Tạo nhân vật ghép và đổi màu ngay trên web.
Màu da, tóc, mắt được vẽ bằng màu đánh dấu, trang web thay màu thật vào. python3 lop.py <thư mục ra>"""
import json
import sys
import numpy as np
from PIL import Image
import tuy_bien as t
from pix import ramp

DA4 = ['#010a00', '#020a00', '#030a00', '#040a00']
TOC5 = ['#010b00', '#020b00', '#030b00', '#040b00', '#050b00']
VIEN_DA, VIEN_TOC, MAY, TRONG = '#010c00', '#5b5058', '#010d00', '#010e00'
t.DA['x'] = ramp(*DA4)
t.TOC['toi'] = t.TOC['bac'] = ramp(*TOC5)   # 'toi': tóc sẫm; 'bac': tóc sáng, nét viền nhạt
t.VIEN_DA = VIEN_DA
# áo vải thô của người chưa vào phái: màu tạm
t.P5['tan-tu'] = (ramp('#4d4a45', '#6c675e', '#8d867a', '#aca594', '#c8c1ae'), ramp('#3a4a48', '#516663', '#6d8580'), ramp('#b9b3a3', '#d8d2c2', '#efeadd'), ramp('#33302f', '#4a4542', '#655e58'))
t.Hinh.outline = lambda self, c: None

KIEU_TOC = ['duoi-ngua', 'nua-bui', 'bui-cao', 'bui-thap', 'hai-bui', 'tet', 'xoa', 'ngan', 'roi', 'troc']
MAI = ['', 'hai-ben', 'roi', 'ngang', 'lech']
KHUON = ['tron', 'trai-xoan', 'nhon', 'vuong', 'dai']
MAT = ['tron', 'phuong', 'dao-hoa', 'thuong', 'hep', 'sup', 'nhay']
LMAY = ['ngang', 'kiem', 'lieu', 'ram', 'cau', 'xuoi']
MIENG = ['', 'mim', 'cuoi', 'nhech', 'son', 'xe']
DAU = ['seo-ma', 'seo-mat', 'tan-nhang', 'not-ruoi', 'dien']
RAU = ['de', 'ba-chom', 'quai-non']


def trong(co):
    s = t.Hinh(t.W, t.H, t.OX, t.OY)
    s.co, s.dau = co, True
    return s


def main(ra):
    ds, anh = {}, []

    def them(ten, px):
        m = px[..., 3] > 0
        if not m.any():
            return
        ys, xs = np.nonzero(m)
        x, y, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        anh.append((ten, x, y, px[y:y1, x:x1].copy()))

    im = lambda *a, **k: None
    for (gioi, tuoi), co in t.THAN.items():
        p = f'{gioi}.{tuoi}.'
        D = dict(gioi=gioi, tuoi=tuoi, phai='tan-tu', toc_nguoi='nhan', da='x', mat='tron', mat_kieu='tron', may='ngang', mieng='', toc='xoa', toc_mau='toi', ao='vo' if tuoi == 'thieu' else 'dai')
        # thân: bỏ hết phần đầu
        giu = {n: getattr(t, n) for n in ('mat', 'rau', 'toc_truoc', 'net_toc', 'toc_sau')}
        for n in giu:
            setattr(t, n, im)
        than = t.ve(D).px
        them(p + 'than', than)
        for n, f in giu.items():
            setattr(t, n, f)
        s = t.Hinh(t.W, t.H, t.OX, t.OY)
        s.co = co
        duoi(s)
        them(p + 'duoi', s.px)
        # khuôn mặt: chỉ da, mũi, nếp tuổi
        for kh in KHUON:
            for tai in (1, 0):
                them(p + f'khuon.{kh}.{tai}', tach(co, dict(D, mat=kh, **({} if tai else {'toc_tai': 'giao'})), 'khuon'))
        for m in MAT:
            them(p + 'mat.' + m, tach(co, dict(D, mat_kieu=m, trong=TRONG), 'mat'))
        for m in LMAY:
            them(p + 'may.' + m, tach(co, dict(D, may=m, may_mau=MAY), 'may'))
        for m in MIENG[1:]:
            for dai in (0, 1):
                them(p + f'mieng.{m}.{dai}', tach(co, dict(D, mieng=m, mat='dai' if dai else 'tron'), 'mieng'))
        for sang, mau in ((0, 'toi'), (1, 'bac')):
            for k in KIEU_TOC:
                s = trong(co)
                s.toc = True
                t.toc_sau(s, D | dict(toc=k, toc_mau=mau))
                them(p + f'sau.{k}.{sang}', s.px)
                for m in MAI if k != 'troc' else ['']:
                    s = trong(co)
                    t.toc_truoc(s, D | dict(toc=k, toc_mau=mau, mai=m))
                    them(p + f'truoc.{k}.{m or "khong"}.{sang}', s.px)
            for r in RAU:
                s = trong(co)
                s.toc = True
                t.rau(s, D | dict(rau=r, toc_mau=mau))
                them(p + f'rau.{r}.{sang}', s.px)
        for tn in ('ho', 'ma', 'giao', 'linh'):
            s = trong(co)
            t.net_toc(s, D | dict(toc_nguoi=tn))
            them(p + 'toc.' + tn, s.px)
        for x in DAU:
            s = trong(co)
            t.net_toc(s, D | dict(dau=(x,)))
            them(p + 'dau.' + x, s.px)
    # xếp vào một tấm
    anh.sort(key=lambda a: -a[3].shape[0])
    W = 1024
    x = y = h = 0
    cho, da_co = [], {}
    for ten, ox, oy, px in anh:
        khoa = (px.shape, px.tobytes())
        if khoa in da_co:
            a, b = da_co[khoa]
        else:
            hh, ww = px.shape[:2]
            if x + ww > W:
                x, y, h = 0, y + h, 0
            a, b = x, y
            da_co[khoa] = (a, b)
            cho.append((a, b, px))
            x, h = x + ww, max(h, hh)
        ds[ten] = [a, b, px.shape[1], px.shape[0], ox, oy]
    tam = np.zeros((y + h, W, 4), np.uint8)
    for a, b, px in cho:
        tam[b:b + px.shape[0], a:a + px.shape[1]] = px
    tam[tam[..., 3] == 0] = 0
    # đổi sang ảnh bảng màu cho nhẹ
    mau, chi = np.unique(tam.reshape(-1, 4), axis=0, return_inverse=True)
    print('lớp', len(ds), 'khác nhau', len(cho), 'tấm', tam.shape, 'màu', len(mau))
    assert len(mau) <= 256
    q = Image.fromarray(chi.reshape(tam.shape[:2]).astype(np.uint8), 'P')
    q.putpalette([int(v) for c in mau for v in c[:3]])
    q.save(ra + '/lop.png', transparency=bytes(int(c[3]) for c in mau))
    json.dump(ds, open(ra + '/lop.json', 'w'), separators=(',', ':'))


def duoi(s):
    import math
    from pix import dilate
    for a, ln in ((200, 46), (238, 44), (302, 44), (340, 46)):  # chép từ ve() trong tuy_bien.py
        r = math.radians(a)
        c, e = math.cos(r), math.sin(r)
        o = (49 + c * 3, 92)
        m1, m2, d = (o[0] + c * ln * .45, o[1] + e * ln * .45 + 5), (o[0] + c * ln * .82, o[1] + e * ln * .82), (o[0] + c * ln, o[1] + e * ln - 8)
        m = s.stroke([o, m1, m2], 5, 15) | s.stroke([m2, t.lerp(m2, d, .5), d], 15, 2)
        s.fill(dilate(m), t.OUT)
        s.part(m, t.TOC['toi'], None, base=.5, round_=2.6, folds=[(s.stroke([m1, m2, d], 1.2), -.2, .6)])
        s.part(s.stroke([t.lerp(m2, d, .1), d], 13, 2) & m, ramp('#c9b4b8', '#eadde0', '#fffafa'), None, base=.7, round_=2)


def tach(co, d, nhom):
    """Chạy mat() và chỉ giữ nét của một nhóm, nhận ra theo màu và chỗ vẽ."""
    s = trong(co)
    vien, may = '#221c24', d.get('may_mau', MAY)
    d = d | dict(may_mau=may, trong=d.get('trong', TRONG), mi=vien)
    mat_mau = {vien, '#f7efe6', '#1b1a22', TRONG}
    mieng_mau = {'#a24a44', '#b83244', '#8a4640', '#6a2a2a', '#fff6ec', '#8a4a40', '#9a5648'}
    loai = lambda c: 'mat' if c in mat_mau or c == '#ffffff' else 'may' if c == may else 'mieng' if c in mieng_mau else 'khuon'
    f0, d0, p0 = t.Hinh.fill, t.Hinh.dots, t.Hinh.part
    s.fill = lambda m, c: f0(s, m, c) if not isinstance(c, str) or loai(c) == nhom else None
    s.dots = lambda q, c: d0(s, q, c) if loai(c) == nhom else None

    def part(m, rp, line=None, **k):
        if nhom == 'khuon':
            p0(s, m, rp, None, **k)
            if line:
                f0(s, m & ~t.erode(m), line)
    s.part = part
    t.mat(s, d)
    return s.px


if __name__ == '__main__':
    main(sys.argv[1])
