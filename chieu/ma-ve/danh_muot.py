"""Đòn đánh thường mượt của Kiếm tông, Đan tông, Nho môn: mỗi phái ba nhát nối nhau, bốn hướng, 30 hình mỗi giây, lúc vung 60 hình.
python3 danh_muot.py <nhan-vat/ma-ve> <thư mục ra>              ba người mẫu: <phái>-muot.webp và muot.json (chieu/nguoi/)
python3 danh_muot.py <nhan-vat/ma-ve> <thư mục ra> tao [vóc,..]  người tự tạo: muot-<vóc>-<áo>.json, chung-muot.json (nhan-vat/tren-map/di/)

Tư thế ghi theo mốc thời gian rồi nội suy, nên nhát sau bắt đầu đúng chỗ nhát trước dừng. Người mẫu quay ngang có đuôi tóc tính bằng dây treo,
các hướng khác và người tự tạo thì tóc lắc theo lò xo. muot.json kèm đường đi của vũ khí (luoi), để vệt chém trong game bám đúng vũ khí."""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, sys.argv[1])
import nhanvat_huong as nh  # noqa: E402
import tuy_bien as tb  # noqa: E402

F = 30
CON = 4  # bước mô phỏng tóc trong 1/30 giây
THU = .24  # giây thu vũ khí về thế đứng
HUONG = ('xuong', 'ngang', 'len', 'trai')
# Bảng _N, quay ngang: giây, bàn tay cầm vũ khí, góc vũ khí (0 là trước mặt, tăng là xuống), chồm tới, ngả cả người (độ), khuỵu, nhấc khỏi đất, chân sau x y, chân trước x y, tay kia, vạt áo
KIEM_N = [
    [(0, (48, 80), 40, 0, 0, 1, 0, (-1, 0, 1, 0), (61, 75), 0), (.045, (37, 77), 128, -3, -3, 5, 0, (-3, 0, 3, 0), (67, 65), 0), (.075, (37, 79), 150, -2, -2, 6, 0, (-4, 0, 6, -2), (68, 64), 1),
     (.1, (60, 82), 76, 5, 3, 6, 0, (-8, 0, 12, -1), (60, 72), 4), (.125, (80, 68), 2, 9, 5, 5, 0, (-10, 0, 14, 0), (50, 74), 6), (.16, (76, 49), -58, 7, 3, 2, 0, (-10, 0, 14, 0), (46, 77), 5),
     (.2, (74, 44), -88, 4, 1, 1, 0, (-8, 0, 12, 0), (46, 78), 3), (.26, (72, 42), -108, 1, -1, 1, 0, (-6, 0, 9, 0), (52, 76), 1), (.32, (70, 42), -120, -1, -2, 1, 0, (-5, 0, 8, 0), (58, 72), 0)],
    [(0, (70, 42), -120, -1, -2, 1, 0, (-5, 0, 8, 0), (58, 72), 0), (.05, (66, 41), -132, -4, -4, 0, 0, (-4, 0, 5, -3), (68, 64), -1), (.08, (72, 42), -92, 2, 1, 2, 0, (-7, 0, 13, -2), (64, 68), 3),
     (.11, (81, 62), -8, 10, 5, 6, 0, (-11, 0, 16, 0), (52, 74), 6), (.15, (73, 85), 62, 12, 6, 9, 0, (-12, 0, 17, 0), (44, 74), 7), (.2, (52, 90), 116, 10, 4, 9, 0, (-12, 0, 16, 0), (48, 70), 5),
     (.26, (40, 86), 142, 7, 2, 8, 0, (-10, 0, 14, 0), (58, 70), 3), (.32, (36, 83), 152, 5, 1, 7, 0, (-9, 0, 12, 0), (62, 69), 2)],
    [(0, (36, 83), 152, 5, 1, 7, 0, (-9, 0, 12, 0), (62, 69), 2), (.06, (33, 72), 184, -1, -4, 6, 0, (-5, 0, 6, 0), (68, 64), 0), (.11, (39, 50), 226, -4, -8, -1, 7, (-5, -2, 5, -4), (70, 58), -2),
     (.14, (54, 27), 262, -1, -4, -1, 12, (-9, -4, 8, -5), (66, 62), 1), (.17, (80, 54), 338, 10, 5, 2, 7, (-13, -5, 13, -3), (50, 74), 6), (.2, (80, 80), 404, 14, 8, 10, 0, (-15, 0, 18, 0), (42, 70), 9),
     (.24, (75, 88), 420, 14, 8, 12, 0, (-16, 0, 19, 0), (40, 68), 8), (.33, (72, 88), 424, 12, 7, 11, 0, (-15, 0, 18, 0), (42, 71), 5), (.46, (66, 86), 418, 8, 4, 8, 0, (-11, 0, 14, 0), (50, 74), 2)],
]
TRUONG_N = [
    [(0, (65, 76), -86, 0, 0, 0, 0, (0, 0, 0, 0), (56, 80), 0), (.06, (54, 66), -112, -3, -3, 2, 0, (-2, 0, 2, 0), (62, 72), 0), (.09, (52, 63), -120, -4, -4, 3, 0, (-3, 0, 4, -2), (64, 70), 0),
     (.125, (66, 58), -62, 3, 2, 3, 0, (-7, 0, 11, -1), (56, 74), 3), (.16, (78, 64), -8, 8, 5, 5, 0, (-9, 0, 13, 0), (50, 76), 5), (.19, (79, 68), 8, 9, 5, 6, 0, (-9, 0, 13, 0), (48, 77), 6),
     (.25, (76, 69), 6, 6, 3, 4, 0, (-8, 0, 11, 0), (50, 78), 4), (.36, (72, 71), -6, 3, 1, 3, 0, (-6, 0, 9, 0), (52, 78), 2)],
    [(0, (72, 71), -6, 3, 1, 3, 0, (-6, 0, 9, 0), (52, 78), 2), (.06, (59, 79), 38, -2, -2, 5, 0, (-4, 0, 5, 0), (62, 72), 0), (.09, (56, 81), 48, -3, -2, 6, 0, (-4, 0, 6, -2), (64, 70), 0),
     (.125, (68, 77), 24, 4, 3, 5, 0, (-8, 0, 12, -1), (58, 73), 4), (.16, (79, 64), -14, 8, 4, 3, 0, (-10, 0, 14, 0), (50, 76), 6), (.2, (75, 54), -46, 6, 2, 1, 0, (-9, 0, 13, 0), (48, 78), 4),
     (.26, (71, 51), -62, 2, -1, 0, 0, (-7, 0, 10, 0), (52, 77), 2), (.36, (68, 53), -70, 0, -2, 0, 0, (-5, 0, 8, 0), (56, 76), 0)],
    [(0, (68, 53), -70, 0, -2, 0, 0, (-5, 0, 8, 0), (56, 76), 0), (.07, (51, 50), -118, -4, -6, -1, 3, (-4, 0, 5, -2), (64, 66), -1), (.12, (48, 45), -134, -5, -8, -2, 10, (-6, -3, 6, -5), (66, 62), -1),
     (.16, (64, 41), -78, 2, -2, 0, 9, (-10, -4, 10, -4), (60, 68), 3), (.2, (79, 62), 4, 11, 7, 7, 0, (-13, 0, 16, 0), (48, 74), 8), (.235, (75, 77), 34, 13, 8, 11, 0, (-14, 0, 17, 0), (44, 73), 8),
     (.33, (73, 78), 36, 12, 7, 10, 0, (-13, 0, 16, 0), (46, 74), 5), (.52, (69, 77), 20, 6, 3, 6, 0, (-9, 0, 11, 0), (52, 77), 2)],
]
BUT_N = [
    [(0, (48.5, 80), 28, 0, 0, 0, 0, (0, 0, 0, 0), (60.5, 76), 0), (.07, (40, 76), 122, -3, -3, 4, 0, (-3, 0, 3, 0), (66, 66), 0), (.105, (39, 76), 138, -3, -3, 5, 0, (-3, 0, 5, -2), (67, 65), 0),
     (.14, (60, 78), 66, 4, 2, 5, 0, (-7, 0, 10, -1), (58, 72), 3), (.18, (78, 64), -10, 8, 4, 3, 0, (-9, 0, 13, 0), (50, 74), 5), (.215, (76, 50), -56, 6, 2, 1, 0, (-9, 0, 12, 0), (46, 77), 4),
     (.3, (72, 46), -78, 2, -1, 0, 0, (-7, 0, 9, 0), (52, 76), 1), (.42, (69, 47), -84, 0, -2, 0, 0, (-5, 0, 7, 0), (58, 74), 0)],
    [(0, (69, 47), -84, 0, -2, 0, 0, (-5, 0, 7, 0), (58, 74), 0), (.07, (58, 42), -124, -4, -4, 0, 0, (-3, 0, 4, -2), (66, 66), -1), (.105, (57, 41), -132, -4, -4, 0, 0, (-4, 0, 6, -2), (66, 66), 0),
     (.14, (70, 42), -84, 3, 1, 2, 0, (-7, 0, 11, -1), (62, 70), 3), (.18, (80, 62), -2, 9, 5, 5, 0, (-10, 0, 14, 0), (52, 74), 6), (.215, (74, 78), 46, 10, 5, 8, 0, (-11, 0, 15, 0), (46, 74), 6),
     (.3, (62, 84), 78, 7, 3, 7, 0, (-9, 0, 12, 0), (54, 71), 3), (.42, (56, 83), 84, 4, 1, 5, 0, (-7, 0, 9, 0), (60, 70), 1)],
    [(0, (56, 83), 84, 4, 1, 5, 0, (-7, 0, 9, 0), (60, 70), 1), (.06, (43, 78), 138, -3, -4, 5, 0, (-4, 0, 5, 0), (67, 65), 0), (.11, (68, 74), 40, 4, 2, 4, 0, (-8, 0, 11, -1), (56, 73), 4),
     (.145, (74, 50), -60, 4, -1, 0, 4, (-8, -1, 10, -2), (52, 75), 3), (.185, (60, 40), -120, -2, -6, -1, 9, (-8, -3, 8, -5), (64, 65), 0), (.215, (72, 42), -66, 6, 2, 1, 6, (-11, -4, 12, -3), (58, 69), 5),
     (.24, (80, 62), 0, 11, 6, 6, 0, (-13, 0, 16, 0), (48, 73), 8), (.28, (74, 80), 52, 13, 8, 10, 0, (-14, 0, 17, 0), (43, 71), 8), (.38, (70, 83), 62, 12, 7, 9, 0, (-13, 0, 16, 0), (45, 72), 5),
     (.58, (62, 82), 52, 6, 3, 6, 0, (-9, 0, 11, 0), (52, 75), 2)],
]
# Bảng _D, nhìn từ trước và từ lưng: giây, bàn tay cầm vũ khí (sang bên, ra trước, lên cao), vũ khí (ngang, ngẩng, độ), tay kia, chồm tới, bước, khuỵu, nhấc khỏi đất. Cùng mốc giây với bảng _N
KIEM_D = [
    [(0, (14, 0, 0), (90, -58), (14, 0, 0), 0, 0, 1, 0), (.045, (20, -6, 8), (135, -20), (12, 8, 8), -2, -2, 4, 0), (.075, (20, -9, 10), (150, -8), (10, 10, 10), -2, -2, 5, 0), (.1, (18, 10, 8), (80, -4), (14, 4, 6), 2, 5, 5, 0),
     (.125, (8, 22, 9), (20, 0), (18, -2, 4), 5, 9, 5, 0), (.16, (-6, 20, 13), (-50, 8), (19, -3, 5), 5, 9, 3, 0), (.2, (-12, 12, 18), (-88, 20), (19, -3, 5), 3, 8, 2, 0), (.26, (-14, 8, 20), (-104, 28), (18, -2, 4), 1, 6, 1, 0),
     (.32, (-14, 7, 20), (-112, 32), (17, -1, 3), 0, 5, 1, 0)],
    [(0, (-14, 7, 20), (-112, 32), (17, -1, 3), 0, 5, 1, 0), (.05, (-15, 4, 26), (-125, 45), (12, 8, 10), -3, 2, 0, 0), (.08, (-8, 14, 24), (-70, 34), (13, 6, 8), 2, 7, 2, 0), (.11, (6, 24, 12), (0, 6), (16, 0, 5), 6, 11, 6, 0),
     (.15, (16, 18, 4), (60, -14), (19, -4, 4), 7, 12, 8, 0), (.2, (20, 6, 1), (105, -26), (18, -4, 4), 5, 11, 8, 0), (.26, (20, 0, 2), (122, -28), (16, 0, 3), 3, 9, 7, 0), (.32, (20, -2, 3), (128, -28), (15, 2, 3), 2, 8, 6, 0)],
    [(0, (20, -2, 3), (-52, 208), (15, 2, 3), 2, 8, 6, 0), (.06, (20, -6, 14), (-44, 172), (10, 10, 10), -2, 4, 5, 0), (.11, (15, -6, 32), (-74, 134), (8, 11, 12), -4, 3, -1, 7), (.14, (4, 2, 40), (-88, 88), (10, 8, 10), -2, 6, -1, 12),
     (.17, (-9, 16, 30), (-88, 26), (15, 0, 5), 4, 10, 2, 7), (.2, (-7, 25, 11), (-46, -4), (18, -4, 4), 8, 14, 9, 0), (.24, (2, 21, 5), (-6, -6), (19, -5, 4), 8, 15, 11, 0), (.33, (4, 19, 4), (2, -7), (19, -5, 4), 6, 14, 10, 0),
     (.46, (8, 14, 1), (24, -24), (16, -2, 2), 3, 9, 6, 0)],
]
TRUONG_D = [
    [(0, (18, 4, 5), (80, 86), (14, 0, 0), 0, 0, 0, 0), (.06, (18, -4, 12), (110, 64), (8, 11, 9), -2, -2, 2, 0), (.09, (18, -7, 14), (120, 52), (6, 13, 11), -3, -2, 3, 0), (.125, (17, 10, 14), (50, 30), (10, 8, 8), 2, 5, 3, 0),
     (.16, (13, 24, 13), (4, 4), (17, -3, 5), 6, 10, 5, 0), (.19, (12, 26, 12), (0, 0), (18, -4, 5), 6, 10, 6, 0), (.25, (12, 24, 11), (2, 4), (17, -3, 4), 4, 9, 4, 0), (.36, (14, 18, 9), (14, 20), (16, 0, 4), 2, 6, 3, 0)],
    [(0, (14, 18, 9), (14, 20), (16, 0, 4), 2, 6, 3, 0), (.06, (19, 0, -2), (90, -10), (12, 6, 6), -1, 1, 5, 0), (.09, (20, -4, -3), (115, -22), (11, 8, 8), -2, 0, 6, 0), (.125, (15, 14, 2), (50, -8), (14, 3, 5), 4, 6, 5, 0),
     (.16, (5, 22, 12), (-8, 12), (18, -2, 3), 6, 10, 3, 0), (.2, (-5, 16, 22), (-55, 36), (18, -4, 2), 4, 9, 1, 0), (.26, (-8, 12, 26), (-74, 50), (17, -4, 2), 1, 6, 0, 0), (.36, (-8, 10, 26), (-78, 56), (16, -2, 2), 0, 5, 0, 0)],
    [(0, (-8, 10, 26), (-78, 56), (16, -2, 2), 0, 5, 0, 0), (.07, (4, 4, 34), (-82, 112), (10, 8, 12), -2, 2, -1, 3), (.12, (10, 0, 38), (-84, 134), (8, 11, 14), -4, 2, -2, 10), (.16, (0, 10, 36), (-88, 74), (12, 5, 9), 1, 6, 0, 9),
     (.2, (-6, 24, 14), (-56, 2), (17, -3, 5), 8, 13, 7, 0), (.235, (3, 22, 5), (-12, -9), (18, -4, 4), 9, 14, 11, 0), (.33, (6, 21, 4), (0, -10), (18, -4, 4), 8, 13, 10, 0), (.52, (12, 14, 4), (30, 20), (16, -1, 2), 4, 8, 6, 0)],
]
BUT_D = [
    [(0, (14, 0, 0), (90, -58), (14, 0, 0), 0, 0, 0, 0), (.07, (20, -5, 6), (130, -24), (11, 9, 9), -2, -2, 4, 0), (.105, (20, -7, 6), (140, -26), (10, 10, 10), -2, -2, 5, 0), (.14, (16, 12, 5), (70, -12), (14, 4, 6), 3, 5, 5, 0),
     (.18, (4, 22, 12), (5, 6), (18, -2, 4), 6, 9, 3, 0), (.215, (-7, 17, 20), (-50, 26), (19, -3, 4), 5, 8, 1, 0), (.3, (-11, 12, 24), (-78, 40), (18, -3, 3), 2, 6, 0, 0), (.42, (-12, 10, 24), (-86, 46), (17, -1, 2), 0, 4, 0, 0)],
    [(0, (-12, 10, 24), (-86, 46), (17, -1, 2), 0, 4, 0, 0), (.07, (-13, 6, 30), (-110, 50), (12, 8, 10), -3, 2, 0, 0), (.105, (-13, 5, 31), (-118, 50), (12, 8, 10), -3, 2, 0, 0), (.14, (-5, 16, 24), (-55, 34), (13, 5, 8), 3, 6, 2, 0),
     (.18, (8, 24, 11), (6, 4), (16, 0, 5), 6, 10, 5, 0), (.215, (17, 16, 4), (60, -16), (19, -4, 4), 7, 11, 8, 0), (.3, (19, 6, 3), (95, -26), (18, -3, 3), 5, 9, 7, 0), (.42, (18, 4, 4), (100, -26), (16, 0, 3), 2, 7, 5, 0)],
    [(0, (18, 4, 4), (100, -26), (16, 0, 3), 2, 7, 5, 0), (.06, (20, -4, 6), (130, -20), (11, 9, 9), -2, 4, 5, 0), (.11, (10, 20, 10), (30, 4), (15, 2, 5), 4, 8, 4, 0), (.145, (-8, 16, 24), (-60, 36), (18, -3, 3), 3, 8, 0, 4),
     (.185, (-12, 4, 36), (-120, 60), (10, 9, 11), -3, 5, -1, 9), (.215, (-4, 16, 28), (-50, 44), (13, 4, 7), 4, 9, 1, 6), (.24, (6, 25, 11), (4, 4), (17, -2, 4), 8, 13, 6, 0), (.28, (14, 18, 2), (50, -20), (19, -5, 4), 9, 14, 10, 0),
     (.38, (15, 16, 1), (56, -26), (19, -5, 4), 8, 13, 9, 0), (.58, (15, 9, 2), (70, -36), (16, -1, 2), 4, 8, 6, 0)],
]
# Nhát ba nhìn từ lưng của kiếm và trượng: bổ thẳng ra trước thì khuất sau người, nên vung vòng từ trên trái sang phải
KIEM_L3 = [(0, (20, -2, 3), (128, -28), (15, 2, 3), 2, 8, 6, 0), (.06, (20, -2, 16), (112, 30), (10, 10, 10), -2, 4, 5, 0), (.11, (10, -2, 34), (94, 112), (8, 11, 12), -4, 3, -1, 7), (.14, (6, 4, 40), (90, 120), (10, 8, 10), -2, 6, -1, 12),
           (.17, (17, 14, 30), (88, 48), (15, 0, 5), 4, 10, 2, 7), (.2, (22, 20, 12), (76, -4), (18, -4, 4), 8, 14, 9, 0), (.24, (22, 17, 5), (62, -20), (19, -5, 4), 8, 15, 11, 0), (.33, (22, 15, 4), (62, -22), (19, -5, 4), 6, 14, 10, 0),
           (.46, (18, 10, 2), (76, -36), (16, -2, 2), 3, 9, 6, 0)]
