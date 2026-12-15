<div align="center">

# 🚀 Deep Space Dashboard

**Your whole home on one beautiful screen.**
A full-screen, space-themed Home Assistant dashboard for wall tablets and desktops,
built as a single custom Lovelace card.

[![Live demo](https://img.shields.io/badge/▶_Live_demo-try_it_in_your_browser-4b8fd6?style=for-the-badge)](https://rcmola.github.io/deep-space-dashboard/sim/?user=admin)
[![HACS](https://img.shields.io/badge/HACS-custom_repository-41BDF5?style=for-the-badge)](#how-to-install)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge)](LICENSE)

![Deep Space Dashboard — card view on a wall tablet](docs/images/card-view.webp)

</div>

## Everything a family needs, in one place
Deep Space Dashboard brings together what a household looks at every day: the rooms and their lights and
heating, the weather, the next bus or train, the family calendar, the shopping list, the internet connection
and the electricity bill. One glance at the wall tablet in the hallway, and everyone knows what is going on.

- **Built on Home Assistant, not next to it.** Floors, rooms and devices come straight from your HA
  floor/area/device registry, in HA's own order. Add a lamp in HA and it shows up on the dashboard — no YAML
  lists to maintain, no entity ids to copy around.
- **Flexible by design.** Pick which cards go where, which devices are shown, which view opens on start,
  where every device sits on the floor plan, upload the floor images of your own home and draw its room
  boundaries — all in the built-in **Admin Panel**, without editing code.
- **Made for wall tablets.** Kiosk mode is built in, touch targets are large, and it runs on older tablet
  WebViews (Chrome 101+).
- **Speaks your language:** English, Türkçe, Deutsch and Español, switchable in the Admin Panel.
- **Make it yours with themes:** four looks built in, from deep space to a light, airy sky — and anyone can
  add more. See [Themes](#themes).

> **▶ [Try the live demo](https://rcmola.github.io/deep-space-dashboard/sim/?user=admin)** — the real card running in
> your browser with a made-up demo home. Switch floors and views, toggle lights, open the popups and the
> Admin Panel (⚙ bottom right). Use the toolbar to switch between tablet and desktop, kiosk and admin user.
> Nothing is sent anywhere.

---

## Three ways to see your home

| 2D floor plan | 3D isometric plan |
| :---: | :---: |
| ![2D floor plan with rooms and live room status](docs/images/plan-2d.webp) | ![3D isometric floor plan with device icons](docs/images/plan-3d.webp) |
| Rooms light up with their status; tap a room to control it. | Walls, furniture and live device icons in an isometric 3D view. |

- **Card** — every room as a card with lights (brightness sliders), thermostats, TVs, vacuums, sensors and
  room chips (temperature, humidity, open windows and doors).
- **TopView** — your own top-down image of each floor (or a vector floor plan) with clickable rooms and device icons.
- **3D** — your own isometric 3D image of the floor (or the vector plan drawn in isometric 3D).

Tap a room on either plan to zoom into it; **‹ Back** zooms out to the whole floor.

![Upper floor in 3D](docs/images/plan-3d-upper.webp)

---

## Cards for daily family life
Place them in the sidebar (5 slots) or the bottom bar (5 slots); a tap opens the details.

| Weather | Public transport |
| :---: | :---: |
| ![Weather popup with 24-hour and 7-day forecast](docs/images/weather.webp) | ![Public transport departures](docs/images/transport.webp) |
| Current conditions with a live sky that follows the sun, 24-hour and 7-day forecast. | Next departures with line colours, delays, real-time markers and platforms. |

| Family calendar | Shopping list |
| :---: | :---: |
| ![Calendar with day grid and person badges](docs/images/calendar.webp) | ![Shopping list with categories and quick add](docs/images/shopping.webp) |
| All HA calendars in a list or a day grid; events get the badge of the family member they belong to. | HA's shopping list with quantities, a categorised product catalog and one-tap quick add. |

| Electricity | Internet |
| :---: | :---: |
| ![Electricity usage and costs from HA Energy](docs/images/energy.webp) | ![Internet speed and FRITZ!Box details](docs/images/internet.webp) |
| Today, yesterday and this month in kWh and money, per source, last 7 days — straight from HA Energy. | Live download/upload, connection status, uptime and router details (FRITZ!Box). |

Plus: **all lights** (one tap turns everything off), **security** status, the **people** at home in the top bar,
and any HA sensor as a **quick-bar** card (battery levels, temperatures, …).

---

## The Admin Panel: set it up without code
Admin users open it with ⚙ at the bottom right. Changes are saved in the card config, for every screen.

| Place devices on your floor plan | Arrange the cards |
| :---: | :---: |
| ![Admin Panel: devices per room and the floor plan for drag and drop](docs/images/admin-floorplan.webp) | ![Admin Panel: card layout with sidebar and bottom bar slots](docs/images/admin-card-layout.webp) |
| Per room: show or hide each entity, pick icons, and drag devices onto the TopView / 3D plan. | Drag weather, transport, calendar, shopping, energy … into the sidebar and bottom bar slots. |

- **Your own floor images:** every floor tab has an 🖼 *Images* bar with *Upload / Replace* and *Default* for the
  TopView (top-down) and the 3D (isometric) picture. JPEG, PNG and WebP work; the picture is stored in your
  Home Assistant (its built-in image upload), not in a file you have to copy. A floor without a 3D picture gets
  a 3D tab as soon as you upload one.
- **Room boundaries:** switch the plan to *Room boundary*, then drag the corners of a room's outline, add a corner
  with **+** on an edge, delete one, or start with *Draw rectangle*. Rooms light up and zoom along this outline,
  and a new picture keeps the boundaries and device positions you already set.
- **Main settings:** UI language, and the floor and view (Card / TopView / 3D) the dashboard opens with on every
  load (e.g. after a tablet restart).
- **🎨 Theme:** pick the look of the dashboard with a preview and one tap (see [Themes](#themes)).
- **Shopping catalog:** edit categories, products and icons of the quick-add catalog.
- **Device Discovery:** see new, renamed, moved and removed devices since the last check, and approve them.
- **🤖 Automations:** every Home Assistant automation in plain words — *when* it runs, *only if* what, and what it
  *does* — grouped by floor with the rooms it touches. Enable, disable or run one now, each after a confirmation.
  Automations are made in HA; give one the label `ds_hidden` to leave it out here.
- **About:** version, license, source code and contributors.

![Admin Panel: main settings](docs/images/admin-main.webp)

---

## Themes
The whole look of the dashboard — background, colours, cards, buttons, corners, fonts — is a **theme**.
Pick one in the Admin Panel → **🎨 Theme**: every theme shows a thumbnail and its colour palette, **Preview**
opens a large picture with the colour names and hex values, and **Install theme** applies it on every screen
at once. Your devices, rooms and settings stay exactly as they are.

| Open Sky | Fresh Lime |
| :---: | :---: |
| ![Open Sky theme: bright sky blue with glass tiles](dist/themes/open-sky/preview.webp) | ![Fresh Lime theme: light, white and pale sage with lime highlights](dist/themes/fresh-lime/preview.webp) |
| A bright open sky with clouds, glass tiles and white controls. | Light and friendly: white and pale sage, forest green text, lime capsules. |
| **Warm Aurora** | **Default** |
| ![Warm Aurora theme: warm cream with a colourful aurora](dist/themes/warm-aurora/preview.webp) | ![Default theme: deep space purple, glass cards](dist/themes/default/preview.webp) |
| Warm cream with a soft aurora glow, cream cards and black buttons. | The original deep space look: dark purple, soft glass. |

| The Theme tab | Large preview with the palette |
| :---: | :---: |
| ![Admin Panel: Theme tab with thumbnails, palettes, Preview and Install](docs/images/admin-theme.webp) | ![Theme preview with colour names and hex values](docs/images/admin-theme-preview.webp) |

**More themes from the community.** The Theme tab also lists the themes in this repository's
[`dist/themes/`](dist/themes/) folder, so a theme merged here shows up in every installation. Installing one
copies it into your dashboard configuration: it keeps working without internet, and a newer version is
offered as *Update*. Don't want the list? Set `themes_remote_url: ''`.

**Make your own.** A theme is plain data, not code: a folder with a `theme.json` (values for the card's
`--ds-*` CSS custom properties, optional extra CSS and a colour palette), a thumbnail, a preview and optional
images such as a background. Start from [`dist/themes/_template/`](dist/themes/_template/), follow
[`dist/themes/README.md`](dist/themes/README.md) (all tokens are listed there), try it in the
[simulation](sim/index.html) and send a pull request — see [CONTRIBUTING.md](CONTRIBUTING.md#themes).

---

## Multilingual
The whole interface — labels, dates, numbers, weather conditions — follows the chosen language.
*Auto* uses the language of the signed-in HA user.

| Türkçe | Deutsch | Español |
| :---: | :---: | :---: |
| ![Turkish UI](docs/images/lang-tr.webp) | ![German UI](docs/images/lang-de.webp) | ![Spanish UI](docs/images/lang-es.webp) |

---

## How to install?
**New to Home Assistant add-ons? Follow the illustrated step-by-step guide → [docs/INSTALL.md](docs/INSTALL.md)**
(about 15 minutes, no coding, updates arrive automatically afterwards).

In short:

| ① Add to HACS | ② Download | ③ New dashboard | ④ Paste the card |
| :---: | :---: | :---: | :---: |
| [![](docs/images/install/01-hacs-custom-repository.svg)](docs/INSTALL.md#step-1--tell-hacs-where-the-dashboard-is) | [![](docs/images/install/02-hacs-download.svg)](docs/INSTALL.md#step-2--download-it) | [![](docs/images/install/04-new-dashboard.svg)](docs/INSTALL.md#step-4--make-a-new-dashboard) | [![](docs/images/install/05-raw-config.svg)](docs/INSTALL.md#step-5--put-the-card-on-it) |

New versions then show up in **Settings → Updates** like any other Home Assistant update.

## Requirements
- A recent Home Assistant with floors and areas (2024.4 or newer).
- [HACS](https://hacs.xyz/docs/use/download/download/) for the easy installation and automatic updates.
- Your devices assigned to areas, and the areas to floors (Settings → Areas, labels & zones).

## Installation (reference)

### HACS (custom repository)
1. HACS → ⋮ → **Custom repositories** → add `https://github.com/rcmola/deep-space-dashboard`, type **Dashboard**.
2. Install **Deep Space Dashboard**, then reload the browser.
3. HACS adds the resource `/hacsfiles/deep-space-dashboard/deep-space-dashboard.js` (type *JavaScript module*).
   If it does not, add it under Settings → Dashboards → ⋮ → Resources.

### Manual
1. Copy `dist/deep-space-dashboard.js`, `dist/deep-space-shopping.js` and the folder `dist/themes/` to `/config/www/deep-space/`.
2. Add the resource `/local/deep-space/deep-space-dashboard.js?v=1` (*JavaScript module*).
   Raise `?v=` after every update so browsers load the new file.

### Add the card
Create a new dashboard, open the raw configuration editor and use a single **panel** view:

```yaml
views:
  - title: Deep Space
    path: deep-space
    type: panel
    cards:
      - type: custom:deep-space-dashboard
        weather_entity: weather.home        # optional, otherwise the first weather.* entity
        location_label: Springfield         # optional text next to the date
        kiosk_users: [Wall Panel]           # optional HA users that always get kiosk mode
        persons:
          - { entity: person.alex, name: Alex, color: '#6366f1' }
        quick_bar:
          - { entity: sensor.wall_panel_battery, name: Panel, color: green }
```

Then open the **Admin Panel** (⚙, bottom right, admin users only) to arrange the cards, pick the language,
place devices on the floor plans and more.

## Configuration options
| Option | Default | Description |
| :--- | :--- | :--- |
| `weather_entity` | first `weather.*` | Weather entity for the weather card and sky effects. |
| `sun_entity` | `sun.sun` | Sun entity (sky colours, day/night). |
| `transport_entity` | first sensor with a `departures` attribute | Public transport departures sensor. |
| `location_label` | – | Text shown next to the date and the weather condition. |
| `kiosk_users` | `[]` | HA user names that always get kiosk mode (case, spaces, `_`, `-` ignored). Non-admin users on tablets get kiosk mode anyway. |
| `persons` | `[]` | People shown in the top bar: `{ entity, name, color }`. |
| `quick_bar` | `[]` | Sensors shown as bottom bar cards: `{ entity, name, color }`. |
| `internet_prefix` | detected from `sensor.*_download_throughput` | Entity prefix of the FRITZ!Box integration. |
| `shopping_entity` | `todo.shopping_list` | Todo entity of the shopping list. |
| `discovery_script` | `script.device_scan` | Script run by Device Discovery → "Scan now". |
| `discovery_last_scan` | `input_datetime.device_scan_last` | `input_datetime` with the time of the last scan. |
| `layout_url` | `/local/deep-space/deep-space-layout.js` | Floor plan layout file (see below). |
| `asset_base` | `/local/deep-space/` | Folder of floor plan / render images and custom icons. |
| `default_view` | `card` | View used when nothing else is chosen: `card`, `top`, `iso` (older `2d`, `3d`, `3dplus` still work). |
| `floor_colors` | – | `{ <floor_id>: '#hex' }` accent colour per floor. |
| `exclude_domains` / `exclude_entities` | – | Entities to leave out of the room cards. |
| `automations_hidden_label` | `ds_hidden` | HA label id that hides an automation from the Admin Panel's Automations tab. |
| `themes_url` | `themes/` next to the card file | Folder of the bundled themes. |
| `themes_remote_url` | this repository's `dist/themes/` | Folder of the extra themes listed in the Theme tab; `''` turns the list off. |

The data sources are standard HA integrations: any `weather.*` entity, HA calendars (`calendar.*`, e.g. Google
or a remote iCal), the built-in shopping list (`todo.*`), HA Energy, a public transport sensor with a
`departures` attribute and the FRITZ!Box integration. Cards whose data is missing simply stay empty.

## Floor plans (TopView / 3D)
Without a layout file, rooms are placed on an automatic grid. For real floor plans, copy
[`examples/deep-space-layout.js`](examples/deep-space-layout.js) to `/config/www/deep-space/`, replace the
floor and area ids with yours and draw walls, doors, windows, rooms and furniture in metres. Or use your own
images per floor: `top` (top-down, TopView) and `iso` (isometric, 3D) as `{ src, w, h, areas }` with the room
areas in image pixels, placed in the `asset_base` folder. Device icons are placed by drag and drop in the Admin Panel.

**No files to copy:** upload the TopView and 3D picture of each floor in the Admin Panel (floor tab → 🖼 *Images*),
then draw the room boundaries in *Room boundary* mode and place the devices. Uploaded pictures are saved in
Home Assistant and listed in the card config under `admin.floors`; *Default* goes back to the layout file.

## Device Discovery (optional)
The Admin Panel tab *Device Discovery* compares the HA device registry with the last approved list and shows
new, renamed, moved and removed devices. "Scan now" runs the script `discovery_script`; it should write the
current time to `discovery_last_scan` (for example with `input_datetime.set_datetime`).

## Development
Open [`sim/index.html`](sim/index.html) in a browser: it runs the real card with a made-up demo home
(`sim/hass-snapshot.js`, built by `sim/tools/make_demo_snapshot.py`) — the same page as the live demo.
See [`sim/README.md`](sim/README.md) and [CONTRIBUTING.md](CONTRIBUTING.md). The screenshots above are
made with `sim/tools/screenshots.mjs`.

**Themes** are plain data (`theme.json` with CSS custom property values, optional CSS, a palette and preview
images); see [`dist/themes/README.md`](dist/themes/README.md) to make one and send it as a pull request.

## Privacy
The card talks only to your Home Assistant. Exceptions: the weather card loads sky photos from
`images.unsplash.com`, and the Admin Panel's Theme tab reads the list, previews and images of the extra themes
from this repository on `raw.githubusercontent.com` (turn it off with `themes_remote_url: ''`).
The card sends no telemetry.

## Credits and license
- Original concept and design: [rcmola](https://github.com/rcmola)
- Contributors: see [CONTRIBUTORS.md](CONTRIBUTORS.md) and *Admin Panel → About*
- Sky photos: [Unsplash](https://unsplash.com) (Unsplash License)

MIT License — see [LICENSE](LICENSE).
