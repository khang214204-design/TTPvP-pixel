"""Đồ thêm cho Ruộng bậc thang (28/12/2026): chòi canh, bù nhìn, giá nông cụ, bó lúa dựng, vịt."""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../lang/ma-ve')]
from nha_ruong import *
from nha_cheo import *
from do_lang import dong_rom
from nha_lang import xe_bao


def choi_canh(cao=132):
    """Chòi canh ruộng: bốn chân gỗ cao, sàn ván, lan can thấp, mái rơm, thang gỗ phía trước."""
    a, b = 50, 44; k = Khoi(330, 460, None, 380); g = lambda s: vl('go', GO, s, doc=1)
    for u in (-a, a):
        for v in (-b, b): k.hop(u - 6, v - 6, 0, u + 6, v + 6, cao, g(.50))
    for v in (-b, b): k.thanh((-a, v, 24), (a, v, cao - 14), 5, 7, vl('go', GO, .46))
    k.thanh((a, -b, 24), (a, b, cao - 14), 5, 7, vl('go', GO, .42)); k.hop(-a - 12, -b - 12, cao, a + 12, b + 12, cao + 9, vl('van', GOTR, .62, p=14, doc=1))
    for u in (-a, a):
        for v in (-b, b): k.hop(u - 5, v - 5, cao + 9, u + 5, v + 5, cao + 84, g(.60))
    for z in (24, 38): k.thanh((-a, -b, cao + z), (a, -b, cao + z), 5, 6, vl('go', GO, .56)); k.thanh((a, -b, cao + z), (a, b, cao + z), 5, 6, vl('go', GO, .60)); k.thanh((-a, -b, cao + z), (-a, b, cao + z), 5, 6, vl('go', GO, .5))
    k.thanh((14, b, cao + 38), (a, b, cao + 38), 5, 6, vl('go', GO, .62))
    for u in (-34, -6): k.thanh((u, b + 50, 0), (u, b + 12, cao + 16), 5, 6, vl('go', GO, .62))
    for i in range(1, 8): t = i / 8; k.thanh((-34, b + 50 - 38 * t, (cao + 10) * t), (-6, b + 50 - 38 * t, (cao + 10) * t), 5, 4, vl('go', GO, .74))
    mai_cong(k, -a, -b, a, b, cao + 78, (b + 26) * 1.15, 26, vl('rom', TRANH, .56), 'u', rg=1, nhac=0, vach=vl('rom', TRANH, .36), bo=TRANH, dau=False); treo(k, (-a - 2, b + 18, cao + 66), 'vang', .8)
    k.sat = [hv(u - 7, v - 7, u + 7, v + 7) for u in (-a, a) for v in (-b, b)]; return k


def bu_nhin(sd=0):
    """Bù nhìn rơm: cọc tre, tay ngang, áo vải cũ, nón lá. Gốc giữa chân."""
    s = Sprite(104, 138); c = 52; ao = VAI[('xanh', 'cam', 'luc', 'do')[sd % 4]]; n = 3 if sd % 2 else -3
    s.part(s.stroke([(c, 132), (c, 40)], 6, 5), GO, VIEN); s.part(s.stroke([(12, 64 + n), (92, 64 - n)], 5, 5), GO, VIEN)
    for x, y in ((12, 64 + n), (92, 64 - n)):
        for d in (-7, -2, 3, 8): s.fill(s.stroke([(x, y), (x + (d * .3) + (-8 if x < c else 8), y + d)], 2.4, 1.2), TRANH[4 if d % 2 else 3])
    s.part(s.poly([(c - 18, 56), (c + 18, 56), (c + 23, 98), (c + 11, 104), (c + 2, 98), (c - 9, 105), (c - 22, 97)]), ao, VIEN, base=.56, vol=1.6, tex=(noise(104, 138, 5, 12, sd, 2) - .5) * .5)
    for d in (-1, 1): s.part(s.poly([(c + d * 14, 56), (c + d * 34, 58 - d * n * .8), (c + d * 34, 74 - d * n * .8), (c + d * 15, 74)]), ao, VIEN, base=.50, vol=1.4)
    s.fill(s.stroke([(c - 20, 82), (c + 20, 82)], 4), GO[1]); s.part(s.ell(c, 42, 13, 13), TRANH, VIEN, base=.72, vol=1.6)
    for d in (-5, 5): s.fill(s.ell(c + d, 43, 1.8, 2.2), VIEN)
    s.fill(s.stroke([(c - 4, 49), (c + 4, 49)], 1.8), VIEN); s.part(s.poly([(c - 30, 38), (c, 12), (c + 30, 38), (c, 44)]), GOTR, VIEN, base=.62, vol=1.8, tex=(noise(104, 138, 3, 9, 7, 2) - .5) * .6)
    return xong(s, (c, 130))


