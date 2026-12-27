import json,sys,os,html
R='/tmp/ui/root/project/'; 
try: BL=json.load(open('/tmp/ui/blob.json'))
except Exception: BL={}
MODE='pub' if len(sys.argv)>1 else 'local'
def A(n): return BL[n] if MODE=='pub' else f'/tmp/ui/art/{n}.png'
SER="font-family:'Noto Serif',Georgia,serif"; PX="font-family:'VT323',monospace"
INK='#f2ead2'; MUT='#b9c3d8'; GLD='#f0c766'; JAD='#8ee0c0'
def st(**k): return ';'.join(f"{a.replace('_','-')}:{b}" for a,b in k.items())
def box(x,y,w,h,s='',c='',tag='div',at=''): return f'<{tag} {at} style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;box-sizing:border-box;{s}">{c}</{tag}>'
CUT='clip-path:polygon(0 3px,3px 3px,3px 0,calc(100% - 3px) 0,calc(100% - 3px) 3px,100% 3px,100% calc(100% - 3px),calc(100% - 3px) calc(100% - 3px),calc(100% - 3px) 100%,3px 100%,3px calc(100% - 3px),0 calc(100% - 3px))'
def panel(x,y,w,h,c='',s=''): return box(x,y,w,h,f'background:#10162a;border:2px solid #56658c;box-shadow:inset 0 0 0 2px #0a0e1c;{CUT};{s}',c)
def img(n,w,h=None,s='',alt=''): return f'<img src="{A(n)}" alt="{alt}" width="{w}" height="{h or w}" style="display:block;image-rendering:pixelated;{s}">'
def pic(n,x,y,w,h=None,s='',alt=''): return img(n,w,h,f'position:absolute;left:{x}px;top:{y}px;{s}',alt)
def tx(x,y,w,t,fs=13,c=INK,s=''): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;font-size:{fs}px;line-height:1.35;color:{c};{s}">{t}</div>'
def btn(x,y,w,h,t,href,kind='jade',fs=15):
    bg={'jade':('#1f5a55','#5cc4a4'),'red':('#8c2f28','#f0b060'),'dark':('#1c2440','#6a7aa4')}[kind]
    a=f'href="{href}"' if href else ''; tag='a' if href else 'button'; ty='' if href else 'type="button"'
    f=SER+';font-weight:700' if kind=='red' else 'font-weight:600'
    return box(x,y,w,h,f'display:flex;align-items:center;justify-content:center;padding:0;text-decoration:none;color:#fff6dc;font-size:{fs}px;{f};background:{bg[0]};border:2px solid {bg[1]};box-shadow:inset 0 -5px 0 rgba(0,0,0,.28),inset 0 2px 0 rgba(255,255,255,.14);{CUT}',t,tag,f'{a} {ty}')
def ico(n,x,y,d,k,lab='',href='',ring='#8fa2cc',bg='#18203a',extra='',cd=''):
    tag='a' if href else 'button'; at=(f'href="{href}"' if href else 'type="button"')+f' aria-label="{lab}"'
    return box(x-d/2,y-d/2,d,d,f'border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;background:{bg};border:3px solid {ring};box-shadow:inset 0 0 0 2px #0a0e1c,0 2px 0 #0a0e1c;overflow:hidden;{extra}',img(n,k)+cd,tag,at)
def bar(x,y,w,h,p,c1,c2,ghost=0,rev=False,s=''):
    side='right' if rev else 'left'
    g=f'<div style="position:absolute;{side}:0;top:0;bottom:0;width:{ghost}%;background:#f4e6c0"></div>' if ghost else ''
    return box(x,y,w,h,f'background:#1a1426;border:2px solid #0a0e1c;outline:1px solid #7a88b0;overflow:hidden;{s}',g+f'<div style="position:absolute;{side}:0;top:0;bottom:0;width:{p}%;background:{c1};box-shadow:inset 0 {max(2,h//4)}px 0 {c2}"></div>')
