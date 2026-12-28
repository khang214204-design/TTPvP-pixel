"""Nền Kiếm tông góc chéo: các sân đá kê trên sườn núi, vách đá dưới mép sân, bậc thang, hố Kiếm trủng, suối. Gốc (u, v) ở giữa sân luyện kiếm.
Bố cục đo từ ảnh mẫu anh-goc/ngay.webp (nhân 2,45). Chạy: python3 nen_kiem.py -> ra/nen0.png, ra/nhieu.npz, ra/mat.npz (dùng cho kiem.py)"""
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), p) for p in ('../../bo-ve', '../../hang-linh-thach/ma-ve')]
import nen_cheo
from nen_cheo import *
from nen_hang import o_da
W, H, CX, CY = 4096, 2304, 1816, 1336
nen_cheo.LAT = LAT = ramp('#5b5566', '#777083', '#948c9b', '#aca5ae', '#c2bbc0', '#d5cfd0', '#e7e2df')
NUI = ramp('#1e1f38', '#2d3052', '#40456c', '#575e86', '#7279a0', '#959cba', '#bcc3d4'); CAT = ramp('#8a6440', '#a97f51', '#c49a66', '#d8b37c', '#e6c893', '#f1dbae'); TRUNG = ramp('#2c2542', '#3e3459', '#534672', '#6a5b8a', '#8475a0', '#a597ba'); CO_NUI = ramp('#1c3f38', '#28563c', '#3a7140', '#558d46', '#7aaa50', '#a5c65e')
R_SAN, R_VIEN, R_HO = 350, 392, 292; TC = (1060, -260)              # sân luyện kiếm, vành đá, Kiếm trủng
# sân đá: tên: (u0, v0, u1, v1, bề cao vách dưới mép)
SAN = dict(dien=(-400, -1860, 380, -1000, 140), detu=(-1540, -640, -850, 100, 124), ren=(-770, 330, -270, 810, 86), dong=(600, -1420, 880, -1050, 96), tay=(250, -800, 560, -480, 66), nam=(480, 230, 830, 570, 96))
# bậc thang: (u0, v0, u1, v1, chạy theo)
BAC = [(-88, -1000, 88, -640, 'v'), (-850, -130, -640, 20, 'u'), (-270, 540, -100, 680, 'u'), (380, -1290, 600, -1160, 'u'), (385, -88, 700, 88, 'u'), (640, -1050, 750, -900, 'v'), (706, 130, 812, 230, 'v'), (800, -170, 900, 20, 'u')]
DUONG = [(-100, 380, 100, 1900, 'v'), (-88, -640, 88, -380, 'v'), (-640, -130, -385, 20, 'u'), (700, -170, 800, 88, 'u'), (706, 40, 812, 130, 'v'), (640, -900, 750, -700, 'v'), (560, -760, 750, -650, 'u'), (88, -640, 250, -540, 'u'), (-215, 1110, -100, 1270, 'u')]
THAC = [(1800, 176, 1868, 176, 330), (1826, 506, 1922, 506, 268)]   # thác: mép trên (x0, y0)-(x1, y1), cao
AO = (1876, 838, 175, 66)                                           # ao dưới thác: tâm, bán kính ngang dọc


