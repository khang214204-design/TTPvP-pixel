"""Clip thử gọi, bay, thu ba vật bay: hồ lô Đan tông, cuộn tranh Nho môn, đài sen Phật môn.
python3 goi_vat.py <ho-lo|cuon-tranh|dai-sen> <tệp ra> <ảnh nền>"""
import math
import random
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw
import bay_tren_vat
import di_map
import phi_kiem as pk
import tuy_bien as tb
import vat_bay as vb
from goi_kiem import BUI, CX, CY, F, FP, H, S, W, Man, dang, doan, muot, no, tron

X2 = CX + 90
NANG = (255, 240, 176)
VANG, TRANG, KHOI, MUC = (255, 226, 130), (255, 248, 214), ((214, 240, 214), (176, 220, 184), (240, 250, 236)), (40, 44, 60)


def bay(t, ten):
    return vb.CAO[ten] + 2 * math.sin(t * 3.2)


class ManVat(Man):
    def vat(s, im, x, y, k=1., goc=0., day=1., loa=0., tam=(104, 144), mau=(255, 255, 255)):
        """Dán vật bay: k là cỡ, day là độ bẹp theo chiều dọc, loa là độ loá trắng; tam trong khung nằm đúng (x, y)."""
        b = im.getbbox()
        if not b or k < .03:
            return
        f = im.crop(b)
        f = f.resize((max(2, round(f.width * k * (2 - day))), max(2, round(f.height * k * day))), Image.NEAREST if k > .75 else Image.BOX)
        dx, dy = ((b[0] + b[2]) / 2 - tam[0]) * k * (2 - day), ((b[1] + b[3]) / 2 - tam[1]) * k * day
        if goc:
            f = f.rotate(-goc, Image.NEAREST, expand=True)
            c, q = math.cos(math.radians(goc)), math.sin(math.radians(goc))
            dx, dy = dx * c - dy * q, dx * q + dy * c
        if k <= .75:
            f.putalpha(f.getchannel('A').point(lambda v: 255 if v > 110 else 0))
        if loa > 0:
            a = f.getchannel('A')
            f = Image.blend(f.convert('RGB'), Image.new('RGB', f.size, mau), min(1, loa)).convert('RGBA')
            f.putalpha(a)
        s.dan(f, x + dx - f.width / 2, y + dy - f.height / 2)

    def cum(s, x, y, r, mau, mo):
        """Cụm khói tròn hai sắc, cạnh rõ kiểu pixel."""
        if r < 1 or mo <= 0:
            return
        n = int(r * 2) + 4
        q = Image.new('RGBA', (n, n))
        d = ImageDraw.Draw(q)
        d.ellipse((1, 1, r * 2, r * 2), fill=(*(int(v * .8) for v in mau), int(235 * mo)))
        d.ellipse((1, 1, r * 1.72, r * 1.62), fill=(*mau, int(245 * mo)))
        s.dan(q, x - r, y - r)

    def khoi(s, ds, t, truoc=None):
        """ds: (sinh lúc, sống, x, y, vx, vy, cỡ đầu, cỡ cuối, màu, trước người)"""
        for t0, dai, x, y, vx, vy, r0, r1, mau, tr in ds:
            u = (t - t0) / dai
            if 0 <= u < 1 and (truoc is None or tr == truoc):
                e = 1 - (1 - u) ** 2
                s.cum(x + vx * e * dai, y + vy * e * dai, tron(r0, r1, e) * (1 - max(0, u - .6) / .4 * .7), mau, min(1, (1 - u) * 2.2))

    def toi_nen(s, k):
        """Trời sầm lại, chỉ tối phần nền đã vẽ."""
        if k > 0:
            s.im = Image.blend(s.im, Image.new('RGB', (W, H), (30, 24, 40)), k)
            s.d = ImageDraw.Draw(s.im)

    def hao(s, x, y, r, do, t, mau=VANG, tia=16):
        """Hào quang tròn sau người, tia xoay chậm; gọi trước khi vẽ người."""
        if do <= 0:
            return
        q = Image.new('RGBA', (W, H))
        d = ImageDraw.Draw(q)
        m = lambda k, c=mau: (*c, int(255 * do * k))
        for j in range(tia):
            a = j / tia * math.tau + t * .7
            L = r * (1.56 if j % 2 else 1.3)
            P = [(x + math.cos(a + e) * R, y + math.sin(a + e) * R) for e, R in ((-.07, r * 1.08), (0, L), (.07, r * 1.08))]
            d.polygon(P, fill=m(.85))
        d.ellipse((x - r, y - r, x + r, y + r), fill=m(.4), outline=m(1, TRANG), width=2)
        d.ellipse((x - r * .8, y - r * .8, x + r * .8, y + r * .8), fill=m(.62), outline=m(.8))
        s.dan(q, 0, 0)


