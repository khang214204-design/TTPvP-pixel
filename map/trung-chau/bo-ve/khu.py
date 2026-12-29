"""Đặt đồ vật lên nền và đóng gói một khu cho trang đi thử. Mỗi khu gọi dat(), do(), dcay()... rồi dong_goi().
Cần ra/nen0.png và ra/nhieu.npz do mã vẽ nền của khu đó tạo. Ra ra/web/: nen, bong, do, sang (.webp), khu.json."""
from dodac import *
import json, os
O = []
# chỗ chặn chân mặc định, tính từ gốc: (dx, dy, nửa rộng, nửa cao)
def dat(ten, im_goc, X, Y, bong=None, chan=None, dy=0, dong=None):
    """dy: dời thứ tự trước sau; dong: vật cử động ('ga')."""
    g, (a, b) = im_goc; O.append(dict(ten=ten, g=g, goc=(a, b), x=int(X - a), y=int(Y - b), X=X, Y=Y, yb=int(Y + dy), bong=bong, chan=chan, dong=dong))
KHO = {}
def mot(f, *a, **k):         # hình giống nhau chỉ vẽ một lần
    q = (f.__name__, a, tuple(sorted(k.items())))
    if q not in KHO: KHO[q] = f(*a, **k)
    return KHO[q]
def goc_giua(f, *a):
    q = (f.__name__, a)
    if q not in KHO: g = f(*a); KHO[q] = (g, (a[0] / 2, a[1] - (6 if f is cay else 8)))
    return KHO[q]
def dcay(X, Y, w, h, mau, sd): dat('cay', goc_giua(cay, w, h, mau, sd), X, Y, ('tan', w * .46, w * .20), (0, -4, w * .09, 9))
def dbui(X, Y, w, h, mau, sd, hoa=None): dat('bui', goc_giua(bui, w, h, mau, sd, hoa), X, Y, ('tan', w * .46, h * .22), (0, -6, w * .38, 11))
def dtruc(X, Y, w, h, sd): dat('truc', goc_giua(truc, w, h, sd), X, Y, ('tan', w * .36, w * .12), (0, -8, w * .30, 14))
def dnha(ten, g, X, Y, w): dat(ten, g, X, Y, ('nha', w / 2 + 22, 46), (0, -48, w / 2 + 16, 50))
nho = lambda a, b=8: ('tan', a, b)
def manh(k, im, a, b, mep, XY, nhieu):
    """Một dải dọc của khối, từ cột a tới b: (hình, dòng trên cùng, mép chân)."""
    bb = im.crop((a, 0, b, im.height)).getbbox()
    if not bb: return None
    g = im.crop((a, bb[1], b, bb[3])); e = im.sang.crop((a, bb[1], b, bb[3])) if im.sang else None; g.sang = e if e and e.getbbox() else None
    trong = lambda ds: [(p + k.ox - a, q + k.oy - bb[1], *r) for p, q, *r in ds if a <= p + k.ox < b]; g.den = trong(im.den); g.khoi = trong(im.khoi); l = trong(getattr(im, 'lua', None) or []); g.lua = l[0] if l else None
    return g, bb[1], min(mep(x - k.ox) for x in np.linspace(a, b, 5)) if nhieu else (max(p[1] for q in XY for p in q) if XY else 0)
