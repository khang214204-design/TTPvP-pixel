"""Nền Thành lớn góc chéo. Thành hình chữ nhật theo u, v; phố trục cắt nhau ở quảng trường (u = v = 0)."""
import sys; sys.path.insert(0, '../../bo-ve')
from nen_cheo import *
W, H, CX, CY = 4096, 2400, 2048, 1240
U0, U1, V0, V1 = -1150, 1150, -950, 950         # mặt trong tường thành
DAY = 46                                        # bề dày tường
PHO, QT = 105, 265                              # nửa bề rộng phố, bán kính quảng trường
HAO = (V1 + 150, V1 + 380)                      # hào nước ngoài tường nam (theo v)
HO = (640, 560, 1000, 830)                      # ao trong thành: u0, v0, u1, v1
SAN_HOC, SAN_KHO = (-650, -790, -170, -190), (-650, 190, -190, 760)     # sân học đường, sân kho
CO_ = [(-960, -760, 170, 170), (-700, -830, 260, 100), (-1080, -300, 70, 240), (300, -790, 160, 150), (820, -800, 330, 140), (1060, -420, 90, 300), (170, -560, 34, 60), (-1000, 760, 150, 180), (-900, 200, 130, 40), (-420, 860, 280, 80), (820, 700, 250, 190), (1050, 250, 80, 130), (480, 890, 200, 50), (1060, 480, 80, 100), (-160, 480, 24, 90)]

if __name__ == '__main__':
    n = Nen(W, H, CX, CY); u, v = n.u, n.v; T = np.ones((H, W), bool); trong = n.chu_nhat(U0, V0, U1, V1); q = n.tron(0, 0, QT)
    n.gach(trong < 60)
    # phố trục, quảng trường tròn
    pu, pv = np.abs(v) - PHO, np.abs(u) - PHO; tr = trong < DAY + 120; nam = (v > V1) & (v < V1 + 900); d = np.minimum(np.where(tr | (u > U1), pu, 99), np.where(tr | nam, pv, 99)); d = np.where((u > U1 + 420) | (v > V1 + 420), 99, d); d = np.minimum(d, q)
    n.lat((d < 0) & (pu < 0) & (q >= 0), goc=-PHO, L=52.5); n.lat((d < 0) & (pu >= 0) & (q >= 0), doc=True, goc=-PHO, L=52.5); n.lat_tron(q < 0, 0, 0, 53); n.vien(d, tr | nam | (u > U1), 13); n.vien(-q, q < 0, 10, 50)
    # sân
    a = n.chu_nhat(*SAN_HOC); n.da_cuoi(a < 0); b = n.chu_nhat(*SAN_KHO); n.dat(b < 0); n.lat((np.abs(u + 420) < 50) & (v > 440) & (v < 800), doc=True, goc=-470, L=50)
    # cỏ trong thành
    cam = (d < 13) | (a < 6) | (b < 6); n.co(n.o_co(CO_), ~cam & (trong < 40)); n.co(np.where(a < 0, n.o_co([(-610, -300, 40, 110), (-600, -700, 60, 90), (-210, -640, 40, 150)]), 9), a < -4)
    # ngoài thành: cỏ, đường đất nối cổng
    ngoai = trong > DAY + 6; da = d < 13; w = 88 + n.n2 * 60 + n.n3 * 20
    duong = ngoai & ~da & (((np.abs(v + n.n1 * 90 * np.clip((u - U1 - 380) / 300, 0, 1)) < w) & (np.abs(u) > U1)) | ((np.abs(u + n.n1 * 90) < w) & (np.abs(v) > V1)))
    n.co(np.where(ngoai, .2, 9) + np.where(duong, 2, 0), ngoai & ~da); n.dat(duong)
    # hào nước, ao
    h = np.where(ngoai, np.maximum(HAO[0] - v, v - HAO[1]), 99); cau = np.abs(u) < PHO + 13; m1 = n.ho(np.where(cau, 99, h), 1e6, HAO[0], 30, 16); hd = n.chu_nhat(*HO) + n.n1 * 60; n.co(np.where(hd < 60, hd / 60 + n.n2 * .5, 9), (hd > -2) & ~cam); m2 = n.ho(hd, HO[2], HO[1], 20, 22)
    n.reu(((np.abs(hd) < 80 + n.n3 * 90) | (n.o_co(CO_) < 1.32) | (trong > -24 + n.n2 * 40)) & (trong < 40))
    # ô bị chặn: nước, ngoài thành phía sau tường
    o = m1 | (np.where(cau, 99, h) < 14) | (hd < 12) | (trong > -10) & (u < U0 + 10) | (trong > -10) & (v < V0 + 10) | (u < U0) | (v < V0); n.luu(o)