def dang_vat(ten, ngoi=False):
    d = dict(toc_mau='huyen', mieng='') | di_map.NGUOI[ten]
    D = dang(ten)
    T = [(bay_tren_vat.ngoi if ngoi else pk.the)(h) for h in ('ngang', 'xuong', 'len')]
    if ten == 'phat-mon':  # hai tay chắp trước ngực
        for q in T[0]:
            q.update(near=(61, 64 + q['bob']), nel=(49, 72 + q['bob']), far=(63, 63 + q['bob']), fel=(60, 72 + q['bob']))
        for q in T[1]:
            q.update(tay=(4.6, 13, 20), phu=(4.6, 13, 24))
        D['chap'] = [tb.ve(d, False, dict(vk=None, tay=(4.6, 13, 20 + i * .5), phu=(4.6, 13, 24 + i * .5), sway=(-2, 2)[i], hem=1 + i, bob=0)).image() for i in range(2)]
    D['bay'], D['bay-xuong'], D['bay-len'] = ([(tb.ve_ngang(d, q) if h == 'ngang' else tb.ve(d, h == 'len', q)).image() for q in t] for h, t in zip(('ngang', 'xuong', 'len'), T))
    D['tung'] = [tb.ve(d, False, dict(vk=None, tay=(24, -6, 14), phu=(8, -13, 6), sway=3, hem=2, bob=0)).image()]
    return D


HL = [vb.ho_lo('ngang', i)[0] for i in range(8)]
CT = [vb.cuon('ngang', i)[0] for i in range(8)]
NHO = vb.cuon_nho()


def bay_ngang(M, D, t, x, ha, vat, t0, ten):
    """Đoạn đang bay, chung cho mọi vật: bóng, vật nhún theo người, người đứng trên."""
    v = t - t0
    cao = tron(ha, bay(t, ten), muot(doan(t, t0 + .1, t0 + .5))) - 9 * math.exp(-v * 7) * math.cos(v * 22)
    M.bong(x, CY, 1.05)
    M.vat(vat, x, CY - cao)
    M.nguoi(D['dap'][min(2, int(v * 14))] if v < .2 else D['bay'][int(t * 8) % 8], x, CY - cao)


def nhay_xuong(D, t, v, cao, het=.34, t0=3.):
    """Nhảy khỏi vật bay, xoay người rồi chạm đất: (hình, lật, độ cao)."""
    nh = tron(cao, 0, v) + math.sin(v * math.pi) * 24
    if v < 1:
        i = min(3, int(v * 4))
        return D[('nhay-ngang', 'nhay-len', 'nhay-ngang', 'nhay-xuong')[i]][0], i == 2, nh
    return D['ha'][min(2, int((t - t0 - het) * 10))], False, 0