def dat_khoi(ten, k, X, Y, dy=0, soc=48, kho={}, dai={}):
    """Đặt một khối dựng chéo (cheo.Khoi). Khối to cắt thành dải dọc, mỗi dải xếp trước sau theo mép chân của chính nó,
    nên người đứng trước mặt nào của nhà cũng không bị nhà đè lên. k.sat: các đa giác chân (u, v)."""
    if id(k) not in kho: kho[id(k)] = (k, k.ve(), k.bong())
    _, im, (bm, bg) = kho[id(k)]; x0, y0, x1, y1 = im.getbbox(); doi = (lambda u, v: (v, u)) if k.guong else (lambda u, v: (u, v)); man = lambda ds: [[(p[0] - p[1], (p[0] + p[1]) * GOC['ky']) for p in (doi(u, v) for u, v in q)] for q in ds]; SAT = man(k.sat); XY = man(k.xep or k.sat); dem = len(O)
    def mep(x):               # mép chân gần người xem nhất ở cột x
        r = []
        for q in XY:
            xs = [p[0] for p in q]; c = min(max(x, min(xs)), max(xs)); lech = abs(c - x); y = max(a[1] + (b[1] - a[1]) * (c - a[0]) / (b[0] - a[0]) for a, b in zip(q, q[1:] + q[:1]) if min(a[0], b[0]) <= c <= max(a[0], b[0]) and a[0] != b[0]); r.append((lech, -y))
        return -min(r)[1] if r else 0
    cat = [x0, x1] if not XY or x1 - x0 < 130 else list(range(x0, x1, soc)) + [x1]
    if len(cat) > 2 and cat[-1] - cat[-2] < 8: cat.pop(-2)
    for i, (a, b) in enumerate(zip(cat, cat[1:])):
        q = (id(k), a, b)
        if q not in dai: dai[q] = manh(k, im, a, b, mep, XY, len(cat) > 2)
        if not dai[q]: continue
        g, bb1, yb = dai[q]; O.append(dict(ten=ten, g=g, goc=(k.ox - a, k.oy - bb1), x=int(X - k.ox + a), y=int(Y - k.oy + bb1), X=int(X - k.ox + a), Y=int(Y - k.oy + bb1), yb=int(Y + yb - 5 + dy), bong=None, chan=None, dong=None, nhom=(ten, X, Y) if len(cat) > 2 else None, lua=getattr(g, 'lua', None)))
    O[dem]['bong'] = ('hinh', bm, (int(X - bg[0]), int(Y - bg[1]))); return [[(X + a, Y + b) for a, b in q] for q in SAT]
def do(ten, f, X, Y, rx, ry, *a, bong=None, **k): dat(ten, mot(f, *a), X, Y, nho(rx * 1.08, max(6, ry)) if bong is None else bong, (0, -ry * .6, rx, ry) if rx else None, **k)


# bảng màu riêng từng loại khu (Khang chốt 28/12/2026): thôn mộc mạc, thành phồn hoa, tiên môn thanh thoát, cấm địa u ám.
# Mỗi bảng có phần 'nen' và 'do': sắc cũ (HSV 0-255) -> sắc mới, hệ số đậm; rồi hai đường sáng tối cho sắc lá và sắc đất.
# 'moc' lấy theo ảnh mẫu lang/anh-goc/ngay-them.webp và ruong-bac-thang/anh-goc/ngay-them.webp.
BANG_MAU = {'moc': dict(
    nen=dict(sac=([0, 14, 20, 26, 45, 66, 78, 91, 110, 125, 146, 155, 175, 200, 255], [0, 18, 21, 23, 48, 54, 57, 70, 104, 132, 137, 141, 165, 198, 255], [.76, .74, .68, .66, .70, .70, .70, .70, .62, .52, .50, .48, .6, .76, .8]),
             la=([0, 40, 70, 100, 130, 170, 255], [0, 48, 84, 108, 128, 148, 176]), dat=([0, 60, 110, 150, 190, 255], [0, 66, 130, 176, 206, 255])),
    do=dict(sac=([0, 14, 20, 26, 45, 66, 78, 91, 110, 125, 146, 155, 175, 200, 255], [0, 18, 20, 22, 52, 60, 65, 80, 106, 128, 137, 140, 165, 198, 255], [.78, .78, .78, .74, .74, .76, .78, .76, .68, .54, .42, .40, .55, .72, .78]),
            la=([0, 60, 100, 130, 170, 215, 255], [0, 52, 84, 106, 132, 156, 172]), dat=([0, 255], [0, 250])))}
