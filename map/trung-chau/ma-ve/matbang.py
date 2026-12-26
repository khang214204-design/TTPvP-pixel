# Mặt bằng 9 khu của Trung Châu. Mỗi khung 202x140 điểm, phóng 3 lần
from nen import *
import nen as N
W,H=202,140; O=[]
def khu(so,ten,phu,k,n,nh,vg=(),mu=()):
    im=n.xong(); d=ImageDraw.Draw(im)
    for v in vg: vung(d,*v)
    for m in mu: mui(d,*m)
    for q in nh: nhan(d,*q[:4],z=28,ten=ten)
    O.append((so,ten,phu,k,im))
Q=lambda n,x,y,w,t=1,m='xanh',tg='go': n.dat(nha(w,t,m,tg),x,y)
C_='xanh'
# 1 Làng
n=Nen(W,H,CO,11); n.oval(100,76,34,20,DAT,.75)
for q in [[(100,76),(100,-5)],[(100,76),(40,60)],[(100,76),(164,56)],[(100,76),(50,112)],[(100,76),(205,82)],[(100,76),(160,110)]]: n.duong(q,4)
n.cay(C_,30,6,16,196,138,(14,20),[(100,76,80,48),(44,56,34,34),(162,52,34,34),(48,112,36,30),(158,112,36,30),(100,10,16,40)])
Q(n,40,54,34,1,'tranh','vang');Q(n,164,50,32,1,'do');Q(n,46,112,30,1,'tranh','vang'); n.hop(160,108,48,24,DAT); n.dat(cot(16,None),146,106); n.dat(cot(16,None),160,102); n.dat(cong(20,'tranh'),100,16); n.dat(thap(8,1,'xam','da'),100,78)
khu(1,'Làng','Nhân tộc, 2x2 màn','nha',n,[(100,88,'Giếng làng','nha'),(44,66,'Nhà mình\nbắt đầu ở đây','nha'),(160,66,'Trưởng làng\nviệc đầu tiên','nv'),(160,126,'Sân tập\nđánh, đỡ, né','nv'),(46,124,'Nhà thuốc','nha'),(136,14,'ra ruộng','ra'),(164,84,'ra chợ biên','ra')],(),[(100,5,'t'),(196,82,'r')])
# 2 Ruộng bậc thang
n=Nen(W,H,CO,12)
for i,y in enumerate((14,54,94)):
    for j in range(5): n.hop(22+j*40,y+18,38,30,LUA if (i+j)%2 else MA,.7)
    n.bac(y+34,6)
