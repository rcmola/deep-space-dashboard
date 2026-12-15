// Takes the README screenshots (docs/images/*.webp) of the demo sim with a headless Chromium browser (Edge/Chrome) over CDP.
// Always the Open Sky theme and English (project rule); only the language section shows the other UI languages.
// Serve the repository first (python -m http.server 8766 --bind 127.0.0.1), then:
//   node sim/tools/screenshots.mjs <path to msedge.exe or chrome> http://127.0.0.1:8766/sim/index.html docs/images
import { join } from 'node:path';
import { openSim, sleep } from './shotlib.mjs';

const [edge, url, out] = process.argv.slice(2);
const sim = await openSim({ edge, url });

async function shot(name, setup, wait = 1200) {
  await sim.js(setup);
  await sleep(wait);
  await sim.capture(join(out, name + '.webp'));
}
const pause = 'await wait(300);';

await shot('card-view', `view('card')`);
await shot('plan-2d', `view('top')`);
await shot('plan-3d', `view('iso')`);
await shot('plan-3d-upper', `view('iso'); clk('[data-floor="1"]')`);
await shot('weather', `view('card'); clk('[data-floor="0"]'); await wait(400); clk('#wx-sb')`, 1800);
await shot('transport', `closeAll(); ${pause} clk('#transport-card')`);
await shot('calendar', `closeAll(); ${pause} clk('.cal-card')`, 1800);
await shot('shopping', `closeAll(); ${pause} clk('.shop-card')`, 1800);
await shot('internet', `closeAll(); ${pause} clk('.net-card')`);
await shot('energy', `closeAll(); ${pause} clk('.en-card')`, 2000);
await shot('admin-main', `closeAll(); ${pause} C._openAdmin()`, 1500);
await shot('admin-floorplan', `tab('Ground Floor')`, 1500);
await shot('admin-theme', `tab('Theme')`, 2500);
await shot('admin-theme-preview', `clk('#ds-admin [data-tprev="open-sky"].th-b')`, 2000);
await shot('admin-card-layout', `closeAll(); ${pause} C._openAdmin(); await wait(500); tab('Card Layout')`, 1500);
await shot('admin-about', `tab('About')`, 1200);
for (const [lang, name] of [['de', 'lang-de'], ['tr', 'lang-tr'], ['es', 'lang-es']]) {
  await shot(name, `closeAll(); const c = JSON.parse(JSON.stringify(C._config)); c.admin = Object.assign({}, c.admin, { language: '${lang}' });
    C.setConfig(c); await wait(300); view('card')`, 1500);
}
sim.close();
process.exit(0);