def to_mau(im, ten, phan='do'):
    if not ten: return im
    B = BANG_MAU[ten][phan]; H0, H1, KS = B['sac']; a = np.array(im.convert('RGBA')); m = a[..., 3] > 0; h = np.array(Image.fromarray(a[..., :3]).convert('HSV')).astype(np.float32); q, v = h[..., 0], h[..., 2]
    la = np.interp(q, [34, 48, 108, 120], [0, 1, 1, 0]); dat = np.interp(q, [6, 12, 30, 36], [0, 1, 1, 0]) * np.interp(h[..., 1], [20, 50], [0, 1])
    v = v + la * (np.interp(v, *B['la']) - v) + dat * (np.interp(v, *B['dat']) - v)
    lam = np.interp(q, [116, 128, 160, 170], [0, 1, 1, 0]) * np.interp(h[..., 1], [30, 60], [0, 1]); v = v - lam * v * .12
    b = np.stack([np.interp(q, H0, H1), h[..., 1] * np.interp(q, H0, KS), v], -1).clip(0, 255).round().astype(np.uint8); r = np.array(Image.fromarray(b, 'HSV').convert('RGB')); a[..., :3][m] = r[m]; ra = Image.fromarray(a); return ra if im.mode == 'RGBA' else ra.convert(im.mode)


def ve_bong(ds, W, H, x, y, n3, n4):
    """Mặt nạ bóng đổ của các món trong ds lên cả khu."""
    # bóng: nguồn sáng trên phải, bóng ngả xuống trái
    bg = np.zeros((H, W), bool)
    for o in ds:
        b = o['bong']
        if not b: continue
        if b[0] == 'hinh':        # bóng đúng hình của khối dựng chéo
            m, (a, c) = b[1:]; h, w = m.shape; x0, y0, x1, y1 = max(0, a), max(0, c), min(W, a + w), min(H, c + h)
            if x1 > x0 and y1 > y0: bg[y0:y1, x0:x1] |= m[y0 - c:y1 - c, x0 - a:x1 - a]
            continue
        k, a, c = b; cx, yb = o['X'] + (14 if o['ten'] == 'co' else 0), o['Y']; y0, y1, x0, x1 = max(0, int(yb - 70)), int(min(H, yb + c * 1.6 + 8)), max(0, int(cx - a * 1.7 - 50)), int(min(W, cx + a * 1.6))
        if y1 <= y0 or x1 <= x0: continue
        q = np.s_[y0:y1, x0:x1]; X, Y = x[q], y[q]
        bg[q] |= np.hypot((X - cx + a * .18) / a + n3[q] * .25, (Y - yb - c * .25) / c + n4[q] * .2) < 1 if k == 'tan' else (Y > yb - 60) & (Y < yb + c * .55) & (X > cx - a - 44 + (Y - yb) * .5) & (X < cx + a - 8)
    return bg


