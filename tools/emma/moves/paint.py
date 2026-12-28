from track import *
LB=cv2.GaussianBlur(LA.astype(np.float32),(0,0),.55)
# right edge of her sleeve in front of the logo, at three heights (y 330, 350, 365), marked by hand
Y3=np.array([330,350,365.]); E={k:np.array(v)/4+85 for k,v in {295:(0,60,128),296:(100,140,136),297:(140,150,146),298:(160,156,148),299:(160,154,140),300:(160,158,142),301:(165,157,135),302:(165,160,142),304:(165,160,150),306:(170,165,150),310:(175,172,160),320:(190,185,165),336:(190,185,170),360:(190,185,165),400:(195,190,165),412:(190,185,165),430:(188,180,165),434:(185,180,165),436:(175,170,150),438:(165,160,140),439:(160,152,136),440:(160,146,130),441:(150,140,125),442:(140,122,115),443:(80,90,110)}.items()}
EK=sorted(E)
def sleeve(i):
    if i<295 or i>443: return None
    e=np.array([np.interp(i,EK,[E[k][c] for k in EK]) for c in range(3)]); return np.interp(np.arange(H),Y3,e)
KA=np.array(K)
def tr(i): return np.array([np.interp(i,KA,[TR[k][c] for k in K]) for c in (0,1,3,4)])
RAW=np.array([tr(i) for i in range(721)]); SMO=np.array([np.average(RAW[max(0,i-3):i+4],0,weights=np.exp(-.5*((np.arange(max(0,i-3),min(721,i+4))-i)/1.4)**2)) for i in range(721)])
def ease(i,a,b): t=np.clip((i-a)/(b-a),0,1); return t*t*(3-2*t)
def logo(f,a,i,src=None):
    dlx,dly,drx,dry=SMO[i]
    if 286<=i<=456: th=0.; dx,dy=drx+3.5*(ease(i,294,308)-ease(i,434,448)),dry
    else: th=((dry-dly)-0.)/60*.6; dx,dy=(dlx+drx)/2,(dly+dry)/2
    c=(161,316); sx,sy=W/576,H/704; M=np.float64([[sx,0,(LX0-120)*sx],[0,sy,(LY0+24)*sy],[0,0,1]]); co,si=np.cos(th),np.sin(th); Q=np.float64([[co,-si,c[0]-co*c[0]+si*c[1]+dx],[si,co,c[1]-si*c[0]-co*c[1]+dy],[0,0,1]]); m=cv2.warpAffine(LB,(Q@M)[:2],(W,H),flags=cv2.INTER_AREA).astype(np.float32)
    fl=f.astype(np.float32); sk=((fl[...,0]>fl[...,2]+2)&(fl[...,0]>58)).astype(np.float32); sk=cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((3,3))); sk=cv2.GaussianBlur(cv2.dilate(sk,np.ones((3,3))),(0,0),.8); m*=1-np.clip(sk*1.15,0,1)
    e=sleeve(i)
    if e is not None: m*=np.clip((np.arange(W)[None]-e[:,None]-.3)/1.8,0,1)
    b=cv2.GaussianBlur(fl[...,2]*(m<.02)+44*(m>=.02),(0,0),9); sh=np.clip((b/44)**.6,.6,1.08)[...,None]
    return np.clip(fl*(1-m[...,None])+LC*sh*m[...,None],0,255).round().astype(np.uint8),a
if __name__=='__main__':
    T=[cv2.resize(logo(*fr(i),i)[0][215:400,60:260],(400,370),interpolation=cv2.INTER_CUBIC) for i in (12,72,210,293,294,295,296,297,298,300,304,320,360,412,436,440,442,444,446,484,492,502,520,560,700)]
    z=np.vstack([np.hstack(T[k:k+5]) for k in range(0,25,5)]); z=np.clip((z/255.)**.8*255*1.15,0,255); Image.fromarray(z.astype(np.uint8)).save('z.png')
