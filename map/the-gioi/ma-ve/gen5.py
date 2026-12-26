CW,CH,GX,GY,X0,Y0=586,366,51,44,30,24; HH=1370
MAU={'Chính đạo':'#7ab8ff','Yêu tộc':'#86d67c','Ma đạo':'#ff7a66','Quỷ':'#c3a0ff','Ngoài ba phe':'#e2dcc0'}
C,T,S_,D_,B,X='c','t','s','d','b','x'  # thành, làng, sơn môn, dã ngoại, bí cảnh, map đấu. Khu đầu mỗi danh sách là thành ở giữa
Z='z'  # cấm địa, luôn đứng cuối danh sách, chỉ nối với khu ngay trước nó
R={(0,0):('U Minh','bến sông',(85,250),'Quỷ',[('Thành đêm','',C,0),('Bến đò','Quỷ tộc',T,1),('Quỷ tông','',S_,0),('Rừng khô','',D_,0),('Đầm ma trơi','',D_,0),('Cổ mộ','',B,0),('Bờ Bên Kia','cấm địa',Z,0)]),
(1,0):('Bắc Nguyên','tuyết',(330,72),'Ngoài ba phe',[('Thành băng','',C,0),('Hẻm núi tượng cổ','Cự nhân',T,1),('Đồng tuyết','map đấu',X,1),('Thảo nguyên','',D_,0),('Khôi lỗi môn','',S_,0),('Tháp băng','',B,0),('Vực Băng','cấm địa',Z,0)]),
(2,0):('Vân Đảo','trên mây',(545,42),'Ngoài ba phe',[('Thành mây','',C,0),('Đảo chính','Vũ tộc',T,1),('Trận tông','',S_,0),('Cầu mây','',D_,0),('Thác trời','',D_,0),('Đảo tháp','',B,0),('Tầng Sấm','cấm địa',Z,0)]),
(0,1):('Tây Mạc','sa mạc',None,'Ngoài ba phe',[('Thành ốc đảo','',C,0),('Phật môn','',S_,0),('Khí tông','',S_,0),('Sát thủ lâu','',S_,0),('Đồi cát','',D_,0),('Mỏ quặng','',D_,0),('Thành cổ bị vùi','',B,0),('Biển Cát Đen','cấm địa',Z,0)]),
(1,1):('Trung Châu','làng chân núi',(320,150),'Chính đạo',[('Thành lớn','các phái thu đồ',C,0),('Nho môn','',S_,0),('Kiếm tông','',S_,0),('Đạo môn','',S_,0),('Ruộng bậc thang','',D_,0),('Hang linh thạch','',B,0),('Làng','Nhân tộc',T,1),('Phường thị biên','Bán yêu',T,1),('Hẻm Phong Ấn','cấm địa',Z,0)]),
(2,1):('Đông Hải','san hô',(550,145),'Ngoài ba phe',[('Thành cảng','',C,0),('Làng san hô','Giao nhân',T,1),('Long cung','Long tộc',T,1),('Âm luật môn','',S_,0),('Thương hội','',S_,0),('Đảo hoang','',D_,0),('Tàu đắm','',B,0),('Vực Xoáy','cấm địa',Z,0)]),
(0,2):('Ma Vực','dung nham',(545,245),'Ma đạo',[('Thành lửa','',C,0),('Đồng nứt','Ma tộc',T,1),('Huyết sát tông','',S_,0),('Sông dung nham','',D_,0),('Ma Môn','map đấu',X,1),('Hang lửa','',B,0),('Miệng Núi Lửa','cấm địa',Z,0)]),
(1,2):('Nam Cương','rừng trúc',(115,140),'Yêu tộc',[('Thành gỗ','',C,0),('Bộ lạc vật tổ','Vu tộc',T,1),('Ngự thú tông','',S_,0),('Trúc Lâm','map đấu',X,1),('Ngũ độc môn','',S_,0),('Suối đá','',D_,0),('Rừng già có suối','Yêu tộc',T,1),('Rừng Sương','cấm địa đêm',Z,1)]),
(2,2):('Đào Nguyên','đồi hoa đào',(310,245),'Yêu tộc',[('Thành hoa','',C,0),('Đan tông','',S_,0),('Miếu cũ','Hồ tộc',T,1),('Hợp Hoan tông','',S_,0),('Kỳ Bàn','map đấu',X,1),('Mê trận','',B,0),('Thung lũng linh dược','Linh tộc',T,1),('Rừng Đào Héo','cấm địa',Z,0)])}
HOC={'U Minh':'tài liệu 1','Bắc Nguyên':'Cổ Chân Nhân','Vân Đảo':'tài liệu 1, Tru Tiên','Tây Mạc':'Già Thiên, Cổ Chân Nhân','Trung Châu':'Già Thiên, Cổ Chân Nhân','Đông Hải':'Cổ Chân Nhân, Võ Động','Ma Vực':'Phàm Nhân, Tru Tiên','Nam Cương':'Già Thiên, Tru Tiên','Đào Nguyên':'tài liệu 1'}
Y1,Y2,Y3=.375,.62,.865
P9=[(.5,Y2),(.17,Y1),(.5,Y1),(.83,Y1),(.17,Y2),(.83,Y2),(.12,Y3),(.45,Y3),(.82,Y3)]; P8=[(.5,Y2),(.17,Y1),(.5,Y1),(.83,Y1),(.17,Y2),(.83,Y2),(.27,Y3),(.73,Y3)]; P7=[(.5,Y2),(.27,Y1),(.73,Y1),(.16,Y2),(.84,Y2),(.27,Y3),(.73,Y3)]; P6=[(.5,Y2),(.27,Y1),(.73,Y1),(.17,Y3),(.5,Y3),(.83,Y3)]
hub=lambda n,ex:[(0,i) for i in range(1,n-1)]+ex+[(n-2,n-1)]
E9=hub(9,[(1,2),(2,3),(6,7)]); E8=hub(8,[(1,2),(2,3)]); E7=hub(7,[(1,2)])
cell=lambda c,r:(X0+c*(CW+GX),Y0+r*(CH+GY)); svg=[];html=[]
ST={'bo':('#f0dc9f',9,''),'thuyen':('#6fd0e8',8,'4 16'),'bay':('#f3a6d0',8,'22 14')}
def line(x1,y1,x2,y2,k):
    s=ST[k]; svg.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#0a0a18" stroke-width="{s[1]+8}"/><line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{s[0]}" stroke-width="{s[1]}" stroke-dasharray="{s[2]}" stroke-linecap="{"round" if k=="thuyen" else "butt"}"/>')