def ho_lo(D, rd):
    """Hồ lô bên hông bay ra, vừa quay vừa lớn, rơi xuống đất nảy một cái, người nhảy lên, miệng phụt khói thuốc. Thu: hồ lô dựng lên hút hết khói rồi nhỏ lại bay về hông."""
    HONG, DAT = (CX + 12, CY - 38), CX + 26
    K, hat = [], no(rd, .2, *HONG, 12, 80, (190, 255, 200), dai=.35) + no(rd, .74, DAT, CY + 22, 18, 150, BUI, 60, .5, sang=False, co=4, len_=50) + no(rd, 1.34, CX, CY - 10, 22, 160, (200, 255, 206))
    x = lambda t: CX + 90 * muot(doan(t, 1.55, 2.75))
    for i in range(20):  # phụt mạnh lúc cất cánh
        K.append((1.3 + i * .012, rd.uniform(.6, 1.1), CX - 58, CY + rd.uniform(-24, -8), rd.uniform(-130, -30), rd.uniform(-30, 22), 5, rd.uniform(12, 20), KHOI[i % 3], i % 3 == 0))
    for i in range(60):  # khói theo sau lúc bay
        t0 = 1.56 + i * .026
        K.append((t0, .7, x(t0) - 60, CY - bay(t0, 'ho-lo') - 8 + rd.uniform(-3, 3), rd.uniform(-46, -10), rd.uniform(-10, 8), 4, rd.uniform(8, 13), KHOI[i % 3], False))
    HUT = [(3.3 + rd.random() * .55, rd.uniform(0, math.tau), rd.uniform(70, 130), KHOI[i % 3]) for i in range(46)]
    hat += no(rd, 4.36, X2 + 12, CY - 38, 18, 100, (200, 255, 206), dai=.4) + no(rd, 3.34, X2, CY, 10, 70, BUI, 0, .45, sang=False, co=3)

    def ve(t, M):
        if t < 1.3:
            nh = math.sin(doan(t, .96, 1.3) * math.pi * .74) * 46
            M.bong(CX, CY, 1 - nh / 160)
            u = doan(t, .2, .74)
            f = D['dung'][0] if t < .1 else D['chi'][int(t * 10) % 2] if t < .96 else D['nhay-ngang'][0]
            if t < .74:
                if u > 0:
                    px, py = tron(HONG[0], DAT, muot(u)), HONG[1] - math.sin(min(1, u * 1.08) * math.pi) * 96 + 44 * u ** 3
                    M.bong(DAT, CY + 12, .3 + .8 * u, u)
                    sau = u > .35
                    if sau:  # đang lớn thì ở sau người, khỏi che mặt
                        M.vat(HL[0], px, py, tron(.2, 1, muot(u)), 720 * u, 1, .5 * (1 - u), (112, 134))
                    M.nguoi(f, CX, CY - nh)
                    if not sau:
                        M.vat(HL[0], px, py, tron(.2, 1, muot(u)), 720 * u, 1, .5 * (1 - u), (112, 134))
                    M.vet([(tron(HONG[0], DAT, muot(max(0, u - .2 + i * .02))), HONG[1] - math.sin(min(1, max(0, u - .2 + i * .02) * 1.08) * math.pi) * 96) for i in range(11)], (150, 230, 160), 5, .8)
                else:
                    M.nguoi(f, CX, CY)
                M.loe(*HONG, 7, max(0, 1 - abs(t - .22) / .14), (210, 255, 214))
            else:  # chạm đất, bẹp xuống rồi nảy; hạ thấp hơn chân người để người nhảy lên
                v = t - .74
                bep = 1 - .26 * math.exp(-v * 9) * math.cos(v * 26)
                x0 = tron(DAT, CX + 8, muot(doan(t, .9, 1.2)))
                M.bong(x0, CY + 9, 1.25)
                M.vat(HL[int(t * 9) % 8], x0, CY + 12, 1, 0, bep, 0, (112, 156))
                M.nguoi(f, CX, CY - nh)
                M.vong(DAT, CY + 16, 110 * doan(t, .74, 1.05), .8 - doan(t, .74, 1.05), 3, (210, 230, 190))
        elif t < 3.:
            M.khoi(K, t, False)
            v = t - 1.3
            cao = tron(8, bay(t, 'ho-lo'), muot(doan(t, 1.42, 1.8))) - 8 * math.exp(-v * 7) * math.cos(v * 22)
            M.bong(x(t), CY, 1.15)
            M.vat(HL[int(t * 9) % 8], x(t), CY - cao, day=1 - .12 * math.exp(-v * 9) * math.cos(v * 24))
            M.nguoi(D['bay'][int(t * 8) % 8], x(t), CY - cao)
            M.khoi(K, t, True)
            M.vong(CX, CY - 8, 150 * doan(t, 1.3, 1.62), .8 * (1 - doan(t, 1.3, 1.62)), 3, (214, 255, 214))
        else:
            v = doan(t, 3., 3.34)
            f, lat, nh = nhay_xuong(D, t, v, 70)
            if t > 3.6:
                f = D['chi'][int(t * 10) % 2] if t < 4.34 else D['dung'][int(t * 6) % 6]
            M.bong(X2, CY, 1 - nh / 160)
            u, vao = muot(doan(t, 3.04, 3.34)), doan(t, 3.92, 4.36)
            hx, hy = tron(X2 + 8, X2 + 62, u), tron(CY - 54, CY - 62, u)
            if vao > 0:  # nhỏ lại, xoay về hông
                e = muot(vao)
                hx, hy = tron(X2 + 62, X2 + 12, e), tron(CY - 62, CY - 38, e) - math.sin(e * math.pi) * 34
            for t0, a, r, mau in HUT:  # khói xoáy vào miệng
                q = doan(t, t0, t0 + .42)
                if 0 < q < 1:
                    b, R = a + q * 3.6, r * (1 - q) ** 1.3
                    M.cum(X2 + 62 + math.cos(b) * R, CY - 112 + math.sin(b) * R * .6 - 10 * (1 - q), 9 * (1 - q) + 2, mau, min(1, q * 4))
            rung = math.sin(t * 60) * 3 if 3.4 < t < 3.92 else 0
            M.nguoi(f, X2, CY - nh, lat)
            if vao < 1:
                M.vat(HL[int(t * 9) % 8], hx, hy, tron(1, .18, muot(vao)), 90 * u + rung + 540 * vao, 1 + (.06 * math.sin(t * 40) if 3.4 < t < 3.92 else 0), .5 * vao, (112, 134))
            M.loe(X2 + 12, CY - 38, 8, max(0, 1 - abs(t - 4.38) / .16), (210, 255, 214))
            if 3.36 < t < 3.95:
                M.vong(X2 + 62, CY - 112, 34 * (1 - (t * 4 % 1)), .7, 2, (190, 255, 200))
        M.hat(hat, t)
        return 0
    return ve, 5.


