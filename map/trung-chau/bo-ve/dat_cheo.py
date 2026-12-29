"""Đặt khối dựng chéo lên một khu theo toạ độ sàn (u, v), tự ghi ô chặn chân. Gọi mo_khu(o, CX, CY) trước, rồi khoi(...)."""
from khu import *
from cheo import *
KH = {}; COT = {'den-da', 'den-duong', 'co-phuon', 'co', 'bien', 'duoc', 'ho-lo'}
# đồ nhỏ bị chiêu đánh vỡ rồi tự liền (choi/vat-ly.js); ô chặn của từng món ghi riêng vào khu.json để lúc vỡ thì đi qua được
VO = {'chum', 'thung', 'ban', 'ghe-da', 'rao', 'rao-go', 'xe', 'cui', 'moc-nhan', 'bia', 'gia-thuoc', 'bao', 'mang', 'vu-khi', 'gia-phoi', 'phoi-lua', 'ong-truc', 'ao', 'xe-mo', 'ruong', 'go-gay', 'cuoc'}
def mo_khu(o_, cx, cy):
    """o_: lưới ô chặn 8 px của khu (do mã nền tạo)."""
    global o, xx, yy, CX, CY
    o, CX, CY = o_, cx, cy; yy, xx = np.mgrid[:o.shape[0], :o.shape[1]] * 8. + 4
def XY(u, v): return u - v + CX, (u + v) * GOC['ky'] + CY
def khoi(ten, f, u, v, *a, dy=0, chan=True, guong=False, noi=7, **k):
    """guong: soi gương, vật chạy theo u thành chạy theo v. noi: nới vùng chặn quanh chân. Cột mảnh (COT) chặn bằng hình tròn nhỏ ở chân, đi vướng thì lách qua được."""
    q = (f.__name__, repr(a), repr(sorted(k.items())), guong)
    if q not in KH: KH[q] = dung(f, a, k, guong)
    dau = len(O); da_giac = dat_khoi(ten, KH[q], *XY(u, v), dy)
    if ten in COT and chan: X, Y = XY(u, v); O[dau]['chan'] = (X - O[dau]['X'], Y - O[dau]['Y'], 10, 5); return
    phu = np.zeros(o.shape, bool)
    for p in da_giac:
        if not chan: continue
        m = np.ones(o.shape, bool); c = np.mean(p, 0)
        for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1]): n = np.array([y1 - y0, x0 - x1]); n = n / np.hypot(*n); n = n if np.dot(n, np.subtract(c, (x0, y0))) > 0 else -n; m &= (xx - x0) * n[0] + (yy - y0) * n[1] > -noi
        phu |= m
    if ten in VO: O[dau]['oc'] = phu   # đồ vỡ được: để riêng, luoi_o() mới gộp vào lưới
    else: o[phu] = True
def dung(f, a, k, guong):
    if not guong: return f(*a, **k)
    cu = Khoi.__init__
    def moi(s, w, h, ox=None, oy=None): cu(s, w, h, None if ox is None else w - ox, oy); s.guong = True
    Khoi.__init__ = moi
    try: return f(*a, **k)
    finally: Khoi.__init__ = cu
def luoi_o():
    """Gộp ô của đồ vỡ được vào lưới. 'oc' của mỗi món chỉ giữ ô không bị thứ khác (nhà, nền) chặn sẵn: [[hàng, cột đầu, số ô], ...]."""
    ra = o.copy()
    for q in O:
        if (m := q.get('oc')) is None: continue
        ra |= m; m = m & ~o; ds = []
        for y in np.flatnonzero(m.any(1)):
            x = np.flatnonzero(np.diff(np.r_[0, m[y].astype(int), 0])); ds += [[int(y), int(a), int(b - a)] for a, b in x.reshape(-1, 2)]
        q['oc'] = ds
    return [''.join('#' if c else '.' for c in h) for h in ra]
