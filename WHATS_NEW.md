# What's New?

Release notes for the Deep Space Dashboard (`custom:deep-space-dashboard`). Newest first.

**Versioning:** `MAJOR.MINOR.PATCH`. MAJOR = breaking change (config format, removed feature),
MINOR = new feature, PATCH = fix.

---

## v1.10.0 · 2026-11-28 · Themes

### Added
- **Themes:** the look of the card is a theme now. Admin Panel → new **🎨 Theme** tab (second tab): every theme
  as a tile with thumbnail, colour palette, **Preview** (large image with the palette names and hex values) and
  **Install theme**. The choice is saved in the card config (`admin.theme`; unset = Default).
- **Four bundled themes:** Default (the original look, unchanged), Open Sky, Fresh Lime (light) and Warm Aurora
  (with a background image).
- **More themes from this repository:** the tab lists the themes in `dist/themes/`. Install copies one into the
  dashboard config, so it keeps working offline; newer versions are offered as *Update*.
  New options `themes_url` and `themes_remote_url` (`''` turns the list off).
- **Theme format** (`dist/themes/README.md`): `index.json` + a folder per theme with `theme.json` (`--ds-*`
  token values, optional `css`, `palette`), `thumb.webp`, `preview.webp` and optional images. Themes are data,
  not code. Contributions welcome.
- **Simulation:** themes also work when `sim/index.html` is opened from disk (`sim/themes-bundle.js`).

### Changed
- The card CSS reads colours, font, corner scale and blur from `--ds-*` tokens; Default looks exactly as in v1.9.0.
- Admin Panel tab order: the floor tabs start at the third tab.
- Manual install: copy `dist/themes/` too.

## v1.9.0 · 2026-11-28 · First public release

### Highlights
- Floors, rooms and devices from the Home Assistant registry; Card, 2D, 3D and 3D+ views.
- Admin Panel: language (EN / TR / DE / ES), start floor and view, entity visibility, device icons and
  positions, card layout (sidebar and bottom bar slots), shopping catalog editor, Device Discovery, About.
- Cards: weather with sky effects, public transport, calendar (list and day grid), shopping list,
  electricity (HA Energy), internet (FRITZ!Box), all lights, quick-bar sensors.
- Kiosk mode inside the card (`kiosk_users`, or non-admin users on tablets).
- Home-specific settings are card options with automatic fallbacks: `weather_entity`, `transport_entity`,
  `location_label`, `kiosk_users`, `internet_prefix`, `discovery_script`, `discovery_last_scan`,
  `layout_url`, `asset_base`.
- PC simulation with a made-up demo home (`sim/`), example floor plan (`examples/`).
