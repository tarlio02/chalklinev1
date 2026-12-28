# her waving arm alone, cut from the wave film and moved to where the talking picture's shoulder is
from lib import *
from tone import tone
from track import TR
Z=np.load('seq.npz'); R0='/home/claude/tarlio02/chalklinev1/app/emma/'
yy,xx=np.mgrid[0:720,0:760].astype(np.float32); s3=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1)); KA=np.array(K); SRC=[470+i for i in range(103)]
SH=np.array([[np.interp(s,KA,[TR[k][c] for k in K]) for c in (3,4)] for s in SRC]); SH=np.array([np.average(SH[max(0,i-4):i+5],0) for i in range(103)])*np.array([576/W,704/H]); SH-=SH[0]
def arm(i,lift=1.):
    f=tone(Z['wave_f'][i].astype(np.float32)).astype(np.float32); a=Z['wave_a'][i].astype(np.float32)/255
    r,g,b=f[...,0],f[...,1],f[...,2]; skin=((r>88)&(r>b+22)&(r>g+18)).astype(np.uint8); skin=cv2.morphologyEx(skin,cv2.MORPH_OPEN,np.ones((3,3))); navy=((b>r+9)&(b>g+4)).astype(np.uint8)
    # crop -> picture, with the shoulder brought back to where it rests
    dx,dy=-SH[i]; up=np.clip(-SH[i][1]/12.5,0,1.2)*lift; mx=(xx-120-dx)*W/576; ex=15*up*np.exp(-np.maximum(xx-498,0)/38); my=(yy+24-dy-ex)*H/704
    low=my>H-20; my=np.where(low,H-20+(my-(H-20))*.42,my).astype(np.float32); mx=mx.astype(np.float32); g_=lambda im:cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
    F=g_(np.dstack([f*a[...,None]])).clip(0,255); A=g_(a).clip(0,1); S=g_(skin.astype(np.float32)); N=g_(navy.astype(np.float32))
    S=cv2.morphologyEx(((S>.5)&(A>.4)).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); N=((N>.5)&(A>.5)).astype(np.uint8); k13=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)); raised=17<=i<=86; up_=lambda v:0 if raised else v; top=np.interp(xx[0],[495,505,515,530,545,558,562,575,588,600,640,759],[416,419.5,421,421,424,429,up_(432),up_(449),up_(478),up_(515),up_(540),up_(560)]).astype(np.float32)[None]
    core=cv2.morphologyEx(N,cv2.MORPH_OPEN,k13); N=N&cv2.dilate(core,np.ones((5,5))); N[yy<top]=0; N[(yy<428+.12*(xx-558))&(xx>556)]=0   # thin curls are not sleeve, nor is anything above her shoulder
    S[(xx<492)]=0; keep=((S>0)|(N>0)).astype(np.uint8); keep[:,:498]=np.where(yy[:,:498]>395,0,keep[:,:498]); keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,np.ones((7,7))); n,l,st,_=cv2.connectedComponentsWithStats(keep); m=np.zeros_like(keep) if n<2 else (l==1+np.argmax(st[1:,4])).astype(np.uint8)
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); solid=np.zeros_like(m); cv2.drawContours(solid,cs,-1,1,-1); hole=(solid>0)&(m==0); n2,l2,st2,_=cv2.connectedComponentsWithStats(hole.astype(np.uint8)); m=np.where(hole&(A>.55),1,m).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)))*(A>.12); m=m.astype(np.uint8)
    q=F/np.maximum(A[...,None],.3); curl=((q[...,0]<96)&(q[...,2]<q[...,0]+12)&(yy<432)&(A>.1)).astype(np.uint8); curl=cv2.dilate(curl,np.ones((3,3)))&(1-cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))); m=np.where(curl>0,0,m).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(m); m=m if n<2 else (l==1+np.argmax(st[1:,4])).astype(np.uint8)   # no hair behind her thumb
    m=np.where(yy<440,cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))),m).astype(np.uint8)
    deep=(cv2.erode(m,np.ones((9,9)))>0)&(A>.35); F=np.where(deep[...,None]&(A[...,None]<.98),F/np.maximum(A[...,None],.35),F); A=np.where(deep,1.,A)   # nothing shows through the middle of her arm
    m=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))).astype(np.float32),(0,0),1.); seam=np.interp(yy[:,0],[380,430,480,560,640,720],[506,512,520,520,512,505]).astype(np.float32)[:,None]; m*=np.where(yy>392,s3((xx-seam+8)/16),1)
    return F*m[...,None],A*m
def cut():   # the talking picture without its own raised arm
    t=np.array(Image.open(R0+'talk.webp').convert('RGBA')).astype(np.float32); a=t[...,3]/255; a=a*np.where((xx>=560)&(yy<664),0,1); return t[...,:3]*a[...,None],a
if __name__=='__main__':
    P,PA=cut(); bg=np.float32([246,248,252]); o=[]
    for i in (0,14,16,18,20,24,30,50,74,84,87,90):
        F,A=arm(i); c=P*(1-A[...,None])+F; ca=PA*(1-A)+A; c=c+bg*(1-ca[...,None]); o.append(cv2.resize(c[250:530,480:720],None,fx=1.5,fy=1.5).clip(0,255).astype(np.uint8))
    Image.fromarray(np.vstack([np.hstack(o[k:k+6]) for k in (0,6)])).save('z.png')