def mid(c,r,s): x,y=cell(c,r); return {'l':(x,y+CH/2),'r':(x+CW,y+CH/2),'t':(x+CW/2,y),'b':(x+CW/2,y+CH),'bl':(x+4,y+CH-4),'br':(x+CW-4,y+CH-4),'tl':(x+4,y+4),'tr':(x+CW-4,y+4)}[s]
for a,s,b,t,k in [((1,1),'t',(1,0),'b','bo'),((1,1),'b',(1,2),'t','bo'),((1,1),'l',(0,1),'r','bo'),((1,1),'br',(2,2),'tl','bo'),((1,2),'r',(2,2),'l','bo'),((2,1),'b',(2,2),'t','bo'),((1,2),'l',(0,2),'r','bo'),((0,1),'b',(0,2),'t','bo'),((0,1),'t',(0,0),'b','bo'),((1,1),'r',(2,1),'l','thuyen'),((1,0),'l',(0,0),'r','thuyen'),((1,0),'r',(2,0),'l','bay'),((2,1),'t',(2,0),'b','bay')]: line(*mid(*a,s),*mid(*b,t),k)
n_all=0
CG={'Trung Châu':1,'Nam Cương':2,'Đào Nguyên':2,'Bắc Nguyên':3,'Đông Hải':3,'Tây Mạc':4,'Ma Vực':4,'U Minh':5,'Vân Đảo':5}
BAC=['','Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần']
MB=['','#fff0b8','#9be3c1','#ffcf5a','#ff9ec2','#a9c8ff']
for (c,r),(n,g,uv,ph,ks) in R.items():
    x,y=cell(c,r); P,E={9:(P9,E9),8:(P8,E8),7:(P7,E7)}[len(ks)]; n_all+=len(ks)
    if uv: bg=f'background:url(nen3.png) -{min(max(uv[0]*3-CW/2,0),1920-CW)}px -{min(max(uv[1]*3-CH/2,0),888-CH)}px'
    else: bg='background:url(sa.png)'
    inner=''.join(f'<line x1="{P[a][0]*CW}" y1="{P[a][1]*CH+4}" x2="{P[b][0]*CW}" y2="{P[b][1]*CH+4}"/>' for a,b in E)
    nd=''.join(f'<div class="n {k}" style="left:{px*100}%;top:calc({py*100}% + 4px)"><b>{m}</b>{f"<i>{h}</i>" if h else ""}{"<s></s>" if tl else ""}</div>' for (m,h,k,tl),(px,py) in zip(ks,P))
    html.append(f'<div class="c o {"f" if (c,r)==(1,1) else ""}" style="left:{x}px;top:{y}px;{bg}"><div class="d"></div><svg width="{CW}" height="{CH}">{inner}</svg><div class="h" style="border-color:{MAU[ph]}">{n}<span>{g}</span><u style="background:{MAU[ph]}">{ph}</u></div><div class="cg"><b style="background:{MB[CG[n]]}">{CG[n]}</b>{'Bắt đầu, ' if CG[n]==1 else 'Mở ở '}{BAC[CG[n]]}<small>theo {HOC[n]}</small></div>{nd}</div>')
