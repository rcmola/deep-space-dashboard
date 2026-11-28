# What's New?

Release notes for the Deep Space Dashboard (`custom:deep-space-dashboard`). Newest first.

**Versioning:** `MAJOR.MINOR.PATCH`. MAJOR = breaking change (config format, removed feature),
MINOR = new feature, PATCH = fix.

---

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
