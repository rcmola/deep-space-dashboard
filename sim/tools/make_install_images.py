#!/usr/bin/env python3
"""
Draws the step illustrations of docs/INSTALL.md (docs/images/install/*.svg).

They are simplified drawings of the Home Assistant / HACS screens (no real home data), so they stay
correct for everyone. Usage:  python sim/tools/make_install_images.py [out_dir]
"""
import html
import pathlib
import sys

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "docs/images/install")
W, H = 960, 540
BG, PANEL, CARD, LINE = "#111318", "#1c1f26", "#262a33", "#353a45"
TEXT, MUTED, BLUE, ACCENT = "#e5e7eb", "#9ca3af", "#03a9f4", "#f59e0b"
FONT = "font-family='Segoe UI, Roboto, Helvetica, Arial, sans-serif'"


def esc(s):
    return html.escape(s, quote=True)


def text(x, y, s, size=16, color=TEXT, weight=400, anchor="start"):
    return (f"<text x='{x}' y='{y}' {FONT} font-size='{size}' fill='{color}' font-weight='{weight}' "
            f"text-anchor='{anchor}'>{esc(s)}</text>")


def rect(x, y, w, h, fill=CARD, r=10, stroke=None, sw=2, dash=None):
    s = f" stroke='{stroke}' stroke-width='{sw}'" if stroke else ""
    d = f" stroke-dasharray='{dash}'" if dash else ""
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='{r}' fill='{fill}'{s}{d}/>"


def badge(x, y, n):
    """Numbered orange marker pointing at the thing to click."""
    return (f"<circle cx='{x}' cy='{y}' r='17' fill='{ACCENT}'/>"
            + text(x, y + 6, str(n), 18, "#111", 700, "middle"))


def highlight(x, y, w, h):
    return rect(x - 5, y - 5, w + 10, h + 10, "none", 12, ACCENT, 3, "8 5")


def sidebar(active):
    items = ["Overview", "Energy", "Map", "Logbook", "History", "HACS", "Settings"]
    out = [rect(0, 0, 200, H, PANEL, 0), text(22, 38, "Home Assistant", 17, TEXT, 600)]
    for i, it in enumerate(items):
        y = 80 + i * 44
        if it == active:
            out.append(rect(10, y - 26, 180, 38, "#03a9f422", 8))
        out.append(text(26, y, it, 15, BLUE if it == active else MUTED, 600 if it == active else 400))
    return "".join(out)


def svg(name, body, caption):
    s = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {W} {H}' width='{W}' height='{H}'>"
         f"<rect width='{W}' height='{H}' rx='14' fill='{BG}'/>{body}"
         f"{rect(0, H - 44, W, 44, '#0b0c10', 0)}{text(W / 2, H - 16, caption, 15, MUTED, 400, 'middle')}</svg>")
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.svg").write_text(s, encoding="utf-8")
    print("wrote", OUT / f"{name}.svg")


def topbar(title, menu=True):
    out = [rect(200, 0, W - 200, 60, PANEL, 0), text(230, 38, title, 20, TEXT, 600)]
    if menu:
        out.append(text(W - 40, 40, "⋮", 26, TEXT, 700, "middle"))
    return "".join(out)


# 1 — HACS: add a custom repository
b = [sidebar("HACS"), topbar("HACS")]
b.append(rect(W - 250, 66, 220, 132, CARD, 10, LINE, 1))
for i, it in enumerate(["Custom repositories", "Reload data", "About"]):
    b.append(text(W - 232, 100 + i * 40, it, 15, TEXT if i == 0 else MUTED, 600 if i == 0 else 400))
