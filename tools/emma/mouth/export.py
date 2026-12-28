# marks.py + geo.py + the 14 mouth pictures (laid out alike, skin matched to talk.webp, last tile = soft edge) -> app/emma/mouth.json and mouth.webp
import sys,json,base64,os,hashlib
import numpy as np
from PIL import Image
from geo import *
# her filmed blink (four stages under the mouths, soft edge in slot 15); gain = skin around the eyes in each pose against the talking picture
P=lambda n:np.array(Image.open(OUT+n+'.webp').convert('RGB')).astype(float); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../app/emma/'); sk=lambda a:np.mean([a[y-3:y+4,x-3:x+4].mean((0,1)) for x,y in ((300,254),(313,257),(330,190),(385,237),(394,235))],0); t=sk(P('talk'))
EYES=dict(box=[262,184,162,74],w=260,h=120,y=768,mask=[816,576],n=4,gain={n:(sk(P(n))/t).round(3).tolist() for n in ('talk','idle','think')}); print(EYES['gain'])
A=np.stack([grid(v) for v in NV]+[canon()]); print(A.shape,hashlib.sha256(np.round(A*20).astype('<i4').tobytes()).hexdigest()[:16])
q_=np.round((A-np.array([PXA,PYA]))*20).astype(np.int32); f=q_.transpose(0,3,1,2).reshape(len(A),-1); d=np.concatenate([f[:1],np.diff(f[:14],axis=0),f[14:]]).astype('<i2')   # every sound as the change from the one before; the shared layout last
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../app/emma/')
json.dump(dict(names=NV,nr=NR,nc=NC,box=[PXA,PYA,PXB-PXA,PYB-PYA],q=20,cols=4,w=272,h=192,eyes=EYES,grids=base64.b64encode(d.tobytes()).decode()),open(out+'mouth.json','w'),separators=(',',':'))
if len(sys.argv)>1: Image.open(sys.argv[1]).convert('RGB').save(out+'mouth.webp',quality=90,method=6)
print({n:os.path.getsize(out+n) for n in ('mouth.json','mouth.webp')})