def close(href='Sanh.dc.html'): return btn(788,14,40,40,'<svg width="18" height="18" viewBox="0 0 9 9" aria-hidden="true"><path d="M1 1h1v1h1v1h1v1h1v-1h1v-1h1v-1h1v1h-1v1h-1v1h-1v1h1v1h1v1h1v1h-1v-1h-1v-1h-1v-1h-1v1h-1v1h-1v1h-1v-1h1v-1h1v-1h1v-1h-1v-1h-1v-1h-1z" fill="#fff6dc"/></svg>',href,'dark').replace('href=','aria-label="Đóng" href=')
def bg(n,dark=0): return pic('bg-'+n,0,0,844,390)+(box(0,0,844,390,f'background:rgba(8,11,24,{dark})') if dark else '')
def money(x,y): return pic('i-ngoc',x,y,24)+tx(x+28,y-3,60,'516',22,INK,PX)
def tabs(on):
    o=''
    for i,(t,h) in enumerate((('Nhân vật','NhanVat'),('Công pháp','CongPhap'),('Đột phá','DotPha'),('Cài đặt','CaiDat'))):
        a=t==on; o+=box(20+i*108,14,102,40,f'display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:14px;font-weight:600;color:{"#fff6dc" if a else MUT};background:{"#1f5a55" if a else "#141b32"};border:2px solid {"#5cc4a4" if a else "#3c4868"};{CUT}',t,'a',f'href="{h}.dc.html"')
    return o
SCR={}
import math
def ring(x,y,c,r=30,s=''): return box(x-r,y-r*.6,2*r,2*r*.6,f'border-radius:50%;border:2px solid {c};background:rgba(8,11,24,.38);{s}')
def nv(n,x,y,c='',alt='',lat=0,s=''): return (ring(x,y,c) if c else '')+pic(n,x-(65 if lat else 67),y-90,132,96,'image-rendering:auto;'+s,alt)
def dat(body): return f'<svg width="844" height="390" viewBox="0 0 844 390" style="position:absolute;left:0;top:0" aria-hidden="true">{body}</svg>'
def quat(x,y,r,a,sp,c,day=1.,al=.22):
    P=lambda R:' '.join(f'{x+R*math.cos(math.radians(a+sp*(i/8-1))):.1f},{y-R*.6*math.sin(math.radians(a+sp*(i/8-1))):.1f}' for i in range(17))
    return f'<polygon points="{x},{y} {P(r)}" fill="{c}" fill-opacity="{al}" stroke="{c}" stroke-width="3"/>'+(f'<polygon points="{x},{y} {P(r*day)}" fill="{c}" fill-opacity=".38"/>' if day<1 else '')
def tron(x,y,r,c,day): return f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.6}" fill="{c}" fill-opacity=".22" stroke="{c}" stroke-width="3"/><ellipse cx="{x}" cy="{y}" rx="{r*day}" ry="{r*.6*day}" fill="{c}" fill-opacity=".42"/>'
def khoa(x,y,c='#ffd890'): return dat(''.join(f'<path d="M{x+i*34} {y+j*22-j*9}V{y+j*22}H{x+i*22}" fill="none" stroke="{c}" stroke-width="3"/>' for i in (-1,1) for j in (-1,1)))
# 1 vào game
SCR['Main']=('Vào game',bg('sanmon',.2)+
 box(0,0,844,390,'background:linear-gradient(90deg,rgba(8,11,24,0) 38%,rgba(8,11,24,.82) 54%,rgba(8,11,24,.9))')+
 pic('kiem',40,96,352,256,'','Nữ kiếm khách áo trắng cầm kiếm')+
 f'<h1 style="position:absolute;left:450px;top:38px;width:360px;margin:0;font-size:46px;line-height:1.1;color:{GLD};{SER};font-weight:700;text-shadow:0 3px 0 #0a0e1c">TTPvP Pixel</h1>'+
 tx(452,92,340,'Tu tiên, đấu tay đôi 1v1',16,INK)+
 panel(450,136,350,74,tx(16,12,220,'Nữ kiếm khách',17,INK,SER+';font-weight:700')+tx(16,38,220,'Luyện Khí tầng 9, tán tu',13,MUT)+btn(236,14,96,42,'Đổi','', 'dark',14))+
 btn(450,224,350,64,'Vào game','Sanh.dc.html','red',24)+
 ''.join(btn(450+i*120,304,110,44,t,h,'dark',14) for i,(t,h) in enumerate((('Tắt âm',''),('Cài đặt','CaiDat.dc.html'),('Hỗ trợ','')))))
