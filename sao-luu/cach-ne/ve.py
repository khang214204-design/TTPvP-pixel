import sys,math,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageChops
R='/mnt/project-files/nhan-vat-tren-xuong/'
W,H=640,360;O=48
BG=Image.open('/tmp/ne/b.png').convert('RGBA').crop((160,100,800,460))
F={s:ImageFont.truetype('/tmp/ne/vt.ttf',s) for s in (16,32)}
C={}
def sh(n,a,h='ngang'):
    k=(n,a,h)
    if k not in C:
        im=Image.open(f'{R}{n}/{a}-{h}.png').convert('RGBA');C[k]=[im.crop((i*208,0,i*208+208,176)) for i in range(im.width//208)]
    return C[k]
def fx(n,w,h):
    k=(n,)
    if k not in C:
        im=Image.open(f'{R}hieu-ung/{n}.png').convert('RGBA');C[k]=[im.crop((i*w,0,i*w+w,h)) for i in range(im.width//w)]
    return C[k]
def put(cv,im,x,y):
    x,y=int(round(x)),int(round(y));cv.alpha_composite(im,(max(0,x),max(0,y)),(max(0,-x),max(0,-y))) if x<W and y<H and x>-im.width and y>-im.height else None
def nguoi(cv,n,a,i,x,y,trai=False,mo=1,to=None,bong=True):
    s=sh(n,a);im=s[max(0,min(len(s)-1,int(i)))]
    if trai: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    if to: 
        al=im.getchannel('A');im=Image.new('RGBA',im.size,to+(0,));im.putalpha(al)
    if mo<1: im=im.copy();im.putalpha(im.getchannel('A').point(lambda v:int(v*mo)))
    if bong and not to:
        l=Image.new('RGBA',(W,H));ImageDraw.Draw(l).ellipse((x-22,y-7,x+22,y+7),fill=(5,8,24,int(120*mo)));cv.alpha_composite(l)
    put(cv,im,x-(103 if trai else 104),y-144)
def lop(cv,f):
    l=Image.new('RGBA',(W,H));f(ImageDraw.Draw(l));cv.alpha_composite(l)
def quat(cv,x,y,r,goc,nua,p,mau=(230,60,60)):
    def pt(rr):return [(x,y)]+[(x+rr*math.cos(goc+nua*(k/12-1)),y+.62*rr*math.sin(goc+nua*(k/12-1))) for k in range(25)]
    lop(cv,lambda d:(d.polygon(pt(r),fill=mau+(50,),outline=mau+(230,)),d.polygon(pt(r*p),fill=mau+(110,))))
def chu(cv,s,x,y,mau=(255,244,214),c=16,giua=True):
    d=ImageDraw.Draw(cv);d.fontmode='1';w=d.textlength(s,font=F[c])
    if giua:x-=w/2
    x=int(max(6,min(W-6-w,x)));y=int(y)
    for a in(-1,0,1):
        for b in(-1,0,1):d.text((x+a,y+b),s,font=F[c],fill=(12,14,34))
    d.text((x,y),s,font=F[c],fill=mau)
def do(cv,x0,y0,x1,y1,s):
    d=ImageDraw.Draw(cv);n=int(math.hypot(x1-x0,y1-y0)//8)
    for k in range(n+1):
        a=k/max(1,n);X=x0+(x1-x0)*a;Y=y0+(y1-y0)*a;d.rectangle((X-1,Y-1,X+1,Y+1),fill=(255,214,102))
    chu(cv,s,(x0+x1)/2,(y0+y1)/2+12,(255,214,102))
ez=lambda p:1-(1-max(0,min(1,p)))**2
def dich(t,trung=None,hit=.9):
    if trung and trung<=t<trung+.5:return 'trung',(t-trung)*10
    if t<.3:return 'dung',t*6
    if t<hit-.05:return 'danh1',min(1,(t-.3)*4)
    if t<hit+.35:return 'danh1',2+(t-hit+.05)*16
    return 'dung',t*6
E='nam-ma-tu';D0,D1=.86,1.06
def nut(cv,t,t0):
    """nút Đánh sáng lên trong lúc được phản kích"""
    if not t0-.14<=t<t0+.22:return
    an=t>=t0;x,y=W-52,H-82;r=26 if an else 30
    lop(cv,lambda d:(d.ellipse((x-r-5,y-r-5,x+r+5,y+r+5),fill=(255,214,102,90 if an else 50)),d.ellipse((x-r,y-r,x+r,y+r),fill=(255,214,102,255) if an else (40,46,90,240),outline=(255,244,214,255),width=2)))
    chu(cv,'ĐÁNH',x,y-9)
def hoan(cv,t,x,y,c=(150,232,255)):
    if .92<t<1.75:chu(cv,'Né hoàn hảo!',x,y-140-min(8,(t-.92)*30),c,32)
def vet(cv,x0,y0,x1,y1,p,mau):
    """vệt chém dài, dày giữa nhọn hai đầu, mờ dần"""
    if p<=0 or p>=1:return
    def f(d):
        L=math.hypot(x1-x0,y1-y0);nx,ny=-(y1-y0)/L,(x1-x0)/L
        for w,c,m in((11,mau,150),(5,(255,255,255),255)):
            w=w*(1-p);mx,my=(x0+x1)/2,(y0+y1)/2
            d.polygon([(x0,y0),(mx+nx*w,my+ny*w),(x1,y1),(mx-nx*w,my-ny*w)],fill=c+(int(m*(1-p*.6)),))
    lop(cv,f)
def kiem(cv,t,ch):
    A=(228,240);B=(330,204);X=(494,240);e=(420,232);pk=1.3;tr=pk+.1
    if .3<t<.95:quat(cv,*e,215,math.pi,.42,min(1,(t-.3)/.6))
    if ch and t>D0 and t<pk:do(cv,*A,*B,'2,5 ô')
    a,i=dich(t,tr);N='kiem-khach'
    if t<D0:P=('dung',t*6,*A)
    elif t<D1:p=ez((t-D0)/.2);P=('ne',1+p*1.5,A[0]+(B[0]-A[0])*p,A[1]+(B[1]-A[1])*p)
    elif t<pk:P=('dam',(t-D1)*7,*B)
    elif t<pk+.55:p=ez((t-pk)/.14);P=('dam',2+(t-pk)*8,B[0]+(X[0]-B[0])*p,B[1]+(X[1]-B[1])*p)
    else:P=('dung',t*6,*X)
    vv=[]
    if D0<t<D1+.12:
        vv=[(A,B,ez((min(t,D1)-k*.03-D0)/.2),.5-.1*k) for k in range(1,5) if t-k*.03>D0]
    if pk<t<pk+.3:
        vv=[(B,X,ez((min(t,pk+.14)-k*.022-pk)/.14),(.55-.1*k)*(1 if t<pk+.14 else 1-(t-pk-.14)/.16)) for k in range(1,5) if t-k*.022>pk]
    ex=e[0]-(16*ez((t-tr)/.15) if t>tr else 0)
    L=[(e[1],lambda:nguoi(cv,E,a,i,ex,e[1],True)),(P[3],lambda:([nguoi(cv,N,'ne' if q is A else 'dam',2 if q is A else 3,q[0]+(w[0]-q[0])*p,q[1]+(w[1]-q[1])*p,mo=max(.02,m),to=(120,220,255)) for q,w,p,m in vv],nguoi(cv,N,*P)))]
    for _,f in sorted(L,key=lambda q:q[0]):f()
    vet(cv,B[0]-10,B[1]-52,X[0]+34,X[1]-60,(t-pk-.04)/.45,(120,220,255))
    if tr<=t<tr+.3:put(cv,fx('toe-trung',64,64)[min(5,int((t-tr)*20))],ex-32,e[1]-92)
    hoan(cv,t,*B)if t<pk else None
    if t>tr+.05:chu(cv,'+1 kiếm ý',X[0],X[1]-130-min(12,(t-tr)*20),(150,232,255))
    nut(cv,t,pk)
    if ch:
        if D0<=t<D0+.15:return 'Né sát lúc đòn tới: né hoàn hảo'
        if D0+.15<=t<pk:return 'Bấm Đánh để phản kích'
        if t>=pk:return 'Lướt xuyên người, chém một nhát'
def khoi(cv,x,y,t,lua=False):
    def f(d):
        for k in range(18):
            g=k*2.4;r=O*.75*((k%4+1)/4);X=x+r*math.cos(g+t*.8);Y=y+.62*r*math.sin(g+t*.8)-6-3*math.sin(t*3+k);s=(12+k%3*5)*min(1,t*8)
            c=((255,150,50,150) if k%2 else (255,214,110,150)) if lua else ((226,218,232,170) if k%2 else (176,164,204,185))
            d.ellipse((X-s,Y-s*.7,X+s,Y+s*.7),fill=c)
    lop(cv,f)
def dan(cv,t,ch):
    A=(318,236);B=(232,236);N='lao-gia';e0=(452,236);pk=1.34;tr=1.5
    if .3<t<.95:quat(cv,*e0,180,math.pi,.35,min(1,(t-.3)/.6))
    if ch and D0<t<tr:do(cv,*A,*B,'1,8 ô')
    ex=e0[0]
    if t>.86:ex-=112*ez((t-.86)/.25)
    if t>tr:ex+=70*ez((t-tr)/.35)
    if .86<t<tr:a,i='dam',min(4,1+(t-.86)*10)
    elif t>=tr:a,i=('nga',min(5,(t-tr)*12))
    else:a,i=dich(t)
    if t<D0:P=('dung',t*6,*A);tl=False
    elif t<D1:p=ez((t-D0)/.2);P=('ne',1+p*1.5,A[0]+(B[0]-A[0])*p,A[1]);tl=True
    elif 1.2<t<1.9:P=('phep',(t-1.2)*14,*B);tl=False
    else:P=('dung',t*6,*B);tl=False
    if D0<t<D1+.1:
        for k in range(1,4):
            if t-k*.03>D0:p=ez((min(t,D1)-k*.03-D0)/.2);nguoi(cv,N,'ne',2,A[0]+(B[0]-A[0])*p,A[1],True,mo=.45-.1*k,to=(255,190,110))
    nguoi(cv,N,P[0],P[1],P[2],P[3],tl)
    nguoi(cv,E,a,i,ex,e0[1],True)
    if D0<t<tr+.2:khoi(cv,*A,t-D0,t>tr)
    if pk<=t<tr:
        im=fx('dan-lua',80,32)[int(t*14)%6];q=(t-pk)/(tr-pk);put(cv,im,B[0]+30+(A[0]-B[0]-30)*q-60,B[1]-62+30*q-16)
    if tr<=t<tr+.45:put(cv,fx('no-lua',96,96)[min(7,int((t-tr)*18))].resize((192,192),0),A[0]-96,A[1]-124)
    if tr+.1<t:
        for k in range(5):put(cv,fx('lua-duoc',24,36)[int(t*12+k*3)%8],A[0]-36+k*16-12,A[1]-26+(k%3)*7)
    if t<pk:hoan(cv,t,B[0]+20,B[1],(255,214,140))
    if t>tr+.1:chu(cv,'Đẩy lùi 1,5 ô và cháy',ex,e0[1]-128,(255,190,120))
    nut(cv,t,pk)
    if ch:
        if D0<=t<D0+.15:return 'Né sát lúc đòn tới: né hoàn hảo'
        if D0+.15<=t<pk:return 'Bấm Đánh để phản kích'
        if pk<=t:return 'Búng lửa vào khói, khói nổ tung'
def muc(cv,x,y,p,seed):
    def f(d):
        for k in range(26):
            g=k*2.399+seed;r=(k%7+2)*5*p;X=x+r*math.cos(g);Y=y-8-(k*4.1%100)*(1-p*.3)+.5*r*math.sin(g);s=max(1,(7-k%5)*(1-p*.7))
            d.rectangle((X-s,Y-s,X+s,Y+s),fill=(18,22,44,int(235*(1-p*.8))) if k%4 else (90,200,170,int(220*(1-p*.8))))
    lop(cv,f)
def nho(cv,t,ch):
    A=(248,236);B=(392,240);e=(326,228);N='thieu-nien';k0=.76;k1=.86;k2=.98;pk=1.36;tr=1.44
    if .3<t<.95:quat(cv,*e,130,math.pi,.7,min(1,(t-.3)/.6))
    if t>k0 and t<1.5:
        q=min(1,(t-k0)/.1);m=int(255*(1 if t<1.15 else max(0,1-(t-1.15)/.35)))
        lop(cv,lambda d:(d.ellipse((B[0]-34*q,B[1]-21*q,B[0]+34*q,B[1]+21*q),fill=(14,18,40,int(m*.75)),outline=(110,226,190,m))))
        if q>=1:
            l=Image.new('RGBA',(W,H));d=ImageDraw.Draw(l);d.fontmode='1';d.text((B[0]-13,B[1]-18),'DI',font=F[32],fill=(190,255,228,m));cv.alpha_composite(l)
    if ch and k1<t<pk:do(cv,A[0],A[1]+22,B[0],B[1]+18,'3 ô')
    a,i=dich(t,tr);ex=e[0]-(40*ez((t-tr)/.25) if t>tr else 0)
    nguoi(cv,E,a,i,ex,e[1],True)
    if t<k0:nguoi(cv,N,'dung',t*6,*A)
    elif t<k1:nguoi(cv,N,'phep',2+(t-k0)*20,*A)
    elif t<k2:nguoi(cv,N,'phep',4,*A,mo=max(0.01,1-(t-k1)/.06),to=(18,22,44))
    elif t<pk-.1:nguoi(cv,N,'dung',0,*B,True,mo=min(1,(t-k2)/.08))
    elif t<2.0:nguoi(cv,N,'danh1',(t-pk+.1)*16,*B,True)
    else:nguoi(cv,N,'dung',t*6,*B,True)
    if k1<t<k1+.35:muc(cv,*A,(t-k1)/.35,0)
    if k2-.04<t<k2+.3:muc(cv,*B,(t-k2+.04)/.34,2)
    q=(t-pk)/.5
    if 0<q<1:                                   # nét mực quét ngang từ sau lưng
        def f(d):
            n=max(2,int(28*min(1,q*4)));m=int(255*(1-max(0,q-.45)/.55));cx,cy=B[0]-14,B[1]-46
            for col,r0,w in(((110,226,190),96,20),((14,16,36),94,15)):
                O_=[];I_=[]
                for k in range(n):
                    g=-1.0+2.0*k/27+math.pi;ww=w*math.sin(math.pi*min(1,(k+2)/29))**.6
                    O_.append((cx+r0*math.cos(g),cy-.62*r0*math.sin(g)*-1));I_.append((cx+(r0-ww*1.7)*math.cos(g),cy+.62*(r0-ww*1.7)*math.sin(g)))
                d.polygon(O_+I_[::-1],fill=col+(m,))
        lop(cv,f)
    if tr<=t<tr+.3:put(cv,fx('toe-trung',64,64)[min(5,int((t-tr)*20))],ex-32,e[1]-92)
    if t<pk:hoan(cv,t,*B,(170,255,220))
    if t>tr+.05:chu(cv,'+1 chính khí',B[0],B[1]-130-min(12,(t-tr)*20),(170,255,220))
    nut(cv,t,pk)
    if ch:
        if k0<=t<k1:return 'Chữ hiện trước 0,1 giây'
        if k1<=t<k1+.15:return 'Né sát lúc đòn tới: né hoàn hảo'
        if k1+.15<=t<pk:return 'Bấm Đánh để phản kích'
        if t>=pk:return 'Vung bút, nét mực quét từ sau lưng'
CANH=[('Kiếm tông: Yến Ảnh Bộ',kiem,2.3,2.0),('Đan tông: Đan Yên Bộ',dan,2.4,2.15),('Nho môn: Chữ Di',nho,2.3,2.0)]
def khung(ci,t,ch):
    ten,f,_,_=CANH[ci];cv=BG.copy();s=f(cv,t,ch)
    lop(cv,lambda d:(d.rectangle((0,0,W,37),fill=(12,16,40,225)),d.rectangle((0,H-38,W,H),fill=(12,16,40,225))))
    chu(cv,ten,12,2,(255,214,102),32,False)
    d=ImageDraw.Draw(cv);d.fontmode='1';v='Tua chậm' if ch else 'Tốc độ thật';d.text((W-12-d.textlength(v,font=F[16]),11),v,font=F[16],fill=(200,206,230))
    if s:chu(cv,s,W/2,H-35,c=32)
    return cv.convert('RGB')
FPS=60
def ds():
    for ci,(_,_,T,S) in enumerate(CANH):
        for k in range(int(T*FPS)):yield ci,k/FPS,False
        t=.55
        while t<S:
            yield ci,t,True;t+=(.18 if .74<t<1.6 else .5)/FPS
        for k in range(45):yield ci,S,True
if __name__=='__main__':
    L=list(ds());print(len(L)/FPS)
    if sys.argv[1]=='xem':
        pick=[(0,.8,0),(0,.95,1),(0,1.25,1),(0,1.42,1),(0,1.55,1),(0,1.9,1),(1,.95,1),(1,1.25,1),(1,1.44,1),(1,1.6,1),(1,1.8,1),(1,2.14,1),(2,.82,1),(2,.95,1),(2,1.2,1),(2,1.42,1),(2,1.6,1),(2,1.95,1)]
        s=Image.new('RGB',(W*3,H*6))
        for k,(a,b,c) in enumerate(pick):s.paste(khung(a,b,bool(c)),(k%3*W,k//3*H))
        s.save('/tmp/ne/xem.png')
    else:
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=1280:720:flags=neighbor','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
        for a in L:p.stdin.write(khung(*a).tobytes())
        p.stdin.close();print(p.wait())
