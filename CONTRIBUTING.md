# Contributing to Deep Space Dashboard

Thanks for helping! Bug reports, translations, ideas and pull requests are all welcome.

## Quick start
1. Fork the repository and create a branch (`feature/…`, `fix/…`).
2. Open `sim/index.html` in a browser. It runs the real card (`dist/deep-space-dashboard.js`) with a
   made-up demo home, so you do not need a Home Assistant instance for most changes.
3. Make your change, reload the page (`F5`) and check the browser console for errors.
4. Open a pull request against `main` and fill in the template.

## Project layout
| Path | Purpose |
| :--- | :--- |
| `dist/deep-space-dashboard.js` | The card (one file, Shadow DOM web component, no build step). |
| `dist/deep-space-shopping.js` | Product catalog of the shopping list (loaded at runtime). |
| `examples/deep-space-layout.js` | Example floor plan layout (demo home). |
| `sim/` | PC simulation: mock `hass`, demo snapshot, tools. See `sim/README.md`. |

## Rules for code changes
- **English only** in code, comments, commit messages and documentation.
- **Every visible text goes through the i18n dictionary** `DS_I18N` with a key in all four languages
  (`en`, `tr`, `de`, `es`) and is used with `this._t('key', {vars})`. If you cannot translate a language,
  add the English text and mention it in the pull request.
- **No home-specific values** in the code: no entity ids, area ids, user names, locations or URLs of a real
  home. Everything home-specific is a card option with a sensible default or an automatic fallback.
- **Old wall tablets:** the card must run on Chrome 101 WebViews. Newer CSS/JS (e.g. `color-mix()`) only
  inside `@supports` with a plain fallback.
- **Kiosk mode** is handled inside the card; do not add kiosk-mode YAML.
- Open HA's more-info dialog with the `hass-more-info` DOM event (see `_moreInfo`); `hass.fire()` does not exist.
- **Backwards compatibility:** existing card configs must keep working. If you rename an option, keep reading
  the old name. A change that breaks configs needs a new MAJOR version.
- Test every change in `sim/` (both the tablet and the desktop frame, a kiosk user and an admin user).

## Versions and release notes
- Versions follow semver (`MAJOR.MINOR.PATCH`). The version lives in `DS_VERSION` in the card file.
- Add an entry to [WHATS_NEW.md](WHATS_NEW.md) for every user-visible change (*Added* / *Changed* / *Fixed*).
  Maintainers bump the version and publish GitHub releases; HACS users get updates from the releases.

## Credits
In your first pull request, add yourself to [CONTRIBUTORS.md](CONTRIBUTORS.md) and to `DS_CREDITS.contributors`
in the card file (`{ name, role, url }`); the Admin Panel shows them on the *About* tab.

## Privacy
Never commit data of a real home: a snapshot made with `sim/tools/make_snapshot.py` contains your entity,
device, area and person names. Keep it (and `sim/local-overrides.js`) out of pull requests; both are in `.gitignore`.

## Reporting bugs
Use the issue templates. Include your HA version, browser/device, the card config (remove personal data)
and errors from the browser console.

## Themes

A theme is a folder in `dist/themes/` with `theme.json`, `thumb.webp` (480×300) and `preview.webp` (1280×800),
listed in `dist/themes/index.json`. Start from `dist/themes/_template/`, follow `dist/themes/README.md`, make
the images from the demo home of the simulation, run `python sim/tools/build_themes_bundle.py` and open a
pull request. Use your own theme name: no brand names or logos of other products.