n.nuoc([(188,-5),(180,50),(188,100),(182,145)],6); n.duong([(100,145),(100,112),(60,100),(60,70),(120,62),(120,24),(90,-5)],4); n.duong([(100,112),(168,112),(205,112)],4); n.hop(184,112,20,9,P('7c5a4a b08a55 c79a7c'))
n.duong([(72,104),(-5,104)],4); Q(n,30,124,24,1,'tranh','vang')
khu(2,'Ruộng bậc thang','dã ngoại, 2x3 màn','hoc',n,[(38,130,'Chòi nghỉ, hồi máu','nha'),(136,98,'Bậc 1: quái dễ','quai'),(56,56,'Bậc 2: quái vừa','quai'),(150,16,'Bậc 3: trùm nhỏ','trum'),(146,76,'Hái thuốc','hoc'),(44,12,'lên Nho môn','ra'),(172,128,'sang thành','ra'),(32,104,'Tây Mạc','ra')],[(56,80,34,16,'quai'),(130,112,22,8,'quai') ,(150,36,28,13,'trum')],[(100,134,'b'),(90,5,'t'),(196,112,'r'),(6,104,'l')])
# 3 Thành lớn
n=Nen(W,H,CO,13); n.hop(100,68,184,112,GACH,.5); n.nuoc([(-5,136),(205,136)],5)
for q in [[(100,-5),(100,145)],[(-5,70),(205,70)]]: n.duong(q,5)
n.oval(100,70,30,17,P('b59468 d8bc80 f0dc9f'),.6)
Q(n,30,38,28,2,'do');Q(n,72,36,28,2,'xanh','vang');Q(n,152,38,38,2,'tranh');Q(n,32,100,34,1,'xanh');Q(n,80,112,26,1,'xam','da');Q(n,122,112,26,1,'do');Q(n,168,100,34,1,'tranh','vang'); n.dat(tuong(20),100,72)
khu(3,'Thành lớn','an toàn, 3x3 màn','nha',n,[(100,84,'Đài thu đồ các phái','nv'),(28,48,'Tửu quán','nha'),(72,48,'Học đường','nv'),(152,48,'Đấu giá hội','nha'),(32,110,'Khách điếm','nha'),(80,121,'Kho','nha'),(122,121,'Tiệm rèn','nha'),(168,110,'Phường thị','nha')],(),[(100,5,'t'),(6,70,'l'),(196,70,'r'),(100,134,'b')])
# 4 Kiếm tông
n=Nen(W,H,NUI,14); n.oval(100,96,60,22,CO,.7); n.oval(100,34,60,22,GACH,.6); n.oval(168,70,28,18,TOI,.6); n.duong([(100,145),(100,30)],6,GACH); n.duong([(100,94),(168,74)],4,GACH); n.duong([(100,94),(40,70)],4,GACH)
n.oval(100,92,30,14,DAT,.6); n.cay('thong',26,6,18,196,138,(15,24),[(100,70,22,90),(100,30,58,36),(168,70,34,28),(100,94,62,28),(36,66,34,28)])
Q(n,100,32,44,2,'xanh','vang'); Q(n,36,68,30,1,'xanh'); n.dat(cong(26),100,132)
for x,y in [(154,68),(164,62),(175,66),(182,74),(166,78)]:
    g,e=new(5,14); e.line([(2,0),(2,13)],fill=hx('c8dfee')); e.line([(0,4),(4,4)],fill=hx('b08a55')); n.dat(vien(g),x,y)
khu(4,'Kiếm tông','sơn môn, 2x3 màn','nv',n,[(100,42,'Chính điện, học chiêu','nv'),(100,106,'Sân luyện kiếm','nv'),(166,90,'Kiếm trủng\nkiếm chọn chủ','trum'),(36,78,'Nhà đệ tử','nha'),(150,130,'Cổng sơn môn','ra')],[(168,68,28,16,'trum')],[(100,136,'b')])
# 5 Đạo môn
n=Nen(W,H,NUI,15); n.oval(100,74,34,20,GACH,.6)
F5=[(100,30,'kim','a5aec9'),(170,56,'thủy','2f78a5'),(148,108,'mộc','5ba455'),(52,108,'hỏa','c83a30'),(30,56,'thổ','b08a55')]
for x,y,t,c in F5: n.duong([(100,74),(x,y+4)],4,GACH)
n.duong([(100,74),(100,145)],5,GACH)
for x,y,t,c in F5:
    n.oval(x,y+2,22,12,P(c)*np.array([[.75],[1.],[1.2]]),.5)
