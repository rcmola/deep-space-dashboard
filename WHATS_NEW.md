# What's New?

Release notes for the Deep Space Dashboard (`custom:deep-space-dashboard`). Newest first.

**Versioning:** `MAJOR.MINOR.PATCH`. MAJOR = breaking change (config format, removed feature),
MINOR = new feature, PATCH = fix.

---

## v1.17.0 · 2026-12-13

### Added
- **Device icon set in the Admin Panel.** The ⚙ Icon dialog of a device now offers 19 line icons in five groups:
  *Lighting* (ceiling lamp, floor lamp, desk lamp, wall light, spotlight, LED strip, night light), *Appliances*
  (washing machine, tumble dryer, robot vacuum), *Climate* (radiator, ventilation, fan, pedestal fan),
  *Electronics* (TV, computer, tablet, mobile phone) and *Mobility* (EV charger). The icons follow the theme colours
  and are drawn on the TopView / 3D floor plans and on the Card view.

### Changed
- **Card view uses the device icon.** A device card now shows the icon chosen for the device in the Admin Panel
  (set icon, emoji or image file) instead of the generic one.

![Device icon groups in the Admin Panel icon dialog](docs/images/device-icons.webp)

## v1.16.1 · 2026-12-13

### Changed
- **No duplicate temperature/humidity rows under thermostat cards.** When a device has a thermostat, its temperature
  and humidity sensors set to *● Show* in the Admin Panel are no longer listed under the thermostat on the device card:
  the thermostat already shows current temperature and humidity. They still appear as value pills next to the
  device icon on the TopView / 3D floor plan. Other sensors of the device (e.g. Tado mode) are still listed.

## v1.16.0 · 2026-12-13

### Changed
- **Thermostat cards are read-only**. The − / + and ⏻ / 🔥 buttons are gone from the dashboard
  (they caused accidental changes). The card now shows the room's **current temperature** (large), the **target**
  ("Off" when the thermostat is off) and the **humidity**, all from the thermostat itself; the subtitle shows the mode
  and turns orange with 🔥 while it is heating. A tap anywhere on the card opens the original Home Assistant
  thermostat dialog, where the target and mode are changed.

### Added
- **📈 History on thermostat cards.** The small 📈 button expands the card with an 8-hour chart: room temperature
  (line), target (dashed) and heating periods (orange strip), so you can see how long a room has been heating or
  cooling. Data comes from the HA recorder (`history/history_during_period`), refreshed at most every 5 minutes.
  Open/closed is remembered per browser/tablet.

## v1.15.1 · 2026-12-13

### Fixed
- **Public transport popup stayed open only a few seconds:** every Home Assistant update redraws the card and took the
  popup with it. It now stays open (with fresh departures) until 1 minute without interaction has passed.

## v1.15.0 · 2026-12-13

### Added
- **Admin Panel → floor tabs: upload your own floor images.** A new 🖼 *Images* bar above the plan shows the
  TopView and 3D picture of the floor with *Upload / Replace* and *Default*. The picture is stored in Home Assistant
  (the built-in image upload, `/api/image/upload`), not in the repository, so anyone using the dashboard can add the
  floor plans of their own home. JPEG, PNG and WebP are accepted; the browser converts the picture to PNG/JPEG
  (what HA accepts) and limits it to 4096 px and 10 MB. Saved with *Save* in the card's
  `admin.floors.<floor_id>.top` / `.iso` (`src`, `w`, `h`, `id`). After uploading, draw the room boundaries in
  *Rooms* mode and place the devices; existing boundaries and positions of that view are kept.

### Fixed
- **Admin Panel → Discard** now also drops unsaved room boundary changes.

## v1.14.0 · 2026-12-12

### Added
- **Colour button on colour light cards** (work package 07, request 1). Lights that can show any colour
  (`supported_color_modes` with `hs`, `rgb`, `rgbw`, `rgbww` or `xy`) get a palette button next to the name on their card,
  ringed in the current colour; lights with white tones only do not. A tap opens the **colour popup**: 12 preset colours,
  a hue bar (drag, applied on release), 5 white tones from warm to cold (if the light supports colour temperature) and a
  searchable effect list (if the light has effects). Every tap applies at once (`light.turn_on` with `hs_color`,
  `color_temp_kelvin` or `effect`); the popup closes itself after 60 s without a touch. Also in the room panel of
  TopView / 3D. The palette is an SVG, so it shows on old Android WebViews too. Strings `lc.*` (en/tr/de/es).

## v1.13.0 · 2026-12-10

### Added
- **Room boundary editor** in the Admin Panel (work package 03.11). Floor tab → PLAN → **Room boundary** (next to
  **Devices**): the selected room's outline on the picture, with corner handles to drag, **+** on each edge to add a corner,
  **Delete corner** (at least 3 stay), **Draw rectangle** (new outline in the middle of the picture) and **Reset** (back to the
  layout file). Saved per picture as `admin.rooms.<area_id>.poly.<view>` (image pixels); the dashboard, room zoom and
  auto place use it. Works on views with an image (TopView / 3D); the vector plan is edited in the layout file.
  Strings `admin.modeDevices`, `admin.modeRooms`, `admin.room*` (en/tr/de/es).

## v1.12.0 · 2026-12-10

### Changed
- **Three views: Card / TopView / 3D.** The 2D / 3D / 3D+ switcher is replaced: TopView shows your top-down floor
  image (or the vector plan), 3D your isometric image (or the vector plan in isometric 3D). Saved choices and
  `default_view` values `2d`, `3d`, `3dplus` keep working (mapped to `top` / `iso`).
- **Layout file:** per floor `top` and `iso` images (`{ src, w, h, areas }`, room areas in image pixels).
  The older `plan_image`, `render3d` and `render` entries are still read.

### Upgrade note
- If you use your own images, device icons placed on the old 3D / 3D+ images keep their positions only when the same
  images are listed as `render3d` / `render`; for new `top` / `iso` images place them again (Admin Panel → Auto place).

## v1.11.0 · 2026-12-03

### Added
- **Room zoom on the plan views:** tapping a room in the 2D, 3D or 3D+ view zooms the plan into that room;
  the image, labels and device icons scale together. A **‹ Back** button in the top-left corner zooms out to
  the whole floor. Changing the floor or the view resets the zoom.

  ![3D plan zoomed into the living room, with the Back button in the top-left corner](docs/images/plan-zoom.webp)

## v1.10.1 · 2026-12-03

### Changed
- **Public transport popup closes itself** after 1 minute. Any touch or scroll inside the popup restarts the
  minute; ✕, a tap outside or another tap on the card still close it at once.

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
