#!/usr/bin/env python3
"""
Embeds sim/index.html and its dependencies into ONE HTML file (for sharing).
Not needed in a clone of the repository: sim/index.html can be opened directly.

Usage:  python sim/tools/build_standalone.py  [output.html]
Default output: sim/dist/deep-space-sim.html  (not tracked by git)
"""
import base64
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SIM = ROOT / "sim"
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else SIM / "dist" / "deep-space-sim.html"

html = (SIM / "index.html").read_text(encoding="utf-8")


def inline(match):
    src = match.group(1)
    path = (SIM / src).resolve()
    if not path.exists():  # optional files (e.g. local-overrides.js) are left out
        return f"<!-- {src}: not present -->"
    code = path.read_text(encoding="utf-8")
    code = code.replace("</script", "<\\/script")  # keep the embedded code from closing the tag early
    return f"<script>/* {src} */\n{code}\n</script>"


html = re.sub(r'<script src="([^"]+)"></script>', inline, html)

# Embeds the floor images (www/deep-space/img): the card looks in window.DS_ASSETS first
img_dir = ROOT / "examples" / "img"
assets = {f"img/{f.name}": "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode()
          for f in sorted(img_dir.glob("*.webp"))}
html = html.replace("<head>", "<head>\n<script>window.DS_ASSETS = " + json.dumps(assets) + ";</script>", 1)
# Shopping list catalog (03.03): the card loads it at runtime; embedded here it is already present
shop = (ROOT / "dist" / "deep-space-shopping.js").read_text(encoding="utf-8").replace("</script", "<\\/script")
html = html.replace("<head>", "<head>\n<script>/* deep-space-shopping.js */\n" + shop + "\n</script>", 1)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} ({out.stat().st_size // 1024} KB)")
