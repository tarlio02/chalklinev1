from lib import *
import sys
R0='/home/claude/tarlio02/chalklinev1/app/emma/'
idle=np.array(Image.open(R0+'idle.webp').convert('RGB')).astype(np.float32)
LX0,LY0,LX1,LY1=304,508,488,594; P=idle[LY0:LY1,LX0:LX1]
def lift():
    g=P[...,2]; bg=np.dstack([cv2.medianBlur(P[...,k].astype(np.uint8),5) for k in range(3)]).astype(np.float32); mk=(P[...,1]>62).astype(np.uint8); mk=cv2.dilate(mk,np.ones((5,5))); bg=cv2.inpaint(P.astype(np.uint8),mk,5,cv2.INPAINT_TELEA).astype(np.float32); bg=cv2.GaussianBlur(bg,(0,0),3)
    d=(P-bg)[...,1]; ref=np.percentile(d[d>40],70); a=np.clip((d-5)/(ref-5),0,1); h,w=a.shape; yy,xx=np.mgrid[0:h,0:w]; a[(xx+LX0<316)&(yy+LY0<540)]=0; a[(xx+LX0<323)&(yy+LY0<541)]=0
    col=np.array([np.percentile(P[...,k][a>.95],50) for k in range(3)]); return a,col
LA,LC=lift()
if __name__=='__main__':
    print(LC,LA.shape); z=np.hstack([P,np.dstack([LA*255]*3)]).astype(np.uint8); Image.fromarray(z).resize((z.shape[1]*4,z.shape[0]*4),3).save('z.png')