b += [highlight(W - 240, 80, 200, 30), badge(W - 40, 40, 1), badge(W - 262, 95, 2)]
b.append(rect(250, 230, 520, 230, CARD, 14, LINE, 1))
b.append(text(276, 268, "Custom repositories", 19, TEXT, 600))
b.append(text(276, 304, "Repository", 13, MUTED))
b.append(rect(276, 312, 468, 40, "#1a1d24", 8, LINE, 1))
b.append(text(290, 338, "https://github.com/rcmola/deep-space-dashboard", 14, TEXT))
b.append(text(276, 378, "Type", 13, MUTED))
b.append(rect(276, 386, 220, 40, "#1a1d24", 8, LINE, 1))
b.append(text(290, 412, "Dashboard", 14, TEXT))
b.append(rect(660, 386, 84, 40, BLUE, 8))
b.append(text(702, 412, "ADD", 14, "#fff", 700, "middle"))
b += [badge(258, 332, 3), badge(258, 406, 4), badge(756, 384, 5)]
svg("01-hacs-custom-repository", "".join(b), "HACS → ⋮ → Custom repositories → paste the address, pick “Dashboard”, ADD")

# 2 — HACS: download
b = [sidebar("HACS"), topbar("HACS", menu=False)]
b.append(rect(230, 80, 700, 44, CARD, 22, LINE, 1))
b.append(text(256, 108, "🔍  Deep Space", 16, TEXT))
b.append(badge(230, 102, 1))
b.append(rect(230, 144, 700, 86, CARD, 12, LINE, 1))
b.append(text(256, 178, "Deep Space Dashboard", 18, TEXT, 600))
b.append(text(256, 204, "Space-themed full-screen Home Assistant dashboard card", 14, MUTED))
b.append(badge(230, 188, 2))
b.append(rect(230, 254, 700, 170, CARD, 12, LINE, 1))
b.append(text(256, 290, "Deep Space Dashboard", 18, TEXT, 600))
b.append(text(256, 318, "Dashboard · rcmola/deep-space-dashboard", 14, MUTED))
b.append(rect(780, 368, 130, 40, BLUE, 8))
b.append(text(845, 394, "DOWNLOAD", 14, "#fff", 700, "middle"))
b.append(highlight(780, 368, 130, 40))
b.append(badge(768, 366, 3))
svg("02-hacs-download", "".join(b), "Search “Deep Space” → open it → DOWNLOAD (bottom right) → DOWNLOAD again")

# 3 — reload
b = [sidebar("HACS"), topbar("HACS", menu=False)]
b.append(rect(300, 170, 560, 190, CARD, 14, LINE, 1))
b.append(text(330, 214, "Reload needed", 20, TEXT, 600))
b.append(text(330, 250, "You need to reload your browser to use the new", 15, MUTED))
b.append(text(330, 274, "dashboard card.", 15, MUTED))
b.append(rect(726, 302, 110, 40, BLUE, 8))
b.append(text(781, 328, "RELOAD", 14, "#fff", 700, "middle"))
b.append(highlight(726, 302, 110, 40))
b.append(badge(714, 300, 1))
svg("03-reload", "".join(b), "Click RELOAD (or press Ctrl + F5). On the tablet: close and reopen the HA app.")

# 4 — new dashboard
b = [sidebar("Settings"), topbar("Dashboards", menu=False)]
b.append(rect(230, 84, 700, 56, CARD, 10, LINE, 1))
b.append(text(256, 118, "Overview", 15, TEXT))
b.append(rect(230, 150, 700, 56, CARD, 10, LINE, 1))
b.append(text(256, 184, "Map", 15, TEXT))
b.append(rect(760, 440, 170, 44, BLUE, 22))
b.append(text(845, 468, "+ ADD DASHBOARD", 14, "#fff", 700, "middle"))
b.append(badge(748, 438, 1))
b.append(rect(330, 230, 380, 190, "#20242c", 14, LINE, 1))
b.append(text(356, 268, "Add dashboard", 18, TEXT, 600))
b.append(rect(356, 284, 328, 44, "#03a9f422", 8, BLUE, 2))
b.append(text(372, 312, "New dashboard from scratch", 15, TEXT, 600))
b.append(text(372, 362, "Title:  Deep Space", 15, MUTED))
b.append(text(372, 392, "Icon:  mdi:rocket-launch", 15, MUTED))
b += [badge(344, 306, 2), badge(344, 378, 3)]
svg("04-new-dashboard", "".join(b), "Settings → Dashboards → + ADD DASHBOARD → New dashboard from scratch → name it")

