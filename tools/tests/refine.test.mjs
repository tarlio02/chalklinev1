// Handwriting refine: letters keep their shape, words are lined up, and things that are not writing stay put.
import fs from "node:fs";import assert from "node:assert";
const s=fs.readFileSync(new URL("../../app/notes.html",import.meta.url),"utf8"),cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>0&&j>i,a);return s.slice(i,j);};
const src=cut("function resampleN(Q, n){","\nfunction ")+cut("function distSegN(","\nfunction ")+cut("function fairN(","/* Gliding:");
const {refineStrokeN,setWordsN}=new Function(src+";return{refineStrokeN,setWordsN}")();
let r=7;const rnd=()=>((r=(r*16807)%2147483647)/2147483647-.5);
const arc=(cx,cy,R,a,b,n=46)=>{const q=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;q.push(cx+R*Math.cos(t)+rnd()*.9,cy+R*Math.sin(t)+rnd()*.9,.5);}return q;};
const line=(x0,y0,x1,y1,n=20)=>{const q=[];for(let i=0;i<=n;i++)q.push(x0+(x1-x0)*i/n+rnd()*.8,y0+(y1-y0)*i/n+rnd()*.8,.5);return q;};
const rough=q=>{let t=0,p=null;for(let i=3;i<q.length;i+=3){const a=Math.atan2(q[i+1]-q[i-2],q[i]-q[i-3]);if(p!=null)t+=Math.abs(Math.atan2(Math.sin(a-p),Math.cos(a-p)));p=a;}return t;};
// an o comes out round and the same size; a c is never closed; a stem comes out straight
const o=arc(50,50,9,0,6.2),O=refineStrokeN(o,true);let far=0;for(let i=0;i<O.length;i+=3)far=Math.max(far,Math.abs(Math.hypot(O[i]-50,O[i+1]-50)-9));assert(far<1.3,"o kept "+far);assert(rough(O)<rough(o)*.55,"smoother");
const c=refineStrokeN(arc(50,50,9,-.8,-5.3),true);assert(Math.hypot(c[0]-c[c.length-3],c[1]-c[c.length-2])>9,"c stays open");
const l=refineStrokeN(line(20,20,21,50),true);assert(rough(l)<.35,"stem straight");
assert.equal(refineStrokeN([5,5,.5,6,5,.5,6,6,.5,7,6,.5,7,7,.5],true),null);   // a dot is left alone
// a word written uphill: afterwards every letter stands on one level line, close to the paper's line
const W=[0,1,2,3,4,5].map(i=>({pts:refineStrokeN(arc(60+i*24,210-i*3+(i%2?2:-2),9,-1.5,4.78),true)}));
const res=setWordsN(W,[],36,null);assert.equal(res.moved.length,6);const feet=res.moved.map(([,q])=>{let m=0;for(let i=1;i<q.length;i+=3)m=Math.max(m,q[i]);return m;});
assert(Math.max(...feet)-Math.min(...feet)<1.2,"level "+feet);assert.equal(res.lines.length,1);
// a fraction, an underline and anything the page says is in the way are not moved
assert.equal(setWordsN([...W,{pts:line(50,190,190,190,40)}],[],36,null).moved.length,0);
assert.equal(setWordsN(W,[],36,()=>true).moved.length,0);
// one raised letter stays raised (x squared)
const sq=setWordsN([...W,{pts:refineStrokeN(arc(212,178,5,-1.5,4.78),true)}],[],36,null).moved.find(m=>m[0]===6);if(sq){let m=0;for(let i=1;i<sq[1].length;i+=3)m=Math.max(m,sq[1][i]);assert(Math.max(...feet)-m>6,"power stays up");}
console.log("handwriting refine: all passed");
