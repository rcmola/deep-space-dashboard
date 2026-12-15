// Screenshots for WHATS_NEW.md: the demo sim in the Open Sky theme, with red circles / magnifier lenses on what changed.
// Shots are described in sim/tools/whatsnew_shots.json (add one per design change, then run this script).
// Serve the repository first (python -m http.server 8766 --bind 127.0.0.1), then:
//   node sim/tools/whatsnew_shot.mjs <msedge.exe or chrome> http://127.0.0.1:8766/sim/index.html <out dir> [shot name …]
// Without names it takes every shot of the file. Spec of a shot:
//   { "name": "plan-zoom",                 output file <out dir>/<name>.webp
//     "setup": "view('top'); …",           JS run in the sim page (helpers: C, SR, $, clk, tab, view, closeAll, wait)
//     "wait": 1500,                        ms to wait after setup (default 1500)
//     "marks": [ { "circle": ".sel" }, { "zoom": ".sel", "scale": 2.2 } ],   see shotlib.mjs
//     "crop": ".sel" | [x, y, w, h] }      optional: keep only this part of the screen
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSim, sleep } from './shotlib.mjs';

const [edge, url, out, ...only] = process.argv.slice(2);
const specs = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'whatsnew_shots.json'), 'utf-8'))
  .filter(s => !only.length || only.includes(s.name));
const sim = await openSim({ edge, url, theme: process.env.THEME || 'open-sky' });
let failed = 0;
for (const s of specs) {
  try {
    await sim.js(`closeAll(); await wait(300); ${s.setup}`);
    await sleep(s.wait ?? 1500);
    await sim.capture(join(out, s.name + '.webp'), { marks: s.marks || [], crop: s.crop || null });
  } catch (e) { failed++; console.error(`${s.name}: ${e.message}`); }
}
sim.close();
process.exit(failed ? 1 : 0);
