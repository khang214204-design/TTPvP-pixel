from PIL import Image,ImageDraw,ImageFont
im=Image.open('khong-nhan.png').resize((1920,888),0); d=ImageDraw.Draw(im); fo=ImageFont.truetype('VT323.ttf',54); K=3
for t,x,y,v in [('Làng chân núi',320,132,1),('Rừng trúc',100,96,0),('Đồi hoa đào',318,196,0),('Tuyết Nguyên',262,56,0),('Biển san hô',556,117,0),('Đảo trên mây',470,16,0),('Đất nứt dung nham',540,203,0),('Bến U Minh',84,208,0)]:
    w=int(d.textlength(t,font=fo)); a=(x*K-w//2-15)//3*3; b=(x*K+w//2+15)//3*3; yy=(y-9)*K; e=yy+20*K; c=(240,196,92) if v else (92,104,152)
    d.rectangle([a-3,yy-3,b+2,e+2],fill=(10,10,24)); d.rectangle([a,yy,b-1,e-1],fill=c); d.rectangle([a+3,yy+3,b-4,e-4],fill=(16,18,40))
    for i in range(3): d.rectangle([(x-3+i)*K,e+i*K,(x+4-i)*K-1,e+i*K+2],fill=c)
    d.text(((a+b)//2,(yy+e)//2+1),t,font=fo,fill=(255,216,120) if v else (244,234,208),anchor='mm')
im.save('hinh-thu.png')
