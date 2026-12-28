from align import *
OUT='/home/claude/tarlio02/chalklinev1/app/emma/'
tk=np.array(Image.open(OUT+'talk.webp').convert('RGBA')).astype(np.float32); PC=np.float64([[W/576,0,-120*W/576],[0,H/704,24*H/704],[0,0,1]]); tw=lambda A,im:cv2.warpAffine(im,(m3(A)@PC)[:2],(W,H),flags=cv2.INTER_AREA)
idw=cv2.warpAffine(np.array(Image.open(OUT+'idle.webp').convert('RGBA')).astype(np.float32),PC[:2],(W,H),flags=cv2.INTER_AREA)
A=R_['wait'][0]; t=tw(A,tk); g0=f['wait'][0].astype(np.float32); a0=Z['wait_a'][0]
fm=cv2.erode(cv2.warpAffine(face,A,(W,H)),np.ones((5,5)))>0; fm&=(a0>250)&(t[...,3]>250); fm[:118]=0
hm=np.zeros((H,W),bool); hm[262:415,70:255]=1; hm&=(a0>250)&(idw[...,3]>250)
hr=np.zeros((H,W),bool); hr[30:95,90:190]=1; hr&=(a0>250)&(t[...,3]>250)
def curve(k):
    xs=[];ys=[]
    for m,src,n in ((fm,t,40),(hm,idw,40),(hr,t,20)):
        q=np.linspace(4,96,n); xs+=list(np.percentile(g0[...,k][m],q)); ys+=list(np.percentile(src[...,k][m],q))
    xs,ys=np.array(xs),np.array(ys); X=np.c_[xs/255,(xs/255)**2,(xs/255)**3,np.ones_like(xs)]
    # smooth, passes through white, never turns back
    w=np.ones(len(xs)); Xb=np.vstack([X*w[:,None],[[30,30,30,30]]]); c,*_=np.linalg.lstsq(Xb,np.r_[ys*w,30*255],rcond=None); v=np.arange(256)/255; y=np.clip(c[0]*v+c[1]*v**2+c[2]*v**3+c[3],0,255); return np.maximum.accumulate(y).astype(np.float32)
CV=[curve(k) for k in range(3)]
def tone(x):
    x=np.clip(x,0,255).astype(np.uint8); return np.dstack([CV[k][x[...,k]] for k in range(3)])
if __name__=='__main__':
    print([[int(c[v]) for v in (0,10,30,60,100,150,200,255)] for c in CV]); y=tone(g0)
    print('skin',t[fm][:,:3].mean(0).round(1),y[fm].mean(0).round(1),'hood',idw[hm][:,:3].mean(0).round(1),y[hm].mean(0).round(1),'hair',t[hr][:,:3].mean(0).round(1),y[hr].mean(0).round(1))
    m=lambda p,a:p[...,:3]*(a[...,None]/255)+235*(1-a[...,None]/255); T_=cv2.warpAffine(tk,PC[:2],(W,H),flags=cv2.INTER_AREA); z=np.hstack([m(T_,T_[...,3]),m(y,a0),m(g0,a0),m(tone(f['wave'][40].astype(np.float32)),Z['wave_a'][40])]); Image.fromarray(z.clip(0,255).astype(np.uint8)).resize((W*4*13//10,H*13//10)).save('z.png')