TRUONG_L3 = [(0, (-8, 10, 26), (102, 124), (16, -2, 2), 0, 5, 0, 0), (.07, (-2, 4, 34), (96, 136), (10, 8, 12), -2, 2, -1, 3), (.12, (2, 2, 38), (92, 138), (8, 11, 14), -4, 2, -2, 10), (.16, (14, 10, 34), (90, 76), (12, 5, 9), 1, 6, 0, 9),
             (.2, (21, 20, 14), (78, 10), (17, -3, 5), 8, 13, 7, 0), (.235, (22, 18, 6), (64, -12), (18, -4, 4), 9, 14, 11, 0), (.33, (22, 17, 6), (62, -12), (18, -4, 4), 8, 13, 10, 0), (.52, (19, 11, 5), (66, 24), (16, -1, 2), 4, 8, 6, 0)]
# mau: số thứ tự người mẫu; cham: giây chạm đòn hoặc đạn rời vũ khí; vet: các đoạn có vệt chém; tien, moc: người bước tới bao nhiêu px, từ giây nào tới giây nào; dai: chiều dài vũ khí
PHAI = {
    'kiem-tong': dict(mau=0, vk='kiem', dai=46, n=KIEM_N, d=KIEM_D, l=KIEM_D[:2] + [KIEM_L3], cham=(.125, .115, .185), vet=([(.08, .2)], [(.06, .22)], [(.115, .23)]), tien=(14, 14, 26), moc=((.07, .14), (.07, .14), (.1, .21))),
    'dan-tong': dict(mau=4, vk='truong', dai=46, n=TRUONG_N, d=TRUONG_D, l=TRUONG_D[:2] + [TRUONG_L3], cham=(.16, .16, .2), vet=([(.09, .2)], [(.09, .22)], [(.13, .25)]), tien=(0, 0, 0), moc=((9, 10),) * 3),
    'nho-mon': dict(mau=3, vk='but', dai=36, n=BUT_N, d=BUT_D, l=BUT_D, cham=(.18, .18, .24), vet=([(.105, .25)], [(.105, .26)], [(.06, .165), (.19, .3)]), tien=(0, 0, 0), moc=((9, 10),) * 3),
}


