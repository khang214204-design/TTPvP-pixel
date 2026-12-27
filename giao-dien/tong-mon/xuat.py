"""Làm hình 16 đệ tử và trang/goi-chieu.js cho màn Tông môn. Tên, công dụng chiêu của phái có trong gói lấy từ chieu/ky-nang/goi.json. Chạy: python3 xuat.py"""
import re, json
from PIL import Image
K = '../../'; g = json.load(open(K + 'chieu/ky-nang/goi.json')); ra = {}
for p in g['tang']:
    ds = {k['o']: k for k in g['kyNang'] if k.get('phai') == p}; bo = g['bo'].get(p) or []
    ra[p] = [[ds[o]['ten'].split(' · ')[0], ds[o]['ta'], (g['chieu'].get(ds[o]['id']) or {}).get('nhan', '')] for o in ('rmb', 'artifact', 'secret', 'ultimate')]
    if p == 'kiem-tong': ra[p].pop(2) # ô thứ nhất là Xuyên Vân Kiếm, ghi ở tong-mon.js
open('trang/goi-chieu.js', 'w').write('// Do xuat.py làm ra từ gói kỹ năng, đừng sửa tay.\nwindow.GOI_CHIEU = ' + json.dumps(ra, ensure_ascii=False, indent=1) + ';\n')
for p in 'kiem-tong dao-mon phat-mon nho-mon dan-tong khi-tong tran-tong ngu-thu am-luat huyet-sat quy-tong hop-hoan ngu-doc khoi-loi sat-thu thuong-hoi'.split():
    i = Image.open(f'{K}map/trung-chau/choi/nguoi/ao/{p}.webp').convert('RGBA').crop((0, 0, 208, 176)); b = i.getbbox(); m = (b[0] + b[2]) // 2; i.crop((m - 44, 146 - 108, m + 44, 146)).save(f'trang/hinh/p-{p}.webp', lossless=True)
# sách đủ bộ (phái có mục "sach" trong chieu/ky-nang/bo-sung.json): [tên, công dụng, loại, tầng]
T2 = {'Phệ Tâm Cổ', 'Đoạn Tràng Tán', 'Dược Đằng Tỏa', 'Độc Tuyền Trào', 'Bách Hoa Phấn', 'Hồ Lô Phún Vụ', 'Chướng Khí Đàm', 'Địa Hỏa Liên', 'Dĩ Độc Công Tâm', 'Phục Cổ', 'Kim Đan Hộ Thể', 'Thanh Tâm Tán',
      'Truy Hồn Phi Kiếm', 'Định Ảnh Kiếm', 'Kiếm Ảnh Phân Quang', 'Trường Hồng Kiếm Quang', 'Sương Hoa Kiếm Khí', 'Tứ Tượng Kiếm Trận', 'Cự Kiếm Trấn Sơn', 'Hiến Tế Kiếm Tâm', 'Thanh Trúc Phong Vân Kiếm Hạp', 'Kiếm Linh', 'Kiếm Tâm Thông Minh', 'Dưỡng Kiếm Quyết',
      'Chữ Phá', 'Phán Bút Trọng Kích', 'Mực Long Trục', 'Mực Vũ Phiến', 'Chữ Cấm', 'Mực Trì Thiên Hạ', 'Văn Khế Giáng', 'Bút Trận Hoàn Vũ', 'Nghiên Bút Linh', 'Văn Tâm Hộ Thể', 'Tĩnh Tâm Diễn Bút', 'Không Thành Kế'}
CU = {'nho-mon': [], 'kiem-tong': [('Xuyên Vân Kiếm', 'Lao 5 ô, trúng thì bấm lần nữa để đâm tiếp'), ('Khiêu Nguyệt Kiếm', 'Chém vòng rộng 120 độ, đối thủ khựng lại'), ('Hồi Phong Phi Kiếm', 'Kiếm bay 7 ô rồi quay về, trúng được hai lượt'), ('Thập Kiếm Tề Phi', 'Toả 3, 6 hoặc 10 phi kiếm tuỳ Kiếm Ý đang có')],
      'dan-tong': [('Đan Hỏa', 'Thổi lửa hình quạt, để lại vệt cháy'), ('Phục Đan', 'Uống đan: hồi máu, lần sau tăng tốc'), ('Trấn Lô', 'Lò đan rơi xuống chắn đường, thổi lửa vào thì nổ'), ('Liên Hỏa', 'Đoá sen lửa bay chậm, chạm là nổ rộng')]}
THU = ['Một mục tiêu', 'Đường thẳng', 'Quạt', 'Vùng', 'Quanh mình', 'Bẫy', 'Hộ thân', 'Tuyệt kỹ']; g = json.load(open('../../chieu/ky-nang/goi.json')); bo = {}
for k in g['kyNang']:
    if k.get('phai') in CU and k['id'] in g['loai']: bo.setdefault(k['phai'], []).append((k['ten'].split(' · ')[0], re.sub(r'\. (Tốn|Cần|Thêm) \d.*$', '', g['chieu'][k['id']]['ta']), g['loai'][k['id']]))
for p, ds in CU.items(): bo[p] += [(t, m, g['loai'][t]) for t, m in ds]; bo[p] = [[t, m + '.', l, 3 if l == 'Tuyệt kỹ' else 2 if t in T2 else 1] for t, m, l in sorted(bo[p], key=lambda x: THU.index(x[2]))]
open('trang/goi-sach.js', 'w').write('// Do xuat.py làm ra, đừng sửa tay. [tên, công dụng, loại, tầng]\nwindow.GOI_SACH = ' + json.dumps(bo, ensure_ascii=False, indent=1) + ';\n')
