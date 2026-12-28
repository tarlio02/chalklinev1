from align import *
# two more places that must travel when she changes pose: the blue hair tie and the logo
def tie(rgb,a=None):   # centre of the hair tie, in crop pixels
    x=rgb.astype(int); m=((x[...,2]>120)&(x[...,2]>x[...,0]+70)).astype(np.uint8); m[115:]=0
    if a is not None: m[a<128]=0
    n,l,st,c=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); return c[k],int(st[k,4])
def mark(rgb,y0=300,y1=385):
    x=rgb.astype(int); m=((x[...,2]>150)&(x[...,1]>85)&(x[...,0]<120)).astype(np.uint8); m[:y0]=0; m[y1:]=0; m[:,:100]=0; m[:,250:]=0; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,13))); n,l,st,c=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,2]); return c[k],st[k].tolist()
PCI=np.linalg.inv(np.float64([[W/576,0,-120*W/576],[0,H/704,24*H/704],[0,0,1]])); toP=lambda p:(PCI@np.array([p[0],p[1],1.]))[:2]
R0='/home/claude/tarlio02/chalklinev1/app/emma/'
STILL={}
for n in ('talk','idle','think'):
    im=np.array(Image.open(R0+n+'.webp').convert('RGBA')); w=cv2.warpAffine(im,np.linalg.inv(PCI)[:2],(W,H),flags=cv2.INTER_AREA); t,ta=tie(w[...,:3],w[...,3]); l,ls=mark(w[...,:3]); STILL[n]=np.r_[toP(t),toP(l)]; print(n,STILL[n].round(1),ta,ls)
TIE={}
for n in SEQ:
    q=np.array([tie(x,a)[0] for x,a in zip(Z[n+'_f'],Z[n+'_a'])]); q=np.array([np.average(q[max(0,i-3):i+4],0) for i in range(len(q))]); TIE[n]=np.array([toP(p) for p in q]); print(n,TIE[n][0].round(1),TIE[n][len(q)//2].round(1),TIE[n][-1].round(1),'biggest step',np.abs(np.diff(TIE[n],axis=0)).max().round(1))
for n,p in dict(talk=(440,523),idle=(393,551),think=(375,532)).items(): STILL[n][2:]=p   # (read off by eye: the strings are the same blue)
LOGO=dict(wait=(393,548),listen=(393,548),tin=(396,548),think=(400,548),tout=(396,548),wave=(380,540))
if __name__=='__main__': print({k:v for k,v in LOGO.items()}); print('film logo measured',[(n,toP(mark(Z[n+'_f'][i])[0]).round(1).tolist()) for n,i in (('wait',0),('listen',0),('think',10),('wave',50),('tin',0))])