def net_muc(M, P, day, mo):
    """Nét bút lông: mảnh ở đầu, đậm ở giữa, tưa ở cuối."""
    q = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(q)
    n = len(P)
    for i in range(1, n):
        u = i / n
        r = day * (.25 + .75 * math.sin(min(1, u * 1.15) * math.pi) ** .6)
        for e in (0, .5):
            x, y = tron(P[i - 1][0], P[i][0], e), tron(P[i - 1][1], P[i][1], e)
            d.ellipse((x - r, y - r * .7, x + r, y + r * .7), fill=(*MUC, int(235 * mo)))
        if u < .5 and i % 3:  # sợi lông bút khô
            d.line((P[i - 1][0], P[i - 1][1] + r * .2, P[i][0], P[i][1] + r * .2), fill=(0, 0, 0, 0))
    M.dan(q, 0, 0)


def cuon_tranh(D, rd):
    """Tung cuộn tranh lên, một nét mực vẽ vòng quanh người, núi mực hiện lên rồi tan vào cuộn tranh vừa trải ra dưới chân. Thu: tranh tự cuộn, bay về tay, để lại dấu ấn son."""
    TAY, TX2 = (CX - 34, CY - 66), X2 - 34
    hat = no(rd, .16, *TAY, 10, 80, (255, 240, 200), dai=.35) + no(rd, 1.32, CX, CY - 16, 18, 150, (220, 230, 250))
    for j in range(30):  # giọt mực bắn
        a = rd.uniform(0, math.tau)
        hat.append((1.3 + rd.random() * .06, rd.uniform(.35, .6), CX + math.cos(a) * 50, CY - 6 + math.sin(a) * 12, math.cos(a) * 130, math.sin(a) * 40 - rd.uniform(20, 90), 320, MUC, rd.uniform(1.6, 4), False))
    hat += no(rd, 4.1, TX2, CY - 68, 14, 90, (255, 240, 200), dai=.4) + no(rd, 3.34, X2, CY, 10, 70, BUI, 0, .45, sang=False, co=3)
    x = lambda t: CX + 90 * muot(doan(t, 1.6, 2.75))
    K = []
    for i in range(46):  # vệt mực loãng sau đuôi tranh
        t0 = 1.6 + i * .03
        K.append((t0, .8, x(t0) - 64, CY - bay(t0, 'cuon-tranh') + 24 + rd.uniform(-4, 4), rd.uniform(-40, -8), rd.uniform(-6, 8), 3.4, rd.uniform(7, 11), ((104, 112, 130), (76, 84, 102), (150, 158, 172))[i % 3], False))
    NUI = [[(-112, 0), (-92, -34), (-78, -26), (-60, -66), (-44, -40), (-24, -84), (-6, -58), (18, -100), (38, -56), (56, -74), (78, -30), (92, -40), (112, 0)],
           [(-104, 0), (-84, -20), (-66, -40), (-50, -22), (-30, -48), (-8, -24), (20, -54), (44, -26), (66, -44), (88, -16), (104, 0)]]

    def nui(M, t):
        k, tan = muot(doan(t, .4, .78)), doan(t, .98, 1.3)
        if k <= 0 or tan >= 1:
            return
        q = Image.new('RGBA', (W, H))
        d = ImageDraw.Draw(q)
        for l, (P, mau) in enumerate(zip(NUI, ((128, 138, 152), (72, 80, 98)))):
            e = muot(min(1, k * 1.3 - l * .2)) if k * 1.3 > l * .2 else 0
            Q = [(CX + a * (1 - tan * .5), CY + 4 + b * e * (1 - tan)) for a, b in P]
            d.polygon(Q, fill=(*mau, int(205 * (1 - tan * .6))))
            d.line(Q[1:-1], fill=(*MUC, int(240 * (1 - tan))), width=2)
        a = np.asarray(q).copy()  # chân núi tan trong sương
        a[..., 3] = (a[..., 3] * np.clip((CY - 2 - np.arange(H)) / 40, 0, 1)[:, None]).astype(np.uint8)
        q = Image.fromarray(a)
        d = ImageDraw.Draw(q)
        if tan < .5:
            d.ellipse((CX + 44, CY - 122, CX + 66, CY - 100), fill=(206, 70, 58, int(230 * k * (1 - tan * 2))))
        M.dan(q, 0, 0)

    def ve(t, M):
        if t < 1.3:
            nh = math.sin(doan(t, .96, 1.3) * math.pi * .74) * 46
            nui(M, t)
            M.bong(CX, CY, 1 - nh / 160)
            f = D['dung'][0] if t < .1 else D['tung'][0] if t < .44 else D['chi'][int(t * 10) % 2] if t < .96 else D['nhay-ngang'][0]
            v = doan(t, .28, .9)  # nét mực lượn quanh, nửa sau người rồi nửa trước
            P = [(CX + math.cos(-math.pi * .5 + b) * 66, CY - 26 + math.sin(-math.pi * .5 + b) * 26 - 18 * (1 - b / 7)) for b in (i / 40 * 6.9 * muot(v) for i in range(41))]
            mo = 1 - doan(t, .9, 1.16)
            chia = [i for i, (a, b) in enumerate(P) if b > CY - 40]
            c = chia[0] if chia else 41
            if v > 0 and mo > 0:
                net_muc(M, P, 6, mo) if c > 40 else net_muc(M, P, 5, mo * .75)
            tr = muot(doan(t, .92, 1.24))
            if tr > 0:
                M.vat(vb.cuon('ngang', int(t * 9) % 8, max(.06, tr))[0], CX, CY + 2)
            M.nguoi(f, CX, CY - nh)
            if v > 0 and mo > 0 and c < 39:
                net_muc(M, [p for p in P[c:] if p[1] > CY - 42], 6.5, mo)
            u = doan(t, .16, .92)
            if 0 < u < 1:  # cuộn tranh nhỏ bay lên, xoay, rơi xuống đầu sau chỗ sẽ trải
                e = muot(u)
                px, py = tron(TAY[0], CX - 64, e), tron(TAY[1], CY, e ** 2) - math.sin(e * math.pi) * 62
                M.vat(NHO, px, py, tron(.4, .9, e), 900 * e, tam=(104, 146), loa=.6 * (1 - u), mau=TRANG)
            M.loe(*TAY, 7, max(0, 1 - abs(t - .18) / .13), TRANG)
        elif t < 3.:
            M.khoi(K, t)
            bay_ngang(M, D, t, x(t), 2, CT[int(t * 9) % 8], 1.3, 'cuon-tranh')
            M.vong(CX, CY + 4, 140 * doan(t, 1.3, 1.62), .7 * (1 - doan(t, 1.3, 1.62)), 3, (200, 214, 240))
        else:
            v = doan(t, 3., 3.34)
            f, lat, nh = nhay_xuong(D, t, v, 48)
            if t > 3.6:
                f = D['tung'][0] if t < 4.3 else D['dung'][int(t * 6) % 6]
            son = muot(doan(t, 4.08, 4.16)) * (1 - doan(t, 4.5, 4.95))  # dấu ấn son dưới đất
            if son > 0:
                q = Image.new('RGBA', (92, 46))
                d = ImageDraw.Draw(q)
                P4 = lambda r: [(46, 23 - r * .5), (46 + r, 23), (46, 23 + r * .5), (46 - r, 23)]
                d.polygon(P4(44), fill=(196, 44, 40, int(230 * son)))
                d.polygon(P4(37), outline=(255, 226, 206, int(255 * son)))
                for a, b in (((24, 20), (42, 11)), ((30, 26), (52, 15)), ((40, 32), (66, 19)), ((50, 36), (72, 25)), ((36, 15), (58, 30))):
                    d.line((*a, *b), fill=(255, 226, 206, int(255 * son)), width=2)
                M.dan(q, X2 - 46, CY - 21)
            M.bong(X2, CY, 1 - nh / 160)
            tu = muot(doan(t, 3.16, 3.62))
            ve_ = doan(t, 3.62, 4.1)
            lui = lambda: M.vat(vb.cuon('ngang', int(t * 9) % 8, 1, min(.94, tu))[0], X2, CY - 48 + 24 * v)
            if ve_ == 0:
                lui()
            M.nguoi(f, X2, CY - nh, lat)
            if 0 < ve_ < 1:
                e = muot(ve_)
                M.vat(NHO, tron(X2 + 66, TX2, e), tron(CY - 22, CY - 68, e) - math.sin(e * math.pi) * 44, tron(.95, .36, e), 90 - 810 * e, tam=(104, 146), loa=.5 * e, mau=TRANG)
            M.loe(TX2, CY - 68, 7, max(0, 1 - abs(t - 4.12) / .15), TRANG)
        M.hat(hat, t)
        return 0
    return ve, 5.