# ---------- sửa vài chỗ của bộ vẽ cho hình không nhảy giữa hai khung ----------
nh.ngang_len = lambda sau, h, vk: vk
_ngang = False


def _truong(s, x, y, a, k, cao):
    """Bộ gốc đổi độ dài đoạn cán dưới tay theo hai nấc, ở đây đổi dần."""
    dung = max(0, min(1, (18 - abs(a + 86)) / 12 if _ngang else (math.degrees(math.asin(math.sin(math.radians(cao)))) - 45) / 30))
    tb.truong(s, x, y, a, 'dan', max(.45, k * (.84 + .16 * dung)), 26 + 16 * dung)


tb.VU['truong'] = _truong


def noi(ts, vs, t):
    """Nội suy trơn mà không vọt quá mốc (Fritsch-Carlson)."""
    ts, vs = np.array(ts, float), np.array(vs, float)
    if t <= ts[0]:
        return vs[0]
    if t >= ts[-1]:
        return vs[-1]
    h, d = np.diff(ts), np.diff(vs, axis=0) / np.diff(ts)[:, None]
    m = np.zeros_like(vs)
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(ts) - 1):
        w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
        cung = d[i - 1] * d[i] > 0
        m[i] = np.where(cung, (w1 + w2) / (w1 / np.where(cung, d[i - 1], 1) + w2 / np.where(cung, d[i], 1)), 0)
    i = min(np.searchsorted(ts, t, 'right') - 1, len(h) - 1)
    u = (t - ts[i]) / h[i]
    return (2*u**3-3*u*u+1)*vs[i] + (u**3-2*u*u+u)*h[i]*m[i] + (3*u*u-2*u**3)*vs[i+1] + (u**3-u*u)*h[i]*m[i+1]


