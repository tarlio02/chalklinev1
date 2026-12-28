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
const m=JSON.parse(t("app/emma/mouth.json"));assert(m.p.length>=60&&m.p.length<m.cols*20&&m.p.every(x=>x.length===6&&x.every(Number.isInteger)));
for(const k in vm.S3)if(k!=="rest")assert(m.v[k]&&m.v[k].length===6,"no filmed mouth for "+k);
const near=v=>{let b=1e18,k=0;m.p.forEach((q,i)=>{const d=q.reduce((s,x,n)=>s+(x-v[n])**2,0);if(d<b){b=d;k=i;}});return k;};assert(new Set(["mbp","aa","oo","uw","ee","ch","dd"].map(k=>near(m.v[k]))).size===7,"each main sound has its own picture");
console.log("emma: all passed ("+Math.round(sum/1024)+" KB)");
