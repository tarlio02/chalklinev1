from logo import *
# the two drawstring ends say how her chest moves
G=[cv2.cvtColor(f,cv2.COLOR_RGB2GRAY).astype(np.float32) for f in F]; B=[f[...,2].astype(np.float32)-f[...,0].astype(np.float32) for f in F]
def find(i,box,r=16):
    x0,y0,x1,y1=box; t=B[IDX[14]][y0:y1,x0:x1]; s=B[i][y0-r:min(H,y1+r),x0-r:x1+r]; m=cv2.matchTemplate(s,t,cv2.TM_CCOEFF_NORMED); _,v,_,(px,py)=cv2.minMaxLoc(m); dx=dy=0.
    if 0<px<m.shape[1]-1: a,b,c=m[py,px-1:px+2]; dx=(a-c)/(2*(a-2*b+c)+1e-9)
    if 0<py<m.shape[0]-1: a,b,c=m[py-1:py+2,px]; dy=(a-c)/(2*(a-2*b+c)+1e-9)
    return px+dx-r,py+dy-r,v
Lb,Rb=(120,316,142,342),(180,286,202,318); TR={}
for k in K: i=IDX[k]; TR[k]=(*find(i,Lb),*find(i,Rb))
if __name__=='__main__':
    for k in K[::9]: print(k,[round(float(v),2) for v in TR[k]])
