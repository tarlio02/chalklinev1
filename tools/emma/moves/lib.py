import json,numpy as np,cv2,os
from PIL import Image
D='/home/claude/hf/move/'; W,H=346,422; K=json.load(open(D+'keep.json')); IDX={k:i for i,k in enumerate(K)}
def load():
    if os.path.exists(D+'fr.npz'): z=np.load(D+'fr.npz'); return z['F'],z['A']
    F=[];A=[]
    for s in range(13):
        im=np.array(Image.open(D+'c%d.jpg'%s))[...,::-1]   # (packed the other way round)
        F+=[im[r*H:(r+1)*H,c*W:(c+1)*W] for r in range(5) for c in range(6)]
    for s in range(5):
        im=np.array(Image.open(D+'a%d.jpg'%s)); A+=[im[r*H:(r+1)*H,c*W:(c+1)*W,ch] for r in range(im.shape[0]//H) for c in range(6) for ch in range(3)]
    F=np.array(F[:389]); A=np.array(A[:389])
    for i,a in enumerate(A):   # pinholes and packing noise
        a=np.where(a<10,0,np.where(a>245,255,a)).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats((a<250).astype(np.uint8),connectivity=4); small=np.where(st[:,4]<14)[0]; a[np.isin(l,small[small>0])]=255; A[i]=a
    np.savez(D+'fr.npz',F=F,A=A); return F,A
F,A=load(); dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def gray(f,a): m=a[...,None]/255.; return cv2.cvtColor((f*m+128*(1-m)).astype(np.uint8),cv2.COLOR_RGB2GRAY)
def warp(im,fl,t): return cv2.remap(im,xx+fl[...,0]*t,yy+fl[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def morph(p,q,t):   # p -> q, moving every point part of the way
    if t<=0: return p
    if t>=1: return q
    g0,g1=gray(*p),gray(*q); f01=cv2.GaussianBlur(dis.calc(g0,g1,None),(0,0),2); f10=cv2.GaussianBlur(dis.calc(g1,g0,None),(0,0),2); o=[]
    for a,b in zip(p,q): o.append(np.clip(warp(a,f01,-t).astype(np.float32)*(1-t)+warp(b,f10,-(1-t)).astype(np.float32)*t,0,255).round().astype(np.uint8))
    return tuple(o)
def fr(i):
    if i in IDX: return F[IDX[i]],A[IDX[i]]
    lo=max(k for k in K if k<i); hi=min(k for k in K if k>i); assert hi-lo<=6,(lo,hi,i); return morph(fr(lo),fr(hi),(i-lo)/(hi-lo))
sm=lambda t:t*t*(3-2*t)
def join(a,b,n): return [('m',a+i,b+i,sm((i+1)/(n+1))) for i in range(n)]   # the last n pictures of one stretch turn into the ones just before the next
R=lambda a,b:list(range(a,b+1))
SEQ=dict(wait=R(12,118)+join(119,592,12)+R(604,704)+join(705,0,12),
 listen=(R(176,188)+R(177,187)[::-1])*2+R(176,222)+join(223,166,10),
 tin=R(286,331),think=R(332,412)+join(413,320,12),tout=R(430,454),wave=R(470,572))
def pic(s): return morph(fr(s[1]),fr(s[2]),s[3]) if isinstance(s,tuple) else fr(s)
