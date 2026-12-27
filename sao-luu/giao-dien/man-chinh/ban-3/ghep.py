from PIL import Image
import sys
W=Image.new('RGB',(2000,int(sys.argv[1]))); x=y=m=0
for a in sys.argv[2:]:
    n,w=a.rsplit(':',1); im=Image.open(f'/tmp/ref/m-{n}.png').convert('RGB'); w=int(w)
    if im.height>im.width: im=im.rotate(90,expand=True)
    im=im.resize((w,im.height*w//im.width)); 
    if x+w>2000: x=0; y+=m+6; m=0
    W.paste(im,(x,y)); x+=w+6; m=max(m,im.height)
W.save('/tmp/ref/d.png')
