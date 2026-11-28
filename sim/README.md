# Deep Space · PC simulation

Runs the real card file ([`dist/deep-space-dashboard.js`](../dist/deep-space-dashboard.js))
in a browser with a snapshot of Home Assistant data. **Nothing is sent to HA.**

## Usage
1. Open `sim/index.html` in a browser (double-click, no server needed).
2. Toolbar:
   - **Device:** 10" tablet (touch, full screen) / Desktop (with HA's left menu).
   - **User:** a kiosk user (non-admin) / an admin user.
   - **↺ Reset:** resets all states to the snapshot.
   - **Log:** shows the service calls made by the card (e.g. `light.turn_on light.living_room`).
3. After changing the card, reload the page (`F5`).

Some test helpers are available in the browser console as `window.__dsSim`
(`mock.simDevices()`, `mock.simTodo()`, `netLive()`, `netOffline()`, …; see the file headers).

## Files
| File | Purpose |
| :--- | :--- |
| `index.html` | Simulation page (device frame, user picker, log). |
| `mock-hass.js` | Mock `hass` object: `states`, `user`, `floors/areas/entities/devices`, `callService`, `connection.sendMessagePromise`, `callWS`, `callApi`. The card's `hass-more-info` DOM event is caught by the page and shown as a dialog. |
| `mock-internet.js` | Optional live FRITZ!Box rates for the internet card (`index.html?net=live`). |
| `hass-snapshot.js` | HA data snapshot (**generated**, do not edit by hand). |
| `local-overrides.js` | Optional, private: home-specific sim data (`window.DS_SIM_LOCAL`: card options, users, energy settings, calendar). Without it the built-in demo data is used (the browser then logs one harmless 404 for this file). Never commit it to a public repository. |
| `tools/make_snapshot.py` | Builds `hass-snapshot.js` from your own HA data. |
| `tools/build_standalone.py` | Embeds everything into one HTML file (for sharing) → by default `sim/dist/` (not tracked). |

## Limits
- The data is **static** (the states at snapshot time). Departure minutes, sun position etc. do not update.
- Only on/off, brightness, thermostat temperature/mode and cover open/close are imitated;
  other service calls are only logged.
- Privacy: external IP addresses and location coordinates are not written to the snapshot. Entity,
  device, area and person names are, so a snapshot of your own home belongs in a private repository only.

## Refreshing the snapshot with your own HA data
Collect five inputs (for example with the HA MCP tools or the WebSocket API), then run the script:
1. **states.json** — with `ha_eval_template`: all entities of every area (`areas()` → `area_entities()`), all
   `light.*` and `person.*`, plus `sun.sun`, your `weather.*` entity and the `quick_bar` sensors.
   Each item: `{entity_id, state, attributes}`.
2. **registry.json** — `{floors:[...], areas:[...]}`: WebSocket `config/floor_registry/list` and
   `config/area_registry/list` (**in HA order**, keep the order).
3. **entities.json** — `config/entity_registry/list_for_display` → `result.entities` (short keys: `ei, di, ai, en, hb, ec, pl`).
4. **devices.json** — `config/device_registry/list` → `[{id, name, name_by_user, area_id, manufacturer, model}]`.
5. **inputs.json** — `{config, forecast_daily, forecast_hourly}`: the card's config from your dashboard and
   `weather.get_forecasts` (daily + hourly, first 24 hours).

```bash
python sim/tools/make_snapshot.py --states states.json --registry registry.json \
  --entities entities.json --devices devices.json --inputs inputs.json --out sim/hass-snapshot.js
```