def phang(k):
    return [v for a in k[1:] for v in (a if isinstance(a, tuple) else (a,))]


def tu_the(bang, thu):
    """Mốc của một nhát, rồi thu về thế đứng nếu thu. Góc quay (cột thứ ba của bảng _N) chọn đường ngắn nhất."""
    ts, vs = [k[0] for k in bang], [phang(k) for k in bang]
    if thu:
        cuoi = YEN[id(bang)]
        if len(vs[0]) == 14:
            cuoi = cuoi[:2] + [cuoi[2] + 360 * round((vs[-1][2] - cuoi[2]) / 360)] + cuoi[3:]
        ts.append(ts[-1] + THU)
        vs.append(cuoi)
    return ts, vs


YEN = {}
for _p in PHAI.values():
    for _b in (_p['n'], _p['d'], _p['l']):
        for _j in _b:
            YEN[id(_j)] = phang(_b[0][0])
            if _p['vk'] == 'kiem':
                YEN[id(_j)] = [48.5, 80, 28] + [0] * 8 + [60.5, 76, 0] if _b is _p['n'] else phang(_b[0][0])[:-2] + [0, 0]
        assert [k[0] for j in _b for k in j] == [k[0] for j in _p['n'] for k in j]


def the_ngang(v):
    x, y, g, L, nga, khuyu, bay, a, b, c, d, px, py, vat = v
    # khuỷu tay nằm giữa vai và bàn tay, gập ra sau
    vai = (44 + L, 59.5 + khuyu)
    dx, dy = x - vai[0], y - vai[1]
    xa = math.hypot(dx, dy) or 1
    gap = max(0, 34 - xa) * .32
    k = -1 if g % 360 > 180 and x < 62 else 1
    el = (vai[0] + dx * .5 - dy / xa * gap * k, vai[1] + dy * .5 + dx / xa * gap * k)
    return dict(near=(x, y), ang=(g + 180) % 360 - 180, lean=L, bob=khuyu, nel=el, far=(px, py), feet=(a, b, c, d), hem=max(-1, vat), xf=(nga, 0, -bay, 49, 118))


