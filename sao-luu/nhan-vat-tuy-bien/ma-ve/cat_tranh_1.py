import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ThreadPoolExecutor
TEN=[['tap-dich','ngoai-mon','chan-truyen','truong-lao','tong-chu'],['ban-rong','chu-tuu-quan','tho-ren','dau-gia','tan-tu']]
def lam(k):
    im=np.asarray(Image.open(f'goc{k+1}.png')).astype(np.int16); h,w=im.shape[:2]
    lo=np.median(im[:40].reshape(-1,3),0)
    nen=cv2.GaussianBlur(im.astype(np.float32),(0,0),1)
    # nền đổi nhẹ theo chiều dọc: lấy theo cột mép trái/phải từng hàng
    bg=np.median(np.concatenate([im[:,:60],im[:,-40:]],1),1); bg=nd.gaussian_filter1d(bg.astype(float),25,axis=0)[:,None]
    d=np.abs(nen-bg).max(2)
    print(k,lo,bg[700,0],bg[1400,0])
    ok=d<9
    lab,n=nd.label(ok); bien=np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])); bien=bien[bien>0]
    ngoai=np.isin(lab,bien)
    sz=nd.sum(ok,lab,range(1,n+1)); big=[i+1 for i in np.argsort(-sz)[:25] if i+1 not in bien]
    ob=nd.find_objects(lab)
    for i in big: s=ob[i-1]; print('  trong',i,int(sz[i-1]),s[1].start,s[1].stop,s[0].start,s[0].stop,np.round(nen[lab==i].mean(0)))
    v=im.astype(np.uint8).copy(); v[ngoai]=(255,0,255)
    for i in big: v[lab==i]=(255,160,0)
    Image.fromarray(v).resize((w//2,h//2)).save(f'thu{k+1}.jpg'); np.savez_compressed(f'lab{k+1}',lab=lab.astype(np.int32),ngoai=ngoai)
with ThreadPoolExecutor(2) as p: list(p.map(lam,(0,1)))
