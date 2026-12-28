from align import *
# her own mouth in the wave film, marked by hand (crop pixels): middle of the lip line, left end, right end
MW={0:((158.1,189),(138.5,184.8),(179,183.5)),4:((157.7,187.6),(136.5,184.2),(178,184.5)),10:((157.6,188.1),(137.5,183.6),(178.4,183)),13:((152.5,186.8),(132.2,180.5),(178,180.3)),16:((148.8,185),(126.9,178.5),(174,178.1)),18:((145.6,184),(124.6,179),(172.6,176.6)),20:((143.8,184.4),(122.5,178.8),(170.6,174.4)),26:((142.5,183.6),(120.6,178.8),(170,173.5)),34:((141.9,184),(118.8,180),(168.1,171.9)),42:((141.5,184.4),(118.4,180.5),(168,172)),50:((142.2,184.4),(118,180.6),(168.6,171.2)),62:((141.9,184),(118.1,179.8),(167.8,171.4)),74:((142.5,184.2),(118.1,180.6),(168.6,171.4)),80:((143.1,184.1),(118.6,180.4),(168.8,171.9)),84:((147.3,184.5),(123.5,180.1),(173.1,173.2)),88:((150.5,184.1),(127,179.9),(175.4,174.3)),92:((151.7,183.9),(130.5,179.5),(176.5,175.3)),96:((153.1,184.5),(132.2,179.2),(177.6,177.8)),102:((154.4,185.1),(133.9,179.5),(178,178.6))}
def marks(n=103):   # between the marked pictures the marks ride on her head
    HD=chain(Z['wave_f'],R_['wave'][0],0); KS=sorted(MW); loc={k:[inv(HD[k])@np.array([*p,1.]) for p in MW[k]] for k in KS}; o=[]
    for i in range(n):
        a=max(k for k in KS if k<=i); b=min(k for k in KS if k>=i); t=0 if a==b else (i-a)/(b-a); o.append([HD[i]@np.r_[loc[a][j]*(1-t)+loc[b][j]*t,1.] for j in range(3)])
    o=np.array(o); return np.array([np.average(o[max(0,i-2):i+3],0,weights=np.exp(-.5*((np.arange(max(0,i-2),min(n,i+3))-i)/1.)**2)) for i in range(n)])
MK_=marks()
# the talking mouth was filmed with her head turned. For the wave, where she looks straight at you, the half nearest the camera is used on both sides:
# s runs outwards from the middle of her lips, t down to her chin; both corners are lifted alike.
CC=np.array([147.5,185.]); ES=np.array([1.,-.047]); ET=np.array([.04,1.]); LIFT=3.4; NX,NY,SM,T0_,T1_=33,27,36.,-14.,38.
gs=np.linspace(-SM,SM,NX); gt=np.linspace(T0_,T1_,NY); GS,GT=np.meshgrid(gs,gt)
UV=CC-np.abs(GS)[...,None]*ES+GT[...,None]*ET                                   # where each point is in the talking picture
POS=np.stack([GS,np.where(GT>0,GT*.94,GT)-LIFT*np.minimum(np.abs(GS)/21.2,1.35)**1.7*np.exp(-np.maximum(GT-4,0)/14)],-1)   # and in the straight mouth
_s=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
EDGE=np.interp(gt,[-14,6,20,30,38],[33,33,26,17,12])[:,None]; FADE=_s((EDGE-np.abs(GS))/7)*_s((GT+13.5)/4)*_s((37-GT)/6)   # soft all round, and inside the line of her jaw
def place(i):
    C,L,R=MK_[i]; w=np.hypot(*(R-L)); th=np.arctan2(R[1]-L[1],R[0]-L[0]); k=.99*(w/43)**.45; c,s=np.cos(th)*k,np.sin(th)*k; T=C+np.array([np.sin(th),-np.cos(th)])*1.4; return np.array([[c,-s,T[0]],[s,c,T[1]]])
