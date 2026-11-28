# Deep Space Dashboard themes

The look of the card is driven by CSS custom properties (`--ds-*` tokens). A theme is a set of token values,
plus optional extra CSS. **Default** (the original Deep Space look) is built into the card and is the base of
every theme: a theme only overrides the tokens it changes.

Themes are chosen in the Admin Panel → **🎨 Theme** tab. Every theme shows a thumbnail, **Preview** (large image)
and **Install theme**. Install saves the choice at once (`admin.theme` in the card config; unset = Default).

## Where themes come from

| Source | Folder | Install does |
| :--- | :--- | :--- |
| Bundled | `themes/` next to the card file (YAML `themes_url` overrides it) | stores the theme id |
| GitHub | `dist/themes/` of the public repository (YAML `themes_remote_url`, `''` turns the list off) | copies the theme into the dashboard config (`admin.themes.<id>`), so it also works offline |

Both folders have the same layout. In the public repository `dist/themes/` is the HACS copy and the GitHub list at
the same time, so a theme merged there shows up in every installation's Theme tab.

## Theme folder

```
themes/
  index.json             list of the themes in this folder
  <id>/theme.json        tokens + optional CSS
  <id>/thumb.webp        thumbnail, 480×300
  <id>/preview.webp      large preview, 1280×800 (Card view of the demo home)
```

`index.json`:

```json
{ "themes": [
  { "id": "<id>", "name": { "en": "…", "tr": "…", "de": "…", "es": "…" }, "author": "…", "version": "1.0.0",
    "palette": [ { "name": "Forest", "hex": "#163300" } ] }
] }
```

`theme.json` (see `_template/theme.json`):

```json
{
  "id": "<id>",
  "name": { "en": "…", "tr": "…", "de": "…", "es": "…" },
  "author": "your-github-name",
  "version": "1.0.0",
  "palette": [ { "name": "Sky", "hex": "#38bdf8" } ],
  "tokens": { "--ds-accent-rgb": "56,189,248" },
  "css": ""
}
```

Theme images: a theme folder may hold more `.webp` files (for example a background). Tokens and `css` refer to them
as `url(%THEME%/bg.webp)`; the card turns this into the right address (bundled folder, GitHub folder or the embedded
sim copy). Add a plain fallback layer behind the image, it shows while the image loads or when it cannot be reached:
`"--ds-bg": "url(%THEME%/bg.webp) center / cover no-repeat, linear-gradient(180deg, #f7f4ed, #fcd3c4)"`.
A GitHub theme copied into the dashboard config keeps loading its images from GitHub.

Rules:
- `id`: lowercase letters, digits and `-`, max 41 characters; `default` is reserved. Folder name = id.
- Themes are **data, not code**. Token names must start with `--ds-`; values may not contain `;`, `{`, `}` or `<`.
  `css` may not use `@import`. Anything else is dropped by the card.
- `palette`: up to 8 main colours (`#rgb` / `#rrggbb`) with a short name; the Theme tab shows them as a strip under the
  thumbnail and with names and hex values in the large preview. Without it the strip is derived from the tokens.
  Put the same `palette` into the `index.json` entry, so GitHub tiles show it before the theme is installed.
- Raise `version` with every change: the Theme tab then offers *Update* for an installed GitHub copy.
- No personal data in themes or images. Make the images from the demo home of the simulation.
- After changing themes run `python sim/tools/build_themes_bundle.py`: the simulation opened from disk and the
  single-file sim use that embedded copy (a browser cannot fetch files from `file://`).
- CSS must work in Chrome 101 (wall tablet WebView): newer features such as `color-mix()` only inside `@supports`
  with a plain fallback.

## Tokens

`*-rgb` tokens hold `r,g,b` channels so the card can use them with any alpha (`rgba(var(--ds-fg-rgb), .4)`).
Spaces after the commas are optional; always give three numbers.

| Token | Default | Used for |
| :--- | :--- | :--- |
| `--ds-font` | `'Inter', system-ui, sans-serif` | all text |
| `--ds-radius-k` | `1` | multiplies every px corner radius (0 = square, 1.5 = rounder) |
| `--ds-glass-blur` | `16px` | backdrop blur of popups |
| `--ds-blob-blur` | `80px` | blur of the two ambient blobs |
| `--ds-bg` | purple 145° gradient | dashboard background |
| `--ds-blob1-rgb` / `--ds-blob2-rgb` | `130,40,240` / `200,40,120` | ambient blobs (top left / bottom right) |
| `--ds-popup-bg` | dark purple gradient | popup boxes (calendar, internet, shopping, energy …) |
| `--ds-panel-bg` | dark purple gradient | Admin Panel |
| `--ds-modal-bg` | `#1a0b33` | Admin dialogs |
| `--ds-bg0-rgb` | `13,2,33` | darkest background (rings, plan nodes) |
| `--ds-ink` | `#1a0638` | dark text / border on bright surfaces |
| `--ds-tile-rgb` / `--ds-tile-hover-rgb` | `20,10,40` / `40,22,70` | device tiles (Card view) |
| `--ds-fg-rgb` | `255,255,255` | text, glass surfaces and borders (with alpha) |
| `--ds-shade-rgb` | `0,0,0` | dark overlays and wells (with alpha) |
| `--ds-accent-rgb` / `--ds-accent-soft` | `167,139,250` / `#c4b5fd` | main accent (active tabs, buttons) |
| `--ds-accent2-rgb` / `--ds-accent2-strong-rgb` / `--ds-accent2-soft` | pink | shopping list |
| `--ds-warn-rgb` | `251,191,36` | warnings, unsaved changes, selection |
| `--ds-danger-rgb` / `--ds-danger-strong-rgb` | `248,113,113` / `239,68,68` | errors, "now" line |
| `--ds-ok-rgb` / `--ds-ok-strong-rgb` | `74,222,128` / `34,197,94` | OK states |
| `--ds-info-rgb` | `96,165,250` | info values (internet, energy) |
| `--ds-heat` | `#f97316` | heating mode |
| `--ds-plan-wall` / `--ds-plan-mass` / `--ds-plan-win` | | 2D vector plan walls, solid parts, windows |
| `--ds-plan-chip-rgb` | `10,6,24` | sensor chips on the plans |

Not themable yet: weather icons and photos, device and floor colours, the 3D / 3D+ render images.