L=lambda k,cap:f'<svg width="70" height="16"><line x1="6" x2="70" y1="8" y2="8" stroke="{ST[k][0]}" stroke-width="8" stroke-dasharray="{ST[k][2]}" stroke-linecap="{cap}"/></svg>'
K=lambda k,t:f'<p><em class="{k}"></em>{t}</p>'
html.append(f'<div class="lg" style="top:{Y0+3*CH+2*GY+18}px"><h1>{len(R)} vùng<br>{n_all} khu nhỏ</h1>{K("c","thành trì: chợ, kho, tin tức")}{K("t","làng của tộc: nơi bắt đầu")}{K("s","sơn môn: gia nhập, học chiêu")}{K("d","dã ngoại: luyện quái, hái thuốc")}{K("b","bí cảnh: phó bản, trùm")}{K("x","map đấu: tranh chấp")}{K("z","cấm địa: nguy hiểm nhất")}<p><q></q>có trong tài liệu 1, 2</p><p>{L("bo","butt")}bộ {L("thuyen","round")}thuyền {L("bay","butt")}bay</p></div>')
open('i.html','w').write(f'''<meta charset=utf8><style>@font-face{{font-family:V;src:url(VT323.ttf)}}*{{box-sizing:border-box;margin:0}}body{{width:1920px;height:{HH}px;background:#12142a;font-family:V;position:relative;color:#f4ead0}}
body>svg{{position:absolute;left:0;top:0}}.c{{position:absolute;width:{CW}px;height:{CH}px;border:4px solid #5c6898;outline:4px solid #0a0a18;image-rendering:pixelated;overflow:hidden}}.f{{border-color:#f0c45c}}
.d{{position:absolute;inset:0;background:rgba(14,16,38,.42)}}.c svg{{position:absolute;left:0;top:0}}.c svg line{{stroke:#f0dc9f;stroke-width:5;stroke-dasharray:10 7}}
.h{{position:absolute;left:0;top:0;right:0;background:rgba(14,16,38,.9);font-size:40px;line-height:46px;padding:0 14px;color:#ffd878;border-bottom:4px solid}}.h span{{font-size:27px;color:#c8cbe6;margin-left:14px}}
.n{{position:absolute;transform:translate(-50%,-50%);background:#141632;border:4px solid;padding:1px 9px 3px;text-align:center;white-space:nowrap;line-height:27px}}.n b{{font-weight:400;font-size:30px;display:block}}.n i{{font-style:normal;font-size:24px;line-height:22px;display:block;color:#c9cdea}}
.c.n,em.c{{position:absolute;outline:0;border:6px solid #ffd35c;background:#5a3f12;width:auto;height:auto;overflow:visible;padding:3px 14px 5px}}em.c{{width:40px;height:24px;padding:0}}.t{{border-color:#d9b98a;background:#3b2c22}}.s,em.s{{border-color:#6fb6ff;background:#173257}}.d.n,em.d{{border-color:#7fc97a;background:#17331f;inset:auto}}.b{{border-color:#c08cff;background:#2d1c4a}}.x{{border-color:#ff8d5c;background:#4a1f1c}}.z{{border:5px dashed #ff3f6e;background:#0c0410}}.z i{{color:#ff9db4!important}}s,q{{position:absolute;right:-7px;top:-7px;width:15px;height:15px;background:#fff6d0;border:3px solid #0a0a18}}q{{position:static;display:inline-block;margin-right:14px;width:19px;height:19px}}q:before,q:after{{content:none}}
.n b{{font-size:28px!important}}u{{text-decoration:none;color:#12142a;font-size:28px;line-height:32px;padding:0 10px}}.h u{{position:absolute;right:10px;top:7px}}
.cg{{position:absolute;left:0;top:50px;right:0;height:36px;background:rgba(14,16,38,.78);font-size:29px;line-height:34px;color:#f4ead0}}.cg small{{position:absolute;right:10px;top:0;font-size:25px;color:#ffe9a8}}.cg b{{display:inline-block;width:38px;height:36px;margin-right:12px;text-align:center;color:#12142a;font-weight:400;font-size:36px}}.lg{{position:absolute;left:30px;width:1860px;display:grid;grid-template-columns:270px 520px 560px 500px;row-gap:4px;column-gap:6px;align-items:center}}h1{{font-weight:400;font-size:46px;line-height:46px;color:#ffd878;grid-row:1/4}}.lg p{{font-size:31px;line-height:38px;white-space:nowrap}}.lg p svg{{margin-right:14px}}em{{display:inline-block;width:40px;height:24px;border:4px solid;margin:0 14px -4px 0;position:static!important}}</style>
<svg width=1920 height={HH}>{"".join(svg)}</svg>{"".join(html)}''')
