import json,numpy as np
from PIL import Image,ImageDraw
R='/tmp/w/out3/';J=json.load(open(R+'nhan-vat.json'));n=0
for c,o in J['nhan_vat'].items():
    for k,e in o['dong_tac'].items():
        for h,q in e['huong'].items():
            im=Image.open(R+q['file']);n+=1;N=e['so_khung'];assert im.size==(208*N,176)
            al=np.asarray(im)[...,3].reshape(176,N,208)
            m=[bool(x.any()) for x in(al[0],al[-1],al[:,:,0],al[:,:,-1])]
            if any(m):print('cham mep',q['file'],m)
    # diem phong + dau duoc
    im=Image.new('RGBA',(208*3*3,176*3),'#8a6248')
    for i,h in enumerate(('xuong','len','ngang')):
        e=o['dong_tac']['phep'];q=e['huong'][h];f=e['khung_phong']
        a=Image.open(R+q['file']).crop((f*208,0,f*208+208,176));a2=Image.new('RGBA',a.size,'#8a6248');a2.paste(a,(0,0),a)
        d=ImageDraw.Draw(a2);x,y=q['diem_phong'];d.line((x-4,y,x+4,y),fill='red');d.line((x,y-4,x,y+4),fill='red')
        if 'dau_duoc' in q:
            x,y=q['dau_duoc'][f];d.point((x,y),fill='lime');d.line((x-3,y,x+3,y),fill='lime')
        im.paste(a2.resize((624,528),0),(624*i,0))
    im.save(f'/tmp/w/p_{c}.png')
print(n)
