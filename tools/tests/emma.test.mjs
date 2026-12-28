// The moving Emma: every file is there, kept for offline use, small enough for phones, and shaped the way emma-rig.js expects.
import fs from "node:fs";import assert from "node:assert";
const f=p=>new URL("../../"+p,import.meta.url),t=p=>fs.readFileSync(f(p),"utf8"),rig=t("app/emma-rig.js"),wb=t("app/whiteboard.html"),sw=t("sw.js");
let sum=0;for(const p of["app/emma-rig.js","app/emma/rig.json","app/emma/talk.webp","app/emma/idle.webp","app/emma/think.webp","app/emma/parts.png","app/emma/mouth.json","app/emma/mouth.webp"]){assert(sw.includes("'./"+p+"'"),p+" is not kept for offline use");sum+=fs.statSync(f(p)).size;}
assert(sum<800*1024,"Emma got heavy: "+sum);
assert(wb.includes('<script src="app/emma-rig.js"></script>')&&/window\.__clSpeech=\{TL,player,align:.*segs:lipSegs\}/.test(wb)&&wb.includes("#chalky .ckGirl.rig > :not(.gr){visibility:hidden}"));
const D=JSON.parse(t("app/emma/rig.json")),n=D.gw*D.gh;
assert.equal(D.scale.length,8);assert.equal(Buffer.from(D.moves,"base64").length,8*2*n*2);assert.equal(Buffer.from(D.cells,"base64").length,Math.ceil(190*180/8));
assert(D.lids.length===2&&D.lids.every(l=>l.t.length===22&&l.b.length===22)&&D.seam.every(Number.isFinite));
const vm={};new Function("o",rig.slice(rig.indexOf("var N = 9, S3"),rig.indexOf("var acc =")).replace("var N = 9, S3","var N, S3")+";o.S3=S3;o.PULL=PULL;")(vm);
const segs=[...new Set([...wb.slice(wb.indexOf("function lipSegs")-4000,wb.indexOf("function lipSegs")+4000).matchAll(/\bv:"([a-z]{2,4})"/g)].map(m=>m[1]))];
for(const k in vm.S3)assert.equal(vm.S3[k].length,9,k);for(const v of segs)assert(vm.S3[v],"no mouth shape for "+v);
assert(vm.S3.mbp[0]===0&&vm.S3.mbp[1]===0&&vm.PULL.mbp>5,"lips must close on m, b and p");
assert(rig.includes("webglcontextlost")&&rig.includes("stop('slow')")&&rig.includes("prefers-reduced-motion")&&!/\bfy\b/.test(rig),"fallbacks");
// her filmed mouth: a layout for every sound, plus the shared one and the soft edge
const m=JSON.parse(t("app/emma/mouth.json"));assert.deepEqual([...m.names].sort(),Object.keys(vm.S3).sort(),"a filmed mouth for every sound");
assert.equal(Buffer.from(m.grids,"base64").length,(m.names.length+1)*m.nr*m.nc*2*2);assert(m.names.length<m.cols*4&&m.eyes.n>=3&&["talk","idle","think"].every(k=>m.eyes.gain[k].length===3));
// run the app's own lip code on a sentence, 60 pictures a second: no jumps, lips meet on m b p, always real numbers
const grab=(s,a)=>{const i=s.indexOf(a);let d=0;for(let k=s.indexOf("{",i);;k++){if(s[k]==="{")d++;if(s[k]==="}"&&!--d)return s.slice(i,k+1);}};
let at=wb.indexOf("function lipSegs"),L=at;while(!/const VIS|LIP_|LIPS|const LV/.test(wb.slice(L,at))&&at-L<6000)L=wb.lastIndexOf("\n",L-1);
const segsOf=new Function(wb.slice(L,at)+grab(wb,"function lipSegs")+";return lipSegs;")(),o={};
new Function("o","segsOf","Buffer",'var window={__clSpeech:null},calm=false;function b64(s){return new Uint8Array(Buffer.from(s,"base64"));}'+rig.slice(rig.indexOf("var N = 9, S3"),rig.indexOf("  function loud()"))+';G=function(n){return n==="segs"?segsOf:null;};o.use=useMouth;o.acc=acc;o.lips=lips;o.J=function(){return J;};')(o,segsOf,Buffer);o.use(m);
const text="Hey Thando, plants make their own food from sunlight, carbon dioxide and warm water. Maybe five big bees hum above you!";let T0=.3;
const words=[...text.matchAll(/\S+/g)].map(x=>{const w=x[0],n=w.replace(/\W/g,"").length,t0=T0,t1=t0+.09+.062*n;T0=t1+(/[.,!]$/.test(w)?.28:.01);return{t0,t1,c0:x.index,c1:x.index+w.length,br:0};}),S={words,clean:text},G=o.J().g,P=(r,c)=>(r*m.nc+c)*2+1,ys=[P(4,12),P(7,12),P(9,12)];
const F=[];for(let q=-1;q<T0+2;q+=1/60){o.lips(q,S);const w=[...o.acc.slice(0,m.names.length)];assert(w.every(Number.isFinite)&&Math.abs(w.reduce((a,b)=>a+b)-1)<.01,"her lips lost their place at "+q.toFixed(2)+" s");F.push([q,...ys.map(i=>w.reduce((s,v,k)=>s+v*G[k][i],0)),w]);}
assert(F[0][4][0]>.99&&F.at(-1)[4][0]>.99,"her mouth rests before and after she speaks");
let step=0,jerk=0;for(let i=2;i<F.length;i++)for(const k of[1,2,3]){step=Math.max(step,Math.abs(F[i][k]-F[i-1][k]));jerk=Math.max(jerk,Math.abs(F[i][k]-2*F[i-1][k]+F[i-2][k]));}
assert(step<5&&jerk<2,"her mouth jumps: "+step.toFixed(1)+" / "+jerk.toFixed(1));
const gap=F.map(f=>f[2]-f[1]);assert(Math.max(...gap)>11,"she opens her mouth");let shut=0;
for(const w of words)for(const g of segsOf(text.slice(w.c0,w.c1)))if(g.v==="mbp"){const mid=w.t0+(g.a+g.b)/2*(w.t1-w.t0),v=Math.min(...F.map((f,i)=>Math.abs(f[0]-mid)<.1?gap[i]:99));assert(v<3,"lips stay "+v.toFixed(1)+" apart in "+text.slice(w.c0,w.c1));shut++;}assert(shut>=8);
// her filmed movements: every film is there, small, with her head's place in every picture, and the still pictures wait behind them
const mv=JSON.parse(t("app/emma/moves.json")),NM=["wait","listen","tin","think","tout","wave"];assert.deepEqual(Object.keys(mv.clips).sort(),[...NM].sort());let films=0;assert(['talk','idle','think'].every(k=>mv.still[k].length===4));
for(const n of NM){const c=mv.clips[n],q=Buffer.from(c.head,"base64"),h=new Int16Array(q.buffer.slice(q.byteOffset,q.byteOffset+q.length)),f1="app/emma/move-"+n+".mp4",b=fs.readFileSync(f(f1));films+=b.length;
  assert(sw.includes("'./"+f1+"'"),f1+" is not kept for offline use");assert.equal(b.toString("latin1",4,8),"ftyp");assert(b.indexOf("moov")<b.indexOf("mdat"),f1+" must start with its index");assert.equal(h.length,c.n*10);
  for(let i=0;i<c.n;i++){const k=i*10,d=(h[k]*h[k+3]-h[k+1]*h[k+2])/64e6;assert(d>.6&&d<1.4,"head size in "+n+" "+i);if(i)for(let j=0;j<10;j++)assert(Math.abs(h[k+j]-h[k+j-10])<(j<4?900:260),"head jumps in "+n+" "+i);}
  if(c.loop)for(let j=0;j<10;j++)assert(Math.abs(h[j]-h[(c.n-1)*10+j])<(j<4?500:120),n+" does not close its loop");}
