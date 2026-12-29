"""Cụm giếng Làng theo góc nhìn thử (Khang giao 29/12/2026): chỉ vẽ lại giếng và bốn ghế đá, vật thấp xuống, lộ mặt trên.
Nền 2:1, chỗ chặn chân, thứ tự trước sau, số dải cắt giữ y bản cũ, nên game chỉ việc đổi hình khi bật Cài đặt, Góc nhìn: Thử mới.
Chạy trong ma-ve sau nen_lang.py: python3 gieng_moi.py  -> ra/web/thu.webp, thu.json; chép vào choi/ve/lang/ rồi chạy
node bo-ve/chup_xa_thu.js để vẽ lại mảnh toàn cảnh thu-xa.webp. Dải nào ứng với món nào ghi theo số thứ tự trong khu.json."""
from lang import *
CU = {'gieng': [(0, 0, 0)], 'ghe-da': [(-165, -110, 1), (150, -150, 0), (165, 130, 1), (-140, 160, 0)]}


def gieng_moi():
    """Giếng đá thấp, miệng rộng thấy nước; mái che hẹp, lùi về sau miệng giếng."""
    k = Khoi(320, 380, 160, 270); da_ = vl('gach', TUONG_DA, .55, h=11, l=22); mat = vl('gach', TUONG_DA, .74, h=60, l=17); A = np.linspace(0, math.tau, 41); vong = lambda r, z: [(math.cos(a) * r, math.sin(a) * r, z) for a in A]
    k.tru(0, 0, 0, 6, 76, vl('phang', TUONG_DA, .52), nap=vl('phang', TUONG_DA, .64))
    R, r, z = 42, 33, 30; k.moi(); k.luoi([vong(R, 6), vong(R, z)], [[(a * R, t) for a in A] for t in (0, z - 6)], da_); k.moi(); k.luoi([vong(R, z), vong(r, z)], [[(a * R, t) for a in A] for t in (3, 12)], mat)
    k.moi(); k.luoi([vong(r, z), vong(r, 13)], [[(a * r, t) for a in A] for t in (0, 17)], vl('gach', TUONG_DA, .26, h=9, l=20), bong=False)
    k.moi(); k.luoi([vong(0, 14), vong(r, 14)], [[(0, 0) for a in A], [(math.cos(a) * r, math.sin(a) * r) for a in A]], vl('phang', ramp('#12233a', '#1c3a58', '#2f5f80', '#5c93a8'), .40, nhieu=.5), bong=False)
    for u in (-47, 47): k.hop(u - 5, -5, 6, u + 5, 5, 122, g_go(.56, doc=1))
    k.thanh((-47, 0, 92), (47, 0, 92), 8, 8, g_go(.5)); k.day((0, 0, 92), (0, 0, 16), vl('phang', TRANH, .55), 0, 4, 3)
    k.tru(-14, 36, z, z + 17, 11, vl('van', GO, .52, p=6, doc=1), nap=vl('phang', ramp('#12233a', '#1c3a58', '#2f5f80', '#5c93a8'), .5))
    mai_cong(k, -47, -20, 47, 20, 116, 30, 16, vl('van', GO, .54, p=15, doc=1), rg=1, nhac=0, bo=GO, dau=False)
    treo(k, (-56, 30, 114), 'do', .8); treo(k, (58, 30, 114), 'do', .8); k.sat = [hv(-52, -52, 52, 52)]; return k


def ghe_moi():
    """Ghế đá thấp, mặt ngồi rộng, vẫn thấy hai chân."""
    k = Khoi(190, 150, 95, 100)
    for u in (-39, 39): k.hop(u - 9, -17, 0, u + 9, 17, 17, da(.42))
    k.hop(-54, -20, 17, 54, 20, 25, da(.48), da(.72)); k.sat = [hv(-54, -20, 54, 20)]; return k


VE = {'gieng': gieng_moi, 'ghe-da': ghe_moi}
def lam():
    """Mỗi món: các dải cũ trong O và hình mới cắt theo đúng cột của dải cũ (dải ngoài cùng nới tới mép hình mới)."""
    ra = []
    for ten, ds in CU.items():
        for u, v, g in ds:
            X, Y = XY(u, v); cu = sorted([o for o in O if o['ten'] == ten and o.get('nhom') == (ten, X, Y)], key=lambda o: o['x']); assert cu, (ten, u, v)
            k = dung(VE[ten], (), {}, bool(g)); im = k.ve(); bm, bg = k.bong(); x0, _, x1, _ = im.getbbox(); moi = []
            for i, o in enumerate(cu):
                a = o['x'] - int(X) + k.ox; b = a + o['g'].width; a = min(a, x0) if i == 0 else a; b = max(b, x1) if i == len(cu) - 1 else b
                h = manh(k, im, a, b, None, [], False); moi.append(None if not h else dict(g=h[0], x=int(X) - k.ox + a, y=int(Y) - k.oy + h[1]))
            ra.append((cu, moi, ('hinh', bm, (int(X - bg[0]), int(Y - bg[1])))))
    return ra