def dong_goi(W, H, them=None, RW=2048, nua=1, mau=None, nung=0):
    """them: dữ liệu riêng của khu, ghi thêm vào khu.json. nua=2: lớp bóng nhỏ bằng nửa, đỡ tốn bộ nhớ điện thoại."""
    os.makedirs('ra/web', exist_ok=True); x, y = grid(W, H); z = np.load('ra/nhieu.npz'); n3, n4 = z['n3'].astype(np.float32), z['n4'].astype(np.float32)
    bg = ve_bong(O, W, H, x, y, n3, n4)
    if 'song' in z: bg &= ~z['song']      # bóng cây không đổ thành mảng trên mặt sông
    nen0 = to_mau(Image.open('ra/nen0.png').convert('RGB'), mau, 'nen')
    # đóng gói hình: mỗi hình một ô trong tấm do.webp, phần tự sáng ở cùng ô trong sang.webp (cỡ riêng)
    def xep(ds, RW=RW):
        P, X, Y, hh = {}, 0, 0, 0
        for i, g in sorted(ds, key=lambda t: -t[1].height):
            if X + g.width > RW: X, Y, hh = 0, Y + hh + 1, 0
            P[i] = (X, Y); X += g.width + 1; hh = max(hh, g.height)
        t = Image.new('RGBA', (RW, Y + hh))
        for i, g in ds: t.paste(g, P[i])
        return t, P
    H_, vi = [], {}
    for o in O:
        if id(o['g']) not in vi: vi[id(o['g'])] = len(H_); H_.append(o['g'])
    t1, P1 = xep(list(enumerate(H_))); S_ = [(i, g.sang.crop(g.sang.getbbox())) for i, g in enumerate(H_) if getattr(g, 'sang', None)]; t2, P2 = xep(S_, 1024); SG = dict(S_)
    hinh = []
    for i, g in enumerate(H_): b = g.sang.getbbox() if i in SG else None; hinh.append([*P1[i], g.width, g.height] + ([*P2[i], *SG[i].size, b[0], b[1]] if b else []))
    vat, nh_ = [], {}
    for o in sorted(O, key=lambda o: o['yb']):
        g = o['g']; v = dict(t=o['ten'], h=vi[id(g)], x=o['x'], y=o['y'], c=o['yb'])
        if o['dong']: v['dong'] = o['dong']
        if o.get('nhom'): v['n'] = nh_.setdefault(o['nhom'], len(nh_))
        ch = o.get('nhieu') or ([o['chan']] if o['chan'] else [])
        if isinstance(o.get('oc'), list) and o['oc']: v['oc'] = o['oc']
        if ch: v['va'] = [[round(o['X'] + a), round(o['Y'] + b), round(c), round(d)] for a, b, c, d in ch]
        if getattr(g, 'den', None): v['den'] = [[round(o['X'] + a), round(o['Y'] + b), c, d] for a, b, c, d in g.den]
        if getattr(g, 'khoi', None): v['khoi'] = [[round(o['X'] + a), round(o['Y'] + b)] for a, b in g.khoi]
        if getattr(g, 'lua', None): v['lua'] = [round(o['X'] + g.lua[0]), round(o['Y'] + g.lua[1])]
        vat.append(v)
    json.dump(dict(w=W, h=H, hinh=hinh, vat=vat, **(them or {})), open('ra/web/khu.json', 'w'), separators=(',', ':'))
    t1 = to_mau(t1, mau); b2 = bg[::nua, ::nua]; bo = np.zeros((*b2.shape, 4), np.uint8); bo[b2] = (153, 158, 194, 255)
    if nung: a_ = np.array(nen0).astype(np.float32); a_[bg] *= 1 - nung + nung * np.array([153, 158, 194], np.float32) / 255; nen0 = Image.fromarray(a_.round().astype(np.uint8)); bo = bo[:1, :1] * 0      # khu không có ngày đêm: in luôn bóng vào nền, đỡ một lượt phủ cả màn
    nen0.save('ra/web/nen.webp', lossless=True, quality=60, method=3); Image.fromarray(bo).save('ra/web/bong.webp', lossless=True); t1.save('ra/web/do.webp', lossless=True, quality=60, method=3); t2.save('ra/web/sang.webp', lossless=True)
    # ảnh xem trước
    A = np.array(nen0); A[bg] = (A[bg] * np.array([.60, .62, .76])).astype(np.uint8); full = Image.fromarray(A).convert('RGBA'); E_ = Image.new('RGBA', (W, H))
    for o in sorted(O, key=lambda o: o['yb']):
        g, X, Y = o['g'], o['x'], o['y']; c = (max(0, -X), max(0, -Y), min(g.width, W - X), min(g.height, H - Y))
        if c[2] <= c[0] or c[3] <= c[1]: continue
        i = vi[id(g)]; full.alpha_composite(t1.crop((P1[i][0] + c[0], P1[i][1] + c[1], P1[i][0] + c[2], P1[i][1] + c[3])), (max(0, X), max(0, Y)))
    full.convert('RGB').save('ra/xem.png'); print(len(O), len(H_), t1.size, t2.size, {f: os.path.getsize('ra/web/' + f) // 1024 for f in os.listdir('ra/web')})