def sang_ben(v):
    """Đầu vũ khí lệch sang bên tay cầm bao nhiêu, từ -1 tới 1."""
    return math.cos(math.radians(v[4])) * math.sin(math.radians(v[3]))


def the_doc(v, sau, sway=0):
    u, r, z, ng, cao, pu, pr, pz, toi, bu, kh, bay = v
    m = -1 if sau else 1
    a, b = -bu * .32 * m, bu * .46 * m
    return dict(tay=(u, r, z), vk=(ng, cao), phu=(pu, pr, pz), bob=kh * .7 + (toi * .8 if not sau else -toi * .55), lean=-sang_ben(v) * 1.6 * m * min(1, bu / 8 if bu > 0 else 0), sway=sway, hem=max(0, bu) * .3,
                feet=(-1.2, a, 1.6, b) if not sau else (-1.6, b, 1.2, a), xf=(toi * 1.1 * m, 0, toi * .8 * m - bay, 49, 118))


# ---------- đuôi tóc: dây sáu mắt treo sau đầu ----------
MAT_DAY = 5
DAI = 9.4


def goc_toc(q):
    s = tb.Hinh(208, 176, 55, 26)
    s.co, s.xf, s.dau, s.bob, s.lean = tb.THAN['nam', 'thieu'], q['xf'], True, q['bob'], q['lean'] * 1.1
    return np.array(s.tp(37.4, 20))