n.cay('thong',22,6,20,196,138,(15,22),[(100,74,46,34)]+[(x,y,34,30) for x,y,_,_ in F5]+[(100,120,20,40)])
for x,y,t,c in F5: n.dat(thap(12,3,'xam','da'),x,y+2)
Q(n,100,76,34,2,'xam','da'); n.dat(cong(24,'xam'),100,134)
khu(5,'Đạo môn','sơn môn, 3x3 màn','nv',n,[(100,86,'Chính điện, học chiêu','nv'),(100,40,'Núi Kim','nha'),(170,68,'Núi Thủy','nha'),(152,120,'Núi Mộc','nha'),(48,120,'Núi Hỏa','nha'),(30,68,'Núi Thổ','nha'),(156,14,'mỗi núi một hành','ra')],(),[(100,136,'b')])
# 6 Nho môn
n=Nen(W,H,CO,16); n.oval(60,82,44,24,NUOC,.7); n.duong([(120,145),(120,100),(120,36)],5,GACH); n.duong([(120,62),(166,62)],4,GACH); n.duong([(120,86),(60,82)],3,P('7c5a4a b08a55 c79a7c')); n.hop(164,104,50,26,GACH); n.duong([(120,104),(150,104)],4,GACH)
n.cay('truc',34,4,20,198,138,(18,24),[(60,82,56,34),(120,80,22,90),(120,30,46,40),(166,58,36,36),(164,104,40,34)])
Q(n,120,34,46,1,'xanh','vang');Q(n,168,60,32,2,'tranh');Q(n,60,82,20,1,'do')
khu(6,'Nho môn','sơn môn, 3x2 màn','nv',n,[(120,46,'Giảng đường, học chiêu','nv'),(168,72,'Tàng thư lâu','nv'),(60,96,'Đình giữa hồ sen','nha'),(164,106,'Sân thi văn\nđấu thơ, đấu chữ','trum'),(74,130,'Cổng sơn môn','ra')],(),[(120,134,'b')])
# 7 Hang linh thạch
n=Nen(W,H,TOI,17)
G=[(30,112,22,16),(70,72,26,18),(34,32,24,14),(124,104,28,18),(158,44,36,24)]
for a,b in [(0,1),(1,2),(1,3),(3,4),(1,4)]: n.duong([G[a][:2],G[b][:2]],7,HANG+18)
n.duong([(158,44),(190,100),(190,145)],4,HANG+18)
for g in G: n.oval(*g,HANG+26,.4)
n.duong([(30,112),(30,145)],7,HANG+18)
r_=np.random.default_rng(3)
for _ in range(34):
    i=int(r_.integers(1,5)); g=G[i]; t=r_.uniform(0,6.28); x,y=int(g[0]+g[2]*.9*np.cos(t)),int(g[1]+g[3]*.9*np.sin(t)); q,e=new(5,8); e.polygon([(2,0),(4,3),(3,7),(1,7),(0,3)],fill=hx('49a2ba')); e.line([(1,3),(1,6)],fill=hx('d8f3dc')); n.dat(vien(q),x,y+3)
