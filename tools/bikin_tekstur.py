"""Merakit strip tekstur foto (semua CC0) jadi public/tex/foto.webp + detail.webp. Lihat LISENSI-ASET.md."""
import re,base64,json,struct,io,sys,numpy as np,cv2
from skimage import data
X=sys.argv[1]; S=512
def fit(n):
    s=open(f'{X}/fitout-assets/models/{n}.js').read(); b=base64.b64decode(max(re.findall(r'[A-Za-z0-9+/=]{1000,}',s),key=len)); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); B=b[28+L:]; o=[]
    for im in j['images']:
        v=j['bufferViews'][im['bufferView']]; a=v.get('byteOffset',0); o.append(cv2.resize(cv2.imdecode(np.frombuffer(B[a:a+v['byteLength']],np.uint8),1)[:,:,::-1],(S,S),interpolation=cv2.INTER_AREA).astype(np.float32)/255)
    return o[0],o[1][:,:,:2],o[2][:,:,1],o[2][:,:,0]
def seam(im,b=64): # buat mulus di tepi
    r=np.roll(im,(S//2,S//2),(0,1)); y,x=np.mgrid[:S,:S]; d=np.minimum(np.abs(x-S//2),np.abs(y-S//2)).astype(np.float32); w=np.clip(d/b,0,1); w=w*w*(3-2*w); return r*w[...,None]+im*(1-w[...,None]) if im.ndim==3 else r*w+im*(1-w)
def gray(im,tint,k,rough,flat=60):
    g=seam(cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA).astype(np.float32)/255); g=g-cv2.GaussianBlur(g,(0,0),flat,borderType=cv2.BORDER_WRAP if False else cv2.BORDER_REFLECT)+.5; h=cv2.GaussianBlur(g,(0,0),1.0); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=1/np.sqrt(dx*dx+dy*dy+1); nm=np.stack([-dx*n,dy*n],-1)*.5+.5; ao=np.clip(.5+(h-cv2.GaussianBlur(h,(0,0),9))*3.2+.35,0,1); return np.stack([g]*3,-1)*np.array(tint,np.float32),nm,np.clip(rough+(.5-g)*.5,0,1),ao
def enviro(d,n):
    r=lambda k:cv2.resize(cv2.imread(f'{X}/aframe-enviropacks/asset/{d}/{n}_{k}_2k.jpg')[:,:,::-1],(S,S),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    return r('diff'),r('nor')[:,:,:2],r('rough')[:,:,0],r('ao')[:,:,0]
L=[gray(data.gravel(),(1,1,1.02),5,.86),fit('floor.concrete'),fit('wall.plaster-white'),enviro('bark_brown_02_2k_jpg','bark_brown_02'),gray(data.grass(),(.9,1.05,.7),5,.92),fit('wall.plaster-clay'),fit('floor.oak'),fit('floor.tile')]
A=[];D=[]
for a,n,r,ao in L:
    a=a*(.45+.55*ao[...,None]); a=a/a.mean((0,1))*.5; lum=a.mean(-1,keepdims=True); a=lum+(a-lum)*.8; A.append(np.clip(a,0,1)); D.append(np.dstack([n,r]))
for f,q in(('foto',A),('detail',D)): cv2.imwrite(f'public/tex/{f}.webp',(np.vstack(q)[:,:,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86 if f=='foto' else 92])
