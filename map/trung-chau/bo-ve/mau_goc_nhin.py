"""Hai ảnh mẫu tĩnh cụm giếng để Khang chọn góc nhìn (29/12/2026), chưa dùng trong game. Đứng ở lang/ma-ve (đã chạy nen_lang.py) rồi:
python3 ../../bo-ve/mau_goc_nhin.py <ảnh người chơi 208x176, chân ở (104, 144)> <thư mục ra>
Cùng một cụm vật ở cùng chỗ trong thế giới, chỉ đổi máy nhìn: A chéo 2:1 như game, B chéo chúc xuống 40 độ, C nhìn thẳng chúc xuống 45 độ."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('.', '../lang/ma-ve')]
import cheo, dat_cheo
KHOI = []; goc_khoi = dat_cheo.khoi
def ghi(ten, f, u, v, *a, dy=0, chan=True, guong=False, noi=7, **k): KHOI.append((ten, f, u, v, a, guong, k)); goc_khoi(ten, f, u, v, *a, dy=dy, chan=chan, guong=guong, noi=noi, **k)
dat_cheo.khoi = ghi
import lang
from lang import *
import nen_lang as NL
NGUOI, RA = map(os.path.abspath, sys.argv[-2:]); FW, FH, OX, OY = 860, 540, 380, 270                 # khung và chỗ gốc giếng trong khung (bằng khung gieng-goc.png)
# mỗi góc: điểm sàn (u, v) và cao z ra màn; chiều cao lấy theo tỷ lệ thật so với A (cos góc chúc)
S40, Z40, Z45 = math.sin(math.radians(40)), math.cos(math.radians(40)) / math.cos(math.radians(30)), math.cos(math.radians(45)) / math.cos(math.radians(30)); R2 = math.sqrt(2)
GOC = {'A': dict(x=lambda u, v: u - v, y=lambda u, v: (u + v) * .5, z=1, uv=lambda X, Y: (Y + X / 2, Y - X / 2), nhin=(1, 1, 1), bong=(-.20, .34)),
       'B': dict(x=lambda u, v: u - v, y=lambda u, v: (u + v) * S40, z=Z40, uv=lambda X, Y: (Y / S40 / 2 + X / 2, Y / S40 / 2 - X / 2), nhin=(1, 1, 2 * S40 / Z40), bong=(-.20, .34)),
       'C': dict(x=lambda u, v: u * R2, y=lambda u, v: v * 1., z=Z45, uv=lambda X, Y: (X / R2, Y), nhin=(0, 1, 1 / Z45), bong=(-.40, .10))}
G = None; K = cheo.Khoi; goc_init = K.__init__
def init(s, w, h, ox=None, oy=None): ox = w // 2 if ox is None else ox; oy = h - 60 if oy is None else oy; goc_init(s, w + 500, h + 360, ox + 250, oy + 180)
def P(s, p):
    p = s.G_(p); u, v, z = (p[i] + s.cong[i] for i in range(3)); return G['x'](u, v) + s.ox, G['y'](u, v) - z * G['z'] + s.oy, (v if G is GOC['C'] else (u + v) / 2) + z
def _tg(s, a, b, c, A, B, C, g, sang=0):        # như bản gốc, thêm: mặt quay lưng lại máy nhìn thì hướng sáng tính theo máy nhìn đang dùng
    ga, gb, gc = s.G_(a), s.G_(b), s.G_(c); n = np.cross(np.subtract(gb, ga), np.subtract(gc, ga)).astype(float); q = np.linalg.norm(n)
    if q < 1e-6: return
    n /= q; n = -n if n @ np.array(G['nhin']) < 0 else n; cu = n if n.sum() >= 0 else -n; hs = (.10, -.03, .13) if G is GOC['C'] else (.13, -.11, .13); sh = lambda m, h: h[0] * m[0] + h[1] * m[1] + h[2] * m[2]; goc_tg(s, a, b, c, A, B, C, g, sang + sh(n, hs) - sh(cu, (.13, -.11, .13)))
goc_tg = K._tg; K.__init__, K.P, K._tg = init, P, _tg
def bong(s):
    im = Image.new('1', (s.w, s.h)); d = ImageDraw.Draw(im); ku, kv = G['bong']
    for t in s.tam_: d.polygon([(G['x'](u + ku * max(0, z), v + kv * max(0, z)) + s.ox, G['y'](u + ku * max(0, z), v + kv * max(0, z)) + s.oy) for u, v, z in t], fill=1)
    return np.array(im)


def nen(rong):
    """Vẽ lại nền làng trong khung, lấy đúng bờ đường, bờ đá của map (nhiễu lấy theo điểm sàn), chỉ đổi phép chiếu."""
    W_, H_ = FW, FH; n = NL.Nen(W_, H_, OX, OY, 20); y, x = np.mgrid[:H_, :W_].astype(np.float32); u, v = G['uv'](x - OX + .5, y - OY + .5); n.u, n.v = u.astype(np.float32), v.astype(np.float32); u, v = n.u, n.v
    X, Y = np.clip(u - v + CX, 0, W - 1).astype(int), np.clip((u + v) / 2 + CY, 0, H - 1).astype(int); n.n1, n.n2, n.n3 = (q[Y, X] for q in rong)
    n.co_day(); wob = n.n2 * 50 + n.n3 * 34 + n.n4 * 12; ty = G['y'](1, 1) if G is not GOC['C'] else R2
    def kc(pts):
        q = np.array(curve(pts, False, 6), np.float32); d = np.full((H_, W_), 1e9, np.float32)
        for a, b in zip(q, q[1:]): e = b - a; t = np.clip(((u - a[0]) * e[0] + (v - a[1]) * e[1]) / max((e * e).sum(), 1e-6), 0, 1); d = np.minimum(d, np.hypot(u - a[0] - t * e[0], v - a[1] - t * e[1]))
        return d
    d = np.minimum.reduce([kc(p) - k for p, k in NL.DUONG]); q = n.tron(0, 0, 268); d = np.minimum(d, q)
    for a, b, ra, rb in NL.SANNHA: d = np.minimum(d, (np.hypot((u - a) / ra, (v - b) / rb) - 1) * min(ra, rb))
    d = d + wob; n.duong(d); la = q + wob * 1.1 < -46; n.da_cuoi(la, co=62, base=.60); n.reu(la & (n.n3 + n.n2 > .02)); n.px[(shift(la, 0, 1) | shift(la, 0, 2) | shift(la, 0, 3)) & ~la] = NL.DAT[0]
    r = np.random.default_rng(5); ph = lambda a, b, w, h, i: n.phien(G['x'](a, b) + OX, G['y'](a, b) + OY, w, h * ty, i) if abs(G['x'](a, b)) < 460 and abs(G['y'](a, b)) < 300 else None
    for i, a in enumerate(np.arange(-250, -1500, -46)): ph((-20 if i % 2 else 22) + r.uniform(-6, 6), a, r.uniform(24, 32), r.uniform(12, 15), i)
    for (a0, b0), (a1, b1) in (((-210, -44), (-560, -180)), ((230, -96), (760, -370)), ((-44, 230), (-140, 610))):
        L = math.hypot(a1 - a0, b1 - b0)
        for i in range(int(L / 64)): t = i * 64 / L; e = 12 if i % 2 else -12; ph(a0 + (a1 - a0) * t + e * (b1 - b0) / L, b0 + (b1 - b0) * t - e * (a1 - a0) / L, r.uniform(20, 26), r.uniform(10, 13), 40 + i + int(abs(a1)))
    n.rai(np.random.default_rng(6), d > 6, ((d < -8) | (np.abs(d) < 8)) & ~la, n=560, soi=16); return np.array(to_mau(Image.fromarray(n.px), 'moc', 'nen'))
def canh(k, rong):
    global G; G = GOC[k]; A = nen(rong); bg = np.zeros((FH, FW), bool); ds = []; y, x = np.mgrid[:FH, :FW]
    def dan(m, X, Y):
        a, b, c, d = max(0, X), max(0, Y), min(FW, X + m.shape[1]), min(FH, Y + m.shape[0])
        if c > a and d > b: bg[b:d, a:c] |= m[b - Y:d - Y, a - X:c - X]
    for ten, f, u, v, a, guong, kw in KHOI:
        X, Y = G['x'](u, v) + OX, G['y'](u, v) + OY
        if not (-330 < X < FW + 330 and -150 < Y < FH + 330) or ten in ('truong-lang',): continue
        q = dung(f, a, kw, guong); im = to_mau(q.ve(), 'moc'); b = im.getbbox(); X0, Y0 = round(X - q.ox), round(Y - q.oy)
        if X0 + b[2] < 0 or X0 + b[0] > FW or Y0 + b[3] < 0 or Y0 + b[1] > FH: continue
        dan(bong(q), X0, Y0); ds.append((Y, im, X0, Y0, ten))
    for o in O:
        if o.get('nhom') or not isinstance(o['bong'], tuple) or o['bong'][0] == 'hinh' or o['dong']: continue
        u, v = UV(o['X'], o['Y']); X, Y = G['x'](u, v) + OX, G['y'](u, v) + OY; im = o['g']; X0, Y0 = round(X - o['goc'][0]), round(Y - o['goc'][1])
        if X0 + im.width < 0 or X0 > FW or Y0 + im.height < 0 or Y0 > FH: continue
        _, a, c = o['bong']; bg |= np.hypot((x - X + a * .18) / a, (y - Y - c * .25) / c) < 1; ds.append((Y, to_mau(im, 'moc'), X0, Y0, o['ten']))
    for tep, u, v in ((NGUOI, 130, 0), (os.path.join(os.path.dirname(os.path.abspath(__file__)), '../choi/nguoi/npc/luc-tieu-man.webp'), -70, 215)):
        X, Y = G['x'](u, v) + OX, G['y'](u, v) + OY; bg |= np.hypot((x - X + 3) / 24, (y - Y) / (8 if k == 'A' else 11)) < 1; ds.append((Y, Image.open(tep).convert('RGBA').crop((0, 0, 208, 176)), round(X - 104), round(Y - 144), 'người'))
    A[bg] = (A[bg] * np.array([.60, .62, .76])).astype(np.uint8); im = Image.fromarray(A).convert('RGBA')
    for Y, g, X0, Y0, ten in sorted(ds, key=lambda t: t[0]): t = Image.new('RGBA', im.size); t.paste(g, (X0, Y0)); im.alpha_composite(t)
    print(k, [d[4] for d in ds]); return im.convert('RGB')
def chuc(do):
    """Đặt góc C (nhìn thẳng) sang độ chúc khác: càng lớn thì càng nhìn từ trên xuống, sàn sâu ra, vật lùn đi."""
    a, z = R2 * math.sin(math.radians(do)), math.cos(math.radians(do)) / math.cos(math.radians(30)); GOC['C'].update(y=lambda u, v: v * a, z=z, uv=lambda X, Y: (X / R2, Y / a), nhin=(0, 1, a / z))
def ghep(ds, ten):                       # ds: [(tên, ảnh)], xếp dọc
    from PIL import ImageFont
    chu = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30); T = Image.new('RGB', (FW, len(ds) * (FH + 56)), '#131c33'); d = ImageDraw.Draw(T)
    for i, (t, im) in enumerate(ds): d.text((16, i * (FH + 56) + 9), t, fill='#ffe9b0', font=chu); T.paste(im, (0, i * (FH + 56) + 56))
    T.save(f'{RA}/{ten}.png')
if __name__ == '__main__':
    rong = [(noise(W, H, a, b, k + 20, 3).astype(np.float32) - .5) for a, b, k in ((420, 230, 1), (110, 60, 2), (34, 20, 3))]; os.makedirs(RA, exist_ok=True)
    if os.environ.get('CHUC'):           # CHUC=35,45,55,65: chỉ góc thẳng, nhiều độ chúc
        ds = []
        for do in map(int, os.environ['CHUC'].split(',')): chuc(do); ds.append((f'{len(ds) + 1}  Nhìn thẳng, chúc xuống {do} độ', canh('C', rong)))
        ghep(ds, 'mau-goc-thang')
    else: ghep([(t, canh(k, rong)) for k, t in (('A', 'A  Đang dùng: nhìn chéo, chúc 30 độ'), ('B', 'B  Vẫn nhìn chéo, chúc xuống 40 độ'), ('C', 'C  Nhìn thẳng, chúc xuống 45 độ'))], 'mau-goc-nhin-abc')
