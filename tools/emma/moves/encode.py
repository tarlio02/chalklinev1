from tone import *
from spots import TIE,LOGO,STILL
import subprocess,base64,sys
OUT='/home/claude/tarlio02/chalklinev1/app/emma/'; CRF=sys.argv[1] if len(sys.argv)>1 else '25'
J=dict(box=[120,-24,576,704],w=W,h=H,aw=352,ah=864,ay=432,fps=24,still={k:v.round().astype(int).tolist() for k,v in STILL.items()},clips={}); S=np.float64([[W/576,0,-120*W/576],[0,H/704,24*H/704],[0,0,1]]); tot=0
for n in [k for k in SEQ if k!='wave']:
    v=OUT+'move-'+n+'.mp4'; p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','352x864','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','veryslow','-crf',CRF,'-bf','2','-g','240','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart','-an',v],stdin=subprocess.PIPE)
    for x,al in zip(Z[n+'_f'],Z[n+'_a']):
        x=tone(x); al=al.astype(np.uint8)
        # far outside her the picture is one flat colour: nothing to store
        far=cv2.dilate((al>8).astype(np.uint8),np.ones((15,15)))[...,None]; bl=cv2.GaussianBlur(far.astype(np.float32),(0,0),4)[...,None]; x=x*bl+np.float32([40,28,40])*(1-bl)
        z=np.zeros((864,352,3),np.uint8); z[:432,:]=cv2.copyMakeBorder(x.round().astype(np.uint8),0,432-H,0,352-W,cv2.BORDER_REPLICATE); z[432:]=cv2.copyMakeBorder(np.dstack([al]*3),0,432-H,0,352-W,cv2.BORDER_REPLICATE); p.stdin.write(z.tobytes())
    p.stdin.close(); assert p.wait()==0; sz=os.path.getsize(v); tot+=sz
    Q=np.array([(np.linalg.inv(S)@m3(M)@S)[:2] for M in R_[n]]); q=np.round(np.c_[Q[:,0,0]*8000,Q[:,1,0]*8000,Q[:,0,1]*8000,Q[:,1,1]*8000,Q[:,0,2]*20,Q[:,1,2]*20,TIE[n]*20,np.tile(np.array(LOGO[n])*20,(len(Q),1))]).astype('<i2'); assert np.abs(q).max()<32000
    J['clips'][n]=dict(n=len(Q),loop=int(n in ('wait','listen','think')),head=base64.b64encode(q.tobytes()).decode()); print(n,len(Q),sz)
# hello: only her waving arm, already sitting on the talking picture's shoulder (arm.py); her face stays her talking face
from arm import arm
fs=[arm(i) for i in range(6,103)]; u=np.max([a for _,a in fs],0)>.03; ys,xs=np.where(u); bx=[int(xs.min())-3,int(ys.min())-3]; bw=int(np.ceil((xs.max()+4-bx[0])/8)*8); bh=720-bx[1]; sc=.75; w=int(round(bw*sc/2)*2); h=int(round(bh*sc/2)*2); aw=(w+15)//16*16; ay=(h+7)//16*16+16; ah=ay*2
v=OUT+'move-wave.mp4'; p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','%dx%d'%(aw,ah),'-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','veryslow','-crf','22','-bf','2','-g','240','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart','-an',v],stdin=subprocess.PIPE)
M=np.float32([[sc,0,-bx[0]*sc],[0,sc,-bx[1]*sc]])
for F,A in fs:
    f=cv2.warpAffine(F,M,(w,h),flags=cv2.INTER_AREA); a=cv2.warpAffine(A,M,(w,h),flags=cv2.INTER_AREA); c=np.where((a>.9)[...,None],f/np.maximum(a,.01)[...,None],0); have=a>.9; uu=f*(a**2)[...,None]; vv=a**3
    for sg in (1,2,5,16,60):
        nu=cv2.GaussianBlur(uu,(0,0),sg); de=cv2.GaussianBlur(vv,(0,0),sg); ok=(~have)&((de>.02)|(sg==60)); c[ok]=(nu/np.maximum(de,1e-5)[...,None])[ok]; have|=ok
    z=np.zeros((ah,aw,3),np.uint8); z[:ay]=cv2.copyMakeBorder(c.clip(0,255).round().astype(np.uint8),0,ay-h,0,aw-w,cv2.BORDER_REPLICATE); z[ay:]=cv2.copyMakeBorder(np.dstack([(a*255).clip(0,255).round().astype(np.uint8)]*3),0,ay-h,0,aw-w,cv2.BORDER_REPLICATE); p.stdin.write(z.tobytes())
p.stdin.close(); assert p.wait()==0; tot+=os.path.getsize(v); J['clips']['wave']=dict(n=len(fs),loop=0,box=[bx[0],bx[1],bw,bh],w=w,h=h,aw=aw,ah=ah,ay=ay); print('wave',J['clips']['wave'],os.path.getsize(v))
json.dump(J,open(OUT+'moves.json','w'),separators=(',',':')); print('total',tot,'json',os.path.getsize(OUT+'moves.json'))