SEN = {k: vb.sen(k / 24) for k in range(24)} | {24: vb.SEN[1.0]}


def dai_sen(D, rd):
    """Vòng Phật quang hiện dưới chân, búp sen mọc lên bọc kín người, rồi nở từng cánh, hào quang bừng sau lưng. Thu: cánh sen khép lại, búp thu nhỏ thành đốm sáng, người đứng chắp tay."""
    hat = []
    for i in range(40):
        a = rd.uniform(0, math.tau)
        hat.append((.1 + rd.random() * .8, .8, CX + math.cos(a) * 60, CY + math.sin(a) * 24, 0, -rd.uniform(40, 100), 0, VANG if i % 2 else TRANG, 2, True))
    hat += no(rd, .98, CX, CY - 50, 46, 210, VANG, dai=.7, det=.8) + no(rd, 4.0, X2, CY - 44, 40, 170, VANG, dai=.6, det=.9)
    x = lambda t: CX + 90 * muot(doan(t, 1.75, 2.8))
    for i in range(30):  # đốm sáng rơi lại phía sau lúc bay
        t0 = 1.75 + i * .04
        hat.append((t0, .8, x(t0) + rd.uniform(-50, 30), CY - 36 + rd.uniform(-6, 12), rd.uniform(-20, 0), rd.uniform(4, 26), 0, VANG if i % 2 else TRANG, 2, True))
    CANH = [(rd.uniform(0, .25), rd.uniform(0, math.tau), rd.uniform(30, 90), rd.uniform(3, 7)) for _ in range(12)]

    def dat(M, mo, x, y, k, f, fy, lat=False, i=0, loa=0., cat=None):
        s, tr = SEN[max(0, min(24, round(mo * 24)))] if mo < 1 else vb.dai_sen('ngang', i)
        if cat is not None:  # búp mọc từ đất lên: phần dưới mặt đất chưa thấy
            s, tr = (q.crop((0, 0, 208, max(1, cat))) for q in (s, tr))
        M.vat(s, x, y, k, 0, 1, loa, mau=NANG)
        M.nguoi(f, x, fy, lat)
        M.vat(tr, x, y, k, 0, 1, loa, mau=NANG)

    def ve(t, M):
        toi = .3 * muot(doan(t, .05, .4)) * (1 - muot(doan(t, 1.1, 1.6))) + .2 * muot(doan(t, 3.4, 3.7)) * (1 - muot(doan(t, 4., 4.4)))
        M.toi_nen(toi)
        if t < 3.:
            v = muot(doan(t, .1, .4)) * (1 - doan(t, 1.1, 1.4))
            for r, m in ((66, 1), (56, .6), (28, .7)):
                M.vong(CX, CY + 6, r * (.5 + .5 * v), v * m, 2, VANG)
            for j in range(8):
                a = j / 8 * math.tau + t * 1.6
                M.vong(CX + math.cos(a) * 46, CY + 6 + math.sin(a) * 46 * .42, 8, v * .8, 1, TRANG)
            moc, no_ = muot(doan(t, .22, .74)), doan(t, .92, 1.36)
            cao = bay(t, 'dai-sen') * muot(doan(t, 1.05, 1.6))
            M.bong(x(t), CY, 1.1)
            hq = muot(doan(t, .96, 1.2)) * (1 - doan(t, 1.9, 2.4))
            M.hao(x(t), CY - cao - 66, 40 + 6 * (1 - muot(doan(t, .96, 1.3))), hq, t)
            f = D['dung'][0] if t < .08 else D['chap'][int(t * 7) % 2] if t < 1.3 else D['bay'][int(t * 8) % 8]
            if moc <= 0:
                M.nguoi(f, CX, CY)
            else:
                xuong = 130 * (1 - moc)
                dat(M, muot(no_), x(t), CY - cao + xuong, 1, f, CY - cao, i=int(t * 9) % 8, loa=.55 * (1 - doan(t, .7, 1.05)), cat=None if moc >= 1 else round(170 - xuong))
            M.vong(CX, CY - 10, 190 * doan(t, .96, 1.36), .9 * (1 - doan(t, .96, 1.36)), 4, VANG)
        else:
            ha = muot(doan(t, 3., 3.3))
            cao, kh, thu = 50 * (1 - ha), muot(doan(t, 3.22, 3.62)), muot(doan(t, 3.74, 4.0))
            M.bong(X2, CY, 1.1)
            f = D['bay'][int(t * 8) % 8] if t < 3.3 else D['chap'][int(t * 5) % 2] if t < 4.7 else D['dung'][int(t * 6) % 6]
            if thu < 1:
                if thu > 0:  # búp thu nhỏ quanh ngực, người hiện ra trong ánh sáng
                    M.nguoi(f, X2, CY)
                    for q in SEN[0]:
                        M.vat(q, X2, CY - 50 * thu, 1 - .93 * thu, 0, 1, .3 + .7 * thu, mau=NANG)
                else:
                    dat(M, 1 - kh, X2, CY - cao, 1, f, CY - cao, i=int(t * 9) % 8, loa=.5 * doan(t, 3.55, 3.74))
            else:
                M.hao(X2, CY - 66, 38, 1 - doan(t, 4., 4.5), t)
                M.nguoi(f, X2, CY)
                for d0, a, r, c in CANH:  # vài cánh sen rơi
                    u = doan(t, 4. + d0, 4.85 + d0)
                    if 0 < u < 1:
                        px, py = X2 + math.cos(a) * r * (1 - (1 - u) ** 2) + math.sin(u * 9 + a) * 5, CY - 56 + math.sin(a) * 24 + 52 * u * u
                        g = Image.new('RGBA', (14, 14))
                        ImageDraw.Draw(g).ellipse((1, 7 - c * .5 * abs(math.cos(u * 8 + a)) - 1, 12, 8 + c * .3), fill=(250, 200, 110, int(255 * (1 - u * .8))), outline=(190, 104, 60, int(255 * (1 - u * .8))))
                        M.dan(g, px, py)
            M.vong(X2, CY - 40, 130 * doan(t, 4., 4.35), .9 * (1 - doan(t, 4., 4.35)), 3, VANG)
            M.loe(X2, CY - 48, 14, max(0, 1 - abs(t - 4.) / .14), TRANG)
        M.hat(hat, t)
        return 0
    return ve, 5.