def chay_toc(goc, dt, lui):
    """goc: điểm buộc tóc theo từng bước dt; lui: người tiến bao nhiêu px mỗi bước. Trả về các mắt dây."""
    P = np.array([goc[0] + (-min(i, 1.4) * 5, i * DAI * .92) for i in range(MAT_DAY + 1)])
    cu, ra = P.copy(), []
    for g, l in zip(goc, lui):
        v = (P - cu) * .93
        cu = P.copy()
        P = P + v
        P[:, 1] += 2600 * dt * dt
        P[:, 0] -= l * .6  # khung hình đứng yên theo người, nên tóc bị bỏ lại phía sau
        for _ in range(8):
            P[0] = g
            for i in range(MAT_DAY):
                d = P[i + 1] - P[i]
                n = math.hypot(*d) or 1
                e = d * (n - DAI) / n
                if i == 0:
                    P[1] -= e
                else:
                    P[i] += e / 2
                    P[i + 1] -= e / 2
            for i in range(2, MAT_DAY + 1):  # tóc hơi cứng, không gập khúc
                e = (P[i - 2] + P[i]) / 2 - P[i - 1]
                P[i - 1] += e * .12
                P[i] -= e * .06
            P[1:, 1] = np.maximum(P[1:, 1], g[1] - 3 - np.arange(1, MAT_DAY + 1) * 2.4)  # không dựng ngược lên
            P[1:, 0] = np.minimum(P[1:, 0], g[0] - 1.5 + np.arange(MAT_DAY) * .8)  # tóc không xuyên qua mặt
        ra.append(P.copy())
    return ra


_cu = tb.toc_ngang


