// Draws every page's board (tools/learn/boards.py) on the real Chalkline whiteboard and screenshots it.
// Run from the repo root with a local server on port 8766 (python3 -m http.server 8766), then:
//   python3 tools/learn/boards.py > /tmp/plans.json
//   node tools/learn/render_boards.js /tmp/plans.json /tmp/boards desk     (laptop shape)
//   node tools/learn/render_boards.js /tmp/plans.json /tmp/boards-m phone  (phone shape)
//   python3 tools/learn/board_images.py /tmp/boards /tmp/boards-m          (writes learn/boards/*.webp)
// usage: node render_boards.js plans.json outdir [desk|phone] [only-slug]
const { chromium } = require('playwright'); const fs = require('fs');
// The app loads React, Excalidraw and KaTeX from CDNs; point NM at a local node_modules holding react@18.2.0, react-dom@18.2.0,
// @excalidraw/excalidraw@0.17.6 and katex@0.16 when those CDNs cannot be reached (otherwise the routes simply are not used).
const NM = (process.env.NM || require('path').join(__dirname, 'node_modules')).replace(/\/?$/, '/');
const LOOK=process.env.LOOK||'candy'; const [,, plansFile, outDir, mode = 'desk', only] = process.argv;
const plans = JSON.parse(fs.readFileSync(plansFile, 'utf8'));
const VP = mode === 'phone' ? { width: 390, height: +(process.env.PH || 844) } : { width: 1280, height: 900 };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: VP, serviceWorkers: 'block', deviceScaleFactor: mode === 'phone' ? 2 : 1.5, isMobile: mode === 'phone', hasTouch: mode === 'phone' });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => { if (!/gis is not|google/.test(e.message)) errs.push(e.message); });
  await pg.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/(react|react-dom)\/18\.2\.0\/umd\/(.*)$/, (rt, req) => { const m = req.url().match(/libs\/(react|react-dom)\/18\.2\.0\/umd\/(.*)$/); rt.fulfill({ path: NM + m[1] + '/umd/' + m[2], contentType: 'application/javascript' }); });
  await pg.route(/cdn\.jsdelivr\.net\/npm\/@excalidraw\/excalidraw@0\.17\.6\/dist\/(.*)$/, (rt, req) => { const m = req.url().match(/dist\/(.*)$/); try { rt.fulfill({ path: NM + '@excalidraw/excalidraw/dist/' + m[1].split('?')[0] }); } catch (e) { rt.abort(); } });
  await pg.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/KaTeX\/0\.16\.\d+\/(.*)$/, (rt, req) => { const m = req.url().match(/KaTeX\/0\.16\.\d+\/(.*)$/); rt.fulfill({ path: NM + 'katex/dist/' + m[1].split('?')[0] }); });
  await pg.route(/workers\.dev|googleapis\.com\/(?!css)|gstatic|googletagmanager|accounts\.google/, r => r.abort());
  await pg.addInitScript((process_look) => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.clear();
    localStorage.setItem('chalkline_fit_dismissed', '1'); localStorage.setItem('chalkline:wb:look', process_look); localStorage.setItem('chalkline_consent', 'denied');
    localStorage.setItem('chalkline_shell_user', JSON.stringify({ sub: 'u1', name: 'T', email: 't@x' }));
    localStorage.setItem('chalkline:tourdone:u1', '1');
    localStorage.setItem('chalkline_session', JSON.stringify({ token: 'x', sub: 'u1', plan: 'max' })); } } catch (e) {} }, LOOK);
  await pg.goto('http://localhost:8766/'); await pg.waitForTimeout(2500);
  await pg.addStyleTag({ content: '#ld-root,#profile-modal-overlay{display:none!important}' });
  await pg.evaluate(() => navTo('whiteboard', true, { presetSubject: 'Quick space' })); await pg.waitForTimeout(6000);
  const wf = await (await pg.$('#frame-whiteboard')).contentFrame();
  await wf.evaluate(() => { try { document.querySelectorAll('.tclose,#tsx').forEach(x => x.click()); } catch (e) {} });
  await pg.waitForTimeout(12000);
  const skip = async () => { await wf.evaluate(() => { const els=[...document.querySelectorAll('button,a,span,div')].filter(e=>/^\s*Skip, I.ll just chat\s*$/.test(e.textContent||'')); els.forEach(e=>{try{e.click();}catch(x){}}); }); await pg.waitForTimeout(800); };
  await skip(); await pg.waitForTimeout(6000); await skip();
  fs.mkdirSync(outDir, { recursive: true });
  const report = {};
  for (const [slug, plan] of Object.entries(plans)) {
    if (only && slug !== only) continue;
    const res = await wf.evaluate(async (plan) => {
      const api = window.__wbOrg.api(); api.updateScene({ elements: [] }); await new Promise(r => setTimeout(r, 300));
      window.__perr = null;
      const run = window.__wbOrg.playPlan(plan).catch(e => (window.__perr = String(e), ['THROW ' + e]));
      const errs = await Promise.race([run, new Promise(r => setTimeout(() => r(['TIMEOUT']), 90000))]);
      return errs;
    }, plan);
    await pg.waitForTimeout(2500); await skip();
    // fit: scroll board back to the top
    const fit = await wf.evaluate(() => { const S = window.__wbOrg.specs(); let maxY = 0, minY = 1e9; S.forEach(s => { if (isFinite(s.y)) { minY = Math.min(minY, s.y); maxY = Math.max(maxY, s.y + (s.h || 0)); } });
      const a = window.__wbOrg.api().getAppState(); return { minY, maxY, z: a.zoom.value, sy: a.scrollY, h: a.height, w: a.width }; });
    // The board must fit one screen of the app (the app's camera keeps its own zoom): warn so the board can be shortened.
    const tall = await wf.evaluate((phone) => { const a = window.__wbOrg.api().getAppState(); let maxY = 0; window.__wbOrg.specs().forEach(s => { if (isFinite(s.y)) maxY = Math.max(maxY, s.y + (s.h || 0)); });
      const H = phone ? document.getElementById('surface').getBoundingClientRect().width * 1754 / 1145 : a.height; return (maxY + 120) * a.zoom.value > H; }, mode === 'phone');
    // A board taller than the screen: make the window taller so all of it shows (board_images.py scales the picture down to fit).
    if (tall && mode !== 'phone') { const more = Math.ceil((fit.maxY + 125) * fit.z - fit.h); await pg.setViewportSize({ width: VP.width, height: VP.height + more }); await pg.waitForTimeout(900); console.log('taller by', more, slug); }
    else if (tall) console.log('TOO TALL, shorten this board:', slug);
    await wf.evaluate(() => { const st = document.createElement('style'); st.id = 'hideui'; st.textContent = '#bar,#sbar,.ckGirl,#say,#ptr,#pen,#log,.pop,#resume,#wkbox,#tnotes{visibility:hidden!important}'; if (!document.getElementById('hideui')) document.head.appendChild(st); });
    const surf = await wf.$('#surface');
    await surf.screenshot({ path: `${outDir}/${slug}.png` });
    if (tall && mode !== 'phone') { await pg.setViewportSize(VP); await pg.waitForTimeout(600); }
    report[slug] = { errs: res, fit };
    console.log(slug, JSON.stringify(res), JSON.stringify(fit));
  }
  fs.writeFileSync(`${outDir}/report-${mode}.json`, JSON.stringify(report, null, 1));
  console.log('pageerrors', errs.slice(0, 5).join(' | '));
  await b.close();
})();