# 2 sảnh
def joy(o=.55,a=None):
    dx,dy=(0,0) if a is None else (30*math.cos(math.radians(a)),-30*math.sin(math.radians(a)))
    mt='<svg width="110" height="110" viewBox="0 0 110 110" style="position:absolute;left:0;top:0" aria-hidden="true">'+''.join(f'<path d="M49 13L55 7L61 13" transform="rotate({k} 55 55)" fill="none" stroke="#c4d0ec" stroke-width="{3 if k%90==0 else 2}" opacity="{1 if k%90==0 else .55}"/>' for k in range(0,360,45))+'</svg>'
    return box(36,250,116,116,f'border-radius:50%;border:3px solid #c4d0ec;background:rgba(16,22,42,.45);opacity:{o}',mt+box(round(31+dx),round(31+dy),48,48,'border-radius:50%;background:#c4d0ec;opacity:.85'))
SCR['Sanh']=('Sảnh tông môn',bg('sanmon')+
 nv('t-lao',494,206,'#f0c766','Trưởng lão',1)+nv('t-kiem-di',408,262,'#8ee0c0','Nữ kiếm khách')+
 tx(444,104,100,'Trưởng lão',13,'#fff6dc','text-align:center;font-weight:600;text-shadow:0 0 3px #0a0e1c,0 0 3px #0a0e1c,0 1px 2px #0a0e1c')+
 panel(16,12,286,62,box(8,7,46,46,'background:#2a3558;border:2px solid #f0c766;overflow:hidden',img('h-kiem',42))+tx(64,6,130,'Nữ kiếm khách',14,INK,'font-weight:600')+tx(64,25,120,'Luyện Khí tầng 9',12,MUT)+bar(64,44,120,9,100,'#e0b04a','#fbe6a0'))+
 btn(212,22,80,42,'Đột phá','DotPha.dc.html','jade',13)+
 panel(16,82,286,34,tx(10,6,270,'<b style="color:#f0c766">Chính</b>&nbsp; Gặp trưởng lão truyền công',13))+
 panel(650,12,122,42,money(12,7).replace('top:4px','top:5px'))+btn(784,12,44,42,img('i-rang',28),'CaiDat.dc.html','dark').replace('href=','aria-label="Cài đặt" href=')+
 joy(.75,25)+
 ''.join(ico(n,250+i*66,330,52,34,t,h)+tx(217+i*66,360,66,t,12,'#fff6dc','text-align:center;font-weight:600;text-shadow:0 1px 2px #0a0e1c,0 0 3px #0a0e1c') for i,(n,t,h) in enumerate((('i-nguoi','Nhân vật','NhanVat.dc.html'),('i-sach','Công pháp','CongPhap.dc.html'),('i-tui','Túi đồ','NhanVat.dc.html'),('i-bando','Bản đồ',''),('i-mon','Tông môn',''))))+
 btn(664,238,164,48,'Nói chuyện','','jade',15)+btn(604,300,224,70,'Vào lôi đài','TranDau.dc.html','red',22))
# 3 trận đấu
def side(rev,face,name,sub,hp,gh,mp,wins):
    X=lambda x,w: 844-x-w if rev else x
    al='text-align:right' if rev else ''
    o=box(X(20,46),14,46,46,'background:#2a3558;border:2px solid '+('#f08a5c' if rev else '#8ee0c0')+';overflow:hidden',img(face,42))
    o+=bar(X(72,292),16,292,20,hp,'#d24a3c','#f58a6a',gh,not rev)+bar(X(72,210),40,210,9,mp,'#3a78d0','#8cc4f8',0,not rev)
    o+=tx(X(72,250),52,250,f'<b>{name}</b>&nbsp; {sub}',12,'#fff6dc',al+';text-shadow:0 1px 2px #0a0e1c,0 0 3px #0a0e1c')
    for i in range(2): o+=box(X(330+i*18,13),41,13,13,f'transform:rotate(45deg);border:2px solid #f0c766;background:{"#f0c766" if i>=2-wins else "#141b32"}')
    return o
