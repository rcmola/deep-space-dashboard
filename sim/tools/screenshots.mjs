// Takes the README screenshots (docs/images/*.webp) of the demo sim with a headless Chromium browser (Edge/Chrome) over CDP.
// Serve the repository first (e.g. `python -m http.server 8766`), then:
//   node sim/tools/screenshots.mjs <path to msedge.exe or chrome> http://127.0.0.1:8766/sim/index.html docs/images
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const [edge, url, out, themeArg] = process.argv.slice(2);
const theme = themeArg || process.env.THEME || 'open-sky';
mkdirSync(out, { recursive: true });
const port = 9333;
const proc = spawn(edge, ['--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--disable-gpu',
  `--user-data-dir=${join(tmpdir(), 'ds-screenshots-profile')}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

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
  if (r.result?.exceptionDetails) console.error('JS error:', JSON.stringify(r.result.exceptionDetails).slice(0, 300));
  return r.result?.result?.value;
};
const W = 1280, H = 800;
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(3500);

// Full-window card, admin user (gear visible), no sim toolbar
await js(`
  const s = document.getElementById('user'); s.value = 'admin'; s.dispatchEvent(new Event('change'));
  document.querySelector('.bar').style.display = 'none'; document.body.style.gridTemplateRows = '1fr';
  const f = document.getElementById('frame'), w = document.getElementById('wrap');
  Object.assign(f.style, { width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0', boxShadow: 'none' });
  // the sim's fit() rewrites the wrapper transform on resize: pin it with !important
  const st = document.createElement('style');
  st.textContent = '#wrap{transform:none!important;position:fixed!important;left:0!important;top:0!important}';
  document.head.appendChild(st);
  window.C = document.querySelector('deep-space-dashboard'); window.SR = C.shadowRoot;
  window.clk = sel => { const e = SR.querySelector(sel); if (!e) throw new Error('missing ' + sel); e.click(); };
  window.closeAll = () => { SR.querySelectorAll('[id$="-overlay"], .ov, .pop-ov').forEach(e => e.remove());
    C._wxOpen && C._wxClosePopup(); C._calPopOpen && C._calClosePopup(); C._enOpen && C._enClosePopup();
    C._adminOpen && C._closeAdmin(); C.hass = window.__dsSim.mock.build(); };
  window.view = v => { closeAll(); clk('[data-view="' + v + '"]'); };
  C.hass = window.__dsSim.mock.build();
  // README screenshots use the Open Sky theme (THEME env / 5th argument overrides it)
  const c0 = JSON.parse(JSON.stringify(C._config)); c0.admin = Object.assign({}, c0.admin, { theme: ${JSON.stringify(theme)} });
  C.setConfig(c0); C.hass = window.__dsSim.mock.build();
`);
await sleep(2500);

async function shot(name, setup, wait = 1200) {
  await js(setup);
  await sleep(wait);
  const r = await send('Page.captureScreenshot', { format: 'webp', quality: 82, captureBeyondViewport: false });
  writeFileSync(join(out, name + '.webp'), Buffer.from(r.result.data, 'base64'));
  console.log('saved', name);
}

await shot('card-view', `view('card')`);
await shot('plan-2d', `view('top')`);
await shot('plan-3d', `view('iso')`);
await shot('plan-3d-upper', `view('iso'); clk('[data-floor="1"]')`);
await shot('plan-zoom', `view('iso'); clk('[data-floor="0"]'); await new Promise(r=>setTimeout(r,500));
  SR.querySelector('.plan .room[data-area="living_room"]:not(.rlbl)').dispatchEvent(new MouseEvent('click', { bubbles: true }))`, 1500);
await shot('weather', `view('card'); clk('[data-floor="0"]'); await new Promise(r=>setTimeout(r,400)); clk('#wx-sb')`, 1800);
await shot('transport', `closeAll(); await new Promise(r=>setTimeout(r,300)); clk('#transport-card')`);
await shot('calendar', `closeAll(); await new Promise(r=>setTimeout(r,300)); clk('.cal-card')`, 1800);
await shot('shopping', `closeAll(); await new Promise(r=>setTimeout(r,300)); clk('.shop-card')`, 1800);
await shot('internet', `closeAll(); await new Promise(r=>setTimeout(r,300)); clk('.net-card')`);
await shot('energy', `closeAll(); await new Promise(r=>setTimeout(r,300)); clk('.en-card')`, 2000);
await shot('admin-main', `closeAll(); await new Promise(r=>setTimeout(r,300)); C._openAdmin()`, 1500);
await shot('admin-floorplan', `SR.querySelector('#ds-admin .adm-tab[data-tab="2"]').click()`, 1500);
await shot('admin-theme', `SR.querySelector('#ds-admin .adm-tab[data-tab="1"]').click()`, 2500);
await shot('admin-theme-preview', `SR.querySelector('#ds-admin [data-tprev="open-sky"].th-b').click()`, 2000);
await shot('admin-card-layout', `closeAll(); await new Promise(r=>setTimeout(r,300)); C._openAdmin(); await new Promise(r=>setTimeout(r,500)); const t=[...SR.querySelectorAll('#ds-admin .adm-tab')]; t[t.length-4].click()`, 1500);
await shot('admin-about', `const t=[...SR.querySelectorAll('#ds-admin .adm-tab')]; t[t.length-1].click()`, 1200);
for (const [lang, name] of [['de', 'lang-de'], ['tr', 'lang-tr'], ['es', 'lang-es']]) {
  await shot(name, `closeAll(); const c = JSON.parse(JSON.stringify(C._config)); c.admin = Object.assign({}, c.admin, { language: '${lang}' });
    C.setConfig(c); await new Promise(r=>setTimeout(r,300)); view('card')`, 1500);
}
ws.close(); proc.kill();
process.exit(0);