khu(7,'Hang linh thạch','bí cảnh, 3x2 màn','trum',n,[(36,122,'Cửa hang','ra'),(70,72,'Mỏ, quái đào đá','quai'),(38,30,'Rương ẩn','hoc'),(124,106,'Ngách tối, bẫy đá','quai'),(152,44,'Trùm: vật phẩm\nđột phá Trúc Cơ','trum'),(160,130,'lối tắt ra','ra')],[(158,44,38,25,'trum')],[(30,136,'b'),(190,135,'b')])
# 8 Phường thị biên
n=Nen(W,H,CO,18); m=n.yy>76; n.to(TRUC,m); n.nuoc([(-5,76),(70,74),(130,78),(205,74)],7); n.duong([(100,-5),(100,145)],6); n.duong([(20,42),(180,42)],4); n.duong([(20,108),(205,108)],4); n.hop(100,76,16,24,P('7c5a4a b08a55 c79a7c'))
n.cay(C_,12,4,18,198,64,(14,18),[(100,30,24,60),(46,36,34,26),(154,36,34,26),(100,42,90,8)]); n.cay('truc',26,4,90,198,138,(18,24),[(100,110,24,40),(48,102,36,28),(152,102,36,28),(100,108,110,9),(150,128,60,14)])
Q(n,46,38,34,1,'do');Q(n,154,38,34,1,'tranh','vang');Q(n,48,104,32,1,'ma','ma');Q(n,150,104,30,1,'xanh')
for x,c in [(74,'do'),(126,'xanh')]: Q(n,x,52,16,1,c)
khu(8,'Phường thị biên','Bán yêu, 2x3 màn','nha',n,[(46,48,'Chợ người','nha'),(154,48,'Quán trọ','nha'),(100,76,'Cầu biên giới','nv'),(48,114,'Chợ yêu','nha'),(148,114,'Nhà Bán yêu','nha'),(46,132,'Nam Cương: Trúc Cơ','ra'),(162,132,'Đào Nguyên','ra')],(),[(100,5,'t'),(100,134,'b'),(196,108,'r')])
# 9 Hẻm Phong Ấn
n=Nen(W,H,TOI-6,19); n.duong([(-5,112),(40,112),(60,84),(100,90),(120,60),(160,52)],10,P('3b3458 4d4468 5f5680')); n.oval(160,50,34,24,P('3a1a35 692a45 8c4c47'),.4); n.oval(160,50,14,9,P('ff3f6e ff9db4 fff0a0'),.4)
n.cay('chet',18,8,24,196,138,(16,24),[(20,112,30,20),(60,88,26,24),(100,88,28,24),(150,54,48,36),(130,120,60,20)])
for x,y in [(126,40),(194,40),(134,78),(188,78)]: n.dat(tuong(24),x,y)
n.dat(cong(22,'ma'),30,116)
khu(9,'Hẻm Phong Ấn','cấm địa, 3x2 màn','cam',n,[(36,128,'Bia cảnh báo','cam'),(84,88,'Hẻm hẹp: quái Trúc Cơ','quai'),(158,52,'Trùm bị phong ấn','trum'),(126,122,'thấy từ đầu game,\nTrúc Cơ hãy quay lại','ra'),(56,18,'Tượng canh ấn','nha')],[(158,52,38,26,'cam')],[(6,112,'l')])
# ghép 2 cột
hd=54; g=18; PW,PH=W*K,H*K; RW=2*PW+3*g; RH=5*(PH+hd)+6*g; T=Image.new('RGB',(RW,RH),(18,20,42)); d=ImageDraw.Draw(T)
for i,(so,ten,phu,k,im) in enumerate(O):
    x=g+(i%2)*(PW+g); y=g+(i//2)*(PH+hd+g); d.rectangle([x-4,y-4,x+PW+3,y+hd+PH+3],fill=MAU[k]); d.rectangle([x,y,x+PW-1,y+hd-1],fill=(14,16,38)); T.paste(im,(x,y+hd))
    d.rectangle([x,y,x+44,y+hd-1],fill=(255,240,184)); d.text((x+22,y+hd//2),str(so),font=fo(50),fill=(18,20,42),anchor='mm'); d.text((x+58,y+hd//2),ten,font=fo(46),fill=(255,216,120),anchor='lm'); d.text((x+PW-12,y+hd//2+2),phu,font=fo(32),fill=(200,205,234),anchor='rm')
    if d.textlength(ten,font=fo(46))+d.textlength(phu,font=fo(32))+80>PW: print('đè đầu',ten)
x=g+PW+g+10; y=g+4*(PH+hd+g)+8
for k,t in [('nha','nhà, cửa hàng, nơi nghỉ'),('nv','người giao việc, dạy chiêu'),('hoc','hái thuốc, nhặt đồ'),('quai','bãi quái'),('trum','trùm hoặc thử thách'),('cam','cấm địa'),('ra','lối ra, ghi chú')]:
    d.rectangle([x,y+8,x+44,y+38],fill=(18,20,44),outline=MAU[k],width=5); d.text((x+62,y+23),t,font=fo(38),fill=(244,234,208),anchor='lm'); y+=54
d.text((x,y+20),'1 màn = một màn hình điện thoại',font=fo(34),fill=(200,205,234),anchor='lm')
print(kiem(PW,PH)); T.save('trung-chau-mat-bang.png'); print(T.size)