assert(films<1000*1024,"the films got heavy: "+films);assert(sw.includes("'./app/emma/moves.json'")&&sw.includes("req.destination === 'video'"));{const L=mv.clips.wave.lips,i16=b=>{const q=Buffer.from(b,"base64");return new Int16Array(q.buffer.slice(q.byteOffset,q.byteOffset+q.length));},h=i16(L.at),g=i16(L.grid);assert.equal(h.length,mv.clips.wave.n*6);assert.equal(g.length,L.nx*L.ny*8);
  // on the wave she looks straight at the student: the two halves of her mouth must be mirror images, and level with her eyes
  for(let y=0;y<L.ny;y++)for(let x=0;x<L.nx;x++){const p=(y*L.nx+x)*8,q=(y*L.nx+L.nx-1-x)*8;assert(Math.abs(g[p]+g[q])<3&&Math.abs(g[p+1]-g[q+1])<3&&Math.abs(g[p+2]-g[q+2])<3&&Math.abs(g[p+3]-g[q+3])<3,"her mouth is not even on the wave");}
  const W=mv.clips.wave,hd=i16(W.head),A=i=>Math.atan2(h[i*6+1],h[i*6])*57.3,E=i=>{const k=i*10,x=81,y=-16;return Math.atan2(hd[k+1]*x+hd[k+3]*y,hd[k]*x+hd[k+2]*y)*57.3;};
  for(let i=0;i<W.n;i++){assert(Math.abs(A(i)-E(i))<5.5,"her mouth leans "+(A(i)-E(i)).toFixed(1)+" from her eyes on the wave, picture "+i);if(i)assert(Math.abs(A(i)-A(i-1))<4,"her mouth twists at "+i);}}
assert(mv.clips.wave.hand>40&&mv.clips.wave.hand<mv.clips.wave.n);
for(const n of NM)assert(new RegExp("\\b"+n+": '(idle|think)'").test(rig),"no still picture behind "+n);
{const fn=[...rig.matchAll(/^  function (\w+)\(/gm)].map(x=>x[1]);assert.equal(new Set(fn).size,fn.length,"two functions share a name");for(const n of fn)assert(!new RegExp("^  var [^\\n']*[ ,]"+n+"( =|,|;)","m").test(rig),n+" is a function and a value");}
console.log("emma: all passed ("+Math.round(sum/1024)+" KB, films "+Math.round(films/1024)+" KB)");
