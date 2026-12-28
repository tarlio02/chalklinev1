from paint import *
import subprocess,base64,sys
def painted(s):   # the logo goes on last, so a turned-into picture never smears it
    if isinstance(s,tuple):
        f,a=morph(fr(s[1]),fr(s[2]),s[3]); keep=SMO[s[1]].copy(); i=s[1]
        if 413<=i<=424: return f,a,('mix',s[1],s[2],s[3])
        return f,a,('mix',s[1],s[2],s[3])
    return (*fr(s),s)
def out(s):
    f,a,i=painted(s)
    if isinstance(i,tuple):
        _,p,q,t=i; old=SMO[p].copy(); SMO[p]=SMO[p]*(1-t)+SMO[q]*t; e0=None
        if p in range(286,457): E0=E.get(p); 
        r=logo(f,a,p); SMO[p]=old; return r
    return logo(f,a,i)
if __name__=='__main__':
    O={n:[out(s) for s in v] for n,v in SEQ.items()}
    np.savez('seq.npz',**{n+'_f':np.array([x[0] for x in v]) for n,v in O.items()},**{n+'_a':np.array([x[1] for x in v]) for n,v in O.items()}); print({n:len(v) for n,v in O.items()})
