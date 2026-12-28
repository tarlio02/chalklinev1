from tone import *
from spots import TIE,LOGO,STILL
from lips import clean,lip_json
import subprocess,base64,sys
OUT='/home/claude/tarlio02/chalklinev1/app/emma/'; CRF=sys.argv[1] if len(sys.argv)>1 else '25'
J=dict(box=[120,-24,576,704],w=W,h=H,aw=352,ah=864,ay=432,fps=24,still={k:v.round().astype(int).tolist() for k,v in STILL.items()},clips={}); S=np.float64([[W/576,0,-120*W/576],[0,H/704,24*H/704],[0,0,1]]); tot=0
for n in SEQ:
    v=OUT+'move-'+n+'.mp4'; p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','352x864','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','veryslow','-crf',CRF,'-bf','2','-g','240','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart','-an',v],stdin=subprocess.PIPE)
    for i,(x,al) in enumerate(zip(Z[n+'_f'],Z[n+'_a'])):
        if n=='wave': x=clean(x,i)   # she talks while she waves: the app lays her talking lips there
        x=tone(x); al=al.astype(np.uint8)
        # far outside her the picture is one flat colour: nothing to store
        far=cv2.dilate((al>8).astype(np.uint8),np.ones((15,15)))[...,None]; bl=cv2.GaussianBlur(far.astype(np.float32),(0,0),4)[...,None]; x=x*bl+np.float32([40,28,40])*(1-bl)
        z=np.zeros((864,352,3),np.uint8); z[:432,:]=cv2.copyMakeBorder(x.round().astype(np.uint8),0,432-H,0,352-W,cv2.BORDER_REPLICATE); z[432:]=cv2.copyMakeBorder(np.dstack([al]*3),0,432-H,0,352-W,cv2.BORDER_REPLICATE); p.stdin.write(z.tobytes())
    p.stdin.close(); assert p.wait()==0; sz=os.path.getsize(v); tot+=sz
    Q=np.array([(np.linalg.inv(S)@m3(M)@S)[:2] for M in R_[n]]); q=np.round(np.c_[Q[:,0,0]*8000,Q[:,1,0]*8000,Q[:,0,1]*8000,Q[:,1,1]*8000,Q[:,0,2]*20,Q[:,1,2]*20,TIE[n]*20,np.tile(np.array(LOGO[n])*20,(len(Q),1))]).astype('<i2'); assert np.abs(q).max()<32000
    J['clips'][n]=dict(n=len(Q),**(dict(hand=74,lips=lip_json()) if n=='wave' else {}),loop=int(n in ('wait','listen','think')),head=base64.b64encode(q.tobytes()).decode()); print(n,len(Q),sz)
json.dump(J,open(OUT+'moves.json','w'),separators=(',',':')); print('total',tot,'json',os.path.getsize(OUT+'moves.json'))