VAT = {'ho-lo': (ho_lo, 'dan-tong', 'Đan tông: hồ lô'), 'cuon-tranh': (cuon_tranh, 'nho-mon', 'Nho môn: cuộn tranh'), 'dai-sen': (dai_sen, 'phat-mon', 'Phật môn: đài sen')}


def ba_huong(D, ten):
    """Đoạn cuối: đang bay nhìn từ trước, từ bên, từ lưng."""
    def ve(t, M):
        i, k = int(t * 9) % 8, int(t * 8) % 8
        for x, h in ((100, 'xuong'), (240, 'ngang'), (386, 'len')):
            y = 224 - bay(t, ten)
            M.bong(x, 224, 1.05)
            a, b = vb.VAT[ten](h, i)
            M.vat(a, x, y)
            M.nguoi(D['bay' if h == 'ngang' else 'bay-' + h][k], x, y)
            if b:
                M.vat(b, x, y)
        return 0
    return ve, 2.4


def cao_thap(D, ten, nen):
    """Bay thấp rồi bay cao: bóng dưới đất nhỏ và nhạt dần, mây mỏng trôi ngang dưới chân, linh lực vơi nhanh hơn."""
    rd = random.Random(3)
    MAY = [(rd.uniform(0, 900), rd.uniform(150, 262), rd.uniform(.8, 1.5), [(rd.uniform(-40, 40), rd.uniform(-5, 5), rd.uniform(8, 17)) for _ in range(8)]) for _ in range(7)]
    lc = [1.]  # linh lực còn lại theo từng khung
    muc = lambda t: muot(doan(t, 2., 3.)) * (1 - muot(doan(t, 5.4, 6.4)))
    for i in range(int(7 * FP) + 2):
        lc.append(lc[-1] - (.03 + .17 * muc(i / FP)) / FP)

    def nen_t(t):
        x, y = 560 + 150 * t, 800 - 36 * muc(t)
        return nen.crop((round(x), round(y), round(x) + W, round(y) + H))

    def ve(t, M):
        u = muc(t)
        y, dat = tron(182, 140, u), tron(226, 256, u)
        M.bong(240, dat, tron(1.15, .7, u))
        if u > .05:
            q = Image.new('RGBA', (W, H))
            d = ImageDraw.Draw(q)
            for mx, my, k, ds in MAY:
                px = (mx - t * 230 * k) % 900 - 160
                for a, b, r in ds:
                    d.ellipse((px + (a - r) * k, my + b - r * .5 * k, px + (a + r) * k, my + b + r * .5 * k), fill=(240, 246, 250, int(120 * u)))
            M.dan(q, 0, 0)
        y += 2 * math.sin(t * 3.2)
        for j in range(14):
            v = (t * 2.2 + j / 14) % 1
            M.cum(180 - v * 90, y - 10 + math.sin(j * 2.4 + t) * 9 * v, 4 + 8 * v, KHOI[j % 3], 1 - v)
        a, b = vb.VAT[ten]('ngang', int(t * 9) % 8)
        M.vat(a, 240, y)
        M.nguoi(D['bay'][int(t * 8) % 8], 240, y)
        if b:
            M.vat(b, 240, y)
        c = lc[int(t * FP)]
        M.d.rectangle((179, 27, 301, 35), fill=(34, 28, 32))
        M.d.rectangle((180, 28, 300, 34), fill=(62, 58, 74))
        M.d.rectangle((180, 28, 180 + 120 * c, 34), fill=(96, 190, 236))
        M.d.line((180, 29, 180 + 120 * c, 29), fill=(190, 234, 255))
        return 0
    return nen_t, ve, 7.