cx,cy=764,318
import math
def pol(r,a): return round(cx+r*math.cos(math.radians(a))),round(cy-r*math.sin(math.radians(a)))
def cd(t): return f'<span style="position:absolute;inset:0;background:rgba(8,11,24,.66);display:flex;align-items:center;justify-content:center;{PX};font-size:26px;color:#fff">{t}</span>'
b=''
b+=ico('i-danh',cx,cy,88,56,'Đánh','',ring='#f0c766')
b+=ico('i-ne',*pol(92,176),60,38,'Né','',ring='#8cc4f8')+''.join(box(pol(92,176)[0]-19+i*14,pol(92,176)[1]+33,10,7,f'background:{"#8cc4f8" if i<2 else "#1c2440"};border:1px solid #0a0e1c') for i in range(3))+ico('i-do',*pol(92,122),60,38,'Đỡ','',ring='#8ee0c0')
for n,a,l,c in (('i-nguyet',180,'Trảm Nguyệt',''),('i-quang',157,'Kiếm Quang',cd('3')),('i-phong',134,'Hồi Phong Kiếm','')): b+=ico(n,*pol(158,a),52,34,l,'',cd=c)
b+=ico('i-tuyet',*pol(158,107),56,38,'Tuyệt chiêu','',ring='#ff9a5c',bg='#3a1820',extra='outline:2px solid #ffd890;outline-offset:2px')
def lab(x,y,t): return tx(x-40,y,80,t,12,'#fff6dc','text-align:center;font-weight:600;text-shadow:0 1px 2px #0a0e1c,0 0 3px #0a0e1c')
HUD=(side(False,'h-kiem','Nữ kiếm khách','Luyện Khí tầng 9',72,84,65,1)+side(True,'h-lao','Lão giả','Trúc Cơ sơ kỳ',46,58,90,0)+
 box(392,8,60,44,f'background:#10162a;border:2px solid #f0c766;color:#fff6dc;{PX};font-size:36px;line-height:36px;text-align:center;{CUT}','47')+
 box(406,58,32,30,'padding:0;background:rgba(16,22,42,.8);border:2px solid #8fa2cc;display:flex;gap:5px;align-items:center;justify-content:center','<span style="width:5px;height:12px;background:#fff6dc"></span><span style="width:5px;height:12px;background:#fff6dc"></span>','a','href="CaiDat.dc.html" aria-label="Tạm dừng"'))
def sang(t,nut,c):  # làm nổi một nút
    i=t.index(f'aria-label="{nut}"'); k=t.index('style="',i)+7; return t[:k]+f'outline:4px solid {c};outline-offset:3px;'+t[k:]
def re_mo(t): return f'<div style="opacity:.45">{t}</div>'
def tiep(t,h): return btn(342,352,160,30,t,h,'dark',12)
DON=lambda n: tx(34,100,150,f'<span style="{PX};font-size:54px;line-height:44px;color:#f0c766">{n}</span> <b style="font-size:16px">đòn</b>',16,'#fff6dc','text-shadow:0 2px 0 #0a0e1c')
def nhip(x,y): return box(x-46,y,92,13,'background:#10162a;border:2px solid #0a0e1c;outline:1px solid #f0c766','<div style="position:absolute;left:60%;width:24%;top:0;bottom:0;background:#f0c766"></div><div style="position:absolute;left:69%;width:4px;top:-4px;bottom:-4px;background:#fff6dc"></div>')
SCR['TranDau']=('Trận đấu: nhìn từ trên xuống',bg('loidai')+khoa(424,214)+
 nv('t-lao-do',424,214,'#f08a5c','Lão giả đang đỡ',1)+nv('t-kiem-chem',330,238,'#8ee0c0','Nữ kiếm khách đang chém')+
 box(402,102,44,20,'background:#f2ead2;color:#141b32;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;'+CUT,'Đỡ!')+
 HUD+DON(5)+joy(.75,20)+b+tiep('Giữ nút để nhắm','NhamChieu.dc.html'))
qx,qy=pol(158,157)
ngam=box(qx-52,qy-52,104,104,'border-radius:50%;border:3px solid #8ee0c0;background:rgba(16,22,42,.5)')+box(qx+34*math.cos(math.radians(32))-17,qy-34*math.sin(math.radians(32))-17,34,34,'border-radius:50%;background:#8ee0c0;border:2px solid #0a0e1c')
b2=b.replace(cd('3'),'')
huy=box(770,96,56,56,'border-radius:50%;background:rgba(60,18,24,.85);border:3px solid #f08a5c;display:flex;align-items:center;justify-content:center','<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" stroke="#ffd8c4" stroke-width="4"/></svg>')+tx(764,155,68,'Huỷ',12,'#fff6dc','text-align:center;font-weight:600;text-shadow:0 1px 2px #0a0e1c,0 0 3px #0a0e1c')
SCR['NhamChieu']=('Nhắm chiêu: giữ nút rồi kéo',bg('loidai')+dat(quat(262,262,270,32,15,'#5cd8b4'))+
 nv('t-lao-di',440,184,'#f08a5c','Lão giả đang chạy',1)+nv('t-kiem-the',262,262,'#8ee0c0','Nữ kiếm khách đang ngắm')+
 HUD+joy(.75,200)+re_mo(b2)+ngam+huy+tiep('Địch ra đòn xanh','DoDon.dc.html'))