def nong_cu():
    """Giá tre dựng cuốc, cào, xẻng."""
    s = Sprite(120, 120); s.part(s.stroke([(14, 112), (18, 46)], 6, 5), GO, VIEN); s.part(s.stroke([(104, 112), (100, 46)], 6, 5), GO, VIEN); s.part(s.stroke([(10, 58), (108, 58)], 6, 6), GO, VIEN, base=.6)
    for x, d in ((34, -4), (58, 2), (82, 5)): s.part(s.stroke([(x, 112), (x + d, 16)], 5, 4), GOTR, VIEN, base=.6)
    s.part(s.poly([(18, 14), (40, 10), (42, 18), (20, 24)]), DA, VIEN, base=.62); s.part(s.stroke([(46, 18), (76, 18)], 6, 6), GO, VIEN)
    for x in (47, 54, 61, 68, 75): s.fill(s.stroke([(x, 18), (x, 29)], 3.4, 2), VIEN); s.fill(s.stroke([(x, 18), (x, 27)], 1.6, 1), DA[4])
    s.part(s.poly([(79, 4), (97, 4), (98, 20), (88, 30), (78, 20)]), DA, VIEN, base=.6, vol=1.4); return xong(s, (59, 108))


def bo_lua(sd=0):
    """Ba bó lúa dựng chụm vào nhau trên ruộng đã gặt."""
    s = Sprite(76, 72); r = np.random.default_rng(sd)
    for x in (20, 54, 37):
        s.part(s.poly([(x - 13, 66), (x - 5, 38), (x - 13, 18), (x, 10), (x + 13, 18), (x + 5, 38), (x + 13, 66)]), TRANH, VIEN, base=.6, vol=1.8, tex=(noise(76, 72, 2.2, 20, sd + x, 2) - .5) * .9); s.fill(s.stroke([(x - 6, 39), (x + 6, 39)], 4), GO[1])
        for _ in range(7): a = r.uniform(-12, 12); s.fill(s.stroke([(x + a * .5, 18), (x + a, 8 + abs(a) * .5)], 2.4, 1.6), TRANH[int(r.integers(4, 6))])
    return xong(s, (37, 64))


def vit(k=0, lat=False):
    """Vịt bơi trên ruộng nước, chỉ thấy phần nổi."""
    s = Sprite(34, 28); q = ramp('#b8a994', '#dccfb8', '#f3ead6', '#fffaf0') if k % 3 else ramp('#5a4030', '#7d5a3e', '#a27a54', '#c69c70'); s.part(s.ell(15, 18, 11, 6), q, VIEN, base=.6, vol=1.6); s.part(s.stroke([(23, 16), (25, 9)], 6, 6), q if k % 3 else ramp('#22483a', '#2f6a50', '#4a9068'), VIEN, base=.66); s.fill(s.poly([(28, 7), (33, 9), (28, 11)]), '#e8a03a'); s.fill(s.ell(26, 7.5, 1, 1), VIEN); s.fill(s.stroke([(4, 24), (28, 24)], 2), '#c9eeea')
    im, g = xong(s, (15, 24))
    if lat: a = im.transpose(0); a.sang = None; a.den = []; a.khoi = []; im = a
    return im, g


if __name__ == '__main__':
    q = Image.new('RGBA', (1300, 460), '#5f8a4c'); X = 10
    for g in (choi_canh().ve(), bu_nhin(0)[0], bu_nhin(1)[0], bu_nhin(3)[0], nong_cu()[0], bo_lua()[0], vit()[0], vit(1)[0], dong_rom()[0]): g = g.crop(g.getbbox()); q.alpha_composite(g, (X, 440 - g.height)); X += g.width + 16
    q.convert('RGB').save('/tmp/cheo/dr.png')