def toc_ngang(s, d, sau_lung):
    if not (sau_lung and getattr(s, 'day_toc', None) is not None):
        return _cu(s, d, sau_lung)
    P = s.day_toc - (s.ox, s.oy)
    giu = s.dau, s.xf, s.co, s.toc
    s.dau, s.xf, s.co, s.toc = False, (0, 0, 0, 0, 0), (1, 1, 1, 1, 0), False
    lean, bob, s.lean, s.bob = s.lean, s.bob, 0, 0
    rong = [4.4, 6, 6, 5, 3.4, .6]
    tr, ph = [], []
    for i, (x, y) in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]
        n = math.hypot(*(b - a)) or 1
        nx, ny = -(b - a)[1] / n * rong[i], (b - a)[0] / n * rong[i]
        tr.append((x + nx, y + ny))
        ph.append((x - nx, y - ny))
    rp = tb.TOC[d['toc_mau']]
    m = s.poly(tr[:-1] + [(*P[-1], 1)] + ph[:-1][::-1]) | s.ell(*P[0], 4.6, 4.6)
    giua = [tuple(p) for p in P[:-1]]
    lech = [tuple((np.array(a) + p) / 2) for a, p in zip(tr, P)][:-1]
    s.part(m, rp, tb.OUT, base=.46, folds=[(s.stroke(giua, 1.3), -.26, .6), (s.stroke(lech, 1.2), .18, .6)])
    s.dau, s.xf, s.co, s.toc = giu
    s.lean, s.bob = lean, bob


tb.toc_ngang = toc_ngang


def lo_xo(dich, dt, w=30, c=.42):
    """Tóc lắc: chạy theo dich nhưng trễ và nhún lại như lò xo."""
    x = v = 0
    ra = []
    for d in dich:
        v += ((d - x) * w * w - 2 * c * w * v) * dt
        x += v * dt
        ra.append(max(-6, min(8, x)))
    return ra


def ve(a):
    global _ngang
    d, h, q, day = a
    q = dict(q)
    hinh = tb.Hinh
    _ngang = h in ('ngang', 'trai')

    class H(hinh):
        day_toc = day
    tb.Hinh = H
    try:
        s = tb.ve_ngang(d, q, h == 'trai') if _ngang else tb.ve(d, h == 'len', q)
    finally:
        tb.Hinh = hinh
    im = s.image()
    return im.transpose(0) if h == 'trai' else im


class Xong(Exception):
    pass


def luoi(a):
    """Chỗ nắm tính từ chân và hướng vũ khí trên hình (dài 1 khi thấy trọn), không vẽ gì."""
    global _ngang
    d, h, q = a
    _ngang, cu, ra = h in ('ngang', 'trai'), tb.VU[d['vu_khi']], []

    def bat(s, x, y, goc, k, cao):
        c = math.radians(goc)
        x0, y0 = s.tp(x, y)
        x1, y1 = s.tp(x + math.cos(c) * 50 * k, y + math.sin(c) * 50 * k)
        g = -1 if h == 'trai' else 1
        ra.extend((round((x0 - 104) * g, 1), round(y0 - 144, 1), round((x1 - x0) / 50 * g, 3), round((y1 - y0) / 50, 3)))
        raise Xong
    tb.VU[d['vu_khi']] = bat
    try:
        tb.ve_ngang(d, q, h == 'trai') if _ngang else tb.ve(d, h == 'len', q)
    except Xong:
        pass
    tb.VU[d['vu_khi']] = cu
    return ra


def dung(p):
    """Tư thế mọi hình của một phái. Trả về các hình theo hướng [(tư thế, dây tóc)], và số liệu từng nhát."""
    P, hinh, nhat = PHAI[p], {h: [] for h in HUONG}, []
    for j in range(3):
        vung = P['vet'][j][0][0] - .02, P['vet'][j][-1][1]
        ket = {}
        for loai in 'ndl':
            B = P[loai]
            # chạy các nhát trước cho tóc có đà
            truoc = [(b, False) for b in B[:j]] or [([(0, *B[0][0][1:]), (.4, *B[0][0][1:])], False)]
            vs_, goc, lui, danh, gio = [], [], [], [], []
            for k, (b, thu) in enumerate(truoc + [(B[j], True)]):
                ts, vs = tu_the(b, thu)
                la = j if thu else k if j else None
                a, e = P['moc'][la] if la is not None else (9, 10)
                for i in range(round(ts[-1] * F * CON)):
                    t = i / F / CON
                    v = noi(ts, vs, t)
                    vs_.append(v)
                    if loai == 'n':
                        goc.append(goc_toc(the_ngang(v)))
                    lui.append(P['tien'][la] / (e - a) / F / CON if la is not None and a <= t < e else 0)
                    if thu and (i % CON == 0 or i % 2 == 0 and vung[0] <= t <= vung[1]):
                        gio.append(round(t, 4))
                        danh.append(len(vs_) - 1)
            if loai == 'n':
                day = chay_toc(goc, 1 / F / CON, lui)
                for i in danh:
                    q = the_ngang(vs_[i]) | dict(sway=float(np.clip((goc[i][0] - day[i][-1][0] - 6) * .3, -2, 7)))
                    hinh['ngang'].append((q, day[i]))
                    hinh['trai'].append((q, day[i]))
            else:
                h, m = ('len', -1) if loai == 'l' else ('xuong', 1)
                lac = lo_xo(np.clip(-np.gradient([sang_ben(v) for v in vs_]) * F * CON * .2 * m, -7, 7), 1 / F / CON)
                hinh[h] += [(the_doc(vs_[i], m < 0, lac[i]), None) for i in danh]
            ket[loai] = gio
        assert ket['n'] == ket['d'] == ket['l']
        o = {}
        d = tb.MAU[P['mau']][3] | dict(vu_khi=P['vk'])
        for h in HUONG:
            ts, vs = tu_the(P[{'xuong': 'd', 'len': 'l'}.get(h, 'n')][j], True)
            the = the_ngang if h in ('ngang', 'trai') else lambda v: the_doc(v, h == 'len')
            o[h] = [v for i in range(round(P['vet'][j][-1][1] * 120) + 3) for v in luoi((d, h, the(noi(ts, vs, i / 120))))]
        nhat.append(dict(dau=len(hinh['ngang']) - len(ket['n']), gio=ket['n'], cham=P['cham'][j], tien=P['tien'][j], moc=P['moc'][j], vet=P['vet'][j], luoi=o))
    return hinh, nhat