SCR['DoDon']=('Đòn xanh: đỡ được',bg('loidai')+dat(quat(452,196,200,198,26,'#5ab0ff',.72))+
 nv('t-lao-xanh',452,196,'#f08a5c','Lão giả ra chiêu, người sáng xanh',1)+nv('t-kiem-do',322,230,'#8ee0c0','Nữ kiếm khách giơ kiếm đỡ')+nhip(322,126)+
 HUD+joy(.75)+sang(b,'Đỡ','#5ab0ff')+tiep('Địch ra đòn đỏ','NeDon.dc.html'))
SCR['NeDon']=('Đòn đỏ: phải né',bg('loidai')+dat(tron(330,250,92,'#ff5a48',.7)+'<path d="M330 250L236 196" stroke="#8cc4f8" stroke-width="4" stroke-dasharray="10 7" fill="none"/>')+
 nv('t-lao-do2',470,190,'#f08a5c','Lão giả ra chiêu, người sáng đỏ',1)+nv('t-kiem-ne',312,240,'','',1,'opacity:.28')+nv('t-kiem-ne',274,218,'','',1,'opacity:.5')+nv('t-kiem-ne',232,194,'#8ee0c0','Nữ kiếm khách lướt né',1)+
 HUD+joy(.75,150)+sang(b,'Né','#ffd890')+tiep('Xem kết quả','KetQua.dc.html'))
# 4 kết quả
def stat(x,y,l,a,bv): return tx(x,y,60,a,22,JAD,PX+';text-align:right')+tx(x+66,y+4,128,l,13,MUT,'text-align:center')+tx(x+200,y,60,bv,22,'#f5a884',PX)
SCR['KetQua']=('Kết quả trận',bg('loidai',.55)+
 pic('kiem-tuyet',10,60,352,256,'','Nữ kiếm khách giơ kiếm')+
 f'<h1 style="position:absolute;left:330px;top:22px;width:480px;margin:0;font-size:52px;line-height:1.1;color:{GLD};{SER};text-shadow:0 3px 0 #0a0e1c">Thắng 2 : 1</h1>'+
 panel(330,96,284,186,tx(14,10,80,'Bạn',13,JAD,'font-weight:700')+tx(190,10,80,'Lão giả',13,'#f5a884','text-align:right;font-weight:700')+stat(10,32,'Sát thương','1.240','980')+stat(10,66,'Đỡ chuẩn','4','2')+stat(10,100,'Combo dài nhất','7','5')+stat(10,134,'Né thành công','6','3'))+
 panel(624,96,204,186,tx(14,10,170,'Nhận được',14,GLD,'font-weight:700')+
   ''.join(pic(n,14,38+i*46,32)+tx(54,36+i*46,146,f'{t}<br><span style="color:{JAD};{PX};font-size:20px;line-height:18px">{v}</span>',12) for i,(n,t,v) in enumerate((('i-lua','Tu vi','+120'),('i-ngoc','Linh thạch','+30'),('i-nguyet','Thuần thục chiêu','+15')))))+
 btn(330,300,238,62,'Đấu lại','TranDau.dc.html','red',22)+btn(580,300,118,62,'Đổi chiêu','CongPhap.dc.html','jade',15)+btn(710,300,118,62,'Về sảnh','Sanh.dc.html','dark',15))
