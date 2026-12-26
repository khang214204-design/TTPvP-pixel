"""Cắt chân dung trưởng làng từ ảnh mẫu (mau/anh-mau.webp), bỏ nền.
python3 chan_dung.py <isnet-anime.onnx>  ->  ../trang/cd-truong-lang.webp
Mô hình tách nền: https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-anime.onnx (cần onnxruntime, opencv, numpy, Pillow)."""
import sys
from pathlib import Path
import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

D = Path(__file__).resolve().parent
TREN, DUOI = 190, 1016  # chỉ lấy phần trên bảng tên, theo ảnh rộng 2576
im = Image.open(D / '../mau/anh-mau.webp').convert('RGB')
k = im.width / 2576
c = im.crop([round(v * k) for v in (120, 180, 880, 1080)])
S = ort.InferenceSession(sys.argv[1])
t = 1024 / max(c.size)
nho = c.resize((round(c.width * t), round(c.height * t)), Image.LANCZOS)
a = np.zeros((1024, 1024, 3), np.float32)
a[:nho.height, :nho.width] = np.asarray(nho) / 255 - [.485, .456, .406]
y = S.run(None, {S.get_inputs()[0].name: a.transpose(2, 0, 1)[None]})[0][0, 0]
m = np.asarray(Image.fromarray((np.clip(y, 0, 1)[:nho.height, :nho.width] * 255).astype(np.uint8)).resize(c.size, Image.LANCZOS)).astype(np.float32) / 255
rgb = np.asarray(c).astype(np.float32)
m = np.clip((m - .45) / .45, 0, 1)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
H, W = m.shape
yy, xx = np.mgrid[:H, :W]
u, v = xx / W, yy / H  # hai chỗ lẫn nền: cỏ lọt giữa lọn tóc bên trái, hòn đá sau vai phải
m[(u < .42) & (v > .36) & (v < .52) & (g > r + 14) & (g > b + 14)] = 0
m[(u > .728) & (v > .44) & (v < .5) & (v < .497 + (u - .74) * .33)] = 0
n, nhan, tk, _ = cv2.connectedComponentsWithStats((m > .1).astype(np.uint8))
m[nhan != 1 + tk[1:, 4].argmax()] = 0
m = cv2.GaussianBlur(cv2.erode(m, np.ones((2, 2))), (0, 0), .7)
rong = cv2.inpaint(rgb.astype(np.uint8), (m < .9).astype(np.uint8), 3, cv2.INPAINT_TELEA)  # màu viền lấy từ trong ra, hết ám nền
ra = np.dstack([np.where(m[..., None] < .9, rong, rgb), m * 255]).astype(np.uint8)
o = Image.fromarray(ra).crop((0, round((TREN - 180) * k), W, round((DUOI - 180) * k)))
o = o.crop(o.getbbox())
o = o.resize((round(o.width * 860 / o.height), 860), Image.LANCZOS)
o.save(D / '../trang/cd-truong-lang.webp', quality=88, method=6)
print(o.size)
