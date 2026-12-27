CW,CH,GX,GY,X0,Y0=560,336,90,52,30,24; HH=1284
MAU={'Chính đạo':'#7ab8ff','Yêu tộc':'#86d67c','Ma đạo':'#ff7a66','Quỷ':'#c3a0ff','Ngoài ba phe':'#e2dcc0'}
T,D_,B,X='t','d','b','x'  # thành/làng, dã ngoại, bí cảnh, map đấu
R={(0,0):('Sa mạc','mới thêm',None,'Ngoài ba phe',[('Ốc đảo','thành trung lập',T,0),('Đồi cát','',D_,0),('Thành cổ bị vùi','',B,0)]),
(1,0):('Tuyết Nguyên','bắc',(330,72),'Ngoài ba phe',[('Hẻm núi tượng cổ','Cự nhân',T,1),('Đồng tuyết','map đấu',X,1),('Hồ băng','',D_,0),('Tháp băng','',B,0)]),
(2,0):('Đảo trên mây','trời',(545,42),'Ngoài ba phe',[('Đảo chính','Vũ tộc',T,1),('Cầu mây','',D_,0),('Đảo tháp','',B,0)]),
(0,1):('Rừng trúc','tây',(115,140),'Yêu tộc',[('Bộ lạc vật tổ','Vu tộc',T,1),('Trúc Lâm','map đấu',X,1),('Rừng già có suối','Yêu tộc',T,1),('Rừng Sương','map đêm',B,1)]),
(1,1):('Làng chân núi','làm trước',(320,150),'Chính đạo',[('Hang linh thạch','',B,0),('Sân tông môn','',T,0),('Làng','Nhân tộc',T,1),('Ruộng bậc thang','',D_,0),('Thành lớn','trung lập',T,0),('Phường thị biên','Bán yêu',T,1)]),
(2,1):('Biển san hô','đông',(550,145),'Ngoài ba phe',[('Làng san hô','Giao nhân',T,1),('Đảo hoang','',D_,0),('Long cung','Long tộc',T,1),('Tàu đắm','',B,0)]),
(0,2):('Bến U Minh','tây nam',(85,250),'Quỷ',[('Bến đò','Quỷ tộc',T,1),('Rừng khô','',D_,0),('Đầm ma trơi','',D_,0),('Cổ mộ','',B,0)]),
(1,2):('Đồi hoa đào','nam',(310,245),'Yêu tộc',[('Thung lũng linh dược','Linh tộc',D_,1),('Kỳ Bàn','map đấu',X,1),('Miếu cũ','Hồ tộc',T,1),('Mê trận hoa đào','',B,0)]),
(2,2):('Đất nứt dung nham','đông nam',(545,245),'Ma đạo',[('Đồng nứt','Ma tộc',T,1),('Sông dung nham','',D_,0),('Hang lửa','',B,0),('Ma Môn','map đấu',X,1)])}
P4=[(.27,.46),(.73,.46),(.27,.82),(.73,.82)]; P3=[(.5,.46),(.27,.82),(.73,.82)]; P6=[(.18,.46),(.5,.44),(.5,.82),(.82,.46),(.16,.82),(.82,.82)]
E4=[(0,1),(1,3),(3,2),(2,0)]; E3=[(0,1),(1,2),(2,0)]; E6=[(0,1),(1,2),(2,3),(2,4),(2,5),(0,4),(3,5)]
cell=lambda c,r:(X0+c*(CW+GX),Y0+r*(CH+GY)); svg=[];html=[]
ST={'bo':('#f0dc9f',9,''),'thuyen':('#6fd0e8',8,'4 16'),'bay':('#f3a6d0',8,'22 14')}
def line(x1,y1,x2,y2,k):
    s=ST[k]; svg.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#0a0a18" stroke-width="{s[1]+8}"/><line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{s[0]}" stroke-width="{s[1]}" stroke-dasharray="{s[2]}" stroke-linecap="{"round" if k=="thuyen" else "butt"}"/>')
def mid(c,r,s): x,y=cell(c,r); return {'l':(x,y+CH/2),'r':(x+CW,y+CH/2),'t':(x+CW/2,y),'b':(x+CW/2,y+CH),'bl':(x+4,y+CH-4),'br':(x+CW-4,y+CH-4),'tl':(x+4,y+4),'tr':(x+CW-4,y+4)}[s]
for a,s,b,t,k in [((0,0),'r',(1,0),'l','bo'),((0,0),'b',(0,1),'t','bo'),((1,1),'l',(0,1),'r','bo'),((1,1),'t',(1,0),'b','bo'),((1,1),'b',(1,2),'t','bo'),((0,1),'b',(0,2),'t','bo'),((0,2),'r',(1,2),'l','bo'),((1,2),'r',(2,2),'l','bo'),((1,1),'br',(2,2),'tl','bo'),((2,1),'b',(2,2),'t','bo'),((1,1),'r',(2,1),'l','thuyen'),((1,1),'bl',(0,2),'tr','thuyen'),((1,0),'r',(2,0),'l','bay'),((2,1),'t',(2,0),'b','bay')]: line(*mid(*a,s),*mid(*b,t),k)
n_all=0
CG={'Sa mạc': 4, 'Tuyết Nguyên': 3, 'Đảo trên mây': 5, 'Rừng trúc': 2, 'Làng chân núi': 1, 'Biển san hô': 3, 'Bến U Minh': 5, 'Đồi hoa đào': 2, 'Đất nứt dung nham': 4}
BAC=['','Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần']
MB=['','#fff0b8','#9be3c1','#ffcf5a','#ff9ec2','#a9c8ff']
for (c,r),(n,g,uv,ph,ks) in R.items():
    x,y=cell(c,r); P,E={4:(P4,E4),3:(P3,E3),6:(P6,E6)}[len(ks)]; n_all+=len(ks)
    if uv: bg=f'background:url(nen3.png) -{min(max(uv[0]*3-CW/2,0),1920-CW)}px -{min(max(uv[1]*3-CH/2,0),888-CH)}px'
    else: bg='background:url(sa.png)'
    inner=''.join(f'<line x1="{P[a][0]*CW}" y1="{P[a][1]*CH+4}" x2="{P[b][0]*CW}" y2="{P[b][1]*CH+4}"/>' for a,b in E)
    nd=''.join(f'<div class="n {k}" style="left:{px*100}%;top:calc({py*100}% + 4px)"><b>{m}</b>{f"<i>{h}</i>" if h else ""}{"<s></s>" if tl else ""}</div>' for (m,h,k,tl),(px,py) in zip(ks,P))
    html.append(f'<div class="c {"f" if (c,r)==(1,1) else ""}" style="left:{x}px;top:{y}px;{bg}"><div class="d"></div><svg width="{CW}" height="{CH}">{inner}</svg><div class="h" style="border-color:{MAU[ph]}">{n}<u style="background:{MAU[ph]}">{ph}</u></div><div class="cg"><b style="background:{MB[CG[n]]}">{CG[n]}</b>{'Bắt đầu, ' if CG[n]==1 else 'Mở khi đạt '}{BAC[CG[n]]}</div>{nd}</div>')
