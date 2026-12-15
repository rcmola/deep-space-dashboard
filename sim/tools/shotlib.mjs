// Shared helpers for the screenshot scripts (screenshots.mjs, whatsnew_shot.mjs): a headless Chromium (Edge/Chrome)
// over CDP showing the demo sim full-window as the admin user, in a chosen theme, plus annotated captures
// (red circles and magnifier insets) drawn on a canvas in the same browser, so no image library is needed.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

export const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Starts the browser, opens the sim and prepares it. Returns { js, capture, close }. */
export async function openSim({ edge, url, theme = 'open-sky', lang = 'en', width = 1280, height = 800, port = 9333 }) {
  const proc = spawn(edge, ['--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--disable-gpu',
    `--user-data-dir=${join(tmpdir(), 'ds-screenshots-profile')}`, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 50; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {}
    await sleep(200);
  }
  const page = targets.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = {};
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async expr => {
    const r = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error('JS error: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result?.result?.value;
  };
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
  await send('Page.enable');
  await send('Page.navigate', { url });
  await sleep(3500);

  // Full-window card, admin user (gear visible), no sim toolbar, the chosen theme
  await js(`
    const s = document.getElementById('user'); s.value = 'admin'; s.dispatchEvent(new Event('change'));
    document.querySelector('.bar').style.display = 'none'; document.body.style.gridTemplateRows = '1fr';
    const f = document.getElementById('frame');
    Object.assign(f.style, { width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0', boxShadow: 'none' });
    // the sim's fit() rewrites the wrapper transform on resize: pin it with !important
    const st = document.createElement('style');
    st.textContent = '#wrap{transform:none!important;position:fixed!important;left:0!important;top:0!important}';
    document.head.appendChild(st);
    window.C = document.querySelector('deep-space-dashboard'); window.SR = C.shadowRoot;
    window.wait = ms => new Promise(r => setTimeout(r, ms));
    window.$ = sel => SR.querySelector(sel) || document.querySelector(sel);
    window.clk = sel => { const e = $(sel); if (!e) throw new Error('missing ' + sel); e.click(); };
    // Admin Panel tab whose label contains the text (labels are English in the demo)
    window.tab = txt => { const t = [...SR.querySelectorAll('#ds-admin .adm-tab')].find(e => e.textContent.includes(txt));
      if (!t) throw new Error('no tab ' + txt); t.click(); };
    window.closeAll = () => { SR.querySelectorAll('[id$="-overlay"], .ov, .pop-ov').forEach(e => e.remove());
      C._wxOpen && C._wxClosePopup(); C._calPopOpen && C._calClosePopup(); C._enOpen && C._enClosePopup();
      C._adminOpen && C._closeAdmin(); C._adminMode = 'dev'; C._adminIconFor = null; C.hass = window.__dsSim.mock.build(); };
    window.view = v => { closeAll(); clk('[data-view="' + v + '"]'); };
    C.hass = window.__dsSim.mock.build();
    // Published screenshots are always Open Sky and English (project rule, CLAUDE.md)
    const c0 = JSON.parse(JSON.stringify(C._config));
    c0.admin = Object.assign({}, c0.admin, { theme: ${JSON.stringify(theme)}, language: ${JSON.stringify(lang)} });
    C.setConfig(c0); C.hass = window.__dsSim.mock.build();
  `);
  await sleep(2500);

  /**
   * Takes a screenshot and saves it as webp. marks (optional), each with a CSS selector (searched in the card's
   * shadow root, then the page) or a rect [x, y, w, h] in CSS pixels:
   *   { circle: sel|rect, pad?: 8 }                  red rounded frame around the element
   *   { zoom: sel|rect, scale?: 2.2, pad?: 10, at?: [x, y] }  magnifier: the element enlarged in a round lens
   * crop (optional): sel|rect, the part of the screen to keep (CSS pixels, with 24 px margin for a selector).
   */
  async function capture(file, { marks = [], crop = null } = {}) {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const out = await js(`
      const rectOf = t => {
        if (Array.isArray(t)) return { x: t[0], y: t[1], w: t[2], h: t[3] };
        let es = [...SR.querySelectorAll(t)]; if (!es.length) es = [...document.querySelectorAll(t)];
        if (!es.length) throw new Error('mark target missing: ' + t);
        const bs = es.map(e => e.getBoundingClientRect());   // several matches: one frame around all of them
        const x = Math.min(...bs.map(b => b.left)), y = Math.min(...bs.map(b => b.top));
        return { x, y, w: Math.max(...bs.map(b => b.right)) - x, h: Math.max(...bs.map(b => b.bottom)) - y };
      };
      const marks = ${JSON.stringify(marks)}, cropT = ${JSON.stringify(crop)};
      const img = new Image(); img.src = 'data:image/png;base64,${r.result.data}'; await img.decode();
      const k = img.width / innerWidth, W = innerWidth, H = innerHeight;
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
      const g = cv.getContext('2d'); g.drawImage(img, 0, 0); g.scale(k, k);
      const RED = '#e11d2e';
      // red rounded frame (white halo underneath) around x, y, w, h, kept inside the screen
      const ring = (x, y, w, h) => {
        x = Math.max(4, x); y = Math.max(4, y); w = Math.min(W - 4 - x, w); h = Math.min(H - 4 - y, h);
        const rr = Math.min(h / 2, 22);
        const path = () => { g.beginPath(); g.roundRect(x, y, w, h, rr); };
        g.save(); g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.9)'; path(); g.stroke();
        g.lineWidth = 4; g.strokeStyle = RED; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6; path(); g.stroke(); g.restore();
      };
      for (const m of marks) {
        if (m.circle) {
          const a = rectOf(m.circle), p = m.pad ?? 8;
          ring(a.x - p, a.y - p, a.w + 2 * p, a.h + 2 * p);
        } else if (m.zoom) {
          const a = rectOf(m.zoom), p = m.pad ?? 10, s = m.scale ?? 2.2;
          // square source around the element, so the round lens is filled
          const side = Math.max(a.w, a.h) + 2 * p, scx = a.x + a.w / 2, scy = a.y + a.h / 2;
          const sx = scx - side / 2, sy = scy - side / 2, sw = side, sh = side;
          const R = Math.min(side * s / 2, Math.min(W, H) * 0.3);
          // lens on the emptier side of the screen unless placed explicitly
          let [cx, cy] = m.at || [scx < W / 2 ? Math.min(W - R - 24, scx + side / 2 + R + 40) : Math.max(R + 24, scx - side / 2 - R - 40),
                                 Math.min(H - R - 24, Math.max(R + 24, scy))];
          g.save(); g.strokeStyle = RED; g.lineWidth = 3; g.setLineDash([8, 6]);
          g.beginPath(); g.moveTo(scx, scy); g.lineTo(cx, cy); g.stroke(); g.restore();
          ring(a.x - p, a.y - p, a.w + 2 * p, a.h + 2 * p);
          g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip();
          g.drawImage(img, sx * k, sy * k, sw * k, sh * k, cx - R, cy - R, 2 * R, 2 * R);
          g.restore();
          g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.lineWidth = 6; g.strokeStyle = RED;
          g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.restore();
          g.save(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(cx, cy, R - 4, 0, 7); g.stroke(); g.restore();
        }
      }
      let res = cv;
      if (cropT) {
        let c = rectOf(cropT); if (!Array.isArray(cropT)) c = { x: c.x - 24, y: c.y - 24, w: c.w + 48, h: c.h + 48 };
        c.x = Math.max(0, c.x); c.y = Math.max(0, c.y); c.w = Math.min(W - c.x, c.w); c.h = Math.min(H - c.y, c.h);
        res = document.createElement('canvas'); res.width = Math.round(c.w * k); res.height = Math.round(c.h * k);
        res.getContext('2d').drawImage(cv, c.x * k, c.y * k, c.w * k, c.h * k, 0, 0, res.width, res.height);
      }
      return res.toDataURL('image/webp', 0.82).split(',')[1];
    `);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(out, 'base64'));
    console.log('saved', file);
  }

  const close = () => { ws.close(); proc.kill(); };
  return { js, capture, close };
}