def xem(vung, tep, thu=True):
    """Ảnh xem nhanh một vùng, cũ hoặc thử."""
    a, b, c, d = vung; ds = {id(o): o for o in O}; bo = {}
    for cu, moi, bg in lam() if thu else []:
        for o, m in zip(cu, moi): bo[id(o)] = m
        for o in cu:
            if o['bong']: bo.setdefault('bong', {})[id(o)] = bg
    A = np.array(to_mau(Image.open('ra/nen0.png').convert('RGB'), 'moc', 'nen').crop(vung)); z = np.load('ra/nhieu.npz'); x, y = grid(W, H)
    B = ve_bong([{**o, 'bong': bo.get('bong', {}).get(id(o), o['bong'])} for o in O], W, H, x, y, z['n3'].astype(np.float32), z['n4'].astype(np.float32))[b:d, a:c]; A[B] = (A[B] * np.array([.60, .62, .76])).astype(np.uint8); im = Image.fromarray(A).convert('RGBA')
    for o in sorted(O, key=lambda o: o['yb']):
        m = bo.get(id(o), o) if thu else o
        if m and m['x'] < c and m['x'] + m['g'].width > a and m['y'] < d and m['y'] + m['g'].height > b: t = Image.new('RGBA', im.size); t.paste(to_mau(m['g'], 'moc'), (m['x'] - a, m['y'] - b)); im.alpha_composite(t)
    im.convert('RGB').save(tep)
def xuat(ra='ra/web', goc=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../choi/ve/lang')):
    """Tấm thu.webp: các dải mới, phần tự sáng, rồi hai mảnh bóng cũ và mới (cỡ nửa) của vùng quanh giếng."""
    khu = json.load(open(goc + '/khu.json')); so = {(v['t'], v['x'], v['y']): i for i, v in enumerate(khu['vat'])}; ds = lam(); MON, MANH = [], []; thay = {}
    def them(im): MANH.append(im); return len(MANH) - 1
    for cu, moi, bg in ds:
        for o, m in zip(cu, moi):
            assert m, 'dải trống'; g = m['g']; q = dict(i=so[(o['ten'], o['x'], o['y'])], x=m['x'], y=m['y'], h=them(to_mau(g, 'moc'))); MON.append(q)
            if g.sang: b = g.sang.getbbox(); q['s'] = [them(g.sang.crop(b)), b[0], b[1]]
            if g.den: q['den'] = [[m['x'] + round(a), m['y'] + round(b), c, d] for a, b, c, d in g.den]
            if o['bong']: thay[id(o)] = bg
    z = np.load('ra/nhieu.npz'); x, y = grid(W, H); n3, n4 = z['n3'].astype(np.float32), z['n4'].astype(np.float32); c, m = ve_bong(O, W, H, x, y, n3, n4), ve_bong([{**o, 'bong': thay.get(id(o), o['bong'])} for o in O], W, H, x, y, n3, n4)
    if 'song' in z: c &= ~z['song']; m &= ~z['song']
    c, m = c[::2, ::2], m[::2, ::2]; that = np.array(Image.open(goc + '/bong.webp'))[..., 3] > 0; assert (that == c).all(), f'bóng dựng lại khác bản đang dùng {(that != c).sum()} điểm'
    Y, X = np.nonzero(c != m); vung = [int(X.min()), int(Y.min()), int(X.max()) + 1, int(Y.max()) + 1]
    def bong(k): a = np.zeros((*k.shape, 4), np.uint8); a[k] = (153, 158, 194, 255); return Image.fromarray(a).crop(vung)
    b = [them(bong(c)), them(bong(m))]; RW, P, px, py, hh = 512, {}, 0, 0, 0
    for i in sorted(range(len(MANH)), key=lambda i: -MANH[i].height):
        g = MANH[i]
        if px + g.width > RW: px, py, hh = 0, py + hh + 1, 0
        P[i] = [px, py, g.width, g.height]; px += g.width + 1; hh = max(hh, g.height)
    t = Image.new('RGBA', (RW, py + hh)); [t.paste(MANH[i], P[i][:2]) for i in P]; hop = lambda ds: [min(d[0] for d in ds), min(d[1] for d in ds), max(d[2] for d in ds), max(d[3] for d in ds)]
    for q in MON:
        q['h'] = P[q['h']]
        if 's' in q: q['s'] = P[q['s'][0]] + q['s'][1:]
    V = hop([(q['x'], q['y'], q['x'] + q['h'][2], q['y'] + q['h'][3]) for q in MON] + [(v['x'], v['y'], v['x'] + khu['hinh'][v['h']][2], v['y'] + khu['hinh'][v['h']][3]) for v in (khu['vat'][q['i']] for q in MON)] + [tuple(2 * a for a in vung)])
    os.makedirs(ra, exist_ok=True); t.save(ra + '/thu.webp', lossless=True, quality=60, method=6); json.dump(dict(mon=MON, bong=dict(x=vung[0], y=vung[1], cu=P[b[0]], moi=P[b[1]]), xa=[V[0] // 2 - 2, V[1] // 2 - 2, (V[2] - V[0]) // 2 + 5, (V[3] - V[1]) // 2 + 5]), open(ra + '/thu.json', 'w'), separators=(',', ':')); print(len(MON), t.size, vung, V, os.path.getsize(ra + '/thu.webp'))
if __name__ == '__main__': xuat()