if __name__ == '__main__':
    n = Nen(W, H, CX, CY, 77); u, v = n.u, n.v; y, x = np.mgrid[:H, :W].astype(np.float32); r0 = np.hypot(u, v); rt = np.hypot(u - TC[0], v - TC[1]); lan = n.n3 * 10 + n.n4 * 4
    hop = lambda q: n.chu_nhat(*q[:4])
    # ---- sườn núi: cỏ xen đá
    n.to(CO_NUI, .44 + n.n1 * .5 + n.n2 * .5 + n.n3 * .42 + n.n4 * .34, np.ones((H, W), bool)); e, id_, hx, hy = o_da((x + n.n3 * 30) / 74, (y + n.n3 * 24) / 52, 41, .8); da_ = (n.n1 * .9 + n.n2 * .8 + n.n3 * .3 > .17); n.to(NUI, .46 + (id_ - .5) * .3 + (hx - hy) * .34 + n.n4 * .2, da_); n.px[da_ & (e < .07)] = NUI[0]
    # ---- mặt đi được
    S = np.zeros((H, W), bool); CAO = np.zeros((H, W), np.float32)
    for q in SAN.values(): m = hop(q) < 0; S |= m; CAO[m] = q[4]
    bac = np.zeros((H, W), bool); duong = bac.copy()
    for q in BAC: bac |= hop(q) < 0
    for q in DUONG: duong |= hop(q) < 0
    vanh, trung = r0 < R_VIEN, rt < R_HO + lan; trung &= ~(bac | (hop(DUONG[3]) < 0)); F = S | bac | duong | vanh | trung
    # ---- vách đá dưới mép sân: mỗi điểm tìm mép sân ngay bên trên, xa không quá bề cao của sân đó
    c, h = np.full(W, 9999.), np.zeros(W); T = np.zeros((H, W), np.float32); B = T.copy()
    thap = bac | duong | vanh; tx = np.where(thap, 16., 0)
    for j in range(H): m = F[j] & ~trung[j]; c = np.where(m, 0, c + 1); h = np.where(S[j], CAO[j], np.where(m, tx[j], h)); T[j] = c; B[j] = h
    B = B * (1 + np.where(B > 40, n.n2 * .5 + n.n3 * .2, 0)); vach = ~F & (T <= B); t = np.clip(T / np.maximum(B, 1), 0, 1)
    # ---- vách sau Kiếm trủng: điểm đá có mặt hố ngay bên dưới
    c = np.full(W, 9999.); D = np.zeros((H, W), np.float32)
    for j in range(H - 1, -1, -1): c = np.where(trung[j], 0, c + 1); D[j] = c
    dv = 150 + n.n2 * 50 + n.n3 * 16; vt = ~F & (D <= dv) & (rt < R_HO + 210); vach |= vt; t = np.where(vt, 1 - np.clip(D / dv, 0, 1), t)
    e, id_, hx, hy = o_da((x + n.n3 * 20 + n.n2 * 16) / 44, (y + n.n3 * 20) / 92, 21, .8); e2, i2, *_ = o_da((x + n.n4 * 6) / 19, y / 40, 27, .8)
    s = .50 + (id_ - .5) * .24 + np.where(hx + hy * .22 + n.n4 * .16 > .04, .16, -.07) + (i2 - .5) * .12 + n.n4 * .16 - t * .22; n.to(NUI, s, vach); n.px[vach & (e < .085)] = NUI[0]; q = vach & (e >= .085) & (e < .15) & (hx < 0); n.px[q] = np.minimum(255, n.px[q] * 1.2).astype(np.uint8)
    q = vach & ~vt & (B > 40) & (T < 24); k = np.floor(T / 12); a = np.floor((x + (k % 2) * 17) / 34); n.to(LAT, .44 + (bam(a, k, 2) - .5) * .22 + n.n4 * .2 - np.where(hx > 0, 0, .05), q); n.toi(q & (((T % 12) < 1.8) | (((x + (k % 2) * 17) % 34) < 2)), .55)      # hai hàng đá xây dưới mép sân
    q = vach & ~vt & (B <= 40); n.to(LAT, .34 + n.n4 * .2 + (bam(np.floor(x / 30), 1) - .5) * .15, q); n.toi(q & (((x % 30) < 2) | (T > B - 2)), .55)
    xanh = vach & (n.n3 * .9 + n.n4 * .5 + n.n2 * .5 > .24) & ((T > 24) | vt); n.to(CO_NUI, .42 + n.n3 * .7 + n.n4 * .5 - t * .15, xanh)
    m = vach & (D <= dv) & (D < 8); n.px[m] = (n.px[m] * .5).astype(np.uint8)
    # chân vách: bóng tối trên cỏ
    chan = ~F & ~vach & (T > B) & (T < B + 26) & (B > 40); n.toi(chan, .72)
    # ---- lát sân
    n.lat(S, L=58, D=78, base=.62); d = np.maximum.reduce([np.where(hop(q) < 0, hop(q) + 24, -99) for q in SAN.values()]); q = (d > 0) & S; g = np.where(np.abs(np.gradient(d, axis=1)) > 0, np.where(np.roll(d, 1, 1) > d, v, u), u); n.to(LAT, .50 + (bam(np.floor(g / 46), 3) - .5) * .14 + n.n4 * .12, q); n.toi(q & ((d < 2) | ((g % 46) < 2)), .6)
    for q in DUONG: m = (hop(q) < 0) & ~vanh & ~S & ~bac; n.lat(m, doc=q[4] == 'v', L=50, D=74, base=.60, goc=q[0] if q[4] == 'v' else q[1])
    for q in DUONG[:4]: d = hop(q) + 13; ben = np.maximum(q[0] - u, u - q[2]) + 13 if q[4] == 'v' else np.maximum(q[1] - v, v - q[3]) + 13; m = (hop(q) < 0) & (ben > 0) & ~vanh & ~S & ~bac & ~trung; g = v if q[4] == 'v' else u; n.to(LAT, .70 + (bam(np.floor(g / 48), 5) - .5) * .1 + n.n4 * .1, m); n.toi(m & ((ben < 2) | ((g % 48) < 2)), .6)
    # bậc thang: mặt bậc sáng, cổ bậc tối, đá kè hai bên
    for q in BAC:
        a, b, w0, w1 = (v, u, q[0], q[2]) if q[4] == 'v' else (u, v, q[1], q[3]); m = (hop(q) < 0) & ~vanh & ~S; k = np.floor(a / 27); f = a - k * 27; p = bam(k, np.floor(b / 90 + (k % 2) * .5), 6)
        n.to(LAT, np.where(f < 16, .70 + (p - .5) * .12, .34) + n.n4 * .12 + n.n2 * .10, m); n.toi(m & ((f > 25) | ((f > 15) & (f < 17))), .58); n.px[m & (f < 1.8)] = LAT[6]; n.toi(m & (((b + (k % 2) * 45) % 90) < 2) & (f < 16), .72)
    # ---- sân luyện kiếm: cát nện, vành đá
    m = r0 < R_SAN; e, id_, *_ = o_da(u / 46, v / 46, 8, .8); n.to(CAT, .62 + n.n1 * .3 + n.n2 * .42 + n.n3 * .26 + n.n4 * .26 + (id_ - .5) * .10, m); q = m & (e < .05) & (n.n2 + n.n3 > -.12); n.px[q] = (n.px[q] * .84).astype(np.uint8)
    for a, b in ((180, 5), (R_SAN - 22, 4)): q = m & (np.abs(r0 - a + n.n4 * 3) < b) & (n.n3 > -.16); n.px[q] = (n.px[q] * .45 + np.array(rgb('#f7ead0')) * .55).astype(np.uint8)
    n.toi(m & (r0 > R_SAN - 9), .80); q = vanh & ~m; k = np.arctan2(v, u) / math.tau * 44; n.to(LAT, .66 + (bam(np.floor(k), 2) - .5) * .16 + n.n4 * .12, q); n.toi(q & ((np.abs(k - np.round(k)) < .022) | (r0 < R_SAN + 2.5) | (r0 > R_VIEN - 2.5)), .55)
    # ---- Kiếm trủng: nền đá tím nứt, sáng dần vào giữa
    e, id_, hx, hy = o_da((u + n.n3 * 14) / 48, (v + n.n3 * 14) / 48, 12, .8); g = np.clip(1 - rt / R_HO, 0, 1); n.to(TRUNG, .30 + g * .42 + (id_ - .5) * .22 + (hx - hy) * .08 + n.n2 * .3 + n.n4 * .2, trung); n.px[trung & (e < .07)] = TRUNG[0]
    k = np.full(W, 999.); VS = np.zeros((H, W), np.float32)
    for j in range(H): k = np.where(trung[j], k + 1, 0); VS[j] = k
    q = trung & (VS < 46 + n.n3 * 40); n.toi(q, .62)
    # ---- suối và ao dưới thác
    ax, ay, ra, rb = AO; d = np.hypot((x - ax) / ra, (y - ay) / rb) + n.n3 * .5 + n.n2 * .3; ao = (d < 1) & ~F; bo = (d < 1.16) & ~ao & ~F; n.to(NUI, .62 + n.n4 * .5 + n.n3 * .5, bo); n.to(NUOC, .74 - (1 - d) * .30 + n.n2 * .2 + n.n4 * .1, ao); n.px[ao & (np.abs(d - .94) < .025)] = NUOC[6]; n.px[ao & (np.abs((y + n.n3 * 26) % 17 - 2) < 1.2) & (n.n2 > -.02)] = NUOC[5]
    # vách sau thác rồi màn nước
    from do_kiem import da_nui
    for a, b, w, h, sd in ((1640, 520, 300, 420, 3), (1990, 500, 280, 400, 5), (1820, 470, 330, 440, 7), (1690, 700, 260, 260, 9), (2020, 720, 260, 270, 11), (1870, 770, 300, 270, 13), (1700, 830, 190, 130, 15), (2060, 840, 190, 130, 17)): g, (p, q) = da_nui(w, h, sd, .7); n.dan_(g, int(a - p), int(b - q))
    for i, (x0, y0, x1, y1, h) in enumerate(THAC):
        m = (x > x0 - 6) & (x < x1 + 6) & (y > y0 + (x - x0) / (x1 - x0) * (y1 - y0) - 4) & (y < y0 + (x - x0) / (x1 - x0) * (y1 - y0) + h); soc = bam(np.floor((x + n.n2 * 8) / 4), i, 3); n.to(NUOC, .66 + (soc - .5) * .5 + n.n3 * .3, m); n.px[m & ((x < x0 - 2) | (x > x1 + 2))] = NUOC[2]
    n.px[ao & (np.hypot(x - 1876, (y - 800) * 1.9) < 66 + n.n3 * 60)] = (238, 250, 250); q = np.hypot((x - 1840) / 1.9, y - 506) < 20 + n.n3 * 26; n.px[q] = (226, 244, 246)
    # ---- rêu ở kẽ đá sân, cỏ mọc sát chân tường
    n.reu(F & ~trung & ((n.n2 + n.n3 > .30)))
    n.luu(); np.savez('ra/mat.npz', F=F, S=S, vach=vach, trung=trung, vt=vt, ao=ao, bac=bac, B=B * vach); Image.fromarray(n.px).resize((2048, 1152), 1).save('/tmp/cheo/kn.png')