PL=np.array([place(i) for i in range(103)])
def clean(f,i):   # the film without its own mouth: skin from around it
    C,L,R=MK_[i]; n=np.array([-(R-L)[1],(R-L)[0]])/np.hypot(*(R-L)); hull=np.array([L-1.5*n,C-7*n,R-1.5*n,R+2*n,(R+C)/2+12*n,C+13*n,(L+C)/2+12*n,L+3*n]); m=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(m,cv2.convexHull(np.int32(np.round(hull*8))),255,cv2.LINE_AA,3)
    for p in (L,R): cv2.circle(m,tuple(int(round(v*8)) for v in p),int(5.4*8),255,-1,cv2.LINE_AA,3)
    hard=(m>40).astype(np.uint8); g=cv2.inpaint(f,cv2.dilate(hard,np.ones((3,3))),4,cv2.INPAINT_TELEA); g=cv2.GaussianBlur(g,(0,0),2.2); a=cv2.GaussianBlur(cv2.dilate(hard,np.ones((5,5))).astype(np.float32),(0,0),1.6)[...,None]; return (f*(1-a)+g*a).round().astype(np.uint8)
S_=np.float64([[W/576,0,-120*W/576],[0,H/704,24*H/704],[0,0,1]]); SI=np.linalg.inv(S_)
def light():   # her skin in the film against the talking picture, at a few spots of plain skin: the two sides of her face are not lit alike
    from tone import tone,tk
    can=cv2.warpAffine(tk[...,:3],S_[:2],(W,H),flags=cv2.INTER_AREA); can=cv2.GaussianBlur(can,(0,0),1.2); spots=[(-29,2),(29,2),(-25,8),(25,8),(-13,15.5),(13,15.5),(0,17)]; g=[]
    for i in range(18,80,4):
        f=cv2.GaussianBlur(tone(Z['wave_f'][i].astype(np.float32)),(0,0),1.2); r=[]
        for a,b in spots:
            p=PL[i]@np.array([a,b*.94,1.]); q=CC-abs(a)*ES+b*ET; r.append(f[int(round(p[1])),int(round(p[0]))]/np.maximum(can[int(round(q[1])),int(round(q[0]))],1))
        g.append(r)
    g=np.median(np.array(g),0); print('light',[(s,v.round(2).tolist()) for s,v in zip(spots,g)]); P=np.array(spots,float); d=((GS[...,None]-P[:,0])**2+(GT[...,None]-P[:,1])**2+90)**-1.5; return np.clip((d[...,None]*g).sum(2)/d.sum(-1,keepdims=True),.6,1.6)
def lip_json():
    import base64; e=lambda a:base64.b64encode(np.round(a).astype('<i2').tobytes()).decode(); sx,sy=W/576,H/704
    q=np.array([SI[:2,:2]@M[:,:2] for M in PL]); t=np.array([(SI@np.r_[M[:,2],1.])[:2] for M in PL]); uv=(UV-S_[:2,2])/np.array([sx,sy])
    return dict(at=e(np.c_[q[:,0,0]*4000,q[:,1,0]*4000,q[:,0,1]*4000,q[:,1,1]*4000,t[:,0]*20,t[:,1]*20]),nx=NX,ny=NY,grid=e(np.concatenate([POS.reshape(-1,2)*100,uv.reshape(-1,2)*20,light().reshape(-1,3)*1000,FADE.reshape(-1,1)*1000],1)))
if __name__=='__main__':
    T=[]
    for i in (0,12,18,34,50,86): g=clean(Z['wave_f'][i],i); T.append(cv2.resize(np.hstack([Z['wave_f'][i][130:220,90:200],g[130:220,90:200]]),(880,360),interpolation=cv2.INTER_CUBIC))
    Image.fromarray(np.vstack([np.hstack(T[k:k+2]) for k in (0,2,4)])).save('z.png')
