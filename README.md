# 🚀 Deep Space Dashboard

A full-screen, space-themed Home Assistant dashboard in a single custom Lovelace card
(`custom:deep-space-dashboard`). Made for wall tablets and desktops: floors, rooms and devices come
straight from your Home Assistant registry, and most settings are made in a built-in **Admin Panel**
instead of YAML.

> Original concept and design by **rcmola**. Open source under the MIT License — contributions welcome.

## Features
- **Floors → rooms → devices** from the HA floor/area/device registry, in HA order. No hand-written room lists.
- **Four views:** Card (room cards with controls), **2D** floor plan, **3D** isometric plan and **3D+** (your own render images).
- **Admin Panel** (admin users only, ⚙ at the bottom right): language, start floor/view, entity visibility,
  device icons and positions (drag and drop on the plan), card layout, shopping list catalog, Device Discovery.
- **Sidebar and bottom bar cards** you place yourself: weather (with sky effects by sun position),
  public transport departures, calendar (list and day grid), shopping list, electricity (HA Energy),
  internet (FRITZ!Box), all lights, quick-bar sensors.
- **Kiosk mode** handled in the card: hides the HA header and sidebar for chosen users or on tablets.
- **UI languages:** English, Türkçe, Deutsch, Español (auto = the HA user's language).
- **PC simulation** (`sim/`) to develop and test the card in a browser with a demo home — no HA needed.
- Works on older wall-tablet WebViews (Chrome 101+).

## Requirements
- A recent Home Assistant with floors and areas (2024.4 or newer).
- Your devices assigned to areas, and the areas to floors (Settings → Areas, labels & zones).

## Installation

### HACS (custom repository)
1. HACS → ⋮ → **Custom repositories** → add `https://github.com/rcmola/deep-space-dashboard`, type **Dashboard**.
2. Install **Deep Space Dashboard**, then reload the browser.
3. HACS adds the resource `/hacsfiles/deep-space-dashboard/deep-space-dashboard.js` (type *JavaScript module*).
   If it does not, add it under Settings → Dashboards → ⋮ → Resources.

### Manual
1. Copy `dist/deep-space-dashboard.js` and `dist/deep-space-shopping.js` to `/config/www/deep-space/`.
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

Then open the **Admin Panel** (⚙, bottom right, admin users only) to arrange cards, pick the language,
place devices on the floor plans and more. Admin Panel settings are saved in the card config (`admin:`).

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
| `default_view` | `card` | View used when nothing else is chosen: `card`, `2d`, `3d`, `3dplus`. |
| `floor_colors` | – | `{ <floor_id>: '#hex' }` accent colour per floor. |
| `exclude_domains` / `exclude_entities` | – | Entities to leave out of the room cards. |

## Floor plans (2D / 3D / 3D+)
Without a layout file, rooms are placed on an automatic grid. For real floor plans, copy
[`examples/deep-space-layout.js`](examples/deep-space-layout.js) to `/config/www/deep-space/`, replace the
floor and area ids with yours and draw walls, doors, windows, rooms and furniture in metres. You can also
add your own floor plan images (`plan_image`) and 3D renders (`render3d`, `render`), placed in the
`asset_base` folder. Device icons are placed by drag and drop in the Admin Panel.

## Device Discovery (optional)
The Admin Panel tab *Device Discovery* compares the HA device registry with the last approved list and shows
new, renamed, moved and removed devices. "Scan now" runs the script `discovery_script`; it should write the
current time to `discovery_last_scan` (for example with `input_datetime.set_datetime`).

## Development
Open [`sim/index.html`](sim/index.html) in a browser: it runs the real card with a made-up demo home
(`sim/hass-snapshot.js`, built by `sim/tools/make_demo_snapshot.py`). See [`sim/README.md`](sim/README.md)
and [CONTRIBUTING.md](CONTRIBUTING.md).

## Privacy
The card talks only to your Home Assistant. Exceptions: the weather card loads sky photos from
`images.unsplash.com`. The card sends no telemetry and makes no requests to GitHub.

## Credits and license
- Original concept and design: [rcmola](https://github.com/rcmola)
- Contributors: see [CONTRIBUTORS.md](CONTRIBUTORS.md) and *Admin Panel → About*
- Sky photos: [Unsplash](https://unsplash.com) (Unsplash License)

MIT License — see [LICENSE](LICENSE).