def nguoi_mau(R):
    import xuat_ghep
    J = {}
    with Pool(4) as pool:
        for p, P in PHAI.items():
            hinh, nhat = dung(p)
            d = tb.MAU[P['mau']][3] | dict(vu_khi=P['vk'])
            viec = [(d, h, q, day if P['mau'] == 0 else None) for h in HUONG for q, day in hinh[h]]
            D = {}
            for i, im in enumerate(pool.map(ve, viec, chunksize=4)):
                n = len(hinh['ngang'])
                b, ten = im.getbbox(), f'{viec[i][1]}/{i % n}'
                if b[0] == 0 or b[1] == 0 or b[2] == 208 or b[3] == 176:
                    print('chạm mép', p, ten, b)
                D[ten] = np.asarray(im)
            tam, vt = xuat_ghep.xep(D, 1024)
            Image.fromarray(tam).save(R / f'{p}-muot.webp', lossless=True, quality=100, method=6)
            J[p] = dict(dai=P['dai'], nhat=nhat, o={h: [vt[f'{h}/{i}'] for i in range(n)] for h in HUONG})
            print(p, n, 'hình mỗi hướng, tấm', tam.shape[1::-1])
    (R / 'muot.json').write_text(json.dumps(J, separators=(',', ':')))


BANG = {}


def than(a):
    """Thân áo người tự tạo, dùng nguyên cách tách lớp của xuat_di.than_danh."""
    global _ngang
    import xuat_di
    voc, p = a
    goc_ve = xuat_di.tb.ve_ngang

    def bang(ao, h):
        global _ngang
        _ngang = h in ('ngang', 'trai')
        return {'m': [q for q, _ in BANG[p][h]]}
    cham = []

    def cat(px):  # Cự nhân vươn hết tay thì mũi vũ khí có thể lẹm mép khung vài điểm trong một hai hình, đếm lại chứ không dừng
        co = px[..., 3] > 0
        cham.append(int(co[0].sum() + co[-1].sum() + co[:, 0].sum() + co[:, -1].sum()))
        return px.copy()
    xuat_di.bang_danh, xuat_di.cat = bang, cat
    ten, o = xuat_di.than_danh((voc, p))
    assert goc_ve is xuat_di.tb.ve_ngang
    s = xuat_di.goi(o)
    (Path(sys.argv[2]) / f'muot-{voc}-{p}.json').write_text(s)
    return voc, p, len(s) // 1024, 'KB', f'chạm mép {sum(map(bool, cham))} lớp, nhiều nhất {max(cham)} điểm' if any(cham) else ''


def nguoi_tao(R, VOC):
    import bang_chon as b
    import xuat_di
    VOC = VOC or [f'{g}-{t}{c}' for c in ('', '-cu') for g, _ in b.GIOI for t, _ in b.TUOI]
    khung = {}
    for p in PHAI:
        BANG[p], _ = dung(p)
        khung[p] = {h: [[round(q['bob'], 2), round(q.get('lean', 0) * 1.2 * (1.1 if h in ('ngang', 'trai') else 1), 3), round(q['sway'] * 1.2, 3), 0, *(round(v, 3) for v in q['xf'][:3])] for q, _ in BANG[p][h]] for h in HUONG}
    (R / 'chung-muot.json').write_text(json.dumps(dict(tam=[49 + tb.OX, 118 + tb.OY], khung=khung), separators=(',', ':')))
    with Pool(4) as pool:
        for r in pool.imap_unordered(than, [(v, p) for v in VOC for p in PHAI], chunksize=1):
            print(*r, flush=True)


if __name__ == '__main__':
    R = Path(sys.argv[2])
    if 'tao' in sys.argv[3:4]:
        nguoi_tao(R, sys.argv[4].split(',') if len(sys.argv) > 4 else None)
    else:
        nguoi_mau(R)