# 5 — raw config editor
b = [sidebar("Overview"), topbar("Deep Space", menu=True)]
b.append(text(W - 90, 40, "✎", 24, TEXT, 700, "middle"))
b.append(badge(W - 90, 40, 1))
b.append(rect(W - 270, 66, 240, 92, CARD, 10, LINE, 1))
b.append(text(W - 252, 98, "Raw configuration editor", 15, TEXT, 600))
b.append(text(W - 252, 136, "Edit dashboard", 15, MUTED))
b.append(badge(W - 40, 40, 2))
b.append(badge(W - 282, 92, 3))
b.append(rect(230, 180, 700, 300, "#0d1016", 10, LINE, 1))
code = ["views:", "  - title: Deep Space", "    path: deep-space", "    type: panel",
        "    cards:", "      - type: custom:deep-space-dashboard"]
for i, ln in enumerate(code):
    b.append(f"<text x='256' y='{220 + i * 30}' font-family='Consolas, monospace' font-size='16' "
             f"fill='{'#a78bfa' if 'custom:' in ln else TEXT}'>{esc(ln)}</text>")
b.append(rect(820, 430, 90, 36, BLUE, 8))
b.append(text(865, 454, "SAVE", 14, "#fff", 700, "middle"))
b.append(badge(808, 428, 4))
svg("05-raw-config", "".join(b), "Open the new dashboard → ✎ → ⋮ → Raw configuration editor → paste → SAVE → Done")

# 6 — updates
b = [sidebar("Settings"), topbar("Settings", menu=False)]
b.append(rect(230, 84, 700, 70, "#03a9f418", 12, BLUE, 2))
b.append(text(256, 116, "1 update", 17, TEXT, 600))
b.append(text(256, 140, "Deep Space Dashboard update", 14, MUTED))
b.append(badge(230, 118, 1))
b.append(rect(330, 200, 500, 230, CARD, 14, LINE, 1))
b.append(text(356, 240, "Deep Space Dashboard update", 18, TEXT, 600))
b.append(text(356, 274, "Installed version   v1.9.0", 15, MUTED))
b.append(text(356, 302, "Latest version       v1.10.0", 15, TEXT))
b.append(text(356, 336, "Release notes ›", 15, BLUE))
b.append(rect(690, 374, 116, 40, BLUE, 8))
b.append(text(748, 400, "UPDATE", 14, "#fff", 700, "middle"))
b.append(highlight(690, 374, 116, 40))
b.append(badge(678, 372, 2))
svg("06-update", "".join(b), "A new version shows up in Settings like any HA update → UPDATE → reload the browser")

# 7 — kiosk user
b = [sidebar("Settings"), topbar("People → Users", menu=False)]
b.append(rect(330, 100, 500, 330, CARD, 14, LINE, 1))
b.append(text(356, 140, "Add user", 18, TEXT, 600))
for i, (k, v) in enumerate([("Display name", "Wall Panel"), ("Username", "wallpanel"), ("Password", "••••••••")]):
    b.append(text(356, 178 + i * 62, k, 13, MUTED))
    b.append(rect(356, 186 + i * 62, 448, 36, "#1a1d24", 8, LINE, 1))
    b.append(text(370, 210 + i * 62, v, 14, TEXT))
b.append(text(356, 388, "☐ Administrator   (leave it off)", 14, MUTED))
b.append(rect(712, 372, 94, 38, BLUE, 8))
b.append(text(759, 397, "CREATE", 14, "#fff", 700, "middle"))
b += [badge(344, 204, 1), badge(344, 386, 2)]
svg("07-tablet-user", "".join(b), "Optional: a separate, non-admin HA user for the wall tablet → put its name in kiosk_users")
