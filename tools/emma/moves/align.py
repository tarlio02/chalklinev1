from lib import *
Z=np.load('seq.npz'); H_=np.load('head.npz')
P=lambda *a:np.array([[x/5+85,y/5+105] for x,y in a])
T0=P((152,250),(410,205),(305,398),(310,320)); MK={'wait0':P((222,228),(500,228),(365,405),(355,325)),'listen0':P((228,268),(500,210),(385,408),(380,330)),'think10':P((212,192),(488,225),(305,372),(325,300)),'think70':P((215,200),(488,237),(315,380),(330,310))}
def aff(Q): X=np.c_[T0,np.ones(4)]; w=np.diag([1.,1,1,.6]); S,*_=np.linalg.lstsq(w@X,w@Q,rcond=None); return S.T
AN={k:aff(v) for k,v in MK.items()}; m3=lambda A:np.vstack([A,[0,0,1]]); mul=lambda A,B:(m3(A)@m3(B))[:2]; inv=lambda A:np.linalg.inv(m3(A))[:2]
print('listen: marks vs computer',np.round(AN['listen0'],2).tolist(),np.round(H_['listen'][0],2).tolist())
face=np.zeros((H,W),np.uint8); cv2.ellipse(face,(143,153),(52,62),-8,0,360,255,-1)
def chain(f,A0,i0=0):   # follow the face from picture to picture, both ways from i0
    n=len(f); g=[cv2.cvtColor(x,cv2.COLOR_RGB2GRAY) for x in f]; o=[None]*n; o[i0]=A0
    for d in (1,-1):
        i=i0
        while 0<=i+d<n:
            mk=cv2.warpAffine(face,o[i],(W,H)); p=cv2.goodFeaturesToTrack(g[i],160,.01,4,mask=mk); q,s,_=cv2.calcOpticalFlowPyrLK(g[i],g[i+d],p,None,winSize=(17,17),maxLevel=3); r,s2,_=cv2.calcOpticalFlowPyrLK(g[i+d],g[i],q,None,winSize=(17,17),maxLevel=3); ok=(s[:,0]>0)&(s2[:,0]>0)&(np.abs(p-r).max((1,2))<.5)
            B=None
            if ok.sum()>8: B,_=cv2.estimateAffinePartial2D(p[ok],q[ok],ransacReprojThreshold=.7)
            o[i+d]=mul(B,o[i]) if B is not None else o[i]; i+=d
    return np.array(o)
def pinned(f,pins):   # pins: {index: transform}; between two of them the two chains are mixed
    I=sorted(pins); C={i:chain(f,pins[i],i) for i in I}; o=[]
    for i in range(len(f)):
        lo=max([k for k in I if k<=i] or [I[0]]); hi=min([k for k in I if k>=i] or [I[-1]]); t=0 if hi==lo else (i-lo)/(hi-lo); t=t*t*(3-2*t); o.append(C[lo][i]*(1-t)+C[hi][i]*t)
    o=np.array(o); return np.array([np.average(o[max(0,i-2):i+3],0,weights=np.exp(-.5*((np.arange(max(0,i-2),min(len(o),i+3))-i)/1.)**2)) for i in range(len(o))])
f={n:Z[n+'_f'] for n in SEQ}; w0,l0,t1,t7=AN['wait0'],H_['listen'][0],AN['think10'],AN['think70']
R_={'wait':pinned(f['wait'],{0:w0,119:w0,231:w0}),'listen':pinned(f['listen'],{0:l0,104:l0}),}
c_=(chain(f['think'],t1,10)+chain(f['think'],t7,70))/2; R_['think']=np.array([c_[i]+(c_[0]-c_[-1])*i/(len(c_)-1) for i in range(len(c_))])   # (the middle of the two hand-marked places, closed into a loop)
R_['tin']=pinned(f['tin'],{0:w0,45:R_['think'][0]}); R_['tout']=pinned(f['tout'],{0:R_['think'][-1],24:w0}); R_['wave']=pinned(f['wave'],{0:w0,50:H_['wave'][42],102:w0}); np.savez('align.npz',**R_)
if __name__=="__main__":
  im=np.array(Image.open('/home/claude/tarlio02/chalklinev1/app/emma/talk.webp').convert('RGB')); talk=cv2.warpAffine(im,np.float32([[W/576,0,-120*W/576],[0,H/704,24*H/704]]),(W,H),flags=cv2.INTER_AREA); soft=cv2.GaussianBlur(face.astype(np.float32)/255,(0,0),4)
  o=[]
  for n,i in (('wait',0),('wait',56),('wait',150),('listen',60),('listen',90),('tin',5),('tin',9),('tin',14),('tin',41),('think',50),('tout',8),('tout',12),('tout',16),('wave',12),('wave',40),('wave',74),('wave',84),('tout',24)):
      A=R_[n][i]; g=f[n][i]; a=cv2.warpAffine(soft,A,(W,H))[...,None]; b=cv2.warpAffine(talk,A,(W,H),flags=cv2.INTER_LINEAR); z=np.hstack([g,(g*(1-.5*a)+b*.5*a).astype(np.uint8)])[90:225]; z=np.hstack([z[:,60:270],z[:,W+60:W+270]]); cv2.putText(z,'%s %d'%(n,i),(4,12),0,.4,(0,255,0),1); o.append(z)
  Image.fromarray(np.vstack([np.hstack(o[k:k+3]) for k in range(0,18,3)])).resize((1890,1215)).save('z.png')