# 5 nhân vật
def slot(n,x,y,on=1,lab=''): return box(x,y,54,54,f'padding:0;background:{"#24305a" if on else "#141b32"};border:2px solid {"#8ee0c0" if on else "#3c4868"};display:flex;align-items:center;justify-content:center',img(n,36,s='' if on else 'opacity:.35;filter:grayscale(1)'),'button',f'type="button" aria-label="{lab}"')
seg=lambda x,y,w,n,k: ''.join(box(x+i*(w+5),y,w,9,f'background:{"#f0c766" if i<k else "#2a3558"};transform:skewX(-20deg)') for i in range(n))
SCR['NhanVat']=('Nhân vật',bg('sanmon',.62)+tabs('Nhân vật')+panel(650,14,124,40,money(12,6))+close()+
 panel(20,64,392,308,''.join(slot(n,14,18+i*92,o,l)+tx(8,74+i*92,66,l,12,MUT,'text-align:center') for i,(n,o,l) in enumerate((('i-danh',1,'Vũ khí'),('i-ao',1,'Áo'),('i-giay',1,'Giày'))))+
   ''.join(slot(n,320,18+i*92,o,l)+tx(314,74+i*92,66,l,12,MUT,'text-align:center') for i,(n,o,l) in enumerate((('i-mu',0,'Mũ'),('i-nhan',0,'Nhẫn'),('i-boi',1,'Pháp bảo'))))+
   box(98,248,196,34,'border-radius:50%;background:#1c2748;border:2px solid #3c4868')+pic('kiem',18,20,352,256,'clip-path:inset(0 50px 0 84px)','Nữ kiếm khách'))+
 panel(422,64,406,122,tx(16,10,250,'Luyện Khí tầng 9',19,GLD,SER+';font-weight:700')+tx(16,38,250,'Tầng kế: Trúc Cơ sơ kỳ',13,MUT)+seg(18,62,42,5,5)+bar(16,86,236,14,100,'#e0b04a','#fbe6a0')+btn(276,24,112,70,'Đột phá','DotPha.dc.html','red',18))+
 panel(422,196,406,176,''.join(tx(16,14+i*30,90,l,13,MUT)+bar(110,16+i*30,170,14,p,c1,c2)+tx(292,9+i*30,100,v,20,INK,PX) for i,(l,p,c1,c2,v) in enumerate((('Khí huyết',100,'#d24a3c','#f58a6a','1.336'),('Linh lực',80,'#3a78d0','#8cc4f8','140'),('Thế thủ',60,'#3aa088','#8ee0c0','90'))))+
   tx(16,112,376,'<b style="color:#f2ead2">Linh căn:</b> Kim, Thủy &nbsp;&nbsp; <b style="color:#f2ead2">Kiểu tu:</b> chưa chọn',13,MUT)+tx(16,136,376,'<b style="color:#f2ead2">Môn phái:</b> chưa vào phái',13,MUT)))
