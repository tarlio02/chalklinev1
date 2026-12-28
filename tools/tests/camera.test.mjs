// The board's camera: Emma leans in 5% where she points and comes back out; the student's own scrolling is left alone for 4 seconds.
import fs from "fs"; import vm from "vm"; import assert from "assert/strict";
const h = fs.readFileSync(new URL("../../app/whiteboard.html", import.meta.url), "utf8"), cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); assert(i >= 0 && j > i, a); return h.slice(i, j); };
function world(vw, vh, { computer = false, calm = false, phone = false } = {}) {
  let now = 1000, q = [], id = 0; const st = { scrollX: 0, scrollY: 0, zoom: { value: 1 }, width: vw, height: vh };
  const c = { Math, Promise, console, isFinite, performance: { now: () => now }, requestAnimationFrame: f => { q.push({ id: ++id, t: now + 16, f }); return id; }, cancelAnimationFrame: i => { q = q.filter(x => x.id !== i); }, setTimeout: (f, ms) => { q.push({ id: ++id, t: now + (ms || 0), f }); return id; }, clearTimeout: i => { q = q.filter(x => x.id !== i); }, setInterval: () => 0, clearInterval() {},
    matchMedia: () => ({ matches: calm }), addEventListener() {}, ReactDOM: { flushSync: f => f() }, screen: { width: phone ? 390 : 1600, height: phone ? 844 : 1000 }, innerWidth: vw, innerHeight: vh, parent: { __clIsComputer: () => computer, addEventListener() {} }, $: () => ({ getBoundingClientRect: () => ({ left: 0, top: 0 }) }),
    api: { getAppState: () => st, getSceneElements: () => [], updateScene: o => { const a = o.appState || {}; if (a.scrollX != null) { st.scrollX = a.scrollX; st.scrollY = a.scrollY; st.zoom = { value: a.zoom.value }; } } }, live: () => [], botC: () => 60000, rgtC: () => 0, centreQuizzes() {}, busy: true, penId: 0, TL: { turn: {}, paused: false }, pen: {} };
  c.window = c; vm.createContext(c); vm.runInContext(cut("/*==PAGES-START==*/", "/*==PAGES-END==*/") + cut("/*==CAMERA-START==*/", "/*==CAMERA-END==*/") + ";goHome(0);", c);
  const go = ms => { const end = now + ms; for (;;) { q.sort((a, b) => a.t - b.t); if (!q.length || q[0].t > end) break; const x = q.shift(); now = Math.max(now, x.t); x.f(now); } now = end; };
  const run = s => vm.runInContext(s, c), cam = () => ({ x: st.scrollX, y: st.scrollY, z: st.zoom.value }), at = (x, y) => [(x + st.scrollX) * st.zoom.value, (y + st.scrollY) * st.zoom.value];
  const scroll = dy => run(`camStop();camHand();setCam({x:camOf(api.getAppState()).x,y:camOf(api.getAppState()).y-(${dy}),z:camOf(api.getAppState()).z},true)`);
  return { c, go, run, cam, at, scroll, home: st.zoom.value };
}
const near = (a, b, e, m) => assert(Math.abs(a - b) <= e, m + ": " + a + " is not " + b);
let n = 0; const ok = m => { n++; if (process.env.SHOW) console.log("  ok  " + m); };
for (const [name, vw, vh, o] of [["phone", 390, 760, { phone: true }], ["tablet", 820, 1100, {}], ["tablet sideways", 1180, 760, {}], ["computer", 1440, 820, { computer: true }]]) {
  let w = world(vw, vh, o); const H = w.home, midH = vh / H;
  const G = [300, midH * .3, 1100, midH * .55].map(Math.round), gs = G.join(",");
  // leaning in: exactly 5%, the spot keeps its place, and back out to exactly where the board was
  const c0 = w.cam(), p0 = w.at((G[0] + G[2]) / 2, (G[1] + G[3]) / 2); w.run(`camZoomOn(${gs},480,true)`); w.go(1000);
  near(w.cam().z, H * 1.05, 1e-6, name + ": 5% closer"); const p1 = w.at((G[0] + G[2]) / 2, (G[1] + G[3]) / 2); assert(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < vh * .05, name + ": the spot must stay where it is on the screen"); ok(name + " leans in");
  for (let k = 0; k < 12; k++) { w.run(`camZoomOn(${G[0] + k * 9},${G[1] + k * 7},${G[0] + 200 + k * 9},${G[1] + 60 + k * 7},480,true)`); w.go(900); near(w.cam().z, H * 1.05, 1e-6, name + ": pointing again must not zoom further"); }
  w.run(`camFocus(80,${G[1]},1500,${G[1] + 200})`); w.go(1000); near(w.cam().z, H, 1e-6, name + ": back out to write"); near(w.cam().y, c0.y, .5, name + ": back to the same place"); near(w.cam().x, c0.x, .5, name + ": back to the same place sideways"); ok(name + " eases back to write");
  // off screen: it glides there and leans
  w.run("camZoomOn(300,13000,900,13200,480,true)"); w.go(1000); near(w.cam().z, H * 1.05, 1e-6, name + ": leans after a glide"); let q = w.at(600, 13100); assert(q[1] > 0 && q[1] < vh * .86 && q[0] > 0 && q[0] < vw, name + ": the target is on screen"); w.run("camRelax()"); w.go(1000); near(w.cam().z, H, 1e-6, name + ": relaxed"); q = w.at(600, 13100); assert(q[1] > 0 && q[1] < vh * .9, name + ": still on screen"); ok(name + " glides and leans");
  // words pointed at automatically do not zoom
  w.run("camZoomOn(300,13000,900,13100,480,false)"); w.go(900); near(w.cam().z, H, 1e-6, name + ": plain words do not zoom");
  // the student scrolls while Emma writes: nothing pulls the board back for 4 seconds, then it returns
  w.run("camFocus(80,13600,1500,13900)"); w.go(900); const e0 = w.cam(); w.scroll(-1500); const s0 = w.cam(); assert(Math.abs(s0.y - e0.y) > 900);
  w.run("camFocus(80,13900,1500,14100)"); w.go(1900); w.run("camZoomOn(80,13950,700,14000,480,true)"); w.go(1900); assert.deepEqual(w.cam(), s0, name + ": the board moved under the student"); ok(name + " stays put for the student");
  w.go(1300); q = w.at(390, 13975); assert(q[1] > 0 && q[1] < vh * .9, name + ": back with Emma after 4 seconds"); ok(name + " returns after 4 seconds");
  // every new scroll starts the 4 seconds again
  w.scroll(-1500); w.go(3000); w.scroll(-200); const s1 = w.cam(); w.go(3700); assert.deepEqual(w.cam(), s1, name + ": the wait starts again with each scroll"); w.go(1500); assert(w.cam().y !== s1.y, name + ": and then it returns"); near(w.cam().z, H * 1.05, 1e-6, name + ": zoom after scrolling is still 5%");
  // a finger resting on the board holds it for as long as it is there
  w.run("handOn=true;camHand()"); const s2 = w.cam(); w.run("camFocus(80,15000,1500,15200)"); w.go(9000); assert.deepEqual(w.cam(), s2, name + ": a finger on the board holds it"); w.run("handOn=false;camHand()"); w.go(3900); assert.deepEqual(w.cam(), s2); w.go(1200); q = w.at(300, 15100); assert(q[1] > 0 && q[1] < vh, name + ": then it follows Emma"); near(w.cam().z, H, 1e-6, name + ": at the student's zoom"); ok(name + " waits for the finger");
  // the student's own zoom is kept: 5% on top of it, and back to it
  w.run("camLast=null;camHand(1);setCam({x:-100,y:-13000,z:" + H * 1.6 + "},true)"); w.go(4200); w.run("camZoomOn(300,13100,700,13200,480,true)"); w.go(1000); near(w.cam().z, H * 1.6 * 1.05, 1e-6, name + ": 5% on the student's zoom"); w.run("camRelax()"); w.go(1000); near(w.cam().z, H * 1.6, 1e-6, name + ": the student's zoom is kept"); ok(name + " keeps the student's zoom");
  // touched in the middle of easing back, many times: the zoom never creeps
  for (let k = 0; k < 15; k++) { w.run("camZoomOn(300,13100,700,13200,480,true)"); w.go(120 + k * 50); w.run("camRelax()"); w.go(100 + k * 40); w.scroll(k % 2 ? 60 : -60); w.go(4200); } w.run("camRelax()"); w.go(5500); w.run("camRelax()"); w.go(1000); near(w.run("camBase(api.getAppState(),camOf(api.getAppState())).z"), H * 1.6, 1e-6, name + ": the zoom creeps"); ok(name + " never creeps");
  // paused: it stays where the student put it; when the turn is over nothing pulls the board anywhere
  w.run("camFocus(80,15000,1500,15200)"); w.go(900); w.run("TL.paused=true"); w.scroll(-1500); const s3 = w.cam(); w.go(12000); assert.deepEqual(w.cam(), s3, name + ": paused"); w.run("TL.paused=false"); w.go(1500); assert(w.cam().y !== s3.y, name + ": back once it plays"); w.scroll(-1500); const s4 = w.cam(); w.run("busy=false;TL.turn=null"); w.go(9000); near(w.cam().y, s4.y, 1, name + ": after the turn the board is the student's"); ok(name + " pause and end");
}
{ const w = world(390, 760, { phone: true, calm: true }); w.run("camZoomOn(300,300,900,500,480,true)"); w.go(1000); near(w.cam().z, w.home, 1e-6, "less motion: no zoom"); ok("less motion"); }
assert(/const LEAN=1\.05,HAND_MS=4000;/.test(h)); assert(!/camSaved|ZPOINT/.test(h));
console.log("camera: all " + n + " passed");
