CW,CH,GX,GY,X0,Y0=560,326,90,62,30,28
MAU={'Chính đạo':'#7ab8ff','Yêu tộc':'#86d67c','Ma đạo':'#ff7a66','Quỷ':'#c3a0ff','Ngoài ba phe':'#e2dcc0'}
PHE={(1,1):('Chính đạo','Kiếm tông, Đạo môn, Nho môn, Khí tông'),(0,1):('Yêu tộc','Ngự thú tông, Ngũ độc môn'),(1,2):('Yêu tộc','Đan tông, Hợp Hoan tông'),(2,2):('Ma đạo','Huyết sát tông'),(0,2):('Quỷ','Quỷ tông, Sát thủ lâu'),(2,1):('Ngoài ba phe','Âm luật môn, Thương hội'),(2,0):('Ngoài ba phe','Trận tông'),(1,0):('Ngoài ba phe','Phật môn, Khôi lỗi môn')}
# (cột,hàng): tên, ghi chú, tâm ảnh nền (px gốc), khu: (tên, ghi chú, từ tài liệu?)
R={(1,0):('Tuyết Nguyên','bắc',(330,72),[('Hẻm núi tượng cổ','Cự nhân',1),('Tháp băng','',0),('Hồ băng','',0),('Đồng tuyết','map đấu, tranh chấp',1)]),
(2,0):('Đảo trên mây','trời đông bắc',(545,42),[('Đảo chính','Vũ tộc',1),('Đảo tháp','',0),('Cầu mây','',0)]),
(0,1):('Rừng trúc','tây',(115,140),[('Bộ lạc vật tổ','Vu tộc',1),('Trúc Lâm','map đấu, tranh chấp',1),('Rừng Sương','map đêm',1),('Rừng già có suối','Yêu tộc',1)]),
(1,1):('Làng chân núi','ở giữa, làm trước',(320,150),[('Hang linh thạch','',0),('Sân tông môn','',0),('Làng','Nhân tộc, sảnh',1),('Ruộng bậc thang','',0),('Bến sông','',0),('Phường thị biên','Bán yêu, trung lập',1)]),
(2,1):('Biển san hô','đông',(550,145),[('Bến cảng','',0),('Đảo hoang','',0),('Làng san hô','Giao nhân',1),('Long cung','Long tộc',1)]),
(0,2):('Bến U Minh','tây nam',(85,250),[('Rừng khô','',0),('Bãi mộ cổ','',0),('Đầm ma trơi','',0),('Bến đò','Quỷ tộc',1)]),
(1,2):('Đồi hoa đào','nam',(310,245),[('Thung lũng linh dược','Linh tộc',1),('Đồi đào','',0),('Miếu cũ','Hồ tộc',1),('Kỳ Bàn','map đấu, tranh chấp',1)]),
(2,2):('Đất nứt dung nham','đông nam',(545,245),[('Đồng nứt','Ma tộc',1),('Sông dung nham','',0),('Hang lửa','',0),('Ma Môn','đảo đá, biển mây',1)])}
P4=[(.27,.35),(.73,.35),(.27,.68),(.73,.68)]; P3=[(.5,.35),(.27,.68),(.73,.68)]; P6=[(.19,.40),(.5,.40),(.81,.40),(.19,.78),(.5,.78),(.81,.78)]
E4=[(0,1),(1,3),(3,2),(2,0)]; E3=[(0,1),(1,2),(2,0)]; E6=[(0,1),(1,2),(2,5),(5,4),(4,3),(3,0),(1,4)]
# làng: thứ tự nút theo vị trí: hang, sân, làng(phải trên) -> đặt lại để làng ở giữa dưới
P6=[(.18,.34),(.5,.32),(.5,.67),(.82,.34),(.16,.69),(.82,.69)]; E6=[(0,1),(1,2),(2,3),(2,4),(2,5),(0,4),(3,5)]
cell=lambda c,r:(X0+c*(CW+GX),Y0+r*(CH+GY))
svg=[];html=[]
def line(x1,y1,x2,y2,k):
    st={'bo':('#f0dc9f',9,''),'thuyen':('#6fd0e8',8,'4 16'),'bay':('#f3a6d0',8,'22 14')}[k]
    svg.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#0a0a18" stroke-width="{st[1]+8}"/><line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{st[0]}" stroke-width="{st[1]}" stroke-dasharray="{st[2]}" stroke-linecap="{"round" if k=="thuyen" else "butt"}"/>')
def mid(c,r,s): x,y=cell(c,r); return {'l':(x,y+CH/2),'r':(x+CW,y+CH/2),'t':(x+CW/2,y),'b':(x+CW/2,y+CH),'bl':(x+4,y+CH-4),'br':(x+CW-4,y+CH-4),'tl':(x+4,y+4),'tr':(x+CW-4,y+4)}[s]
for a,s,b,t,k in [((1,1),'l',(0,1),'r','bo'),((1,1),'t',(1,0),'b','bo'),((1,1),'b',(1,2),'t','bo'),((0,1),'b',(0,2),'t','bo'),((0,2),'r',(1,2),'l','bo'),((1,2),'r',(2,2),'l','bo'),((1,1),'br',(2,2),'tl','bo'),((2,1),'b',(2,2),'t','bo'),((1,1),'r',(2,1),'l','thuyen'),((1,1),'bl',(0,2),'tr','thuyen'),((1,0),'r',(2,0),'l','bay'),((2,1),'t',(2,0),'b','bay')]:
    line(*mid(*a,s),*mid(*b,t),k)