# 6 công pháp
def ar(n,x,y,d,k,on=0,l=''): return ico(n,x,y,d,k,l,'',ring='#f0c766' if on else '#8fa2cc')
lst=[('i-nguyet','Trảm Nguyệt',1),('i-quang','Kiếm Quang',1),('i-phong','Hồi Phong',1),('i-loi','Thiên Lôi',0),('i-lua','Hoả Vũ',0),('i-do','Kim Chung',0)]
bac=['Sơ khuy môn kính','Đăng đường nhập thất','Lô hỏa thuần thanh','Xuất thần nhập hóa','Đăng phong tạo cực']
SCR['CongPhap']=('Công pháp',bg('sanmon',.62)+tabs('Công pháp')+close()+
 panel(20,64,236,308,tx(14,10,200,'Chiêu mang vào trận',14,GLD,'font-weight:700')+tx(14,30,206,'Xếp đúng chỗ nút trong trận',12,MUT)+box(14,278,10,10,f'background:{JAD};border:2px solid #0a0e1c')+tx(30,274,190,'Chấm xanh: đang mang',12,MUT)+
   ico('i-danh',176,226,76,48,'Đánh','',ring='#3c4868',extra='opacity:.45')+ar('i-nguyet',54,230,52,34,1,'Trảm Nguyệt')+ar('i-quang',66,170,52,34,0,'Kiếm Quang')+ar('i-phong',108,128,52,34,0,'Hồi Phong Kiếm')+ico('i-tuyet',170,102,56,38,'Tuyệt chiêu','',ring='#ff9a5c',bg='#3a1820'))+
 panel(266,64,262,308,''.join(box(12+i*80,12,74,34,f'padding:0;font-size:13px;font-weight:600;color:{"#fff6dc" if i==0 else MUT};background:{"#1f5a55" if i==0 else "#1c2440"};border:2px solid {"#5cc4a4" if i==0 else "#3c4868"}',t,'button','type="button"') for i,t in enumerate(('Vũ khí','Kiểu tu','Phái')))+
   ''.join(box(12+(i%3)*80,58+(i//3)*116,74,104,f'padding:8px 0 0;display:flex;flex-direction:column;align-items:center;gap:6px;background:{"#24305a" if i==0 else "#151d36"};border:2px solid {"#f0c766" if i==0 else "#3c4868"}',img(n,44)+f'<span style="font-size:12px;line-height:1.25;color:{INK};text-align:center">{t}</span>'+(f'<span style="position:absolute;right:4px;top:4px;width:10px;height:10px;background:{JAD};border:2px solid #0a0e1c"></span>' if o else ''),'button','type="button"') for i,(n,t,o) in enumerate(lst)))+
 panel(538,64,290,308,pic('i-nguyet',14,14,48)+tx(74,10,200,'Trảm Nguyệt',19,INK,SER+';font-weight:700')+tx(74,38,200,'30 linh lực, hồi 6 giây',13,MUT)+
   tx(14,70,260,'Chém hình quạt, đẩy lùi địch.',13)+
   ''.join(box(16,99+i*23,11,11,f'transform:rotate(45deg);border:2px solid {"#f0c766" if i<2 else "#56658c"};background:{"#f0c766" if i<2 else "#10162a"}')+tx(38,95+i*23,170,t,13,GLD if i==1 else (INK if i<1 else '#a3b0cc'),'font-weight:600' if i==1 else '')+(tx(204,91+i*23,72,'205/300',19,GLD,PX+';text-align:right') if i==1 else '') for i,t in enumerate(bac))+
   tx(14,212,260,'Bậc sau: chọn chém hai lần hoặc bay xa.',12,JAD)+btn(14,244,140,48,'Thử chiêu','','dark',14)+btn(162,244,112,48,'Gắn vào ô','','jade',14)))
# 7 đột phá
def ck(y,ok,t,v,i): return pic(i,14,y,32)+tx(56,y-1,150,t,13,INK,'font-weight:600')+tx(56,y+17,160,v,12,JAD if ok else '#f5a884')
SCR['DotPha']=('Đột phá',bg('sanmon',.7)+tabs('Đột phá')+close()+
 box(300,318,244,44,'border-radius:50%;border:3px solid #8ee0c0;background:rgba(46,138,120,.35);box-shadow:0 0 0 6px rgba(142,224,192,.16)')+box(334,326,176,28,'border-radius:50%;border:2px solid #f0c766')+
 pic('thieu',246,92,352,256,'','Thiếu niên áo ngọc đứng giữa trận pháp')+pic('i-loi',306,72,48)+pic('i-loi',496,84,48,48,'transform:scaleX(-1)')+
 panel(20,64,250,196,tx(14,10,220,'Cần chuẩn bị',15,GLD,'font-weight:700')+ck(42,1,'Tu vi','Đủ 4.250 / 4.250','i-lua')+ck(90,1,'Trúc Cơ Đan','Có 1 viên','i-dan')+ck(138,0,'Tâm cảnh','Chưa ổn, nên ngồi thiền','i-den'))+
 panel(20,270,250,102,tx(14,10,140,'Cơ hội thành công',13,MUT)+tx(14,30,120,'64%',44,INK,PX+';line-height:40px')+tx(110,34,130,'Ngồi thiền xong sẽ là 80%',12,JAD))+
 panel(574,64,254,124,tx(14,10,220,'Lên Trúc Cơ sẽ mở',15,GLD,'font-weight:700')+tx(14,38,226,'Ô tuyệt chiêu<br>Chọn kiểu tu<br>Vùng mới trên bản đồ',14,INK,'line-height:1.65'))+
 panel(574,198,254,82,tx(14,10,220,'Nếu thất bại',15,'#f5a884','font-weight:700')+tx(14,34,226,'Mất viên đan, giữ nguyên tu vi. Thử lại được ngay.',13))+
 btn(574,292,254,80,'Đột phá','NhanVat.dc.html','red',26))
# 8 cài đặt
def sl(y,l,p): return tx(16,y,110,l,14)+box(130,y+6,150,8,'background:#2a3558;border:1px solid #56658c',f'<div style="width:{p}%;height:100%;background:#8ee0c0"></div>')+box(130+150*p/100-10,y,20,20,'background:#f2ead2;border:2px solid #0a0e1c')
def tg(y,l,on): return tx(16,y+2,200,l,14)+box(228,y,52,26,f'padding:0;background:{"#1f5a55" if on else "#1c2440"};border:2px solid {"#5cc4a4" if on else "#56658c"}',box(26 if on else 2,2,18,18,f'background:{"#f2ead2" if on else "#8fa2cc"}'),'button',f'type="button" aria-label="{l}"')
mk=.52
mini=''.join(box(round((x-d/2)*mk),round((y-d/2)*mk),round(d*mk),round(d*mk),f'border-radius:50%;background:#24305a;border:2px solid {c}') for x,y,d,c in [(cx,cy,88,'#f0c766'),(*pol(92,176),60,'#8cc4f8'),(*pol(92,122),60,'#8ee0c0'),(*pol(158,180),52,'#8fa2cc'),(*pol(158,157),52,'#8fa2cc'),(*pol(158,134),52,'#8fa2cc'),(*pol(158,107),56,'#ff9a5c'),(94,308,116,'#c4d0ec')])
SCR['CaiDat']=('Cài đặt điều khiển',bg('loidai',.66)+tabs('Cài đặt')+close()+
 panel(20,64,300,308,tx(16,12,260,'Điều khiển và cảm giác',15,GLD,'font-weight:700')+sl(46,'Cỡ nút',60)+sl(80,'Độ rõ nút',75)+sl(114,'Âm lượng',80)+tg(148,'Rung khi trúng đòn',1)+tg(182,'Giảm chớp sáng',0)+tg(216,'Tự nhắm vào địch',1)+tg(250,'Đổi bên cho tay trái',0))+
 panel(330,64,498,308,tx(16,12,300,'Kéo nút để đổi chỗ',15,GLD,'font-weight:700')+
   box(26,42,439,203,'background:#0a0e1c;border:2px solid #56658c;overflow:hidden',pic('bg-loidai',0,0,435,201,'opacity:.55')+mini)+btn(26,252,150,42,'Về mặc định','','dark',14)+btn(315,252,150,42,'Lưu','Sanh.dc.html','jade',15)))
FONT='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700&amp;family=Noto+Serif:wght@700&amp;family=VT323&amp;display=swap">'
CSS="<style>\nbody{margin:0}\na{color:#8ee0c0}a:hover{color:#fff6dc}\nbutton{font-family:inherit;color:inherit;cursor:pointer}\n</style>"
os.makedirs(R,exist_ok=True); os.makedirs('/tmp/ui/prev',exist_ok=True)
for k,(t,c) in SCR.items():
    root=f'<div style="position:relative;width:844px;height:390px;overflow:hidden;background:#0a0e1c;color:{INK};font-family:\'Be Vietnam Pro\',system-ui,sans-serif">\n'+c.replace('</div><','</div>\n<')+'\n</div>'
    if MODE=='pub':
        open(R+k+'.dc.html','w').write(f'''<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>{t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONT}
{CSS}
</helmet>
{root}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":844,"height":390}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
''')
    else: open(f'/tmp/ui/prev/{k}.html','w').write(f'<!doctype html><meta charset=utf-8>{FONT}{CSS}{root}')
if MODE=='pub':
    B={};
    N=list(SCR).index('NhanVat')
    for i,k in enumerate(SCR): B[k+'.dc.html']={"x":(i if i<N else i-N)*924,"y":(0 if i<N else 750),"w":844,"h":390,"title":SCR[k][0],"is_interactive":True,"radius":12}
    json.dump({"v":3,"createdOnFiles":{"v":1,"at":"2026-12-25T15:00:00Z"},"title":"Bản vẽ giao diện game tu tiên","launch":{"view":"canvas"},"pages":[],"boards":B,"order":list(B),"notes":{"hang1":{"x":0,"y":-250,"text":"Vào game và đánh trận, nhìn từ trên xuống","kind":"title1","maxW":6388},"hang2":{"x":0,"y":510,"text":"Tu luyện và cài đặt","kind":"title1","maxW":3616}},"designSystems":[]},open(R+'canvas.json','w'),ensure_ascii=False,indent=1)
