"""Gộp 947 hình của người tự tạo (choi/tao/di) thành 33 file để đưa trang đi thử lên một lượt (mỗi lượt tối đa 256 file).
Mỗi dáng người hai gói: chinh là đầu, đuôi, đòn đánh và áo hay dùng; phu là áo còn lại, chỉ nạp khi mặc tới.
Hình người, quái, chiêu gộp vào hinh-goi.js: file này đứng trước để ai hỏi hình nào thì lấy trong gói.
Chạy: python3 dong_goi.py <thư mục ra, xoá làm lại>; ra trọn trang đi thử khoảng 100 file, đưa nguyên lên. Nhớ chạy thu.js, thu_dan.js trên bản này trước khi đưa."""
import base64, json, os, re, shutil, sys
CHOI, TRANG = '../choi', sys.argv[1]; D, RA = CHOI + '/tao/di', TRANG + '/tao'
if os.path.exists(TRANG): assert os.path.exists(TRANG + '/index.html') or not os.listdir(TRANG), 'thư mục ra đang có thứ khác'; shutil.rmtree(TRANG)
shutil.copytree(CHOI, TRANG, ignore=lambda d, fs: [f for f in fs if f.endswith(('.md', '.py')) or f == '__pycache__' or os.path.join(d, f) == D])
os.makedirs(f'{RA}/goi')
HAY = ['kiem-tong', 'dan-tong', 'nho-mon', 'tho-ngan', 'tho-dai', 'dao-mon', 'phat-mon', 'khi-tong']; goi, o = {}, {}
for f in sorted(os.listdir(D)):
    t = f[:-5]; m = re.match(r'(?:ao|duoi|bay|danh|muot|dau)-(nam|nu)-(thieu|thanh|trung|lao)(-cu(?=-|$))?(?:-(.+))?$', t)
    g = 'chung' if not m else f"{m[1]}-{m[2]}{m[3] or ''}-" + ('phu' if re.match('ao|bay', t) and m[4] not in HAY else 'chinh')
    goi.setdefault(g, {})[t] = json.load(open(f'{D}/{f}')); o[t] = g
for g, v in goi.items(): json.dump(v, open(f'{RA}/goi/{g}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
s = open('../choi/tao/nguon.js').read(); assert 'GOI = null' in s
open(f'{RA}/nguon.js', 'w').write(s.replace('GOI = null', 'GOI = ' + json.dumps(o, separators=(',', ':'))))
print(len(goi), 'gói, lớn nhất', max(os.path.getsize(f'{RA}/goi/{g}.json') for g in goi) // 1024, 'KB')

# ---- hình nhỏ vào một file
GOP, LOAI, hinh = ['nguoi', 'chieu/nguoi', 'chieu/trum', 'phi-hanh/phi-kiem'], {'webp': 'image/webp', 'png': 'image/png'}, {}
for g in GOP:
    for d, _, fs in os.walk(f'{TRANG}/{g}'):
        for f in sorted(fs):
            if (l := LOAI.get(f.split('.')[-1])): p = f'{d}/{f}'; hinh[os.path.relpath(p, TRANG)] = f'data:{l};base64,' + base64.b64encode(open(p, 'rb').read()).decode(); os.remove(p)
MA = '''{ const cu = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { ...cu, set(v) { cu.set.call(this, GOI_HINH[v] || v); } }); }'''
open(f'{TRANG}/hinh-goi.js', 'w').write('// Gói hình do dong_goi.py làm ra, đừng sửa tay.\nconst GOI_HINH = ' + json.dumps(hinh, separators=(',', ':')) + ';\n' + MA + '\n')
h = open(f'{TRANG}/index.html').read(); a = '<script src="ngang.js"></script>'; assert h.count(a) == 1
open(f'{TRANG}/index.html', 'w').write(h.replace(a, '<script src="hinh-goi.js"></script>\n' + a))
print(len(hinh), 'hình gộp;', sum(len(f) for _, _, f in os.walk(TRANG)), 'file cả trang')
