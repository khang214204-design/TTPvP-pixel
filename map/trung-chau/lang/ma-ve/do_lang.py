"""Đồ thêm cho rìa Làng (28/12/2026): đống rơm, miếu thổ địa, cầu gỗ."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../ruong-bac-thang/ma-ve')]
from nha_cheo import *
from nha_ruong import cau_go


def dong_rom(w=130, h=120, sd=0):
    """Đống rơm tròn chất quanh cọc tre. Gốc giữa chân."""
    s = Sprite(w, h); r = np.random.default_rng(sd); c = w / 2; b = h - 8; x, y = grid(w, h); soi = noise(w, h, 2.4, 26, sd + 1, 2) - .5
    s.part(s.stroke([(c, 20), (c + 1, 4)], 5, 4), GO, VIEN); P = [(c - w * .43, b - 4), (c - w * .45, b - h * .26), (c - w * .33, b - h * .56), (c - 7, 17), (c + 7, 17), (c + w * .34, b - h * .55), (c + w * .45, b - h * .25), (c + w * .43, b - 4), (c, b + 5)]
    lop = np.mod(y + 5 * np.cos((x - c) / w * 3) + soi * 9, 22) / 22; m = s.poly(P); s.part(m, TRANH, VIEN, base=.52, vol=2.2, round_=9, tex=soi * .8 + (lop - .5) * .22 - np.where(lop < .12, .16, 0))
    for _ in range(26): a, q = r.uniform(-.44, .44) * w + c, b + r.uniform(-7, 5); s.fill(s.stroke([(a - 5, q), (a + r.uniform(-3, 8), q + r.uniform(-4, 3))], 2, 1.2), TRANH[int(r.integers(2, 6))])
    return xong(s, (c, b - 4))


def mieu():
    """Miếu thổ địa: bệ đá, am gỗ sơn đỏ mái ngói, trong có bài vị sáng đèn, trước có bát hương."""
    a, b, z = 46, 38, 26; k = Khoi(360, 330, None, 262)
    k.hop(-a - 26, -b - 22, 0, a + 26, b + 34, 14, vl('gach', TUONG_DA, .55, h=8, l=34)); k.hop(-a - 10, -b - 10, 14, a + 10, b + 12, z, vl('gach', TUONG_DA, .66, h=12, l=30))
    k.hop(-a, -b, z, a, b - 26, z + 74, vl('phang', SON, .34)); k.hop(-a + 14, b - 27, z + 12, a - 14, b - 25, z + 62, vl('phang', VAI['cam'], .82)); k.hop(-9, b - 25, z + 16, 9, b - 21, z + 50, vl('phang', SON, .55))
    for u in (-a, a):
        for v in (-b, b): k.hop(u - 5, v - 5, z, u + 5, v + 5, z + 80, vl('phang', SON, .62))
    k.thanh((-a, b, z + 72), (a, b, z + 72), 6, 9, vl('phang', SON, .7)); mai_cong(k, -a, -b, a, b, z + 74, (b + 24) * 1.2, 24, mai('xanh'), 'u', rg=1, nhac=8, vach=vl('vua', VOI, .60), bo=DA, dau=True)
    k.hop(-12, b + 16, 14, 12, b + 30, 28, vl('phang', DA, .62)); treo(k, (-a + 2, b + 18, z + 62), 'do', .8); treo(k, (a - 2, b + 18, z + 62), 'do', .8)
    k.sat = [hv(-a - 26, -b - 22, a + 26, b + 34)]; return k


if __name__ == '__main__':
    q = Image.new('RGBA', (1100, 420), '#5f8a4c'); X = 10
    for g in (dong_rom()[0], dong_rom(96, 88, 3)[0], mieu().ve(), nha_nho(96, 70, 'xam', cao=112).ve()): g = g.crop(g.getbbox()); q.alpha_composite(g, (X, 400 - g.height)); X += g.width + 20
    q.convert('RGB').save('/tmp/cheo/dl.png')
