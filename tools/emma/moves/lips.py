from align import *
# her own mouth in the wave film, marked by hand (crop pixels): middle of the lip line, left end, right end
MW={0:((158.1,189),(138.5,184.8),(179,183.5)),4:((157.7,187.6),(136.5,184.2),(178,184.5)),10:((157.6,188.1),(137.5,183.6),(178.4,183)),13:((152.5,186.8),(132.2,180.5),(178,180.3)),16:((148.8,185),(126.9,178.5),(174,178.1)),18:((145.6,184),(124.6,179),(172.6,176.6)),20:((143.8,184.4),(122.5,178.8),(170.6,174.4)),26:((142.5,183.6),(120.6,178.8),(170,173.5)),34:((141.9,184),(118.8,180),(168.1,171.9)),42:((141.5,184.4),(118.4,180.5),(168,172)),50:((142.2,184.4),(118,180.6),(168.6,171.2)),62:((141.9,184),(118.1,179.8),(167.8,171.4)),74:((142.5,184.2),(118.1,180.6),(168.6,171.4)),80:((143.1,184.1),(118.6,180.4),(168.8,171.9)),84:((147.3,184.5),(123.5,180.1),(173.1,173.2)),88:((150.5,184.1),(127,179.9),(175.4,174.3)),92:((151.7,183.9),(130.5,179.5),(176.5,175.3)),96:((153.1,184.5),(132.2,179.2),(177.6,177.8)),102:((154.4,185.1),(133.9,179.5),(178,178.6))}
def marks(n=103):   # between the marked pictures the marks ride on her head
    HD=chain(Z['wave_f'],R_['wave'][0],0); KS=sorted(MW); loc={k:[inv(HD[k])@np.array([*p,1.]) for p in MW[k]] for k in KS}; o=[]
    for i in range(n):
        a=max(k for k in KS if k<=i); b=min(k for k in KS if k>=i); t=0 if a==b else (i-a)/(b-a); o.append([HD[i]@np.r_[loc[a][j]*(1-t)+loc[b][j]*t,1.] for j in range(3)])
    o=np.array(o); return np.array([np.average(o[max(0,i-2):i+3],0,weights=np.exp(-.5*((np.arange(max(0,i-2),min(n,i+3))-i)/1.)**2)) for i in range(n)])
MK_=marks()
# the talking mouth: middle, tilt; its far half is squeezed by the turn of her head, so it is opened out again
CC=np.array([147.5,185.]); TH=np.arctan2(177.8-186,165.6-126.3); QA,QB=1.06,.0044
def flat(p):   # talking picture -> the same mouth seen from the front
    d=np.asarray(p,float)-CC; c,s=np.cos(TH),np.sin(TH); u=d[...,0]*c+d[...,1]*s; v=-d[...,0]*s+d[...,1]*c; u=QA*u+QB*np.clip(u,-34,30)**2; return np.stack([CC[0]+u*c-v*s,CC[1]+u*s+v*c],-1)
def place(i):
    C,L,R=MK_[i]; w=np.hypot(*(R-L)); th=np.arctan2(R[1]-L[1],R[0]-L[0]); k=1+.45*(w-43)/43; r=th-TH+np.radians(4.2);   # (open, her lips lean a little more than closed: level them with her eyes)
    c,s=np.cos(r)*k,np.sin(r)*k; T=C+np.array([0,-1.2]); return np.array([[c,-s,T[0]-c*CC[0]+s*CC[1]],[s,c,T[1]-s*CC[0]-c*CC[1]]])
PL=np.array([place(i) for i in range(103)])
def clean(f,i):   # the film without its own mouth: skin from around it
    C,L,R=MK_[i]; n=np.array([-(R-L)[1],(R-L)[0]])/np.hypot(*(R-L)); hull=np.array([L-1.5*n,C-7*n,R-1.5*n,R+2*n,(R+C)/2+12*n,C+13*n,(L+C)/2+12*n,L+3*n]); m=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(m,cv2.convexHull(np.int32(np.round(hull*8))),255,cv2.LINE_AA,3)
    for p in (L,R): cv2.circle(m,tuple(int(round(v*8)) for v in p),int(5.4*8),255,-1,cv2.LINE_AA,3)
    hard=(m>40).astype(np.uint8); g=cv2.inpaint(f,cv2.dilate(hard,np.ones((3,3))),4,cv2.INPAINT_TELEA); g=cv2.GaussianBlur(g,(0,0),2.2); a=cv2.GaussianBlur(cv2.dilate(hard,np.ones((5,5))).astype(np.float32),(0,0),1.6)[...,None]; return (f*(1-a)+g*a).round().astype(np.uint8)
S_=np.float64([[W/576,0,-120*W/576],[0,H/704,24*H/704],[0,0,1]]); SI=np.linalg.inv(S_)
def lip_json():
    q=np.array([(SI@m3(M)@S_)[:2] for M in PL]); X,Y=21,13; g=np.array([[256+200*x/(X-1),168+224*y/(Y-1)] for y in range(Y) for x in range(X)]); f=flat((g-np.array([120,-24]))*np.array([W/576,H/704]))/np.array([W/576,H/704])+np.array([120,-24])
    import base64; e=lambda a:base64.b64encode(np.round(a).astype('<i2').tobytes()).decode()
    return dict(at=e(np.c_[q[:,0,0]*8000,q[:,1,0]*8000,q[:,0,1]*8000,q[:,1,1]*8000,q[:,0,2]*20,q[:,1,2]*20]),nx=X,ny=Y,grid=e(f*20))
if __name__=='__main__':
    print(np.abs(np.diff(PL[:,:,2],axis=0)).max(),PL[0].round(2).tolist(),PL[50].round(2).tolist()); T=[]
    for i in (0,12,18,34,50,86): g=clean(Z['wave_f'][i],i); T.append(cv2.resize(np.hstack([Z['wave_f'][i][130:220,90:200],g[130:220,90:200]]),(880,360),interpolation=cv2.INTER_CUBIC))
    Image.fromarray(np.vstack([np.hstack(T[k:k+2]) for k in (0,2,4)])).save('z.png')