for (c,r),(n,g,(ux,uy),ks) in R.items():
    x,y=cell(c,r); P,E={4:(P4,E4),3:(P3,E3),6:(P6,E6)}[len(ks)]; S=3
    bx=min(max(ux*S-CW/2,0),1920-CW); by=min(max(uy*S-CH/2,0),888-CH); first=(c,r)==(1,1)
    inner=''.join(f'<line x1="{P[a][0]*CW}" y1="{P[a][1]*CH+4}" x2="{P[b][0]*CW}" y2="{P[b][1]*CH+4}"/>' for a,b in E)
    nd=''.join(f'<div class="n {"tl" if t else ""}" style="left:{px*100}%;top:calc({py*100}% + 4px)"><b>{m}</b>{f"""<i class={"x" if "tranh" in h else "y"}>{h}</i>""" if h else ""}</div>' for (m,h,t),(px,py) in zip(ks,P))
    html.append(f'<div class="c {"f" if first else ""}" style="left:{x}px;top:{y}px;background-position:-{bx}px -{by}px"><div class="d"></div><svg width="{CW}" height="{CH}">{inner}</svg><div class="t" style="border-color:{MAU[PHE[c,r][0]]}">{n}<span>{g if not first else 'làm trước'}</span><u style="background:{MAU[PHE[c,r][0]]}">{PHE[c,r][0]}</u></div>{nd}<div class="p">Phái: {PHE[c,r][1]}</div></div>')
x,y=cell(0,0)
L=lambda c,d,cap='butt':f'<svg width="70" height="16"><line x1="6" x2="70" y1="8" y2="8" stroke="{c}" stroke-width="8" stroke-dasharray="{d}" stroke-linecap="{cap}"/></svg>'
chip=''.join(f'<u style="background:{m}">{k}</u>' for k,m in MAU.items())
html.append(f'''<div class="lg" style="left:{x}px;top:{y}px"><h1>8 vùng, 33 khu nhỏ</h1><div class="ch">{chip}</div><p>{L('#f0dc9f','')}đi bộ</p><p>{L('#6fd0e8','4 16','round')}đi thuyền</p><p>{L('#f3a6d0','22 14')}bay hoặc trận truyền tống</p><p><em class="k1"></em>khu có trong tài liệu 1, 2</p><p><em></em>khu mình đề xuất thêm</p><p style="color:#ffab7a">phe và phái của từng vùng: đề xuất</p></div>''')
open('i.html','w').write(f'''<meta charset=utf8><style>@font-face{{font-family:V;src:url(VT323.ttf)}}*{{box-sizing:border-box;margin:0}}body{{width:1920px;height:1158px;background:#12142a;font-family:V;position:relative;color:#f4ead0}}
body>svg{{position:absolute;left:0;top:0}}.c{{position:absolute;width:{CW}px;height:{CH}px;background:url(nen3.png);border:4px solid #5c6898;outline:4px solid #0a0a18;image-rendering:pixelated;overflow:hidden}}.f{{border-color:#f0c45c}}
.d{{position:absolute;inset:0;background:rgba(14,16,38,.42)}}.c svg{{position:absolute;left:0;top:0}}.c svg line{{stroke:#f0dc9f;stroke-width:5;stroke-dasharray:10 7}}
.t{{position:absolute;left:0;top:0;right:0;background:rgba(14,16,38,.9);font-size:40px;line-height:46px;padding:0 14px;color:#ffd878;border-bottom:4px solid}}.t span{{font-size:27px;color:#c8cbe6;margin-left:14px}}
.n{{position:absolute;transform:translate(-50%,-50%);background:#141632;border:3px solid #8791c2;padding:1px 9px 3px;text-align:center;white-space:nowrap;line-height:27px}}.n b{{font-weight:400;font-size:30px;display:block}}.n i{{font-style:normal;font-size:24px;line-height:22px;display:block;color:#b9e6cf}}.tl{{border-color:#f0c45c}}.f .n b{{font-size:28px}}.f .n{{padding:1px 6px 3px}}
.lg{{position:absolute;width:{CW}px;height:{CH}px;padding:4px 6px}}h1{{font-weight:400;font-size:50px;line-height:50px;color:#ffd878;margin-bottom:6px}}.lg p{{font-size:32px;line-height:37px}}u{{text-decoration:none;color:#12142a;font-size:28px;line-height:32px;padding:0 10px}}.t u{{position:absolute;right:10px;top:7px}}.ch{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}}.p{{position:absolute;left:0;right:0;bottom:0;background:rgba(14,16,38,.9);font-size:28px;line-height:36px;padding:0 14px;color:#dfe2f5}}i.x{{color:#ffab7a!important}}.lg p svg{{margin-right:16px}}em{{display:inline-block;width:44px;height:26px;border:4px solid #8791c2;background:#141632;margin:0 29px -4px 13px}}.k1{{border-color:#f0c45c}}</style>
<svg width=1920 height=1158>{"".join(svg)}</svg>{"".join(html)}''')