if __name__ == '__main__':
    ten, ra, nen = sys.argv[1:4]
    ham, ai, chu = VAT[ten]
    TO = Image.open(nen).convert('RGB')
    NEN = TO.crop((1010, 790, 1010 + W, 790 + H))
    D = dang_vat(ai, ten in vb.NGOI)
    ve, dai = ham(D, random.Random(7))
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W * S}x{H * S}', '-r', str(FP), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', ra], stdin=subprocess.PIPE)
    anh = []
    for ham_, dai_, cham, duoi in ((ve, dai, 1, ''), (ve, dai, 2, ' (chậm)'), (*ba_huong(D, ten), 1, ', nhìn ba hướng'), *([(cao_thap(D, ten, TO), 7., 1, '')] if ten in vb.NGOI else [])):
        for i in range(int(dai_ * FP * cham)):
            t = i / FP / cham
            if isinstance(ham_, tuple):  # đoạn bay thấp, bay cao: máy quay chạy theo người
                M = ManVat(ham_[0](t))
                im, loi = M.xong(ham_[1](t, M)), 'Bay cao: tốn nhiều linh lực' if 2.5 < t < 5.9 else 'Bay thấp: tốn ít linh lực'
            else:
                M = ManVat(NEN)
                im, loi = M.xong(ham_(t, M)), chu + duoi + (', lúc thu' if t >= 3 else '')
            im = im.resize((W * S, H * S), 0)
            ImageDraw.Draw(im).text((W * S // 2, 44), loi, font=F, fill='#fff', anchor='mm', stroke_width=5, stroke_fill='#2b2320')
            if cham == 1 and i % 5 == 0:
                anh.append(im.resize((W, H), Image.BOX))
            p.stdin.write(im.tobytes())
    p.stdin.close()
    assert p.wait() == 0
    T = Image.new('RGB', (W * 5, H * ((len(anh) + 4) // 5)))
    for i, im in enumerate(anh):
        T.paste(im, (i % 5 * W, i // 5 * H))
    T.save(ra[:-4] + '.png')
