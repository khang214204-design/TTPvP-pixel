import sys, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path[:0]=['/tmp/w/cd','/tmp/w/tx']
import cd2, tuy_bien as tb
from PIL import Image
hx=lambda r:['#%02x%02x%02x'%tuple(int(v) for v in c) for c in r]
def mot(ten,d,w=540,nen='#93a6d1'):
    q=hx(tb.DA[d['da']]); cd2.bang_mau(hx(tb.TOC[d['toc_mau']]),(q+q[-1:])[:4],d['trong'],**({'xanh':d['ao']} if 'ao' in d else {}))
    Path(f'{ten}.svg').write_text(cd2.ve(d))
    return ten,w,nen
def chup(a):
    ten,w,nen=a; subprocess.run(['node','chup.js',ten+'.svg',ten+'.png',str(w),str(round(w*1436/1080)),nen],check=True); return Image.open(ten+'.png').convert('RGB')
DS=[dict(gioi='nam',toc='duoi-ngua',mai='roi',may='ngang',mieng='cuoi',dau=('tan-nhang',),toc_mau='nau',da='trang',trong='#b06f35'),
 dict(gioi='nu',toc='xoa',mai='ngang',may='lieu',mieng='son',toc_mau='den',da='trang',trong='#3f6fb0'),
 dict(gioi='nam',toc='nua-bui',mai='chu-m',may='kiem',mieng='mim',toc_mau='bac',da='trang',trong='#7a52a8'),
 dict(gioi='nu',toc='duoi-ngua',mai='lech',may='lieu',mieng='cuoi',toc_mau='do',da='ngam',trong='#3f8a5c'),
 dict(gioi='nam',toc='ngan',mai='roi',may='kiem',mieng='cuoi',toc_mau='huyen',da='nau',trong='#b4771e'),
 dict(gioi='nu',toc='xoa',mai='chu-m',may='lieu',mieng='cuoi',toc_mau='bac',da='trang',trong='#c23a2e',dac_diem='tai-cao')]
if __name__=='__main__':
    A=[mot(f'k{i}',d) for i,d in enumerate(DS)]
    with ThreadPoolExecutor(3) as p: I=list(p.map(chup,A))
    s=Image.new('RGB',(1620,1436))
    for i,m in enumerate(I): s.paste(m,(i%3*540,i//3*718))
    s.save('k.png')