L=lambda k,cap:f'<svg width="70" height="16"><line x1="6" x2="70" y1="8" y2="8" stroke="{ST[k][0]}" stroke-width="8" stroke-dasharray="{ST[k][2]}" stroke-linecap="{cap}"/></svg>'
K=lambda k,t:f'<p><em class="{k}"></em>{t}</p>'
html.append(f'<div class="lg" style="top:{Y0+3*CH+2*GY+16}px"><h1>{len(R)} vùng, {n_all} khu nhỏ</h1>{K("t","thành, làng: nhiệm vụ, mua bán, học chiêu")}{K("d","dã ngoại: luyện quái, hái thuốc")}{K("b","bí cảnh: phó bản, trùm")}{K("x","map đấu: tranh chấp")}<p><q></q>có trong tài liệu 1, 2</p><p>{L("bo","butt")}đi bộ</p><p>{L("thuyen","round")}đi thuyền</p><p>{L("bay","butt")}bay, truyền tống</p></div>')
open('i.html','w').write(f'''<meta charset=utf8><style>@font-face{{font-family:V;src:url(VT323.ttf)}}*{{box-sizing:border-box;margin:0}}body{{width:1920px;height:{HH}px;background:#12142a;font-family:V;position:relative;color:#f4ead0}}
body>svg{{position:absolute;left:0;top:0}}.c{{position:absolute;width:{CW}px;height:{CH}px;border:4px solid #5c6898;outline:4px solid #0a0a18;image-rendering:pixelated;overflow:hidden}}.f{{border-color:#f0c45c}}
.d{{position:absolute;inset:0;background:rgba(14,16,38,.42)}}.c svg{{position:absolute;left:0;top:0}}.c svg line{{stroke:#f0dc9f;stroke-width:5;stroke-dasharray:10 7}}
.h{{position:absolute;left:0;top:0;right:0;background:rgba(14,16,38,.9);font-size:40px;line-height:46px;padding:0 14px;color:#ffd878;border-bottom:4px solid}}.h span{{font-size:27px;color:#c8cbe6;margin-left:14px}}
.n{{position:absolute;transform:translate(-50%,-50%);background:#141632;border:4px solid;padding:1px 9px 3px;text-align:center;white-space:nowrap;line-height:27px}}.n b{{font-weight:400;font-size:30px;display:block}}.n i{{font-style:normal;font-size:24px;line-height:22px;display:block;color:#c9cdea}}
.t{{border-color:#f0c45c;background:#3a3018}}.d.n,em.d{{border-color:#7fc97a;background:#17331f;inset:auto}}.b{{border-color:#c08cff;background:#2d1c4a}}.x{{border-color:#ff8d5c;background:#4a1f1c}}s,q{{position:absolute;right:-7px;top:-7px;width:15px;height:15px;background:#fff6d0;border:3px solid #0a0a18}}q{{position:static;display:inline-block;margin-right:14px;width:19px;height:19px}}q:before,q:after{{content:none}}
.f .n b{{font-size:28px}}.f .n{{padding:1px 6px 3px}}u{{text-decoration:none;color:#12142a;font-size:28px;line-height:32px;padding:0 10px}}.h u{{position:absolute;right:10px;top:7px}}
.cg{{position:absolute;left:0;top:50px;right:0;height:36px;background:rgba(14,16,38,.78);font-size:29px;line-height:34px;color:#f4ead0}}.cg b{{display:inline-block;width:38px;height:36px;margin-right:12px;text-align:center;color:#12142a;font-weight:400;font-size:36px}}.lg{{position:absolute;left:30px;width:1860px;display:grid;grid-template-columns:390px 640px 470px 330px;row-gap:4px;column-gap:6px;align-items:center}}h1{{font-weight:400;font-size:46px;line-height:46px;color:#ffd878;grid-row:1/4}}.lg p{{font-size:31px;line-height:38px;white-space:nowrap}}.lg p svg{{margin-right:14px}}em{{display:inline-block;width:40px;height:24px;border:4px solid;margin:0 14px -4px 0;position:static!important}}</style>
<svg width=1920 height={HH}>{"".join(svg)}</svg>{"".join(html)}''')
