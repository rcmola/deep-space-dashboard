/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║         DEEP SPACE DASHBOARD — Custom Lovelace Card              ║
 * ║         Home Assistant custom card · MIT License                 ║
 * ╠══════════════════════════════════════════════════════════════════╣
 * ║  HOW TO USE                                                      ║
 * ║  After editing this file:                                        ║
 * ║  1. Deploy it to /config/www/deep-space/ (see sim/ to test)      ║
 * ║  2. Bump the Lovelace resource ?v= and hard refresh the browser  ║
 * ║  3. Changes apply immediately, no HA restart needed              ║
 * ╠══════════════════════════════════════════════════════════════════╣
 * ║  WHERE IS THE CARD CONFIG?                                       ║
 * ║  HA → your dashboard → Edit (pencil icon) → ⋮ → Raw config editor║
 * ║  Options: see README.md (most settings: Admin Panel ⚙)           ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */


// ═══════════════════════════════════════════════════════════════════
// SECTION 1: CONSTANTS
// ═══════════════════════════════════════════════════════════════════

// Weekday/month names come from Intl (see _now / _dateStr / _dayLabel); condition labels from DS_I18N (`wx.cond.*`).


// ═══════════════════════════════════════════════════════════════════
// SECTION 1b: UI LANGUAGES (i18n)
// ═══════════════════════════════════════════════════════════════════

/**
 * Supported UI languages → Intl locale used for numbers, dates, weekday/month names and sorting.
 * To add a language: add it here, to DS_LANG_NAMES and to DS_I18N.
 * The language is chosen in the Admin Panel (card config `admin.language`; missing = auto).
 */
const DS_LANGS = { en: 'en-GB', tr: 'tr-TR', de: 'de-DE', es: 'es-ES' };
const DS_LANG_NAMES = { en: 'English', tr: 'Türkçe', de: 'Deutsch', es: 'Español' };
/** Views of the dashboard (03.09): Card, TopView (top-down image) and 3D (isometric render) */
const DS_START_VIEWS = ['card', 'top', 'iso'];
// Screen saver for kiosk users (T9, admin.saver): minutes without a touch until dim / black (0 = never),
// dim brightness 0-255 and the Companion app notify service that sets the tablet brightness
const DS_SAVER_DEFAULTS = { on: true, dim: 10, dark: 30, level: 20, notify: null };
const DS_SAVER_DIM = [0, 2, 5, 10, 15, 20];
const DS_SAVER_DARK = [0, 5, 10, 15, 30, 60];
const DS_SAVER_LEVEL = [5, 13, 20, 38, 64];
const DS_SAVER_BLACK_LEVEL = 1;   // brightness behind the black screen (Companion cannot switch the screen off)

/** View id of an older release ('2d' / '3d' → TopView, '3dplus' → 3D) mapped to the current one; unknown → null */
function dsViewId(v) {
  return { card: 'card', top: 'top', iso: 'iso', '2d': 'top', '3d': 'top', '3dplus': 'iso' }[v] || null;
}

/** Card version (semver, see WHATS_NEW.md). Raise it with every release. */
const DS_VERSION = '1.19.0';

/**
 * Folder URL of this card file (with a trailing /), e.g. /local/deep-space/ or /hacsfiles/deep-space-dashboard/.
 * Files shipped with the card (shopping catalog) are loaded from here. null if it cannot be found.
 * Lovelace loads resources as modules (no document.currentScript), so the resource timing list is used too.
 */
const DS_CARD_BASE = (() => {
  try {
    const src = document.currentScript?.src || performance.getEntriesByType('resource').map(e => e.name)
      .reverse().find(n => /\/deep-space-dashboard\.js(\?|#|$)/.test(n));
    return src ? src.replace(/[?#].*$/, '').replace(/[^/]*$/, '') : null;
  } catch (e) { return null; }
})();

/**
 * Credits shown in Admin Panel -> About (static: the card makes no requests to GitHub).
 * repo: public repository URL ('' = not published yet, the link is hidden).
 * Add yourself to `contributors` in your first pull request (and to CONTRIBUTORS.md).
 */
const DS_CREDITS = {
  repo: 'https://github.com/rcmola/deep-space-dashboard',
  license: 'MIT',
  author: 'rcmola',
  contributors: [
    { name: 'rcmola', role: 'about.roleCreator', url: 'https://github.com/rcmola' },
  ],
};

/**
 * UI strings per language. Keys are English and grouped by area (`admin.*`, ...).
 * A value is a string with `{name}` placeholders, or a function (vars) => string (plurals).
 * A key missing in a language falls back to English, then to the key itself.
 */
const DS_I18N = {
  en: {
    'admin.title': 'Admin Panel',
    'admin.save': 'Save',
    'admin.close': 'Close',
    'admin.discard': 'Discard',
    'admin.changes': v => `${v.n} ${v.n === 1 ? 'change' : 'changes'}`,
    'admin.unsaved': v => `${v.n} unsaved ${v.n === 1 ? 'change' : 'changes'}`,
    'admin.confirmClose': v => `${v.n} unsaved ${v.n === 1 ? 'change' : 'changes'}. Close without saving?`,
    'admin.footer': 'Changes are saved to the dashboard config · admin session only',
    'admin.saving': 'Saving…',
    'admin.saved': '✓ Saved',
    'admin.saveFailed': '⚠ Could not save: {err}',
    'admin.tabMain': 'Editing Main Dashboard',
    'admin.tabDiscovery': '🔎 Device Discovery',
    'admin.language': 'Language',
    'admin.langAuto': 'Auto ({lang})',
    'admin.langHint': 'Auto follows the language of the signed-in HA user. Applies to all screens after saving.',
    'admin.tabTheme': '🎨 Theme',
    'theme.mine': 'Installed themes',
    'theme.github': 'More themes on GitHub',
    'theme.preview': 'Preview',
    'theme.install': 'Install theme',
    'theme.update': 'Update',
    'theme.active': 'Active',
    'theme.installing': 'Installing…',
    'theme.installed': '✓ Installed and active',
    'theme.remove': 'Remove',
    'theme.loading': 'Loading themes…',
    'theme.remoteErr': 'GitHub cannot be reached (offline or blocked). Installed themes keep working.',
    'theme.remoteNone': 'No other themes on GitHub yet.',
    'theme.remoteOff': 'The GitHub list is turned off (themes_remote_url).',
    'theme.noPreview': 'No preview image',
    'theme.hint': 'Install saves the theme at once and applies it on all screens. Themes from GitHub are copied into the dashboard configuration and also work offline. How to make a theme: themes/README.md.',
    'admin.startFloor': 'Start floor',
    'admin.startView': 'Start view',
    'admin.startFloorAuto': 'Auto (first floor)',
    'admin.startViewAuto': 'Auto (last used)',
    'admin.startHint': 'Shown every time the dashboard is loaded (e.g. tablet restart). Switching floor/view stays possible; it is not remembered.',
    'saver.title': 'Screen saver (wall tablet)',
    'saver.hint': 'Only for kiosk users ({users}). Without a touch the brightness drops, later the screen turns black. One tap wakes it (that tap does nothing else) and sets full brightness.',
    'saver.on': 'On',
    'saver.off': 'Off',
    'saver.dim': 'Dim after',
    'saver.dark': 'Black after',
    'saver.level': 'Dim brightness',
    'saver.notify': 'Brightness via Companion app',
    'saver.none': 'None',
    'saver.never': 'Never',
    'saver.min': '{n} min',
    'saver.noNotify': 'Without the Companion app the screen is only darkened (the brightness stays the same).',
    'saver.wake': 'Tap to wake the screen',
    'admin.tabAbout': 'ℹ️ About',
    'admin.tabAuto': '🤖 Automations',
    'about.version': 'Version',
    'about.license': 'License',
    'about.repo': 'Source code',
    'about.repoSoon': 'The public repository will be linked here once it is published.',
    'about.contributors': 'Contributors',
    'about.roleCreator': 'Original concept and design',
    'about.thanks': 'Contributions are welcome: bug reports, translations and pull requests.',
    'about.designedBy': 'Designed by {name}',
    // Weather, clock
    'wx.title': 'Weather',
    'wx.low': 'Low',
    'wx.wind': 'Wind',
    'wx.precip': 'Precip.',
    'wx.period': 'Period',
    'wx.hourly': '24-Hour Forecast',
    'wx.daily': '7-Day Forecast',
    'wx.night': 'Night',
    'wx.today': 'Today',
    'wx.tomorrow': 'Tomorrow',
    'wx.dirs': 'N,NE,E,SE,S,SW,W,NW',
    // Public transport
    'transit.none1h': 'No departures (1 h)',
    'transit.next1h': '1 h →',
    'transit.all': '↑ All departures',
    'transit.min': '{n} min',
    'transit.minAgo': '{n} min ago',
    'transit.noneRange': 'No departures in this time range',
    'transit.range': '−30 min / +2 h',
    'transit.realtime': 'Real-time',
    'transit.scheduled': 'Scheduled',
    'transit.colTime': 'Time',
    'transit.colLine': 'Line',
    'transit.colDest': 'Destination',
    'transit.colPlat': 'Plat.',
    // HA weather conditions (state of the weather entity)
    'wx.cond.sunny': 'Sunny',
    'wx.cond.clear-night': 'Clear night',
    'wx.cond.partlycloudy': 'Partly cloudy',
    'wx.cond.cloudy': 'Cloudy',
    'wx.cond.rainy': 'Rainy',
    'wx.cond.pouring': 'Pouring',
    'wx.cond.lightning': 'Thunderstorm',
    'wx.cond.lightning-rainy': 'Thunderstorm',
    'wx.cond.snowy': 'Snowy',
    'wx.cond.snowy-rainy': 'Sleet',
    'wx.cond.windy': 'Windy',
    'wx.cond.windy-variant': 'Windy',
    'wx.cond.fog': 'Foggy',
    'wx.cond.hail': 'Hail',
    'wx.cond.exceptional': 'Exceptional',
    // Day periods (from the sun position)
    'wx.period.night': 'Night',
    'wx.period.dawn': 'Dawn',
    'wx.period.sunrise': 'Sunrise',
    'wx.period.morning': 'Morning',
    'wx.period.noon': 'Noon',
    'wx.period.afternoon': 'Afternoon',
    'wx.period.sunset': 'Sunset',
    'wx.period.dusk': 'Dusk',
    'wx.period.day': 'Daytime',
    // Moon phases
    'moon.new': 'New Moon',
    'moon.waxingCrescent': 'Waxing Crescent',
    'moon.firstQuarter': 'First Quarter',
    'moon.waxingGibbous': 'Waxing Gibbous',
    'moon.full': 'Full Moon',
    'moon.waningGibbous': 'Waning Gibbous',
    'moon.lastQuarter': 'Last Quarter',
    'moon.waningCrescent': 'Waning Crescent',
    // Entity states
    'state.unavailable': 'Unavailable',
    'state.on': 'On',
    'state.off': 'Off',
    'state.onBrightness': 'On · {pct}%',
    'lc.open': 'Change colour',
    'lc.colors': 'Colours',
    'lc.hue': 'Hue',
    'lc.whites': 'White tones',
    'lc.effects': 'Effects',
    'lc.search': 'Search effects…',
    'lc.noMatch': 'No matching effect',
    'state.open': 'Open',
    'state.closed': 'Closed',
    'state.opening': 'Opening',
    'state.closing': 'Closing',
    'state.heat': 'Heating',
    'state.cool': 'Cooling',
    'state.auto': 'Auto',
    'state.dry': 'Dry',
    'state.fan_only': 'Fan',
    'state.playing': 'Playing',
    'state.paused': 'Paused',
    'state.idle': 'Idle',
    'state.standby': 'Standby',
    'state.locked': 'Locked',
    'state.unlocked': 'Unlocked',
    'state.jammed': 'Jammed',
    'state.cleaning': 'Cleaning',
    'state.docked': 'Docked',
    'state.returning': 'Returning',
    'state.error': 'Error',
    'state.normal': 'Normal',
    'state.ok': 'OK',
    'state.motion': 'Motion',
    'state.noMotion': 'No motion',
    'state.occupied': 'Occupied',
    'state.clear': 'Clear',
    'state.connected': 'Connected',
    'state.disconnected': 'Disconnected',
    'state.low': 'Low',
    'state.problem': 'Problem',
    'state.hot': 'Hot',
    'state.wet': 'Wet',
    'state.smoke': 'Smoke!',
    'state.noSmoke': 'Clear',
    // Floors, rooms, plans
    'floor.unassigned': 'Other Areas',
    'room.noRooms': 'No rooms assigned to this floor',
    'room.selectFloor': 'Select a floor',
    'room.lightsOn': v => `${v.n} ${v.n === 1 ? 'light' : 'lights'} on`,
    'room.devicesOn': '{on}/{total} devices on',
    'room.noControls': 'No controllable devices',
    'clim.current': 'Current',
    'clim.target': 'Target',
    'clim.humidity': 'Humidity',
    'clim.history': 'History (8 h)',
    'clim.histLoading': 'Loading history…',
    'clim.histEmpty': 'No history yet',
    'clim.hAgo': '−{n}h',
    'clim.now': 'Now',
    'room.allSensors': 'All sensors ({n})',
    'plan.on': '{on}/{total} on',
    'plan.noDevices': 'no devices',
    'plan.autoLayout': 'auto layout',
    'plan.back': 'Back',
    'view.card': 'Card',
    'view.top': 'TopView',
    'view.iso': '3D',
    // People, bottom bar
    'person.home': 'Home',
    'person.away': 'Away',
    'bar.kioskShow': 'Show HA menu',
    'bar.kioskHide': 'Back to full screen',
    'bar.kiosk': 'Kiosk control',
    'bar.allLights': 'All Lights',
    'bar.lightsOn': '{n} on',
    'bar.security': 'Security',
    'bar.active': 'Active',
    // Admin Panel: floor tabs
    'admin.vis.auto': '◐ Auto',
    'admin.vis.autoTip': 'No setting: shown on the dashboard (automatic rule), not on the images',
    'admin.vis.show': '● Show',
    'admin.vis.showTip': 'Shown explicitly; a sensor is listed on its device card',
    'admin.vis.hide': '○ Hide',
    'admin.vis.hideTip': 'Hidden on the dashboard',
    'admin.rooms': 'Rooms',
    'admin.devsSensors': 'devices and sensors',
    'admin.pickOnPlan': 'Select on the plan',
    'admin.noDevice': 'Not linked to a device',
    'admin.iconTip': 'Icon and size',
    'admin.icon': '⚙ Icon',
    'admin.showAll': 'Show all',
    'admin.hideAll': 'Hide all',
    'admin.noEntities': 'No entities in this room',
    'admin.layoutLoading': 'Loading layout…',
    'admin.plan': 'Plan',
    'admin.autoPlaceTip': 'Automatically place control devices without a position on this floor and view',
    'admin.autoPlace': 'Auto place',
    'admin.noImage': 'No image for this floor: using the automatic grid plan.',
    'admin.pos2dNote': 'The 2D position is also used in 3D on floors without a render image.',
    'admin.unplaced': 'Not placed ({area})',
    'admin.allPlaced': 'All placed',
    'admin.clickPlan': 'Now click a spot on the plan.',
    'admin.unplace': 'Remove from view',
    'admin.modeDevices': 'Devices',
    'admin.modeRooms': 'Room boundary',
    'admin.roomHint': 'Drag the corners; tap + on an edge to add a corner; tap a corner, then Delete corner.',
    'admin.roomDelPt': 'Delete corner',
    'admin.roomCreate': 'Draw rectangle',
    'admin.img.images': 'Images',
    'admin.img.upload': '⇪ Upload',
    'admin.img.replace': '⇪ Replace',
    'admin.img.imgReset': '↺ Default',
    'admin.img.imgResetTip': 'Back to the image of the layout file (or none)',
    'admin.img.imgNone': 'No image',
    'admin.img.uploading': 'Uploading…',
    'admin.img.uploaded': 'Image uploaded: press Save to keep it',
    'admin.img.uploadFailed': '⚠ Upload failed: {err}',
    'admin.img.imgHint': 'JPEG, PNG or WebP (stored in Home Assistant). Then draw the room boundaries in Rooms mode and place the devices.',
    'admin.roomReset': 'Reset',
    'admin.roomImgOnly': 'Room boundaries can be edited on the image views (TopView / 3D with an image).',
    'admin.roomNone': 'This room has no boundary on this picture yet: Draw rectangle.',
    'admin.autoPlaced': v => `${v.n} ${v.n === 1 ? 'device' : 'devices'} placed automatically`,
    'admin.presetIcons': 'Preset icons',
    'admin.devIcons': 'Device icons',
    'icons.grp.light': 'Lighting',
    'icons.grp.appliance': 'Appliances',
    'icons.grp.climate': 'Climate',
    'icons.grp.electronics': 'Electronics',
    'icons.grp.mobility': 'Mobility',
    'icons.ceiling': 'Ceiling lamp',
    'icons.floorlamp': 'Floor lamp',
    'icons.desklamp': 'Desk lamp',
    'icons.walllamp': 'Wall light',
    'icons.spot': 'Spotlight',
    'icons.ledstrip': 'LED strip',
    'icons.nightlight': 'Night light',
    'icons.washer': 'Washing machine',
    'icons.dryer': 'Tumble dryer',
    'icons.vacuum': 'Robot vacuum',
    'icons.radiator': 'Radiator',
    'icons.vent': 'Ventilation',
    'icons.fan': 'Fan',
    'icons.standfan': 'Pedestal fan',
    'icons.tv': 'TV',
    'icons.computer': 'Computer',
    'icons.tablet': 'Tablet',
    'icons.phone': 'Mobile phone',
    'icons.evcharger': 'EV charger',
    'admin.defaultIcon': 'Default (by entity type)',
    'admin.imageFile': 'Image file (from the img/ folder)',
    'admin.chooseFile': 'Choose file…',
    'admin.fileHint': 'First copy the file to the image folder of the card (option asset_base, default /config/www/deep-space/img/).',
    'admin.size': 'Size',
    'admin.cancel': 'Cancel',
    'admin.ok': 'OK',
    // Admin Panel: main screen layout
    'mm.time': '🕒 Clock',
    'mm.floors': '🏠 Floors',
    'mm.persons': '👥 People',
    'mm.room': 'Room contents',
    'mm.existing': 'Existing area',
    'mm.placeholder': 'Placeholder (empty)',
    'card.weather': 'Weather',
    'card.transport': 'Public transport',
    'card.shopping': 'Shopping list',
    'card.internet': 'Internet',
    'net.online': 'Online',
    'net.offline': 'Offline',
    'net.durDH': '{d} d {h} h',
    'net.durHM': '{h} h {m} min',
    'net.live': 'Current speed',
    'net.down': 'Download',
    'net.up': 'Upload',
    'net.ofLine': '{p}% of {max} Mbit/s',
    'net.details': 'Details',
    'net.conn': 'Connection',
    'net.link': 'Line',
    'net.linkUp': 'Connected',
    'net.linkDown': 'Down',
    'net.uptime': 'Connected for',
    'net.since': 'since {t}',
    'net.maxRate': 'Max. speed',
    'net.rx': 'Received',
    'net.tx': 'Sent',
    'net.restart': 'Last restart',
    'net.cpu': 'CPU temperature',
    'net.fwOk': 'Up to date ({v})',
    'net.fwNew': 'Update available: {v}',
    'card.energy': 'Electricity',
    'en.today': 'Today',
    'en.grid': 'Grid',
    'en.solar': 'Solar',
    'en.battery': 'Battery',
    'en.home': 'Home',
    'en.flow': 'Energy flow today',
    'en.yesterday': 'Yesterday',
    'en.month': 'This month',
    'en.devices': 'Devices',
    'en.sources': 'Grid sources',
    'en.other': 'Other',
    'en.week': 'Last 7 days',
    'en.updated': 'Updated {t}',
    'en.noData': 'No energy data in the HA Energy settings',
    'shop.empty': 'Nothing to buy 🎉',
    'shop.count': '{n} items',
    'shop.loading': 'Loading…',
    'shop.toBuy': '{n} to buy',
    'shop.addPh': 'Add item… (e.g. Milk ×2, Cheese 500 g)',
    'shop.add': 'Add',
    'shop.done': 'Bought ({n})',
    'shop.clear': 'Clear',
    'shop.aCheck': 'Mark as bought',
    'shop.aUndo': 'Back to the list',
    'shop.aDec': 'Less',
    'shop.aInc': 'More',
    'shop.aDel': 'Delete',
    'shop.missing': 'List {e} not found',
    'shop.quick': 'Quick add',
    'shop.back': 'Categories',
    'admin.tabCards': '🧩 Card Layout',
    'admin.tabShop': '🛒 Shopping',
    'se.cats': 'Categories',
    'se.addCat': '+ Category',
    'se.newCat': 'New category',
    'se.reset': 'Back to default',
    'se.resetQ': 'Replace all categories and products with the default list?',
    'se.delCat': 'Delete category',
    'se.delCatQ': 'Delete the category "{name}" with {n} products?',
    'se.items': 'Products ({n})',
    'se.add': 'Add',
    'se.itemPh': 'New product…',
    'se.icon': 'Choose an icon',
    'se.own': 'Or type / paste an emoji:',
    'se.up': 'Move up',
    'se.down': 'Move down',
    'se.delete': 'Delete',
    'se.hint': 'Tap an icon to change it. Names are saved as typed (no translation). Changes apply after Save.',
    'se.edited': 'Edited list',
    'se.deflt': 'Default list',
    'se.empty': 'No products yet.',
    // Calendar card (03.04)
    'card.calendar': 'Calendar',
    'cal.list': 'List', 'cal.d1': '1 Day', 'cal.d3': '3 Days', 'cal.d7': 'Week',
    'cal.today': 'Today',
    'cal.tomorrow': 'Tomorrow',
    'cal.allDay': 'All day',
    'cal.none': 'No events in the next {n} days',
    'cal.loading': 'Loading…',
    'cal.error': 'Calendar could not be loaded',
    'cal.missing': 'No calendar yet: add one in Admin Panel → Card Layout → Calendar',
    'cal.more': '+{n} more',
    'cal.next': 'Next {n} days',
    'cl.settings': 'Settings',
    'cal.set.cals': 'Calendars shown',
    'cal.set.noCals': 'No calendar entity in Home Assistant yet.',
    'cal.set.days': 'Days ahead',
    'cal.set.add': 'Add calendar (iCal link)',
    'cal.set.name': 'Name',
    'cal.set.url': 'Secret iCal address',
    'cal.set.addBtn': 'Add',
    'cal.set.adding': 'Adding…',
    'cal.set.added': 'Added: {e}',
    'cal.set.failed': 'Could not add the calendar: {err}',
    'cal.set.note': 'The link is stored only in Home Assistant (Remote Calendar integration), not in the dashboard config. Read-only.',
    'cal.set.needUrl': 'Enter a name and the iCal address.',
    'cal.err.cannot_connect': 'address not reachable',
    'cal.err.forbidden': 'access denied',
    'cal.err.invalid_ics_file': 'not a valid calendar file',
    'cal.err.already_configured': 'already added',
    'cl.slot': 'Placeholder {n}',
    'cl.cards': 'Cards',
    'cl.drawing': 'Screen',
    'cl.hint': 'Select a card, then tap a placeholder. Tap a filled placeholder to move its card; ✕ removes it.',
    'cl.placed': 'In {slot}',
    'cl.unplaced': 'Not placed',
    'cl.zone.sb': 'Sidebar',
    'cl.zone.bb': 'Bottom bar',
    'cl.noFit': 'This card does not fit here',
    'cl.default': 'Default layout',
    'cl.remove': 'Remove',
    'cl.bbSoon': 'Bottom bar cards are coming soon; the bar still shows the quick_bar items.',
    // Errors
    'err.adminOnly': 'Only an admin can save',
    'err.cardNotFound': 'deep-space-dashboard card not found in the dashboard config',
    // Admin Panel: Device Discovery
    'disc.noArea': 'no area',
    'disc.never': 'not yet',
    'disc.haLink': 'Device page in HA',
    'disc.approve': 'Approve',
    'disc.name': 'Name',
    'disc.area': 'Area',
    'disc.goneInHa': 'no longer in HA',
    'disc.lastScan': 'Last scan: <b>{t}</b> · automatic every night at 00:00',
    'disc.scanTip': '{script} is run',
    'disc.scanMissing': '{script} not found in HA',
    'disc.scanning': '⏳ Scanning…',
    'disc.scanNow': '🔎 Scan now',
    'disc.approveAll': '✓ Approve all',
    'disc.noBaseline': 'No baseline list yet: all {n} devices in HA show as "new". <b>Approve all</b> saves today\'s state as the baseline; after that only new and changed devices are listed.',
    'disc.noChanges': '✓ No changes. The devices in HA match the last approved list.',
    'disc.new': 'New',
    'disc.changed': 'Name / area changed',
    'disc.removed': 'Removed',
    'disc.footer': 'Approved devices drop off the list. Place them in 2D/3D from the floor tab. Service entries and disabled devices are not counted.',
    'disc.approved': '✓ Approved',
    'disc.scanningMsg': '🔎 Scanning… (reloading integrations)',
    'disc.scanDone': '✓ Scan finished',
    'disc.scanFailed': '⚠ Scan failed: {err}',
    'auto.loading': '⏳ Reading the automations from Home Assistant…',
    'auto.none': 'No automations yet. Create them in Home Assistant (Settings → Automations & scenes); they show up here.',
    'auto.summary': '<b>{on}</b> active · <b>{off}</b> disabled',
    'auto.refresh': '↻ Refresh',
    'auto.all': 'All',
    'auto.home': 'Whole home',
    'auto.on': 'Active',
    'auto.off': 'Disabled',
    'auto.unavail': 'Error',
    'auto.lastRun': 'last run {t}',
    'auto.never': 'not run yet',
    'auto.justNow': 'just now',
    'auto.agoMin': '{n} min ago',
    'auto.agoH': '{n} h ago',
    'auto.agoD': '{n} days ago',
    'auto.when': 'When',
    'auto.if': 'Only if',
    'auto.then': 'Does',
    'auto.or': 'or',
    'auto.noDetail': 'The details could not be read (Home Assistant admin rights are needed).',
    'auto.enable': 'Enable',
    'auto.disable': 'Disable',
    'auto.run': '▶ Run now',
    'auto.haLink': 'Edit in HA',
    'auto.ask.off': 'Disable “{name}”?',
    'auto.ask.on': 'Enable “{name}”?',
    'auto.ask.run': 'Run “{name}” now?',
    'auto.askBody.off': 'It will no longer run by itself until you enable it again.',
    'auto.askBody.on': 'It runs by itself again whenever its trigger happens.',
    'auto.askBody.run': 'Its actions run once now; the conditions are skipped.',
    'auto.cancel': 'Cancel',
    'auto.do.off': 'Disable',
    'auto.do.on': 'Enable',
    'auto.do.run': 'Run',
    'auto.done.off': '✓ {name} disabled',
    'auto.done.on': '✓ {name} enabled',
    'auto.done.run': '✓ {name} was run',
    'auto.failed': '⚠ Failed: {err}',
    'auto.footer': 'Read live from Home Assistant; create and edit automations there. To hide one here, give it the label “{label}” in HA.',
    'auto.dH': '{n} h',
    'auto.dMin': '{n} min',
    'auto.dS': '{n} s',
    'auto.s.on': 'on',
    'auto.s.off': 'off',
    'auto.s.home': 'home',
    'auto.s.not_home': 'away',
    'auto.s.open': 'open',
    'auto.s.closed': 'closed',
    'auto.s.playing': 'playing',
    'auto.s.unavailable': 'unavailable',
    'auto.t.sunset': 'At sunset',
    'auto.t.sunrise': 'At sunrise',
    'auto.t.sunsetAfter': '{d} after sunset',
    'auto.t.sunsetBefore': '{d} before sunset',
    'auto.t.sunriseAfter': '{d} after sunrise',
    'auto.t.sunriseBefore': '{d} before sunrise',
    'auto.t.time': 'Every day at {t}',
    'auto.t.pattern': 'Repeatedly ({p})',
    'auto.t.on': '{e} turns on',
    'auto.t.off': '{e} turns off',
    'auto.t.to': '{e} becomes {s}',
    'auto.t.change': '{e} changes',
    'auto.t.above': '{e} rises above {v}',
    'auto.t.below': '{e} drops below {v}',
    'auto.t.between': '{e} is between {a} and {b}',
    'auto.t.for': ' for {d}',
    'auto.t.start': 'Home Assistant starts',
    'auto.t.stop': 'Home Assistant shuts down',
    'auto.t.zoneEnter': '{e} arrives at {z}',
    'auto.t.zoneLeave': '{e} leaves {z}',
    'auto.t.device': '{e}: {x}',
    'auto.t.template': 'A template becomes true',
    'auto.t.event': 'Event “{x}”',
    'auto.t.webhook': 'A webhook is called',
    'auto.t.other': '{x}',
    'auto.c.state': '{e} is {s}',
    'auto.c.above': '{e} is above {v}',
    'auto.c.below': '{e} is below {v}',
    'auto.c.between': '{e} is between {a} and {b}',
    'auto.c.after_sunset': 'after sunset',
    'auto.c.before_sunset': 'before sunset',
    'auto.c.after_sunrise': 'after sunrise',
    'auto.c.before_sunrise': 'before sunrise',
    'auto.c.after': 'after {t}',
    'auto.c.before': 'before {t}',
    'auto.c.or': 'one of: {x}',
    'auto.c.not': 'not: {x}',
    'auto.c.zone': '{e} is in {z}',
    'auto.c.template': 'a template condition',
    'auto.a.on': '{e} on',
    'auto.a.onB': '{e} on at {b}%',
    'auto.a.off': '{e} off',
    'auto.a.toggle': '{e} toggled',
    'auto.a.scene': 'Scene {e}',
    'auto.a.script': 'Script {e} runs',
    'auto.a.notify': 'Sends a notification',
    'auto.a.temp': '{e} set to {v}°',
    'auto.a.open': '{e} opens',
    'auto.a.close': '{e} closes',
    'auto.a.fan': '{e} at {v}%',
    'auto.a.delay': 'waits {d}',
    'auto.a.wait': 'waits for something to happen',
    'auto.a.device': '{e}: {x}',
    'auto.a.call': '{svc}: {e}',
    'auto.a.svc': '{svc}',
  },
  tr: {
    'admin.title': 'Admin Paneli',
    'admin.save': 'Kaydet',
    'admin.close': 'Kapat',
    'admin.discard': 'Vazgeç',
    'admin.changes': '{n} değişiklik',
    'admin.unsaved': '{n} kaydedilmemiş değişiklik',
    'admin.confirmClose': '{n} kaydedilmemiş değişiklik var. Kaydetmeden kapatılsın mı?',
    'admin.footer': 'Değişiklikler dashboard ayarına kaydedilir · yalnızca admin oturumu',
    'admin.saving': 'Kaydediliyor…',
    'admin.saved': '✓ Kaydedildi',
    'admin.saveFailed': '⚠ Kaydedilemedi: {err}',
    'admin.tabMain': 'Ana Ekran Düzeni',
    'admin.tabDiscovery': '🔎 Cihaz Keşfi',
    'admin.language': 'Dil',
    'admin.langAuto': 'Otomatik ({lang})',
    'admin.langHint': 'Otomatik, oturum açan HA kullanıcısının dilini kullanır. Kaydedince tüm ekranlarda geçerli olur.',
    'admin.tabTheme': '🎨 Tema',
    'theme.mine': 'Yüklü temalar',
    'theme.github': 'GitHub’daki diğer temalar',
    'theme.preview': 'Önizle',
    'theme.install': 'Temayı yükle',
    'theme.update': 'Güncelle',
    'theme.active': 'Etkin',
    'theme.installing': 'Yükleniyor…',
    'theme.installed': '✓ Yüklendi ve etkin',
    'theme.remove': 'Kaldır',
    'theme.loading': 'Temalar yükleniyor…',
    'theme.remoteErr': 'GitHub’a ulaşılamıyor (çevrimdışı ya da engelli). Yüklü temalar çalışmaya devam eder.',
    'theme.remoteNone': 'GitHub’da henüz başka tema yok.',
    'theme.remoteOff': 'GitHub listesi kapalı (themes_remote_url).',
    'theme.noPreview': 'Önizleme resmi yok',
    'theme.hint': 'Yükle, temayı hemen kaydeder ve tüm ekranlarda uygular. GitHub’dan gelen temalar dashboard ayarına kopyalanır, internetsiz de çalışır. Tema nasıl yapılır: themes/README.md.',
    'admin.startFloor': 'Açılış katı',
    'admin.startView': 'Açılış görünümü',
    'admin.startFloorAuto': 'Otomatik (ilk kat)',
    'admin.startViewAuto': 'Otomatik (son kullanılan)',
    'admin.startHint': 'Dashboard her yüklendiğinde (ör. tablet yeniden başlayınca) bu kat ve görünüm açılır. Kat/görünüm değiştirilebilir, ama hatırlanmaz.',
    'saver.title': 'Ekran koruyucu (duvar tableti)',
    'saver.hint': 'Yalnızca kiosk kullanıcılarında ({users}). Dokunulmazsa parlaklık düşer, sonra ekran kararır. Tek dokunuş açar (bu dokunuş başka bir şey yapmaz) ve parlaklığı %100 yapar.',
    'saver.on': 'Açık',
    'saver.off': 'Kapalı',
    'saver.dim': 'Kısma',
    'saver.dark': 'Karartma',
    'saver.level': 'Kısık parlaklık',
    'saver.notify': 'Companion uygulamasıyla parlaklık',
    'saver.none': 'Yok',
    'saver.never': 'Hiç',
    'saver.min': '{n} dk',
    'saver.noNotify': 'Companion uygulaması seçilmezse ekran yalnızca karartılır (parlaklık değişmez).',
    'saver.wake': 'Ekranı açmak için dokun',
    'admin.tabAbout': 'ℹ️ Hakkında',
    'admin.tabAuto': '🤖 Otomasyonlar',
    'about.version': 'Sürüm',
    'about.license': 'Lisans',
    'about.repo': 'Kaynak kod',
    'about.repoSoon': 'Public repo yayınlanınca bağlantısı burada görünecek.',
    'about.contributors': 'Katkıda bulunanlar',
    'about.roleCreator': 'İlk fikir ve tasarım',
    'about.thanks': 'Katkılara açığız: hata bildirimi, çeviri ve pull request.',
    'about.designedBy': 'Tasarım: {name}',
    // Weather, clock
    'wx.title': 'Hava Durumu',
    'wx.low': 'En Düşük',
    'wx.wind': 'Rüzgar',
    'wx.precip': 'Yağış',
    'wx.period': 'Dönem',
    'wx.hourly': '24 Saatlik Tahmin',
    'wx.daily': '7 Günlük Tahmin',
    'wx.night': 'Gece',
    'wx.today': 'Bugün',
    'wx.tomorrow': 'Yarın',
    'wx.dirs': 'K,KD,D,GD,G,GB,B,KB',
    // Public transport
    'transit.none1h': 'Sefer yok (1 saat)',
    'transit.next1h': '1 saat →',
    'transit.all': '↑ Tüm seferler',
    'transit.min': '{n} dk',
    'transit.minAgo': '{n} dk önce',
    'transit.noneRange': 'Bu aralıkta sefer yok',
    'transit.range': '−30 dk / +2 saat',
    'transit.realtime': 'Gerçek zamanlı',
    'transit.scheduled': 'Tarifeli',
    'transit.colTime': 'Saat',
    'transit.colLine': 'Hat',
    'transit.colDest': 'Hedef',
    'transit.colPlat': 'Per.',
    // HA weather conditions (state of the weather entity)
    'wx.cond.sunny': 'Güneşli',
    'wx.cond.clear-night': 'Açık gece',
    'wx.cond.partlycloudy': 'Parçalı bulutlu',
    'wx.cond.cloudy': 'Bulutlu',
    'wx.cond.rainy': 'Yağmurlu',
    'wx.cond.pouring': 'Sağanak',
    'wx.cond.lightning': 'Fırtınalı',
    'wx.cond.lightning-rainy': 'Fırtınalı',
    'wx.cond.snowy': 'Karlı',
    'wx.cond.snowy-rainy': 'Karla karışık',
    'wx.cond.windy': 'Rüzgarlı',
    'wx.cond.windy-variant': 'Rüzgarlı',
    'wx.cond.fog': 'Sisli',
    'wx.cond.hail': 'Dolu',
    'wx.cond.exceptional': 'Olağanüstü',
    // Day periods (from the sun position)
    'wx.period.night': 'Gece',
    'wx.period.dawn': 'Şafak',
    'wx.period.sunrise': 'Gün Doğumu',
    'wx.period.morning': 'Sabah',
    'wx.period.noon': 'Öğlen',
    'wx.period.afternoon': 'Öğleden Sonra',
    'wx.period.sunset': 'Gün Batımı',
    'wx.period.dusk': 'Alacakaranlık',
    'wx.period.day': 'Gündüz',
    // Moon phases
    'moon.new': 'Yeni Ay',
    'moon.waxingCrescent': 'Hilal',
    'moon.firstQuarter': 'İlk Dördün',
    'moon.waxingGibbous': 'Şişen Ay',
    'moon.full': 'Dolunay',
    'moon.waningGibbous': 'Azalan Ay',
    'moon.lastQuarter': 'Son Dördün',
    'moon.waningCrescent': 'Hilal',
    // Entity states
    'state.unavailable': 'Ulaşılamıyor',
    'state.on': 'Açık',
    'state.off': 'Kapalı',
    'state.onBrightness': 'Açık · {pct}%',
    'lc.open': 'Rengi değiştir',
    'lc.colors': 'Renkler',
    'lc.hue': 'Renk tonu',
    'lc.whites': 'Beyaz tonları',
    'lc.effects': 'Efektler',
    'lc.search': 'Efekt ara…',
    'lc.noMatch': 'Eşleşen efekt yok',
    'state.open': 'Açık',
    'state.closed': 'Kapalı',
    'state.opening': 'Açılıyor',
    'state.closing': 'Kapanıyor',
    'state.heat': 'Isıtma',
    'state.cool': 'Soğutma',
    'state.auto': 'Otomatik',
    'state.dry': 'Kurutma',
    'state.fan_only': 'Fan',
    'state.playing': 'Oynatılıyor',
    'state.paused': 'Duraklatıldı',
    'state.idle': 'Boşta',
    'state.standby': 'Bekleme',
    'state.locked': 'Kilitli',
    'state.unlocked': 'Açık',
    'state.jammed': 'Sıkıştı',
    'state.cleaning': 'Temizliyor',
    'state.docked': 'İstasyonda',
    'state.returning': 'Dönüyor',
    'state.error': 'Hata',
    'state.normal': 'Normal',
    'state.ok': 'Normal',
    'state.motion': 'Hareket var',
    'state.noMotion': 'Hareket yok',
    'state.occupied': 'Dolu',
    'state.clear': 'Boş',
    'state.connected': 'Bağlı',
    'state.disconnected': 'Bağlı değil',
    'state.low': 'Düşük',
    'state.problem': 'Sorun var',
    'state.hot': 'Isınıyor',
    'state.wet': 'Islak',
    'state.smoke': 'Duman!',
    'state.noSmoke': 'Temiz',
    // Floors, rooms, plans
    'floor.unassigned': 'Diğer Alanlar',
    'room.noRooms': 'Bu kata atanmış oda yok',
    'room.selectFloor': 'Kat seçin',
    'room.lightsOn': 'Şu an {n} ışık açık',
    'room.devicesOn': '{on}/{total} cihaz açık',
    'room.noControls': 'Kontrol edilebilir cihaz yok',
    'clim.current': 'Mevcut',
    'clim.target': 'Hedef',
    'clim.humidity': 'Nem',
    'clim.history': 'Geçmiş (8 sa)',
    'clim.histLoading': 'Geçmiş yükleniyor…',
    'clim.histEmpty': 'Henüz geçmiş yok',
    'clim.hAgo': '−{n} sa',
    'clim.now': 'Şimdi',
    'room.allSensors': 'Tüm sensörler ({n})',
    'plan.on': '{on}/{total} açık',
    'plan.noDevices': 'cihaz yok',
    'plan.autoLayout': 'otomatik yerleşim',
    'plan.back': 'Geri',
    'view.card': 'Card',
    'view.top': 'TopView',
    'view.iso': '3D',
    // People, bottom bar
    'person.home': 'Evde',
    'person.away': 'Dışarıda',
    'bar.kioskShow': 'HA menüsünü göster',
    'bar.kioskHide': 'Tam ekrana dön',
    'bar.kiosk': 'Kiosk kontrolü',
    'bar.allLights': 'Tüm Işıklar',
    'bar.lightsOn': '{n} açık',
    'bar.security': 'Güvenlik',
    'bar.active': 'Aktif',
    // Admin Panel: floor tabs
    'admin.vis.auto': '◐ Oto',
    'admin.vis.autoTip': 'Kayıt yok: dashboard\'da görünür (otomatik kural); görsellerde görünmez',
    'admin.vis.show': '● Göster',
    'admin.vis.showTip': 'Açıkça gösteriliyor; sensörse cihaz kartında listelenir',
    'admin.vis.hide': '○ Gizle',
    'admin.vis.hideTip': 'Dashboard\'da gizli',
    'admin.rooms': 'Odalar',
    'admin.devsSensors': 'cihazlar ve sensörler',
    'admin.pickOnPlan': 'Plan üzerinde seç',
    'admin.noDevice': 'Cihaza bağlı olmayan',
    'admin.iconTip': 'İkon ve büyüklük',
    'admin.icon': '⚙ İkon',
    'admin.showAll': 'Tümünü göster',
    'admin.hideAll': 'Tümünü gizle',
    'admin.noEntities': 'Bu odada varlık yok',
    'admin.layoutLoading': 'Yerleşim yükleniyor…',
    'admin.plan': 'Plan',
    'admin.autoPlaceTip': 'Konumu olmayan kontrol cihazlarını bu kat ve görünümde otomatik yerleştir',
    'admin.autoPlace': 'Otomatik yerleştir',
    'admin.noImage': 'Bu kat için görsel yok: otomatik ızgara planı kullanılıyor.',
    'admin.pos2dNote': '2D konumu, render görseli olmayan katlarda 3D\'de de kullanılır.',
    'admin.unplaced': 'Yerleştirilmemiş ({area})',
    'admin.allPlaced': 'Hepsi yerleştirildi',
    'admin.clickPlan': 'Şimdi plan üzerinde bir yere tıkla.',
    'admin.unplace': 'Görünümden kaldır',
    'admin.modeDevices': 'Cihazlar',
    'admin.modeRooms': 'Oda sınırı',
    'admin.roomHint': 'Köşeleri sürükleyin; kenardaki + ile köşe ekleyin; bir köşeye dokunup Köşeyi sil.',
    'admin.roomDelPt': 'Köşeyi sil',
    'admin.roomCreate': 'Dikdörtgen çiz',
    'admin.img.images': 'Görseller',
    'admin.img.upload': '⇪ Yükle',
    'admin.img.replace': '⇪ Değiştir',
    'admin.img.imgReset': '↺ Varsayılan',
    'admin.img.imgResetTip': 'Yerleşim dosyasındaki görsele dön (yoksa görselsiz)',
    'admin.img.imgNone': 'Görsel yok',
    'admin.img.uploading': 'Yükleniyor…',
    'admin.img.uploaded': 'Görsel yüklendi: kalıcı olması için Kaydet',
    'admin.img.uploadFailed': '⚠ Yüklenemedi: {err}',
    'admin.img.imgHint': 'JPEG, PNG veya WebP (Home Assistant\'ta saklanır). Sonra Odalar modunda oda sınırlarını çiz ve cihazları yerleştir.',
    'admin.roomReset': 'Sıfırla',
    'admin.roomImgOnly': 'Oda sınırları görselli görünümlerde düzenlenir (görseli olan TopView / 3D).',
    'admin.roomNone': 'Bu odanın bu görselde henüz sınırı yok: Dikdörtgen çiz.',
    'admin.autoPlaced': '{n} cihaz otomatik yerleştirildi',
    'admin.presetIcons': 'Hazır ikonlar',
    'admin.devIcons': 'Cihaz ikonları',
    'icons.grp.light': 'Aydınlatma',
    'icons.grp.appliance': 'Beyaz eşya',
    'icons.grp.climate': 'İklim',
    'icons.grp.electronics': 'Elektronik',
    'icons.grp.mobility': 'Mobilite',
    'icons.ceiling': 'Tavan lambası',
    'icons.floorlamp': 'Ayaklı lamba',
    'icons.desklamp': 'Masaüstü lambası',
    'icons.walllamp': 'Duvar aydınlatma lambası',
    'icons.spot': 'Spot lamba',
    'icons.ledstrip': 'LED şerit',
    'icons.nightlight': 'Gece lambası',
    'icons.washer': 'Çamaşır makinesi',
    'icons.dryer': 'Kurutma makinesi',
    'icons.vacuum': 'Robot süpürge',
    'icons.radiator': 'Kalorifer',
    'icons.vent': 'Havalandırma',
    'icons.fan': 'Fan',
    'icons.standfan': 'Vantilatör',
    'icons.tv': 'TV',
    'icons.computer': 'Bilgisayar',
    'icons.tablet': 'Tablet',
    'icons.phone': 'Cep telefonu',
    'icons.evcharger': 'e-Auto şarjı',
    'admin.defaultIcon': 'Varsayılan (varlık türüne göre)',
    'admin.imageFile': 'Görsel dosyası (img/ klasöründen)',
    'admin.chooseFile': 'Dosya seç…',
    'admin.fileHint': 'Dosyayı önce kartın görsel klasörüne kopyala (asset_base seçeneği, varsayılan /config/www/deep-space/img/).',
    'admin.size': 'Büyüklük',
    'admin.cancel': 'İptal',
    'admin.ok': 'Tamam',
    // Admin Panel: main screen layout
    'mm.time': '🕒 Saat',
    'mm.floors': '🏠 Katlar',
    'mm.persons': '👥 Kişiler',
    'mm.room': 'Oda içerikleri',
    'mm.existing': 'Mevcut alan',
    'mm.placeholder': 'Yer tutucu (boş)',
    'card.weather': 'Hava durumu',
    'card.transport': 'Toplu taşıma',
    'card.shopping': 'Alışveriş listesi',
    'card.internet': 'İnternet',
    'net.online': 'Çevrimiçi',
    'net.offline': 'Bağlantı yok',
    'net.durDH': '{d} g {h} sa',
    'net.durHM': '{h} sa {m} dk',
    'net.live': 'Anlık hız',
    'net.down': 'İndirme',
    'net.up': 'Yükleme',
    'net.ofLine': '{max} Mbit/s hattın %{p} kadarı',
    'net.details': 'Ayrıntılar',
    'net.conn': 'Bağlantı',
    'net.link': 'Hat',
    'net.linkUp': 'Bağlı',
    'net.linkDown': 'Kopuk',
    'net.uptime': 'Bağlantı süresi',
    'net.since': '{t} tarihinden beri',
    'net.maxRate': 'Azami hız',
    'net.rx': 'Alınan',
    'net.tx': 'Gönderilen',
    'net.restart': 'Son yeniden başlatma',
    'net.cpu': 'CPU sıcaklığı',
    'net.fwOk': 'Güncel ({v})',
    'net.fwNew': 'Güncelleme var: {v}',
    'card.energy': 'Elektrik',
    'en.today': 'Bugün',
    'en.grid': 'Şebeke',
    'en.solar': 'Güneş',
    'en.battery': 'Batarya',
    'en.home': 'Ev',
    'en.flow': 'Bugünkü enerji akışı',
    'en.yesterday': 'Dün',
    'en.month': 'Bu ay',
    'en.devices': 'Cihazlar',
    'en.sources': 'Şebeke kaynakları',
    'en.other': 'Diğer',
    'en.week': 'Son 7 gün',
    'en.updated': 'Güncelleme {t}',
    'en.noData': 'HA Energy ayarlarında veri yok',
    'shop.empty': 'Alınacak bir şey yok 🎉',
    'shop.count': '{n} ürün',
    'shop.loading': 'Yükleniyor…',
    'shop.toBuy': '{n} ürün alınacak',
    'shop.addPh': 'Ürün ekle… (ör. Süt ×2, Peynir 500 g)',
    'shop.add': 'Ekle',
    'shop.done': 'Alınanlar ({n})',
    'shop.clear': 'Temizle',
    'shop.aCheck': 'Alındı olarak işaretle',
    'shop.aUndo': 'Listeye geri al',
    'shop.aDec': 'Azalt',
    'shop.aInc': 'Artır',
    'shop.aDel': 'Sil',
    'shop.missing': '{e} listesi bulunamadı',
    'shop.quick': 'Hızlı ekle',
    'shop.back': 'Kategoriler',
    'admin.tabCards': '🧩 Kart Yerleşimi',
    'admin.tabShop': '🛒 Alışveriş',
    'se.cats': 'Kategoriler',
    'se.addCat': '+ Kategori',
    'se.newCat': 'Yeni kategori',
    'se.reset': 'Varsayılana dön',
    'se.resetQ': 'Tüm kategoriler ve ürünler varsayılan listeyle değiştirilsin mi?',
    'se.delCat': 'Kategoriyi sil',
    'se.delCatQ': '"{name}" kategorisi {n} ürünüyle silinsin mi?',
    'se.items': 'Ürünler ({n})',
    'se.add': 'Ekle',
    'se.itemPh': 'Yeni ürün…',
    'se.icon': 'İkon seç',
    'se.own': 'Ya da bir emoji yaz / yapıştır:',
    'se.up': 'Yukarı taşı',
    'se.down': 'Aşağı taşı',
    'se.delete': 'Sil',
    'se.hint': 'Değiştirmek için ikona dokun. Adlar yazıldığı gibi kaydedilir (çeviri yok). Değişiklikler Kaydet ile geçerli olur.',
    'se.edited': 'Düzenlenmiş liste',
    'se.deflt': 'Varsayılan liste',
    'se.empty': 'Henüz ürün yok.',
    // Calendar card (03.04)
    'card.calendar': 'Takvim',
    'cal.list': 'Liste', 'cal.d1': '1 Gün', 'cal.d3': '3 Gün', 'cal.d7': 'Hafta',
    'cal.today': 'Bugün',
    'cal.tomorrow': 'Yarın',
    'cal.allDay': 'Tüm gün',
    'cal.none': 'Önümüzdeki {n} günde etkinlik yok',
    'cal.loading': 'Yükleniyor…',
    'cal.error': 'Takvim yüklenemedi',
    'cal.missing': 'Henüz takvim yok: Admin Paneli → Kart Yerleşimi → Takvim\'den ekleyin',
    'cal.more': '+{n} etkinlik daha',
    'cal.next': 'Önümüzdeki {n} gün',
    'cl.settings': 'Ayarlar',
    'cal.set.cals': 'Gösterilen takvimler',
    'cal.set.noCals': 'Home Assistant\'ta henüz takvim varlığı yok.',
    'cal.set.days': 'Kaç gün ileri',
    'cal.set.add': 'Takvim ekle (iCal bağlantısı)',
    'cal.set.name': 'Ad',
    'cal.set.url': 'Gizli iCal adresi',
    'cal.set.addBtn': 'Ekle',
    'cal.set.adding': 'Ekleniyor…',
    'cal.set.added': 'Eklendi: {e}',
    'cal.set.failed': 'Takvim eklenemedi: {err}',
    'cal.set.note': 'Bağlantı yalnızca Home Assistant\'ta (Remote Calendar entegrasyonu) saklanır, dashboard ayarına yazılmaz. Salt okunur.',
    'cal.set.needUrl': 'Bir ad ve iCal adresini girin.',
    'cal.err.cannot_connect': 'adrese ulaşılamadı',
    'cal.err.forbidden': 'erişim reddedildi',
    'cal.err.invalid_ics_file': 'geçerli bir takvim dosyası değil',
    'cal.err.already_configured': 'zaten ekli',
    'cl.slot': 'Yer tutucu {n}',
    'cl.cards': 'Kartlar',
    'cl.drawing': 'Ekran',
    'cl.hint': 'Bir kart seç, sonra bir yer tutucuya dokun. Dolu bir yere dokunursan kartı taşırsın; ✕ kartı kaldırır.',
    'cl.placed': 'Yeri: {slot}',
    'cl.unplaced': 'Yerleştirilmedi',
    'cl.zone.sb': 'Sol kolon',
    'cl.zone.bb': 'Alt bar',
    'cl.noFit': 'Bu kart buraya sığmaz',
    'cl.default': 'Varsayılan düzen',
    'cl.remove': 'Kaldır',
    'cl.bbSoon': 'Alt bar kartları yakında; bar şimdilik quick_bar öğelerini gösterir.',
    // Errors
    'err.adminOnly': 'Yalnızca admin kaydedebilir',
    'err.cardNotFound': 'Dashboard config içinde deep-space-dashboard kartı bulunamadı',
    // Admin Panel: Device Discovery
    'disc.noArea': 'alan yok',
    'disc.never': 'henüz yok',
    'disc.haLink': 'HA\'da cihaz sayfası',
    'disc.approve': 'Onayla',
    'disc.name': 'Ad',
    'disc.area': 'Alan',
    'disc.goneInHa': 'HA\'da artık yok',
    'disc.lastScan': 'Son tarama: <b>{t}</b> · her gece 00:00 otomatik',
    'disc.scanTip': '{script} çalıştırılır',
    'disc.scanMissing': '{script} HA\'da bulunamadı',
    'disc.scanning': '⏳ Taranıyor…',
    'disc.scanNow': '🔎 Şimdi tara',
    'disc.approveAll': '✓ Tümünü onayla',
    'disc.noBaseline': 'Henüz başlangıç listesi yok: HA\'daki {n} cihazın hepsi "yeni" görünüyor. <b>Tümünü onayla</b> ile bugünkü durumu başlangıç olarak kaydet; sonra yalnızca yeni ve değişen cihazlar listelenir.',
    'disc.noChanges': '✓ Değişiklik yok. HA\'daki cihazlar son onaylanan listeyle aynı.',
    'disc.new': 'Yeni',
    'disc.changed': 'Adı / alanı değişen',
    'disc.removed': 'Kaybolan',
    'disc.footer': 'Onaylanan cihaz listeden düşer. 2D/3D konumunu kat sekmesinden yerleştir. Servis kayıtları ve devre dışı cihazlar sayılmaz.',
    'disc.approved': '✓ Onaylandı',
    'disc.scanningMsg': '🔎 Taranıyor… (entegrasyonlar yeniden yükleniyor)',
    'disc.scanDone': '✓ Tarama bitti',
    'disc.scanFailed': '⚠ Tarama başarısız: {err}',
    'auto.loading': '⏳ Otomasyonlar Home Assistant\'tan okunuyor…',
    'auto.none': 'Henüz otomasyon yok. Home Assistant\'ta oluştur (Ayarlar → Otomasyonlar ve sahneler); burada görünür.',
    'auto.summary': '<b>{on}</b> etkin · <b>{off}</b> devre dışı',
    'auto.refresh': '↻ Yenile',
    'auto.all': 'Tümü',
    'auto.home': 'Tüm ev',
    'auto.on': 'Etkin',
    'auto.off': 'Devre dışı',
    'auto.unavail': 'Hata',
    'auto.lastRun': 'son çalışma {t}',
    'auto.never': 'henüz çalışmadı',
    'auto.justNow': 'az önce',
    'auto.agoMin': '{n} dk önce',
    'auto.agoH': '{n} sa önce',
    'auto.agoD': '{n} gün önce',
    'auto.when': 'Ne zaman',
    'auto.if': 'Şu durumda',
    'auto.then': 'Ne yapar',
    'auto.or': 'veya',
    'auto.noDetail': 'Ayrıntılar okunamadı (Home Assistant yönetici yetkisi gerekir).',
    'auto.enable': 'Etkinleştir',
    'auto.disable': 'Devre dışı bırak',
    'auto.run': '▶ Şimdi çalıştır',
    'auto.haLink': 'HA\'da düzenle',
    'auto.ask.off': '“{name}” devre dışı bırakılsın mı?',
    'auto.ask.on': '“{name}” etkinleştirilsin mi?',
    'auto.ask.run': '“{name}” şimdi çalıştırılsın mı?',
    'auto.askBody.off': 'Yeniden etkinleştirene kadar kendiliğinden çalışmaz.',
    'auto.askBody.on': 'Tetikleyicisi gerçekleştiğinde yine kendiliğinden çalışır.',
    'auto.askBody.run': 'İşlemleri şimdi bir kez yapılır; koşullar atlanır.',
    'auto.cancel': 'Vazgeç',
    'auto.do.off': 'Devre dışı bırak',
    'auto.do.on': 'Etkinleştir',
    'auto.do.run': 'Çalıştır',
    'auto.done.off': '✓ {name} devre dışı',
    'auto.done.on': '✓ {name} etkin',
    'auto.done.run': '✓ {name} çalıştırıldı',
    'auto.failed': '⚠ Başarısız: {err}',
    'auto.footer': 'Home Assistant\'tan canlı okunur; otomasyonlar orada oluşturulur ve düzenlenir. Birini burada gizlemek için HA\'da “{label}” etiketini ver.',
    'auto.dH': '{n} sa',
    'auto.dMin': '{n} dk',
    'auto.dS': '{n} sn',
    'auto.s.on': 'açık',
    'auto.s.off': 'kapalı',
    'auto.s.home': 'evde',
    'auto.s.not_home': 'dışarıda',
    'auto.s.open': 'açık',
    'auto.s.closed': 'kapalı',
    'auto.s.playing': 'oynatıyor',
    'auto.s.unavailable': 'ulaşılamıyor',
    'auto.t.sunset': 'Güneş batınca',
    'auto.t.sunrise': 'Güneş doğunca',
    'auto.t.sunsetAfter': 'Güneş battıktan {d} sonra',
    'auto.t.sunsetBefore': 'Güneş batmadan {d} önce',
    'auto.t.sunriseAfter': 'Güneş doğduktan {d} sonra',
    'auto.t.sunriseBefore': 'Güneş doğmadan {d} önce',
    'auto.t.time': 'Her gün {t}',
    'auto.t.pattern': 'Düzenli aralıkla ({p})',
    'auto.t.on': '{e} açılınca',
    'auto.t.off': '{e} kapanınca',
    'auto.t.to': '{e} “{s}” olunca',
    'auto.t.change': '{e} değişince',
    'auto.t.above': '{e} {v} üstüne çıkınca',
    'auto.t.below': '{e} {v} altına düşünce',
    'auto.t.between': '{e} {a} ile {b} arasındayken',
    'auto.t.for': ' ({d} boyunca)',
    'auto.t.start': 'Home Assistant başlayınca',
    'auto.t.stop': 'Home Assistant kapanırken',
    'auto.t.zoneEnter': '{e} {z} bölgesine gelince',
    'auto.t.zoneLeave': '{e} {z} bölgesinden ayrılınca',
    'auto.t.device': '{e}: {x}',
    'auto.t.template': 'Bir şablon doğru olunca',
    'auto.t.event': '“{x}” olayı',
    'auto.t.webhook': 'Webhook çağrılınca',
    'auto.c.state': '{e} {s}',
    'auto.c.above': '{e} {v} üstündeyse',
    'auto.c.below': '{e} {v} altındaysa',
    'auto.c.between': '{e} {a} ile {b} arasındaysa',
    'auto.c.after_sunset': 'güneş battıktan sonra',
    'auto.c.before_sunset': 'güneş batmadan önce',
    'auto.c.after_sunrise': 'güneş doğduktan sonra',
    'auto.c.before_sunrise': 'güneş doğmadan önce',
    'auto.c.after': '{t}\'den sonra',
    'auto.c.before': '{t}\'den önce',
    'auto.c.or': 'şunlardan biri: {x}',
    'auto.c.not': 'şu değilse: {x}',
    'auto.c.zone': '{e} {z} bölgesindeyse',
    'auto.c.template': 'bir şablon koşulu',
    'auto.a.on': '{e} açılır',
    'auto.a.onB': '{e} %{b} parlaklıkla açılır',
    'auto.a.off': '{e} kapanır',
    'auto.a.toggle': '{e} aç/kapa',
    'auto.a.scene': '{e} sahnesi',
    'auto.a.script': '{e} scripti çalışır',
    'auto.a.notify': 'Bildirim gönderir',
    'auto.a.temp': '{e} {v}° yapılır',
    'auto.a.open': '{e} açılır',
    'auto.a.close': '{e} kapanır',
    'auto.a.fan': '{e} %{v}',
    'auto.a.delay': '{d} bekler',
    'auto.a.wait': 'bir şeyin olmasını bekler',
    'auto.a.device': '{e}: {x}',
  },
  de: {
    'admin.title': 'Admin-Bereich',
    'admin.save': 'Speichern',
    'admin.close': 'Schließen',
    'admin.discard': 'Verwerfen',
    'admin.changes': v => `${v.n} ${v.n === 1 ? 'Änderung' : 'Änderungen'}`,
    'admin.unsaved': v => `${v.n} ungespeicherte ${v.n === 1 ? 'Änderung' : 'Änderungen'}`,
    'admin.confirmClose': v => `${v.n} ungespeicherte ${v.n === 1 ? 'Änderung' : 'Änderungen'}. Ohne Speichern schließen?`,
    'admin.footer': 'Änderungen werden in der Dashboard-Konfiguration gespeichert · nur Admin-Sitzung',
    'admin.saving': 'Wird gespeichert…',
    'admin.saved': '✓ Gespeichert',
    'admin.saveFailed': '⚠ Speichern fehlgeschlagen: {err}',
    'admin.tabMain': 'Hauptansicht bearbeiten',
    'admin.tabDiscovery': '🔎 Geräteerkennung',
    'admin.language': 'Sprache',
    'admin.langAuto': 'Automatisch ({lang})',
    'admin.langHint': 'Automatisch folgt der Sprache des angemeldeten HA-Benutzers. Gilt nach dem Speichern für alle Bildschirme.',
    'admin.tabTheme': '🎨 Design',
    'theme.mine': 'Installierte Designs',
    'theme.github': 'Weitere Designs auf GitHub',
    'theme.preview': 'Vorschau',
    'theme.install': 'Design installieren',
    'theme.update': 'Aktualisieren',
    'theme.active': 'Aktiv',
    'theme.installing': 'Wird installiert…',
    'theme.installed': '✓ Installiert und aktiv',
    'theme.remove': 'Entfernen',
    'theme.loading': 'Designs werden geladen…',
    'theme.remoteErr': 'GitHub ist nicht erreichbar (offline oder blockiert). Installierte Designs funktionieren weiter.',
    'theme.remoteNone': 'Noch keine weiteren Designs auf GitHub.',
    'theme.remoteOff': 'Die GitHub-Liste ist ausgeschaltet (themes_remote_url).',
    'theme.noPreview': 'Kein Vorschaubild',
    'theme.hint': 'Installieren speichert das Design sofort und wendet es auf allen Bildschirmen an. Designs von GitHub werden in die Dashboard-Konfiguration kopiert und funktionieren auch offline. Eigenes Design: themes/README.md.',
    'admin.startFloor': 'Startetage',
    'admin.startView': 'Startansicht',
    'admin.startFloorAuto': 'Automatisch (erste Etage)',
    'admin.startViewAuto': 'Automatisch (zuletzt verwendet)',
    'admin.startHint': 'Wird bei jedem Laden des Dashboards angezeigt (z. B. Tablet-Neustart). Etage/Ansicht lassen sich wechseln, werden aber nicht gemerkt.',
    'saver.title': 'Bildschirmschoner (Wandtablet)',
    'saver.hint': 'Nur für Kiosk-Benutzer ({users}). Ohne Berührung sinkt die Helligkeit, später wird der Bildschirm schwarz. Ein Tippen weckt ihn (dieses Tippen löst sonst nichts aus) und setzt volle Helligkeit.',
    'saver.on': 'Ein',
    'saver.off': 'Aus',
    'saver.dim': 'Dimmen nach',
    'saver.dark': 'Schwarz nach',
    'saver.level': 'Gedimmte Helligkeit',
    'saver.notify': 'Helligkeit über die Companion-App',
    'saver.none': 'Keine',
    'saver.never': 'Nie',
    'saver.min': '{n} Min.',
    'saver.noNotify': 'Ohne Companion-App wird der Bildschirm nur abgedunkelt (die Helligkeit bleibt gleich).',
    'saver.wake': 'Zum Aufwecken tippen',
    'admin.tabAbout': 'ℹ️ Info',
    'admin.tabAuto': '🤖 Automationen',
    'about.version': 'Version',
    'about.license': 'Lizenz',
    'about.repo': 'Quellcode',
    'about.repoSoon': 'Das öffentliche Repository wird hier verlinkt, sobald es veröffentlicht ist.',
    'about.contributors': 'Mitwirkende',
    'about.roleCreator': 'Ursprüngliche Idee und Design',
    'about.thanks': 'Beiträge sind willkommen: Fehlermeldungen, Übersetzungen und Pull Requests.',
    'about.designedBy': 'Design von {name}',
    // Weather, clock
    'wx.title': 'Wetter',
    'wx.low': 'Tiefst',
    'wx.wind': 'Wind',
    'wx.precip': 'Niederschlag',
    'wx.period': 'Tageszeit',
    'wx.hourly': '24-Stunden-Vorhersage',
    'wx.daily': '7-Tage-Vorhersage',
    'wx.night': 'Nacht',
    'wx.today': 'Heute',
    'wx.tomorrow': 'Morgen',
    'wx.dirs': 'N,NO,O,SO,S,SW,W,NW',
    // Public transport
    'transit.none1h': 'Keine Abfahrten (1 Std.)',
    'transit.next1h': '1 Std. →',
    'transit.all': '↑ Alle Abfahrten',
    'transit.min': '{n} Min.',
    'transit.minAgo': 'vor {n} Min.',
    'transit.noneRange': 'Keine Abfahrten in diesem Zeitraum',
    'transit.range': '−30 Min. / +2 Std.',
    'transit.realtime': 'Echtzeit',
    'transit.scheduled': 'Fahrplan',
    'transit.colTime': 'Zeit',
    'transit.colLine': 'Linie',
    'transit.colDest': 'Ziel',
    'transit.colPlat': 'Gl.',
    // HA weather conditions (state of the weather entity)
    'wx.cond.sunny': 'Sonnig',
    'wx.cond.clear-night': 'Klare Nacht',
    'wx.cond.partlycloudy': 'Teilweise bewölkt',
    'wx.cond.cloudy': 'Bewölkt',
    'wx.cond.rainy': 'Regnerisch',
    'wx.cond.pouring': 'Starkregen',
    'wx.cond.lightning': 'Gewitter',
    'wx.cond.lightning-rainy': 'Gewitter',
    'wx.cond.snowy': 'Schnee',
    'wx.cond.snowy-rainy': 'Schneeregen',
    'wx.cond.windy': 'Windig',
    'wx.cond.windy-variant': 'Windig',
    'wx.cond.fog': 'Nebel',
    'wx.cond.hail': 'Hagel',
    'wx.cond.exceptional': 'Außergewöhnlich',
    // Day periods (from the sun position)
    'wx.period.night': 'Nacht',
    'wx.period.dawn': 'Morgendämmerung',
    'wx.period.sunrise': 'Sonnenaufgang',
    'wx.period.morning': 'Morgen',
    'wx.period.noon': 'Mittag',
    'wx.period.afternoon': 'Nachmittag',
    'wx.period.sunset': 'Sonnenuntergang',
    'wx.period.dusk': 'Abenddämmerung',
    'wx.period.day': 'Tag',
    // Moon phases
    'moon.new': 'Neumond',
    'moon.waxingCrescent': 'Zunehmende Sichel',
    'moon.firstQuarter': 'Erstes Viertel',
    'moon.waxingGibbous': 'Zunehmender Mond',
    'moon.full': 'Vollmond',
    'moon.waningGibbous': 'Abnehmender Mond',
    'moon.lastQuarter': 'Letztes Viertel',
    'moon.waningCrescent': 'Abnehmende Sichel',
    // Entity states
    'state.unavailable': 'Nicht verfügbar',
    'state.on': 'An',
    'state.off': 'Aus',
    'state.onBrightness': 'An · {pct}%',
    'lc.open': 'Farbe ändern',
    'lc.colors': 'Farben',
    'lc.hue': 'Farbton',
    'lc.whites': 'Weißtöne',
    'lc.effects': 'Effekte',
    'lc.search': 'Effekte suchen…',
    'lc.noMatch': 'Kein passender Effekt',
    'state.open': 'Offen',
    'state.closed': 'Geschlossen',
    'state.opening': 'Öffnet',
    'state.closing': 'Schließt',
    'state.heat': 'Heizen',
    'state.cool': 'Kühlen',
    'state.auto': 'Automatik',
    'state.dry': 'Entfeuchten',
    'state.fan_only': 'Lüfter',
    'state.playing': 'Wiedergabe',
    'state.paused': 'Pausiert',
    'state.idle': 'Inaktiv',
    'state.standby': 'Standby',
    'state.locked': 'Verriegelt',
    'state.unlocked': 'Entriegelt',
    'state.jammed': 'Blockiert',
    'state.cleaning': 'Reinigt',
    'state.docked': 'Angedockt',
    'state.returning': 'Kehrt zurück',
    'state.error': 'Fehler',
    'state.normal': 'Normal',
    'state.ok': 'OK',
    'state.motion': 'Bewegung',
    'state.noMotion': 'Keine Bewegung',
    'state.occupied': 'Belegt',
    'state.clear': 'Frei',
    'state.connected': 'Verbunden',
    'state.disconnected': 'Getrennt',
    'state.low': 'Niedrig',
    'state.problem': 'Problem',
    'state.hot': 'Heiß',
    'state.wet': 'Nass',
    'state.smoke': 'Rauch!',
    'state.noSmoke': 'Frei',
    // Floors, rooms, plans
    'floor.unassigned': 'Weitere Bereiche',
    'room.noRooms': 'Diesem Stockwerk sind keine Räume zugewiesen',
    'room.selectFloor': 'Stockwerk wählen',
    'room.lightsOn': v => `${v.n} ${v.n === 1 ? 'Licht' : 'Lichter'} an`,
    'room.devicesOn': '{on}/{total} Geräte an',
    'room.noControls': 'Keine steuerbaren Geräte',
    'clim.current': 'Aktuell',
    'clim.target': 'Soll',
    'clim.humidity': 'Feuchte',
    'clim.history': 'Verlauf (8 Std)',
    'clim.histLoading': 'Verlauf wird geladen…',
    'clim.histEmpty': 'Noch kein Verlauf',
    'clim.hAgo': '−{n} Std',
    'clim.now': 'Jetzt',
    'room.allSensors': 'Alle Sensoren ({n})',
    'plan.on': '{on}/{total} an',
    'plan.noDevices': 'keine Geräte',
    'plan.autoLayout': 'automatisches Layout',
    'plan.back': 'Zurück',
    'view.card': 'Card',
    'view.top': 'TopView',
    'view.iso': '3D',
    // People, bottom bar
    'person.home': 'Zuhause',
    'person.away': 'Unterwegs',
    'bar.kioskShow': 'HA-Menü anzeigen',
    'bar.kioskHide': 'Zurück zum Vollbild',
    'bar.kiosk': 'Kiosk-Steuerung',
    'bar.allLights': 'Alle Lichter',
    'bar.lightsOn': '{n} an',
    'bar.security': 'Sicherheit',
    'bar.active': 'Aktiv',
    // Admin Panel: floor tabs
    'admin.vis.auto': '◐ Auto',
    'admin.vis.autoTip': 'Keine Einstellung: im Dashboard sichtbar (automatische Regel), nicht in den Bildern',
    'admin.vis.show': '● Anzeigen',
    'admin.vis.showTip': 'Ausdrücklich angezeigt; ein Sensor erscheint auf seiner Gerätekarte',
    'admin.vis.hide': '○ Ausblenden',
    'admin.vis.hideTip': 'Im Dashboard ausgeblendet',
    'admin.rooms': 'Räume',
    'admin.devsSensors': 'Geräte und Sensoren',
    'admin.pickOnPlan': 'Im Plan auswählen',
    'admin.noDevice': 'Keinem Gerät zugeordnet',
    'admin.iconTip': 'Symbol und Größe',
    'admin.icon': '⚙ Symbol',
    'admin.showAll': 'Alle anzeigen',
    'admin.hideAll': 'Alle ausblenden',
    'admin.noEntities': 'Keine Entitäten in diesem Raum',
    'admin.layoutLoading': 'Layout wird geladen…',
    'admin.plan': 'Plan',
    'admin.autoPlaceTip': 'Steuerbare Geräte ohne Position auf diesem Stockwerk und in dieser Ansicht automatisch platzieren',
    'admin.autoPlace': 'Automatisch platzieren',
    'admin.noImage': 'Kein Bild für dieses Stockwerk: automatischer Rasterplan wird verwendet.',
    'admin.pos2dNote': 'Die 2D-Position wird auf Stockwerken ohne Renderbild auch in 3D verwendet.',
    'admin.unplaced': 'Nicht platziert ({area})',
    'admin.allPlaced': 'Alle platziert',
    'admin.clickPlan': 'Jetzt auf eine Stelle im Plan klicken.',
    'admin.unplace': 'Aus Ansicht entfernen',
    'admin.modeDevices': 'Geräte',
    'admin.modeRooms': 'Raumgrenze',
    'admin.roomHint': 'Ecken ziehen; + auf einer Kante fügt eine Ecke hinzu; Ecke antippen, dann Ecke löschen.',
    'admin.roomDelPt': 'Ecke löschen',
    'admin.roomCreate': 'Rechteck zeichnen',
    'admin.img.images': 'Bilder',
    'admin.img.upload': '⇪ Hochladen',
    'admin.img.replace': '⇪ Ersetzen',
    'admin.img.imgReset': '↺ Standard',
    'admin.img.imgResetTip': 'Zurück zum Bild der Layout-Datei (oder keins)',
    'admin.img.imgNone': 'Kein Bild',
    'admin.img.uploading': 'Wird hochgeladen…',
    'admin.img.uploaded': 'Bild hochgeladen: zum Behalten Speichern drücken',
    'admin.img.uploadFailed': '⚠ Hochladen fehlgeschlagen: {err}',
    'admin.img.imgHint': 'JPEG, PNG oder WebP (in Home Assistant gespeichert). Danach im Modus Räume die Raumgrenzen zeichnen und die Geräte platzieren.',
    'admin.roomReset': 'Zurücksetzen',
    'admin.roomImgOnly': 'Raumgrenzen lassen sich in den Bildansichten bearbeiten (TopView / 3D mit Bild).',
    'admin.roomNone': 'Dieser Raum hat auf diesem Bild noch keine Grenze: Rechteck zeichnen.',
    'admin.autoPlaced': v => `${v.n} ${v.n === 1 ? 'Gerät' : 'Geräte'} automatisch platziert`,
    'admin.presetIcons': 'Vorgefertigte Symbole',
    'admin.devIcons': 'Gerätesymbole',
    'icons.grp.light': 'Beleuchtung',
    'icons.grp.appliance': 'Haushaltsgeräte',
    'icons.grp.climate': 'Klima',
    'icons.grp.electronics': 'Elektronik',
    'icons.grp.mobility': 'Mobilität',
    'icons.ceiling': 'Deckenleuchte',
    'icons.floorlamp': 'Stehlampe',
    'icons.desklamp': 'Schreibtischlampe',
    'icons.walllamp': 'Wandleuchte',
    'icons.spot': 'Strahler',
    'icons.ledstrip': 'LED-Streifen',
    'icons.nightlight': 'Nachtlicht',
    'icons.washer': 'Waschmaschine',
    'icons.dryer': 'Wäschetrockner',
    'icons.vacuum': 'Saugroboter',
    'icons.radiator': 'Heizkörper',
    'icons.vent': 'Lüftung',
    'icons.fan': 'Ventilator',
    'icons.standfan': 'Standventilator',
    'icons.tv': 'Fernseher',
    'icons.computer': 'Computer',
    'icons.tablet': 'Tablet',
    'icons.phone': 'Handy',
    'icons.evcharger': 'E-Auto-Ladestation',
    'admin.defaultIcon': 'Standard (nach Entitätstyp)',
    'admin.imageFile': 'Bilddatei (aus dem Ordner img/)',
    'admin.chooseFile': 'Datei wählen…',
    'admin.fileHint': 'Datei zuerst in den Bildordner der Karte kopieren (Option asset_base, Standard /config/www/deep-space/img/).',
    'admin.size': 'Größe',
    'admin.cancel': 'Abbrechen',
    'admin.ok': 'OK',
    // Admin Panel: main screen layout
    'mm.time': '🕒 Uhr',
    'mm.floors': '🏠 Stockwerke',
    'mm.persons': '👥 Personen',
    'mm.room': 'Rauminhalte',
    'mm.existing': 'Vorhandener Bereich',
    'mm.placeholder': 'Platzhalter (leer)',
    'card.weather': 'Wetter',
    'card.transport': 'ÖPNV',
    'card.shopping': 'Einkaufsliste',
    'card.internet': 'Internet',
    'net.online': 'Online',
    'net.offline': 'Offline',
    'net.durDH': '{d} T {h} Std',
    'net.durHM': '{h} Std {m} Min',
    'net.live': 'Aktuelle Geschwindigkeit',
    'net.down': 'Download',
    'net.up': 'Upload',
    'net.ofLine': '{p} % von {max} Mbit/s',
    'net.details': 'Details',
    'net.conn': 'Verbindung',
    'net.link': 'Leitung',
    'net.linkUp': 'Verbunden',
    'net.linkDown': 'Getrennt',
    'net.uptime': 'Verbunden seit',
    'net.since': 'seit {t}',
    'net.maxRate': 'Max. Geschwindigkeit',
    'net.rx': 'Empfangen',
    'net.tx': 'Gesendet',
    'net.restart': 'Letzter Neustart',
    'net.cpu': 'CPU-Temperatur',
    'net.fwOk': 'Aktuell ({v})',
    'net.fwNew': 'Update verfügbar: {v}',
    'card.energy': 'Strom',
    'en.today': 'Heute',
    'en.grid': 'Netz',
    'en.solar': 'Solar',
    'en.battery': 'Batterie',
    'en.home': 'Haus',
    'en.flow': 'Energiefluss heute',
    'en.yesterday': 'Gestern',
    'en.month': 'Dieser Monat',
    'en.devices': 'Geräte',
    'en.sources': 'Netzquellen',
    'en.other': 'Sonstige',
    'en.week': 'Letzte 7 Tage',
    'en.updated': 'Aktualisiert {t}',
    'en.noData': 'Keine Energiedaten in den HA-Energie-Einstellungen',
    'shop.empty': 'Nichts zu kaufen 🎉',
    'shop.count': '{n} Artikel',
    'shop.loading': 'Wird geladen…',
    'shop.toBuy': '{n} zu kaufen',
    'shop.addPh': 'Artikel hinzufügen… (z. B. Milch ×2, Käse 500 g)',
    'shop.add': 'Hinzufügen',
    'shop.done': 'Gekauft ({n})',
    'shop.clear': 'Leeren',
    'shop.aCheck': 'Als gekauft markieren',
    'shop.aUndo': 'Zurück auf die Liste',
    'shop.aDec': 'Weniger',
    'shop.aInc': 'Mehr',
    'shop.aDel': 'Löschen',
    'shop.missing': 'Liste {e} nicht gefunden',
    'shop.quick': 'Schnell hinzufügen',
    'shop.back': 'Kategorien',
    'admin.tabCards': '🧩 Kartenlayout',
    'admin.tabShop': '🛒 Einkauf',
    'se.cats': 'Kategorien',
    'se.addCat': '+ Kategorie',
    'se.newCat': 'Neue Kategorie',
    'se.reset': 'Auf Standard zurücksetzen',
    'se.resetQ': 'Alle Kategorien und Produkte durch die Standardliste ersetzen?',
    'se.delCat': 'Kategorie löschen',
    'se.delCatQ': 'Kategorie „{name}“ mit {n} Produkten löschen?',
    'se.items': 'Produkte ({n})',
    'se.add': 'Hinzufügen',
    'se.itemPh': 'Neues Produkt…',
    'se.icon': 'Symbol wählen',
    'se.own': 'Oder ein Emoji eingeben / einfügen:',
    'se.up': 'Nach oben',
    'se.down': 'Nach unten',
    'se.delete': 'Löschen',
    'se.hint': 'Zum Ändern auf ein Symbol tippen. Namen werden wie eingegeben gespeichert (keine Übersetzung). Änderungen gelten nach Speichern.',
    'se.edited': 'Bearbeitete Liste',
    'se.deflt': 'Standardliste',
    'se.empty': 'Noch keine Produkte.',
    // Calendar card (03.04)
    'card.calendar': 'Kalender',
    'cal.list': 'Liste', 'cal.d1': '1 Tag', 'cal.d3': '3 Tage', 'cal.d7': 'Woche',
    'cal.today': 'Heute',
    'cal.tomorrow': 'Morgen',
    'cal.allDay': 'Ganztägig',
    'cal.none': 'Keine Termine in den nächsten {n} Tagen',
    'cal.loading': 'Wird geladen…',
    'cal.error': 'Kalender konnte nicht geladen werden',
    'cal.missing': 'Noch kein Kalender: im Admin-Panel → Kartenlayout → Kalender hinzufügen',
    'cal.more': '+{n} weitere',
    'cal.next': 'Nächste {n} Tage',
    'cl.settings': 'Einstellungen',
    'cal.set.cals': 'Angezeigte Kalender',
    'cal.set.noCals': 'Noch keine Kalender-Entität in Home Assistant.',
    'cal.set.days': 'Tage voraus',
    'cal.set.add': 'Kalender hinzufügen (iCal-Link)',
    'cal.set.name': 'Name',
    'cal.set.url': 'Private iCal-Adresse',
    'cal.set.addBtn': 'Hinzufügen',
    'cal.set.adding': 'Wird hinzugefügt…',
    'cal.set.added': 'Hinzugefügt: {e}',
    'cal.set.failed': 'Kalender konnte nicht hinzugefügt werden: {err}',
    'cal.set.note': 'Der Link wird nur in Home Assistant gespeichert (Integration Remote Calendar), nicht in der Dashboard-Konfiguration. Nur lesend.',
    'cal.set.needUrl': 'Name und iCal-Adresse eingeben.',
    'cal.err.cannot_connect': 'Adresse nicht erreichbar',
    'cal.err.forbidden': 'Zugriff verweigert',
    'cal.err.invalid_ics_file': 'keine gültige Kalenderdatei',
    'cal.err.already_configured': 'bereits vorhanden',
    'cl.slot': 'Platzhalter {n}',
    'cl.cards': 'Karten',
    'cl.drawing': 'Bildschirm',
    'cl.hint': 'Karte wählen, dann auf einen Platzhalter tippen. Ein belegter Platzhalter verschiebt seine Karte; ✕ entfernt sie.',
    'cl.placed': 'Platz: {slot}',
    'cl.unplaced': 'Nicht platziert',
    'cl.zone.sb': 'Seitenleiste',
    'cl.zone.bb': 'Untere Leiste',
    'cl.noFit': 'Diese Karte passt hier nicht',
    'cl.default': 'Standardlayout',
    'cl.remove': 'Entfernen',
    'cl.bbSoon': 'Karten für die untere Leiste folgen; die Leiste zeigt vorerst die quick_bar-Einträge.',
    // Errors
    'err.adminOnly': 'Nur ein Admin kann speichern',
    'err.cardNotFound': 'deep-space-dashboard-Karte in der Dashboard-Konfiguration nicht gefunden',
    // Admin Panel: Device Discovery
    'disc.noArea': 'kein Bereich',
    'disc.never': 'noch nie',
    'disc.haLink': 'Geräteseite in HA',
    'disc.approve': 'Bestätigen',
    'disc.name': 'Name',
    'disc.area': 'Bereich',
    'disc.goneInHa': 'nicht mehr in HA',
    'disc.lastScan': 'Letzter Scan: <b>{t}</b> · automatisch jede Nacht um 00:00',
    'disc.scanTip': '{script} wird ausgeführt',
    'disc.scanMissing': '{script} in HA nicht gefunden',
    'disc.scanning': '⏳ Scanne…',
    'disc.scanNow': '🔎 Jetzt scannen',
    'disc.approveAll': '✓ Alle bestätigen',
    'disc.noBaseline': 'Noch keine Ausgangsliste: alle {n} Geräte in HA erscheinen als „neu“. <b>Alle bestätigen</b> speichert den heutigen Stand als Ausgangsliste; danach werden nur neue und geänderte Geräte angezeigt.',
    'disc.noChanges': '✓ Keine Änderungen. Die Geräte in HA entsprechen der zuletzt bestätigten Liste.',
    'disc.new': 'Neu',
    'disc.changed': 'Name / Bereich geändert',
    'disc.removed': 'Entfernt',
    'disc.footer': 'Bestätigte Geräte verschwinden aus der Liste. Die 2D/3D-Position im Stockwerk-Tab setzen. Diensteinträge und deaktivierte Geräte werden nicht gezählt.',
    'disc.approved': '✓ Bestätigt',
    'disc.scanningMsg': '🔎 Scanne… (Integrationen werden neu geladen)',
    'disc.scanDone': '✓ Scan abgeschlossen',
    'disc.scanFailed': '⚠ Scan fehlgeschlagen: {err}',
    'auto.loading': '⏳ Automationen werden aus Home Assistant gelesen…',
    'auto.none': 'Noch keine Automationen. Lege sie in Home Assistant an (Einstellungen → Automationen & Szenen); sie erscheinen dann hier.',
    'auto.summary': '<b>{on}</b> aktiv · <b>{off}</b> deaktiviert',
    'auto.refresh': '↻ Aktualisieren',
    'auto.all': 'Alle',
    'auto.home': 'Ganzes Haus',
    'auto.on': 'Aktiv',
    'auto.off': 'Deaktiviert',
    'auto.unavail': 'Fehler',
    'auto.lastRun': 'zuletzt {t}',
    'auto.never': 'noch nie ausgeführt',
    'auto.justNow': 'gerade eben',
    'auto.agoMin': 'vor {n} Min.',
    'auto.agoH': 'vor {n} Std.',
    'auto.agoD': 'vor {n} Tagen',
    'auto.when': 'Wann',
    'auto.if': 'Nur wenn',
    'auto.then': 'Macht',
    'auto.or': 'oder',
    'auto.noDetail': 'Die Details konnten nicht gelesen werden (Home-Assistant-Adminrechte nötig).',
    'auto.enable': 'Aktivieren',
    'auto.disable': 'Deaktivieren',
    'auto.run': '▶ Jetzt ausführen',
    'auto.haLink': 'In HA bearbeiten',
    'auto.ask.off': '„{name}“ deaktivieren?',
    'auto.ask.on': '„{name}“ aktivieren?',
    'auto.ask.run': '„{name}“ jetzt ausführen?',
    'auto.askBody.off': 'Sie läuft nicht mehr von selbst, bis du sie wieder aktivierst.',
    'auto.askBody.on': 'Sie läuft wieder von selbst, sobald ihr Auslöser eintritt.',
    'auto.askBody.run': 'Die Aktionen laufen jetzt einmal; Bedingungen werden übersprungen.',
    'auto.cancel': 'Abbrechen',
    'auto.do.off': 'Deaktivieren',
    'auto.do.on': 'Aktivieren',
    'auto.do.run': 'Ausführen',
    'auto.done.off': '✓ {name} deaktiviert',
    'auto.done.on': '✓ {name} aktiviert',
    'auto.done.run': '✓ {name} ausgeführt',
    'auto.failed': '⚠ Fehlgeschlagen: {err}',
    'auto.footer': 'Live aus Home Assistant gelesen; Automationen werden dort angelegt und bearbeitet. Zum Ausblenden hier gib ihr in HA das Label „{label}“.',
    'auto.dH': '{n} Std.',
    'auto.dMin': '{n} Min.',
    'auto.dS': '{n} s',
    'auto.s.on': 'an',
    'auto.s.off': 'aus',
    'auto.s.home': 'zu Hause',
    'auto.s.not_home': 'abwesend',
    'auto.s.open': 'offen',
    'auto.s.closed': 'geschlossen',
    'auto.s.playing': 'spielt',
    'auto.s.unavailable': 'nicht verfügbar',
    'auto.t.sunset': 'Bei Sonnenuntergang',
    'auto.t.sunrise': 'Bei Sonnenaufgang',
    'auto.t.sunsetAfter': '{d} nach Sonnenuntergang',
    'auto.t.sunsetBefore': '{d} vor Sonnenuntergang',
    'auto.t.sunriseAfter': '{d} nach Sonnenaufgang',
    'auto.t.sunriseBefore': '{d} vor Sonnenaufgang',
    'auto.t.time': 'Täglich um {t}',
    'auto.t.pattern': 'Regelmäßig ({p})',
    'auto.t.on': '{e} geht an',
    'auto.t.off': '{e} geht aus',
    'auto.t.to': '{e} wird „{s}“',
    'auto.t.change': '{e} ändert sich',
    'auto.t.above': '{e} steigt über {v}',
    'auto.t.below': '{e} fällt unter {v}',
    'auto.t.between': '{e} liegt zwischen {a} und {b}',
    'auto.t.for': ' (für {d})',
    'auto.t.start': 'Home Assistant startet',
    'auto.t.stop': 'Home Assistant fährt herunter',
    'auto.t.zoneEnter': '{e} kommt in {z} an',
    'auto.t.zoneLeave': '{e} verlässt {z}',
    'auto.t.device': '{e}: {x}',
    'auto.t.template': 'Ein Template wird wahr',
    'auto.t.event': 'Ereignis „{x}“',
    'auto.t.webhook': 'Ein Webhook wird aufgerufen',
    'auto.c.state': '{e} ist {s}',
    'auto.c.above': '{e} über {v}',
    'auto.c.below': '{e} unter {v}',
    'auto.c.between': '{e} zwischen {a} und {b}',
    'auto.c.after_sunset': 'nach Sonnenuntergang',
    'auto.c.before_sunset': 'vor Sonnenuntergang',
    'auto.c.after_sunrise': 'nach Sonnenaufgang',
    'auto.c.before_sunrise': 'vor Sonnenaufgang',
    'auto.c.after': 'nach {t}',
    'auto.c.before': 'vor {t}',
    'auto.c.or': 'eins von: {x}',
    'auto.c.not': 'nicht: {x}',
    'auto.c.zone': '{e} ist in {z}',
    'auto.c.template': 'eine Template-Bedingung',
    'auto.a.on': '{e} an',
    'auto.a.onB': '{e} an mit {b}%',
    'auto.a.off': '{e} aus',
    'auto.a.toggle': '{e} umschalten',
    'auto.a.scene': 'Szene {e}',
    'auto.a.script': 'Skript {e} läuft',
    'auto.a.notify': 'Sendet eine Benachrichtigung',
    'auto.a.temp': '{e} auf {v}°',
    'auto.a.open': '{e} öffnet',
    'auto.a.close': '{e} schließt',
    'auto.a.fan': '{e} auf {v}%',
    'auto.a.delay': 'wartet {d}',
    'auto.a.wait': 'wartet auf ein Ereignis',
    'auto.a.device': '{e}: {x}',
  },
  es: {
    'admin.title': 'Panel de administración',
    'admin.save': 'Guardar',
    'admin.close': 'Cerrar',
    'admin.discard': 'Descartar',
    'admin.changes': v => `${v.n} ${v.n === 1 ? 'cambio' : 'cambios'}`,
    'admin.unsaved': v => `${v.n} ${v.n === 1 ? 'cambio sin guardar' : 'cambios sin guardar'}`,
    'admin.confirmClose': v => `${v.n} ${v.n === 1 ? 'cambio sin guardar' : 'cambios sin guardar'}. ¿Cerrar sin guardar?`,
    'admin.footer': 'Los cambios se guardan en la configuración del dashboard · solo sesión de administrador',
    'admin.saving': 'Guardando…',
    'admin.saved': '✓ Guardado',
    'admin.saveFailed': '⚠ No se pudo guardar: {err}',
    'admin.tabMain': 'Editar pantalla principal',
    'admin.tabDiscovery': '🔎 Detección de dispositivos',
    'admin.language': 'Idioma',
    'admin.langAuto': 'Automático ({lang})',
    'admin.langHint': 'Automático usa el idioma del usuario de HA conectado. Se aplica a todas las pantallas al guardar.',
    'admin.tabTheme': '🎨 Tema',
    'theme.mine': 'Temas instalados',
    'theme.github': 'Más temas en GitHub',
    'theme.preview': 'Vista previa',
    'theme.install': 'Instalar tema',
    'theme.update': 'Actualizar',
    'theme.active': 'Activo',
    'theme.installing': 'Instalando…',
    'theme.installed': '✓ Instalado y activo',
    'theme.remove': 'Quitar',
    'theme.loading': 'Cargando temas…',
    'theme.remoteErr': 'No se puede acceder a GitHub (sin conexión o bloqueado). Los temas instalados siguen funcionando.',
    'theme.remoteNone': 'Aún no hay otros temas en GitHub.',
    'theme.remoteOff': 'La lista de GitHub está desactivada (themes_remote_url).',
    'theme.noPreview': 'Sin imagen de vista previa',
    'theme.hint': 'Instalar guarda el tema al momento y lo aplica en todas las pantallas. Los temas de GitHub se copian en la configuración del panel y funcionan sin conexión. Cómo crear un tema: themes/README.md.',
    'admin.startFloor': 'Planta inicial',
    'admin.startView': 'Vista inicial',
    'admin.startFloorAuto': 'Automático (primera planta)',
    'admin.startViewAuto': 'Automático (última usada)',
    'admin.startHint': 'Se muestra cada vez que se carga el panel (p. ej. al reiniciar la tableta). Se puede cambiar de planta/vista, pero no se recuerda.',
    'saver.title': 'Salvapantallas (tableta de pared)',
    'saver.hint': 'Solo para usuarios kiosco ({users}). Sin tocarla, el brillo baja y después la pantalla se pone negra. Un toque la despierta (ese toque no hace nada más) y pone el brillo al máximo.',
    'saver.on': 'Activado',
    'saver.off': 'Desactivado',
    'saver.dim': 'Atenuar tras',
    'saver.dark': 'Negro tras',
    'saver.level': 'Brillo atenuado',
    'saver.notify': 'Brillo con la app Companion',
    'saver.none': 'Ninguna',
    'saver.never': 'Nunca',
    'saver.min': '{n} min',
    'saver.noNotify': 'Sin la app Companion la pantalla solo se oscurece (el brillo no cambia).',
    'saver.wake': 'Toca para activar la pantalla',
    'admin.tabAbout': 'ℹ️ Acerca de',
    'admin.tabAuto': '🤖 Automatizaciones',
    'about.version': 'Versión',
    'about.license': 'Licencia',
    'about.repo': 'Código fuente',
    'about.repoSoon': 'El repositorio público se enlazará aquí cuando se publique.',
    'about.contributors': 'Colaboradores',
    'about.roleCreator': 'Idea original y diseño',
    'about.thanks': 'Las contribuciones son bienvenidas: informes de errores, traducciones y pull requests.',
    'about.designedBy': 'Diseño de {name}',
    // Weather, clock
    'wx.title': 'Tiempo',
    'wx.low': 'Mínima',
    'wx.wind': 'Viento',
    'wx.precip': 'Precip.',
    'wx.period': 'Momento',
    'wx.hourly': 'Previsión 24 horas',
    'wx.daily': 'Previsión 7 días',
    'wx.night': 'Noche',
    'wx.today': 'Hoy',
    'wx.tomorrow': 'Mañana',
    'wx.dirs': 'N,NE,E,SE,S,SO,O,NO',
    // Public transport
    'transit.none1h': 'Sin salidas (1 h)',
    'transit.next1h': '1 h →',
    'transit.all': '↑ Todas las salidas',
    'transit.min': '{n} min',
    'transit.minAgo': 'hace {n} min',
    'transit.noneRange': 'No hay salidas en este intervalo',
    'transit.range': '−30 min / +2 h',
    'transit.realtime': 'Tiempo real',
    'transit.scheduled': 'Programado',
    'transit.colTime': 'Hora',
    'transit.colLine': 'Línea',
    'transit.colDest': 'Destino',
    'transit.colPlat': 'And.',
    // HA weather conditions (state of the weather entity)
    'wx.cond.sunny': 'Soleado',
    'wx.cond.clear-night': 'Noche despejada',
    'wx.cond.partlycloudy': 'Parcialmente nublado',
    'wx.cond.cloudy': 'Nublado',
    'wx.cond.rainy': 'Lluvioso',
    'wx.cond.pouring': 'Aguacero',
    'wx.cond.lightning': 'Tormenta',
    'wx.cond.lightning-rainy': 'Tormenta',
    'wx.cond.snowy': 'Nieve',
    'wx.cond.snowy-rainy': 'Aguanieve',
    'wx.cond.windy': 'Ventoso',
    'wx.cond.windy-variant': 'Ventoso',
    'wx.cond.fog': 'Niebla',
    'wx.cond.hail': 'Granizo',
    'wx.cond.exceptional': 'Excepcional',
    // Day periods (from the sun position)
    'wx.period.night': 'Noche',
    'wx.period.dawn': 'Alba',
    'wx.period.sunrise': 'Amanecer',
    'wx.period.morning': 'Mañana',
    'wx.period.noon': 'Mediodía',
    'wx.period.afternoon': 'Tarde',
    'wx.period.sunset': 'Puesta de sol',
    'wx.period.dusk': 'Anochecer',
    'wx.period.day': 'Día',
    // Moon phases
    'moon.new': 'Luna nueva',
    'moon.waxingCrescent': 'Luna creciente',
    'moon.firstQuarter': 'Cuarto creciente',
    'moon.waxingGibbous': 'Gibosa creciente',
    'moon.full': 'Luna llena',
    'moon.waningGibbous': 'Gibosa menguante',
    'moon.lastQuarter': 'Cuarto menguante',
    'moon.waningCrescent': 'Luna menguante',
    // Entity states
    'state.unavailable': 'No disponible',
    'state.on': 'Encendido',
    'state.off': 'Apagado',
    'state.onBrightness': 'Encendido · {pct}%',
    'lc.open': 'Cambiar color',
    'lc.colors': 'Colores',
    'lc.hue': 'Tono',
    'lc.whites': 'Tonos de blanco',
    'lc.effects': 'Efectos',
    'lc.search': 'Buscar efectos…',
    'lc.noMatch': 'Ningún efecto coincide',
    'state.open': 'Abierto',
    'state.closed': 'Cerrado',
    'state.opening': 'Abriendo',
    'state.closing': 'Cerrando',
    'state.heat': 'Calefacción',
    'state.cool': 'Refrigeración',
    'state.auto': 'Automático',
    'state.dry': 'Deshumidificar',
    'state.fan_only': 'Ventilador',
    'state.playing': 'Reproduciendo',
    'state.paused': 'En pausa',
    'state.idle': 'Inactivo',
    'state.standby': 'En espera',
    'state.locked': 'Bloqueado',
    'state.unlocked': 'Desbloqueado',
    'state.jammed': 'Atascado',
    'state.cleaning': 'Limpiando',
    'state.docked': 'En la base',
    'state.returning': 'Volviendo',
    'state.error': 'Error',
    'state.normal': 'Normal',
    'state.ok': 'OK',
    'state.motion': 'Movimiento',
    'state.noMotion': 'Sin movimiento',
    'state.occupied': 'Ocupado',
    'state.clear': 'Libre',
    'state.connected': 'Conectado',
    'state.disconnected': 'Desconectado',
    'state.low': 'Bajo',
    'state.problem': 'Problema',
    'state.hot': 'Caliente',
    'state.wet': 'Mojado',
    'state.smoke': '¡Humo!',
    'state.noSmoke': 'Despejado',
    // Floors, rooms, plans
    'floor.unassigned': 'Otras áreas',
    'room.noRooms': 'No hay habitaciones asignadas a esta planta',
    'room.selectFloor': 'Selecciona una planta',
    'room.lightsOn': v => `${v.n} ${v.n === 1 ? 'luz encendida' : 'luces encendidas'}`,
    'room.devicesOn': '{on}/{total} dispositivos encendidos',
    'room.noControls': 'Sin dispositivos controlables',
    'clim.current': 'Actual',
    'clim.target': 'Objetivo',
    'clim.humidity': 'Humedad',
    'clim.history': 'Historial (8 h)',
    'clim.histLoading': 'Cargando historial…',
    'clim.histEmpty': 'Aún sin historial',
    'clim.hAgo': '−{n} h',
    'clim.now': 'Ahora',
    'room.allSensors': 'Todos los sensores ({n})',
    'plan.on': '{on}/{total} encendidos',
    'plan.noDevices': 'sin dispositivos',
    'plan.autoLayout': 'disposición automática',
    'plan.back': 'Atrás',
    'view.card': 'Card',
    'view.top': 'TopView',
    'view.iso': '3D',
    // People, bottom bar
    'person.home': 'En casa',
    'person.away': 'Fuera',
    'bar.kioskShow': 'Mostrar menú de HA',
    'bar.kioskHide': 'Volver a pantalla completa',
    'bar.kiosk': 'Control de kiosco',
    'bar.allLights': 'Todas las luces',
    'bar.lightsOn': '{n} encendidas',
    'bar.security': 'Seguridad',
    'bar.active': 'Activa',
    // Admin Panel: floor tabs
    'admin.vis.auto': '◐ Auto',
    'admin.vis.autoTip': 'Sin ajuste: visible en el dashboard (regla automática), no en las imágenes',
    'admin.vis.show': '● Mostrar',
    'admin.vis.showTip': 'Se muestra explícitamente; un sensor aparece en la tarjeta de su dispositivo',
    'admin.vis.hide': '○ Ocultar',
    'admin.vis.hideTip': 'Oculto en el dashboard',
    'admin.rooms': 'Habitaciones',
    'admin.devsSensors': 'dispositivos y sensores',
    'admin.pickOnPlan': 'Seleccionar en el plano',
    'admin.noDevice': 'Sin dispositivo',
    'admin.iconTip': 'Icono y tamaño',
    'admin.icon': '⚙ Icono',
    'admin.showAll': 'Mostrar todo',
    'admin.hideAll': 'Ocultar todo',
    'admin.noEntities': 'No hay entidades en esta habitación',
    'admin.layoutLoading': 'Cargando disposición…',
    'admin.plan': 'Plano',
    'admin.autoPlaceTip': 'Colocar automáticamente en esta planta y vista los dispositivos de control sin posición',
    'admin.autoPlace': 'Colocar automáticamente',
    'admin.noImage': 'No hay imagen para esta planta: se usa el plano de cuadrícula automático.',
    'admin.pos2dNote': 'La posición 2D también se usa en 3D en plantas sin imagen render.',
    'admin.unplaced': 'Sin colocar ({area})',
    'admin.allPlaced': 'Todos colocados',
    'admin.clickPlan': 'Ahora haz clic en un punto del plano.',
    'admin.unplace': 'Quitar de la vista',
    'admin.modeDevices': 'Dispositivos',
    'admin.modeRooms': 'Límite de la habitación',
    'admin.roomHint': 'Arrastra las esquinas; toca + en un borde para añadir una esquina; toca una esquina y luego Borrar esquina.',
    'admin.roomDelPt': 'Borrar esquina',
    'admin.roomCreate': 'Dibujar rectángulo',
    'admin.img.images': 'Imágenes',
    'admin.img.upload': '⇪ Subir',
    'admin.img.replace': '⇪ Cambiar',
    'admin.img.imgReset': '↺ Predeterminada',
    'admin.img.imgResetTip': 'Volver a la imagen del archivo de diseño (o ninguna)',
    'admin.img.imgNone': 'Sin imagen',
    'admin.img.uploading': 'Subiendo…',
    'admin.img.uploaded': 'Imagen subida: pulsa Guardar para conservarla',
    'admin.img.uploadFailed': '⚠ Error al subir: {err}',
    'admin.img.imgHint': 'JPEG, PNG o WebP (se guarda en Home Assistant). Después dibuja los límites de las habitaciones en el modo Habitaciones y coloca los dispositivos.',
    'admin.roomReset': 'Restablecer',
    'admin.roomImgOnly': 'Los límites se editan en las vistas con imagen (TopView / 3D con imagen).',
    'admin.roomNone': 'Esta habitación aún no tiene límite en esta imagen: Dibujar rectángulo.',
    'admin.autoPlaced': v => `${v.n} ${v.n === 1 ? 'dispositivo colocado' : 'dispositivos colocados'} automáticamente`,
    'admin.presetIcons': 'Iconos predefinidos',
    'admin.devIcons': 'Iconos de dispositivos',
    'icons.grp.light': 'Iluminación',
    'icons.grp.appliance': 'Electrodomésticos',
    'icons.grp.climate': 'Clima',
    'icons.grp.electronics': 'Electrónica',
    'icons.grp.mobility': 'Movilidad',
    'icons.ceiling': 'Lámpara de techo',
    'icons.floorlamp': 'Lámpara de pie',
    'icons.desklamp': 'Lámpara de escritorio',
    'icons.walllamp': 'Aplique de pared',
    'icons.spot': 'Foco',
    'icons.ledstrip': 'Tira LED',
    'icons.nightlight': 'Luz nocturna',
    'icons.washer': 'Lavadora',
    'icons.dryer': 'Secadora',
    'icons.vacuum': 'Robot aspirador',
    'icons.radiator': 'Radiador',
    'icons.vent': 'Ventilación',
    'icons.fan': 'Ventilador',
    'icons.standfan': 'Ventilador de pie',
    'icons.tv': 'TV',
    'icons.computer': 'Ordenador',
    'icons.tablet': 'Tableta',
    'icons.phone': 'Móvil',
    'icons.evcharger': 'Cargador de coche eléctrico',
    'admin.defaultIcon': 'Predeterminado (según el tipo de entidad)',
    'admin.imageFile': 'Archivo de imagen (de la carpeta img/)',
    'admin.chooseFile': 'Elegir archivo…',
    'admin.fileHint': 'Primero copia el archivo a la carpeta de imágenes de la tarjeta (opción asset_base, por defecto /config/www/deep-space/img/).',
    'admin.size': 'Tamaño',
    'admin.cancel': 'Cancelar',
    'admin.ok': 'Aceptar',
    // Admin Panel: main screen layout
    'mm.time': '🕒 Reloj',
    'mm.floors': '🏠 Plantas',
    'mm.persons': '👥 Personas',
    'mm.room': 'Contenido de habitaciones',
    'mm.existing': 'Área existente',
    'mm.placeholder': 'Marcador (vacío)',
    'card.weather': 'Tiempo',
    'card.transport': 'Transporte público',
    'card.shopping': 'Lista de la compra',
    'card.internet': 'Internet',
    'net.online': 'En línea',
    'net.offline': 'Sin conexión',
    'net.durDH': '{d} d {h} h',
    'net.durHM': '{h} h {m} min',
    'net.live': 'Velocidad actual',
    'net.down': 'Descarga',
    'net.up': 'Subida',
    'net.ofLine': '{p} % de {max} Mbit/s',
    'net.details': 'Detalles',
    'net.conn': 'Conexión',
    'net.link': 'Línea',
    'net.linkUp': 'Conectada',
    'net.linkDown': 'Caída',
    'net.uptime': 'Conectado durante',
    'net.since': 'desde {t}',
    'net.maxRate': 'Velocidad máx.',
    'net.rx': 'Recibido',
    'net.tx': 'Enviado',
    'net.restart': 'Último reinicio',
    'net.cpu': 'Temperatura CPU',
    'net.fwOk': 'Actualizado ({v})',
    'net.fwNew': 'Actualización disponible: {v}',
    'card.energy': 'Electricidad',
    'en.today': 'Hoy',
    'en.grid': 'Red',
    'en.solar': 'Solar',
    'en.battery': 'Batería',
    'en.home': 'Casa',
    'en.flow': 'Flujo de energía hoy',
    'en.yesterday': 'Ayer',
    'en.month': 'Este mes',
    'en.devices': 'Dispositivos',
    'en.sources': 'Fuentes de red',
    'en.other': 'Otros',
    'en.week': 'Últimos 7 días',
    'en.updated': 'Actualizado {t}',
    'en.noData': 'No hay datos en los ajustes de Energía de HA',
    'shop.empty': 'Nada que comprar 🎉',
    'shop.count': '{n} artículos',
    'shop.loading': 'Cargando…',
    'shop.toBuy': '{n} por comprar',
    'shop.addPh': 'Añadir artículo… (p. ej. Leche ×2, Queso 500 g)',
    'shop.add': 'Añadir',
    'shop.done': 'Comprados ({n})',
    'shop.clear': 'Vaciar',
    'shop.aCheck': 'Marcar como comprado',
    'shop.aUndo': 'Volver a la lista',
    'shop.aDec': 'Menos',
    'shop.aInc': 'Más',
    'shop.aDel': 'Eliminar',
    'shop.missing': 'Lista {e} no encontrada',
    'shop.quick': 'Añadir rápido',
    'shop.back': 'Categorías',
    'admin.tabCards': '🧩 Diseño de tarjetas',
    'admin.tabShop': '🛒 Compra',
    'se.cats': 'Categorías',
    'se.addCat': '+ Categoría',
    'se.newCat': 'Nueva categoría',
    'se.reset': 'Restablecer',
    'se.resetQ': '¿Reemplazar todas las categorías y productos por la lista predeterminada?',
    'se.delCat': 'Eliminar categoría',
    'se.delCatQ': '¿Eliminar la categoría «{name}» con {n} productos?',
    'se.items': 'Productos ({n})',
    'se.add': 'Añadir',
    'se.itemPh': 'Nuevo producto…',
    'se.icon': 'Elegir icono',
    'se.own': 'O escribe / pega un emoji:',
    'se.up': 'Subir',
    'se.down': 'Bajar',
    'se.delete': 'Eliminar',
    'se.hint': 'Toca un icono para cambiarlo. Los nombres se guardan tal cual (sin traducción). Los cambios se aplican al guardar.',
    'se.edited': 'Lista editada',
    'se.deflt': 'Lista predeterminada',
    'se.empty': 'Aún no hay productos.',
    // Calendar card (03.04)
    'card.calendar': 'Calendario',
    'cal.list': 'Lista', 'cal.d1': '1 día', 'cal.d3': '3 días', 'cal.d7': 'Semana',
    'cal.today': 'Hoy',
    'cal.tomorrow': 'Mañana',
    'cal.allDay': 'Todo el día',
    'cal.none': 'Sin eventos en los próximos {n} días',
    'cal.loading': 'Cargando…',
    'cal.error': 'No se pudo cargar el calendario',
    'cal.missing': 'Aún no hay calendario: añádalo en Panel de administración → Diseño de tarjetas → Calendario',
    'cal.more': '+{n} más',
    'cal.next': 'Próximos {n} días',
    'cl.settings': 'Ajustes',
    'cal.set.cals': 'Calendarios mostrados',
    'cal.set.noCals': 'Todavía no hay ninguna entidad de calendario en Home Assistant.',
    'cal.set.days': 'Días hacia adelante',
    'cal.set.add': 'Añadir calendario (enlace iCal)',
    'cal.set.name': 'Nombre',
    'cal.set.url': 'Dirección secreta iCal',
    'cal.set.addBtn': 'Añadir',
    'cal.set.adding': 'Añadiendo…',
    'cal.set.added': 'Añadido: {e}',
    'cal.set.failed': 'No se pudo añadir el calendario: {err}',
    'cal.set.note': 'El enlace solo se guarda en Home Assistant (integración Remote Calendar), no en la configuración del panel. Solo lectura.',
    'cal.set.needUrl': 'Introduzca un nombre y la dirección iCal.',
    'cal.err.cannot_connect': 'dirección inaccesible',
    'cal.err.forbidden': 'acceso denegado',
    'cal.err.invalid_ics_file': 'no es un archivo de calendario válido',
    'cal.err.already_configured': 'ya añadido',
    'cl.slot': 'Marcador {n}',
    'cl.cards': 'Tarjetas',
    'cl.drawing': 'Pantalla',
    'cl.hint': 'Elige una tarjeta y toca un marcador. Toca un marcador ocupado para mover su tarjeta; ✕ la quita.',
    'cl.placed': 'Lugar: {slot}',
    'cl.unplaced': 'Sin colocar',
    'cl.zone.sb': 'Barra lateral',
    'cl.zone.bb': 'Barra inferior',
    'cl.noFit': 'Esta tarjeta no cabe aquí',
    'cl.default': 'Diseño predeterminado',
    'cl.remove': 'Quitar',
    'cl.bbSoon': 'Las tarjetas de la barra inferior llegarán pronto; por ahora muestra los elementos de quick_bar.',
    // Errors
    'err.adminOnly': 'Solo un administrador puede guardar',
    'err.cardNotFound': 'No se encontró la tarjeta deep-space-dashboard en la configuración del dashboard',
    // Admin Panel: Device Discovery
    'disc.noArea': 'sin área',
    'disc.never': 'aún no',
    'disc.haLink': 'Página del dispositivo en HA',
    'disc.approve': 'Aprobar',
    'disc.name': 'Nombre',
    'disc.area': 'Área',
    'disc.goneInHa': 'ya no está en HA',
    'disc.lastScan': 'Último escaneo: <b>{t}</b> · automático cada noche a las 00:00',
    'disc.scanTip': 'Se ejecuta {script}',
    'disc.scanMissing': '{script} no se encontró en HA',
    'disc.scanning': '⏳ Escaneando…',
    'disc.scanNow': '🔎 Escanear ahora',
    'disc.approveAll': '✓ Aprobar todo',
    'disc.noBaseline': 'Aún no hay lista base: los {n} dispositivos de HA aparecen como «nuevos». <b>Aprobar todo</b> guarda el estado actual como base; después solo se muestran los dispositivos nuevos y modificados.',
    'disc.noChanges': '✓ Sin cambios. Los dispositivos de HA coinciden con la última lista aprobada.',
    'disc.new': 'Nuevos',
    'disc.changed': 'Nombre / área cambiados',
    'disc.removed': 'Eliminados',
    'disc.footer': 'Los dispositivos aprobados salen de la lista. Colócalos en 2D/3D desde la pestaña de la planta. No se cuentan las entradas de servicio ni los dispositivos desactivados.',
    'disc.approved': '✓ Aprobado',
    'disc.scanningMsg': '🔎 Escaneando… (recargando integraciones)',
    'disc.scanDone': '✓ Escaneo terminado',
    'disc.scanFailed': '⚠ Error en el escaneo: {err}',
    'auto.loading': '⏳ Leyendo las automatizaciones de Home Assistant…',
    'auto.none': 'Aún no hay automatizaciones. Créalas en Home Assistant (Ajustes → Automatizaciones y escenas); aparecerán aquí.',
    'auto.summary': '<b>{on}</b> activas · <b>{off}</b> desactivadas',
    'auto.refresh': '↻ Actualizar',
    'auto.all': 'Todas',
    'auto.home': 'Toda la casa',
    'auto.on': 'Activa',
    'auto.off': 'Desactivada',
    'auto.unavail': 'Error',
    'auto.lastRun': 'última vez {t}',
    'auto.never': 'aún no se ha ejecutado',
    'auto.justNow': 'ahora mismo',
    'auto.agoMin': 'hace {n} min',
    'auto.agoH': 'hace {n} h',
    'auto.agoD': 'hace {n} días',
    'auto.when': 'Cuándo',
    'auto.if': 'Solo si',
    'auto.then': 'Hace',
    'auto.or': 'o',
    'auto.noDetail': 'No se pudieron leer los detalles (se necesitan permisos de administrador de Home Assistant).',
    'auto.enable': 'Activar',
    'auto.disable': 'Desactivar',
    'auto.run': '▶ Ejecutar ahora',
    'auto.haLink': 'Editar en HA',
    'auto.ask.off': '¿Desactivar «{name}»?',
    'auto.ask.on': '¿Activar «{name}»?',
    'auto.ask.run': '¿Ejecutar «{name}» ahora?',
    'auto.askBody.off': 'Ya no se ejecutará sola hasta que la vuelvas a activar.',
    'auto.askBody.on': 'Volverá a ejecutarse sola cuando ocurra su disparador.',
    'auto.askBody.run': 'Sus acciones se ejecutan una vez ahora; se omiten las condiciones.',
    'auto.cancel': 'Cancelar',
    'auto.do.off': 'Desactivar',
    'auto.do.on': 'Activar',
    'auto.do.run': 'Ejecutar',
    'auto.done.off': '✓ {name} desactivada',
    'auto.done.on': '✓ {name} activada',
    'auto.done.run': '✓ {name} ejecutada',
    'auto.failed': '⚠ Error: {err}',
    'auto.footer': 'Se lee en directo de Home Assistant; las automatizaciones se crean y editan allí. Para ocultar una aquí, ponle la etiqueta «{label}» en HA.',
    'auto.dH': '{n} h',
    'auto.dMin': '{n} min',
    'auto.dS': '{n} s',
    'auto.s.on': 'encendido',
    'auto.s.off': 'apagado',
    'auto.s.home': 'en casa',
    'auto.s.not_home': 'fuera',
    'auto.s.open': 'abierto',
    'auto.s.closed': 'cerrado',
    'auto.s.playing': 'reproduciendo',
    'auto.s.unavailable': 'no disponible',
    'auto.t.sunset': 'Al ponerse el sol',
    'auto.t.sunrise': 'Al salir el sol',
    'auto.t.sunsetAfter': '{d} después de la puesta de sol',
    'auto.t.sunsetBefore': '{d} antes de la puesta de sol',
    'auto.t.sunriseAfter': '{d} después del amanecer',
    'auto.t.sunriseBefore': '{d} antes del amanecer',
    'auto.t.time': 'Cada día a las {t}',
    'auto.t.pattern': 'Periódicamente ({p})',
    'auto.t.on': '{e} se enciende',
    'auto.t.off': '{e} se apaga',
    'auto.t.to': '{e} pasa a «{s}»',
    'auto.t.change': '{e} cambia',
    'auto.t.above': '{e} sube de {v}',
    'auto.t.below': '{e} baja de {v}',
    'auto.t.between': '{e} está entre {a} y {b}',
    'auto.t.for': ' (durante {d})',
    'auto.t.start': 'Home Assistant se inicia',
    'auto.t.stop': 'Home Assistant se apaga',
    'auto.t.zoneEnter': '{e} llega a {z}',
    'auto.t.zoneLeave': '{e} sale de {z}',
    'auto.t.device': '{e}: {x}',
    'auto.t.template': 'Una plantilla se cumple',
    'auto.t.event': 'Evento «{x}»',
    'auto.t.webhook': 'Se llama a un webhook',
    'auto.c.state': '{e} está {s}',
    'auto.c.above': '{e} por encima de {v}',
    'auto.c.below': '{e} por debajo de {v}',
    'auto.c.between': '{e} entre {a} y {b}',
    'auto.c.after_sunset': 'tras la puesta de sol',
    'auto.c.before_sunset': 'antes de la puesta de sol',
    'auto.c.after_sunrise': 'tras el amanecer',
    'auto.c.before_sunrise': 'antes del amanecer',
    'auto.c.after': 'después de las {t}',
    'auto.c.before': 'antes de las {t}',
    'auto.c.or': 'una de: {x}',
    'auto.c.not': 'no: {x}',
    'auto.c.zone': '{e} está en {z}',
    'auto.c.template': 'una condición de plantilla',
    'auto.a.on': '{e} se enciende',
    'auto.a.onB': '{e} se enciende al {b}%',
    'auto.a.off': '{e} se apaga',
    'auto.a.toggle': '{e} conmuta',
    'auto.a.scene': 'Escena {e}',
    'auto.a.script': 'Se ejecuta el script {e}',
    'auto.a.notify': 'Envía una notificación',
    'auto.a.temp': '{e} a {v}°',
    'auto.a.open': '{e} se abre',
    'auto.a.close': '{e} se cierra',
    'auto.a.fan': '{e} al {v}%',
    'auto.a.delay': 'espera {d}',
    'auto.a.wait': 'espera a que ocurra algo',
    'auto.a.device': '{e}: {x}',
  },
};

/** Translate `key` into `lang` with `{name}` placeholders from `vars` (falls back to English, then the key) */
function dsT(lang, key, vars = {}) {
  const v = DS_I18N[lang]?.[key] ?? DS_I18N.en[key] ?? key;
  if (typeof v === 'function') return v(vars);
  return v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}


// ═══════════════════════════════════════════════════════════════════
// SECTION 2: UNSPLASH BACKGROUND PHOTOS
// ═══════════════════════════════════════════════════════════════════

/**
 * One Unsplash photo per sky state.
 * TO CHANGE:
 *   Pick a photo on Unsplash.com → "Share" → "Copy link"
 *   URL'in sonuna ?w=800&q=75&auto=format ekle
 *
 * NOTE: The browser loads these URLs, not the HA container.
 *       The photos need an internet connection.
 */
const SKY_URLS = {
  night_clear:      'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=800&q=75&auto=format', // Starry night
  night_cloudy:     'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=800&q=75&auto=format', // Bulutlu gece
  night_rain:       'https://images.unsplash.com/photo-1501999635878-71cb5379c2d8?w=800&q=75&auto=format', // Rainy night
  night_storm:      'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=800&q=75&auto=format', // Stormy night
  dawn:             'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=800&q=75&auto=format', // Dawn
  sunrise:          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=75&auto=format', // Sunrise
  morning:          'https://images.unsplash.com/photo-1517483000871-1dbf64a6e1c6?w=800&q=75&auto=format', // Sabah mavisi
  noon:             'https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=800&q=75&auto=format', // Bright noon
  afternoon:        'https://images.unsplash.com/photo-1414609245224-aea64e3b54b4?w=800&q=75&auto=format', // Afternoon
  sunset:           'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&q=75&auto=format', // Red sunset
  sunset_cloudy:    'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=800&q=75&auto=format', // Cloudy sunset
  cloudy:           'https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=800&q=75&auto=format', // Cloudy day
  partlycloudy_day: 'https://images.unsplash.com/photo-1428592953211-077101b2021b?w=800&q=75&auto=format', // Partly cloudy
  rain:             'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=800&q=75&auto=format', // Rain
  snow:             'https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=800&q=75&auto=format', // Kar
  fog:              'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=800&q=75&auto=format', // Sis
  storm:            'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=800&q=75&auto=format', // Storm
};

/**
 * Gradient laid over the photo.
 * Goal: the photo stays visible but the card content stays readable.
 * rgba(r,g,b, opacity): opacity 0 = transparent, 1 = fully opaque
 * TO CHANGE: adjust the numbers, higher = darker
 */
const SKY_OVERLAYS = {
  night_clear:      'linear-gradient(to bottom,rgba(2,4,12,.55) 0%,rgba(5,10,25,.7) 60%,rgba(8,15,35,.85) 100%)',
  night_cloudy:     'linear-gradient(to bottom,rgba(10,15,30,.65) 0%,rgba(15,20,40,.75) 60%,rgba(20,25,50,.88) 100%)',
  night_rain:       'linear-gradient(to bottom,rgba(5,10,20,.7) 0%,rgba(10,15,30,.8) 100%)',
  night_storm:      'linear-gradient(to bottom,rgba(5,8,20,.65) 0%,rgba(10,12,30,.8) 100%)',
  dawn:             'linear-gradient(to bottom,rgba(10,5,20,.4) 0%,rgba(80,30,10,.3) 50%,rgba(150,60,10,.2) 100%)',
  sunrise:          'linear-gradient(to bottom,rgba(20,10,30,.35) 0%,rgba(100,40,10,.25) 60%,rgba(180,80,20,.15) 100%)',
  morning:          'linear-gradient(to bottom,rgba(5,15,40,.3) 0%,rgba(10,30,70,.2) 60%,rgba(20,50,100,.15) 100%)',
  noon:             'linear-gradient(to bottom,rgba(5,20,60,.25) 0%,rgba(10,35,90,.2) 100%)',
  afternoon:        'linear-gradient(to bottom,rgba(5,15,50,.3) 0%,rgba(10,25,70,.2) 100%)',
  sunset:           'linear-gradient(to bottom,rgba(10,5,20,.3) 0%,rgba(80,20,5,.2) 40%,rgba(150,50,0,.15) 80%,rgba(200,80,0,.1) 100%)',
  sunset_cloudy:    'linear-gradient(to bottom,rgba(20,10,15,.4) 0%,rgba(80,25,10,.3) 60%,rgba(120,40,5,.2) 100%)',
  cloudy:           'linear-gradient(to bottom,rgba(15,20,35,.55) 0%,rgba(20,25,45,.65) 100%)',
  partlycloudy_day: 'linear-gradient(to bottom,rgba(5,15,45,.3) 0%,rgba(10,25,70,.2) 100%)',
  rain:             'linear-gradient(to bottom,rgba(10,15,30,.6) 0%,rgba(15,20,40,.75) 100%)',
  snow:             'linear-gradient(to bottom,rgba(20,25,40,.45) 0%,rgba(30,35,55,.55) 100%)',
  fog:              'linear-gradient(to bottom,rgba(60,65,75,.5) 0%,rgba(80,85,95,.6) 100%)',
  storm:            'linear-gradient(to bottom,rgba(5,8,20,.55) 0%,rgba(10,12,30,.7) 100%)',
};


// ═══════════════════════════════════════════════════════════════════
// SECTION 3: SKY STATE LOGIC
// ═══════════════════════════════════════════════════════════════════

/**
 * Decides which Unsplash photo to use from the weather
 * condition and the time of day.
 *
 * @param {string} period  - value from skyPeriod()
 * @param {string} cond    - HA weather condition (sunny, rainy, etc.)
 * @returns {string}       - key for SKY_URLS and SKY_OVERLAYS
 */
function skyKey(period, cond) {
  const isNight   = period === 'night';
  const isSunrise = period === 'dawn' || period === 'sunrise';
  const isSunset  = period === 'sunset' || period === 'dusk';
  const isRainy   = ['rainy', 'pouring'].includes(cond);
  const isStormy  = ['lightning', 'lightning-rainy'].includes(cond);
  const isSnowy   = ['snowy', 'snowy-rainy'].includes(cond);
  const isCloudy  = cond === 'cloudy';
  const isPartly  = cond === 'partlycloudy';
  const isFog     = cond === 'fog';

  if (isFog)    return 'fog';
  if (isSnowy)  return 'snow';
  if (isStormy) return isNight ? 'night_storm' : 'storm';
  if (isRainy)  return isNight ? 'night_rain'  : 'rain';
  if (isCloudy) return isNight ? 'night_cloudy': 'cloudy';
  if (isPartly) return isNight ? 'night_cloudy': 'partlycloudy_day';
  if (isNight)  return 'night_clear';
  if (isSunrise)return 'dawn';
  if (period === 'morning')   return 'morning';
  if (period === 'noon')      return 'noon';
  if (period === 'afternoon') return 'afternoon';
  if (isSunset) return isCloudy ? 'sunset_cloudy' : 'sunset';
  return 'noon';
}

/**
 * Determines the period of the day from the sun elevation and
 * whether the sun is rising.
 *
 * Thresholds:
 *   elevation < -6°       → Night (below civil twilight)
 *   -6° ≤ el < 0°         → Dawn (rising) / Dusk (setting)
 *   0° ≤ el < 8°          → Sunrise / Sunset
 *   8° ≤ el < 35°, rising → Morning
 *   el ≥ 35°              → Noon
 *   8° ≤ el < 35°,!rising → Afternoon
 *
 * RULE: no sun at night, stars instead.
 *
 * @param {number}  el     - sun.sun elevation attribute (-90 to +90)
 * @param {boolean} rising - sun.sun rising attribute
 * @returns {string}       - 'night'|'dawn'|'sunrise'|'morning'|'noon'|'afternoon'|'sunset'|'dusk'
 */
function skyPeriod(el, rising) {
  if (el < -6)             return 'night';
  if (el >= -6 && el < 0)  return rising ? 'dawn'    : 'dusk';
  if (el >= 0  && el < 8)  return rising ? 'sunrise' : 'sunset';
  if (el >= 8  && el < 35 && rising) return 'morning';
  if (el >= 35)            return 'noon';
  if (el >= 8  && !rising) return 'afternoon';
  return 'day';
}

/**
 * Computes the moon phase mathematically.
 * Reference: 6 January 2000, a known new moon
 * Cycle: 29.53 days
 *
 * @returns {{ emoji: string, key: string }}  key → DS_I18N `moon.<key>`
 */
function moonPhase() {
  const KNOWN_NEW_MOON = new Date('2000-01-06T18:14:00Z');
  const CYCLE = 29.53058770576; // days
  const daysSince = (new Date() - KNOWN_NEW_MOON) / (1000 * 60 * 60 * 24);
  const phase = ((daysSince % CYCLE) + CYCLE) % CYCLE;

  if (phase < 1.85)  return { emoji: '🌑', key: 'new' };
  if (phase < 7.38)  return { emoji: '🌒', key: 'waxingCrescent' };
  if (phase < 9.22)  return { emoji: '🌓', key: 'firstQuarter' };
  if (phase < 14.77) return { emoji: '🌔', key: 'waxingGibbous' };
  if (phase < 16.61) return { emoji: '🌕', key: 'full' };
  if (phase < 22.15) return { emoji: '🌖', key: 'waningGibbous' };
  if (phase < 23.99) return { emoji: '🌗', key: 'lastQuarter' };
  if (phase < 28.07) return { emoji: '🌘', key: 'waningCrescent' };
  return { emoji: '🌑', key: 'new' };
}


// ═══════════════════════════════════════════════════════════════════
// SECTION 4: SVG EFFECTS
// ═══════════════════════════════════════════════════════════════════

/**
 * Star field SVG
 * Shown only at night with clear or partly cloudy weather.
 * Clear night → full brightness stars (opacity=1)
 * Partly cloudy night → faint stars (opacity=0.3)
 *
 * @param {number} opacity - star brightness (0.0 - 1.0)
 */
function starsSVG(opacity) {
  // Star positions as [x%, y%, radius]
  const stars = [
    [8,8,1.8],[18,4,1.2],[30,10,2],[45,6,1.5],[60,12,1],[72,5,1.8],[85,9,1.2],[92,18,1.5],
    [5,22,1],[15,28,1.5],[25,18,2],[38,24,1],[52,16,1.8],[65,22,1],[78,28,1.2],[90,32,1],
    [10,38,1.2],[22,44,1.8],[35,36,1],[48,42,2],[62,38,1.5],[75,45,1],[88,40,1.3],
    [3,52,1],[18,58,1.5],[32,50,1],[46,56,1.8],[60,52,1.2],[73,58,1],[87,54,1.5],
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 70"
    preserveAspectRatio="xMidYMid slice"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2">
    <style>@keyframes twk{0%,100%{opacity:0.15}50%{opacity:1}}</style>
    ${stars.map(([x, y, r], i) =>
      `<circle cx="${x}%" cy="${y}%" r="${r}" fill="white" opacity="${opacity}"
        style="animation:twk ${1 + (i * 0.07) % 2}s ease-in-out infinite;animation-delay:${i * 0.12}s"/>`
    ).join('')}
  </svg>`;
}

/**
 * Sun disc SVG: horizontal position from azimuth, vertical from elevation.
 * RULE: rendered only when elevation > -1 AND period !== 'night'.
 *
 * @param {number} azimuth   - sun direction (0-360°, 0=north, 90=east)
 * @param {number} elevation - sun elevation (-90 to +90°)
 */
function sunSVG(azimuth, elevation) {
  // Azimuth 60°-210° → X 5%-95%
  const x = Math.max(5, Math.min(95, ((azimuth - 60) / 150) * 100));
  // Elevation 0°-70° → Y 85%-5% (up = smaller Y)
  const y = Math.max(5, Math.min(85, 100 - (elevation / 70) * 80));
  // Low sun (dawn/sunset) → orange; high sun → yellow
  const isWarm = elevation < 15;
  const color  = isWarm ? '#fb923c' : '#fde68a';
  const glow   = isWarm ? 'rgba(249,115,22,.5)' : 'rgba(253,230,138,.4)';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2">
    <defs>
      <radialGradient id="sunG" cx="${x}%" cy="${y}%" r="12%" gradientUnits="userSpaceOnUse">
        <stop offset="0%"   stop-color="${color}" stop-opacity="1"/>
        <stop offset="30%"  stop-color="${color}" stop-opacity=".8"/>
        <stop offset="100%" stop-color="${glow}"  stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="${x}%" cy="${y}%" rx="12%" ry="12%" fill="url(#sunG)"/>
    <circle  cx="${x}%" cy="${y}%" r="3.5%" fill="${color}" opacity=".95"/>
  </svg>`;
}

/**
 * Moon phase badge, shown as an emoji in the top right corner.
 * Visible only on clear nights.
 * @param {{ emoji: string, key: string }} phase
 */
function moonSVG(phase) {
  return `<div style="position:absolute;top:8px;right:8px;z-index:4;font-size:22px;
    filter:drop-shadow(0 0 8px rgba(255,240,150,.6));pointer-events:none">${phase.emoji}</div>`;
}

/**
 * Rain effect SVG
 * @param {boolean} heavy - true = pouring (more and thicker drops)
 */
function rainSVG(heavy) {
  const count = heavy ? 24 : 16;
  const lines = Array.from({ length: count }, (_, i) =>
    `<line x1="${3 + i * (92 / count)}%" y1="0" x2="${2 + i * (92 / count)}%" y2="12%"
      stroke="rgba(147,197,253,.65)" stroke-width="${heavy ? 2 : 1.5}"
      style="animation:rfll ${0.7 + (i % 5) * 0.1}s linear infinite;animation-delay:${(i % 6) * 0.2}s"/>`
  ).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3">
    <style>@keyframes rfll{0%{transform:translateY(-12px);opacity:0}60%{opacity:1}100%{transform:translateY(110px);opacity:0}}</style>
    ${lines}
  </svg>`;
}

/**
 * Snow effect SVG: rotating, falling snowflakes
 */
function snowSVG() {
  const flakes = Array.from({ length: 18 }, (_, i) =>
    `<text x="${4 + i * 5.5}%" y="20%" font-size="12" fill="rgba(255,255,255,.75)"
      style="animation:sfll ${2 + (i % 4) * 0.3}s ease-in infinite;animation-delay:${(i % 5) * 0.5}s">❄</text>`
  ).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3">
    <style>@keyframes sfll{0%{transform:translateY(-10px) rotate(0);opacity:0}50%{opacity:.9}100%{transform:translateY(110px) rotate(180deg);opacity:0}}</style>
    ${flakes}
  </svg>`;
}

/**
 * Fog effect SVG: horizontally drifting fog bands
 */
function fogSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3">
    <style>@keyframes fogd{0%,100%{transform:translateX(0)}50%{transform:translateX(8px)}}</style>
    <rect x="-5%" y="25%" width="110%" height="14%" rx="4" fill="rgba(180,190,200,.25)" style="animation:fogd 6s ease-in-out infinite"/>
    <rect x="-5%" y="48%" width="110%" height="12%" rx="4" fill="rgba(160,170,185,.22)" style="animation:fogd 8s ease-in-out infinite reverse"/>
    <rect x="-5%" y="68%" width="110%" height="10%" rx="4" fill="rgba(140,150,165,.18)" style="animation:fogd 10s ease-in-out infinite"/>
  </svg>`;
}

/**
 * Lightning flash effect SVG
 * Lightning bolt + white screen flash animation
 */
function lightningFXSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3">
    <style>@keyframes lfl{0%,88%,100%{opacity:0}90%,96%{opacity:.8}}.lb{animation:lfl 3.5s ease-in-out infinite}</style>
    <polygon class="lb" points="58,20 50,48 56,48 48,78 66,44 58,44" fill="#fbbf24"/>
    <rect class="lb" x="0" y="0" width="100%" height="100%" fill="rgba(255,255,200,.04)"/>
  </svg>`;
}

/**
 * Builds the whole sky background.
 * Layer order (bottom to top):
 *   1. Unsplash photo
 *   2. Gradient overlay (readability)
 *   3. Stars (clear / partly cloudy night)
 *   4. Sun (daytime, never at night)
 *   5. Moon badge (clear night)
 *   6. Rain / snow / fog / lightning FX
 *
 * @param {string}  period    - output of skyPeriod()
 * @param {string}  cond      - HA weather condition
 * @param {number}  elevation - sun.sun elevation
 * @param {number}  azimuth   - sun.sun azimuth
 * @param {object}  moon      - output of moonPhase()
 */
function buildSkyBg(period, cond, elevation, azimuth, moon) {
  const isNight  = period === 'night';
  const isClear  = !['cloudy','rainy','pouring','lightning','lightning-rainy','snowy','snowy-rainy','fog','partlycloudy'].includes(cond);
  const isPartly = cond === 'partlycloudy';
  const isRainy  = cond === 'rainy' || cond === 'pouring';
  const isSnowy  = cond === 'snowy' || cond === 'snowy-rainy';
  const isStormy = cond === 'lightning' || cond === 'lightning-rainy';
  const isFog    = cond === 'fog';

  // NIGHT RULE: never show the sun at night
  const showSun   = !isNight && elevation > -1;
  // Stars only at night with clear or partly cloudy weather
  const showStars = isNight && (isClear || isPartly);
  const starOp    = isClear ? 1 : 0.3; // faint stars when partly cloudy

  const key      = skyKey(period, cond);
  const photoUrl = SKY_URLS[key]    || SKY_URLS.noon;
  const overlay  = SKY_OVERLAYS[key]|| SKY_OVERLAYS.noon;

  return `
    <!-- Layer 1: Unsplash photo -->
    <div style="position:absolute;inset:0;z-index:0;
      background:url('${photoUrl}') center/cover no-repeat;border-radius:inherit"></div>
    <!-- Layer 2: gradient overlay (readability) -->
    <div style="position:absolute;inset:0;z-index:1;
      background:${overlay};border-radius:inherit"></div>
    <!-- Layer 3: stars (night + clear/partly cloudy) -->
    ${showStars ? starsSVG(starOp) : ''}
    <!-- Layer 4: sun (daytime, by position) -->
    ${showSun ? sunSVG(azimuth, elevation) : ''}
    <!-- Layer 5: moon phase badge (night + clear) -->
    ${isNight && isClear ? moonSVG(moon) : ''}
    <!-- Layer 6: weather effects -->
    ${isRainy  ? rainSVG(cond === 'pouring') : ''}
    ${isSnowy  ? snowSVG() : ''}
    ${isFog    ? fogSVG() : ''}
    ${isStormy ? lightningFXSVG() : ''}
  `;
}


// ═══════════════════════════════════════════════════════════════════
// SECTION 5: ANIMATED WEATHER ICONS
// ═══════════════════════════════════════════════════════════════════

/**
 * Animated SVG icon per weather condition.
 * sunny        → rotating sun rays
 * partlycloudy → rotating sun + floating cloud
 * cloudy       → floating cloud
 * rainy        → falling rain drops
 * lightning    → lightning flash + rain
 * snowy        → rotating snowflakes
 * clear-night  → moon + twinkling stars
 * fog          → drifting fog bands
 * windy        → drifting wind lines
 */
const ICONS = {
  sunny: `<svg viewBox="0 0 64 64"><defs><radialGradient id="sg"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs><style>@keyframes spin{from{transform-origin:32px 32px;transform:rotate(0)}to{transform-origin:32px 32px;transform:rotate(360deg)}}.ray{animation:spin 8s linear infinite}</style><circle cx="32" cy="32" r="12" fill="url(#sg)"/><g class="ray" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="58"/><line x1="6" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="58" y2="32"/><line x1="14.1" y1="14.1" x2="19.8" y2="19.8"/><line x1="44.2" y1="44.2" x2="49.9" y2="49.9"/><line x1="49.9" y1="14.1" x2="44.2" y2="19.8"/><line x1="19.8" y1="44.2" x2="14.1" y2="49.9"/></g></svg>`,
  partlycloudy: `<svg viewBox="0 0 64 64"><defs><radialGradient id="sg2"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs><style>@keyframes spin2{from{transform-origin:22px 24px;transform:rotate(0)}to{transform-origin:22px 24px;transform:rotate(360deg)}}@keyframes cf{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}.r2{animation:spin2 8s linear infinite}.cl{animation:cf 3s ease-in-out infinite}</style><circle cx="22" cy="24" r="9" fill="url(#sg2)"/><g class="r2" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" opacity=".7"><line x1="22" y1="8" x2="22" y2="13"/><line x1="22" y1="35" x2="22" y2="40"/><line x1="6" y1="24" x2="11" y2="24"/><line x1="33" y1="24" x2="38" y2="24"/></g><g class="cl"><ellipse cx="38" cy="40" rx="14" ry="9" fill="#94a3b8"/><ellipse cx="28" cy="43" rx="10" ry="7" fill="#cbd5e1"/><ellipse cx="46" cy="43" rx="9" ry="6" fill="#cbd5e1"/><rect x="18" y="43" width="36" height="6" rx="3" fill="#cbd5e1"/></g></svg>`,
  cloudy: `<svg viewBox="0 0 64 64"><style>@keyframes cf2{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}.cl2{animation:cf2 3s ease-in-out infinite}</style><g class="cl2"><ellipse cx="32" cy="30" rx="18" ry="12" fill="#64748b"/><ellipse cx="20" cy="36" rx="12" ry="9" fill="#94a3b8"/><ellipse cx="44" cy="36" rx="11" ry="8" fill="#94a3b8"/><rect x="8" y="36" width="48" height="8" rx="4" fill="#94a3b8"/></g></svg>`,
  rainy: `<svg viewBox="0 0 64 64"><style>@keyframes rn{0%{transform:translateY(-8px);opacity:0}60%{opacity:1}100%{transform:translateY(18px);opacity:0}}.d1{animation:rn 1.2s ease-in infinite 0s}.d2{animation:rn 1.2s ease-in infinite .3s}.d3{animation:rn 1.2s ease-in infinite .6s}.d4{animation:rn 1.2s ease-in infinite .15s}.d5{animation:rn 1.2s ease-in infinite .45s}.d6{animation:rn 1.2s ease-in infinite .9s}</style><ellipse cx="32" cy="22" rx="18" ry="11" fill="#64748b"/><ellipse cx="20" cy="27" rx="11" ry="8" fill="#94a3b8"/><ellipse cx="44" cy="27" rx="10" ry="7" fill="#94a3b8"/><rect x="14" y="27" width="36" height="6" rx="3" fill="#94a3b8"/><line class="d1" x1="22" y1="37" x2="19" y2="46" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><line class="d2" x1="30" y1="37" x2="27" y2="46" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><line class="d3" x1="38" y1="37" x2="35" y2="46" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><line class="d4" x1="26" y1="40" x2="23" y2="49" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/><line class="d5" x1="34" y1="40" x2="31" y2="49" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/><line class="d6" x1="42" y1="37" x2="39" y2="46" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/></svg>`,
  lightning: `<svg viewBox="0 0 64 64"><style>@keyframes fl{0%,90%,100%{opacity:0}92%,98%{opacity:1}}.bolt{animation:fl 2.5s ease-in-out infinite}@keyframes rn2{0%{transform:translateY(-6px);opacity:0}60%{opacity:1}100%{transform:translateY(14px);opacity:0}}.dr1{animation:rn2 1s ease-in infinite 0s}.dr2{animation:rn2 1s ease-in infinite .35s}.dr3{animation:rn2 1s ease-in infinite .7s}</style><ellipse cx="32" cy="20" rx="18" ry="10" fill="#475569"/><ellipse cx="20" cy="25" rx="11" ry="7" fill="#64748b"/><ellipse cx="44" cy="25" rx="10" ry="7" fill="#64748b"/><rect x="14" y="25" width="36" height="6" rx="3" fill="#64748b"/><line class="dr1" x1="20" y1="33" x2="17" y2="42" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><line class="dr2" x1="44" y1="33" x2="41" y2="42" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><line class="dr3" x1="28" y1="34" x2="25" y2="43" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/><polygon class="bolt" points="34,30 28,42 33,42 30,54 40,38 34,38" fill="#fbbf24"/></svg>`,
  'lightning-rainy': `<svg viewBox="0 0 64 64"><style>@keyframes fl2{0%,90%,100%{opacity:0}92%,98%{opacity:1}}.bolt2{animation:fl2 2.5s ease-in-out infinite}@keyframes rn3{0%{transform:translateY(-6px);opacity:0}60%{opacity:1}100%{transform:translateY(14px);opacity:0}}.dr4{animation:rn3 1s ease-in infinite 0s}.dr5{animation:rn3 1s ease-in infinite .35s}</style><ellipse cx="32" cy="20" rx="18" ry="10" fill="#475569"/><ellipse cx="20" cy="25" rx="11" ry="7" fill="#64748b"/><ellipse cx="44" cy="25" rx="10" ry="7" fill="#64748b"/><rect x="14" y="25" width="36" height="6" rx="3" fill="#64748b"/><line class="dr4" x1="22" y1="33" x2="19" y2="42" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><line class="dr5" x1="42" y1="33" x2="39" y2="42" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/><polygon class="bolt2" points="34,30 28,42 33,42 30,54 40,38 34,38" fill="#fbbf24"/></svg>`,
  snowy: `<svg viewBox="0 0 64 64"><style>@keyframes sw{0%{transform:translateY(-6px) rotate(0);opacity:0}50%{opacity:1}100%{transform:translateY(18px) rotate(180deg);opacity:0}}.sf1{animation:sw 2s ease-in infinite 0s}.sf2{animation:sw 2s ease-in infinite .5s}.sf3{animation:sw 2s ease-in infinite 1s}.sf4{animation:sw 2s ease-in infinite 1.5s}</style><ellipse cx="32" cy="22" rx="18" ry="11" fill="#94a3b8"/><ellipse cx="20" cy="27" rx="11" ry="8" fill="#cbd5e1"/><ellipse cx="44" cy="27" rx="10" ry="7" fill="#cbd5e1"/><rect x="14" y="27" width="36" height="6" rx="3" fill="#cbd5e1"/><text class="sf1" x="20" y="45" font-size="10" fill="#e2e8f0" text-anchor="middle">❄</text><text class="sf2" x="30" y="43" font-size="8" fill="#e2e8f0" text-anchor="middle">❄</text><text class="sf3" x="40" y="45" font-size="10" fill="#e2e8f0" text-anchor="middle">❄</text><text class="sf4" x="50" y="43" font-size="8" fill="#e2e8f0" text-anchor="middle">❄</text></svg>`,
  'clear-night': `<svg viewBox="0 0 64 64"><style>@keyframes twk{0%,100%{opacity:.3}50%{opacity:1}}.st{animation:twk 2s ease-in-out infinite}</style><path d="M32 10 C20 10 12 20 12 32 C12 44 20 52 32 52 C22 52 16 44 16 32 C16 20 22 12 32 10Z" fill="#e2e8f0"/><circle class="st" cx="48" cy="16" r="2" fill="#fde68a"/><circle class="st" cx="54" cy="28" r="1.5" fill="#fde68a" style="animation-delay:.5s"/><circle class="st" cx="44" cy="36" r="1" fill="#fde68a" style="animation-delay:1s"/></svg>`,
  fog: `<svg viewBox="0 0 64 64"><style>@keyframes fogm{0%,100%{transform:translateX(0);opacity:.5}50%{transform:translateX(6px);opacity:.9}}.fl{animation:fogm 3s ease-in-out infinite}</style><rect class="fl" x="8" y="18" width="48" height="6" rx="3" fill="#94a3b8"/><rect class="fl" x="12" y="30" width="40" height="6" rx="3" fill="#94a3b8" style="animation-delay:.5s"/><rect class="fl" x="8" y="42" width="48" height="6" rx="3" fill="#94a3b8" style="animation-delay:1s"/></svg>`,
  windy: `<svg viewBox="0 0 64 64"><style>@keyframes wnd{0%{transform:translateX(-4px)}50%{transform:translateX(4px)}100%{transform:translateX(-4px)}}.wl{animation:wnd 2s ease-in-out infinite}</style><path class="wl" d="M8 20 Q20 14 32 20 Q44 26 56 20" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><path class="wl" d="M8 32 Q24 24 40 32" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" style="animation-delay:.3s"/><path class="wl" d="M8 44 Q20 38 36 44" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round" style="animation-delay:.6s"/></svg>`,
  // Static icons (no animation) for conditions that used to fall back to "cloudy"
  pouring: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="20" rx="18" ry="11" fill="#475569"/><ellipse cx="20" cy="25" rx="11" ry="8" fill="#64748b"/><ellipse cx="44" cy="25" rx="10" ry="7" fill="#64748b"/><rect x="14" y="25" width="36" height="6" rx="3" fill="#64748b"/><g stroke="#3b82f6" stroke-width="3" stroke-linecap="round"><line x1="18" y1="36" x2="14" y2="50"/><line x1="26" y1="36" x2="22" y2="54"/><line x1="34" y1="36" x2="30" y2="50"/><line x1="42" y1="36" x2="38" y2="54"/><line x1="50" y1="36" x2="46" y2="50"/></g></svg>`,
  hail: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="20" rx="18" ry="11" fill="#64748b"/><ellipse cx="20" cy="25" rx="11" ry="8" fill="#94a3b8"/><ellipse cx="44" cy="25" rx="10" ry="7" fill="#94a3b8"/><rect x="14" y="25" width="36" height="6" rx="3" fill="#94a3b8"/><g fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1"><circle cx="20" cy="42" r="4"/><circle cx="32" cy="48" r="4"/><circle cx="44" cy="42" r="4"/><circle cx="26" cy="55" r="3"/><circle cx="40" cy="56" r="3"/></g></svg>`,
  'snowy-rainy': `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="20" rx="18" ry="11" fill="#64748b"/><ellipse cx="20" cy="25" rx="11" ry="8" fill="#cbd5e1"/><ellipse cx="44" cy="25" rx="10" ry="7" fill="#cbd5e1"/><rect x="14" y="25" width="36" height="6" rx="3" fill="#cbd5e1"/><g stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round"><line x1="20" y1="37" x2="17" y2="47"/><line x1="40" y1="37" x2="37" y2="47"/></g><text x="30" y="50" font-size="12" fill="#e2e8f0" text-anchor="middle">❄</text><text x="50" y="50" font-size="10" fill="#e2e8f0" text-anchor="middle">❄</text></svg>`,
  'windy-variant': `<svg viewBox="0 0 64 64"><ellipse cx="34" cy="20" rx="16" ry="10" fill="#64748b"/><ellipse cx="24" cy="25" rx="10" ry="7" fill="#94a3b8"/><ellipse cx="44" cy="25" rx="9" ry="6" fill="#94a3b8"/><rect x="16" y="25" width="36" height="6" rx="3" fill="#94a3b8"/><g fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"><path d="M8 40 Q24 34 40 40 Q48 43 56 40"/><path d="M8 50 Q20 45 34 50"/></g></svg>`,
  exceptional: `<svg viewBox="0 0 64 64"><path d="M32 8 L58 54 H6 Z" fill="#f59e0b" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/><rect x="29" y="22" width="6" height="18" rx="3" fill="#1f2937"/><circle cx="32" cy="47" r="3.5" fill="#1f2937"/></svg>`,
};

/** Weather popup closes by itself after this long without interaction (ms) */
const DS_WX_POPUP_MS = 60 * 1000;
/** Transport popup closes itself after this long without interaction (03.02) */
const DS_TR_POPUP_MS = 60 * 1000;

/**
 * Returns the weather icon as an HTML div.
 * @param {string} condition - HA condition string
 * @param {string} size      - CSS size, e.g. '48px'
 */
function icon(condition, size = '48px') {
  const svg = ICONS[condition] || ICONS.cloudy;
  return `<div style="width:${size};height:${size};flex-shrink:0">${svg}</div>`;
}


// ═══════════════════════════════════════════════════════════════════
// SECTION 6: HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════

/**
 * Returns a colour for a temperature.
 * 0°C → blue, 10° → green, 20° → yellow, 28° → orange, 35°+ → red
 * Used in the hourly bar chart.
 */
function tempColor(t) {
  if (t <= 0)  return '#60a5fa'; // blue: cold
  if (t <= 10) return '#34d399'; // green: cool
  if (t <= 20) return '#fde68a'; // yellow: mild
  if (t <= 28) return '#fb923c'; // orange: warm
  return '#f87171';              // red: hot
}

/**
 * Tells whether a datetime string falls in night hours
 * (before 06:00 or after 21:00 → night).
 * Used for the day/night colours of the hourly bar chart.
 */
function isNightHour(datetime) {
  const h = new Date(datetime).getHours();
  return h < 6 || h >= 21;
}


// ═══════════════════════════════════════════════════════════════════
// SECTION 7: MAIN WEB COMPONENT CLASS
// ═══════════════════════════════════════════════════════════════════

/**
 * Deep Space Dashboard: main Lovelace card class
 *
 * HA's custom card system uses this class as follows:
 *   1. setConfig(config)  → receives the YAML configuration
 *   2. set hass(hass)     → called on every entity update
 *   3. _render()          → updates the Shadow DOM
 *
 * Shadow DOM isolates the CSS: styles inside do not affect the page,
 * and page styles do not affect the card.
 */
// ═══════════════════════════════════════════════════════════════════
// SECTION 6B: HA REGISTRY MODEL: FLOOR → AREA → DEVICE/ENTITY
// Requirements 2–3 (K1): floors, rooms and devices come from the HA registries
// (hass.floors / hass.areas / hass.devices / hass.entities).
// Same source and same filter as HA's own "Areas" dashboard:
// hidden entities and configuration/diagnostic entities (entity_category) are not shown.
// ═══════════════════════════════════════════════════════════════════

/** Domains never shown in the card/floor plan/plan views. Extended with YAML: exclude_domains. */
const DS_EXCLUDED_DOMAINS = [
  'device_tracker', 'update', 'select', 'image', 'event', 'button', 'number', 'text',
  'notify', 'conversation', 'tts', 'stt', 'wake_word', 'zone', 'person', 'sun', 'weather',
];

/** Domains shown as control cards (order = order on screen). All others become sensor chips. */
/** Thermostat history chart window (03.12) */
const DS_CLIM_HIST_MS = 8 * 3600e3;
const DS_CONTROL_DOMAINS = ['light', 'switch', 'fan', 'input_boolean', 'climate', 'media_player', 'cover', 'vacuum', 'lock', 'camera', 'scene', 'script'];

/** Domains toggled on tap. All others open HA's more-info dialog on tap. */
const DS_TOGGLE_DOMAINS = ['light', 'switch', 'fan', 'input_boolean'];

/** Floor colour palette (can be changed per floor with YAML floor_colors) */
const DS_FLOOR_PALETTE = ['#10b981', '#6366f1', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#ef4444'];

// ── Themes (work package 06) ─────────────────────────────────────────
// The card CSS reads its colours, font, corner scale and blur from CSS custom properties (--ds-*) set on :host.
// A theme is a set of values for these tokens. "Default" is the original Deep Space look and the base of every
// theme: another theme only overrides the tokens it changes. *-rgb tokens hold "r,g,b" channels so the CSS can
// use them with any alpha: rgba(var(--ds-fg-rgb), .4).
const DS_THEME_DEFAULT = {
  id: 'default',
  name: { en: 'Default', tr: 'Varsayılan', de: 'Standard', es: 'Predeterminado' },
  // Main colours shown on the theme tile (Admin Panel → Theme)
  palette: [
    { name: 'Deep space', hex: '#0d0221' }, { name: 'Nebula', hex: '#4a1575' }, { name: 'Violet', hex: '#a78bfa' },
    { name: 'Pink', hex: '#db2777' }, { name: 'Amber', hex: '#fbbf24' }, { name: 'Mint', hex: '#4ade80' },
  ],
  tokens: {
    // Type and shape
    '--ds-font': "'Inter', system-ui, sans-serif",
    '--ds-radius-k': '1',                    // multiplies every px corner radius
    '--ds-glass-blur': '16px',               // popup / glass backdrop blur
    '--ds-blob-blur': '80px',                // ambient blobs behind the grid
    // Backgrounds
    '--ds-bg': 'linear-gradient(145deg, #0d0221 0%, #1a0638 18%, #2d0d5c 36%, #4a1575 54%, #3d0f5c 72%, #1a0638 100%)',
    '--ds-blob1-rgb': '130,40,240',
    '--ds-blob2-rgb': '200,40,120',
    '--ds-popup-bg': 'linear-gradient(145deg,#0d0221,#2d0d5c 40%,#1a0638)',
    '--ds-panel-bg': 'linear-gradient(160deg, #0d0221, #28104a)',   // Admin Panel
    '--ds-modal-bg': '#1a0b33',
    '--ds-bg0-rgb': '13,2,33',               // darkest background (rings, plan nodes)
    '--ds-ink': '#1a0638',                   // dark text/border on bright surfaces
    '--ds-tile-rgb': '20,10,40',             // room / device tiles (Card view)
    '--ds-tile-hover-rgb': '40,22,70',
    // Foreground: text, glass surfaces and borders are fg with alpha; shade is the dark overlay colour
    '--ds-fg-rgb': '255,255,255',
    '--ds-shade-rgb': '0,0,0',
    // Accents and states
    '--ds-accent-rgb': '167,139,250',
    '--ds-accent-soft': '#c4b5fd',
    '--ds-accent2-rgb': '244,114,182',       // shopping
    '--ds-accent2-strong-rgb': '219,39,119',
    '--ds-accent2-soft': '#f9a8d4',
    '--ds-warn-rgb': '251,191,36',
    '--ds-danger-rgb': '248,113,113',
    '--ds-danger-strong-rgb': '239,68,68',
    '--ds-ok-rgb': '74,222,128',
    '--ds-ok-strong-rgb': '34,197,94',
    '--ds-info-rgb': '96,165,250',
    '--ds-heat': '#f97316',
    // Plan views (2D vector plans)
    '--ds-plan-wall': '#d9d2f0',
    '--ds-plan-mass': '#0b0716',
    '--ds-plan-win': '#7dd3fc',
    '--ds-plan-chip-rgb': '10,6,24',
  },
};

/** CSS declarations of a theme's tokens (Default tokens first, then the theme's overrides) */
function dsThemeVars(theme, fileUrl) {
  const t = Object.assign({}, DS_THEME_DEFAULT.tokens, theme?.tokens);
  return Object.entries(t).map(([k, v]) => `${k}: ${fileUrl ? dsThemeFiles(v, fileUrl) : v};`).join(' ');
}

/**
 * Theme files in tokens and CSS: url(%THEME%/bg.webp) points to a file in the theme's own folder.
 * fileUrl(name) gives its URL (bundled folder, GitHub folder or embedded data URI); unknown → none.
 */
function dsThemeFiles(text, fileUrl) {
  return String(text).replace(/url\(\s*['"]?%THEME%\/([\w.-]+)['"]?\s*\)/g, (m, f) => {
    const u = fileUrl(f);
    return u ? `url("${String(u).replace(/"/g, '%22')}")` : 'none';
  });
}

/**
 * Theme sources (Admin Panel → 🎨 Theme tab):
 *   bundled  themes/<id>/ next to the card file, listed in themes/index.json; loaded on demand
 *   GitHub   the same folder of the public repository (dist/themes/); "Install" copies the theme into the
 *            dashboard config (admin.themes.<id>), so it works without internet afterwards
 * A theme folder holds theme.json ({ id, name, author, version, tokens, css }), thumb.webp and preview.webp.
 * Themes are data, never code: tokens and CSS are checked by dsThemeClean before use.
 */
const DS_THEMES = { default: DS_THEME_DEFAULT };   // bundled themes loaded so far (id → theme)
const DS_THEME_LOADING = {};
const DS_THEME_IDX = {};                            // index promises per base URL
const DS_THEME_REMOTE = DS_CREDITS.repo
  ? DS_CREDITS.repo.replace('https://github.com/', 'https://raw.githubusercontent.com/') + '/main/dist/themes/' : '';
const DS_THEME_ID_RX = /^[a-z0-9][a-z0-9-]{0,40}$/;

/** Validated copy of a theme object (null if unusable): only --ds-* tokens, no rule break-outs, no @import */
function dsThemeClean(t, id) {
  if (!t || typeof t !== 'object') return null;
  const tid = id || t.id;
  if (typeof tid !== 'string' || !DS_THEME_ID_RX.test(tid) || tid === 'default') return null;
  const tokens = {};
  Object.entries(t.tokens || {}).forEach(([k, v]) => {
    if (/^--ds-[a-z0-9-]+$/.test(k) && typeof v === 'string' && v.length < 500 && !/[;{}<]/.test(v)) tokens[k] = v;
  });
  const css = typeof t.css === 'string' && t.css.length < 50000 && !/@import|<\//i.test(t.css) ? t.css : '';
  const name = {};
  Object.entries(t.name || {}).forEach(([k, v]) => { if (DS_LANGS[k] && typeof v === 'string') name[k] = v.slice(0, 60); });
  return {
    id: tid, name, tokens, css,
    author: typeof t.author === 'string' ? t.author.slice(0, 60) : '',
    palette: (Array.isArray(t.palette) ? t.palette : []).slice(0, 8)
      .filter(c => c && typeof c.hex === 'string' && /^#[0-9a-f]{3,8}$/i.test(c.hex))
      .map(c => ({ hex: c.hex, name: typeof c.name === 'string' ? c.name.slice(0, 30) : '' })),
    version: typeof t.version === 'string' ? t.version.slice(0, 20) : '',
  };
}

/** Index entries of a theme folder: [{ id, name, author, version }] ([] if missing / unreachable) */
function dsThemeIndex(base) {
  if (!base) return Promise.resolve([]);
  if (base === DS_THEME_EMBED) {
    const j = dsThemeEmbedded('index.json');
    return Promise.resolve((Array.isArray(j?.themes) ? j.themes : []).map(e => dsThemeClean(e)).filter(Boolean));
  }
  if (!DS_THEME_IDX[base]) {
    DS_THEME_IDX[base] = fetch(`${base}index.json?v=${DS_VERSION}`, { cache: 'no-cache' })
      // 404 = the folder has no themes yet (e.g. a repository without dist/themes/): an empty list, not an error
      .then(r => (r.ok ? r.json() : r.status === 404 ? { themes: [] } : Promise.reject(new Error('HTTP ' + r.status))))
      .then(j => (Array.isArray(j?.themes) ? j.themes : []).map(e => dsThemeClean(e)).filter(Boolean))
      .catch(e => { delete DS_THEME_IDX[base]; console.warn('[deep-space] theme index not loaded:', base, e?.message || e); return null; });
  }
  return DS_THEME_IDX[base];
}

/** theme.json of one theme folder (validated), or throws */
async function dsThemeFetch(base, id) {
  if (base === DS_THEME_EMBED) {
    const e = dsThemeClean(dsThemeEmbedded(`${id}/theme.json`), id);
    if (!e) throw new Error('not embedded');
    return e;
  }
  const r = await fetch(`${base}${id}/theme.json?v=${DS_VERSION}`, { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const t = dsThemeClean(await r.json(), id);
  if (!t) throw new Error('invalid theme.json');
  return t;
}

/** Display name of a theme (or index entry) in a language */
function dsThemeName(t, lang) {
  return (t?.name && (t.name[lang] || t.name.en)) || t?.id || '';
}

/** Palette of a theme: its own list, else derived from its tokens (background, accents, states) */
function dsThemePalette(t) {
  if (t?.palette?.length) return t.palette;
  const k = Object.assign({}, DS_THEME_DEFAULT.tokens, t?.tokens);
  const hex = rgb => '#' + String(rgb).split(',').map(n => (+n || 0).toString(16).padStart(2, '0')).join('');
  const bg = (String(k['--ds-bg']).match(/#[0-9a-f]{6}/gi) || []);
  return [...bg.slice(0, 2), ...['--ds-accent-rgb', '--ds-accent2-rgb', '--ds-warn-rgb', '--ds-ok-rgb'].map(n => hex(k[n]))]
    .map(h => ({ hex: h, name: '' }));
}

/** Embedded theme files (window.DS_THEME_FILES, sim opened from disk / single-file sim), else null */
const DS_THEME_EMBED = 'embedded:';
function dsThemeEmbedded(path) {
  const f = window.DS_THEME_FILES;
  return f && Object.prototype.hasOwnProperty.call(f, path) ? JSON.parse(JSON.stringify(f[path])) : null;
}

/**
 * Last active theme of this browser (per device convenience): a bundled theme is drawn with it at once
 * while its file is still loading, so a tablet restart does not flash the Default look.
 */
function dsThemeCacheGet() {
  try { return JSON.parse(localStorage.getItem('ds-theme') || 'null'); } catch (e) { return null; }
}
function dsThemeCacheSet(t) {
  try {
    if (!t || t.id === 'default') localStorage.removeItem('ds-theme');
    else localStorage.setItem('ds-theme', JSON.stringify({ id: t.id, tokens: t.tokens || {}, css: t.css || '' }));
  } catch (e) { /* storage unavailable */ }
}

/** Emoji for HA mdi icons (so the card looks the same outside HA, e.g. in the simulation) */
const DS_MDI_EMOJI = {
  'mdi:flower-tulip': '🌷', 'mdi:flower': '🌼', 'mdi:gate': '🚧', 'mdi:home-floor-0': '🏠',
  'mdi:home-floor-1': '🏡', 'mdi:home-floor-2': '🏘️', 'mdi:home-floor-b': '🧱', 'mdi:food-turkey': '🍳',
  'mdi:silverware': '🍽️', 'mdi:sofa': '🛋️', 'mdi:door-open': '🚪', 'mdi:bathtub': '🛁',
  'mdi:bed': '🛏️', 'mdi:bed-king': '🛏️', 'mdi:chair-rolling': '💻', 'mdi:washing-machine': '🧺',
  'mdi:heat-pump-outline': '♨️', 'mdi:garage': '🚗', 'mdi:stairs': '🪜', 'mdi:sofa-outline': '🛋️',
};

/** mdi:… → emoji; unknown icons by keyword, otherwise the default */
function dsIcon(mdi, fallback) {
  if (!mdi) return fallback;
  if (DS_MDI_EMOJI[mdi]) return DS_MDI_EMOJI[mdi];
  const k = mdi.replace('mdi:', '');
  if (k.includes('floor')) return '🏠';
  if (k.includes('bed')) return '🛏️';
  if (k.includes('flower') || k.includes('tree') || k.includes('grass')) return '🌿';
  if (k.includes('door')) return '🚪';
  return fallback;
}

/** Vector plan furniture types: [fill colour, 3D height (units)] */
const DS_FURN = {
  table: ['#8b6b4a', .75], chair: ['#6b5b73', .45], sofa: ['#1e3a8a', .7], armchair: ['#cbb994', .7],
  bed: ['#dfe3ea', .5], desk: ['#d6d3d1', .75], rug: ['rgba(230,225,215,.18)', .02], cabinet: ['#e2e8f0', .9],
  wardrobe: ['#e2e8f0', 1.4], counter: ['#7a5a3a', .9], sink: ['#cbd5e1', .92], stove: ['#4b5563', .92],
  fridge: ['#cbd5e1', .9], toilet: ['#f1f5f9', .4], bath: ['#f1f5f9', .55], stairs: ['#a0763f', .5],
  tv: ['#4d7c0f', .5], plant: ['#16a34a', .8], lamp: ['#fde68a', .9], sidetable: ['#57534e', .55],
};

/** Furniture footprint polygon: (rotated) rectangle or circle (12-gon) */
function dsFootprint(f) {
  if (f.r != null) {
    return Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return [f.cx + Math.cos(a) * f.r, f.cy + Math.sin(a) * f.r];
    });
  }
  const cx = f.x + f.w / 2, cy = f.y + f.d / 2, t = ((f.rot || 0) * Math.PI) / 180;
  return [[-f.w / 2, -f.d / 2], [f.w / 2, -f.d / 2], [f.w / 2, f.d / 2], [-f.w / 2, f.d / 2]]
    .map(([x, y]) => [cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t)]);
}

/** Footprint rectangle of a wall segment */
function dsWallFootprint([x1, y1, x2, y2, t]) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len * t / 2, ny = (x2 - x1) / len * t / 2;
  return [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]];
}

const dsCentroid = poly => [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];

/** Is the point inside the polygon (ray casting) */
function dsInPoly([x, y], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** n evenly spread points inside a polygon (automatic device icon positions). step: grid spacing */
function dsAutoPoints(poly, n, step) {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const cand = [];
  for (let y = Math.min(...ys) + step; y < Math.max(...ys) - step / 2; y += step)
    for (let x = Math.min(...xs) + step * .7; x < Math.max(...xs) - step / 2; x += step)
      if (dsInPoly([x, y], poly)) cand.push([x, y]);
  if (!cand.length) cand.push(dsCentroid(poly));
  return Array.from({ length: n }, (_, i) => cand[Math.floor(((i + 0.5) * cand.length) / n) % cand.length]);
}

/** Makes text written into HTML safe */
/**
 * Hex colour (#rgb / #rrggbb) with alpha as rgba(). Fallback for CSS color-mix(), which the wall tablet's
 * WebView (Chrome 101) does not support (Chrome 111+). Other colour strings are returned unchanged.
 */
function dsAlpha(color, a) {
  let h = String(color || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(x => x + x).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return color;
  const n = parseInt(h, 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}

/** Opaque mix of colour `a` (share t) over `base`, both '#rrggbb' → 'rgb()'; non-hex input returns `a` */
function dsMix(a, base, t) {
  const rgb = c => { let h = String(c || '').trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(x => x + x).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null; const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const x = rgb(a), y = rgb(base);
  if (!x || !y) return a;
  return `rgb(${x.map((v, i) => Math.round(v * t + y[i] * (1 - t))).join(',')})`;
}

function dsEsc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Preset icons in Admin Panel → ⚙ Icon dialog */
const DS_ICON_CHOICES = [
  '💡', '🛋️', '📺', '🔌', '🌡️', '💧', '🚪', '🪟', '🔥', '❄️', '🌀', '🧺', '🍽️', '☕', '🎵', '🔊', '📷', '🔒',
  '🤖', '🖥️', '💻', '🎮', '🛏️', '🚿', '🛁', '🚗', '⚡', '🌿', '🪴', '🕯️', '📡', '🧊', '🍳', '🧹', '🔔', '🐾',
];

/**
 * Device icon set (Admin Panel → ⚙ Icon): line icons on a 24×24 grid, 1.8 stroke, currentColor only,
 * so they follow the theme. Stored in admin.devices.<key>.icon as 'ds:<id>'.
 */
const DS_DEV_ICONS = {
  ledstrip: '<rect x="2.5" y="9" width="19" height="6" rx="1.5"/><circle cx="6.5" cy="12" r=".6" fill="currentColor"/><circle cx="10.2" cy="12" r=".6" fill="currentColor"/><circle cx="13.8" cy="12" r=".6" fill="currentColor"/><circle cx="17.5" cy="12" r=".6" fill="currentColor"/><path d="M6.5 6V4.5M12 6V4.5M17.5 6V4.5M6.5 18v1.5M12 18v1.5M17.5 18v1.5"/>',
  floorlamp: '<path d="M8 3h8l2.5 6h-13z"/><path d="M12 9v11.5M8.5 21h7"/>',
  desklamp: '<path d="M6 21h8M10 21l-3-7 6-6"/><path d="M13.5 7.5 15 3l6 6-4.5 1.5z"/><path d="M19.5 13.5l.8 1.6M16.8 14.8l.3 1.7"/>',
  walllamp: '<path d="M4 4v16"/><path d="M4 14h5a3 3 0 0 0 3-3v-1"/><path d="M8.5 4h7l1.5 6h-10z"/><path d="M15.5 14l1.5 1.5M18.5 12.5l1.5.5"/>',
  spot: '<path d="M3 3h18M12 3v3"/><path d="M8.5 6h7l1.5 7h-10z"/><path d="M7 16l-2 4.5M12 16v5M17 16l2 4.5"/>',
  ceiling: '<path d="M4 3h16M12 3v5"/><path d="M5 15a7 7 0 0 1 14 0z"/><path d="M10 15a2 2 0 0 0 4 0"/><path d="M12 19.5V21M7.5 18.5l-1 1.2M16.5 18.5l1 1.2"/>',
  nightlight: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/><path d="M17 3v3M15.5 4.5h3"/>',
  washer: '<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M4 7h16M7 4.8h.01M9.5 4.8h.01"/><circle cx="12" cy="14" r="4.5"/><path d="M7.6 14.5c1.5-1 3-1 4.4 0s2.9 1 4.4 0"/>',
  dryer: '<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M4 7h16M7 4.8h.01"/><circle cx="16.5" cy="4.8" r=".8"/><circle cx="12" cy="14" r="4.5"/><path d="M10.5 12c.7.7.7 1.4 0 2.1s-.7 1.4 0 2.1M13.5 12c.7.7.7 1.4 0 2.1s-.7 1.4 0 2.1"/>',
  vacuum: '<circle cx="12" cy="12" r="9"/><path d="M5.2 9a7.5 7.5 0 0 1 13.6 0"/><circle cx="12" cy="13.5" r="2.2"/>',
  radiator: '<rect x="3" y="4" width="3.5" height="15" rx="1.75"/><rect x="7.5" y="4" width="3.5" height="15" rx="1.75"/><rect x="12" y="4" width="3.5" height="15" rx="1.75"/><rect x="16.5" y="4" width="3.5" height="15" rx="1.75"/><path d="M5 19v2M18 19v2"/>',
  vent: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M7 8h10M7 12h10M7 16h10"/>',
  fan: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2c-1-3.5 0-7.2 3-7.2 2.6 0 2.2 4-1.4 6.6"/><path d="M12 10.2c-1-3.5 0-7.2 3-7.2 2.6 0 2.2 4-1.4 6.6" transform="rotate(120 12 12)"/><path d="M12 10.2c-1-3.5 0-7.2 3-7.2 2.6 0 2.2 4-1.4 6.6" transform="rotate(240 12 12)"/>',
  standfan: '<circle cx="12" cy="9" r="6.5"/><circle cx="12" cy="9" r="1.2"/><path d="M12 3.8v4M12 10.2v4M6.8 9h4M13.2 9h4"/><path d="M12 15.5V21M7.5 21h9"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  tablet: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M18.5 12h.01"/>',
  tv: '<rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
  computer: '<rect x="2.5" y="4" width="13" height="10" rx="1.2"/><path d="M6 18.5h6M9 14v4.5"/><rect x="17.5" y="4" width="4" height="15" rx="1"/><path d="M19.5 7h.01"/>',
  evcharger: '<rect x="4" y="3" width="10" height="18" rx="2"/><path d="M3 21h12"/><path d="M10 7l-2.5 4h3L8 15"/><path d="M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8M19.5 4.5V8M22 4.5V8"/>',
};

/** Groups of the device icon picker, in order: [i18n group key suffix, icon ids] */
const DS_DEV_ICON_GROUPS = [
  ['light', ['ceiling', 'floorlamp', 'desklamp', 'walllamp', 'spot', 'ledstrip', 'nightlight']],
  ['appliance', ['washer', 'dryer', 'vacuum']],
  ['climate', ['radiator', 'vent', 'fan', 'standfan']],
  ['electronics', ['tv', 'computer', 'tablet', 'phone']],
  ['mobility', ['evcharger']],
];

/** Is the admin icon value one of the device icon set ('ds:<id>') */
const dsIsDevIcon = icon => typeof icon === 'string' && icon.startsWith('ds:') && !!DS_DEV_ICONS[icon.slice(3)];

/** Device icon as inline SVG; `attrs` adds attributes (size, position, colour) */
function dsDevIconSvg(icon, attrs = '') {
  const body = DS_DEV_ICONS[String(icon).replace(/^ds:/, '')];
  return body ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${attrs}>${body}</svg>` : '';
}

/** Admin Panel gear icon (mdi:cog) */
const DS_GEAR_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1s.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64z"/></svg>';

/** Colour button on light cards (mdi:palette); SVG, not emoji, so it shows on old Android WebViews too (T4) */
const DS_PALETTE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 12a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 17.5 9a1.5 1.5 0 0 1 1.5 1.5 1.5 1.5 0 0 1-1.5 1.5m-3-4A1.5 1.5 0 0 1 13 6.5 1.5 1.5 0 0 1 14.5 5 1.5 1.5 0 0 1 16 6.5 1.5 1.5 0 0 1 14.5 8m-5 0A1.5 1.5 0 0 1 8 6.5 1.5 1.5 0 0 1 9.5 5 1.5 1.5 0 0 1 11 6.5 1.5 1.5 0 0 1 9.5 8m-3 4A1.5 1.5 0 0 1 5 10.5 1.5 1.5 0 0 1 6.5 9 1.5 1.5 0 0 1 8 10.5 1.5 1.5 0 0 1 6.5 12M12 3a9 9 0 0 0-9 9 9 9 0 0 0 9 9 1.5 1.5 0 0 0 1.5-1.5c0-.39-.15-.74-.39-1-.23-.27-.38-.62-.38-1a1.5 1.5 0 0 1 1.5-1.5H16a5 5 0 0 0 5-5c0-4.42-4.03-8-9-8z"/></svg>';

/** Light colour modes that can show any colour (light.turn_on hs_color) */
const DS_COLOR_MODES = ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'];
/** Preset colours of the colour popup: [hue, saturation] */
const DS_LC_PRESETS = [[0, 100], [25, 100], [45, 100], [60, 100], [100, 100], [150, 100],
  [180, 100], [205, 100], [235, 100], [270, 100], [300, 100], [330, 100]];
/** Colour popup closes by itself after this long without interaction (ms) */
const DS_LC_POPUP_MS = 60 * 1000;

/** Hue/saturation (0–360, 0–100) → '#rrggbb' at full value (like HA's hs_color → rgb_color) */
function dsHsHex(h, s) {
  const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (1 - s / 100 * Math.max(0, Math.min(k, 4 - k, 1)))); };
  return '#' + [f(5), f(3), f(1)].map(c => c.toString(16).padStart(2, '0')).join('');
}

/** Colour temperature (K) → approximate '#rrggbb' for the white tone swatches */
function dsKelvinHex(k) {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return '#' + [r, g, b].map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('');
}

/** Entity icon: domain + device_class */
function dsEntityIcon(domain, dc) {
  const SENSOR = { temperature: '🌡️', humidity: '💧', battery: '🔋', power: '⚡', energy: '⚡', voltage: '⚡',
    current: '⚡', timestamp: '🕒', duration: '⏱️', illuminance: '☀️', pressure: '🧭', water: '🚰', data_rate: '📶' };
  const BINARY = { door: '🚪', window: '🪟', opening: '🚪', garage_door: '🚗', motion: '🏃', occupancy: '🏃',
    connectivity: '📶', battery: '🔋', power: '⚡', problem: '⚠️', heat: '🔥', moisture: '💧', smoke: '🔥', lock: '🔒' };
  const DOMAIN = { light: '💡', switch: '🔌', fan: '🌀', input_boolean: '🔘', climate: '🌡️', media_player: '📺',
    cover: '🪟', vacuum: '🧹', lock: '🔒', camera: '📷', scene: '🎬', script: '📜' };
  if (domain === 'sensor') return SENSOR[dc] || '📊';
  if (domain === 'binary_sensor') return BINARY[dc] || '◉';
  return DOMAIN[domain] || '◻️';
}

// ── Card registry and slots (work package 03.00) ───────────────────
// The dashboard has fixed placeholders (slots): sidebar S1–S5 (stacked top to bottom) and
// bottom bar B1–B5. A card module registers itself in DS_CARDS and declares which zones it fits.
// The admin saves the assignment in `admin.layout` ({ slot: card id | null }); a card sits in one slot only.
// Empty slots are not drawn on the dashboard. Without `admin.layout` the default layout applies.
//
// Card contract (dsRegisterCard):
//   id      unique card id (stored in admin.layout)
//   name    DS_I18N key of the display name (or `label`: a literal name, e.g. from YAML)
//   icon    emoji for lists and thumbnails
//   zones   ['sb'] sidebar, ['bb'] bottom bar, or both
//   render  (dash, ctx) => HTML; `dash` is the dashboard element, ctx = { slot, zone, sky }
//   thumb   optional (dash) => HTML for the Admin card list (default: icon + name)
//   defaults optional default settings (later: admin.cards.<id>)
//   settings optional { html(dash), bind(dash, el, redraw) }: settings form shown in the Card Layout tab when
//            the card is selected; values via dash._cardCfg(id) / dash._cardCfgSet(id, patch) → admin.cards.<id>
// Event handlers are still bound by the dashboard after each render (by element id / class).
// Each `quick_bar` YAML item becomes its own bottom bar card (`quick.<entity_id>`, see dsQuickCard).
const DS_SLOTS = { sb: ['S1', 'S2', 'S3', 'S4', 'S5'], bb: ['B1', 'B2', 'B3', 'B4', 'B5'] };
// Default sidebar; the default bottom bar is quick_bar items, then All Lights and Security (_layoutDefault)
const DS_LAYOUT_DEFAULT = { S1: 'weather', S2: 'transport' };
// quick_bar colours: [background, border, text]
const DS_QB_COLORS = {
  amber: ['rgba(var(--ds-warn-rgb),.08)', 'rgba(var(--ds-warn-rgb),.3)', 'rgb(var(--ds-warn-rgb))'],
  blue: ['rgba(var(--ds-info-rgb),.08)', 'rgba(var(--ds-info-rgb),.3)', 'rgb(var(--ds-info-rgb))'],
  purple: ['rgba(var(--ds-accent-rgb),.08)', 'rgba(var(--ds-accent-rgb),.3)', 'rgb(var(--ds-accent-rgb))'],
  green: ['rgba(var(--ds-ok-rgb),.08)', 'rgba(var(--ds-ok-rgb),.3)', 'rgb(var(--ds-ok-rgb))'],
  red: ['rgba(var(--ds-danger-rgb),.08)', 'rgba(var(--ds-danger-rgb),.3)', 'rgb(var(--ds-danger-rgb))'],
};

/** Bottom bar box (.qi) shared by the bar cards */
function dsQiHtml(label, value, color, attrs = '') {
  const [bg, bd, tx] = DS_QB_COLORS[color] || ['rgba(var(--ds-fg-rgb),.05)', 'rgba(var(--ds-fg-rgb),.1)', 'rgb(var(--ds-fg-rgb))'];
  return `<div class="qi" ${attrs} style="background:${bg};border-color:${bd}">
    <div class="ql">${label}</div>
    <div class="qv" style="color:${tx}">${value}</div>
  </div>`;
}

/** Mini thumbnail of a bar card for the Admin card list */
function dsQiThumb(label, value, color) {
  const [bg, bd, tx] = DS_QB_COLORS[color] || ['rgba(var(--ds-fg-rgb),.05)', 'rgba(var(--ds-fg-rgb),.1)', 'rgb(var(--ds-fg-rgb))'];
  return `<div class="cl-tq"><div style="background:${bg};border-color:${bd}"><small>${label}</small><b style="color:${tx}">${value}</b></div></div>`;
}

/** Card definition of one quick_bar YAML item ({ entity, name, color }); a tap opens more-info */
function dsQuickCard(q) {
  const label = dsEsc(q.name || q.entity);
  return {
    id: 'quick.' + q.entity, label: q.name || q.entity, icon: '📟', zones: ['bb'],
    render: dash => dsQiHtml(label, dash._s(q.entity), q.color, `data-entity="${dsEsc(q.entity)}"`),
    thumb: dash => dsQiThumb(label, dash._s(q.entity), q.color),
  };
}
/** Local calendar day key 'YYYY-MM-DD' */
function dsDayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** 'YYYY-MM-DD' → local midnight Date (all-day calendar events); null if invalid */
function dsCalDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
/** Day key n days after a 'YYYY-MM-DD' key (pure calendar arithmetic, no time zone) */
function dsKeyAdd(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}
const DS_CARDS = {};
// Cache-busting version of www/deep-space/deep-space-shopping.js (raise it when the catalog changes)
const DS_SHOP_CATALOG_VER = 2;

/** Registers a card module (also available as window.dsRegisterCard for external modules) */
function dsRegisterCard(def) {
  if (!def?.id || typeof def.render !== 'function') return;
  DS_CARDS[def.id] = Object.assign({ zones: ['sb'], icon: '▫' }, def);
}
window.dsRegisterCard = window.dsRegisterCard || dsRegisterCard;

dsRegisterCard({
  id: 'weather', name: 'card.weather', icon: '🌤', zones: ['sb'],
  render: (dash, ctx) => dash._sidebarWxHtml(ctx.sky),
  thumb: dash => {
    const st = dash._hass?.states?.[dash._weatherEid()];
    const t = parseFloat(st?.attributes?.temperature);
    return `<div class="cl-tw">${icon(st?.state || 'sunny', '26px')}<b>${isNaN(t) ? '—' : Math.round(t) + '°'}</b></div>`;
  },
});
dsRegisterCard({
  id: 'lights', name: 'bar.allLights', icon: '💡', zones: ['bb'],
  // A tap turns all lights off (bound in _render via .all-lights)
  render: dash => dsQiHtml(dash._t('bar.allLights'), dash._t('bar.lightsOn', { n: dash._lightsOn() }), 'amber')
    .replace('class="qi"', 'class="qi all-lights"'),
  thumb: dash => dsQiThumb(dash._t('bar.allLights'), dash._t('bar.lightsOn', { n: dash._lightsOn() }), 'amber'),
});
dsRegisterCard({
  id: 'security', name: 'bar.security', icon: '🛡', zones: ['bb'],
  // Static indicator for now (a real entity can be added as a card setting)
  render: dash => dsQiHtml(dash._t('bar.security'), dash._t('bar.active'), 'green'),
  thumb: dash => dsQiThumb(dash._t('bar.security'), dash._t('bar.active'), 'green'),
});
dsRegisterCard({
  id: 'transport', name: 'card.transport', icon: '🚆', zones: ['sb'],
  render: dash => dash._transportHtml(),
  thumb: dash => {
    const deps = (dash._hass?.states?.[dash._transportEid()]?.attributes?.departures || [])
      .filter(d => d.minutes_until_departure >= 0).slice(0, 3);
    const rows = deps.length ? deps : [{ line: '—' }, { line: '—' }];
    return `<div class="cl-tt">${rows.map(d => `<div><i style="background:${dash._lineColor(d.transportation_type)}">${dsEsc(d.line)}</i>
      <span>${dsEsc(d.departure_time || '')}</span></div>`).join('')}</div>`;
  },
});

// Shopping list (work package 03.03): HA todo entity (default todo.shopping_list), items via todo/item/subscribe
dsRegisterCard({
  id: 'shopping', name: 'card.shopping', icon: '🛒', zones: ['sb', 'bb'],
  render: (dash, ctx) => (ctx.zone === 'bb' ? dash._shopBarHtml() : dash._shopSidebarHtml()),
  thumb: dash => {
    const rows = dash._shopOpen().slice(0, 3);
    return `<div class="cl-tt">${(rows.length ? rows : [{ summary: '—' }]).map(i => `<div><span>🛒</span>
      <span>${dsEsc(dash._shopParse(i.summary).name)}</span></div>`).join('')}</div>`;
  },
});

// Electricity (work package 03.06): reads HA Energy Dashboard prefs + recorder statistics (_enLoad)
dsRegisterCard({
  id: 'energy', name: 'card.energy', icon: '⚡', zones: ['bb'],
  render: dash => dash._enBarHtml(),
  thumb: dash => dsQiThumb('⚡ ' + dash._t('card.energy'), dash._enBarValue(), 'blue'),
});

// Internet usage (work package 03.07): FRITZ!Box sensors. Entity prefix: YAML `internet_prefix`,
// else auto-detected (_netPrefix), else the default below.
const DS_NET_PREFIX = 'fritz_box';
// Rate units → factor to Mbit/s
const DS_NET_UNITS = {
  'bit/s': 1e-6, 'kbit/s': 1e-3, 'Mbit/s': 1, 'Gbit/s': 1e3,
  'B/s': 8e-6, 'kB/s': 8e-3, 'KiB/s': 8.192e-3, 'MB/s': 8, 'MiB/s': 8.388608,
};

/** Entity id of a FRITZ!Box entity: dsNetEid(dash, 'download_throughput') → sensor.<prefix>_download_throughput */
function dsNetEid(dash, key, domain = 'sensor') {
  return `${domain}.${dash._netPrefix ? dash._netPrefix() : (dash._config?.internet_prefix || DS_NET_PREFIX)}_${key}`;
}

/** State object of a FRITZ!Box entity (undefined if missing) */
function dsNetSt(dash, key, domain) { return dash._hass?.states?.[dsNetEid(dash, key, domain)]; }

/** Rate of a sensor state in Mbit/s (unit-aware); NaN if unavailable */
function dsNetMbit(st) {
  const v = parseFloat(st?.state);
  return isNaN(v) ? NaN : v * (DS_NET_UNITS[st?.attributes?.unit_of_measurement] ?? 1);
}

/** Mbit/s → display text (one decimal below 10, whole numbers above) */
function dsNetFmt(dash, mbit) {
  if (isNaN(mbit)) return '—';
  const d = mbit < 10 ? 1 : 0;
  return mbit.toLocaleString(dash._locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Live values shared by the bar card, the sidebar card and the popup */
function dsNetData(dash) {
  const down = dsNetMbit(dsNetSt(dash, 'download_throughput'));
  const conn = dsNetSt(dash, 'connection', 'binary_sensor')?.state;
  const since = Date.parse(dsNetSt(dash, 'connection_uptime')?.state);
  return {
    down,
    up: dsNetMbit(dsNetSt(dash, 'upload_throughput')),
    maxDown: dsNetMbit(dsNetSt(dash, 'max_connection_download_throughput')),
    maxUp: dsNetMbit(dsNetSt(dash, 'max_connection_upload_throughput')),
    online: conn ? conn === 'on' : !isNaN(down),
    since: isNaN(since) ? null : since,   // connection start (timestamp sensor)
  };
}

/** Time since ts → "92 d 4 h" / "3 h 12 min" (localized) */
function dsNetDur(dash, ts) {
  if (!ts) return '';
  const m = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return d ? dash._t('net.durDH', { d, h }) : dash._t('net.durHM', { h, m: m % 60 });
}

/** Usage bar width in % of the line rate (a sliver stays visible while traffic flows) */
function dsNetPct(v, max) {
  if (isNaN(v) || !(max > 0)) return 0;
  return Math.min(100, Math.max(v > 0 ? 2 : 0, (v / max) * 100));
}

dsRegisterCard({
  id: 'internet', name: 'card.internet', icon: '🌐', zones: ['sb', 'bb'],
  // A tap opens the details popup (bound in _render via .net-card)
  render: (dash, ctx) => {
    const n = dsNetData(dash);
    const label = dash._t('card.internet');
    if (ctx.zone === 'bb') {
      const val = n.online
        ? `↓ ${dsNetFmt(dash, n.down)} ↑ ${dsNetFmt(dash, n.up)} <small class="net-u">Mbit/s</small>`
        : dash._t('net.offline');
      return dsQiHtml(label, val, n.online ? 'blue' : 'red').replace('class="qi"', 'class="qi net-card"');
    }
    const col = (dir, v, max) => `<div class="net-col">
      <div class="net-val"><span>${dir}</span><b>${dsNetFmt(dash, v)}</b><small>Mbit/s</small></div>
      <div class="net-bar"><i style="width:${dsNetPct(v, max).toFixed(1)}%"></i></div>
    </div>`;
    const st = n.online
      ? dash._t('net.online') + (n.since ? ' · ' + dsNetDur(dash, n.since) : '')
      : dash._t('net.offline');
    return `<div class="lc net-card" id="net-card">
      <div class="lbl net-head"><span>🌐 ${label}</span><span class="net-st ${n.online ? 'on' : 'off'}">● ${st}</span></div>
      <div class="net-grid">${col('↓', n.down, n.maxDown)}${col('↑', n.up, n.maxUp)}</div>
    </div>`;
  },
  thumb: dash => dsQiThumb(dash._t('card.internet'), `↓ ${dsNetFmt(dash, dsNetData(dash).down)}`, 'blue'),
});

// Calendar (work package 03.04): HA calendar entities (any integration: Remote Calendar / iCal, Google, CalDAV, local).
// Events via REST calendars/<entity_id>. Settings in admin.cards.calendar: { entities: [...] | unset = all, days }.
// The admin can add an iCal link from the settings: it goes straight into HA's Remote Calendar config flow,
// so the (secret) link is stored only in HA, never in the dashboard config.
const DS_CAL_COLORS = ['#60a5fa', '#f472b6', '#4ade80', '#fbbf24', '#a78bfa', '#22d3ee'];
const DS_CAL_DAYS = [1, 3, 7, 14];
const DS_CAL_REFRESH_MS = 15 * 60e3;
// Popup views → grid days (list = 0)
const DS_CAL_VIEWS = { list: 0, d1: 1, d3: 3, d7: 7 };
dsRegisterCard({
  id: 'calendar', name: 'card.calendar', icon: '📅', zones: ['sb', 'bb'],
  defaults: { days: 7 },
  // A tap opens the popup (bound in _render via .cal-card)
  render: (dash, ctx) => (ctx.zone === 'bb' ? dash._calBarHtml() : dash._calSidebarHtml()),
  thumb: dash => {
    const ev = dash._calEvents().slice(0, 3);
    return `<div class="cl-tt cl-tcal">${(ev.length ? ev : [{ summary: '—' }]).map(e => `<div><span>📅</span>
      <span>${e.start ? dsEsc(dash._calTime(e)) + ' ' : ''}${e.who ? dsEsc(e.who.ini) + ' · ' : ''}${dsEsc(e.title || e.summary)}</span></div>`).join('')}</div>`;
  },
  settings: {
    html: dash => dash._calSettingsHtml(),
    bind: (dash, el, redraw) => dash._calBindSettings(el, redraw),
  },
});

class DeepSpaceDashboard extends HTMLElement {

  constructor() {
    super();
    this._activeFloor = 0;       // selected floor index
    this._activeView = 'card';   // 'card' | 'top' | 'iso' (03.09)
    this._selectedArea = null;   // selected room ID in 3D/2D
    this._isoZoom = 1.0;         // 3D plan zoom factor
    this._zoomArea = null;       // plan views: room the plan is zoomed into (03.08)
    this._kioskVisible = true;   // kiosk mode: are the HA bars hidden?
    this._kioskUserToggled = false;
    // The kiosk button choice is remembered in this tab: if HA re-creates the card
    // (e.g. after an Admin Panel save) the HA menus must not reappear on their own.
    let kiosk = null;
    try { kiosk = sessionStorage.getItem('ds-kiosk'); } catch (e) { /* storage unavailable */ }
    if (kiosk === '1' || kiosk === '0') {
      this._kioskUserToggled = true;
      this._kioskVisible = kiosk === '1';
      this._kioskRestore = true;   // apply this choice on the first render
    }
    this._kioskBootTimer = null;
    this._kioskRetryCount = 0;
    this._hass        = null;    // HA connection
    this._config      = null;    // YAML configuration
    this._ticker      = null;    // clock update interval
    this._fcDaily     = [];      // 7-day forecast data
    this._fcHourly    = [];      // 24-hour forecast data
    this._adminOpen   = false;   // is the Admin Panel open? (Requirement 10)
    this._adminTab    = 0;       // 0 = Editing Main Dashboard, 1 = Theme, 2..n+1 = floors
    this.attachShadow({ mode: 'open' });
  }

  /** Default configuration template for HA's card editor */
  static getStubConfig() {
    return {
      type: 'custom:deep-space-dashboard',
      sun_entity: 'sun.sun',
      persons: [],
      quick_bar: [],
      floors: [],
      default_view: 'card',
    };
  }

  /**
   * Receives the configuration from YAML.
   * Called on every change in the dashboard editor.
   */
  setConfig(config) {
    // Floor/view/room are reset only on the first load; when HA hands over the config again
    // after an Admin Panel save, the user stays on the current floor and view.
    const first = !this._config;
    this._config = config;
    if (first) {
      // Start floor/view from the Admin Panel (admin.start) wins on every page load;
      // without it: last view used in this browser → YAML default_view → Card, first floor
      const start = config.admin?.start || {};
      this._activeFloor = 0;
      this._startFloorId = start.floor || null;   // resolved to an index once the HA floors are known (_render)
      let saved = null;
      try { saved = localStorage.getItem('ds-view'); } catch (e) { /* storage unavailable */ }
      this._activeView = dsViewId(start.view) || dsViewId(saved) || dsViewId(config.default_view) || 'card';
      this._selectedArea = null;
    }
    this._render();
  }

  /**
   * Called on every HA state update (roughly every 1-30 seconds).
   * Loads the forecast data on the first call.
   */
  set hass(hass) {
    const isFirst = !this._hass;
    this._hass = hass;
    if (isFirst) this._loadForecasts();
    this._shopSubscribe();
    this._enInit();
    this._calInit();
    this._saverInit();
    // Do not rewrite the DOM while the brightness slider is dragged or the Admin Panel is open
    // (the slider must not slip away / the panel form must not reset); render on release/close
    if (this._dragging || this._adminOpen) { this._renderPending = true; return; }
    this._render();
  }

  // ── UI language ──────────────────────────────────────────────────

  /** Language of the signed-in HA user if supported, otherwise English */
  _haLang() {
    const l = String(this._hass?.locale?.language || this._hass?.language || 'en').slice(0, 2).toLowerCase();
    return DS_LANGS[l] ? l : 'en';
  }

  /**
   * Active UI language: Admin Panel draft (preview while the panel is open) →
   * saved `admin.language` → HA user language.
   */
  _lang() {
    const pick = this._adminOpen && this._adminLangDraft !== undefined ? this._adminLangDraft : this._adminCfg().language;
    return DS_LANGS[pick] ? pick : this._haLang();
  }

  /** Translated UI string (see DS_I18N) */
  _t(key, vars) { return dsT(this._lang(), key, vars); }

  // ── Themes (work package 06) ───────────────────────────────────────

  /** Active theme id: saved `admin.theme`, else 'default' */
  _themeId() {
    const id = this._adminCfg().theme;
    return typeof id === 'string' && DS_THEME_ID_RX.test(id) ? id : 'default';
  }

  /**
   * Active theme: installed copy in the config (admin.themes.<id>) → bundled theme file (loaded on demand;
   * meanwhile the cached copy of this browser, else Default)
   */
  _theme() {
    const id = this._themeId();
    if (id === 'default') return DS_THEME_DEFAULT;
    const inst = dsThemeClean(this._adminCfg().themes?.[id], id);
    if (inst) return inst;
    if (DS_THEMES[id]) return DS_THEMES[id];
    this._themeLoad(id);
    const c = dsThemeCacheGet();
    return c?.id === id ? c : DS_THEME_DEFAULT;
  }

  /** Contents of <style id="ds-theme">: the theme's tokens on :host, then its optional extra CSS */
  _themeCss() {
    const t = this._theme();
    const id = this._themeId();
    // Remember only a real (not fallback, not cached) copy of the active theme
    if (t.id === id && (id === 'default' || DS_THEMES[id] === t || this._adminCfg().themes?.[id])) dsThemeCacheSet(t);
    const src = this._adminCfg().themes?.[t.id] ? 'remote' : 'local';
    const files = f => this._themeFile(t.id, src, f, t.version);
    return `:host { ${dsThemeVars(t, files)} }\n${typeof t.css === 'string' ? dsThemeFiles(t.css, files) : ''}`;
  }

  /** Re-applies the active theme without a full render */
  _themeApply() {
    const st = this.shadowRoot?.getElementById('ds-theme');
    if (st) st.textContent = this._themeCss();
  }

  /** Folder URL of the bundled themes: YAML `themes_url`, else themes/ next to the card file, else the asset folder */
  _themeBase() {
    const u = this._config?.themes_url;
    if (u) return u.endsWith('/') ? u : u + '/';
    if (window.DS_THEME_FILES && (!DS_CARD_BASE || location.protocol === 'file:')) return DS_THEME_EMBED;
    return DS_CARD_BASE ? DS_CARD_BASE + 'themes/' : this._asset('themes/');
  }

  /** Folder URL of the GitHub themes: YAML `themes_remote_url` ('' turns the GitHub list off) */
  _themeRemote() {
    const u = this._config?.themes_remote_url;
    if (u === '' || u === false) return '';
    if (typeof u === 'string') return u.endsWith('/') ? u : u + '/';
    return DS_THEME_REMOTE;
  }

  /** Loads a bundled theme once, then re-applies the theme */
  async _themeLoad(id) {
    if (DS_THEME_LOADING[id]) return;
    DS_THEME_LOADING[id] = true;
    try {
      DS_THEMES[id] = await dsThemeFetch(this._themeBase(), id);
      this._themeApply();
    } catch (e) {
      console.warn('[deep-space] theme not found:', id, e?.message || e);
    }
  }

  /** Image URL of a theme (kind: 'thumb' | 'preview'); src: 'local' | 'remote' */
  _themeImg(id, src, kind) { return this._themeFile(id, src, `${kind}.webp`); }

  /** URL of a file in a theme folder (src: 'local' | 'remote'); embedded copy in the sim; '' if none */
  _themeFile(id, src, file, ver) {
    const base = src === 'remote' ? this._themeRemote() : this._themeBase();
    if (base === DS_THEME_EMBED) return window.DS_ASSETS?.[`themes/${id}/${file}`] || '';
    return base ? `${base}${id}/${file}?v=${encodeURIComponent(ver || DS_VERSION)}` : '';
  }

  /**
   * "Install": makes a theme the active one and saves it right away (other unsaved Admin changes stay drafts).
   * A GitHub theme is copied into admin.themes.<id>; a bundled theme or Default is referenced by its id.
   */
  async _themeInstall(id, src) {
    if (this._themeBusy) return;
    this._themeBusy = id;
    this._themeMsg = { id, text: this._t('theme.installing') };
    this._mountAdmin();
    try {
      const admin = JSON.parse(JSON.stringify(this._adminCfg()));
      admin.version = 1;
      if (id === 'default') delete admin.theme;
      else {
        if (src === 'remote') {
          const t = await dsThemeFetch(this._themeRemote(), id);
          admin.themes = Object.assign({}, admin.themes, { [id]: {
            name: t.name, author: t.author, version: t.version, palette: t.palette, tokens: t.tokens, css: t.css,
            source: 'github' } });
        } else {
          DS_THEMES[id] = await dsThemeFetch(this._themeBase(), id);
        }
        admin.theme = id;
      }
      await this._adminSave(admin);
      this._config = Object.assign({}, this._config, { admin });
      this._themeApply();
      this._themeMsg = { id, text: this._t('theme.installed') };
    } catch (e) {
      this._themeMsg = { id, text: this._t('admin.saveFailed', { err: e?.message || e }), bad: true };
    }
    this._themeBusy = null;
    if (this._adminOpen) this._mountAdmin();
  }

  /** Removes an installed GitHub copy that is not active */
  async _themeRemove(id) {
    const admin = JSON.parse(JSON.stringify(this._adminCfg()));
    if (!admin.themes?.[id] || admin.theme === id) return;
    delete admin.themes[id];
    if (!Object.keys(admin.themes).length) delete admin.themes;
    try {
      await this._adminSave(admin);
      this._config = Object.assign({}, this._config, { admin });
      this._themeMsg = null;
    } catch (e) {
      this._themeMsg = { id, text: this._t('admin.saveFailed', { err: e?.message || e }), bad: true };
    }
    if (this._adminOpen) this._mountAdmin();
  }

  /** Starts loading both theme lists once per panel opening; the tab redraws when they arrive */
  _themeLists() {
    if (!this._themeLst) {
      this._themeLst = { local: undefined, remote: undefined };
      const done = (k, v) => { this._themeLst[k] = v; if (this._adminOpen) this._mountAdmin(); };
      // Bundled themes: their theme.json files are small, load them too (colour swatch, faster Install)
      dsThemeIndex(this._themeBase()).then(async v => {
        const base = this._themeBase();
        await Promise.all((v || []).filter(t => !DS_THEMES[t.id])
          .map(t => dsThemeFetch(base, t.id).then(x => { DS_THEMES[t.id] = x; }).catch(() => {})));
        done('local', v || []);
      });
      const rem = this._themeRemote();
      if (rem) dsThemeIndex(rem).then(v => done('remote', v)); else this._themeLst.remote = [];
    }
    return this._themeLst;
  }

  /** 🎨 Theme tab: bundled + installed themes, then the GitHub themes; thumbnail, Preview and Install per theme */
  _themeTabHtml() {
    const lists = this._themeLists();
    const lang = this._lang();
    const active = this._themeId();
    const inst = this._adminCfg().themes || {};
    const local = lists.local || [];
    const localIds = new Set(local.map(t => t.id));
    // Installed: Default, bundled themes, GitHub copies in the config
    const mine = [Object.assign({ src: 'local' }, DS_THEME_DEFAULT), ...local.map(t => Object.assign({ src: 'local' }, t)),
      ...Object.entries(inst).filter(([id]) => !localIds.has(id)).map(([id, t]) => {
        const c = dsThemeClean(t, id);
        return c && Object.assign({ src: 'remote', installed: true }, c);
      }).filter(Boolean)];
    if (active !== 'default' && !mine.some(t => t.id === active)) mine.push({ id: active, src: 'local', name: { en: `${active} (?)` } });
    // GitHub: themes not installed yet, or installed with an older version (offered as Update)
    const remote = (lists.remote || []).filter(t => !localIds.has(t.id) && !(inst[t.id] && inst[t.id].version === t.version));

    const tile = (t, src) => {
      const isAct = t.id === active;
      const instCopy = inst[t.id];
      const update = src === 'remote' && instCopy && t.version && instCopy.version !== t.version;
      const swatch = dsThemeVars(t.id === 'default' ? DS_THEME_DEFAULT
        : (src === 'local' && DS_THEMES[t.id]) || dsThemeClean(instCopy, t.id) || t, f => this._themeFile(t.id, src, f, t.version))
        .replace(/"/g, '&quot;');
      const msg = this._themeMsg?.id === t.id ? `<div class="th-msg ${this._themeMsg.bad ? 'bad' : ''}">${dsEsc(this._themeMsg.text)}</div>` : '';
      const img = this._themeImg(t.id, src, 'thumb');
      const busy = this._themeBusy === t.id;
      const btnInst = isAct ? `<button class="th-b act" disabled>✓ ${this._t('theme.active')}</button>`
        : `<button class="th-b th-go" data-tinst="${dsEsc(t.id)}" data-src="${src}" ${this._themeBusy ? 'disabled' : ''}>${
          busy ? '…' : this._t(update ? 'theme.update' : 'theme.install')}</button>`;
      const rm = t.installed && !isAct ? `<button class="th-rm" data-trm="${dsEsc(t.id)}" title="${this._t('theme.remove')}">🗑</button>` : '';
      return `<div class="th-tile ${isAct ? 'act' : ''}">
        <div class="th-img" style="${swatch}" data-tprev="${dsEsc(t.id)}" data-src="${src}">
          <span class="th-sw"><i></i><i></i><i></i></span>
          ${img ? `<img src="${dsEsc(img)}" alt="" loading="lazy">` : ''}
        </div>
        <div class="th-nm"><b>${dsEsc(dsThemeName(t, lang))}</b>${rm}</div>
        <small>${dsEsc([t.author, t.version && 'v' + t.version, src === 'remote' && !t.installed ? 'GitHub' : ''].filter(Boolean).join(' · ') || ' ')}</small>
        ${this._themePalHtml(t, src)}
        <div class="th-bs"><button class="th-b" data-tprev="${dsEsc(t.id)}" data-src="${src}">${this._t('theme.preview')}</button>${btnInst}</div>
        ${msg}
      </div>`;
    };
    const remoteBody = !this._themeRemote() ? `<div class="adm-muted">${this._t('theme.remoteOff')}</div>`
      : lists.remote === undefined ? `<div class="adm-muted">${this._t('theme.loading')}</div>`
      : lists.remote === null ? `<div class="adm-muted">${this._t('theme.remoteErr')}</div>`
      : remote.length ? `<div class="th-grid">${remote.map(t => tile(t, 'remote')).join('')}</div>`
      : `<div class="adm-muted">${this._t('theme.remoteNone')}</div>`;
    return `<div class="th-wrap">
      <div class="adm-cap">${this._t('theme.mine')}</div>
      <div class="th-grid">${mine.map(t => tile(t, t.src)).join('')}</div>
      <div class="adm-cap">${this._t('theme.github')}</div>
      ${remoteBody}
      <div class="adm-muted th-hint">${this._t('theme.hint')}</div>
      ${this._themePrev ? this._themePrevHtml() : ''}
    </div>`;
  }

  /** Large preview (80% of the screen) of one theme, with its Install button */
  _themePrevHtml() {
    const { id, src } = this._themePrev;
    const img = this._themeImg(id, src, 'preview');
    const all = [DS_THEME_DEFAULT, ...(this._themeLst?.local || []), ...(this._themeLst?.remote || [])];
    const t = all.find(x => x.id === id) || { id, name: dsThemeClean(this._adminCfg().themes?.[id], id)?.name };
    const isAct = id === this._themeId();
    return `<div class="th-lb" id="th-lb">
      <div class="th-lb-box">
        <div class="th-lb-hd"><b>${dsEsc(dsThemeName(t, this._lang()))}</b>
          <span>${isAct ? `<button class="th-b act" disabled>✓ ${this._t('theme.active')}</button>`
            : `<button class="th-b th-go" data-tinst="${dsEsc(id)}" data-src="${src}">${this._t('theme.install')}</button>`}
          <button class="th-b" id="th-lb-x">✕</button></span></div>
        <div class="th-lb-pal">${dsThemePalette(this._themeFull(t, src)).map(c => `<span><i style="background:${dsEsc(c.hex)}"></i>${
          c.name ? `<b>${dsEsc(c.name)}</b>` : ''}<code>${dsEsc(c.hex)}</code></span>`).join('')}</div>
        <div class="th-lb-img"><span class="adm-muted">${this._t('theme.noPreview')}</span>${img ? `<img src="${dsEsc(img)}" alt="">` : ''}</div>
      </div>
    </div>`;
  }

  /** Best known copy of a theme for display: Default / loaded bundled file / installed copy / index entry */
  _themeFull(t, src) {
    if (t.id === 'default') return DS_THEME_DEFAULT;
    return (src === 'local' && DS_THEMES[t.id]) || dsThemeClean(this._adminCfg().themes?.[t.id], t.id) || t;
  }

  /** Colour strip of a theme tile (name and hex as tooltip) */
  _themePalHtml(t, src) {
    const pal = dsThemePalette(this._themeFull(t, src));
    return `<div class="th-pal">${pal.map(c => `<i style="background:${dsEsc(c.hex)}" title="${
      dsEsc((c.name ? c.name + ' · ' : '') + c.hex)}"></i>`).join('')}</div>`;
  }

  /** 🎨 Theme tab events */
  _bindThemeTab(el) {
    // Missing images: drop them so the colour swatch / "no preview" text shows (no inline handlers: proxy CSP)
    el.querySelectorAll('.th-img img, .th-lb-img img').forEach(i => {
      if (i.complete && !i.naturalWidth) i.remove(); else i.addEventListener('error', () => i.remove());
    });
    el.querySelectorAll('[data-tprev]').forEach(b => b.addEventListener('click', () => {
      this._themePrev = { id: b.dataset.tprev, src: b.dataset.src };
      this._mountAdmin();
    }));
    el.querySelectorAll('[data-tinst]').forEach(b => b.addEventListener('click', () => {
      this._themePrev = null;
      this._themeInstall(b.dataset.tinst, b.dataset.src);
    }));
    el.querySelectorAll('[data-trm]').forEach(b => b.addEventListener('click', () => this._themeRemove(b.dataset.trm)));
    const lb = el.querySelector('#th-lb');
    if (lb) {
      const close = () => { this._themePrev = null; this._mountAdmin(); };
      lb.addEventListener('click', e => { if (e.target === lb) close(); });
      lb.querySelector('#th-lb-x')?.addEventListener('click', close);
    }
  }

  /** Intl locale of the active language (numbers, dates, sorting) */
  _locale() { return DS_LANGS[this._lang()]; }

  // ── Home-specific entities (YAML options, with automatic fallbacks) ──

  /** First entity id matching fn(entityId, state); cached per hass.states object */
  _autoEid(key, fn) {
    const states = this._hass?.states;
    if (!states) return '';
    if (this._autoStates !== states) { this._autoStates = states; this._autoCache = {}; }
    if (!(key in this._autoCache)) {
      this._autoCache[key] = Object.keys(states).sort().find(e => fn(e, states[e])) || '';
    }
    return this._autoCache[key];
  }

  /** Weather entity: YAML `weather_entity`, else the first weather.* entity */
  _weatherEid() {
    return this._config?.weather_entity || this._autoEid('weather', e => e.startsWith('weather.'));
  }

  /** Public transport entity: YAML `transport_entity`, else the first sensor with a `departures` attribute */
  _transportEid() {
    return this._config?.transport_entity
      || this._autoEid('transport', (e, st) => e.startsWith('sensor.') && Array.isArray(st?.attributes?.departures));
  }

  /** Location text next to the date: YAML `location_label` (empty = not shown) */
  _locationSuffix() {
    const l = String(this._config?.location_label || '').trim();
    return l ? ' · ' + l : '';
  }

  /**
   * Internet (FRITZ!Box) entity prefix: YAML `internet_prefix`, else derived from the first
   * sensor.*_download_throughput entity, else DS_NET_PREFIX.
   */
  _netPrefix() {
    if (this._config?.internet_prefix) return this._config.internet_prefix;
    const e = this._autoEid('net', id => id.startsWith('sensor.') && id.endsWith('_download_throughput'));
    return e ? e.slice('sensor.'.length, -'_download_throughput'.length) : DS_NET_PREFIX;
  }

  /** Card height for the panel view (HA grid system) */
  getCardSize() { return 10; }

  /**
   * Fetches forecast data (Open-Meteo).
   * Calls the HA service weather.get_forecasts over the WebSocket.
   * Loads both daily (7 days) and hourly (24 hours) data.
   */
  async _loadForecasts() {
    if (!this._hass) return;
    const eid = this._weatherEid();
    try {
      const [daily, hourly] = await Promise.all([
        this._hass.connection.sendMessagePromise({
          type: 'call_service', domain: 'weather', service: 'get_forecasts',
          service_data: { type: 'daily' }, target: { entity_id: eid }, return_response: true,
        }),
        this._hass.connection.sendMessagePromise({
          type: 'call_service', domain: 'weather', service: 'get_forecasts',
          service_data: { type: 'hourly' }, target: { entity_id: eid }, return_response: true,
        }),
      ]);
      this._fcDaily  = daily?.response?.[eid]?.forecast || [];
      this._fcHourly = (hourly?.response?.[eid]?.forecast || []).slice(0, 24);
      this._render(); // redraw once the data arrives
    } catch (e) {
      console.warn('DeepSpace: could not load the forecast:', e);
    }
  }

  // ── Entity read helpers ──────────────────────────────────────────

  /** Returns an entity state or attribute value, '—' if missing */
  _s(entityId, attr) {
    if (!this._hass?.states[entityId]) return '—';
    if (attr) return this._hass.states[entityId].attributes[attr] ?? '—';
    return this._hass.states[entityId].state;
  }

  /** Is the entity state 'on'? */
  _isOn(entityId) { return this._hass?.states[entityId]?.state === 'on'; }

  /** Is the device_tracker entity state 'home'? */
  _isHome(entityId) { return this._hass?.states[entityId]?.state === 'home'; }

  _getPicture(source) {
    if (!source || !this._hass) return null;
    if (typeof source === 'string') return this._hass.states[source]?.attributes?.entity_picture || null;
    return source.local_image || source.picture || source.avatar || null;
  }

  _getHaKioskDom() {
    const haMain = document.querySelector('home-assistant')?.shadowRoot?.querySelector('home-assistant-main');
    const drawer = haMain?.shadowRoot?.querySelector('ha-drawer');
    const huiRoot = drawer?.querySelector('partial-panel-resolver')?.querySelector('ha-panel-lovelace')?.shadowRoot?.querySelector('hui-root');
    const dashboard = huiRoot?.shadowRoot?.querySelector('hui-view-container')?.querySelector('hui-panel-view')?.shadowRoot?.querySelector('deep-space-dashboard');
    return { haMain, drawer, huiRoot, dashboard };
  }

  _applyKiosk() {
    const { drawer, huiRoot, dashboard } = this._getHaKioskDom();
    if (!drawer?.shadowRoot || !huiRoot?.shadowRoot) {
      if (this._kioskRetryCount < 12) {
        clearTimeout(this._kioskBootTimer);
        this._kioskRetryCount++;
        this._kioskBootTimer = setTimeout(() => this._applyKiosk(), 250);
      }
      return false;
    }
    this._kioskRetryCount = 0;
    if (!drawer.shadowRoot.getElementById('ds-kiosk-css')) {
      const s1 = document.createElement('style');
      s1.id = 'ds-kiosk-css';
      s1.textContent = '.sidebar-shell{display:none!important}.app-content{margin-left:0!important;width:100%!important}';
      drawer.shadowRoot.appendChild(s1);
    }
    if (!huiRoot.shadowRoot.getElementById('ds-kiosk-hui')) {
      const s2 = document.createElement('style');
      s2.id = 'ds-kiosk-hui';
      s2.textContent = '.header{display:none!important}#view{top:0!important;min-height:100vh!important}';
      huiRoot.shadowRoot.appendChild(s2);
    }
    const ds = dashboard || this;
    ds.style.left = '0px'; ds.style.right = '0px'; ds.style.top = '0px'; ds.style.bottom = '0px';
    this.style.setProperty('--ds-ha-sidebar', '0px');
    this._kioskVisible = true;
    return true;
  }

  _removeKiosk() {
    clearTimeout(this._kioskBootTimer);
    const { haMain, drawer, huiRoot } = this._getHaKioskDom();
    drawer?.shadowRoot?.getElementById('ds-kiosk-css')?.remove();
    huiRoot?.shadowRoot?.getElementById('ds-kiosk-hui')?.remove();
    const sidebar = haMain?.shadowRoot?.querySelector('ha-sidebar');
    this.style.setProperty('--ds-ha-sidebar', `${sidebar?.getBoundingClientRect().width || 256}px`);
    this._kioskVisible = false;
  }

  _toggleKiosk() {
    this._kioskUserToggled = true;
    if (this._kioskVisible) this._removeKiosk(); else this._applyKiosk();
    try { sessionStorage.setItem('ds-kiosk', this._kioskVisible ? '1' : '0'); } catch (e) { /* storage unavailable */ }
    const btn = this.shadowRoot?.getElementById('ds-kiosk-toggle');
    if (btn) {
      btn.classList.toggle('menu-open', !this._kioskVisible);
      btn.title = this._t(this._kioskVisible ? 'bar.kioskShow' : 'bar.kioskHide');
    }
  }

  /** Entity'yi toggle eder (on→off, off→on) */
  _toggle(entityId) {
    if (!this._hass) return;
    const domain = entityId.split('.')[0];
    const action = this._isOn(entityId) ? 'turn_off' : 'turn_on';
    this._hass.callService(domain, action, { entity_id: entityId });
  }

  /**
   * Opens HA's more-info dialog.
   * Note: the `hass` object has no `fire()`; HA listens for this event on the DOM.
   */
  _moreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', {
      detail: { entityId }, bubbles: true, composed: true,
    }));
  }

  // ── HA registry model (Requirements 2–3) ────────────────────────

  /**
   * Builds the floor → room → entity model from the HA registries.
   * Order: floor and area order as defined in HA (Settings → Areas).
   * @returns {Array|null} null without HA registries (the old YAML `floors:` is used)
   */
  _haModel() {
    const h = this._hass;
    if (!h?.floors || !h?.areas || !Object.keys(h.floors).length) return null;
    const cfg = this._config || {};
    const exDomains  = new Set([...DS_EXCLUDED_DOMAINS, ...(cfg.exclude_domains || [])]);
    const exEntities = new Set(cfg.exclude_entities || []);

    // Entity → area: the entity's own area first, otherwise the area of its device
    const byArea = {};
    for (const [eid, ent] of Object.entries(h.entities || {})) {
      if (!h.states[eid] || ent.hidden || ent.entity_category) continue;
      if (exDomains.has(eid.split('.')[0]) || exEntities.has(eid)) continue;
      const areaId = ent.area_id || h.devices?.[ent.device_id]?.area_id;
      if (areaId) (byArea[areaId] = byArea[areaId] || []).push(eid);
    }

    const rank = eid => {
      const i = DS_CONTROL_DOMAINS.indexOf(eid.split('.')[0]);
      return i < 0 ? 99 : i;
    };
    const sortIds = ids => ids.sort((a, b) => rank(a) - rank(b) || this._entName(a).localeCompare(this._entName(b), this._locale()));

    const colors = cfg.floor_colors || {};
    // entities: shown on the dashboard (except those set to "Hide" in the Admin Panel)
    // allEntities: all of them, for the Admin Panel list
    const mkArea = a => {
      const all = sortIds(byArea[a.area_id] || []);
      return { id: a.area_id, name: a.name, icon: dsIcon(a.icon, '🚪'), entities: all.filter(e => this._entShown(e)), allEntities: all };
    };
    const areas = Object.values(h.areas);
    const floors = Object.values(h.floors).map((f, i) => ({
      id: f.floor_id, name: f.name, level: f.level,
      icon: dsIcon(f.icon, '🏠'),
      color: colors[f.floor_id] || DS_FLOOR_PALETTE[i % DS_FLOOR_PALETTE.length],
      areas: areas.filter(a => a.floor_id === f.floor_id).map(mkArea),
    }));
    const orphans = areas.filter(a => !a.floor_id || !h.floors[a.floor_id]);
    if (orphans.length) {
      floors.push({ id: '_unassigned', name: this._t('floor.unassigned'), icon: '📦', color: '#64748b', areas: orphans.map(mkArea) });
    }
    return floors;
  }

  /**
   * Admin Panel visibility (Requirement 10): true = show, false = hide, null = no setting (automatic).
   * With `draft`, unsaved changes are checked first (null in the draft = delete the setting → automatic).
   */
  _entPref(eid, draft) {
    if (draft && eid in draft) return draft[eid];
    const v = this._config?.admin?.entities?.[eid]?.show;
    return typeof v === 'boolean' ? v : null;
  }

  /** Shown on the dashboard? An entity without a setting is visible (automatic rule) */
  _entShown(eid) { return this._entPref(eid) !== false; }

  /** Device ID the entity belongs to (null if none) */
  _entDevice(eid) { return this._hass?.entities?.[eid]?.device_id || null; }

  /** Display name of a device */
  _devName(devId) {
    const d = this._hass?.devices?.[devId];
    return d ? (d.name_by_user || d.name || devId) : devId;
  }

  /** Display name of an entity (drops the room name prefix: "Living Room Temperature" → "Temperature") */
  _entName(eid, areaName) {
    const st = this._hass?.states?.[eid];
    let n = st?.attributes?.friendly_name || this._hass?.entities?.[eid]?.name || eid;
    if (areaName && n.toLowerCase().startsWith(areaName.toLowerCase()) && n.length > areaName.length + 1) {
      n = n.slice(areaName.length).replace(/^[\s\-–:·|]+/, '');
    }
    return n;
  }

  /** Readable summary of an entity state in the active language */
  _entStatus(eid) {
    const st = this._hass?.states?.[eid];
    if (!st) return '—';
    const s = st.state, a = st.attributes || {}, dom = eid.split('.')[0], dc = a.device_class;
    if (s === 'unavailable') return this._t('state.unavailable');
    if (s === 'unknown') return '—';
    const num = v => {
      const n = parseFloat(v);
      return isNaN(n) ? v : (Math.round(n * 10) / 10).toLocaleString(this._locale());
    };
    switch (dom) {
      case 'light': {
        if (s !== 'on') return this._t('state.off');
        return a.brightness != null ? this._t('state.onBrightness', { pct: Math.round(a.brightness / 2.55) }) : this._t('state.on');
      }
      case 'switch': case 'fan': case 'input_boolean':
        return this._t(s === 'on' ? 'state.on' : 'state.off');
      case 'climate': {
        const MODE = { off: 'state.off', heat: 'state.heat', cool: 'state.cool', auto: 'state.auto', heat_cool: 'state.auto', dry: 'state.dry', fan_only: 'state.fan_only' };
        const cur = a.current_temperature != null ? `${num(a.current_temperature)}°` : '';
        const tgt = a.temperature != null && s !== 'off' ? ` → ${num(a.temperature)}°` : '';
        return `${cur}${tgt} · ${MODE[s] ? this._t(MODE[s]) : s}`;
      }
      case 'media_player': {
        const M = ['on', 'off', 'playing', 'paused', 'idle', 'standby'];
        return (M.includes(s) ? this._t('state.' + s) : s) + (a.media_title ? ` · ${a.media_title}` : a.source ? ` · ${a.source}` : '');
      }
      case 'cover': return ['open', 'closed', 'opening', 'closing'].includes(s) ? this._t('state.' + s) : s;
      case 'lock': return ['locked', 'unlocked', 'jammed'].includes(s) ? this._t('state.' + s) : s;
      case 'vacuum': return ['cleaning', 'docked', 'returning', 'idle', 'paused', 'error'].includes(s) ? this._t('state.' + s) : s;
      case 'binary_sensor': {
        const on = s === 'on';
        const B = {
          // device_class → [on, off] keys (state.*)
          door: ['open', 'closed'], window: ['open', 'closed'], opening: ['open', 'closed'], garage_door: ['open', 'closed'],
          motion: ['motion', 'noMotion'], occupancy: ['occupied', 'clear'], connectivity: ['connected', 'disconnected'],
          battery: ['low', 'normal'], power: ['on', 'off'], problem: ['problem', 'ok'],
          heat: ['hot', 'normal'], moisture: ['wet', 'dry'], smoke: ['smoke', 'noSmoke'],
        };
        const pair = B[dc] || ['on', 'off'];
        return this._t('state.' + (on ? pair[0] : pair[1]));
      }
      case 'sensor': {
        if (dc === 'timestamp') {
          const d = new Date(s);
          return isNaN(d) ? s : d.toLocaleString(this._locale(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        }
        const unit = a.unit_of_measurement ? ` ${a.unit_of_measurement}` : '';
        return `${num(s)}${unit}`;
      }
      default: return s;
    }
  }

  /** Is the entity "active" (highlighted card)? */
  _entActive(eid) {
    const s = this._hass?.states?.[eid]?.state;
    return ['on', 'open', 'playing', 'heat', 'cool', 'auto', 'heat_cool', 'cleaning', 'unlocked'].includes(s);
  }

  /** Sensor chip (temperature, humidity, battery, door/window …); tap opens the more-info dialog */
  _sensorChipHtml(eid, areaName) {
    const st = this._hass.states[eid];
    const dom = eid.split('.')[0];
    const unav = st.state === 'unavailable';
    return `<div class="sc ${unav ? 'unav' : ''}" data-entity="${eid}" data-action="more-info" title="${dsEsc(eid)}">
      <span class="sc-i">${dsEntityIcon(dom, st.attributes?.device_class)}</span>
      <span class="sc-n">${dsEsc(this._entName(eid, areaName))}</span>
      <span class="sc-v">${dsEsc(this._entStatus(eid))}</span>
    </div>`;
  }

  // ── Floor plan: layout (Requirement 1, K2) ──────────────────────

  /**
   * Loads deep-space-layout.js once (window.DS_LAYOUT).
   * The simulation preloads the file; in HA it is read fresh on every page load.
   */
  _ensureLayout() {
    if (window.DS_LAYOUT || this._layoutLoading) return;
    this._layoutLoading = true;
    const s = document.createElement('script');
    s.src = `${this._config?.layout_url || '/local/deep-space/deep-space-layout.js'}?t=${Date.now()}`;
    s.onload = () => this._render();
    s.onerror = () => { window.DS_LAYOUT = { floors: {} }; console.warn('DeepSpace: could not load the layout file, using the automatic layout'); };
    document.head.appendChild(s);
  }

  /**
   * Plan geometry of a floor: rooms {x,y,w,d,outdoor} + device icons {eid,x,y}.
   * Rooms/devices not defined in the layout file are placed on an automatic grid.
   */
  _floorPlan(floor) {
    const lf = window.DS_LAYOUT?.floors?.[floor.id] || {};
    const la = lf.areas || {};
    const autoW = 6, autoD = 4, gap = 0.6;
    const cols = Math.max(1, Math.ceil(Math.sqrt(floor.areas.length)));
    const outdoorFloor = /garden|bahce|yard|teras/i.test(floor.id);
    const rooms = floor.areas.map((area, i) => {
      const L = la[area.id] || {};
      const r = {
        area,
        x: L.x ?? (i % cols) * (autoW + gap),
        y: L.y ?? Math.floor(i / cols) * (autoD + gap),
        w: L.w ?? autoW,
        d: L.d ?? autoD,
        outdoor: L.outdoor ?? outdoorFloor,
        auto: !la[area.id],
      };
      // Only control devices become icons on the plan; sensors go to the right panel
      const ctrl = area.entities.filter(e => DS_CONTROL_DOMAINS.includes(e.split('.')[0]));
      const n = ctrl.length, dc = Math.max(1, Math.ceil(Math.sqrt(n * r.w / r.d)));
      const dr = Math.max(1, Math.ceil(n / dc));
      r.devices = ctrl.map((eid, k) => {
        const p = L.devices?.[eid];
        return {
          eid,
          x: r.x + (p ? p.x : (k % dc + 0.5) * (r.w / dc)),
          y: r.y + (p ? p.y : 0.9 + (Math.floor(k / dc) + 0.5) * ((r.d - 0.9) / dr)),
        };
      });
      return r;
    });
    const minX = Math.min(...rooms.map(r => r.x), 0), minY = Math.min(...rooms.map(r => r.y), 0);
    const maxX = Math.max(...rooms.map(r => r.x + r.w), 1), maxY = Math.max(...rooms.map(r => r.y + r.d), 1);
    return { rooms, image: lf.image || '', bounds: { minX, minY, maxX, maxY } };
  }

  /** Selected room: the one the user picked, otherwise the first room of the floor */
  _selectedAreaOf(floor) {
    return floor.areas.find(a => a.id === this._selectedArea) || floor.areas[0] || null;
  }

  /** 2D floor plan: top-down SVG, rooms + device icons (Requirement 1, 2D) */
  _plan2DHtml(floor) {
    const vp = this._vecPlan(floor);
    if (vp) return this._plan2DVecHtml(floor, vp);
    const U = 40; // 1 grid unit = 40 SVG units
    const plan = this._floorPlan(floor);
    const sel = this._selectedAreaOf(floor);
    const b = plan.bounds, pad = 0.6;
    const vb = [(b.minX - pad) * U, (b.minY - pad) * U, (b.maxX - b.minX + 2 * pad) * U, (b.maxY - b.minY + 2 * pad) * U];
    const c = floor.color;

    const rooms = plan.rooms.map(r => {
      const isSel = sel && r.area.id === sel.id;
      const ctrl = r.devices.length, act = r.devices.filter(d => this._entActive(d.eid)).length;
      return `<g class="room ${isSel ? 'sel' : ''}" data-area="${r.area.id}">
        <rect x="${r.x * U}" y="${r.y * U}" width="${r.w * U}" height="${r.d * U}" rx="6"
          fill="${isSel ? c + '33' : r.outdoor ? 'rgba(16,185,129,.06)' : 'rgba(255,255,255,.05)'}"
          stroke="${isSel ? c : r.outdoor ? 'rgba(16,185,129,.45)' : 'rgba(255,255,255,.22)'}"
          stroke-width="${isSel ? 3 : 1.5}" ${r.outdoor ? 'stroke-dasharray="8 6"' : ''}/>
        <text x="${r.x * U + 10}" y="${r.y * U + 22}" class="rl">${r.area.icon} ${dsEsc(r.area.name)}</text>
        <text x="${r.x * U + 10}" y="${r.y * U + 38}" class="rs">${ctrl ? this._t('plan.on', { on: act, total: ctrl }) : this._t('plan.noDevices')}${r.auto ? ' · ' + this._t('plan.autoLayout') : ''}</text>
      </g>`;
    }).join('');

    const devs = this._placedIcons('2d', plan.rooms, (r, n) => this._gridPoints(r, n))
      .map(d => this._devIconSvg(d, d.x * U, d.y * U, c, 15)).join('');

    return `<svg class="plan" data-u="${U}" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet">${rooms}${devs}</svg>`;
  }

  // ── Vector floor plan (walls/rooms/furniture traced from the sketch, deep-space-layout.js v2) ──

  /**
   * Prepares the vector plan of a floor if there is one: rooms (matched to HA areas), device positions, bounds.
   * Returns null for floors without a plan (the old automatic grid is used).
   * HA areas missing from the plan are added as automatic boxes below the plan.
   */
  _vecPlan(floor) {
    const lf = window.DS_LAYOUT?.floors?.[floor.id];
    if (!lf?.rooms?.length) return null;
    const byId = Object.fromEntries(floor.areas.map(a => [a.id, a]));
    const rooms = lf.rooms.map(r => ({ ...r, area: r.area ? byId[r.area] || null : null }));
    const pts = [...lf.rooms.flatMap(r => r.poly), ...(lf.walls || []).flatMap(w => [[w[0], w[1]], [w[2], w[3]]])];
    const b = {
      minX: Math.min(...pts.map(p => p[0])), minY: Math.min(...pts.map(p => p[1])),
      maxX: Math.max(...pts.map(p => p[0])), maxY: Math.max(...pts.map(p => p[1])),
    };
    // HA areas not in the plan: automatic boxes at the bottom
    const drawn = new Set(lf.rooms.map(r => r.area).filter(Boolean));
    floor.areas.filter(a => !drawn.has(a.id)).forEach((a, i) => {
      const x = b.minX + i * 3.2, y = b.maxY + 0.8;
      rooms.push({ area: a, extra: true, poly: [[x, y], [x + 3, y], [x + 3, y + 2.2], [x, y + 2.2]] });
    });
    if (rooms.some(r => r.extra)) b.maxY += 3.2;

    // Devices: those positioned in the Admin Panel ('2d', plan units); the automatic spot is evenly spaced inside the room
    const devices = this._placedIcons('2d', rooms, (r, n) => dsAutoPoints(r.poly, n, 0.85));
    return { ...lf, rooms, devices, bounds: b };
  }

  /**
   * Image URL: resolves the 'img/...' path from the layout.
   * The simulation / single-file build provides window.DS_ASSETS (embedded) or window.DS_ASSET_BASE; in HA /local/deep-space/.
   */
  _asset(path) {
    if (window.DS_ASSETS?.[path]) return window.DS_ASSETS[path];
    if (!path || /^(https?:|data:|\/)/.test(path)) return path;
    return ((this._config?.asset_base || window.DS_ASSET_BASE || '/local/deep-space/') + path);
  }

  /**
   * 2D (floor plan image mode): the user's plan image in the background, transparent room areas on top.
   * Tapping a room makes its area 10% opaque and lists its devices in the right panel.
   */
  _plan2DImageHtml(floor, vp) {
    const U = 44, c = floor.color, sel = this._selectedAreaOf(floor), im = vp.plan_image;
    const S = p => `${(p[0] * U).toFixed(1)},${(p[1] * U).toFixed(1)}`;
    const maxX = Math.max(im.w, vp.bounds.maxX), maxY = Math.max(im.h, vp.bounds.maxY), pad = 0.15;
    const vb = [-pad * U, -pad * U, (maxX + 2 * pad) * U, (maxY + 2 * pad) * U];
    const rooms = vp.rooms.map(r => {
      if (!r.area) return '';
      const isSel = sel && r.area.id === sel.id;
      return `<polygon class="room hot ${isSel ? 'sel' : ''}" data-area="${r.area.id}" points="${r.poly.map(S).join(' ')}"
        style="--c:${c}" ${r.extra ? 'stroke-dasharray="6 5"' : ''}/>`;
    }).join('');
    const labels = vp.rooms.filter(r => r.area).map(r => {
      const [x, y] = dsCentroid(r.poly);
      return this._roomPillSvg(r, x * U, y * U - 4, c, sel && r.area.id === sel.id);
    }).join('');
    const devs = vp.devices.map(d => this._devIconSvg(d, d.x * U, d.y * U, c, 15)).join('');
    return `<svg class="plan vec img" data-u="${U}" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet">
      <image class="bgimg plan2d" href="${this._asset(im.src)}" x="0" y="0" width="${im.w * U}" height="${im.h * U}" preserveAspectRatio="none"/>
      ${rooms}${labels}${devs}</svg>`;
  }

  /**
   * Room area polygons of a room on a picture (list of polygons, image pixels) or null:
   * unsaved Admin draft → saved `admin.rooms.<area>.poly.<view>` → layout file `areas`.
   */
  _roomPolys(areaId, view, rd) {
    const d = this._adminOpen ? this._adminRoomDraft?.[areaId] : null;
    if (d && view in d) return d[view] || this._layoutPolys(areaId, rd);
    const saved = this._config?.admin?.rooms?.[areaId]?.poly?.[view];
    return Array.isArray(saved) && saved.length ? saved : this._layoutPolys(areaId, rd);
  }

  /** Room area of the layout file as a list of polygons, or null */
  _layoutPolys(areaId, rd) {
    const g = rd?.areas?.[areaId];
    if (!Array.isArray(g) || !g.length) return null;
    return Array.isArray(g[0][0]) ? g : [g];
  }

  /**
   * Render image + room areas marked on it (RENDER PIXELS). Shared by 3D and 3D+.
   * An area is a single polygon [[x,y],...] or a list of polygons [[[x,y],...], ...].
   * Tapping a room makes its area 10% opaque and lists its devices in the right panel.
   */
  _renderImageHtml(floor, rd, title, emptyMsg, view) {
    if (!rd) return `<div class="soon">${title}<span>${emptyMsg}</span></div>`;
    const c = floor.color, sel = this._selectedAreaOf(floor);
    const byId = Object.fromEntries(floor.areas.map(a => [a.id, a]));
    const area = poly => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    // Room areas: Admin Panel boundary (03.11) → layout file
    const rooms = floor.areas.map(a => [a.id, this._roomPolys(a.id, view, rd)]).filter(([, polys]) => polys).map(([id, polys]) => {
      const main = polys.reduce((a, b) => (area(b) > area(a) ? b : a));   // label + icons on the largest part
      return { area: byId[id], polys, poly: main };
    });
    // Devices: those positioned for this view in the Admin Panel (RENDER PIXELS)
    const devices = this._placedIcons(view, rooms, (r, n) => dsAutoPoints(r.poly, n, rd.w / 26));
    const hot = rooms.flatMap(r => {
      const isSel = sel && r.area.id === sel.id;
      return r.polys.map(poly => `<polygon class="room hot ${isSel ? 'sel' : ''}" data-area="${r.area.id}" style="--c:${c}"
        points="${poly.map(p => p.join(',')).join(' ')}"/>`);
    }).join('');
    const k = rd.w / 900;   // large image: scale labels and icons proportionally
    const labels = rooms.map(r => {
      const [x, y] = dsCentroid(r.poly);
      return `<g transform="translate(${x} ${y - 40 * k}) scale(${k.toFixed(2)}) translate(${-x} ${-y})">${this._roomPillSvg(r, x, y, c, sel && r.area.id === sel.id)}</g>`;
    }).join('');
    const devs = devices.map(d => this._devIconSvg(d, d.x, d.y, c, Math.round(rd.w / 60))).join('');
    return `<svg class="plan vec img plus" data-u="1" viewBox="0 0 ${rd.w} ${rd.h}" preserveAspectRatio="xMidYMid meet">
      <image class="bgimg" href="${this._asset(rd.src)}" x="0" y="0" width="${rd.w}" height="${rd.h}"/>
      ${hot}${labels}${devs}</svg>`;
  }

  // ── Device icons on the images (Requirement 10, A4) ──
  // One icon per device; only devices positioned in the Admin Panel are drawn.
  // Position per picture (see _planSources): 'top' / 'iso' = image pixels; '2d' = plan units (vector plan, also its
  // isometric drawing); '3d' / '3dplus' = pixels of the older render3d / render images.

  /**
   * Device groups in a room (visible entities).
   * Main entity: the entity named like the device (e.g. climate.kids_room on the "Kids Room" device,
   * not "Kids Room Child lock"); otherwise the first control entity; otherwise the first sensor
   * without a diagnostic class such as battery/connectivity (e.g. the door state of a door sensor, not its battery).
   */
  _devGroups(area) {
    const m = new Map();
    for (const e of area.entities) {
      const k = this._entDevice(e) || e;
      (m.get(k) || m.set(k, []).get(k)).push(e);
    }
    const norm = s => String(s || '').trim().toLowerCase();
    const DIAG = ['battery', 'connectivity', 'signal_strength', 'problem', 'update', 'voltage'];
    const isCtrl = e => DS_CONTROL_DOMAINS.includes(e.split('.')[0]);
    return [...m].map(([key, ents]) => {
      const dn = key !== ents[0] ? norm(this._devName(key)) : null;
      const main = (dn && ents.find(e => norm(this._entName(e)) === dn))
        || ents.find(isCtrl)
        || ents.find(e => !DIAG.includes(this._hass.states[e]?.attributes?.device_class))
        || ents[0];
      return {
        key, ents, eid: main, area: area.id,
        ctrl: ents.some(e => DS_CONTROL_DOMAINS.includes(e.split('.')[0])),
      };
    });
  }

  /** Admin settings of a device { icon, size, pos }; while the panel is open the unsaved draft applies too */
  _devCfg(key) {
    const saved = this._config?.admin?.devices?.[key] || {};
    const d = this._adminOpen ? this._adminDevDraft?.[key] : null;
    if (!d) return saved;
    return Object.assign({}, saved, d, { pos: Object.assign({}, saved.pos, d.pos) });
  }

  /**
   * Positioned device icons of the rooms (in view coordinates).
   * `autoFor(room, n)` returns automatic points of a room; used only during "Auto place"
   * (this._autoCollect) to collect automatic spots for control devices without a position.
   */
  _placedIcons(view, rooms, autoFor) {
    const out = [];
    for (const r of rooms) {
      if (!r.area) continue;
      const groups = this._devGroups(r.area);
      const free = [];
      // Sensor pills open towards the room: an icon right of the room centre opens to the left
      const midX = r.poly ? dsCentroid(r.poly)[0] : (r.x ?? 0) + (r.w ?? 0) / 2;
      for (const g of groups) {
        const p = this._devCfg(g.key).pos?.[view];
        if (p) out.push(Object.assign({}, g, { x: p[0], y: p[1], side: p[0] > midX ? -1 : 1 }));
        else if (g.ctrl) free.push(g);
      }
      if (this._autoCollect && autoFor && free.length) {
        autoFor(r, free.length).forEach((p, i) => { this._autoCollect[free[i].key] = [p[0], p[1]]; });
      }
    }
    return out;
  }

  /** n points in an automatic grid room (floor without a layout file) */
  _gridPoints(r, n) {
    const dc = Math.max(1, Math.ceil(Math.sqrt(n * r.w / r.d))), dr = Math.max(1, Math.ceil(n / dc));
    return Array.from({ length: n }, (_, k) => [
      r.x + (k % dc + 0.5) * (r.w / dc),
      r.y + 0.9 + (Math.floor(k / dc) + 0.5) * ((r.d - 0.9) / dr),
    ]);
  }

  /** Device icon (shared by 2D/3D): applies the admin icon (emoji or img/ file) and size */
  _devIconSvg(d, cx, cy, color, rad) {
    const st = this._hass.states[d.eid];
    const on = this._entActive(d.eid), unav = st?.state === 'unavailable';
    const cfg = d.key ? this._devCfg(d.key) : {};
    const r = rad * (cfg.size || 1);
    const isImg = typeof cfg.icon === 'string' && /\.(png|webp|gif|svg|jpe?g)$/i.test(cfg.icon);
    // Device set icon: the plan circle is always dark, so the line icon is drawn light (like the emoji)
    const glyph = dsIsDevIcon(cfg.icon)
      ? dsDevIconSvg(cfg.icon, `class="dsi" x="${(cx - r * .62).toFixed(1)}" y="${(cy - r * .62).toFixed(1)}" width="${(r * 1.24).toFixed(1)}" height="${(r * 1.24).toFixed(1)}" color="#fff" pointer-events="none"`)
      : isImg
      ? `<image href="${dsEsc(this._asset(cfg.icon))}" x="${(cx - r * .72).toFixed(1)}" y="${(cy - r * .72).toFixed(1)}" width="${(r * 1.44).toFixed(1)}" height="${(r * 1.44).toFixed(1)}"/>`
      : `<text x="${cx.toFixed(1)}" y="${(cy + r * .36).toFixed(1)}" text-anchor="middle" font-size="${(r * .95).toFixed(0)}">${cfg.icon ? dsEsc(cfg.icon) : dsEntityIcon(d.eid.split('.')[0], st?.attributes?.device_class)}</text>`;
    const sel = this._planEdit && d.key && d.key === this._adminSelDev;
    return `<g class="dev ${on ? 'on' : ''} ${unav ? 'unav' : ''} ${sel ? 'sel' : ''}" data-entity="${d.eid}" data-area="${d.area}"
        ${d.key ? `data-key="${dsEsc(d.key)}" data-vx="${d.x}" data-vy="${d.y}"` : ''}>
      <title>${dsEsc(d.key && d.key !== d.eid ? this._devName(d.key) : this._entName(d.eid))} · ${dsEsc(this._entStatus(d.eid))}</title>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${on ? color : 'rgba(10,6,24,.88)'}" fill-opacity="${on ? .5 : 1}"
        stroke="${sel ? '#fbbf24' : on ? color : 'rgba(255,255,255,.4)'}" stroke-width="${sel ? 3 : 1.5}"/>
      ${glyph}
    </g>${this._sensorLinksSvg(d, cx, cy, r, rad, color)}`;
  }

  /**
   * Sensor pills of the device in the selected room (A5): entities explicitly set to "Show" in the Admin Panel
   * (except the main entity, at most 3), icon + value; linked to the icon with a horizontal Bezier curve.
   * Tapping a pill opens the HA more-info dialog. r = icon radius, base = radius without the size factor.
   */
  _sensorLinksSvg(d, cx, cy, r, base, color) {
    if (!d.ents || d.area !== this._planSelId) return '';
    const draft = this._adminOpen ? this._adminDraft : undefined;
    const list = d.ents.filter(e => e !== d.eid && this._entPref(e, draft) === true).slice(0, 3);
    if (!list.length) return '';
    const side = d.side || 1;
    const h = base * 1.15, fs = base * .78, gap = base * 2.4, step = h * 1.3;
    const x0 = cx + side * r;
    return `<g class="sens-g">${list.map((e, i) => {
      const st = this._hass.states[e];
      const txt = `${dsEntityIcon(e.split('.')[0], st?.attributes?.device_class)} ${this._entStatus(e)}`;
      const w = fs * (0.62 * [...this._entStatus(e)].length + 2.4);
      const py = cy + (i - (list.length - 1) / 2) * step;
      const px = x0 + side * gap;
      const rx = side > 0 ? px : px - w;
      const act = this._entActive(e) || (e.startsWith('binary_sensor.') && st?.state === 'on');
      return `<path class="sens-l" d="M${x0.toFixed(1)} ${cy.toFixed(1)} C${(x0 + side * gap * .55).toFixed(1)} ${cy.toFixed(1)} ${(px - side * gap * .55).toFixed(1)} ${py.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}"
          stroke-width="${(base * .1).toFixed(2)}"/>
        <g class="sens ${act ? 'on' : ''}" data-entity="${dsEsc(e)}" style="--c:${color};--c30:${dsAlpha(color, .3)}">
          <title>${dsEsc(this._entName(e))} · ${dsEsc(this._entStatus(e))}</title>
          <rect x="${rx.toFixed(1)}" y="${(py - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}"/>
          <text x="${(rx + w / 2).toFixed(1)}" y="${(py + fs * .36).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}">${dsEsc(txt)}</text>
        </g>`;
    }).join('')}</g>`;
  }

  /** Room name pill (shared by 2D/3D) */
  _roomPillSvg(r, x, y, color, isSel) {
    const devs = r.area ? r.area.entities.filter(e => DS_CONTROL_DOMAINS.includes(e.split('.')[0])) : [];
    const act = devs.filter(e => this._entActive(e)).length;
    const text = r.area ? `${r.area.name} · ${act}/${devs.length}` : (r.name || '');
    if (!text) return '';
    const w = Math.max(44, text.length * 6.3 + (r.area ? 24 : 14));
    return `<g class="${r.area ? 'room rlbl' : 'nolbl'}" ${r.area ? `data-area="${r.area.id}"` : ''}>
      <rect x="${(x - w / 2).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11"
        fill="rgba(10,6,24,${r.area ? .85 : .55})" stroke="${isSel ? color : 'rgba(255,255,255,.18)'}"/>
      ${r.area ? `<circle cx="${(x - w / 2 + 11).toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${act ? color : 'rgba(255,255,255,.3)'}"/>` : ''}
      <text x="${(x - w / 2 + (r.area ? 19 : 7)).toFixed(1)}" y="${(y + 4).toFixed(1)}" class="il" ${r.area ? '' : 'style="fill:rgba(255,255,255,.45)"'}>${dsEsc(text)}</text>
    </g>`;
  }

  /** 2D vector floor plan: rooms, furniture, walls, doors, windows, device icons */
  _plan2DVecHtml(floor, vp) {
    if (vp.plan_image) return this._plan2DImageHtml(floor, vp);
    const U = 44, c = floor.color, sel = this._selectedAreaOf(floor);
    const S = p => `${(p[0] * U).toFixed(1)},${(p[1] * U).toFixed(1)}`;
    const b = vp.bounds, pad = 0.5;
    const vb = [(b.minX - pad) * U, (b.minY - pad) * U, (b.maxX - b.minX + 2 * pad) * U, (b.maxY - b.minY + 2 * pad) * U];

    const rooms = vp.rooms.map(r => {
      const isSel = r.area && sel && r.area.id === sel.id;
      return `<polygon ${r.area ? `class="room" data-area="${r.area.id}"` : 'class="noroom"'} points="${r.poly.map(S).join(' ')}"
        fill="${isSel ? c + '30' : r.area ? 'rgba(255,255,255,.045)' : 'rgba(255,255,255,.015)'}"
        stroke="${isSel ? c : 'rgba(255,255,255,.08)'}" stroke-width="${isSel ? 3 : 1}" ${r.extra ? 'stroke-dasharray="6 5"' : ''}/>`;
    }).join('');

    const furn = (vp.furniture || []).map(f => {
      const fill = f.color || (DS_FURN[f.kind] || ['#64748b'])[0];
      const poly = dsFootprint(f).map(S).join(' ');
      let extra = '';
      if (f.kind === 'stairs') {          // step lines along the long side
        const n = Math.max(3, Math.round(Math.max(f.w, f.d) / 0.28));
        for (let i = 1; i < n; i++) {
          const t = i / n;
          extra += f.d > f.w
            ? `<line x1="${(f.x * U).toFixed(1)}" y1="${((f.y + f.d * t) * U).toFixed(1)}" x2="${((f.x + f.w) * U).toFixed(1)}" y2="${((f.y + f.d * t) * U).toFixed(1)}"/>`
            : `<line x1="${((f.x + f.w * t) * U).toFixed(1)}" y1="${(f.y * U).toFixed(1)}" x2="${((f.x + f.w * t) * U).toFixed(1)}" y2="${((f.y + f.d) * U).toFixed(1)}"/>`;
        }
        extra = `<g class="tread">${extra}</g>`;
      }
      return `<polygon class="furn" points="${poly}" fill="${fill}" fill-opacity="${f.kind === 'rug' ? 1 : .55}"/>${extra}`;
    }).join('');

    const masses = (vp.masses || []).map(([x, y, w, d]) => `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${d * U}" class="mass"/>`).join('');
    const walls = (vp.walls || []).map(w => `<polygon class="wall" points="${dsWallFootprint(w).map(S).join(' ')}"/>`).join('');
    const wins = (vp.windows || []).map(([x1, y1, x2, y2]) =>
      `<line class="win" x1="${x1 * U}" y1="${y1 * U}" x2="${x2 * U}" y2="${y2 * U}"/>`).join('');
    // Door opening: dashed line (no direction needed)
    const doors = (vp.doors || []).map(([x1, y1, x2, y2]) =>
      `<line class="door" x1="${x1 * U}" y1="${y1 * U}" x2="${x2 * U}" y2="${y2 * U}"/>`).join('');

    const labels = vp.rooms.map(r => {
      const [x, y] = dsCentroid(r.poly);
      return this._roomPillSvg(r, x * U, y * U - 4, c, r.area && sel && r.area.id === sel.id);
    }).join('');
    const devs = vp.devices.map(d => this._devIconSvg(d, d.x * U, d.y * U, c, 15)).join('');

    return `<svg class="plan vec" data-u="${U}" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet">
      ${rooms}${furn}${masses}${doors}${walls}${wins}${labels}${devs}</svg>`;
  }

  /** 3D vector plan: floor polygons + raised walls and furniture (back to front) */
  _plan3DVecHtml(floor, vp) {
    const U = 30, WH = 0.85, c = floor.color, sel = this._selectedAreaOf(floor);
    const P = (x, y, z = 0) => [(x - y) * U, (x + y) * U / 2 - z * U];
    const S = arr => arr.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
    const shade = (hex, k) => {
      const m = /^#([0-9a-f]{6})$/i.exec(hex);
      if (!m) return hex;
      const n = parseInt(m[1], 16);
      const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
      return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
    };
    /** Draws a footprint polygon as a prism of height h: visible side faces + top face */
    const prism = (poly, h, fill, cls = '') => {
      const [cx, cy] = dsCentroid(poly);
      let sides = '';
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], q = poly[(i + 1) % poly.length];
        let nx = q[1] - a[1], ny = -(q[0] - a[0]);
        if (nx * ((a[0] + q[0]) / 2 - cx) + ny * ((a[1] + q[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
        if (nx + ny <= 0) continue;                    // face turned away from the viewer
        sides += `<polygon points="${S([P(a[0], a[1]), P(q[0], q[1]), P(q[0], q[1], h), P(a[0], a[1], h)])}" fill="${shade(fill, nx > ny ? .62 : .78)}"/>`;
      }
      return `<g class="${cls}">${sides}<polygon points="${S(poly.map(p => P(p[0], p[1], h)))}" fill="${fill}"/></g>`;
    };

    const all = [...vp.rooms.flatMap(r => r.poly), ...(vp.walls || []).flatMap(w => [[w[0], w[1]], [w[2], w[3]]])];
    const proj = all.flatMap(p => [P(p[0], p[1]), P(p[0], p[1], WH)]);
    const pad = 36, minX = Math.min(...proj.map(p => p[0])) - pad, minY = Math.min(...proj.map(p => p[1])) - pad;
    const vb = [minX, minY, Math.max(...proj.map(p => p[0])) - minX + pad, Math.max(...proj.map(p => p[1])) - minY + pad];

    const floors = vp.rooms.map(r => {
      const isSel = r.area && sel && r.area.id === sel.id;
      return `<polygon ${r.area ? `class="room" data-area="${r.area.id}"` : 'class="noroom"'} points="${S(r.poly.map(p => P(p[0], p[1])))}"
        fill="${isSel ? c + '55' : r.area ? 'rgba(120,90,200,.16)' : 'rgba(255,255,255,.04)'}" stroke="${isSel ? c : 'rgba(255,255,255,.12)'}"
        stroke-width="${isSel ? 2.5 : 1}" ${r.extra ? 'stroke-dasharray="6 5"' : ''}/>`;
    }).join('');

    // Walls + furniture + shafts: sort by depth (x+y)
    const solids = [
      ...(vp.walls || []).map(w => ({ poly: dsWallFootprint(w), h: WH, fill: '#cfc8e8', cls: 'w3' })),
      ...(vp.masses || []).map(([x, y, w, d]) => ({ poly: [[x, y], [x + w, y], [x + w, y + d], [x, y + d]], h: WH, fill: '#1c1530', cls: 'w3' })),
      ...(vp.furniture || []).map(f => {
        const [base, h] = DS_FURN[f.kind] || ['#64748b', .5];
        return { poly: dsFootprint(f), h, fill: f.kind === 'rug' ? '#6b6478' : (f.color || base), cls: 'f3' };
      }),
    ].map(s => ({ ...s, depth: (([x, y]) => x + y)(dsCentroid(s.poly)) })).sort((a, b) => a.depth - b.depth)
      .map(s => prism(s.poly, s.h, s.fill, s.cls)).join('');

    const devs = [...vp.devices].sort((a, b) => (a.x + a.y) - (b.x + b.y))
      .map(d => { const [x, y] = P(d.x, d.y, 1.0); return this._devIconSvg(d, x, y, c, 12); }).join('');
    const labels = vp.rooms.map(r => {
      const [cx, cy] = dsCentroid(r.poly), [x, y] = P(cx, cy, 1.9);
      return this._roomPillSvg(r, x, y, c, r.area && sel && r.area.id === sel.id);
    }).join('');

    return `<svg class="plan iso vec" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet">
      ${floors}${solids}${devs}${labels}</svg>`;
  }

  /**
   * 3D isometric plan (Requirement 1, 3D): same geometry as 2D, 2:1 dimetric projection.
   * Each room: floor + two back walls (open-front "cutaway" view). Drawing order by x+y (back to front).
   */
  _plan3DHtml(floor) {
    // Vector/automatic isometric drawing (floors without images, e.g. the public demo home)
    const vp = this._vecPlan(floor);
    if (vp) return this._plan3DVecHtml(floor, vp);
    const U = 30, H = 1.1;                       // 1 grid unit = 30 px; wall height 1.1 units
    const P = (x, y, z = 0) => [(x - y) * U, (x + y) * U / 2 - z * U];
    const pts = arr => arr.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
    const plan = this._floorPlan(floor);
    const sel = this._selectedAreaOf(floor);
    const c = floor.color;

    // View box: projection of all corners
    const corners = plan.rooms.flatMap(r => [P(r.x, r.y, H), P(r.x + r.w, r.y), P(r.x, r.y + r.d), P(r.x + r.w, r.y + r.d)]);
    const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
    const pad = 40, minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad - 30;
    const vb = [minX, minY, Math.max(...xs) - minX + pad, Math.max(...ys) - minY + pad];

    const rooms = [...plan.rooms].sort((a, b) => (a.x + a.y) - (b.x + b.y)).map(r => {
      const isSel = sel && r.area.id === sel.id;
      const x0 = r.x, y0 = r.y, x1 = r.x + r.w, y1 = r.y + r.d;
      const floorFill = isSel ? c + '55' : r.outdoor ? 'rgba(16,185,129,.12)' : 'rgba(120,90,200,.16)';
      const edge = isSel ? c : r.outdoor ? 'rgba(16,185,129,.55)' : 'rgba(255,255,255,.28)';
      // No walls outdoors; indoors the back (north) and left (west) walls
      const walls = r.outdoor ? '' : `
        <polygon points="${pts([P(x0, y0), P(x1, y0), P(x1, y0, H), P(x0, y0, H)])}" fill="${isSel ? c + '40' : 'rgba(255,255,255,.10)'}" stroke="${edge}" stroke-width="1"/>
        <polygon points="${pts([P(x0, y0), P(x0, y1), P(x0, y1, H), P(x0, y0, H)])}" fill="${isSel ? c + '2a' : 'rgba(255,255,255,.06)'}" stroke="${edge}" stroke-width="1"/>`;
      return `<g class="room ${isSel ? 'sel' : ''}" data-area="${r.area.id}">
        ${walls}
        <polygon points="${pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])}" fill="${floorFill}" stroke="${edge}"
          stroke-width="${isSel ? 2.5 : 1.2}" ${r.outdoor ? 'stroke-dasharray="7 5"' : ''}/>
      </g>`;
    }).join('');

    // Room labels (pill): above the room centre, "Name · on/total"
    const labels = plan.rooms.map(r => {
      const [lx, ly] = P(r.x + r.w / 2, r.y + r.d / 2, H + 0.35);
      const act = r.devices.filter(d => this._entActive(d.eid)).length;
      const text = `${r.area.name} · ${act}/${r.devices.length}`;
      const w = Math.max(70, text.length * 6.4 + 22);
      const isSel = sel && r.area.id === sel.id;
      return `<g class="room rlbl" data-area="${r.area.id}">
        <rect x="${(lx - w / 2).toFixed(1)}" y="${(ly - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11"
          fill="rgba(10,6,24,.85)" stroke="${isSel ? c : 'rgba(255,255,255,.2)'}"/>
        <circle cx="${(lx - w / 2 + 11).toFixed(1)}" cy="${ly.toFixed(1)}" r="3.5" fill="${act ? c : 'rgba(255,255,255,.3)'}"/>
        <text x="${(lx - w / 2 + 19).toFixed(1)}" y="${(ly + 4).toFixed(1)}" class="il">${dsEsc(text)}</text>
      </g>`;
    }).join('');

    // Device icons: 2D position ('2d', plan units) in isometric projection, on the floor, back to front
    const devs = this._placedIcons('2d', plan.rooms, (r, n) => this._gridPoints(r, n))
      .sort((a, b) => (a.x + a.y) - (b.x + b.y))
      .map(d => { const [cx, cy] = P(d.x, d.y, 0.25); return this._devIconSvg(d, cx, cy, c, 13); }).join('');

    return `<svg class="plan iso" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet">${rooms}${devs}${labels}</svg>`;
  }

  /** Right panel: all devices of the selected room as cards (Requirement 4) */
  _roomPanelHtml(floor) {
    const area = this._selectedAreaOf(floor);
    if (!area) return `<div class="rp"><div class="empty">${this._t('room.noRooms')}</div></div>`;
    return `<div class="rp">
      ${this._mushRoomHtml(area, floor.color)}
      <div class="rp-id">area_id: ${dsEsc(area.id)}</div>
    </div>`;
  }

  // ── Room zoom on the plan views (03.08) ──
  // Zoom = the plan SVG's viewBox fitted to the room, so the image, labels and device icons scale together.

  /** Current viewBox of the plan SVG as [x, y, w, h], or null */
  _planViewBox() {
    const svg = this.shadowRoot?.querySelector('.pw .plan');
    const vb = svg?.viewBox?.baseVal;
    return vb && vb.width ? [vb.x, vb.y, vb.width, vb.height] : null;
  }

  /** viewBox [x, y, w, h] that frames the room `areaId` with a small margin (user units), or null */
  _roomViewBox(svg, areaId) {
    const els = [...svg.querySelectorAll('.room[data-area]:not(.rlbl)')].filter(e => e.dataset.area === areaId);
    const m = svg.getScreenCTM();
    if (!els.length || !m) return null;
    const inv = m.inverse();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      for (const [cx, cy] of [[r.left, r.top], [r.right, r.bottom]]) {
        const q = new DOMPoint(cx, cy).matrixTransform(inv);
        x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
      }
    }
    if (!isFinite(x0) || x1 <= x0 || y1 <= y0) return null;
    const pad = Math.max(x1 - x0, y1 - y0) * 0.06;
    return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
  }

  /**
   * After a render: zoom the plan into `_zoomArea` (animated from `from` when given, else at once).
   * The plan's own (floor) viewBox is kept in data-vb0 for the way back.
   */
  _applyPlanZoom(from) {
    const svg = this.shadowRoot.querySelector('.pw .plan');
    if (!svg) return;
    if (!svg.dataset.vb0) svg.dataset.vb0 = svg.getAttribute('viewBox');
    if (!this._zoomArea) return;
    const to = this._roomViewBox(svg, this._zoomArea);
    if (!to) {   // room not on this plan (or not laid out yet): try once more after layout
      if (!from) requestAnimationFrame(() => { const t = svg.isConnected && this._roomViewBox(svg, this._zoomArea); if (t) this._setPlanViewBox(svg, t); });
      return;
    }
    if (from) this._animatePlanViewBox(svg, from, to);
    else this._setPlanViewBox(svg, to);
  }

  _setPlanViewBox(svg, vb) { svg.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' ')); }

  /** Eased viewBox transition (~300 ms); stops if the SVG is replaced by a re-render */
  _animatePlanViewBox(svg, from, to) {
    const t0 = performance.now(), D = 300;
    const step = now => {
      if (!svg.isConnected) return;
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      this._setPlanViewBox(svg, from.map((v, i) => v + (to[i] - v) * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** View buttons: Card / TopView / 3D (03.09) */
  _viewList() {
    return [['card', '▦ ' + this._t('view.card')], ['top', '▭ ' + this._t('view.top')], ['iso', '◈ ' + this._t('view.iso')]];
  }

  /**
   * Picture of each plan view of a floor (03.10). `rd` = { src, w, h, areas } image, or null for the vector drawing;
   * `key` = device icon position key of that picture (admin.devices.<key>.pos.<key>).
   * TopView: layout `top` image → older `render3d` → vector 2D plan.
   * 3D: layout `iso` image (unless it is the TopView image) → older `render` → the TopView image → vector isometric drawing.
   */
  _planSources(floor) {
    const L = window.DS_LAYOUT?.floors?.[floor.id] || {};
    let top = L.top ? { rd: L.top, key: 'top' } : L.render3d ? { rd: L.render3d, key: '3d' } : { rd: null, key: '2d' };
    // The same picture for both views (e.g. one image of the ground floor) shares the TopView icon positions
    let iso = L.iso && L.iso.src !== top.rd?.src ? { rd: L.iso, key: 'iso' } : L.render ? { rd: L.render, key: '3dplus' }
      : top.rd ? top : { rd: null, key: '2d' };
    // Images uploaded in the Admin Panel (admin.floors.<floor>.top / .iso) replace the picture but keep the
    // icon position key and the room areas of the picture they replace (the admin re-draws them if needed)
    const shared = iso === top;
    const mk = (img, base) => ({ src: img.src, w: img.w, h: img.h, areas: base?.areas || {} });
    const upTop = this._floorImage(floor.id, 'top'), upIso = this._floorImage(floor.id, 'iso');
    if (upTop) top = { rd: mk(upTop, top.rd), key: top.rd ? top.key : 'top' };
    if (upIso) iso = { rd: mk(upIso, shared ? null : iso.rd), key: !shared && iso.rd ? iso.key : 'iso' };
    else if (shared || !iso.rd) iso = top.rd ? top : iso;
    return { top, iso };
  }

  /** Uploaded image of a floor view ('top' / 'iso'): unsaved Admin draft → admin.floors → null (layout file) */
  _floorImage(floorId, view) {
    const d = this._adminOpen ? this._adminImgDraft?.[floorId] : null;
    const img = d && view in d ? d[view] : this._config?.admin?.floors?.[floorId]?.[view];
    return img?.src && img.w > 0 && img.h > 0 ? img : null;
  }

  /** Saved image entry of a floor view (for the draft comparison) */
  _floorImageSaved(floorId, view) {
    return this._config?.admin?.floors?.[floorId]?.[view] || null;
  }

  /**
   * Admin Panel: uploads a floor image to Home Assistant (image_upload, /api/image/upload) and puts it in the draft.
   * The picture is re-encoded in the browser (WebP → PNG/JPEG, which HA accepts) and limited to 4096 px / 10 MB.
   */
  async _adminUploadImage(floorId, view, file) {
    if (!file || this._hass?.user?.is_admin !== true) return;
    this._adminMsg = this._t('admin.img.uploading');
    this._mountAdmin();
    try {
      const url = URL.createObjectURL(file);
      const im = await new Promise((ok, bad) => {
        const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('not an image')); i.src = url;
      }).finally(() => URL.revokeObjectURL(url));
      const k = Math.min(1, 4096 / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(im, 0, 0, w, h);
      const enc = (type, q) => new Promise(ok => cv.toBlob(ok, type, q));
      // JPEG stays JPEG; anything else becomes PNG (keeps transparency), JPEG if the PNG is too big
      let blob = file.type === 'image/jpeg' ? await enc('image/jpeg', 0.9) : await enc('image/png');
      if (!blob || blob.size > 9.5 * 1024 * 1024) blob = await enc('image/jpeg', 0.85);
      if (!blob || blob.size > 10 * 1024 * 1024) throw new Error('> 10 MB');
      const ext = blob.type === 'image/png' ? 'png' : 'jpg';
      const fd = new FormData();
      fd.append('file', blob, `deep-space-${floorId}-${view}.${ext}`);
      const res = await this._hass.fetchWithAuth('/api/image/upload', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const item = await res.json();
      if (!item?.id) throw new Error('no id');
      this._adminImgDraft = this._adminImgDraft || {};
      this._adminImgDraft[floorId] = Object.assign({}, this._adminImgDraft[floorId],
        { [view]: { src: `/api/image/serve/${item.id}/original`, w, h, id: item.id } });
      this._adminRemember();
      this._adminMsg = this._t('admin.img.uploaded');
    } catch (e) {
      this._adminMsg = this._t('admin.img.uploadFailed', { err: e?.message || e });
      console.warn('DeepSpace: could not upload the floor image', e);
    }
    if (this._adminOpen) this._mountAdmin();
  }

  /** Admin Panel: "Images" bar of a floor tab: TopView and 3D picture with Upload / Replace / Default */
  _adminImgBarHtml(floor) {
    const { top, iso } = this._planSources(floor);
    const L = window.DS_LAYOUT?.floors?.[floor.id] || {};
    const slot = (view, label, rd) => {
      const d = this._adminImgDraft?.[floor.id];
      const dirty = !!d && view in d;
      const custom = !!this._floorImage(floor.id, view);
      // The view's own picture; 3D without its own picture shows the TopView one (dimmed)
      const own = view === 'top' ? !!rd : !!rd && rd !== top.rd;
      const thumb = rd ? `<img src="${dsEsc(this._asset(rd.src))}" alt="" class="${own ? '' : 'dim'}">` : `<span>${this._t('admin.img.imgNone')}</span>`;
      const hasLayout = view === 'top' ? !!(L.top || L.render3d) : !!(L.iso || L.render);
      return `<div class="adm-img ${dirty ? 'dirty' : ''}">
        <span class="adm-cap">${label}</span>
        <div class="adm-ith">${thumb}</div>
        <button class="adm-bulk" data-imgup="${view}">${this._t(own ? 'admin.img.replace' : 'admin.img.upload')}</button>
        ${custom || (dirty && hasLayout) ? `<button class="adm-bulk" data-imgreset="${view}" title="${this._t('admin.img.imgResetTip')}">${this._t('admin.img.imgReset')}</button>` : ''}
      </div>`;
    };
    return `<div class="adm-imgs">
      <span class="adm-cap">🖼 ${this._t('admin.img.images')}</span>
      ${slot('top', '▭ ' + this._t('view.top'), top.rd)}
      ${slot('iso', '◈ ' + this._t('view.iso'), iso.rd)}
      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" id="adm-imgfile" hidden>
      <span class="adm-note">${this._t('admin.img.imgHint')}</span>
    </div>`;
  }

  /** Binds the Images bar: Upload opens the file picker, Default removes the uploaded picture (draft) */
  _bindAdminImgBar(el, floor, redraw) {
    const input = el.querySelector('#adm-imgfile');
    el.querySelectorAll('[data-imgup]').forEach(b => b.addEventListener('click', () => {
      if (!input) return;
      input.dataset.view = b.dataset.imgup;
      input.value = '';
      input.click();
    }));
    input?.addEventListener('change', () => this._adminUploadImage(floor.id, input.dataset.view, input.files?.[0]));
    el.querySelectorAll('[data-imgreset]').forEach(b => b.addEventListener('click', () => {
      const view = b.dataset.imgreset;
      const d = this._adminImgDraft = this._adminImgDraft || {};
      d[floor.id] = Object.assign({}, d[floor.id]);
      // Back to the saved state clears the draft entry; otherwise null = remove the saved upload
      if (this._floorImageSaved(floor.id, view)) d[floor.id][view] = null; else delete d[floor.id][view];
      if (!Object.keys(d[floor.id]).length) delete d[floor.id];
      redraw();
    }));
  }

  /** TopView: the floor's top-down image, otherwise the 2D vector plan */
  _planTopHtml(floor) {
    const { top } = this._planSources(floor);
    return top.rd ? this._renderImageHtml(floor, top.rd, this._t('view.top'), '', top.key) : this._plan2DHtml(floor);
  }

  /** 3D: the floor's isometric image (or its top-down image), otherwise the isometric vector drawing */
  _planIsoHtml(floor) {
    const { iso } = this._planSources(floor);
    return iso.rd ? this._renderImageHtml(floor, iso.rd, this._t('view.iso'), '', iso.key) : this._plan3DHtml(floor);
  }

  /** View switcher: Card / TopView / 3D */
  _viewSwitcherHtml() {
    const V = this._viewList();
    return `<div class="vsw">${V.map(([id, label]) =>
      `<button data-view="${id}" class="${this._activeView === id ? 'act' : ''}">${label}</button>`).join('')}</div>`;
  }

  // ── Card view: Mushroom-style room and device cards (docs/MUSHROOM_REFERENCE.md) ──

  /** Is the lamp dimmable? (a mode other than 'onoff' in supported_color_modes) */
  _isDimmable(eid) {
    if (!eid.startsWith('light.')) return false;
    const a = this._hass.states[eid]?.attributes || {};
    const modes = a.supported_color_modes;
    if (Array.isArray(modes)) return modes.some(m => m !== 'onoff');
    return a.brightness != null;
  }

  /** Light that can show any colour (not only white tones): gets the colour button on its card */
  _isColorLight(eid) {
    if (!eid.startsWith('light.')) return false;
    const modes = this._hass.states[eid]?.attributes?.supported_color_modes;
    return Array.isArray(modes) && modes.some(m => DS_COLOR_MODES.includes(m));
  }

  // ── Colour popup of a light (work package 07, request 1) ──
  // Opened by the palette button on a colour light's card: preset colours, a hue bar, white tones
  // (if the light supports colour temperature) and a searchable effect list (if it has effects).
  // A tap applies at once. Like the internet popup it survives re-renders (only its marks are refreshed,
  // so the search text keeps its focus) and closes itself after DS_LC_POPUP_MS without interaction.

  /** Opens the colour popup of a light */
  _lcOpen(eid) {
    this._lcClose();
    const st = this._hass.states[eid];
    if (!st) return;
    const a = st.attributes || {};
    const modes = a.supported_color_modes || [];
    const name = this._entName(eid);
    // White tones: 5 steps from warm (min K) to cold (max K)
    let whites = '';
    if (modes.includes('color_temp')) {
      const lo = a.min_color_temp_kelvin || 2000, hi = a.max_color_temp_kelvin || 6500;
      whites = `<div class="np-lbl">${this._t('lc.whites')}</div><div class="lc-row">${[0, 1, 2, 3, 4].map(i => {
        const k = Math.round((lo + (hi - lo) * i / 4) / 100) * 100;
        return `<button class="lc-sw lc-k" data-k="${k}" title="${k} K" style="background:${dsKelvinHex(k)}"></button>`;
      }).join('')}</div>`;
    }
    const fx = Array.isArray(a.effect_list) && a.effect_list.length
      ? `<div class="np-lbl">${this._t('lc.effects')}</div>
        <input class="lc-q" type="search" placeholder="${dsEsc(this._t('lc.search'))}" autocomplete="off">
        <div class="lc-fx"></div>` : '';
    const tmp = document.createElement('div');
    tmp.innerHTML = `<div id="lc-overlay" class="np-ov" lang="${this._lang()}"><div class="np-box lc-box">
        <div class="np-top">
          <div class="lc-hd"><span class="lc-cur"></span><div><div class="np-title">${dsEsc(name)}</div><div class="np-sub lc-st"></div></div></div>
          <div class="np-x" id="lc-close">✕</div>
        </div>
        <div class="np-lbl">${this._t('lc.colors')}</div>
        <div class="lc-row lc-pre">${DS_LC_PRESETS.map(([h, s]) =>
          `<button class="lc-sw lc-hs" data-h="${h}" data-s="${s}" style="background:${dsHsHex(h, s)}"></button>`).join('')}</div>
        <div class="np-lbl">${this._t('lc.hue')}</div>
        <div class="lc-hue"><span class="lc-knob"></span></div>
        ${whites}${fx}
      </div></div>`;
    const ov = tmp.firstElementChild;
    this.shadowRoot.appendChild(ov);
    this._lcEl = ov;
    this._lcEid = eid;

    const call = data => this._hass.callService('light', 'turn_on', Object.assign({ entity_id: eid }, data));
    const arm = () => {
      clearTimeout(this._lcTimer);
      this._lcTimer = setTimeout(() => this._lcClose(), DS_LC_POPUP_MS);
    };
    arm();
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(ev => ov.addEventListener(ev, arm, { passive: true }));
    ov.addEventListener('click', e => { if (e.target === ov || e.target.id === 'lc-close') this._lcClose(); });
    ov.querySelectorAll('.lc-hs').forEach(b => b.addEventListener('click', () => call({ hs_color: [+b.dataset.h, +b.dataset.s] })));
    ov.querySelectorAll('.lc-k').forEach(b => b.addEventListener('click', () => call({ color_temp_kelvin: +b.dataset.k })));

    // Hue bar: drag shows the colour, release applies it
    const bar = ov.querySelector('.lc-hue'), knob = bar.querySelector('.lc-knob');
    const hueAt = ev => {
      const r = bar.getBoundingClientRect();
      return Math.max(0, Math.min(359, Math.round((ev.clientX - r.left) / r.width * 360)));
    };
    let hue = null;
    const move = ev => {
      hue = hueAt(ev);
      knob.style.left = (hue / 360 * 100) + '%';
      knob.style.background = dsHsHex(hue, 100);
      knob.style.display = 'block';
    };
    bar.addEventListener('pointerdown', ev => { this._lcDragging = true; bar.setPointerCapture(ev.pointerId); move(ev); bar.onpointermove = move; });
    bar.addEventListener('pointerup', () => {
      bar.onpointermove = null;
      this._lcDragging = false;
      if (hue != null) call({ hs_color: [hue, 100] });
      hue = null;
    });

    // Effects: filtered by the search text, tap applies
    const q = ov.querySelector('.lc-q');
    if (q) {
      this._lcFx();
      q.addEventListener('input', () => this._lcFx());
      ov.querySelector('.lc-fx').addEventListener('click', e => {
        const b = e.target.closest('.lc-e');
        if (b) call({ effect: b.dataset.fx });
      });
    }
    this._lcRefresh();
  }

  /** Fills the effect list (search text filter, current effect marked) */
  _lcFx() {
    const box = this._lcEl?.querySelector('.lc-fx');
    if (!box) return;
    const a = this._hass.states[this._lcEid]?.attributes || {};
    const q = (this._lcEl.querySelector('.lc-q')?.value || '').trim().toLocaleLowerCase(this._locale());
    const list = (a.effect_list || []).filter(e => !q || String(e).toLocaleLowerCase(this._locale()).includes(q));
    box.innerHTML = list.length
      ? list.map(e => `<button class="lc-e ${e === a.effect ? 'sel' : ''}" data-fx="${dsEsc(e)}">${dsEsc(e)}</button>`).join('')
      : `<div class="lc-none">${this._t('lc.noMatch')}</div>`;
  }

  /** Updates the open popup from the current state (header colour, status, marks); keeps the search text */
  _lcRefresh() {
    const ov = this._lcEl;
    if (!ov?.isConnected) return;
    const st = this._hass.states[this._lcEid];
    if (!st || st.state === 'unavailable') { this._lcClose(); return; }
    const a = st.attributes || {}, on = st.state === 'on';
    const rgb = on && Array.isArray(a.rgb_color)
      ? '#' + a.rgb_color.map(c => Math.max(0, Math.min(255, c | 0)).toString(16).padStart(2, '0')).join('') : null;
    const cur = ov.querySelector('.lc-cur');
    cur.style.background = rgb || 'transparent';
    cur.classList.toggle('off', !rgb);
    ov.querySelector('.lc-st').textContent = this._entStatus(this._lcEid) + (on && a.effect ? ` · ${a.effect}` : '');
    const hs = a.color_mode !== 'color_temp' && !a.effect && Array.isArray(a.hs_color) ? a.hs_color : null;
    ov.querySelectorAll('.lc-hs').forEach(b => b.classList.toggle('sel', on && !!hs
      && Math.abs(+b.dataset.h - hs[0]) < 3 && Math.abs(+b.dataset.s - hs[1]) < 5));
    ov.querySelectorAll('.lc-k').forEach(b => b.classList.toggle('sel', on && a.color_mode === 'color_temp' && !a.effect
      && Math.abs(+b.dataset.k - (a.color_temp_kelvin || 0)) < 60));
    const knob = ov.querySelector('.lc-knob');
    if (on && hs && !this._lcDragging) {
      knob.style.left = (hs[0] / 360 * 100) + '%';
      knob.style.background = dsHsHex(hs[0], 100);
      knob.style.display = 'block';
    } else if (!this._lcDragging) knob.style.display = 'none';
    ov.querySelectorAll('.lc-e').forEach(b => b.classList.toggle('sel', on && b.dataset.fx === a.effect));
  }

  _lcClose() {
    clearTimeout(this._lcTimer);
    this._lcEl?.remove();
    this._lcEl = null;
    this._lcEid = null;
    if (this._renderPending) { this._renderPending = false; this._render(); }
  }

  /** Card view icon of an entity from its device's admin icon (set icon, emoji or img/ file); '' when none */
  _cardDevIcon(eid) {
    const icon = this._devCfg(this._entDevice(eid) || eid).icon;
    if (!icon) return '';
    if (dsIsDevIcon(icon)) return dsDevIconSvg(icon, 'class="dsi"');
    if (/\.(png|webp|gif|svg|jpe?g)$/i.test(icon)) return `<img class="dsi" src="${dsEsc(this._asset(icon))}" alt="">`;
    return dsEsc(icon);
  }

  /** Mushroom card for on/off ("Kitchen LED") and dimmable ("Bar Lights") devices */
  _mushCardHtml(eid, color, areaName) {
    const st = this._hass.states[eid];
    const dom = eid.split('.')[0], a = st.attributes || {};
    const on = this._entActive(eid), unav = st.state === 'unavailable';
    const rgb = dom === 'light' && on && Array.isArray(a.rgb_color)
      ? '#' + a.rgb_color.map(c => Math.max(0, Math.min(255, c | 0)).toString(16).padStart(2, '0')).join('') : null;
    const ac = rgb || color;
    const dim = this._isDimmable(eid);
    const pct = on && a.brightness != null ? Math.round(a.brightness / 2.55) : 0;
    const status = dim && on ? `${pct}%` : this._entStatus(eid);
    return `<div class="mc ${on ? 'on' : ''} ${unav ? 'unav' : ''} ${dim ? 'dim' : ''}" style="--ac:${ac};--ac28:${dsAlpha(ac, .28)};--ac22:${dsAlpha(ac, .22)}"
        data-entity="${eid}" data-action="${DS_TOGGLE_DOMAINS.includes(dom) ? 'toggle' : 'more-info'}" title="${dsEsc(eid)}">
      <div class="mc-r">
        <div class="mi">${this._cardDevIcon(eid) || dsEntityIcon(dom, a.device_class)}</div>
        <div class="mt"><div class="mn1">${dsEsc(this._entName(eid, areaName))}</div><div class="ms1">${dsEsc(status)}</div></div>
        ${this._isColorLight(eid) && !unav ? `<button class="mcol ${rgb ? 'set' : ''}" data-entity="${eid}" title="${dsEsc(this._t('lc.open'))}"
          style="--sw:${rgb || 'transparent'};--sw45:${rgb ? dsAlpha(rgb, .45) : 'transparent'}">${DS_PALETTE_SVG}</button>` : ''}
      </div>
      ${dim ? `<div class="mbar" data-entity="${eid}"><div class="mfill" style="width:${pct}%"></div></div>` : ''}
    </div>`;
  }

  /**
   * Thermostat card (full width, read-only, 03.12): current room temperature, target, humidity from the
   * climate entity. No controls on the dashboard (mis-taps) — a tap opens the HA more-info dialog.
   * 📈 toggles an 8-hour temperature history chart below the values (remembered per browser).
   */
  _climCardHtml(eid, color, areaName) {
    const st = this._hass.states[eid], a = st.attributes || {};
    const off = st.state === 'off', unav = st.state === 'unavailable';
    const fmt = v => { const n = parseFloat(v); return isNaN(n) || unav ? '—'
      : n.toLocaleString(this._locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
    const heating = a.hvac_action === 'heating';
    const MODE = { off: 'state.off', heat: 'state.heat', cool: 'state.cool', auto: 'state.auto', heat_cool: 'state.auto', dry: 'state.dry', fan_only: 'state.fan_only' };
    const mode = unav ? this._t('state.unavailable') : MODE[st.state] ? this._t(MODE[st.state]) : st.state;
    const hum = parseFloat(a.current_humidity);
    const open = this._climHistOpen().has(eid);
    return `<div class="mc clim ${off ? '' : 'on'} ${heating ? 'heating' : ''} ${unav ? 'unav' : ''}" style="--ac:${color};--ac28:${dsAlpha(color, .28)};--ac22:${dsAlpha(color, .22)}" data-entity="${eid}" data-action="more-info">
      <div class="mc-r">
        <div class="mi">${this._cardDevIcon(eid) || '🌡️'}</div>
        <div class="mt"><div class="mn1">${dsEsc(this._entName(eid, areaName))}</div><div class="ms1">${dsEsc(mode)}${heating ? ' · 🔥' : ''}</div></div>
        <button class="chist ${open ? 'act' : ''}" data-entity="${eid}" title="${dsEsc(this._t('clim.history'))}">📈</button>
      </div>
      <div class="cvals">
        <div class="cvl big"><b>${fmt(a.current_temperature)}°</b><span>${this._t('clim.current')}</span></div>
        <div class="cvl"><b>${off ? dsEsc(this._t('state.off')) : '→ ' + fmt(a.temperature) + '°'}</b><span>${this._t('clim.target')}</span></div>
        ${isNaN(hum) ? '' : `<div class="cvl"><b>💧 ${Math.round(hum)}%</b><span>${this._t('clim.humidity')}</span></div>`}
      </div>
      ${open ? this._climHistHtml(eid) : ''}
    </div>`;
  }

  /** Thermostats whose history chart is open (localStorage, per browser/tablet) */
  _climHistOpen() {
    if (!this._climHist) {
      let v = [];
      try { v = JSON.parse(localStorage.getItem('ds-clim-hist') || '[]'); } catch (e) { /* storage unavailable */ }
      this._climHist = new Set(Array.isArray(v) ? v : []);
    }
    return this._climHist;
  }

  _climHistToggle(eid) {
    const s = this._climHistOpen();
    s.has(eid) ? s.delete(eid) : s.add(eid);
    try { localStorage.setItem('ds-clim-hist', JSON.stringify([...s])); } catch (e) { /* storage unavailable */ }
    this._render();
  }

  /**
   * Loads the last 8 hours of a climate entity from the recorder (history/history_during_period, with
   * attributes: current_temperature lives there). Cached; refetched at most every 5 minutes.
   */
  async _climHistLoad(eid) {
    if (!this._hass?.callWS) return;
    this._climHistData = this._climHistData || {};
    const old = this._climHistData[eid];
    if (old && (old.busy || Date.now() - old.at < 5 * 60e3)) return;
    this._climHistData[eid] = { pts: old?.pts || null, at: Date.now(), busy: true };
    const end = new Date(), start = new Date(end.getTime() - DS_CLIM_HIST_MS);
    let pts = old?.pts || null;
    try {
      const res = await this._hass.callWS({ type: 'history/history_during_period', entity_ids: [eid],
        start_time: start.toISOString(), end_time: end.toISOString(), include_start_time_state: true,
        significant_changes_only: false, minimal_response: false, no_attributes: false });
      let attrs = {};
      pts = (res?.[eid] || []).map(r => {
        attrs = r.a || r.attributes || attrs;   // compressed rows ({s, a, lc, lu}) or full state objects
        const ts = r.lu ?? r.lc;
        const t = ts != null ? ts * 1000 : Date.parse(r.last_updated || r.last_changed);
        const s = r.s ?? r.state;
        const n = v => { const x = parseFloat(v); return isNaN(x) ? null : x; };
        return { t, cur: n(attrs.current_temperature), tgt: s === 'off' ? null : n(attrs.temperature), heat: attrs.hvac_action === 'heating' };
      }).filter(p => !isNaN(p.t));
    } catch (e) {
      console.warn('[deep-space] climate history', eid, e);
    }
    this._climHistData[eid] = { pts: pts || [], at: Date.now(), busy: false };
    if (this._dragging || this._adminOpen) this._renderPending = true; else this._render();
  }

  /** 8-hour history chart: room temperature (line), target (dashed), heating periods (orange strip) */
  _climHistHtml(eid) {
    this._climHistLoad(eid);
    const data = this._climHistData?.[eid];
    if (!data?.pts) return `<div class="chg"><div class="chg-msg">${this._t('clim.histLoading')}</div></div>`;
    const now = Date.now(), t0 = now - DS_CLIM_HIST_MS;
    // Live state as the last point, so the line always reaches "now"
    const st = this._hass.states[eid], a = st?.attributes || {};
    const live = { t: now, cur: parseFloat(a.current_temperature), tgt: st?.state === 'off' ? null : parseFloat(a.temperature), heat: a.hvac_action === 'heating' };
    ['cur', 'tgt'].forEach(k => { if (isNaN(live[k])) live[k] = null; });
    const pts = [...data.pts.filter(p => p.t < now), live]
      .filter((p, i, arr) => i === arr.length - 1 || arr[i + 1].t > t0)   // drop rows superseded before the window
      .map(p => ({ ...p, t: Math.max(p.t, t0) }));
    const vals = pts.flatMap(p => [p.cur, p.tgt]).filter(v => v != null);
    if (pts.filter(p => p.cur != null).length < 2 || !vals.length) {
      return `<div class="chg"><div class="chg-msg">${this._t('clim.histEmpty')}</div></div>`;
    }
    let lo = Math.floor(Math.min(...vals) - .5), hi = Math.ceil(Math.max(...vals) + .5);
    if (hi - lo < 2) { lo -= 1; hi += 1; }
    const W = 300, H = 54, X = t => ((t - t0) / DS_CLIM_HIST_MS * W).toFixed(1), Y = v => (H - (v - lo) / (hi - lo) * H).toFixed(1);
    // Step lines: a value holds until the next recorded change
    const step = k => {
      let d = '', prev = null;
      pts.forEach((p, i) => {
        const v = p[k];
        if (v == null) { prev = null; return; }
        if (prev == null) d += `M${X(p.t)} ${Y(v)}`;
        else d += `H${X(p.t)}V${Y(v)}`;
        prev = v;
        if (i === pts.length - 1) d += `H${W}`;
      });
      return d;
    };
    const heat = pts.map((p, i) => p.heat && i < pts.length - 1
      ? `<rect x="${X(p.t)}" y="${H + 3}" width="${Math.max(.5, X(pts[i + 1].t) - X(p.t)).toFixed(1)}" height="3" rx="1"/>` : '').join('');
    const hrs = DS_CLIM_HIST_MS / 3600e3;
    const ticks = [hrs, hrs * 3 / 4, hrs / 2, hrs / 4].map(h => this._t('clim.hAgo', { n: h })).concat(this._t('clim.now'));
    return `<div class="chg">
      <div class="chg-plot">
        <svg viewBox="0 0 ${W} ${H + 6}" preserveAspectRatio="none">
          <path class="chg-grid" d="M0 0H${W}M0 ${H / 2}H${W}M0 ${H}H${W}"/>
          <path class="chg-tgt" d="${step('tgt')}"/>
          <path class="chg-cur" d="${step('cur')}"/>
          <g class="chg-heat">${heat}</g>
        </svg>
        <span class="chg-y top">${hi}°</span><span class="chg-y bot">${lo}°</span>
      </div>
      <div class="chg-x">${ticks.map(s => `<span>${dsEsc(s)}</span>`).join('')}</div>
    </div>`;
  }

  /** Room chips row: ≡ (all sensors) + temperature + humidity + door/window (automatic pick; later Admin Panel) */
  _roomChipsHtml(area, sens) {
    const S = this._hass.states;
    const dc = e => S[e]?.attributes?.device_class;
    const usable = e => S[e] && !['unavailable', 'unknown'].includes(S[e].state);
    const pick = [
      sens.find(e => e.startsWith('sensor.') && dc(e) === 'temperature' && usable(e)),
      sens.find(e => e.startsWith('sensor.') && dc(e) === 'humidity' && usable(e)),
      ...sens.filter(e => e.startsWith('binary_sensor.') && ['door', 'window', 'opening', 'garage_door'].includes(dc(e)) && usable(e)).slice(0, 2),
    ].filter(Boolean);
    const open = this._expandedAreas?.has(area.id);
    return `<div class="chips">
      ${sens.length ? `<div class="chip menu ${open ? 'act' : ''}" data-area="${area.id}" title="${this._t('room.allSensors', { n: sens.length })}">≡ <span>${sens.length}</span></div>` : ''}
      ${pick.map(e => `<div class="chip" data-entity="${e}" title="${dsEsc(this._entName(e))}">
        ${dsEntityIcon(e.split('.')[0], dc(e))} ${['door', 'window', 'opening', 'garage_door'].includes(dc(e)) ? dsEsc(this._entName(e, area.name)) + ': ' : ''}${dsEsc(this._entStatus(e))}</div>`).join('')}
    </div>`;
  }

  /** A room in the Card view (Mushroom layout: title → chips → 2-column cards) */
  _mushRoomHtml(area, color) {
    const ctrl = area.entities.filter(e => DS_CONTROL_DOMAINS.includes(e.split('.')[0]));
    const sens = area.entities.filter(e => !DS_CONTROL_DOMAINS.includes(e.split('.')[0]));
    const lights = ctrl.filter(e => e.startsWith('light.'));
    const lightsOn = lights.filter(e => this._entActive(e)).length;
    const sub = lights.length ? this._t('room.lightsOn', { n: lightsOn })
      : ctrl.length ? this._t('room.devicesOn', { on: ctrl.filter(e => this._entActive(e)).length, total: ctrl.length })
      : this._t('room.noControls');
    const one = e => e.startsWith('climate.') ? this._climCardHtml(e, color, area.name) : this._mushCardHtml(e, color, area.name);
    // Group by device: control entities + sensors explicitly set to "Show" in the Admin Panel.
    // A group with one entity is a normal card; with more, they stack on one device card (Requirement 10).
    const groups = new Map();
    const grp = key => groups.get(key) || groups.set(key, { ctrl: [], extra: [] }).get(key);
    ctrl.forEach(e => grp(this._entDevice(e) || e).ctrl.push(e));
    sens.filter(e => this._entPref(e) === true && this._entDevice(e)).forEach(e => grp(this._entDevice(e)).extra.push(e));
    // A thermostat card already shows current temperature (and humidity when the climate entity has it):
    // drop the device's matching sensor rows here. They stay on the floor plan sensor pills.
    groups.forEach(g => {
      const clim = g.ctrl.filter(e => e.startsWith('climate.')).map(e => this._hass.states[e]?.attributes || {});
      if (!clim.length) return;
      const dup = new Set();
      if (clim.some(a => a.current_temperature != null)) dup.add('temperature');
      if (clim.some(a => a.current_humidity != null)) dup.add('humidity');
      g.extra = g.extra.filter(e => !(e.startsWith('sensor.') && dup.has(this._hass.states[e]?.attributes?.device_class)));
    });
    const cards = [...groups.entries()].map(([key, g]) => {
      if (g.ctrl.length + g.extra.length === 1 && g.ctrl.length) return one(g.ctrl[0]);
      return `<div class="dcard">
        <div class="dc-h">${dsEsc(this._devName(key))}</div>
        ${g.ctrl.length ? `<div class="mg">${g.ctrl.map(one).join('')}</div>` : ''}
        ${g.extra.length ? `<div class="sg dc-s">${g.extra.map(e => this._sensorChipHtml(e, area.name)).join('')}</div>` : ''}
      </div>`;
    }).join('');
    const open = this._expandedAreas?.has(area.id);
    return `<section class="mr">
      <div class="mr-t">${area.icon} ${dsEsc(area.name)}</div>
      <div class="mr-s">${sub}</div>
      ${this._roomChipsHtml(area, sens)}
      ${cards ? `<div class="mg">${cards}</div>` : ''}
      ${open && sens.length ? `<div class="sg">${sens.map(e => this._sensorChipHtml(e, area.name)).join('')}</div>` : ''}
    </section>`;
  }

  // ── Time helpers ────────────────────────────────────────────────

  /** Current time as "HH:MM" (24 h, all languages) */
  _now() {
    return new Date().toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  }

  /** Date in the active language, e.g. "Sun · 22 Aug" / "Paz · 22 Ağu" */
  _dateStr(d = new Date()) {
    const loc = this._locale();
    return `${d.toLocaleDateString(loc, { weekday: 'short' })} · ${d.toLocaleDateString(loc, { day: 'numeric', month: 'short' })}`;
  }

  /** Forecast day label: Today / Tomorrow / "Sun 22 Aug" */
  _dayLabel(d, i) {
    if (i === 0) return this._t('wx.today');
    if (i === 1) return this._t('wx.tomorrow');
    return this._dateStr(d).replace(' · ', ' ');
  }

  /** HA weather condition → label in the active language (unknown conditions shown as-is) */
  _wxCond(c) {
    const k = 'wx.cond.' + c;
    const v = this._t(k);
    return v === k ? c : v;
  }

  /** Wind bearing (degrees) → compass point in the active language, `fallback` if missing */
  _windDir(bear, fallback) {
    if (bear === '—' || bear == null || isNaN(parseFloat(bear))) return fallback;
    return this._t('wx.dirs').split(',')[Math.round(parseFloat(bear) / 45) % 8];
  }

  /** How many lights are on right now? */
  _lightsOn() {
    if (!this._hass) return 0;
    return Object.entries(this._hass.states)
      .filter(([id, s]) => id.startsWith('light.') && s.state === 'on').length;
  }

  /**
   * Computes the sky parameters from the sun.sun entity.
   * @returns {{ cond, el, az, rising, period, moon }}
   */
  _getSkyParams() {
    const seid   = this._config.sun_entity || 'sun.sun';
    const eid    = this._weatherEid();
    const cond   = this._s(eid);
    const el     = parseFloat(this._s(seid, 'elevation')) || 0;
    const az     = parseFloat(this._s(seid, 'azimuth'))   || 180;
    const rising = this._hass?.states[seid]?.attributes?.rising === true;
    const period = skyPeriod(el, rising);
    const moon   = moonPhase();
    return { cond, el, az, rising, period, moon };
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7A: SIDEBAR WEATHER CARD HTML
  // ═══════════════════════════════════════════════════════════════

  /**
   * Builds the HTML of the weather card in the left sidebar.
   * A tap opens the _wxPopupHtml() popup.
   *
   * CONTENT:
   *   - Unsplash sky photo + animated SVG effects
   *   - temperature + weather label
   *   - 4 stat boxes: Low / Wind / Precipitation / Period
   *   - 12-hour bar chart
   */
  _sidebarWxHtml(sky) {
    const { cond, el, az, period, moon } = sky;
    const eid  = this._weatherEid();
    const temp = parseFloat(this._s(eid, 'temperature')) || 0;
    const wind = parseFloat(this._s(eid, 'wind_speed'))  || 0;
    const bear = this._s(eid, 'wind_bearing');

    const dir  = this._windDir(bear, '—');

    // Today's forecast (for the low temperature + precipitation)
    const today = this._fcDaily[0] || {};
    const lo    = today.templow != null ? Math.round(today.templow) : '—';
    const prec  = today.precipitation != null ? today.precipitation.toFixed(1) : '—';

    // Day period: emoji + label
    const PERIOD_EMOJI = { night: '🌙', dawn: '🌅', sunrise: '🌄', morning: '🌄', noon: '☀️', afternoon: '🌇', sunset: '🌆', dusk: '🌆', day: '☀️' };
    const periodLabel = PERIOD_EMOJI[period] ? `${PERIOD_EMOJI[period]} ${this._t('wx.period.' + period)}` : period;

    // The hourly bar chart lives in the popup; removed from the sidebar to save space
    const barChart = '';

    return `
      <div class="lc wx-card" id="wx-sb" style="position:relative;overflow:hidden;padding:0">
        ${buildSkyBg(period, cond, el, az, moon)}
        <div style="position:relative;z-index:5;padding:10px 12px;
          background:linear-gradient(to bottom,rgba(0,0,0,.05) 0%,rgba(0,0,0,.45) 55%,rgba(0,0,0,.72) 100%)">
          <div style="font-size:8px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;
            color:rgba(255,255,255,.6);margin-bottom:8px">${this._t('wx.title')}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            ${icon(cond, '44px')}
            <div>
              <div style="font-size:26px;font-weight:200;color:#fff;letter-spacing:-1px;
                text-shadow:0 2px 10px rgba(0,0,0,.6)">${Math.round(temp)}°C</div>
              <div style="font-size:9px;color:rgba(255,255,255,.75);margin-top:1px;
                text-shadow:0 1px 4px rgba(0,0,0,.5)">${this._wxCond(cond)}</div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:4px">
            <div style="background:rgba(0,0,0,.4);backdrop-filter:blur(4px);border-radius:7px;padding:4px 7px">
              <div style="font-size:7px;color:rgba(255,255,255,.5);text-transform:uppercase">${this._t('wx.low')}</div>
              <div style="font-size:11px;font-weight:600;color:#60a5fa">${lo}°</div>
            </div>
            <div style="background:rgba(0,0,0,.4);backdrop-filter:blur(4px);border-radius:7px;padding:4px 7px">
              <div style="font-size:7px;color:rgba(255,255,255,.5);text-transform:uppercase">${this._t('wx.wind')}</div>
              <div style="font-size:11px;font-weight:600;color:#a78bfa">${Math.round(wind)} ${dir}</div>
            </div>
            <div style="background:rgba(0,0,0,.4);backdrop-filter:blur(4px);border-radius:7px;padding:4px 7px">
              <div style="font-size:7px;color:rgba(255,255,255,.5);text-transform:uppercase">${this._t('wx.precip')}</div>
              <div style="font-size:11px;font-weight:600;color:#34d399">${prec} mm</div>
            </div>
            <div style="background:rgba(0,0,0,.4);backdrop-filter:blur(4px);border-radius:7px;padding:4px 7px">
              <div style="font-size:7px;color:rgba(255,255,255,.5);text-transform:uppercase">${this._t('wx.period')}</div>
              <div style="font-size:9px;font-weight:600;color:rgba(255,255,255,.85)">${periodLabel}</div>
            </div>
          </div>
          ${barChart}

        </div>
      </div>`;
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7B: WEATHER POPUP HTML
  // ═══════════════════════════════════════════════════════════════

  /**
   * Builds the full popup HTML opened by tapping the weather card.
   *
   * CONTENT:
   *   - sky photo header (same sky effects)
   *   - detailed 24-hour bar chart (with precipitation dots)
   *   - 7-day forecast (icon + min/max bar + precipitation + wind)
   *   - closes on an outside tap or ✕
   */
  _wxPopupHtml(sky) {
    const { cond, el, az, period, moon } = sky;
    const eid  = this._weatherEid();
    const temp = parseFloat(this._s(eid, 'temperature')) || 0;
    const wind = parseFloat(this._s(eid, 'wind_speed'))  || 0;
    const bear = this._s(eid, 'wind_bearing');
    const dir  = this._windDir(bear, '');

    // 24-hour bar chart
    const hrs   = this._fcHourly;
    const temps = hrs.map(h => parseFloat(h.temperature) || 0);
    const minT  = Math.min(...temps);
    const maxT  = Math.max(...temps);
    // Weather events get an icon in every hour they occur; other conditions only where they change
    const WX_EVENTS = ['rainy', 'pouring', 'snowy', 'snowy-rainy', 'hail', 'lightning', 'lightning-rainy',
                       'windy', 'windy-variant', 'exceptional'];
    const WX_STRONG_WIND = 40;   // km/h: strong wind gets the wind icon even if the condition is not "windy"
    const hourCond = h => (!WX_EVENTS.includes(h.condition) && parseFloat(h.wind_speed) >= WX_STRONG_WIND)
      ? 'windy' : h.condition;
    const hourlyBar = hrs.length ? `
      <div style="margin-bottom:12px">
        <div style="font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;
          color:rgba(var(--ds-fg-rgb),.45);margin-bottom:6px">${this._t('wx.hourly')}</div>
        <div style="display:flex;gap:3px;align-items:flex-end">
          ${hrs.map((h, i) => {
            const t    = parseFloat(h.temperature) || 0;
            const pct  = maxT > minT ? (t - minT) / (maxT - minT) : 0.5;
            const hpx  = Math.round(10 + pct * 40);
            const night= isNightHour(h.datetime);
            const dt   = new Date(h.datetime);
            const prec = h.precipitation > 0;
            const hc   = hourCond(h);
            const showIcon = i === 0 || WX_EVENTS.includes(hc) || hc !== hourCond(hrs[i - 1]);
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0"
              title="${String(dt.getHours()).padStart(2,'0')}h · ${this._wxCond(hc)}">
              <div style="height:16px;display:flex;align-items:center;justify-content:center">
                ${showIcon ? icon(hc, '16px') : ''}</div>
              <div style="font-size:9px;color:rgba(var(--ds-fg-rgb),.75)">${Math.round(t)}°</div>
              <div style="width:100%;height:${hpx}px;border-radius:3px 3px 0 0;position:relative;
                background:${night
                  ? 'rgba(99,102,241,.6)'
                  : `linear-gradient(to top,${tempColor(t)},${tempColor(t)}88)`
                }">
                ${prec ? `<div style="position:absolute;top:-4px;left:50%;transform:translateX(-50%);
                  width:4px;height:4px;border-radius:50%;background:rgb(var(--ds-info-rgb))"></div>` : ''}
              </div>
              <div style="font-size:8px;color:rgba(var(--ds-fg-rgb),.4)">${String(dt.getHours()).padStart(2,'0')}h</div>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:12px;margin-top:6px">
          <div style="display:flex;align-items:center;gap:4px">
            <div style="width:12px;height:8px;border-radius:calc(2px * var(--ds-radius-k));background:rgba(99,102,241,.6)"></div>
            <span style="font-size:9px;color:rgba(var(--ds-fg-rgb),.4)">${this._t('wx.night')}</span>
          </div>
          <div style="display:flex;align-items:center;gap:4px">
            <div style="width:8px;height:8px;border-radius:50%;background:rgb(var(--ds-info-rgb))"></div>
            <span style="font-size:9px;color:rgba(var(--ds-fg-rgb),.4)">${this._t('wx.precip')}</span>
          </div>
        </div>
      </div>` : '';

    // 7-day list
    const weekMin = Math.min(...this._fcDaily.filter(x => x.templow != null).map(x => x.templow));
    const weekMax = Math.max(...this._fcDaily.map(x => x.temperature));
    const weekRange = weekMax - weekMin || 1;

    const days7 = this._fcDaily.slice(0, 7).map((f, i) => {
      const d      = new Date(f.datetime);
      const label  = this._dayLabel(d, i);
      const hi     = Math.round(f.temperature);
      const lo     = f.templow != null ? Math.round(f.templow) : '—';
      const prec   = f.precipitation > 0 ? f.precipitation.toFixed(1) : null;
      const wspd   = f.wind_speed ? Math.round(f.wind_speed) : null;
      // Temperature bar: normalised to the coldest/warmest day of the week
      const barLeft  = lo !== '—' ? ((lo - weekMin) / weekRange * 100) : 0;
      const barWidth = lo !== '—' ? ((hi - lo) / weekRange * 100) : 50;

      return `<div style="display:flex;align-items:center;gap:10px;padding:4px 0;
        border-bottom:1px solid rgba(var(--ds-fg-rgb),.06)">
        <div style="width:80px;font-size:11px;color:rgba(var(--ds-fg-rgb),.75);
          font-weight:${i === 0 ? 600 : 400}">${label}</div>
        ${icon(f.condition, '20px')}
        <div style="font-size:10px;color:rgba(var(--ds-fg-rgb),.5);width:80px;white-space:nowrap">
          ${this._wxCond(f.condition)}</div>
        <div style="font-size:11px;color:rgb(var(--ds-info-rgb));width:28px;text-align:right">${lo}°</div>
        <div style="flex:1;height:6px;background:rgba(var(--ds-fg-rgb),.1);border-radius:calc(3px * var(--ds-radius-k));position:relative">
          <div style="position:absolute;left:${barLeft}%;width:${barWidth}%;height:100%;
            border-radius:calc(3px * var(--ds-radius-k));background:linear-gradient(to right,#34d399,rgb(var(--ds-warn-rgb)),rgb(var(--ds-danger-rgb)))"></div>
        </div>
        <div style="font-size:11px;color:rgb(var(--ds-danger-rgb));width:28px">${hi}°</div>
        ${prec
          ? `<div style="font-size:10px;color:rgb(var(--ds-info-rgb));width:44px;text-align:right">💧${prec}mm</div>`
          : `<div style="width:44px"></div>`}
        ${wspd
          ? `<div style="font-size:10px;color:rgba(var(--ds-fg-rgb),.4);width:44px;text-align:right">🌬️${wspd}</div>`
          : `<div style="width:44px"></div>`}
      </div>`;
    }).join('');

    // Sky for the popup header
    const key      = skyKey(period, cond);
    const photoUrl = SKY_URLS[key]     || SKY_URLS.noon;
    const overlay  = SKY_OVERLAYS[key] || SKY_OVERLAYS.noon;

    return `
      <div id="wx-overlay" style="position:fixed;inset:0;z-index:9999;
        background:rgba(var(--ds-shade-rgb),.8);backdrop-filter:blur(var(--ds-glass-blur));
        display:flex;align-items:center;justify-content:center">
        <div style="width:68vw;max-width:720px;max-height:90vh;overflow-y:auto;
          position:relative;border-radius:calc(22px * var(--ds-radius-k));border:1px solid rgba(var(--ds-fg-rgb),.12);
          scrollbar-width:none">
          <style>#wx-overlay ::-webkit-scrollbar{display:none}</style>
          <!-- Popup header: sky photo + effects -->
          <div style="position:relative;overflow:hidden;border-radius:22px 22px 0 0;height:88px;--ds-fg-rgb:255,255,255;--ds-shade-rgb:0,0,0">
            <div style="position:absolute;inset:0;background:url('${photoUrl}') center/cover no-repeat"></div>
            <div style="position:absolute;inset:0;background:${overlay}"></div>
            ${period === 'night' && ['sunny','clear-night','windy'].includes(cond) ? starsSVG(1) : ''}
            ${!['night'].includes(period) && el > -1 ? sunSVG(az, el) : ''}
            ${period === 'night' && ['sunny','clear-night','windy'].includes(cond) ? moonSVG(moon) : ''}
            ${cond === 'rainy' || cond === 'pouring' ? rainSVG(cond === 'pouring') : ''}
            ${cond === 'snowy' || cond === 'snowy-rainy' ? snowSVG() : ''}
            ${cond === 'fog'   ? fogSVG() : ''}
            ${cond === 'lightning' || cond === 'lightning-rainy' ? lightningFXSVG() : ''}
            <div style="position:relative;z-index:5;padding:12px 20px;display:flex;align-items:center;gap:14px">
              ${icon(cond, '44px')}
              <div>
                <div style="font-size:30px;font-weight:200;color:rgb(var(--ds-fg-rgb));letter-spacing:-2px;
                  line-height:1;text-shadow:0 2px 12px rgba(var(--ds-shade-rgb),.6)">${Math.round(temp)}°C</div>
                <div style="font-size:12px;color:rgba(var(--ds-fg-rgb),.7);margin-top:3px">
                  ${this._wxCond(cond)}${dsEsc(this._locationSuffix())}</div>
                <div style="display:flex;gap:14px;margin-top:3px">
                  <span style="font-size:10px;color:rgba(var(--ds-fg-rgb),.55)">🌬️ ${Math.round(wind)} km/h ${dir}</span>
                  <span style="font-size:10px;color:rgba(var(--ds-fg-rgb),.55)">${moon.emoji} ${this._t('moon.' + moon.key)}</span>
                  <span style="font-size:10px;color:rgba(var(--ds-fg-rgb),.45)">☀️ ${el.toFixed(1)}°</span>
                </div>
              </div>
              <div id="wx-close" style="position:absolute;top:12px;right:12px;width:28px;height:28px;
                border-radius:50%;background:rgba(var(--ds-shade-rgb),.5);border:1px solid rgba(var(--ds-fg-rgb),.2);
                cursor:pointer;display:flex;align-items:center;justify-content:center;
                font-size:13px;color:rgba(var(--ds-fg-rgb),.8);z-index:6">✕</div>
            </div>
          </div>
          <!-- Popup body: forecast charts -->
          <div style="background:var(--ds-popup-bg);
            padding:12px 20px;border-radius:0 0 22px 22px">
            ${hourlyBar}
            <div style="font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;
              color:rgba(var(--ds-fg-rgb),.4);margin-bottom:6px">${this._t('wx.daily')}</div>
            ${days7}
          </div>
        </div>
      </div>`;
  }

  /**
   * Draws the weather popup into the Shadow DOM. _render() rewrites the Shadow DOM on every
   * HA update, so while the popup is open (_wxOpen) it is mounted again after each render,
   * keeping its scroll position. It closes by itself after DS_WX_POPUP_MS without interaction.
   */
  _wxMountPopup(sky) {
    this.shadowRoot.getElementById('wx-overlay')?.remove();
    const tmp = document.createElement('div');
    tmp.innerHTML = this._wxPopupHtml(sky);
    const overlay = tmp.firstElementChild;
    this.shadowRoot.appendChild(overlay);
    const box = overlay.firstElementChild;
    if (this._wxScroll) box.scrollTop = this._wxScroll;
    box.addEventListener('scroll', () => { this._wxScroll = box.scrollTop; this._wxArmTimer(); }, { passive: true });
    box.addEventListener('pointerdown', () => this._wxArmTimer());
    // Close on a tap on the overlay (not on the card) or on ✕
    overlay.addEventListener('click', e => { if (e.target === overlay) this._wxClosePopup(); });
    overlay.querySelector('#wx-close')?.addEventListener('click', () => this._wxClosePopup());
    if (!this._wxTimer) this._wxArmTimer();
  }

  /** (Re)starts the auto-close timer of the weather popup */
  _wxArmTimer() {
    clearTimeout(this._wxTimer);
    this._wxTimer = setTimeout(() => this._wxClosePopup(), DS_WX_POPUP_MS);
  }

  _wxClosePopup() {
    clearTimeout(this._wxTimer);
    this._wxTimer = null;
    this._wxOpen = false;
    this.shadowRoot?.getElementById('wx-overlay')?.remove();
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7C: MAIN RENDER METHOD
  // ═══════════════════════════════════════════════════════════════

  /**
   * Writes the whole dashboard HTML into the Shadow DOM.
   * Called on every HA state update.
   *
   * LAYOUT (CSS Grid):
   *   ┌─────────────────────────────────────────┐
   *   │              TOPBAR (tb)                │  62px
   *   ├──────────────┬──────────────────────────┤
   *   │              │                          │
   *   │  SIDEBAR     │    MAIN CONTENT          │  1fr
   *   │  (sb) 220px  │    (mn)                  │
   *   │              │                          │
   *   ├──────────────┴──────────────────────────┤
   *   │              BOTTOMBAR (bb)             │  58px
   *   └─────────────────────────────────────────┘
   */
  _render() {
    if (!this._config) return;
    this._calInit();   // calendar settings may have changed with the config (reloads only on change)
    // The shopping popup must survive (typed text, focus): refresh only its list, full render on close
    if (this._shopPopupEl?.isConnected) { this._renderPending = true; this._shopRefresh(); return; }
    // The internet popup (03.07) likewise: refresh only its body, full render on close
    if (this._netPopupEl?.isConnected) { this._renderPending = true; this._netRefresh(); return; }
    // The light colour popup (07) likewise: its search text keeps focus; full render on close
    if (this._lcEl?.isConnected) { this._renderPending = true; this._lcRefresh(); return; }
    // Correct hyphenation and text-transform (e.g. Turkish dotted İ) for the active language
    this.lang = this._lang();

    // ── Device & browser detection ──────────────────────────────────
    // Tablet/touch: pointer:coarse OR narrow viewport (<=1100px)
    // Laptop/desktop: mouse + wide viewport (leave room for the HA sidebar)
    const _isTouch  = window.matchMedia('(pointer: coarse)').matches;
    const _isNarrow = window.innerWidth <= 1100;
    const _isTablet = _isTouch || _isNarrow;

    // ── Kiosk: hide the HA header/sidebar (per user)
    const _userName = this._hass?.user?.name || '';
    const _userNorm = _userName.toLowerCase().replace(/[\s_-]/g, '');
    const _isAdmin = this._hass?.user?.is_admin === true;
    // YAML `kiosk_users`: HA user names that always get kiosk mode (compared without case, spaces, _ and -)
    const _kioskUsers = [].concat(this._config?.kiosk_users || []).map(u => String(u).toLowerCase().replace(/[\s_-]/g, ''));
    const _isKioskUser = !!_userNorm && _kioskUsers.includes(_userNorm);
    const _needKiosk = _isKioskUser || (_isTablet && !_isAdmin);
    if (this._kioskRestore) {
      // The card was re-created: apply the user's kiosk choice for this tab
      this._kioskRestore = false;
      if (this._kioskVisible) this._applyKiosk(); else this._removeKiosk();
    } else if (_needKiosk && !this._kioskUserToggled) this._applyKiosk();
    else if (!_needKiosk && !this._kioskUserToggled && this._kioskVisible) this._removeKiosk();
    // ─────────────────────────────────────────────────────────────

    const cfg      = this._config;
    // Floors: from the HA registries (Requirement 2). Without them the old YAML `floors:` is the fallback.
    const haModel  = this._haModel();
    const floors   = haModel || cfg.floors || [];
    const persons  = cfg.persons   || [];
    if (this._startFloorId && haModel) {
      const i = floors.findIndex(f => f.id === this._startFloorId);
      if (i >= 0) this._activeFloor = i;
      this._startFloorId = null;   // applied once per page load
    }
    if (this._activeFloor >= floors.length) this._activeFloor = 0;
    const af       = floors[this._activeFloor] || null; // Active floor
    const eid      = this._weatherEid();
    const cond     = this._s(eid);
    const temp     = parseFloat(this._s(eid, 'temperature')) || 0;
    const frVal    = Math.round(parseFloat(this._s(dsNetEid(this, 'download_throughput'))) || 0);
    const sky      = this._getSkyParams();

    // ── Room cards ──────────────────────────────────────────────────
    // Rooms of the selected floor and their lights
    // ── Plan views (2D / 3D / 3D+), HA model only ──
    const planView = !!(af && haModel && this._activeView !== 'card');
    let planHtml = '';
    if (planView) {
      this._ensureLayout();
      this._planSelId = this._selectedAreaOf(af)?.id;   // sensor pills only in this room (A5)
      if (this._activeView === 'top') planHtml = this._planTopHtml(af);
      else planHtml = this._planIsoHtml(af);
    }

    let roomsHtml = '';
    if (af && haModel) {
      // HA model: areas of the selected floor (AREA) and their devices (Requirement 3)
      roomsHtml = af.areas.length
        ? `<div class="rooms">${af.areas.map(area => this._mushRoomHtml(area, af.color)).join('')}</div>`
        : `<div class="empty">${this._t('room.noRooms')}</div>`;
    } else if (af) {
      // Old path: YAML `floors:` → rooms → lights
      const floorColor = af.color || '#6366f1';
      for (const room of (af.rooms || [])) {
        const lightCards = (room.lights || []).map(l => {
          const on = this._isOn(l.entity);
          const br = this._s(l.entity, 'brightness');
          const bp = br !== '—' ? Math.round(br / 2.55) + '%' : '';
          return `<div class="rc ${on ? 'on' : ''}" data-entity="${l.entity}"
            style="border-color:${on ? floorColor + 'aa' : 'rgba(var(--ds-fg-rgb),.08)'};
                   background:${on ? floorColor + '22' : 'rgba(var(--ds-fg-rgb),.05)'}">
            <div class="rc-top">
              <span style="font-size:22px">${room.icon || '💡'}</span>
              <div class="rc-b ${on ? 'b-on' : 'b-off'}"
                style="${on ? 'background:' + floorColor + ';box-shadow:0 0 8px ' + floorColor + '88' : ''}"></div>
            </div>
            <div class="rc-n">${l.name}</div>
            <div class="rc-s">${on ? this._t('state.on') + (bp ? ' · ' + bp : '') : this._t('state.off')}</div>
          </div>`;
        }).join('');
        roomsHtml += `<div class="rsec"><div class="sl">${room.name}</div><div class="lg">${lightCards}</div></div>`;
      }
    }

    // ── People list (sidebar) ───────────────────────────────────────
    const personsListHtml = persons.map(p => {
      const home = this._isHome(p.entity);
      return `<div class="pr">
        <div class="pd" style="background:${home ? '#22c55e' : '#374151'};
          box-shadow:${home ? '0 0 5px #22c55e' : 'none'}"></div>
        <span class="pn">${p.name}</span>
        <span class="pt ${home ? 'ph' : 'pa'}">${this._t(home ? 'person.home' : 'person.away')}</span>
      </div>`;
    }).join('');

    // ── People avatars (topbar)
    const avatarsHtml = persons.map(p => {
      const home = this._isHome(p.entity);
      const pic = this._getPicture(p.entity);
      const initial = (p.name || '?')[0].toUpperCase();
      return `<div class="av ${home ? 'avh' : 'ava'}" title="${p.name || ''}"
        style="background-color:${p.color || '#374151'};${pic ? `background-image:url('${pic}');background-size:cover;background-position:center;` : ''}
        box-shadow:${home ? '0 0 0 2px #22c55e,0 0 8px rgba(34,197,94,.4)' : '0 0 0 1.5px rgba(var(--ds-fg-rgb),.15)'}">${pic ? '' : initial}</div>`;
    }).join('');

    // ── Floor navigation pills ───────────────────────────────────────
    const floorPillsHtml = floors.map((f, i) =>
      `<div class="fp ${i === this._activeFloor ? 'fpa' : ''}" data-floor="${i}" title="${dsEsc(f.id || '')}">
        ${f.icon || '🏠'} ${dsEsc(f.name)}
      </div>`
    ).join('');

    // ── CSS ────────────────────────────────────────────────────────
    // Inside the Shadow DOM, so it does not affect the page CSS
    // ─────────────────────────────────────────────────────────────
    // RESPONSIVE LAYOUT: position:fixed approach
    // 100vh cuts off the bottom bar in a panel view. position:fixed
    // covers the viewport directly, so the grid fits exactly.
    // To change the sizes: --tb-h / --bb-h / --sb-w
    // ─────────────────────────────────────────────────────────────
    const css = `
      :host {
        display: block;
        position: fixed;
        inset: 0;
        z-index: 0;
        font-family: var(--ds-font);
        /* Laptop: left margin as wide as the HA sidebar */
        left: var(--ds-ha-sidebar, 0px);
      }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      /* ── ANA GRID ──────────────────────────────────────────────
         Easy tuning with CSS variables:
           --tb-h  topbar height
           --bb-h  bottombar height
           --sb-w  sidebar width                                  */
      .app {
        --tb-h: 56px;
        --bb-h: 50px;
        --sb-w: 196px;

        position: absolute;
        inset: 0;
        display: grid;
        grid-template-rows: var(--tb-h) 1fr var(--bb-h);
        grid-template-columns: var(--sb-w) 1fr;
        grid-template-areas: "tb tb" "sb mn" "bb bb";
        background: var(--ds-bg);
        overflow: hidden;
      }

      /* Ambient blobs */
      .app::before {
        content:''; position:absolute;
        width:320px; height:240px; top:-70px; left:-50px;
        border-radius:50%; background:rgba(var(--ds-blob1-rgb),.2);
        filter:blur(var(--ds-blob-blur)); pointer-events:none; z-index:0;
      }
      .app::after {
        content:''; position:absolute;
        width:260px; height:190px; bottom:-40px; right:-40px;
        border-radius:50%; background:rgba(var(--ds-blob2-rgb),.15);
        filter:blur(var(--ds-blob-blur)); pointer-events:none; z-index:0;
      }

      /* ── TOPBAR ─────────────────────────────────────────────── */
      .tb {
        grid-area: tb;
        display: flex; align-items: center; justify-content: space-between;
        padding: 0 12px; gap: 8px;
        background: linear-gradient(to bottom,rgba(var(--ds-shade-rgb),.45),transparent);
        border-bottom: 1px solid rgba(var(--ds-fg-rgb),.06);
        position: relative; z-index: 10;
        min-width: 0; overflow: hidden;
      }
      .time {
        font-size: clamp(20px, 3.2vw, 34px);
        font-weight: 200; color: rgb(var(--ds-fg-rgb)); letter-spacing: -1px; flex-shrink: 0;
      }
      .dat {
        font-size: clamp(9px, 1vw, 11px);
        color: rgba(var(--ds-fg-rgb),.35); margin-top: 1px;
      }

      /* Floor pills: hidden when they overflow, never scroll */
      .fps {
        display: flex; gap: 4px;
        flex: 1; min-width: 0; overflow: hidden;
      }
      .fp {
        padding: 4px 10px; border-radius: calc(50px * var(--ds-radius-k));
        font-size: clamp(9px, 1vw, 11px); font-weight: 500;
        border: 1px solid rgba(var(--ds-fg-rgb),.12);
        color: rgba(var(--ds-fg-rgb),.45); background: rgba(var(--ds-shade-rgb),.2);
        cursor: pointer; transition: all .2s;
        white-space: nowrap; flex-shrink: 0;
      }
      .fpa { background:rgba(var(--ds-fg-rgb),.15); color:rgb(var(--ds-fg-rgb)); border-color:rgba(var(--ds-fg-rgb),.25); }
      .fp:hover:not(.fpa) { color:rgba(var(--ds-fg-rgb),.7); background:rgba(var(--ds-fg-rgb),.07); }

      .tbr { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .wp {
        background: rgba(var(--ds-fg-rgb),.07); border:1px solid rgba(var(--ds-fg-rgb),.1);
        border-radius: calc(10px * var(--ds-radius-k)); padding: 3px 8px;
        font-size: clamp(10px, 1.1vw, 12px); color: rgba(var(--ds-fg-rgb),.6);
        cursor: pointer; display: flex; align-items: center; gap: 5px;
        flex-shrink: 0;
      }
      .avs { display: flex; gap: 4px; }
      .av {
        width: clamp(26px, 2.8vw, 32px); height: clamp(26px, 2.8vw, 32px);
        border-radius: 50%; display: flex; align-items: center; justify-content: center;
        font-size: clamp(9px, 1vw, 11px); font-weight: 600;
        color: rgb(var(--ds-fg-rgb)); cursor: pointer; flex-shrink: 0;
      }
      .ava { opacity: .5; }

      /* ── SIDEBAR ────────────────────────────────────────────── */
      .sb {
        grid-area: sb;
        background: rgba(var(--ds-shade-rgb),.3);
        border-right: 1px solid rgba(var(--ds-fg-rgb),.06);
        padding: 8px; display: flex; flex-direction: column; gap: 7px;
        overflow-y: auto; position: relative; z-index: 5;
        scrollbar-width: none;
      }
      .sb::-webkit-scrollbar { display: none; }
      .lc {
        background: rgba(var(--ds-fg-rgb),.06);
        border: 1px solid rgba(var(--ds-fg-rgb),.09);
        border-radius: calc(11px * var(--ds-radius-k)); padding: 9px 11px; flex-shrink: 0;
      }
      .lbl {
        font-size: 8px; font-weight: 600; letter-spacing: .09em;
        text-transform: uppercase; color: rgba(var(--ds-fg-rgb),.3); margin-bottom: 5px;
      }
      .wx-card { cursor: pointer; transition: all .2s; }
      /* Internet card (03.07) */
      .net-card { cursor: pointer; }
      /* Calendar card (03.04) */
      .cal-card { cursor: pointer; }
      .cal-hint { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); padding: 2px 0; }
      .cal-day { font-size: 8px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: rgba(var(--ds-accent-rgb),.85); margin: 5px 0 2px; }
      .cal-day:first-of-type { margin-top: 0; }
      .cal-row { display: flex; align-items: center; gap: 6px; font-size: 11px; padding: 2px 0; min-width: 0; }
      .cal-row i { width: 3px; height: 13px; border-radius: calc(2px * var(--ds-radius-k)); flex-shrink: 0; }
      .cal-tm { font-size: 9.5px; color: rgba(var(--ds-fg-rgb),.5); flex-shrink: 0; min-width: 30px; }
      .cal-sm { color: rgba(var(--ds-fg-rgb),.9); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .cal-more { font-size: 9px; color: rgba(var(--ds-fg-rgb),.35); margin-top: 3px; }
      .cal-qv { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 11px; }
      .cal-ov { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 9999; background: rgba(var(--ds-shade-rgb),.8);
        -webkit-backdrop-filter: blur(var(--ds-glass-blur)); backdrop-filter: blur(var(--ds-glass-blur)); display: flex; align-items: center; justify-content: center; }
      .cal-pop { width: 520px; max-width: 92vw; max-height: 85vh; overflow-y: auto; scrollbar-width: none; color: rgb(var(--ds-fg-rgb));
        background: var(--ds-popup-bg); border: 1px solid rgba(var(--ds-fg-rgb),.12); border-radius: calc(20px * var(--ds-radius-k)); padding: 18px 20px; }
      .cal-pop::-webkit-scrollbar { display: none; }
      .cal-ph { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
      .cal-pt { font-size: 16px; font-weight: 600; }
      .cal-ps { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); margin-top: 2px; }
      .cal-x { font: inherit; color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-fg-rgb),.08); border: 1px solid rgba(var(--ds-fg-rgb),.12); border-radius: 50%;
        width: 30px; height: 30px; cursor: pointer; flex-shrink: 0; }
      .cal-pday { font-size: 10px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: rgba(var(--ds-accent-rgb),.9);
        margin: 12px 0 4px; }
      .cal-prow { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid rgba(var(--ds-fg-rgb),.06); }
      .cal-prow i { width: 4px; align-self: stretch; border-radius: calc(2px * var(--ds-radius-k)); flex-shrink: 0; }
      .cal-ptm { width: 84px; flex-shrink: 0; font-size: 11px; color: rgba(var(--ds-fg-rgb),.6); }
      .cal-pi { display: flex; flex-direction: column; min-width: 0; }
      .cal-pi b { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
      .cal-pi small { font-size: 9.5px; color: rgba(var(--ds-fg-rgb),.4); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      /* Initials badge + popup tools + week grid (03.04) */
      .cal-av { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 15px; height: 15px;
        border-radius: 50%; font-size: 7.5px; font-weight: 700; font-style: normal; color: rgb(var(--ds-fg-rgb)); margin-right: 4px; vertical-align: middle;
        letter-spacing: 0; text-transform: none; box-shadow: 0 0 0 1px rgba(var(--ds-fg-rgb),.25); }
      .cal-pi .cal-av { width: 18px; height: 18px; font-size: 9px; margin-right: 6px; }
      .cal-tools { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .cal-seg { display: flex; border: 1px solid rgba(var(--ds-fg-rgb),.14); border-radius: calc(9px * var(--ds-radius-k)); overflow: hidden; }
      .cal-seg button { font: inherit; font-size: 11px; color: rgba(var(--ds-fg-rgb),.7); background: rgba(var(--ds-fg-rgb),.04); border: 0;
        padding: 6px 10px; cursor: pointer; }
      .cal-seg button + button { border-left: 1px solid rgba(var(--ds-fg-rgb),.14); }
      .cal-seg button.act { background: rgba(var(--ds-accent-rgb),.35); color: rgb(var(--ds-fg-rgb)); }
      .cal-seg button:disabled { opacity: .3; cursor: default; }
      .cal-pop.grid { width: 80%; height: 80%; max-width: none; max-height: none; overflow: hidden;
        display: flex; flex-direction: column; padding: 14px 16px; box-sizing: border-box; }
      .cg { flex: 1; min-height: 0; display: flex; flex-direction: column; }
      .cg-hd, .cg-ad, .cg-cv { display: grid; }
      .cg-dh { text-align: center; padding-bottom: 4px; }
      .cg-dh small { display: block; font-size: 9px; letter-spacing: .06em; text-transform: uppercase; color: rgba(var(--ds-fg-rgb),.5); }
      .cg-dh b { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%;
        font-size: 16px; font-weight: 500; }
      .cg-dh.td small { color: rgb(var(--ds-accent-rgb)); }
      .cg-dh.td b { background: rgb(var(--ds-accent-rgb)); color: var(--ds-ink); }
      .cg-ad { border-bottom: 1px solid rgba(var(--ds-fg-rgb),.12); padding-bottom: 3px; }
      .cg-axl { font-size: 8px; color: rgba(var(--ds-fg-rgb),.4); align-self: center; }
      .cg-adc { display: flex; flex-direction: column; gap: 2px; padding: 0 2px; min-width: 0; }
      .cg-chip { display: flex; align-items: center; font-size: 10px; padding: 2px 4px; border-radius: calc(4px * var(--ds-radius-k)); border-left: 3px solid;
        min-width: 0; white-space: nowrap; overflow: hidden; }
      .cg-chip span:last-child { overflow: hidden; text-overflow: ellipsis; }
      .cg-body { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; }
      .cg-body::-webkit-scrollbar { display: none; }
      .cg-cv { position: relative; height: 100%; box-sizing: border-box; }
      .cg-ax { position: relative; }
      .cg-ax span { position: absolute; right: 6px; font-size: 9px; color: rgba(var(--ds-fg-rgb),.4); transform: translateY(-50%); }
      .cg-ax span:first-child { transform: none; }
      .cg-col { position: relative; border-left: 1px solid rgba(var(--ds-fg-rgb),.08); min-width: 0; }
      .cg-ev { position: absolute; box-sizing: border-box; min-height: 16px; margin-left: 1px; padding: 2px 4px; border-radius: calc(5px * var(--ds-radius-k));
        border-left: 3px solid; overflow: hidden; color: rgb(var(--ds-fg-rgb)); box-shadow: 0 0 0 1px rgba(var(--ds-bg0-rgb),.9); }
      .cg-et { display: flex; align-items: flex-start; min-width: 0; }
      .cg-et b { font-size: 10.5px; font-weight: 600; line-height: 1.25; overflow: hidden; overflow-wrap: break-word; }
      .cg-ev small { display: block; font-size: 9px; color: rgba(var(--ds-fg-rgb),.7); white-space: nowrap; overflow: hidden; }
      .cg-now { position: absolute; left: 0; right: 0; height: 2px; background: rgb(var(--ds-danger-rgb)); z-index: 2; }
      .cg-now::before { content: ''; position: absolute; left: -4px; top: -3px; width: 8px; height: 8px; border-radius: 50%; background: rgb(var(--ds-danger-rgb)); }
      .net-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
      .net-st { letter-spacing: 0; text-transform: none; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .net-st.on { color: rgba(var(--ds-ok-rgb),.8); }
      .net-st.off { color: rgb(var(--ds-danger-rgb)); }
      .net-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .net-val { display: flex; align-items: baseline; gap: 3px; white-space: nowrap; overflow: hidden; }
      .net-val span { font-size: 10px; color: rgb(var(--ds-info-rgb)); }
      .net-val b { font-size: 15px; font-weight: 600; color: rgb(var(--ds-fg-rgb)); }
      .net-val small { font-size: 8px; color: rgba(var(--ds-fg-rgb),.35); }
      .net-bar { height: 3px; border-radius: calc(2px * var(--ds-radius-k)); background: rgba(var(--ds-fg-rgb),.08); margin-top: 4px; overflow: hidden; }
      .net-bar i { display: block; height: 100%; border-radius: calc(2px * var(--ds-radius-k)); background: rgb(var(--ds-info-rgb)); }
      .net-col + .net-col .net-val span { color: rgb(var(--ds-accent-rgb)); }
      .net-col + .net-col .net-bar i { background: rgb(var(--ds-accent-rgb)); }
      .qv .net-u { font-size: 8px; font-weight: 500; opacity: .6; }
      /* Internet popup (03.07) */
      .np-ov {
        position: fixed; inset: 0; z-index: 9999; background: rgba(var(--ds-shade-rgb),.8);
        backdrop-filter: blur(var(--ds-glass-blur)); -webkit-backdrop-filter: blur(var(--ds-glass-blur));
        display: flex; align-items: center; justify-content: center;
      }
      .np-box {
        width: 520px; max-width: 92vw; max-height: 88vh; overflow-y: auto; box-sizing: border-box;
        background: var(--ds-popup-bg);
        border: 1px solid rgba(var(--ds-fg-rgb),.12); border-radius: calc(20px * var(--ds-radius-k)); padding: 16px 20px; scrollbar-width: none;
      }
      .np-box::-webkit-scrollbar { display: none; }
      .np-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
      .np-title { font-size: 16px; font-weight: 600; color: rgb(var(--ds-fg-rgb)); }
      .np-sub { font-size: 10px; color: rgba(var(--ds-fg-rgb),.4); margin-top: 2px; }
      .np-x {
        width: 28px; height: 28px; border-radius: 50%; background: rgba(var(--ds-fg-rgb),.1); border: 1px solid rgba(var(--ds-fg-rgb),.15);
        cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 13px; color: rgba(var(--ds-fg-rgb),.8);
      }
      .np-lbl { font-size: 8px; font-weight: 600; letter-spacing: .09em; text-transform: uppercase; color: rgba(var(--ds-fg-rgb),.3); margin: 2px 0 6px; }
      .np-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
      .np-tile { background: rgba(var(--ds-fg-rgb),.06); border: 1px solid rgba(var(--ds-fg-rgb),.09); border-radius: calc(12px * var(--ds-radius-k)); padding: 9px 12px; }
      .np-tl { font-size: 10px; color: rgb(var(--ds-info-rgb)); }
      .np-tile.up .np-tl { color: rgb(var(--ds-accent-rgb)); }
      .np-tile.up .net-bar i { background: rgb(var(--ds-accent-rgb)); }
      .np-tv { font-size: 10px; color: rgba(var(--ds-fg-rgb),.4); margin: 1px 0; white-space: nowrap; }
      .np-tv b { font-size: 24px; font-weight: 600; color: rgb(var(--ds-fg-rgb)); }
      .np-tp { font-size: 9px; color: rgba(var(--ds-fg-rgb),.35); margin-top: 4px; min-height: 11px; }
      .np-rows { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
      .np-row {
        display: flex; justify-content: space-between; align-items: baseline; gap: 8px; min-width: 0;
        padding: 6px 0; border-bottom: 1px solid rgba(var(--ds-fg-rgb),.06); font-size: 11px;
      }
      .np-row span { color: rgba(var(--ds-fg-rgb),.5); white-space: nowrap; }
      .np-row b { font-weight: 600; color: rgb(var(--ds-fg-rgb)); text-align: right; }
      .np-row small { display: block; font-size: 8px; font-weight: 400; color: rgba(var(--ds-fg-rgb),.35); }
      .np-row b.ok { color: rgb(var(--ds-ok-rgb)); }
      .np-row b.bad { color: rgb(var(--ds-danger-rgb)); }
      .np-row b.warn { color: rgb(var(--ds-warn-rgb)); }
      /* Shopping list card (03.03) */
      .shop-mini { display: flex; align-items: center; justify-content: center; padding: 6px 11px; }
      .shop-cart { position: relative; font-size: 26px; line-height: 1; padding: 2px 10px 0 0; }
      .shop-badge {
        position: absolute; top: -4px; right: -6px;
        min-width: 18px; height: 18px; padding: 0 5px; box-sizing: border-box; border-radius: calc(9px * var(--ds-radius-k));
        background: rgb(var(--ds-accent2-strong-rgb)); color: rgb(var(--ds-fg-rgb)); font-size: 10px; font-weight: 700; letter-spacing: 0; line-height: 1;
        display: inline-flex; align-items: center; justify-content: center;
        border: 2px solid var(--ds-ink);
      }
      /* Shopping popup */
      .sp-ov { position: fixed; inset: 0; z-index: 9999; background: rgba(var(--ds-shade-rgb),.8); backdrop-filter: blur(var(--ds-glass-blur));
        display: flex; align-items: center; justify-content: center; }
      .sp-box { width: 1040px; max-width: 97%; height: 96%; display: flex; flex-direction: column;
        background: var(--ds-popup-bg);
        border: 1px solid rgba(var(--ds-fg-rgb),.12); border-radius: calc(18px * var(--ds-radius-k)); padding: 10px 14px 12px; box-sizing: border-box; }
      .sp-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
      .sp-title { font-size: 16px; font-weight: 600; color: rgb(var(--ds-fg-rgb)); }
      .sp-sub { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); margin-top: 2px; }
      .sp-x { width: 30px; height: 30px; border-radius: 50%; background: rgba(var(--ds-fg-rgb),.1);
        border: 1px solid rgba(var(--ds-fg-rgb),.15); cursor: pointer; display: flex; align-items: center;
        justify-content: center; font-size: 13px; color: rgba(var(--ds-fg-rgb),.8); flex-shrink: 0; }
      .sp-add { display: flex; gap: 8px; margin: 0 0 8px; }
      .sp-add input { flex: 1; min-width: 0; height: 34px; box-sizing: border-box; padding: 0 12px; border-radius: calc(10px * var(--ds-radius-k));
        border: 1px solid rgba(var(--ds-fg-rgb),.18); background: rgba(var(--ds-fg-rgb),.07); color: rgb(var(--ds-fg-rgb)); font: inherit; font-size: 13px; outline: none; }
      .sp-add input:focus { border-color: rgba(var(--ds-accent2-rgb),.7); }
      .sp-add input::placeholder { color: rgba(var(--ds-fg-rgb),.35); }
      .sp-add button { height: 34px; padding: 0 16px; border-radius: calc(10px * var(--ds-radius-k)); border: 0; background: rgb(var(--ds-accent2-strong-rgb)); color: rgb(var(--ds-fg-rgb));
        font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; flex-shrink: 0; }
      .sp-main { display: flex; gap: 12px; min-height: 0; flex: 1; }
      .sp-body { flex: 0 0 37%; min-width: 0; overflow-y: auto; scrollbar-width: none; min-height: 60px; }
      .sp-body::-webkit-scrollbar { display: none; }
      .sp-side { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: 0;
        border-left: 1px solid rgba(var(--ds-fg-rgb),.08); padding-left: 12px; }
      .sp-quick { flex: 1; min-height: 0; display: flex; flex-direction: column; }
      .sp-qhead { display: flex; align-items: center; gap: 8px; height: 26px; margin-bottom: 6px; flex-shrink: 0; }
      .sp-lbl { font-size: 9px; font-weight: 600; letter-spacing: .09em; text-transform: uppercase; color: rgba(var(--ds-fg-rgb),.4); }
      .sp-back { height: 26px; padding: 0 10px; border-radius: calc(8px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-fg-rgb),.15);
        background: rgba(var(--ds-fg-rgb),.07); color: rgb(var(--ds-fg-rgb)); font: inherit; font-size: 11px; cursor: pointer; }
      .sp-qtitle { font-size: 13px; font-weight: 600; color: rgb(var(--ds-fg-rgb)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .sp-grid { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; display: grid; gap: 6px; align-content: start; }
      .sp-grid::-webkit-scrollbar { display: none; }
      .sp-folders { grid-template-columns: repeat(4, 1fr); grid-auto-rows: 86px; }
      .sp-items { grid-template-columns: repeat(5, 1fr); grid-auto-rows: 78px; }
      .sp-tile, .sp-fold { position: relative; padding: 4px 3px; border-radius: calc(12px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-fg-rgb),.1);
        background: rgba(var(--ds-fg-rgb),.05); color: rgb(var(--ds-fg-rgb)); font: inherit; cursor: pointer; min-width: 0;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
      .sp-tile:active, .sp-fold:active { background: rgba(var(--ds-fg-rgb),.16); }
      .sp-tile span { font-size: 26px; line-height: 1; }
      .sp-fold .sp-fico { font-size: 30px; line-height: 1; width: 46px; height: 46px; border-radius: calc(12px * var(--ds-radius-k));
        display: flex; align-items: center; justify-content: center; background: rgba(var(--ds-fg-rgb),.08); }
      .sp-tile small, .sp-fold small { font-size: 10px; color: rgba(var(--ds-fg-rgb),.75); max-width: 100%; overflow: hidden;
        text-overflow: ellipsis; white-space: nowrap; }
      .sp-tile i, .sp-fold i { position: absolute; top: 3px; right: 4px; font-style: normal; font-size: 8.5px; font-weight: 700;
        padding: 0 4px; border-radius: calc(6px * var(--ds-radius-k)); background: rgb(var(--ds-accent2-strong-rgb)); color: rgb(var(--ds-fg-rgb)); }
      .sp-tile.sp-on { border-color: rgba(var(--ds-accent2-rgb),.55); background: rgba(var(--ds-accent2-strong-rgb),.12); }
      @media (max-width: 620px) { .sp-main { flex-direction: column; } .sp-body { flex: 0 0 auto; max-height: 40%; }
        .sp-side { border-left: 0; padding-left: 0; } .sp-items { grid-template-columns: repeat(4, 1fr); } }
      .sp-row { display: flex; align-items: center; gap: 4px; padding: 2px 0; border-bottom: 1px solid rgba(var(--ds-fg-rgb),.06); }
      .sp-name { flex: 1; min-width: 0; font-size: 13px; color: rgb(var(--ds-fg-rgb)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-left: 2px; }
      .sp-q { font-size: 11px; color: var(--ds-accent2-soft); font-weight: 600; }
      .sp-btn { width: 28px; height: 28px; flex-shrink: 0; border-radius: calc(8px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-fg-rgb),.12);
        background: rgba(var(--ds-fg-rgb),.06); color: rgb(var(--ds-fg-rgb)); font: inherit; font-size: 14px; line-height: 1; cursor: pointer; padding: 0; }
      .sp-btn:active { background: rgba(var(--ds-fg-rgb),.18); }
      .sp-btn.sp-off { opacity: .3; }
      .sp-btn.sp-chk { border-radius: 50%; border: 2px solid rgba(var(--ds-accent2-rgb),.7); background: transparent; font-size: 13px; color: rgba(var(--ds-fg-rgb),.7); }
      .sp-done .sp-name { color: rgba(var(--ds-fg-rgb),.4); text-decoration: line-through; }
      .sp-done .sp-btn.sp-chk { border-color: rgba(var(--ds-fg-rgb),.25); }
      .sp-sec { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; padding: 4px 0; }
      .sp-tog, .sp-clear { background: none; border: 0; font: inherit; cursor: pointer; padding: 6px 2px; }
      .sp-tog { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: rgba(var(--ds-fg-rgb),.5); }
      .sp-clear { font-size: 11px; color: rgb(var(--ds-accent2-rgb)); }
      .sp-hint { font-size: 12px; color: rgba(var(--ds-fg-rgb),.4); padding: 14px 0; text-align: center; }
      .wx-card:hover { filter: brightness(1.08); }

      /* People */
      .pr  { display:flex; align-items:center; gap:6px; padding:3px 0; }
      .pd  { width:6px; height:6px; border-radius:50%; flex-shrink:0; }
      .pn  { font-size:10px; color:rgba(var(--ds-fg-rgb),.65); flex:1; }
      .pt  { font-size:8px; padding:1px 6px; border-radius:calc(8px * var(--ds-radius-k)); }
      .ph  { background:rgba(var(--ds-ok-strong-rgb),.15); color:rgb(var(--ds-ok-rgb)); }
      .pa  { background:rgba(var(--ds-fg-rgb),.06); color:rgba(var(--ds-fg-rgb),.3); }

      /* Stats bar */
      .sr   { display:flex; justify-content:space-between; align-items:center; margin-bottom:3px; }
      .sl2  { font-size:9px; color:rgba(var(--ds-fg-rgb),.4); }
      .sv   { font-size:10px; font-weight:500; color:rgba(var(--ds-fg-rgb),.75); }
      .sbar { height:2px; background:rgba(var(--ds-fg-rgb),.08); border-radius:calc(1px * var(--ds-radius-k)); margin-bottom:7px; }

      /* ── MAIN CONTENT ───────────────────────────────────────── */
      .mn {
        grid-area: mn; padding: 12px;
        overflow-y: auto; position: relative; z-index: 5;
        scrollbar-width: none; min-width: 0;
      }
      .mn::-webkit-scrollbar { display: none; }
      .ftit {
        font-size: clamp(16px, 2.4vw, 26px);
        font-weight: 300; color: rgb(var(--ds-fg-rgb)); letter-spacing: -.5px; margin-bottom: 12px;
      }
      .rsec { margin-bottom: 12px; }
      .sl {
        font-size: 9px; font-weight: 600; letter-spacing: .08em;
        text-transform: uppercase; color: rgba(var(--ds-fg-rgb),.3);
        margin-bottom: 7px; display: flex; align-items: center; gap: 6px;
      }
      .sl::after { content:''; flex:1; height:1px; background:rgba(var(--ds-fg-rgb),.06); }
      .lg { display:grid; grid-template-columns:repeat(auto-fill,minmax(120px,1fr)); gap:7px; }

      /* Light cards */
      .rc {
        border-radius: calc(13px * var(--ds-radius-k)); padding: 10px; cursor: pointer;
        transition: all .2s; position: relative; overflow: hidden;
      }
      .rc:hover { transform: translateY(-2px); filter: brightness(1.15); }
      .rc.on::after {
        content:''; position:absolute; top:0; left:0; right:0; height:50%;
        background:linear-gradient(to bottom,rgba(var(--ds-fg-rgb),.06),transparent);
        pointer-events:none;
      }
      .rc-top { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:7px; }
      .rc-b   { width:13px; height:13px; border-radius:50%; border:1.5px solid rgba(var(--ds-fg-rgb),.2); transition:all .2s; }
      .b-off  { background:rgba(var(--ds-fg-rgb),.06); }
      .rc-n   { font-size:11px; font-weight:500; color:rgba(var(--ds-fg-rgb),.88); }
      .rc-s   { font-size:9px; color:rgba(var(--ds-fg-rgb),.38); margin-top:2px; }

      /* ── BOTTOMBAR ──────────────────────────────────────────────
         the position:fixed + grid-area combination always fits.
         overflow:hidden prevents overflow.                        */
      .bb {
        grid-area: bb;
        display: flex; gap: 5px; padding: 0 10px;
        background: rgba(var(--ds-shade-rgb),.4);
        border-top: 1px solid rgba(var(--ds-fg-rgb),.06);
        align-items: center;
        position: relative; z-index: 10;
        overflow: hidden;
      }
      .qi {
        flex: 1; min-width: 0;
        border-radius: calc(10px * var(--ds-radius-k)); padding: 5px 7px;
        border: 1px solid rgba(var(--ds-fg-rgb),.08);
        cursor: pointer; transition: all .2s;
        display: flex; flex-direction: column; justify-content: center;
        overflow: hidden;
      }
      .qi:hover { filter: brightness(1.2); }
      .ql {
        font-size: 8px; color: rgba(var(--ds-fg-rgb),.35); margin-bottom: 1px;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .qv {
        font-size: clamp(10px, 1.2vw, 12px); font-weight: 600; color: rgb(var(--ds-fg-rgb));
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      /* Kiosk button: right side of the bottom bar (left of the admin gear), a square box styled like the .qi boxes */
      #ds-kiosk-toggle {
        flex: 0 0 auto; align-self: stretch; aspect-ratio: 1 / 1; margin: 5px 0; padding: 0;
        display: flex; align-items: center; justify-content: center; overflow: hidden;
        border-radius: calc(10px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-accent-rgb),.35); background: rgba(var(--ds-accent-rgb),.10);
        cursor: pointer; transition: all .2s; font-family: inherit;
      }
      #ds-kiosk-toggle:hover { filter: brightness(1.2); border-color: rgb(var(--ds-accent-rgb)); }
      #ds-kiosk-toggle.menu-open { border-color: rgb(var(--ds-danger-rgb)); background: rgba(var(--ds-danger-rgb),.12); }
      #ds-kiosk-toggle img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
      #ds-kiosk-toggle span { color: var(--ds-accent-soft); font-size: 14px; font-weight: 700; pointer-events: none; }
      /* Admin Panel gear: far right of the bottom bar, same square box as the kiosk button */
      #ds-admin-btn {
        flex: 0 0 auto; align-self: stretch; aspect-ratio: 1 / 1; margin: 5px 0; padding: 0;
        display: flex; align-items: center; justify-content: center;
        border-radius: calc(10px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-accent-rgb),.35); background: rgba(var(--ds-accent-rgb),.10);
        color: var(--ds-accent-soft); cursor: pointer; transition: all .2s;
      }
      #ds-admin-btn:hover { filter: brightness(1.2); border-color: rgb(var(--ds-accent-rgb)); }
      #ds-admin-btn svg { width: 55%; height: 55%; pointer-events: none; }

      /* ── Admin Panel (Requirement 10) ── */
      #ds-admin {
        position: absolute; inset: 0; z-index: 100;   /* inside .app; top offset set by _placeAdmin() */
        display: flex; flex-direction: column;
        background: var(--ds-panel-bg);
        color: rgb(var(--ds-fg-rgb)); font-family: inherit;
      }
      .adm-h { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid rgba(var(--ds-fg-rgb),.08); }
      .adm-h h2 { margin: 0; font-size: 17px; font-weight: 500; flex: 1; }
      .adm-h .adm-u { font-size: 10px; color: rgba(var(--ds-fg-rgb),.4); }
      .adm-x { font: inherit; font-size: 13px; color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-fg-rgb),.08); border: 1px solid rgba(var(--ds-fg-rgb),.12);
        border-radius: calc(10px * var(--ds-radius-k)); padding: 7px 14px; cursor: pointer; }
      .adm-x:hover { background: rgba(var(--ds-fg-rgb),.15); }
      .adm-tabs { display: flex; gap: 4px; padding: 10px 18px 0; overflow-x: auto; border-bottom: 1px solid rgba(var(--ds-fg-rgb),.08); }
      .adm-tab { font: inherit; font-size: 12px; white-space: nowrap; color: rgba(var(--ds-fg-rgb),.55); background: none;
        border: 0; border-bottom: 2px solid transparent; padding: 8px 12px; cursor: pointer; }
      .adm-tab:hover { color: rgb(var(--ds-fg-rgb)); }
      .adm-tab.act { color: rgb(var(--ds-fg-rgb)); border-bottom-color: rgb(var(--ds-accent-rgb)); }
      .adm-b { flex: 1; overflow: auto; padding: 18px; }
      .adm-f { display: flex; align-items: center; gap: 8px; padding: 8px 18px; border-top: 1px solid rgba(var(--ds-fg-rgb),.08);
        font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); min-height: 34px; }
      .adm-msg { flex: 1; }
      .adm-sig { font: inherit; font-size: 10px; color: rgba(var(--ds-fg-rgb),.35); background: none; border: 0; padding: 0;
        cursor: pointer; white-space: nowrap; letter-spacing: .02em; }
      .adm-sig:hover { color: var(--ds-accent-soft); }
      .ab-wrap { max-width: 560px; display: flex; flex-direction: column; gap: 14px; }
      .ab-title { font-size: 20px; font-weight: 600; letter-spacing: .02em; }
      .ab-title small { font-size: 12px; font-weight: 400; color: rgba(var(--ds-fg-rgb),.45); margin-left: 8px; }
      .ab-row { display: flex; gap: 12px; font-size: 12px; }
      .ab-row > span:first-child { width: 110px; flex-shrink: 0; color: rgba(var(--ds-fg-rgb),.45); }
      .ab-wrap a { color: var(--ds-accent-soft); text-decoration: none; }
      .ab-wrap a:hover { text-decoration: underline; }
      .ab-cap { font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: rgba(var(--ds-fg-rgb),.45); margin-top: 6px; }
      .ab-c { display: flex; justify-content: space-between; gap: 12px; padding: 8px 12px; font-size: 12px;
        border-radius: calc(10px * var(--ds-radius-k)); background: rgba(var(--ds-fg-rgb),.05); border: 1px solid rgba(var(--ds-fg-rgb),.08); }
      .ab-c span { color: rgba(var(--ds-fg-rgb),.5); }
      .ab-muted { font-size: 11px; color: rgba(var(--ds-fg-rgb),.45); }
      .adm-save { background: rgba(var(--ds-accent-rgb),.35); border-color: rgb(var(--ds-accent-rgb)); }
      .adm-save:disabled { opacity: .35; cursor: default; background: rgba(var(--ds-fg-rgb),.05); border-color: rgba(var(--ds-fg-rgb),.12); }
      .adm-dirty { font-size: 11px; color: rgb(var(--ds-warn-rgb)); }
      /* Floor tab: rooms | devices */
      .adm-b:has(.adm-fl) { overflow: hidden; display: flex; }
      .adm-fl { flex: 1; display: grid; grid-template-columns: 210px 1fr; gap: 16px; min-height: 0; }
      .adm-rooms, .adm-devs { overflow: auto; min-height: 0; }
      .adm-cap { font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: rgba(var(--ds-fg-rgb),.4); margin: 0 0 8px 2px; }
      .adm-room { display: flex; align-items: center; gap: 6px; width: 100%; font: inherit; font-size: 12px; color: rgba(var(--ds-fg-rgb),.75);
        text-align: left; background: none; border: 1px solid transparent; border-radius: calc(9px * var(--ds-radius-k)); padding: 8px 10px; cursor: pointer; }
      .adm-room span { margin-left: auto; font-size: 10px; color: rgba(var(--ds-fg-rgb),.35); }
      .adm-room:hover { background: rgba(var(--ds-fg-rgb),.06); }
      .adm-room.act { background: rgba(var(--ds-accent-rgb),.18); border-color: rgba(var(--ds-accent-rgb),.45); color: rgb(var(--ds-fg-rgb)); }
      .adm-dev { border: 1px solid rgba(var(--ds-fg-rgb),.08); border-radius: calc(12px * var(--ds-radius-k)); padding: 8px 10px; margin-bottom: 10px; background: rgba(var(--ds-fg-rgb),.03); }
      .adm-dh { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
      .adm-dh span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .adm-bulk { font: inherit; font-size: 10px; color: rgba(var(--ds-fg-rgb),.6); background: rgba(var(--ds-fg-rgb),.05);
        border: 1px solid rgba(var(--ds-fg-rgb),.1); border-radius: calc(7px * var(--ds-radius-k)); padding: 3px 8px; cursor: pointer; }
      .adm-row { display: flex; align-items: center; gap: 8px; padding: 5px 2px; border-top: 1px solid rgba(var(--ds-fg-rgb),.05); font-size: 12px; }
      .adm-row.off .adm-ri, .adm-row.off .adm-rn, .adm-row.off .adm-rs { opacity: .4; }
      .adm-row.dirty { background: rgba(var(--ds-warn-rgb),.07); }
      .adm-ri { width: 20px; text-align: center; flex-shrink: 0; }
      .adm-rn { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .adm-rn small { display: block; font-size: 9px; color: rgba(var(--ds-fg-rgb),.3); overflow: hidden; text-overflow: ellipsis; }
      .adm-rs { font-size: 11px; color: rgba(var(--ds-fg-rgb),.55); max-width: 30%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .adm-tg { font: inherit; font-size: 11px; min-width: 76px; color: rgba(var(--ds-fg-rgb),.55); background: rgba(var(--ds-fg-rgb),.04);
        border: 1px solid rgba(var(--ds-fg-rgb),.15); border-radius: calc(8px * var(--ds-radius-k)); padding: 5px 8px; cursor: pointer; }
      .adm-tg.on { color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-ok-rgb),.15); border-color: rgba(var(--ds-ok-rgb),.5); }
      .adm-tg.auto { color: rgba(var(--ds-fg-rgb),.75); border-style: dashed; }
      /* A4: third column PLAN (icon position) */
      .adm-fl:has(.adm-plan) { grid-template-columns: 190px minmax(300px, 1fr) minmax(380px, 1.35fr); }
      .adm-plan { display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: auto; }
      .adm-pt { display: flex; align-items: center; gap: 8px; }
      .adm-pt .adm-cap { margin: 0; }
      .adm-pt .vsw { margin-left: auto; }
      .adm-view { font: inherit; font-size: 11px; color: rgba(var(--ds-fg-rgb),.6); background: none; border: 0; padding: 5px 9px; border-radius: calc(8px * var(--ds-radius-k)); cursor: pointer; }
      .adm-view.act { color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-accent-rgb),.3); }
      .adm-pv { height: min(58vh, 560px); flex-shrink: 0; border-radius: calc(12px * var(--ds-radius-k)); background: rgba(var(--ds-shade-rgb),.25); border: 1px solid rgba(var(--ds-fg-rgb),.08); overflow: hidden; }
      .adm-pv.picking { outline: 2px dashed rgb(var(--ds-warn-rgb)); cursor: crosshair; }
      .adm-pv .dev { cursor: grab; touch-action: none; }
      .adm-pv.room-mode .dev, .adm-pv.room-mode .sens { pointer-events: none; opacity: .35; }
      .adm-pv .redit .rp { fill: rgba(var(--ds-accent-rgb, 99,102,241),.18); stroke: rgb(var(--ds-accent-rgb, 99,102,241)); pointer-events: none; }
      .adm-pv .redit .rv { fill: #fff; stroke: rgb(var(--ds-accent-rgb, 99,102,241)); stroke-width: 3; cursor: grab; touch-action: none; vector-effect: non-scaling-stroke; }
      .adm-pv .redit .rv.sel { fill: rgb(var(--ds-warn-rgb, 245,158,11)); }
      .adm-pv .redit .rm { cursor: copy; }
      .adm-pv .redit .rm circle { fill: rgba(var(--ds-shade-rgb),.7); stroke: #fff; stroke-width: 2; vector-effect: non-scaling-stroke; }
      .adm-pv .redit .rm path { stroke: #fff; stroke-width: 2; vector-effect: non-scaling-stroke; }
      .adm-sel button[disabled] { opacity: .4; cursor: default; }
      .adm-note { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); }
      .adm-imgs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 6px 8px; margin-bottom: 6px;
        border: 1px solid rgba(var(--ds-fg-rgb),.12); border-radius: 10px; background: rgba(var(--ds-fg-rgb),.03); }
      .adm-imgs > .adm-note { flex-basis: 100%; }
      .adm-img { display: flex; align-items: center; gap: 6px; }
      .adm-img.dirty .adm-ith { outline: 2px solid #f59e0b; }
      .adm-ith { width: 56px; height: 38px; border-radius: 6px; overflow: hidden; display: flex; align-items: center;
        justify-content: center; background: rgba(var(--ds-fg-rgb),.06); font-size: 9px; text-align: center; }
      .adm-ith img { width: 100%; height: 100%; object-fit: contain; }
      .adm-ith img.dim { opacity: .35; }
      .adm-muted { font-size: 10px; color: rgba(var(--ds-fg-rgb),.35); }
      .adm-unp { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
      .adm-unp .adm-cap { width: 100%; margin: 0; }
      .adm-chip { font: inherit; font-size: 11px; color: rgba(var(--ds-fg-rgb),.8); background: rgba(var(--ds-fg-rgb),.05);
        border: 1px dashed rgba(var(--ds-fg-rgb),.25); border-radius: calc(14px * var(--ds-radius-k)); padding: 4px 10px; cursor: pointer; }
      .adm-chip.act { border-style: solid; border-color: rgb(var(--ds-warn-rgb)); color: rgb(var(--ds-warn-rgb)); }
      .adm-sel { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 11px; padding: 8px 10px;
        border-radius: calc(10px * var(--ds-radius-k)); background: rgba(var(--ds-warn-rgb),.08); border: 1px solid rgba(var(--ds-warn-rgb),.3); }
      .adm-sel input { width: 74px; font: inherit; font-size: 11px; color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-shade-rgb),.3);
        border: 1px solid rgba(var(--ds-fg-rgb),.2); border-radius: calc(6px * var(--ds-radius-k)); padding: 3px 5px; }
      .adm-pick { cursor: pointer; }
      .adm-pick:hover { color: rgb(var(--ds-warn-rgb)); }
      .adm-dev.sel { border-color: rgba(var(--ds-warn-rgb),.55); }
      /* Icon dialog */
      .adm-modal { position: absolute; inset: 0; z-index: 5; background: rgba(var(--ds-shade-rgb),.6); display: flex; align-items: center; justify-content: center; }
      .adm-mc { width: min(440px, 92%); max-height: 90%; overflow: auto; display: flex; flex-direction: column; gap: 8px;
        background: var(--ds-modal-bg); border: 1px solid rgba(var(--ds-accent-rgb),.4); border-radius: calc(16px * var(--ds-radius-k)); padding: 16px; }
      .adm-mh { font-size: 14px; margin-bottom: 4px; }
      .adm-emo { display: grid; grid-template-columns: repeat(9, 1fr); gap: 4px; }
      .adm-e { font-size: 18px; aspect-ratio: 1 / 1; background: rgba(var(--ds-fg-rgb),.05); border: 1px solid transparent; border-radius: calc(8px * var(--ds-radius-k)); cursor: pointer; color: rgb(var(--ds-fg-rgb)); }
      .adm-e svg { width: 22px; height: 22px; display: block; margin: auto; }
      .adm-eg { font-size: 10.5px; font-weight: 600; color: rgba(var(--ds-fg-rgb),.55); margin-top: 2px; }
      .mi svg.dsi { width: 17px; height: 17px; color: rgba(var(--ds-fg-rgb),.9); }
      .mi img.dsi { width: 18px; height: 18px; object-fit: contain; }
      .adm-e.act { border-color: rgb(var(--ds-warn-rgb)); background: rgba(var(--ds-warn-rgb),.15); }
      /* Admin "🛒 Shopping" tab (03.03) */
      .se-wrap { display: flex; gap: 14px; height: 100%; min-height: 0; }
      .se-left { width: 240px; flex-shrink: 0; display: flex; flex-direction: column; min-height: 0; }
      .se-cats { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 3px; }
      .se-cat { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: calc(9px * var(--ds-radius-k)); cursor: pointer;
        border: 1px solid transparent; background: rgba(var(--ds-fg-rgb),.04); }
      .se-cat.act { border-color: rgba(var(--ds-accent2-rgb),.6); background: rgba(var(--ds-accent2-strong-rgb),.14); }
      .se-ci { font-size: 18px; }
      .se-cn { flex: 1; min-width: 0; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .se-cat small { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); }
      .se-lbtn { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      .se-right { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: 0; }
      .se-head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
      .se-in { flex: 1; min-width: 0; height: 30px; box-sizing: border-box; padding: 0 8px; border-radius: calc(8px * var(--ds-radius-k)); font: inherit; font-size: 12px;
        color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-fg-rgb),.07); border: 1px solid rgba(var(--ds-fg-rgb),.15); outline: none; }
      .se-in:focus { border-color: rgba(var(--ds-accent2-rgb),.7); }
      .se-cname { font-size: 14px; font-weight: 600; height: 34px; }
      .se-ib { width: 32px; height: 30px; flex-shrink: 0; font-size: 18px; line-height: 1; padding: 0; border-radius: calc(8px * var(--ds-radius-k)); cursor: pointer;
        background: rgba(var(--ds-fg-rgb),.06); border: 1px solid rgba(var(--ds-fg-rgb),.12); color: rgb(var(--ds-fg-rgb)); }
      .se-ib.se-big { width: 40px; height: 34px; font-size: 22px; }
      .se-b { width: 30px; height: 30px; flex-shrink: 0; padding: 0; border-radius: calc(8px * var(--ds-radius-k)); cursor: pointer; font: inherit; font-size: 13px;
        color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-fg-rgb),.06); border: 1px solid rgba(var(--ds-fg-rgb),.12); }
      .se-b:disabled { opacity: .3; cursor: default; }
      .se-add { display: flex; gap: 6px; margin-bottom: 8px; }
      .se-items { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 4px 10px; align-content: start; }
      .se-it { display: flex; align-items: center; gap: 4px; }
      .se-hint { margin-top: 8px; font-size: 10px; }
      .se-mc { width: min(560px, 94%); }
      .se-emo { grid-template-columns: repeat(auto-fill, minmax(34px, 1fr)); max-height: 260px; overflow-y: auto; }
      .adm-file { align-self: flex-start; font-size: 11px; padding: 5px 10px; border-radius: calc(8px * var(--ds-radius-k)); cursor: pointer;
        background: rgba(var(--ds-fg-rgb),.07); border: 1px solid rgba(var(--ds-fg-rgb),.2); }
      .adm-file input { display: none; }
      /* Device Discovery tab */
      .disc { max-width: 860px; }
      .disc-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
      .disc-bar .adm-note { flex: 1; font-size: 12px; }
      .disc-bar .adm-x:disabled { opacity: .4; cursor: default; }
      .disc-info { font-size: 12px; color: rgba(var(--ds-fg-rgb),.7); padding: 10px 12px; margin-bottom: 14px; border-radius: calc(10px * var(--ds-radius-k));
        background: rgba(var(--ds-accent-rgb),.1); border: 1px solid rgba(var(--ds-accent-rgb),.3); }
      .disc-sec { margin-bottom: 16px; }
      .disc-row { display: flex; align-items: center; gap: 10px; padding: 7px 10px; margin-bottom: 6px; font-size: 12px;
        border: 1px solid rgba(var(--ds-fg-rgb),.08); border-radius: calc(10px * var(--ds-radius-k)); background: rgba(var(--ds-fg-rgb),.03); }
      .disc-row .adm-rn small { white-space: normal; }
      .disc-old { text-decoration: line-through; opacity: .6; }
      .disc-lnk { color: rgba(var(--ds-fg-rgb),.4); text-decoration: none; font-size: 11px; }
      .au-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
      .au-bar .adm-note { flex: 1; font-size: 12px; }
      .au-fs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
      .au-f { font: inherit; font-size: 12px; padding: 5px 12px; border-radius: 999px; cursor: pointer; color: rgba(var(--ds-fg-rgb),.7);
        background: rgba(var(--ds-fg-rgb),.05); border: 1px solid rgba(var(--ds-fg-rgb),.12); }
      .au-f small { opacity: .55; margin-left: 2px; }
      .au-f.act { color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-accent-rgb),.3); border-color: rgb(var(--ds-accent-rgb)); }
      .au-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px; }
      .au-card { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; font-size: 12px; border-radius: calc(12px * var(--ds-radius-k));
        background: rgba(var(--ds-fg-rgb),.05); border: 1px solid rgba(var(--ds-fg-rgb),.1); }
      .au-card.off { opacity: .62; }
      .au-h { display: flex; align-items: center; gap: 10px; }
      .au-i { font-size: 22px; line-height: 1; }
      .au-n { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; }
      .au-n small { display: block; font-size: 10px; font-weight: 400; color: rgba(var(--ds-fg-rgb),.45); margin-top: 2px; }
      .au-st { font-size: 10px; padding: 3px 8px; border-radius: 999px; white-space: nowrap; background: rgba(var(--ds-fg-rgb),.1); color: rgba(var(--ds-fg-rgb),.6); }
      .au-st.on { background: rgba(34,197,94,.2); color: #4ade80; }
      .au-st.err { background: rgba(239,68,68,.2); color: #f87171; }
      .au-d { font-style: italic; color: rgba(var(--ds-fg-rgb),.75); }
      .au-r { display: flex; gap: 10px; line-height: 1.45; }
      .au-k { flex: 0 0 78px; font-size: 10px; text-transform: uppercase; letter-spacing: .05em; color: rgba(var(--ds-fg-rgb),.4); padding-top: 2px; }
      .au-v { flex: 1; min-width: 0; }
      .au-v i { color: rgba(var(--ds-fg-rgb),.45); }
      .au-pl { display: flex; flex-wrap: wrap; gap: 5px; }
      .au-pl:empty { display: none; }
      .au-chip { font-size: 10px; padding: 2px 8px; border-radius: 999px; background: rgba(var(--ds-accent-rgb),.16); color: rgba(var(--ds-fg-rgb),.8); }
      .au-btns { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
      .au-ha { margin-left: auto; }
      .au-ask { position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.55); }
      .au-box { width: min(420px, 90%); padding: 20px; display: flex; flex-direction: column; gap: 10px; background: var(--ds-panel-bg);
        border: 1px solid rgba(var(--ds-fg-rgb),.15); border-radius: calc(14px * var(--ds-radius-k)); box-shadow: 0 12px 40px rgba(0,0,0,.5); }
      .au-q { font-size: 15px; font-weight: 600; }
      .au-qb { font-size: 12px; color: rgba(var(--ds-fg-rgb),.65); }
      .au-box .au-btns { justify-content: flex-end; margin-top: 6px; }
      .disc-lnk:hover { color: rgb(var(--ds-accent-rgb)); }
      .disc-ok:disabled { opacity: .4; }
      .adm-mf { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
      @media (max-width: 1100px) {
        .adm-b:has(.adm-fl) { overflow: auto; display: block; }
        .adm-fl, .adm-fl:has(.adm-plan) { grid-template-columns: 170px 1fr; }
        .adm-plan { grid-column: 1 / -1; overflow: visible; }
        .adm-rooms, .adm-devs { max-height: 50vh; }
      }
      /* Tab 1: schematic thumbnail of the main screen (same proportions as the main .app grid) */
      .mm-wrap { max-width: 960px; margin: 0 auto; }
      .adm-lang { max-width: 960px; margin: 0 auto 16px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .adm-lang .adm-cap { margin: 0; }
      .adm-lang .adm-pt { gap: 2px; background: rgba(var(--ds-fg-rgb),.05); border-radius: calc(10px * var(--ds-radius-k)); padding: 2px; }
      .mm {
        aspect-ratio: 16 / 10; display: grid; gap: 6px; padding: 6px;
        grid-template-rows: 9% 1fr 9%; grid-template-columns: 18% 1fr;
        grid-template-areas: "tb tb" "sb mn" "bb bb";
        border: 1px solid rgba(var(--ds-fg-rgb),.15); border-radius: calc(14px * var(--ds-radius-k)); background: rgba(var(--ds-shade-rgb),.25);
      }
      .mm-tb { grid-area: tb; display: grid; grid-template-columns: 1fr 3fr 1.2fr; gap: 6px; }
      .mm-sb { grid-area: sb; display: grid; grid-template-rows: repeat(5, 1fr); gap: 6px; }
      .mm-mn { grid-area: mn; display: grid; grid-template-columns: 2.4fr 1fr; gap: 6px; }
      .mm-bb { grid-area: bb; display: grid; grid-template-columns: repeat(5, 1fr) auto auto; gap: 6px; }
      .mm-bb > .mm-box:nth-last-child(-n+2) { aspect-ratio: 1 / 1; }
      .mm-box {
        display: flex; align-items: center; justify-content: center; text-align: center; min-width: 0; min-height: 0;
        padding: 4px; border-radius: calc(9px * var(--ds-radius-k)); font-size: 11px; color: rgba(var(--ds-fg-rgb),.85); overflow: hidden;
        background: rgba(var(--ds-accent-rgb),.14); border: 1px solid rgba(var(--ds-accent-rgb),.4);
      }
      .mm-box.mm-ph { background: transparent; border: 1px dashed rgba(var(--ds-fg-rgb),.28); color: rgba(var(--ds-fg-rgb),.45); }
      .mm-leg { display: flex; gap: 10px; justify-content: center; margin-top: 12px; }
      .mm-leg .mm-box { padding: 4px 10px; font-size: 10px; }
      /* Card Layout tab (03.00): drawing with placeholders | card list */
      .cl { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 18px; max-width: 1240px; margin: 0 auto; }
      .cl-draw { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
      .cl-draw .mm-leg { margin-top: 0; }
      .cl-def { margin-left: auto; font-size: 11px; padding: 5px 10px; }
      .cl-slot { font: inherit; flex-direction: column; gap: 2px; position: relative; cursor: pointer; }
      .cl-slot small { font-size: 9px; color: rgba(var(--ds-fg-rgb),.45); }
      .cl-slot.full small { color: rgba(var(--ds-fg-rgb),.5); }
      .cl-sn { font-size: 11px; color: rgb(var(--ds-fg-rgb)); }
      .cl-slot.dirty { box-shadow: inset 0 0 0 1px rgb(var(--ds-warn-rgb)); }
      .cl-slot.target { border-color: rgb(var(--ds-warn-rgb)); border-style: dashed; background: rgba(var(--ds-warn-rgb),.08); }
      .cl-slot.nofit, .cl-slot:disabled { opacity: .35; cursor: not-allowed; }
      .cl-slot.act { border-color: rgb(var(--ds-warn-rgb)); border-style: solid; }
      .cl-rm { position: absolute; top: 3px; right: 5px; font-size: 10px; color: rgba(var(--ds-fg-rgb),.55); padding: 0 3px; border-radius: calc(5px * var(--ds-radius-k)); }
      .cl-rm:hover { color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-danger-strong-rgb),.5); }
      .cl-side { display: flex; flex-direction: column; min-height: 0; }
      .cl-list { display: flex; flex-direction: column; gap: 8px; overflow: auto; }
      .cl-card { font: inherit; color: rgb(var(--ds-fg-rgb)); text-align: left; display: flex; gap: 10px; align-items: center; cursor: pointer;
        padding: 8px; border-radius: calc(12px * var(--ds-radius-k)); background: rgba(var(--ds-fg-rgb),.04); border: 1px solid rgba(var(--ds-fg-rgb),.1); }
      .cl-card:hover { background: rgba(var(--ds-fg-rgb),.08); }
      .cl-card.act { border-color: rgb(var(--ds-warn-rgb)); background: rgba(var(--ds-warn-rgb),.1); }
      .cl-th { width: 84px; height: 56px; flex-shrink: 0; border-radius: calc(9px * var(--ds-radius-k)); overflow: hidden;
        background: linear-gradient(160deg, rgba(var(--ds-accent-rgb),.25), rgba(var(--ds-shade-rgb),.35)); border: 1px solid rgba(var(--ds-fg-rgb),.1); }
      .cl-t0 { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 26px; }
      .cl-tw { height: 100%; display: flex; align-items: center; justify-content: center; gap: 4px;
        background: linear-gradient(160deg, #1e3a8a, #312e81); }
      .cl-tw b { font-size: 17px; font-weight: 300; }
      .cl-tt { height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 3px; padding: 0 7px; }
      .cl-tt div { display: flex; align-items: center; gap: 5px; font-size: 9px; color: rgba(var(--ds-fg-rgb),.7); }
      .cl-tt i { font-style: normal; font-size: 8px; font-weight: 700; padding: 0 4px; border-radius: calc(3px * var(--ds-radius-k)); background: #6b7280; color: rgb(var(--ds-fg-rgb)); }
      .cl-tq { height: 100%; display: flex; align-items: center; padding: 0 8px; }
      .cl-tq div { flex: 1; border: 1px solid; border-radius: calc(7px * var(--ds-radius-k)); padding: 4px 6px; display: flex; flex-direction: column; min-width: 0; }
      .cl-tq small { font-size: 7px; color: rgba(var(--ds-fg-rgb),.4); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .cl-tq b { font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .cl-ci { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .cl-ci b { font-size: 12px; font-weight: 600; }
      .cl-ci small { font-size: 10px; color: rgba(var(--ds-fg-rgb),.4); }
      .cl-ci small.on { color: rgb(var(--ds-ok-rgb)); }
      /* Card settings panel in the Card Layout tab (03.04) */
      .cl-set { margin-bottom: 10px; padding: 10px; border-radius: calc(12px * var(--ds-radius-k)); background: rgba(var(--ds-warn-rgb),.06); border: 1px solid rgba(var(--ds-warn-rgb),.3);
        display: flex; flex-direction: column; gap: 6px; overflow: auto; flex-shrink: 0; max-height: 55%; }
      .cl-set .adm-cap { margin: 0; }
      .cl-tcal div { min-width: 0; }
      .cl-tcal span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .cs-sec { font-size: 10px; color: rgba(var(--ds-fg-rgb),.55); margin-top: 4px; }
      .cs-cb { display: flex; align-items: center; gap: 7px; font-size: 12px; cursor: pointer; min-width: 0; }
      .cs-cb i { width: 4px; height: 14px; border-radius: calc(2px * var(--ds-radius-k)); flex-shrink: 0; }
      .cs-cb span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .cs-cb small { font-size: 9px; color: rgba(var(--ds-fg-rgb),.35); margin-left: auto; white-space: nowrap; }
      .cs-days { display: flex; gap: 6px; }
      .cs-d { padding: 3px 10px; }
      .cs-d.act { border-color: rgb(var(--ds-warn-rgb)); background: rgba(var(--ds-warn-rgb),.18); }
      .cs-in { font: inherit; font-size: 12px; color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-shade-rgb),.3); border: 1px solid rgba(var(--ds-fg-rgb),.15);
        border-radius: calc(8px * var(--ds-radius-k)); padding: 6px 8px; width: 100%; box-sizing: border-box; }
      .cs-add { align-self: flex-start; }
      .cs-add:disabled { opacity: .5; cursor: default; }
      .cs-msg { font-size: 11px; }
      .cs-msg.ok { color: rgb(var(--ds-ok-rgb)); }
      .cs-msg.bad { color: rgb(var(--ds-danger-rgb)); }
      @media (max-width: 900px) { .cl { grid-template-columns: 1fr; } }

      /* Room header counter, empty state, sensor chips, unavailable device */
      .sl-c { font-weight: 500; letter-spacing: .02em; text-transform: none; color: rgba(var(--ds-fg-rgb),.28); order: 3; }
      .empty { font-size: 10px; color: rgba(var(--ds-fg-rgb),.3); padding: 4px 2px 8px; }
      .rc.unav, .sc.unav { opacity: .4; }
      .sg { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 5px; margin-top: 7px; }
      .sc {
        display: flex; align-items: center; gap: 6px; min-width: 0; cursor: pointer;
        padding: 5px 8px; border-radius: calc(9px * var(--ds-radius-k)); background: rgba(var(--ds-fg-rgb),.04);
        border: 1px solid rgba(var(--ds-fg-rgb),.06); transition: all .2s;
      }
      .sc:hover { background: rgba(var(--ds-fg-rgb),.09); }
      .sc-i { font-size: 12px; flex-shrink: 0; }
      .sc-n { font-size: 9px; color: rgba(var(--ds-fg-rgb),.5); flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      /* ── Card view: Mushroom-style rooms (docs/MUSHROOM_REFERENCE.md) ── */
      .rooms { columns: 3 300px; column-gap: 12px; }
      .mr { break-inside: avoid; margin-bottom: 14px; }
      .mr-t { font-size: clamp(16px, 1.9vw, 21px); font-weight: 400; color: rgb(var(--ds-fg-rgb)); letter-spacing: -.2px; }
      .mr-s { font-size: 11px; color: rgba(var(--ds-fg-rgb),.55); margin: 2px 0 6px; }
      .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 6px; }
      .chip { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px; border-radius: calc(12px * var(--ds-radius-k));
        background: rgba(var(--ds-fg-rgb),.08); border: 1px solid rgba(var(--ds-fg-rgb),.06);
        font-size: 10px; font-weight: 600; color: rgba(var(--ds-fg-rgb),.85); cursor: pointer; white-space: nowrap; }
      .chip:hover { background: rgba(var(--ds-fg-rgb),.14); }
      .chip.menu span { font-weight: 500; color: rgba(var(--ds-fg-rgb),.45); }
      .chip.menu.act { background: rgba(var(--ds-accent-rgb),.25); }
      .mg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
      .mc, .mg > * { min-width: 0; }
      .mc.clim .mt { flex: 1 1 60px; }
      .mc { position: relative; border-radius: calc(12px * var(--ds-radius-k)); padding: 8px; cursor: pointer; min-height: 48px;
        background: rgba(var(--ds-tile-rgb),.55); border: 1px solid rgba(var(--ds-fg-rgb),.06); transition: background .2s;
        display: flex; flex-direction: column; justify-content: center; gap: 6px; }
      .mc:hover { background: rgba(var(--ds-tile-hover-rgb),.65); }
      .mc.unav { opacity: .4; }
      .mc.clim { grid-column: 1 / -1; }
      /* Colour button of a colour light (07): ring in the current colour, palette glyph */
      .mcol { flex-shrink: 0; width: 28px; height: 28px; padding: 5px; border-radius: 50%; cursor: pointer;
        color: rgba(var(--ds-fg-rgb),.75); background: rgba(var(--ds-fg-rgb),.07); border: 2px solid rgba(var(--ds-fg-rgb),.18); }
      .mcol.set { background: var(--sw45); border-color: var(--sw); color: rgb(var(--ds-fg-rgb)); }
      .mcol svg { width: 100%; height: 100%; display: block; }
      /* Colour popup (07): uses the .np-* popup frame of the internet popup */
      .lc-box { width: 440px; }
      .lc-hd { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .lc-cur { width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0; border: 2px solid rgba(var(--ds-fg-rgb),.3); }
      .lc-cur.off { background: rgba(var(--ds-fg-rgb),.06); }
      .lc-row { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; margin-bottom: 14px; }
      .lc-row:not(.lc-pre) { grid-template-columns: repeat(5, 1fr); }
      .lc-sw { height: 38px; border-radius: calc(12px * var(--ds-radius-k)); cursor: pointer; padding: 0;
        border: 2px solid rgba(var(--ds-fg-rgb),.12); }
      .lc-sw.sel { border-color: rgb(var(--ds-fg-rgb)); box-shadow: 0 0 0 2px rgba(var(--ds-shade-rgb),.6) inset; }
      .lc-hue { position: relative; height: 34px; border-radius: calc(12px * var(--ds-radius-k)); margin-bottom: 14px; touch-action: none; cursor: pointer;
        background: linear-gradient(90deg,#f00,#ff0 16.7%,#0f0 33.3%,#0ff 50%,#00f 66.7%,#f0f 83.3%,#f00); }
      .lc-knob { display: none; position: absolute; top: -3px; bottom: -3px; width: 14px; margin-left: -7px; border-radius: 7px;
        border: 3px solid rgb(var(--ds-fg-rgb)); box-shadow: 0 0 4px rgba(var(--ds-shade-rgb),.8); pointer-events: none; }
      .lc-q { width: 100%; box-sizing: border-box; font: inherit; font-size: 12px; padding: 8px 12px; margin-bottom: 8px;
        color: rgb(var(--ds-fg-rgb)); background: rgba(var(--ds-fg-rgb),.06); border: 1px solid rgba(var(--ds-fg-rgb),.15);
        border-radius: calc(10px * var(--ds-radius-k)); outline: none; }
      .lc-fx { display: flex; flex-wrap: wrap; gap: 6px; max-height: 150px; overflow-y: auto; scrollbar-width: none; }
      .lc-fx::-webkit-scrollbar { display: none; }
      .lc-e { font: inherit; font-size: 11px; padding: 6px 10px; cursor: pointer; color: rgba(var(--ds-fg-rgb),.85);
        background: rgba(var(--ds-fg-rgb),.06); border: 1px solid rgba(var(--ds-fg-rgb),.1); border-radius: calc(14px * var(--ds-radius-k)); }
      .lc-e.sel { background: rgba(var(--ds-accent-rgb),.3); border-color: rgb(var(--ds-accent-rgb)); color: rgb(var(--ds-fg-rgb)); }
      .lc-none { font-size: 11px; color: rgba(var(--ds-fg-rgb),.4); padding: 4px 2px; }
      /* Device card: several visible entities of one device (Admin Panel choice) */
      .dcard { grid-column: 1 / -1; border-radius: calc(12px * var(--ds-radius-k)); padding: 8px; background: rgba(var(--ds-tile-rgb),.35);
        border: 1px solid rgba(var(--ds-fg-rgb),.08); display: flex; flex-direction: column; gap: 6px; min-width: 0; }
      .dc-h { font-size: 11px; font-weight: 700; color: rgba(var(--ds-fg-rgb),.6); padding: 0 2px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dcard .sg.dc-s { grid-template-columns: 1fr; margin-top: 0; }
      .mc-r { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .mi { width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
        font-size: 14px; background: rgba(var(--ds-fg-rgb),.07); filter: grayscale(.85) brightness(.8); transition: all .2s; }
      /* --ac28 / --ac22 / --c30 = rgba colours for browsers without color-mix() (tablet WebView, Chrome 101);
         color-mix() is applied in the @supports block below. A plain fallback declaration does not work here:
         a declaration with var() is never dropped at parse time, it becomes invalid at computed time. */
      .mc.on .mi { background: var(--ac28); filter: none; }
      .mt { min-width: 0; flex: 1; }
      .mn1 { font-size: 11px; font-weight: 700; color: rgba(var(--ds-fg-rgb),.92); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ms1 { font-size: 9.5px; font-weight: 600; color: rgba(var(--ds-fg-rgb),.5); margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mbar { position: relative; height: 30px; border-radius: calc(9px * var(--ds-radius-k)); overflow: hidden; touch-action: none;
        background: var(--ac22); }
      .mc:not(.on) .mbar { background: rgba(var(--ds-fg-rgb),.06); }
      .mfill { position: absolute; inset: 0 auto 0 0; background: var(--ac); border-radius: 9px 0 0 9px; transition: width .15s; }
      /* Thermostat card (03.12): read-only values + optional 8 h history chart */
      .chist { font: inherit; font-size: 13px; line-height: 1; flex-shrink: 0; width: 30px; height: 30px; border: 0;
        border-radius: calc(8px * var(--ds-radius-k)); background: rgba(var(--ds-fg-rgb),.07); cursor: pointer; opacity: .75; }
      .chist.act { background: var(--ac28); opacity: 1; }
      .mc.clim.heating .ms1 { color: var(--ds-heat); }
      .cvals { display: flex; align-items: flex-end; gap: 6px; }
      .cvl { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; }
      .cvl b { font-size: 15px; font-weight: 500; color: rgb(var(--ds-fg-rgb)); white-space: nowrap; }
      .cvl.big b { font-size: 22px; font-weight: 300; }
      .mc.clim:not(.on) .cvl:not(.big) b { color: rgba(var(--ds-fg-rgb),.5); }
      .cvl span { font-size: 9px; font-weight: 600; color: rgba(var(--ds-fg-rgb),.45); text-transform: uppercase; letter-spacing: .04em; }
      .chg { border-top: 1px solid rgba(var(--ds-fg-rgb),.08); padding-top: 6px; }
      .chg-msg { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); text-align: center; padding: 14px 0; }
      .chg-plot { position: relative; height: 64px; }
      .chg-plot svg { display: block; width: 100%; height: 100%; overflow: visible; }
      .chg-plot path { fill: none; vector-effect: non-scaling-stroke; }
      .chg-grid { stroke: rgba(var(--ds-fg-rgb),.08); stroke-width: 1; }
      .chg-tgt { stroke: rgba(var(--ds-fg-rgb),.35); stroke-width: 1; stroke-dasharray: 3 3; }
      .chg-cur { stroke: var(--ac); stroke-width: 2; stroke-linejoin: round; }
      .chg-heat rect { fill: var(--ds-heat); }
      .chg-y { position: absolute; left: 2px; font-size: 9px; color: rgba(var(--ds-fg-rgb),.45); pointer-events: none; }
      .chg-y.top { top: -2px; } .chg-y.bot { bottom: 8px; }
      .chg-x { display: flex; justify-content: space-between; font-size: 9px; color: rgba(var(--ds-fg-rgb),.4); margin-top: 2px; }

      /* ── Main area header + view switcher ── */
      .mh { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
      .mh .ftit { margin-bottom: 0; }
      .vsw { display: flex; gap: 3px; padding: 3px; border-radius: calc(11px * var(--ds-radius-k)); background: rgba(var(--ds-shade-rgb),.25); border: 1px solid rgba(var(--ds-fg-rgb),.08); flex-shrink: 0; }
      .vsw button { font: inherit; font-size: 11px; font-weight: 600; color: rgba(var(--ds-fg-rgb),.5); background: none;
        border: 0; border-radius: calc(8px * var(--ds-radius-k)); padding: 6px 12px; min-height: 32px; cursor: pointer; transition: all .2s; }
      .vsw button:hover { color: rgba(var(--ds-fg-rgb),.85); }
      .vsw button.act { background: rgba(var(--ds-accent-rgb),.25); color: rgb(var(--ds-fg-rgb)); box-shadow: inset 0 0 0 1px rgba(var(--ds-accent-rgb),.5); }

      /* ── Plan views: plan on the left, room panel on the right (Requirement 4) ── */
      .mn-plan { display: flex; flex-direction: column; overflow: hidden; }
      .pv { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr minmax(260px, 34%); gap: 10px; }
      .pw { min-width: 0; min-height: 0; border-radius: calc(14px * var(--ds-radius-k)); background: rgba(var(--ds-shade-rgb),.18);
        border: 1px solid rgba(var(--ds-fg-rgb),.06); display: flex; align-items: center; justify-content: center; overflow: hidden; }
      .plan { width: 100%; height: 100%; display: block; }
      .pw { position: relative; }
      .pz-back { position: absolute; top: 10px; left: 10px; z-index: 2; padding: 6px 14px; font: inherit; font-size: 13px; font-weight: 600;
        color: rgba(var(--ds-fg-rgb),.9); background: rgba(var(--ds-shade-rgb),.55); border: 1px solid rgba(var(--ds-fg-rgb),.18);
        border-radius: calc(10px * var(--ds-radius-k)); cursor: pointer; backdrop-filter: blur(6px); }
      .pz-back:hover { background: rgba(var(--ds-shade-rgb),.75); }
      .plan .room { cursor: pointer; }
      .plan .room rect { transition: fill .2s, stroke .2s; }
      .plan .room:hover rect { fill: rgba(var(--ds-fg-rgb),.09); }
      .plan .rl { font-size: 13px; font-weight: 600; fill: rgba(var(--ds-fg-rgb),.85); pointer-events: none; }
      .plan .rs { font-size: 10px; fill: rgba(var(--ds-fg-rgb),.4); pointer-events: none; }
      .plan.iso .room polygon { transition: fill .2s; }
      .plan.iso .room:not(.rlbl):hover polygon { filter: brightness(1.35); }
      .plan .il { font-size: 11px; font-weight: 600; fill: rgba(var(--ds-fg-rgb),.9); pointer-events: none; }
      .plan .rlbl { cursor: pointer; }
      /* Vector floor plan (2D/3D) */
      .plan.vec .wall { fill: var(--ds-plan-wall); }
      .plan.vec .mass { fill: var(--ds-plan-mass); }
      .plan.vec .win { stroke: var(--ds-plan-win); stroke-width: 5; stroke-linecap: butt; opacity: .85; }
      .plan.vec .door { stroke: rgba(var(--ds-fg-rgb),.45); stroke-width: 2; stroke-dasharray: 5 4; }
      .plan.vec .tread line { stroke: rgba(var(--ds-shade-rgb),.35); stroke-width: 1; }
      .plan.vec .furn, .plan.vec .tread, .plan.vec .f3, .plan.vec .w3, .plan.vec .noroom, .plan.vec .nolbl { pointer-events: none; }
      .plan.vec .room { cursor: pointer; }
      /* Image mode (2D plan image / 3D+ render): transparent room areas, 10% opaque when selected */
      .plan .bgimg { pointer-events: none; }
      .plan .bgimg.plan2d { filter: brightness(.78) saturate(.85); }
      .plan .hot { fill: transparent; stroke: transparent; stroke-width: 3; transition: fill .2s, stroke .2s; }
      .plan .hot:hover { fill: rgba(var(--ds-fg-rgb),.08); stroke: rgba(var(--ds-fg-rgb),.35); }
      .plan .hot.sel { fill: var(--c); fill-opacity: .1; stroke: var(--c); }
      .plan.plus .hot { stroke-width: 2.5; }
      .plan.vec polygon.room:hover { fill: rgba(var(--ds-fg-rgb),.08); }
      .plan .dev { cursor: pointer; }
      .plan .dev:hover circle { stroke: rgb(var(--ds-fg-rgb)); }
      .plan .dev.on circle { filter: drop-shadow(0 0 6px rgba(var(--ds-fg-rgb),.35)); }
      .plan .dev.unav { opacity: .35; }
      /* A5: sensor pills + Bezier links in the selected room */
      .plan .sens-l { fill: none; stroke: rgba(var(--ds-fg-rgb),.55); stroke-linecap: round; pointer-events: none; }
      .plan .sens { cursor: pointer; }
      .plan .sens rect { fill: rgba(var(--ds-plan-chip-rgb),.9); stroke: rgba(var(--ds-fg-rgb),.35); stroke-width: 1; transition: stroke .2s; }
      .plan .sens text { fill: rgb(var(--ds-fg-rgb)); font-weight: 600; pointer-events: none; }
      .plan .sens:hover rect { stroke: rgb(var(--ds-fg-rgb)); }
      .plan .sens.on rect { stroke: var(--c); fill: var(--c30); }
      @supports (background: color-mix(in srgb, red 50%, blue)) {
        .mc.on .mi { background: color-mix(in srgb, var(--ac) 28%, transparent); }
        .mbar { background: color-mix(in srgb, var(--ac) 22%, rgba(var(--ds-fg-rgb),.05)); }
        .plan .sens.on rect { fill: color-mix(in srgb, var(--c) 30%, rgba(var(--ds-plan-chip-rgb),.9)); }
      }
      .rp { min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 2px 2px 8px; }
      .rp::-webkit-scrollbar { display: none; }
      .rp .mr { margin-bottom: 4px; }
      .rp .mr-t { font-size: 17px; }
      .rp .sg { grid-template-columns: 1fr; }
      .rp-id { font-size: 8px; color: rgba(var(--ds-fg-rgb),.22); margin-top: 6px; }
      .soon { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 16px; color: rgba(var(--ds-fg-rgb),.6); }
      .soon span { font-size: 11px; color: rgba(var(--ds-fg-rgb),.35); }

      .sc-v { font-size: 10px; font-weight: 600; color: rgba(var(--ds-fg-rgb),.85); flex-shrink: 0; max-width: 55%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      /* ── Theme tab (work package 06) ── */
      .th-wrap { max-width: 980px; margin: 0 auto; }
      .th-wrap > .adm-cap { margin: 4px 0 10px; }
      .th-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; margin-bottom: 18px; }
      .th-tile { display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: calc(12px * var(--ds-radius-k));
        background: rgba(var(--ds-fg-rgb),.04); border: 1px solid rgba(var(--ds-fg-rgb),.08); }
      .th-tile.act { border-color: rgb(var(--ds-accent-rgb)); background: rgba(var(--ds-accent-rgb),.10); }
      .th-img { position: relative; aspect-ratio: 16 / 10; overflow: hidden; cursor: zoom-in;
        border-radius: calc(8px * var(--ds-radius-k)); background: var(--ds-bg); }
      .th-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
      .th-sw { position: absolute; left: 8px; bottom: 8px; display: flex; gap: 4px; }
      .th-sw i { width: 12px; height: 12px; border-radius: 50%; background: rgb(var(--ds-accent-rgb)); }
      .th-sw i:nth-child(2) { background: rgb(var(--ds-accent2-rgb)); }
      .th-sw i:nth-child(3) { background: rgb(var(--ds-warn-rgb)); }
      .th-nm { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 13px; }
      .th-tile small { font-size: 10px; color: rgba(var(--ds-fg-rgb),.45); }
      .th-bs { display: flex; gap: 6px; }
      .th-b { flex: 1; font: inherit; font-size: 11px; padding: 6px 8px; cursor: pointer; color: rgb(var(--ds-fg-rgb));
        border-radius: calc(8px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-fg-rgb),.15); background: rgba(var(--ds-fg-rgb),.06); }
      .th-b:hover { background: rgba(var(--ds-fg-rgb),.12); }
      .th-b.th-go { background: rgba(var(--ds-accent-rgb),.35); border-color: rgb(var(--ds-accent-rgb)); }
      .th-b.act { cursor: default; color: rgb(var(--ds-ok-rgb)); border-color: rgba(var(--ds-ok-rgb),.5); background: rgba(var(--ds-ok-rgb),.12); }
      .th-b:disabled:not(.act) { opacity: .5; cursor: default; }
      .th-rm { background: none; border: 0; cursor: pointer; font-size: 13px; opacity: .6; }
      .th-rm:hover { opacity: 1; }
      .th-msg { font-size: 11px; color: rgb(var(--ds-ok-rgb)); }
      .th-msg.bad { color: rgb(var(--ds-danger-rgb)); }
      .th-hint { margin-top: 4px; }
      .th-pal { display: flex; height: 14px; overflow: hidden; border-radius: calc(5px * var(--ds-radius-k));
        border: 1px solid rgba(var(--ds-fg-rgb),.12); }
      .th-pal i { flex: 1; }
      .th-lb-pal { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 11px; }
      .th-lb-pal span { display: inline-flex; align-items: center; gap: 6px; }
      .th-lb-pal i { width: 16px; height: 16px; border-radius: calc(4px * var(--ds-radius-k)); border: 1px solid rgba(var(--ds-fg-rgb),.2); }
      .th-lb-pal code { font-family: ui-monospace, Consolas, monospace; color: rgba(var(--ds-fg-rgb),.6); }
      .th-lb { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center;
        background: rgba(var(--ds-shade-rgb),.8); backdrop-filter: blur(var(--ds-glass-blur)); -webkit-backdrop-filter: blur(var(--ds-glass-blur)); }
      .th-lb-box { width: 80vw; height: 80vh; display: flex; flex-direction: column; gap: 10px; padding: 12px;
        background: var(--ds-popup-bg); border: 1px solid rgba(var(--ds-fg-rgb),.12); border-radius: calc(16px * var(--ds-radius-k)); }
      .th-lb-hd { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 15px; }
      .th-lb-hd span { display: flex; gap: 6px; }
      .th-lb-hd .th-b { flex: none; padding: 6px 12px; }
      .th-lb-img { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
      .th-lb-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
    `;

    // ── Write to the DOM ────────────────────────────────────────────────
    // Detect the HA sidebar width and set the CSS variable
    if (_isTablet) {
      // Tablet: full kiosk, no sidebar
      this.style.setProperty('--ds-ha-sidebar', '0px');
    } else {
      // Laptop: read the HA sidebar width (collapsed=56px, expanded=256px)
      const _haApp = document.querySelector('home-assistant');
      const _sidebar = _haApp && _haApp.shadowRoot && _haApp.shadowRoot.querySelector('ha-sidebar');
      const _sidebarW = _sidebar ? _sidebar.getBoundingClientRect().width : 256;
      this.style.setProperty('--ds-ha-sidebar', _sidebarW + 'px');
    }

    this.shadowRoot.innerHTML = `
      <style>${css}</style>
      <style id="ds-theme">${this._themeCss()}</style>
      <div class="app">

        <!-- TOPBAR: clock + floor navigation + weather pill + people avatars -->
        <div class="tb">
          <div>
            <div class="time" id="ds-t">${this._now()}</div>
            <div class="dat"  id="ds-d">${this._dateStr()}${dsEsc(this._locationSuffix())}</div>
          </div>
          <div class="fps">${floorPillsHtml}</div>
          <div class="tbr">
            <div class="wp" id="wx-pill">${icon(cond, '20px')}<span>${Math.round(temp)}°</span></div>
            <div class="avs">${avatarsHtml}</div>
          </div>
        </div>

        <!-- SIDEBAR: slots S1–S5 (cards from admin.layout, see DS_CARDS) -->
        <div class="sb">
          ${this._zoneHtml('sb', { sky })}
        </div>

        <!-- MAIN: room cards of the selected floor -->
        <div class="mn ${planView ? 'mn-plan' : ''}">
          <div class="mh">
            ${af ? `<div class="ftit">${af.icon || ''} ${dsEsc(af.name)}</div>` : ''}
            ${haModel ? this._viewSwitcherHtml() : ''}
          </div>
          ${planView ? `<div class="pv">
              <div class="pw">${planHtml}${this._zoomArea ? `<button class="pz-back">‹ ${this._t('plan.back')}</button>` : ''}</div>
              ${this._roomPanelHtml(af)}
            </div>`
            : (roomsHtml || `<div style="color:rgba(var(--ds-fg-rgb),.3);padding:20px">${this._t('room.selectFloor')}</div>`)}
        </div>

        <!-- BOTTOMBAR: card slots B1–B5, kiosk button, admin gear -->
        <div class="bb">
          <!-- Slots B1–B5 (cards from admin.layout: quick_bar items, All Lights, Security, ...) -->
          ${this._zoneHtml('bb')}
          <!-- Kiosk button: square box on the right of the bottom bar, left of the admin gear.
               The HA sidebar opens from the left, so the button stays reachable while the
               menu is shown. A tap shows or hides the HA menu/header bars (_toggleKiosk). -->
          <button id="ds-kiosk-toggle"
            class="${this._kioskVisible ? '' : 'menu-open'}"
            title="${this._t(this._kioskVisible ? 'bar.kioskShow' : 'bar.kioskHide')}"
            aria-label="${this._t('bar.kiosk')}">
            ${this._getPicture(this._hass?.user)
              ? `<img src="${this._getPicture(this._hass?.user)}" alt="${dsEsc(_userName || 'User')}">`
              : `<span>${dsEsc((_userName || 'K')[0].toUpperCase())}</span>`}
          </button>
          <!-- Admin Panel: gear at the far right of the bottom bar; only visible in an admin session (Requirement 10) -->
          ${_isAdmin ? `<button id="ds-admin-btn" title="${this._t('admin.title')}" aria-label="${this._t('admin.title')}">${DS_GEAR_SVG}</button>` : ''}
        </div>

      </div>`;

    // ── Event listeners ───────────────────────────────────────────

    // Floor pills: a tap changes the active floor
    this.shadowRoot.querySelectorAll('.fp').forEach(el =>
      el.addEventListener('click', () => {
        this._activeFloor = parseInt(el.dataset.floor);
        this._selectedArea = null;
        this._zoomArea = null;
        this._render();
      })
    );

    // ── Mushroom cards (Card view) ──
    const sr = this.shadowRoot;
    // Card: toggle or more-info dialog
    sr.querySelectorAll('.mc[data-entity]').forEach(el =>
      el.addEventListener('click', () => {
        if (el.dataset.action === 'toggle') this._toggle(el.dataset.entity);
        else this._moreInfo(el.dataset.entity);
      })
    );
    // Colour button of a colour light: opens the colour popup (does not toggle the card)
    sr.querySelectorAll('.mcol').forEach(btn =>
      btn.addEventListener('click', ev => { ev.stopPropagation(); this._lcOpen(btn.dataset.entity); })
    );
    // Brightness bar: tap/drag → on release light.turn_on brightness_pct (0 → off)
    sr.querySelectorAll('.mbar').forEach(bar => {
      const fill = bar.querySelector('.mfill');
      const label = bar.closest('.mc')?.querySelector('.ms1');
      const pctAt = ev => {
        const r = bar.getBoundingClientRect();
        return Math.max(0, Math.min(100, Math.round(((ev.clientX - r.left) / r.width) * 100)));
      };
      let pct = null;
      const move = ev => { pct = pctAt(ev); fill.style.width = pct + '%'; if (label) label.textContent = pct + '%'; };
      bar.addEventListener('click', ev => ev.stopPropagation());
      bar.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); this._dragging = true;
        bar.setPointerCapture(ev.pointerId); move(ev);
        bar.onpointermove = move;
      });
      bar.addEventListener('pointerup', ev => {
        ev.stopPropagation(); bar.onpointermove = null; this._dragging = false;
        if (this._renderPending) { this._renderPending = false; setTimeout(() => this._render(), 0); }
        const eid = bar.dataset.entity;
        if (pct === 0) this._hass.callService('light', 'turn_off', { entity_id: eid });
        else if (pct != null) this._hass.callService('light', 'turn_on', { entity_id: eid, brightness_pct: pct });
      });
    });
    // Thermostat: 📈 shows / hides the history chart (the card itself opens more-info)
    sr.querySelectorAll('.chist').forEach(btn =>
      btn.addEventListener('click', ev => { ev.stopPropagation(); this._climHistToggle(btn.dataset.entity); })
    );
    // Chips: sensor → more-info dialog; ≡ → expand/collapse all sensors of the room
    sr.querySelectorAll('.chip[data-entity]').forEach(el =>
      el.addEventListener('click', () => this._moreInfo(el.dataset.entity))
    );
    sr.querySelectorAll('.chip.menu').forEach(el =>
      el.addEventListener('click', () => {
        this._expandedAreas = this._expandedAreas || new Set();
        const id = el.dataset.area;
        if (this._expandedAreas.has(id)) this._expandedAreas.delete(id); else this._expandedAreas.add(id);
        this._render();
      })
    );

    // View switcher (Card / 2D / 3D / 3D+): the choice is remembered in this browser
    this.shadowRoot.querySelectorAll('.vsw button').forEach(el =>
      el.addEventListener('click', () => {
        this._activeView = el.dataset.view;
        this._zoomArea = null;
        try { localStorage.setItem('ds-view', this._activeView); } catch (e) { /* storage unavailable */ }
        this._render();
      })
    );

    // Plan: tap a room → its devices in the right panel; tap an icon → device details
    // Tapping a room also zooms the plan into it (03.08); the Back button zooms out to the floor
    this.shadowRoot.querySelectorAll('.plan .room').forEach(el =>
      el.addEventListener('click', () => {
        const from = this._planViewBox();
        this._selectedArea = el.dataset.area;
        this._zoomArea = el.dataset.area;
        this._render();
        this._applyPlanZoom(from);
      })
    );
    this.shadowRoot.querySelector('.pz-back')?.addEventListener('click', () => {
      const svg = this.shadowRoot.querySelector('.pw .plan');
      const from = this._planViewBox();
      this._zoomArea = null;
      this.shadowRoot.querySelector('.pz-back')?.remove();
      if (svg && from) this._animatePlanViewBox(svg, from, svg.dataset.vb0.split(' ').map(Number));
    });
    this.shadowRoot.querySelectorAll('.plan .dev').forEach(el =>
      el.addEventListener('click', ev => {
        ev.stopPropagation();
        this._selectedArea = el.dataset.area;
        this._moreInfo(el.dataset.entity);
        this._render();
      })
    );
    // Sensor pill (A5): HA more-info dialog of its own entity
    this.shadowRoot.querySelectorAll('.plan .sens').forEach(el =>
      el.addEventListener('click', ev => { ev.stopPropagation(); this._moreInfo(el.dataset.entity); })
    );
    this._applyPlanZoom();   // keep the room zoom across re-renders (entity updates)

    // Device cards and sensor chips:
    //   data-action="toggle"    → toggle (light, plug …)
    //   data-action="more-info" → HA more-info dialog (thermostat, TV, sensor …)
    //   no data-action          → old YAML light card: toggle
    this.shadowRoot.querySelectorAll('.rc[data-entity], .sc[data-entity]').forEach(el =>
      el.addEventListener('click', () => {
        if (el.dataset.action === 'more-info') this._moreInfo(el.dataset.entity);
        else this._toggle(el.dataset.entity);
      })
    );

    // All Lights button: turn off all lights that are on
    this.shadowRoot.querySelector('.all-lights')?.addEventListener('click', () => {
      if (!this._hass) return;
      Object.keys(this._hass.states)
        .filter(id => id.startsWith('light.') && this._hass.states[id].state === 'on')
        .forEach(id => this._hass.callService('light', 'turn_off', { entity_id: id }));
    });

    // Quick bar widgets: a tap opens the more-info popup
    this.shadowRoot.querySelectorAll('.qi:not(.all-lights)').forEach(el => {
      if (el.dataset.entity) {
        el.addEventListener('click', () => this._moreInfo(el.dataset.entity));
      }
    });

    // Open/close the weather popup (it survives re-renders, see _wxMountPopup)
    const openWxPopup = () => {
      if (this._wxOpen) { this._wxClosePopup(); return; }
      this._wxOpen = true;
      this._wxScroll = 0;
      this._wxMountPopup(sky);
    };
    if (this._wxOpen) this._wxMountPopup(sky);   // re-render wiped the popup: put it back
    this.shadowRoot.getElementById('wx-sb')?.addEventListener('click', openWxPopup);

    // Public transport popup (survives re-renders and closes itself, see _trMountPopup)
    this.shadowRoot.getElementById('transport-card')?.addEventListener('click', () => {
      if (this._trOpen) { this._trClosePopup(); return; }
      this._trOpen = true;
      this._trScroll = 0;
      this._trMountPopup();
    });
    if (this._trOpen) this._trMountPopup();   // re-render wiped the popup: put it back
    this.shadowRoot.getElementById('wx-pill')?.addEventListener('click', openWxPopup);

    // Internet card (sidebar or bottom bar): details popup
    this.shadowRoot.querySelectorAll('.net-card').forEach(el =>
      el.addEventListener('click', () => this._openNet()));

    // Shopping list card (sidebar or bottom bar)
    this.shadowRoot.querySelectorAll('.shop-card').forEach(el =>
      el.addEventListener('click', () => this._openShopping()));

    // Calendar card (sidebar or bottom bar): popup survives re-renders (remounted)
    this.shadowRoot.querySelectorAll('.cal-card').forEach(el =>
      el.addEventListener('click', () => this._calTogglePopup()));
    if (this._calPopOpen) this._calMountPopup();

    // Electricity card (bottom bar): popup survives re-renders (remounted with fresh data)
    this.shadowRoot.querySelectorAll('.en-card').forEach(el =>
      el.addEventListener('click', () => this._enTogglePopup()));
    if (this._enOpen) this._enMountPopup();

    // Kiosk toggle button: a tap shows/hides the HA bars
    this.shadowRoot.getElementById('ds-kiosk-toggle')?.addEventListener('click', () => {
      this._toggleKiosk();
    });

    // Admin Panel gear
    this.shadowRoot.getElementById('ds-admin-btn')?.addEventListener('click', () => this._openAdmin());
    // If the config changes while the panel is open (e.g. after a save) the main screen was redrawn → put the panel back.
    // If the card was re-created, the panel state is restored from the browser session.
    this._adminRestore();
    if (this._adminOpen) this._mountAdmin();

    // Clock update every 10 seconds (without rewriting the DOM)
    if (this._ticker) clearInterval(this._ticker);
    this._ticker = setInterval(() => {
      const t = this.shadowRoot.getElementById('ds-t');
      const d = this.shadowRoot.getElementById('ds-d');
      if (t) t.textContent = this._now();
      if (d) d.textContent = this._dateStr() + this._locationSuffix();
    }, 10000);
  }

  // ── Card layout (work package 03.00) ──────────────────────────────

  /** All cards of this dashboard: registered modules + one card per quick_bar YAML item */
  _cards() {
    const qb = this._config?.quick_bar || [];
    if (this._qbSrc !== qb) {
      this._qbSrc = qb;
      this._qbCards = {};
      for (const q of qb) if (q?.entity) { const c = dsQuickCard(q); this._qbCards[c.id] = c; }
    }
    return Object.assign({}, DS_CARDS, this._qbCards);
  }

  /** Display name of a card */
  _cardName(c) { return c.label || this._t(c.name); }

  /** Layout without an admin setting: sidebar default + quick_bar items, All Lights, Security in B1–B5 */
  _layoutDefault() {
    this._cards();
    // The internet card (03.07) takes the place of the old FRITZ!Box download quick_bar item
    const netQuick = 'quick.' + dsNetEid(this, 'download_throughput');
    const bb = [...Object.keys(this._qbCards).map(id => (id === netQuick ? 'internet' : id)), 'lights', 'security']
      .slice(0, DS_SLOTS.bb.length);
    return Object.assign({}, DS_LAYOUT_DEFAULT, Object.fromEntries(bb.map((id, i) => [DS_SLOTS.bb[i], id])));
  }

  /**
   * Effective slot assignment { slot: card id }. Uses `admin.layout` if saved, else DS_LAYOUT_DEFAULT.
   * Unknown cards, cards in a zone they do not fit and repeated cards are dropped.
   */
  _cardLayout(raw = this._adminCfg().layout) {
    const cards = this._cards();
    const src = raw && typeof raw === 'object' ? raw : this._layoutDefault();
    const out = {}, used = new Set();
    for (const [zone, slots] of Object.entries(DS_SLOTS)) {
      for (const slot of slots) {
        const id = src[slot];
        const card = id && cards[id];
        if (!card || !card.zones.includes(zone) || used.has(id)) continue;
        out[slot] = id;
        used.add(id);
      }
    }
    return out;
  }

  /** HTML of all filled slots of a zone, in slot order; a failing card only blanks its own slot */
  _zoneHtml(zone, ctx = {}) {
    const layout = this._cardLayout();
    const cards = this._cards();
    return DS_SLOTS[zone].map(slot => {
      const card = cards[layout[slot]];
      if (!card) return '';
      try {
        return card.render(this, Object.assign({ slot, zone }, ctx)) || '';
      } catch (e) {
        console.warn(`[deep-space] card "${card.id}" in ${slot} failed`, e);
        return '';
      }
    }).join('');
  }

  /** Placeholder number shown to the admin: S1–S5 → 1–5, B1–B5 → 6–10 */
  _slotNum(slot) { return [...DS_SLOTS.sb, ...DS_SLOTS.bb].indexOf(slot) + 1; }

  /** Slots whose card differs between the saved layout and the draft */
  _layoutDiff() {
    if (this._adminLayoutDraft === undefined) return [];
    const a = this._cardLayout(), b = this._cardLayout(this._adminLayoutDraft);
    return [...DS_SLOTS.sb, ...DS_SLOTS.bb].filter(s => (a[s] || null) !== (b[s] || null));
  }

  /** Sets the layout draft; a draft equal to the saved layout is dropped */
  _layoutSet(lay) {
    this._adminLayoutDraft = this._cardLayout(lay);
    if (!this._layoutDiff().length) this._adminLayoutDraft = undefined;
  }

  /** Admin tab "Card Layout": screen drawing with placeholders (left) and the card list (right) */
  _layoutTabHtml() {
    const saved = this._cardLayout();
    const lay = this._adminLayoutDraft !== undefined ? this._cardLayout(this._adminLayoutDraft) : saved;
    const cards = this._cards();
    const sel = cards[this._adminCardSel] || null;
    const where = {};
    for (const [slot, id] of Object.entries(lay)) where[id] = slot;
    const fixed = label => `<div class="mm-box">${label}</div>`;
    const slotBox = (zone, slot) => {
      const card = cards[lay[slot]];
      const soon = !Object.values(cards).some(c => c.zones.includes(zone));
      const fits = !sel || sel.zones.includes(zone);
      const cls = ['mm-box', 'cl-slot', card ? 'full' : 'mm-ph',
        (saved[slot] || null) !== (lay[slot] || null) ? 'dirty' : '',
        sel && fits && !soon ? 'target' : '', sel && !fits ? 'nofit' : '',
        card && sel && card.id === sel.id ? 'act' : ''].filter(Boolean).join(' ');
      const tip = soon ? this._t('cl.bbSoon') : sel && !fits ? this._t('cl.noFit') : '';
      return `<button class="${cls}" data-slot="${slot}" data-zone="${zone}" ${soon ? 'disabled' : ''} ${tip ? `title="${dsEsc(tip)}"` : ''}>
        <small>${this._t('cl.slot', { n: this._slotNum(slot) })}</small>
        ${card ? `<span class="cl-sn">${card.icon} ${dsEsc(this._cardName(card))}</span>
          <span class="cl-rm" data-rm="${slot}" role="button" title="${this._t('cl.remove')}">✕</span>` : ''}
      </button>`;
    };
    const thumb = c => {
      let h = '';
      try { h = c.thumb ? c.thumb(this) : ''; } catch (e) { h = ''; }
      return h || `<div class="cl-t0">${c.icon}</div>`;
    };
    // Card list grouped by zone: sidebar cards first, then bottom bar cards
    const order = c => DS_SLOTS.sb.length * (c.zones.includes('sb') ? 0 : 1);
    const list = Object.values(cards).sort((a, b) => order(a) - order(b)).map(c => `
      <button class="cl-card ${sel && sel.id === c.id ? 'act' : ''}" data-card="${dsEsc(c.id)}">
        <div class="cl-th">${thumb(c)}</div>
        <div class="cl-ci">
          <b>${c.icon} ${dsEsc(this._cardName(c))}</b>
          <small>${c.zones.map(z => this._t('cl.zone.' + z)).join(' · ')}</small>
          <small class="${where[c.id] ? 'on' : ''}">${where[c.id]
            ? this._t('cl.placed', { slot: this._t('cl.slot', { n: this._slotNum(where[c.id]) }) }) : this._t('cl.unplaced')}</small>
        </div>
      </button>`).join('');
    return `
      <div class="cl">
        <div class="cl-draw">
          <div class="adm-pt"><span class="adm-cap">${this._t('cl.drawing')}</span>
            <button class="adm-x cl-def" id="cl-default">${this._t('cl.default')}</button></div>
          <div class="mm">
            <div class="mm-tb">${fixed(this._t('mm.time'))}${fixed(this._t('mm.floors'))}${fixed(this._t('mm.persons'))}</div>
            <div class="mm-sb">${DS_SLOTS.sb.map(s => slotBox('sb', s)).join('')}</div>
            <div class="mm-mn">${fixed(this._viewList().map(v => this._t('view.' + v[0])).join(' / '))}${fixed(this._t('mm.room'))}</div>
            <div class="mm-bb">${DS_SLOTS.bb.map(s => slotBox('bb', s)).join('')}${fixed('K')}${fixed('⚙')}</div>
          </div>
          <div class="mm-leg"><span class="mm-box">${this._t('mm.existing')}</span><span class="mm-box mm-ph">${this._t('mm.placeholder')}</span></div>
          <div class="adm-note">${this._t('cl.hint')}</div>
        </div>
        <div class="cl-side">
          ${sel?.settings ? `<div class="cl-set" data-card="${dsEsc(sel.id)}">
            <div class="adm-cap">${sel.icon} ${dsEsc(this._cardName(sel))} · ${this._t('cl.settings')}</div>
            ${(() => { try { return sel.settings.html(this); } catch (e) { console.warn(e); return ''; } })()}
          </div>` : ''}
          <div class="adm-cap">${this._t('cl.cards')}</div>
          <div class="cl-list">${list}</div>
        </div>
      </div>`;
  }

  /** Card Layout tab events: pick a card → tap a placeholder; tap a filled placeholder to pick its card; ✕ removes */
  _bindLayoutTab(el, redraw) {
    const cur = () => this._adminLayoutDraft !== undefined ? this._cardLayout(this._adminLayoutDraft) : this._cardLayout();
    el.querySelectorAll('.cl-card').forEach(b => b.addEventListener('click', () => {
      this._adminCardSel = b.dataset.card === this._adminCardSel ? null : b.dataset.card;
      redraw();
    }));
    el.querySelectorAll('.cl-slot').forEach(b => b.addEventListener('click', ev => {
      const slot = b.dataset.slot;
      const lay = cur();
      if (ev.target.closest('.cl-rm')) {
        delete lay[slot];
        this._adminCardSel = null;
        this._layoutSet(lay);
        return redraw();
      }
      const card = this._cards()[this._adminCardSel];
      if (!card) {
        // Nothing selected: pick the card in this slot (to move it)
        if (lay[slot]) { this._adminCardSel = lay[slot]; redraw(); }
        return;
      }
      if (!card.zones.includes(b.dataset.zone)) return;
      // One card, one slot: leave the old slot; a card already in the target slot becomes unplaced
      for (const [s, id] of Object.entries(lay)) if (id === card.id) delete lay[s];
      lay[slot] = card.id;
      this._adminCardSel = null;
      this._layoutSet(lay);
      redraw();
    }));
    el.querySelector('#cl-default')?.addEventListener('click', () => {
      this._adminCardSel = null;
      this._layoutSet(this._layoutDefault());
      redraw();
    });
    const setCard = this._cards()[this._adminCardSel];
    const setEl = el.querySelector('.cl-set');
    if (setCard?.settings && setEl) {
      try { setCard.settings.bind(this, setEl, redraw); } catch (e) { console.warn('[deep-space] card settings', e); }
    }
  }

  // ── Admin Panel (Requirement 10) ───────────────────────────────────
  // Opens only in an admin session. Settings live in the `admin:` block of the card config
  // and are written to the dashboard config (lovelace/config/save); the tablet only reads them.


  /** Effective settings of a card: defaults < saved admin.cards.<id> < unsaved draft (null = unset) */
  _cardCfg(id) {
    const out = Object.assign({}, DS_CARDS[id]?.defaults, this._adminCfg().cards?.[id], this._adminCardsDraft?.[id]);
    Object.keys(out).forEach(k => { if (out[k] === null) delete out[k]; });
    return out;
  }

  /** Saved (live) settings of a card, without the draft; used by the dashboard itself */
  _cardSaved(id) { return Object.assign({}, DS_CARDS[id]?.defaults, this._adminCfg().cards?.[id]); }

  /** Puts fields into the card settings draft; a field equal to the saved value leaves the draft */
  _cardCfgSet(id, patch) {
    const saved = this._adminCfg().cards?.[id] || {};
    const d = Object.assign({}, this._adminCardsDraft?.[id], patch);
    for (const k of Object.keys(d)) {
      if (JSON.stringify(d[k] ?? null) === JSON.stringify(saved[k] ?? null)) delete d[k];
    }
    const next = Object.assign({}, this._adminCardsDraft);
    if (Object.keys(d).length) next[id] = d; else delete next[id];
    this._adminCardsDraft = next;
  }

  // ── Calendar card (03.04) ──────────────────────────────────────

  /** All calendar entities in HA, sorted by name */
  _calAll() {
    return Object.keys(this._hass?.states || {}).filter(e => e.startsWith('calendar.'))
      .sort((a, b) => this._calName(a).localeCompare(this._calName(b)));
  }

  _calName(eid) { return this._hass?.states?.[eid]?.attributes?.friendly_name || eid; }

  /** Calendars shown (settings `entities`, unset = all), only existing ones; cfg = saved or draft settings */
  _calEntities(cfg = this._cardSaved('calendar')) {
    const all = this._calAll();
    return Array.isArray(cfg.entities) ? cfg.entities.filter(e => all.includes(e)) : all;
  }

  _calDays() {
    const d = parseInt(this._cardSaved('calendar').days, 10);
    return DS_CAL_DAYS.includes(d) ? d : 7;
  }

  /** Colour of a calendar (stable by its position among all calendars) */
  _calColor(eid) { return DS_CAL_COLORS[Math.max(0, this._calAll().indexOf(eid)) % DS_CAL_COLORS.length]; }

  /** Starts the loader (called from set hass); reloads when the shown calendars / days change */
  _calInit() {
    if (!this._hass?.callApi) return;
    const key = this._calEntities().join(',') + '|' + this._calDays();
    if (!this._calTimer) this._calTimer = setInterval(() => this._calLoad(), DS_CAL_REFRESH_MS);
    if (key !== this._calKey) { this._calKey = key; this._calLoad(); }
  }

  /** Days loaded: the setting, but at least a week (the Week grid always needs 7 days) */
  _calLoadDays() { return Math.max(this._calDays(), 7); }

  /** Fetches the events of all shown calendars from today 00:00 for _calLoadDays() days */
  async _calLoad() {
    const ids = this._calEntities();
    const days = this._calLoadDays();
    const seq = (this._calSeq = (this._calSeq || 0) + 1);
    if (!ids.length) { this._cal = { events: [], at: Date.now(), err: null }; return; }
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(start); end.setDate(end.getDate() + days);
    const q = `?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
    const res = await Promise.all(ids.map(eid => this._hass.callApi('GET', `calendars/${eid}${q}`)
      .then(list => ({ eid, list }), err => ({ eid, err }))));
    if (seq !== this._calSeq) return;   // a newer load started meanwhile
    const events = [];
    let err = null;
    for (const r of res) {
      if (r.err) { err = r.err?.message || String(r.err); console.warn('DeepSpace: calendar could not be loaded', r.eid, r.err); continue; }
      for (const e of r.list || []) {
        const allDay = !e.start?.dateTime;
        const st = allDay ? dsCalDate(e.start?.date) : new Date(e.start.dateTime);
        const en = allDay ? dsCalDate(e.end?.date) : new Date(e.end?.dateTime || e.start.dateTime);
        if (!st || isNaN(st)) continue;
        const who = this._calWho(e.summary || '—');
        events.push({ eid: r.eid, summary: e.summary || '—', title: who.title, who: who.p,
          location: e.location || '', allDay, start: st, end: en || st });
      }
    }
    events.sort((a, b) => a.start - b.start || (b.allDay - a.allDay) || a.summary.localeCompare(b.summary));
    this._cal = { events, at: Date.now(), err: events.length ? null : err };
    if (this._calPopOpen && this._calPopEl?.isConnected) this._calMountPopup();
    if (!this._adminOpen && !this._dragging) this._render(); else this._renderPending = true;
  }

  /**
   * People for the initials badge: the YAML `persons` list (name + colour, same as the topbar avatars),
   * else HA person entities. Longest name first, so "Ann Marie" wins over "Ann".
   */
  _calPeople() {
    const src = Array.isArray(this._config?.persons) && this._config.persons.length
      ? this._config.persons.map(p => ({ name: p.name || this._hass?.states?.[p.entity]?.attributes?.friendly_name, color: p.color }))
      : Object.keys(this._hass?.states || {}).filter(e => e.startsWith('person.'))
        .map(e => ({ name: this._hass.states[e].attributes?.friendly_name }));
    const key = JSON.stringify(src);
    if (this._calPplKey !== key) {
      this._calPplKey = key;
      this._calPpl = src.filter(p => p.name && String(p.name).trim().length > 1)
        .map((p, i) => {
          const name = String(p.name).trim();
          const ini = name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toLocaleUpperCase(this._locale());
          return { name, ini, color: p.color || DS_CAL_COLORS[i % DS_CAL_COLORS.length] };
        })
        .sort((a, b) => b.name.length - a.name.length);
    }
    return this._calPpl;
  }

  /**
   * Who an event belongs to. HA's calendar API has no organizer/creator, so the title prefix is used:
   * "Alex - Book club" / "Sam dentist" → { p: Alex, title: "Book club" / "dentist" }. No match → p = null.
   */
  _calWho(summary) {
    const s = String(summary || '').trim();
    const low = s.toLocaleLowerCase(this._locale());
    for (const p of this._calPeople()) {
      const n = p.name.toLocaleLowerCase(this._locale());
      if (!low.startsWith(n)) continue;
      const rest = s.slice(p.name.length);
      if (rest && !/^[\s\-–—:,/|]/.test(rest)) continue;   // "Samantha" is not "Sam"
      const title = rest.replace(/^[\s\-–—:,/|]+/, '').trim();
      return { p, title: title || s };
    }
    return { p: null, title: s };
  }

  /** Initials badge of an event (empty if no person matched) */
  _calBadge(e) {
    return e.who ? `<span class="cal-av" style="background:${e.who.color}" title="${dsEsc(e.who.name)}">${dsEsc(e.who.ini)}</span>` : '';
  }

  /** Popup view: 'list' or a grid of 1 / 3 / 7 days ('d1' | 'd3' | 'd7'), remembered per device */
  _calViewGet() {
    if (!this._calViewMode) {
      let v = null;
      try { v = localStorage.getItem('ds-cal-view'); } catch (e) { /* storage unavailable */ }
      if (v === 'grid') v = 'd7';   // v1.6.0 stored a single "grid" (= week)
      this._calViewMode = DS_CAL_VIEWS[v] ? v : 'list';
    }
    return this._calViewMode;
  }

  /** Number of grid days of the current view (0 = list) */
  _calSpan() { return DS_CAL_VIEWS[this._calViewGet()] || 0; }

  _calViewSet(v) {
    this._calViewMode = v;
    this._calOff = 0;
    try { localStorage.setItem('ds-cal-view', v); } catch (e) { /* storage unavailable */ }
  }

  /** Grid day offset from today, kept inside the loaded range */
  _calGridOff() {
    const max = Math.max(0, this._calLoadDays() - this._calSpan());
    return Math.min(Math.max(0, this._calOff || 0), max);
  }

  /**
   * Day grid (like a calendar app's day / 3-day / week view): day columns, hour rows, all-day strip on top.
   * Shows _calSpan() days from today + offset (‹ › page by that many days); overlapping events cascade.
   */
  _calGridHtml() {
    const n = this._calSpan() || 7;
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() + this._calGridOff());
    const cols = [...Array(n)].map((_, i) => { const d = new Date(d0); d.setDate(d.getDate() + i); return d; });
    const evs = this._cal?.events || [];
    const loc = this._locale();
    const hm = d => d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
    // Timed event parts per day column (an event over midnight is split), in minutes since the day start
    const parts = cols.map(d => {
      const a = d.getTime(), b = a + 864e5;
      return evs.filter(e => !e.allDay && e.start < b && e.end > a).map(e => ({
        e, s: Math.max(0, (e.start - a) / 6e4), m: Math.min(1440, (Math.max(e.end, e.start.getTime() + 15 * 6e4) - a) / 6e4),
      }));
    });
    const all = parts.flat();
    const h0 = Math.max(0, Math.min(8, ...all.map(x => Math.floor(x.s / 60))));
    const h1 = Math.min(24, Math.max(20, ...all.map(x => Math.ceil(x.m / 60))));
    const span = (h1 - h0) * 60;
    const pct = v => ((v - h0 * 60) / span * 100).toFixed(3);
    // Lanes: overlapping events sit side by side
    const lanes = list => {
      list.sort((x, y) => x.s - y.s || y.m - x.m);
      const out = []; let cl = [], clEnd = -1, ends = [];
      const flush = () => { const k = Math.max(...cl.map(x => x.lane)) + 1; cl.forEach(x => { x.k = k; }); out.push(...cl); cl = []; ends = []; clEnd = -1; };
      for (const x of list) {
        if (cl.length && x.s >= clEnd) flush();
        let i = ends.findIndex(t => t <= x.s);
        if (i < 0) { i = ends.length; ends.push(0); }
        ends[i] = x.m; x.lane = i; cl.push(x); clEnd = Math.max(clEnd, x.m);
      }
      if (cl.length) flush();
      return out;
    };
    const tpl = `grid-template-columns:42px repeat(${n}, minmax(0, 1fr))`;
    const todayKey = dsDayKey(new Date());
    const head = cols.map(d => `<div class="cg-dh ${dsDayKey(d) === todayKey ? 'td' : ''}">
      <small>${dsEsc(d.toLocaleDateString(loc, { weekday: 'short' }))}</small><b>${d.getDate()}</b></div>`).join('');
    const allDay = cols.map(d => {
      const a = d.getTime();
      return `<div class="cg-adc">${evs.filter(e => e.allDay && e.start.getTime() <= a && e.end.getTime() > a).map(e => {
        const c = e.who?.color || this._calColor(e.eid);
        return `<div class="cg-chip" style="background:${dsAlpha(c, 0.35)};border-left-color:${c}" title="${dsEsc(e.summary)}">${this._calBadge(e)}<span>${dsEsc(e.title)}</span></div>`;
      }).join('')}</div>`;
    }).join('');
    const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    const lineBg = `background-image:linear-gradient(rgba(var(--ds-fg-rgb),.07) 1px, transparent 1px);background-size:100% calc(100% / ${h1 - h0})`;
    const body = cols.map((d, i) => {
      const blocks = lanes(parts[i]).map(x => {
        const c = x.e.who?.color || this._calColor(x.e.eid);
        // Cascade like a calendar app: each lane starts further right but is wider than its share and
        // overlaps the next one (opaque background, later lanes on top), so narrow columns stay readable
        const w = 100 / x.k;
        const left = x.lane * w;
        const width = x.lane === x.k - 1 ? w : Math.min(100 - left, w * 1.7);
        return `<div class="cg-ev" title="${dsEsc(x.e.summary)} · ${dsEsc(this._calRange(x.e))}"
          style="top:${pct(x.s)}%;height:${(((x.m - x.s) / span) * 100).toFixed(3)}%;left:${left.toFixed(3)}%;width:calc(${width.toFixed(3)}% - 2px);z-index:${x.lane + 1};background:${dsMix(c, '#1a0638', 0.38)};border-left-color:${c}">
          <div class="cg-et">${this._calBadge(x.e)}<b>${dsEsc(x.e.title)}</b></div><small>${dsEsc(hm(x.e.start))}–${dsEsc(hm(x.e.end))}</small></div>`;
      }).join('');
      const nowLine = dsDayKey(d) === todayKey && nowMin >= h0 * 60 && nowMin <= h1 * 60 ? `<i class="cg-now" style="top:${pct(nowMin)}%"></i>` : '';
      return `<div class="cg-col" style="${lineBg}">${blocks}${nowLine}</div>`;
    }).join('');
    const axis = [...Array(h1 - h0)].map((_, i) => `<span style="top:${(i / (h1 - h0) * 100).toFixed(3)}%">${String(h0 + i).padStart(2, '0')}:00</span>`).join('');
    return `<div class="cg">
      <div class="cg-hd" style="${tpl}"><div></div>${head}</div>
      <div class="cg-ad" style="${tpl}"><div class="cg-axl">${this._t('cal.allDay')}</div>${allDay}</div>
      <div class="cg-body"><div class="cg-cv" style="${tpl};min-height:${(h1 - h0) * 34}px">
        <div class="cg-ax">${axis}</div>${body}</div></div>
    </div>`;
  }

  /** Events not yet over (an event that runs now stays) within the `days` setting, in time order */
  _calEvents() {
    const now = Date.now();
    const lim = new Date(); lim.setHours(0, 0, 0, 0); lim.setDate(lim.getDate() + this._calDays());
    return (this._cal?.events || []).filter(e => e.start < lim
      && (e.end > now || (e.allDay && dsDayKey(e.start) === dsDayKey(new Date()))));
  }

  /** "Today" / "Tomorrow" / "Fri 21 Nov" */
  _calDayLabel(d) {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - t) / 864e5);
    if (diff <= 0) return this._t('cal.today');
    if (diff === 1) return this._t('cal.tomorrow');
    return d.toLocaleDateString(this._locale(), { weekday: 'short', day: 'numeric', month: 'short' });
  }

  /** "14:00" or "All day" */
  _calTime(e) {
    if (e.allDay) return this._t('cal.allDay');
    return e.start.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit' });
  }

  /** "14:00–15:30" (popup) */
  _calRange(e) {
    if (e.allDay) return this._t('cal.allDay');
    const f = d => d.toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit' });
    return e.end > e.start ? `${f(e.start)}–${f(e.end)}` : f(e.start);
  }

  /** Events grouped by day: [{ key, label, events }]; an event that started earlier shows under today */
  _calGroups(events) {
    const today = dsDayKey(new Date());
    const groups = [];
    for (const e of events) {
      let key = dsDayKey(e.start);
      if (key < today) key = today;
      let g = groups[groups.length - 1];
      if (!g || g.key !== key) {
        const [y, m, d] = key.split('-').map(Number);
        groups.push(g = { key, label: this._calDayLabel(new Date(y, m - 1, d)), events: [] });
      }
      g.events.push(e);
    }
    return groups;
  }

  /** Sidebar card: next events grouped by day (max 5 rows) */
  _calSidebarHtml() {
    const head = `<div class="lbl cal-head"><span>📅 ${this._t('card.calendar')}</span></div>`;
    if (!this._calEntities().length) return `<div class="lc cal-card">${head}<div class="cal-hint">${this._t('cal.missing')}</div></div>`;
    if (!this._cal) return `<div class="lc cal-card">${head}<div class="cal-hint">${this._t('cal.loading')}</div></div>`;
    const ev = this._calEvents();
    const MAX = 5;
    let body;
    if (!ev.length) body = `<div class="cal-hint">${this._cal.err ? this._t('cal.error') : this._t('cal.none', { n: this._calDays() })}</div>`;
    else {
      body = this._calGroups(ev.slice(0, MAX)).map(g => `<div class="cal-day">${dsEsc(g.label)}</div>${g.events.map(e => `
        <div class="cal-row"><i style="background:${this._calColor(e.eid)}"></i>
          <span class="cal-tm">${dsEsc(this._calTime(e))}</span>${this._calBadge(e)}<span class="cal-sm">${dsEsc(e.title)}</span></div>`).join('')}`).join('');
      if (ev.length > MAX) body += `<div class="cal-more">${this._t('cal.more', { n: ev.length - MAX })}</div>`;
    }
    return `<div class="lc cal-card">${head}${body}</div>`;
  }

  /** Bottom bar box: next event "Today 14:00 · Dentist" */
  _calBarHtml() {
    const e = this._calEvents()[0];
    const val = !this._calEntities().length ? '—'
      : e ? `${dsEsc(this._calDayLabel(e.start < new Date() ? new Date() : e.start))} ${dsEsc(this._calTime(e))} · ${e.who ? dsEsc(e.who.ini) + ' · ' : ''}${dsEsc(e.title)}`
        : this._t('cal.none', { n: this._calDays() });
    return dsQiHtml('📅 ' + this._t('card.calendar'), `<span class="cal-qv">${val}</span>`, 'blue').replace('class="qi"', 'class="qi cal-card"');
  }

  _calTogglePopup() {
    if (this._calPopOpen) return this._calClosePopup();
    this._calPopOpen = true;
    this._calMountPopup();
    if (!this._cal || Date.now() - (this._cal.at || 0) > 60e3) this._calLoad();
  }

  _calClosePopup() {
    this._calPopOpen = false;
    clearTimeout(this._calPopTimer);
    this._calPopEl?.remove();
    this._calPopEl = null;
  }

  /** Popup: all events of the shown days; closes itself after a minute without touches */
  _calMountPopup() {
    const old = this._calPopEl;
    const scroll = old?.querySelector('.cal-pop')?.scrollTop || 0;
    const gScroll = old?.querySelector('.cg-body')?.scrollTop;
    old?.remove();
    const view = this._calViewGet();
    const span = this._calSpan();
    const grid = span > 0;
    const days = this._calDays();
    const off = this._calGridOff();
    const maxOff = Math.max(0, this._calLoadDays() - span);
    const ev = this._calEvents();
    const hint = !this._calEntities().length ? this._t('cal.missing')
      : !this._cal ? this._t('cal.loading')
      : this._cal.err && !this._cal.events.length ? this._t('cal.error') : '';
    const body = hint ? `<div class="cal-hint">${hint}</div>`
      : grid ? this._calGridHtml()
      : !ev.length ? `<div class="cal-hint">${this._t('cal.none', { n: days })}</div>`
      : this._calGroups(ev).map(g => `<div class="cal-pday">${dsEsc(g.label)}</div>${g.events.map(e => `
          <div class="cal-prow"><i style="background:${e.who?.color || this._calColor(e.eid)}"></i>
            <div class="cal-ptm">${dsEsc(this._calRange(e))}</div>
            <div class="cal-pi"><b>${this._calBadge(e)}${dsEsc(e.title)}</b>
              <small>${dsEsc(this._calName(e.eid))}${e.location ? ' · ' + dsEsc(e.location) : ''}</small></div>
          </div>`).join('')}`).join('');
    // Subtitle: "Next 7 days" (list) or the shown date range (grid)
    let sub = this._t('cal.next', { n: days });
    if (grid) {
      const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() + off);
      const b = new Date(a); b.setDate(b.getDate() + span - 1);
      const f = d => d.toLocaleDateString(this._locale(), { day: 'numeric', month: 'short' });
      sub = a.getTime() === b.getTime() ? f(a) : `${f(a)} – ${f(b)}`;
    }
    const pager = grid && maxOff > 0 ? `<div class="cal-seg">
        <button class="cal-pg" data-pg="-1" ${off <= 0 ? 'disabled' : ''} aria-label="‹">‹</button>
        <button class="cal-pg" data-pg="1" ${off >= maxOff ? 'disabled' : ''} aria-label="›">›</button></div>` : '';
    const vbtn = (v, label) => `<button class="cal-vw ${view === v ? 'act' : ''}" data-view="${v}" role="tab">${label}</button>`;
    const tmp = document.createElement('div');
    tmp.innerHTML = `<div class="cal-ov" id="cal-overlay"><div class="cal-pop ${grid ? 'grid' : ''}">
      <div class="cal-ph"><div><div class="cal-pt">📅 ${this._t('card.calendar')}</div>
        <div class="cal-ps">${dsEsc(sub)}</div></div>
        <div class="cal-tools">${pager}
          <div class="cal-seg" role="tablist">
            ${vbtn('list', '☰ ' + this._t('cal.list'))}${vbtn('d1', this._t('cal.d1'))}${vbtn('d3', this._t('cal.d3'))}${vbtn('d7', this._t('cal.d7'))}
          </div>
          <button class="cal-x" id="cal-close" aria-label="Close">✕</button></div></div>
      ${body}</div></div>`;
    const ov = this._calPopEl = tmp.firstElementChild;
    this.shadowRoot.appendChild(ov);
    const pop = ov.querySelector('.cal-pop');
    pop.scrollTop = scroll;
    const gb = ov.querySelector('.cg-body');
    if (gb) {
      // First open: scroll to the earliest event of the shown week (or 08:00)
      if (gScroll !== undefined) gb.scrollTop = gScroll;
      else {
        const first = gb.querySelector('.cg-ev');
        const top = first ? Math.min(...[...gb.querySelectorAll('.cg-ev')].map(x => x.offsetTop)) : 0;
        gb.scrollTop = Math.max(0, top - 8);
      }
      gb.addEventListener('scroll', () => arm(), { passive: true });
    }
    ov.querySelectorAll('.cal-vw').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.view === this._calViewGet()) return;
      this._calViewSet(b.dataset.view);
      this._calPopEl.querySelector('.cal-pop').scrollTop = 0;
      this._calPopEl.querySelector('.cg-body')?.remove();
      this._calMountPopup();
    }));
    ov.querySelectorAll('.cal-pg').forEach(b => b.addEventListener('click', () => {
      this._calOff = Math.max(0, Math.min(maxOff, off + parseInt(b.dataset.pg, 10) * span));
      this._calPopEl.querySelector('.cg-body')?.remove();
      this._calMountPopup();
    }));
    const arm = () => { clearTimeout(this._calPopTimer); this._calPopTimer = setTimeout(() => this._calClosePopup(), 60e3); };
    arm();
    ['pointerdown', 'wheel', 'touchstart'].forEach(t => ov.addEventListener(t, arm, { passive: true }));
    pop.addEventListener('scroll', arm, { passive: true });
    ov.addEventListener('click', e => { if (e.target === ov) this._calClosePopup(); });
    ov.querySelector('#cal-close').addEventListener('click', () => this._calClosePopup());
  }

  /** Card Layout tab → calendar settings: calendars shown, days ahead, add an iCal link */
  _calSettingsHtml() {
    const cfg = this._cardCfg('calendar');
    const all = this._calAll();
    const shown = this._calEntities(cfg);
    const days = DS_CAL_DAYS.includes(parseInt(cfg.days, 10)) ? parseInt(cfg.days, 10) : 7;
    const cals = all.length ? all.map(eid => `<label class="cs-cb"><input type="checkbox" data-cal="${dsEsc(eid)}" ${shown.includes(eid) ? 'checked' : ''}>
        <i style="background:${this._calColor(eid)}"></i><span>${dsEsc(this._calName(eid))}</span><small>${dsEsc(eid)}</small></label>`).join('')
      : `<div class="adm-note">${this._t('cal.set.noCals')}</div>`;
    const msg = this._calAddMsg ? `<div class="cs-msg ${this._calAddMsg.ok ? 'ok' : 'bad'}">${dsEsc(this._calAddMsg.text)}</div>` : '';
    return `
      <div class="cs-sec">${this._t('cal.set.cals')}</div>${cals}
      <div class="cs-sec">${this._t('cal.set.days')}</div>
      <div class="cs-days">${DS_CAL_DAYS.map(d => `<button class="adm-x cs-d ${d === days ? 'act' : ''}" data-days="${d}">${d}</button>`).join('')}</div>
      <div class="cs-sec">${this._t('cal.set.add')}</div>
      <input class="cs-in" id="cs-name" type="text" autocomplete="off" placeholder="${this._t('cal.set.name')}">
      <input class="cs-in" id="cs-url" type="password" autocomplete="off" spellcheck="false" placeholder="${this._t('cal.set.url')}">
      <button class="adm-x cs-add" id="cs-add" ${this._calAdding ? 'disabled' : ''}>${this._calAdding ? this._t('cal.set.adding') : this._t('cal.set.addBtn')}</button>
      ${msg}
      <div class="adm-note">🔒 ${this._t('cal.set.note')}</div>`;
  }

  _calBindSettings(el, redraw) {
    el.querySelectorAll('input[data-cal]').forEach(cb => cb.addEventListener('change', () => {
      const sel = [...el.querySelectorAll('input[data-cal]')].filter(x => x.checked).map(x => x.dataset.cal);
      // All calendars ticked = "all" (unset), so calendars added later appear by themselves
      this._cardCfgSet('calendar', { entities: sel.length === this._calAll().length ? null : sel });
      redraw();
    }));
    el.querySelectorAll('.cs-d').forEach(b => b.addEventListener('click', () => {
      this._cardCfgSet('calendar', { days: parseInt(b.dataset.days, 10) });
      redraw();
    }));
    el.querySelector('#cs-add')?.addEventListener('click', async () => {
      const name = el.querySelector('#cs-name').value.trim();
      const urlEl = el.querySelector('#cs-url');
      const url = urlEl.value.trim();
      if (!name || !url) { this._calAddMsg = { ok: false, text: this._t('cal.set.needUrl') }; return redraw(); }
      urlEl.value = '';   // the secret link is not kept anywhere in the card
      this._calAdding = true; this._calAddMsg = null; redraw();
      try {
        const eid = await this._calAddIcs(name, url);
        // The new entity reaches hass.states a moment after the registry entry: wait for it (max ~5 s)
        for (let i = 0; eid && !this._hass?.states?.[eid] && i < 20; i++) await new Promise(r => setTimeout(r, 250));
        const cfg = this._cardCfg('calendar');
        if (Array.isArray(cfg.entities) && eid && !cfg.entities.includes(eid)) this._cardCfgSet('calendar', { entities: [...cfg.entities, eid] });
        this._calAddMsg = { ok: true, text: this._t('cal.set.added', { e: eid ? `${this._calName(eid)} (${eid})` : name }) };
      } catch (e) {
        const code = e?.code || e?.message || String(e);
        const key = 'cal.err.' + code;
        this._calAddMsg = { ok: false, text: this._t('cal.set.failed', { err: this._t(key) !== key ? this._t(key) : code }) };
      }
      this._calAdding = false;
      redraw();
    });
  }

  /**
   * Adds an iCal link as a HA "Remote Calendar" config entry (admin only). The link goes only to HA's
   * config flow; the card neither stores nor logs it. Returns the new calendar entity id (or null).
   */
  async _calAddIcs(name, url) {
    const hass = this._hass;
    const flow = await hass.callApi('POST', 'config/config_entries/flow', { handler: 'remote_calendar', show_advanced_options: false });
    const fail = code => Object.assign(new Error(code), { code });
    if (flow?.type === 'abort') throw fail(flow.reason || 'abort');
    // Fill the form by field name (calendar_name / url; other fields keep their defaults)
    const data = {};
    for (const f of flow?.data_schema || []) {
      if (/url/i.test(f.name)) data[f.name] = url;
      else if (/name/i.test(f.name)) data[f.name] = name;
    }
    if (!Object.keys(data).length) Object.assign(data, { calendar_name: name, url });
    const res = await hass.callApi('POST', `config/config_entries/flow/${flow.flow_id}`, data);
    if (res?.type === 'create_entry') {
      const entry = res.result?.entry_id || res.result;
      // The entity is registered shortly after the entry: look it up a few times
      for (let i = 0; i < 6; i++) {
        try {
          const reg = await hass.callWS({ type: 'config/entity_registry/list' });
          const hit = (reg || []).find(r => r.config_entry_id === entry && r.entity_id?.startsWith('calendar.'));
          if (hit) return hit.entity_id;
        } catch (e) { break; }
        await new Promise(r => setTimeout(r, 1000));
      }
      return null;
    }
    // Form shown again = validation error: close the flow, report the error code
    if (res?.type === 'form') {
      hass.callApi('DELETE', `config/config_entries/flow/${flow.flow_id}`).catch(() => {});
      throw fail(Object.values(res.errors || {})[0] || 'unknown');
    }
    throw fail(res?.reason || res?.type || 'unknown');
  }

  /** Saved admin settings (empty object if none) */
  _adminCfg() {
    const a = this._config?.admin || {};
    // Device Discovery approval saved but HA has not handed over the new config yet: the local copy applies
    return this._discKnown ? Object.assign({}, a, { known: this._discKnown }) : a;
  }

  _openAdmin() {
    if (this._hass?.user?.is_admin !== true) return;
    this._adminOpen = true;
    this._adminDraft = this._adminDraft || {};
    this._adminDevDraft = this._adminDevDraft || {};
    this._adminRoomDraft = this._adminRoomDraft || {};
    this._adminImgDraft = this._adminImgDraft || {};
    this._adminRemember();
    this._mountAdmin();
  }

  /** Number of unsaved changes (entity visibility + device icon/position + language + start floor/view + changed card slots) */
  _adminDirty() {
    return Object.keys(this._adminDraft || {}).length + Object.keys(this._adminDevDraft || {}).length
      + Object.keys(this._adminRoomDraft || {}).length
      + Object.values(this._adminImgDraft || {}).reduce((n, d) => n + Object.keys(d).length, 0)
      + (this._adminLangDraft !== undefined ? 1 : 0) + (this._adminStartDraft !== undefined ? 1 : 0)
      + (this._adminSaverDraft !== undefined ? 1 : 0)
      + this._layoutDiff().length
      + Object.keys(this._adminCardsDraft || {}).length;
  }

  _closeAdmin() {
    const n = this._adminDirty();
    if (n && !confirm(this._t('admin.confirmClose', { n }))) return;
    this._adminOpen = false;
    this._autoAsk = null;
    this._autoCfgs = null;
    this._adminDraft = {};
    this._adminDevDraft = {};
    this._adminRoomDraft = {};
    this._adminImgDraft = {};
    this._adminRoomVtx = null;
    this._adminLangDraft = undefined;
    this._adminStartDraft = undefined;
    this._adminSaverDraft = undefined;
    this._adminLayoutDraft = undefined;
    this._adminCardSel = null;
    this._adminSelDev = null;
    this._adminCardsDraft = {};
    this._adminPick = null;
    this._adminMsg = '';
    this._themeLst = null; this._themePrev = null; this._themeMsg = null;
    try { sessionStorage.removeItem('ds-admin'); } catch (e) { /* storage unavailable */ }
    this.shadowRoot.getElementById('ds-admin')?.remove();
    this._renderPending = false;
    this._render();
  }

  /**
   * Remembers the panel state in the browser session. If HA re-creates the card after
   * a save (or the page is reloaded), the panel reopens on the same tab/room.
   */
  _adminRemember(draft = this._adminDraft, devDraft = this._adminDevDraft, langDraft = this._adminLangDraft,
    layoutDraft = this._adminLayoutDraft, startDraft = this._adminStartDraft, roomDraft = this._adminRoomDraft,
    imgDraft = this._adminImgDraft, saverDraft = this._adminSaverDraft) {
    try {
      sessionStorage.setItem('ds-admin', JSON.stringify({
        tab: this._adminTab, area: this._adminArea || null, view: this._adminView || '2d', sel: this._adminSelDev || null,
        draft: draft || {}, devDraft: devDraft || {}, langDraft: langDraft ?? null,
        layoutDraft: layoutDraft ?? null, startDraft: startDraft ?? null, cardSel: this._adminCardSel || null,
        cardsDraft: this._adminCardsDraft || {}, roomDraft: roomDraft || {}, imgDraft: imgDraft || {}, mode: this._adminMode || 'dev',
        saverDraft: saverDraft ?? null,
      }));
    } catch (e) { /* storage unavailable */ }
  }

  _adminRestore() {
    if (this._adminOpen || this._hass?.user?.is_admin !== true) return;
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem('ds-admin') || 'null'); } catch (e) { /* storage unavailable */ }
    if (!s) return;
    this._adminTab = s.tab || 0;
    this._adminArea = s.area || null;
    this._adminView = s.view || '2d';
    this._adminSelDev = s.sel || null;
    this._adminDraft = s.draft || {};
    this._adminDevDraft = s.devDraft || {};
    this._adminLangDraft = s.langDraft ?? undefined;
    this._adminLayoutDraft = s.layoutDraft ?? undefined;
    this._adminStartDraft = s.startDraft ?? undefined;
    this._adminSaverDraft = s.saverDraft ?? undefined;
    this._adminCardSel = s.cardSel || null;
    this._adminCardsDraft = s.cardsDraft || {};
    this._adminRoomDraft = s.roomDraft || {};
    this._adminImgDraft = s.imgDraft || {};
    this._adminMode = s.mode || 'dev';
    this._adminOpen = true;
  }

  /** Writes fields into the device draft (icon / size); null = back to default */
  _adminDevSet(key, patch) {
    this._adminDevDraft[key] = Object.assign({}, this._adminDevDraft[key], patch);
  }

  /** Position of a device in one view (null = remove from the view) */
  _adminSetPos(key, view, p) {
    const d = this._adminDevDraft[key] = Object.assign({}, this._adminDevDraft[key]);
    d.pos = Object.assign({}, d.pos, { [view]: p });
  }

  /** Rounds a view coordinate: plan units to 2 decimals, render pixels to integers */
  _roundPos(p, u) {
    const k = u > 1 ? 100 : 1;
    return [Math.round(p[0] * k) / k, Math.round(p[1] * k) / k];
  }

  /** Changes visibility (true / false / null = automatic); going back to the saved value removes it from the draft */
  _adminSet(eid, show) {
    if (this._entPref(eid) === show) delete this._adminDraft[eid];
    else this._adminDraft[eid] = show;
  }

  /** Button cycle: Auto → Show → Hide → Auto */
  _adminNext(pref) { return pref === null ? true : pref === true ? false : null; }

  /** Merges the draft with the saved settings and writes them to the dashboard config */
  async _adminCommit() {
    const admin = JSON.parse(JSON.stringify(this._adminCfg()));
    admin.version = 1;
    admin.entities = admin.entities || {};
    for (const [eid, show] of Object.entries(this._adminDraft)) {
      if (show === null) {
        // Back to automatic: delete the show setting (and the entry if the entity has no other setting)
        const rest = Object.assign({}, admin.entities[eid]);
        delete rest.show;
        if (Object.keys(rest).length) admin.entities[eid] = rest; else delete admin.entities[eid];
      } else {
        admin.entities[eid] = Object.assign({}, admin.entities[eid], { show });
      }
    }
    // Devices: icon, size, position per view (null = delete)
    admin.devices = admin.devices || {};
    for (const [key, d] of Object.entries(this._adminDevDraft || {})) {
      const cur = Object.assign({}, admin.devices[key]);
      if ('icon' in d) { if (d.icon) cur.icon = d.icon; else delete cur.icon; }
      if ('size' in d) { if (d.size && d.size !== 1) cur.size = d.size; else delete cur.size; }
      if (d.pos) {
        cur.pos = Object.assign({}, cur.pos);
        for (const [v, p] of Object.entries(d.pos)) { if (p) cur.pos[v] = p; else delete cur.pos[v]; }
        if (!Object.keys(cur.pos).length) delete cur.pos;
      }
      if (Object.keys(cur).length) admin.devices[key] = cur; else delete admin.devices[key];
    }
    // Room boundaries per picture (admin.rooms.<area>.poly.<view>); null = back to the layout file (03.11)
    const roomDraft = this._adminRoomDraft || {};
    if (Object.keys(roomDraft).length) {
      admin.rooms = Object.assign({}, admin.rooms);
      for (const [id, views] of Object.entries(roomDraft)) {
        const cur = Object.assign({}, admin.rooms[id]);
        cur.poly = Object.assign({}, cur.poly);
        for (const [v, polys] of Object.entries(views)) { if (polys) cur.poly[v] = polys; else delete cur.poly[v]; }
        if (!Object.keys(cur.poly).length) delete cur.poly;
        if (Object.keys(cur).length) admin.rooms[id] = cur; else delete admin.rooms[id];
      }
      if (!Object.keys(admin.rooms).length) delete admin.rooms;
    }
    // Floor images uploaded to HA (admin.floors.<floor>.top / .iso); null = back to the layout file
    const imgDraft = this._adminImgDraft || {};
    if (Object.keys(imgDraft).length) {
      admin.floors = Object.assign({}, admin.floors);
      for (const [fid, views] of Object.entries(imgDraft)) {
        const cur = Object.assign({}, admin.floors[fid]);
        for (const [v, img] of Object.entries(views)) { if (img) cur[v] = img; else delete cur[v]; }
        if (Object.keys(cur).length) admin.floors[fid] = cur; else delete admin.floors[fid];
      }
      if (!Object.keys(admin.floors).length) delete admin.floors;
    }
    // UI language: 'auto' (or unset) = follow the HA user language
    const lang = this._adminLangDraft;
    if (lang !== undefined) { if (DS_LANGS[lang]) admin.language = lang; else delete admin.language; }
    // Start floor/view (admin.start): unset fields = automatic
    const start = this._adminStartDraft;
    if (start !== undefined) {
      const st = {};
      if (start.floor) st.floor = start.floor;
      if (DS_START_VIEWS.includes(start.view)) st.view = start.view;
      if (Object.keys(st).length) admin.start = st; else delete admin.start;
    }
    // Screen saver (admin.saver, T9): the whole settings object
    const saver = this._adminSaverDraft;
    if (saver !== undefined) admin.saver = saver;
    // Card layout: the whole (cleaned) slot map is stored; an empty map means "all slots empty"
    const layoutDraft = this._adminLayoutDraft;
    if (layoutDraft !== undefined) admin.layout = this._cardLayout(layoutDraft);
    // Card settings (admin.cards.<id>): draft fields merged over the saved ones; null deletes a field
    const cardsDraft = this._adminCardsDraft || {};
    if (Object.keys(cardsDraft).length) {
      admin.cards = Object.assign({}, admin.cards);
      for (const [id, patch] of Object.entries(cardsDraft)) {
        const cur = Object.assign({}, admin.cards[id], patch);
        Object.keys(cur).forEach(k => { if (cur[k] === null) delete cur[k]; });
        if (Object.keys(cur).length) admin.cards[id] = cur; else delete admin.cards[id];
      }
    }
    this._adminMsg = this._t('admin.saving');
    this._mountAdmin();
    // If the card is re-created after the save, the old draft must not come back
    this._adminRemember({}, {}, null, null, null, {}, {}, null);
    try {
      await this._adminSave(admin);
      this._adminDraft = {};
      this._adminDevDraft = {};
      this._adminRoomDraft = {};
      this._adminImgDraft = {};
      this._adminRoomVtx = null;
      // Keep the saved language / layout / room boundaries active until HA hands the card its new config
      if (lang !== undefined || start !== undefined || saver !== undefined || layoutDraft !== undefined || Object.keys(cardsDraft).length
        || Object.keys(roomDraft).length || Object.keys(imgDraft).length) {
        this._config = Object.assign({}, this._config, { admin });
      }
      this._adminCardsDraft = {};
      this._adminLangDraft = undefined;
      this._adminStartDraft = undefined;
      this._adminSaverDraft = undefined;
      this._adminLayoutDraft = undefined;
      this._adminCardSel = null;
      this._adminMsg = this._t('admin.saved');
    } catch (e) {
      this._adminRemember();
      this._adminMsg = this._t('admin.saveFailed', { err: e?.message || e });
      console.warn('DeepSpace: could not save the admin settings', e);
    }
    if (this._adminOpen) this._mountAdmin();
  }

  /** Floor tab: rooms on the left, devices and entities of the selected room on the right (Show/Hide) */
  _adminFloorHtml(floor) {
    if (!floor.areas.length) return `<div class="soon">${this._t('room.noRooms')}</div>`;
    const area = floor.areas.find(a => a.id === this._adminArea) || floor.areas[0];
    this._adminArea = area.id;
    const draft = this._adminDraft;

    // Group entities by device (entities without a device last)
    const groups = new Map();
    for (const e of area.allEntities) {
      const key = this._entDevice(e) || '_none';
      (groups.get(key) || groups.set(key, []).get(key)).push(e);
    }
    const keys = [...groups.keys()].sort((a, b) => (a === '_none') - (b === '_none'));

    const row = e => {
      const pref = this._entPref(e, draft);
      const st = this._hass.states[e];
      const [cls, label, tip] = pref === null
        ? ['auto', this._t('admin.vis.auto'), this._t('admin.vis.autoTip')]
        : pref ? ['on', this._t('admin.vis.show'), this._t('admin.vis.showTip')]
        : ['', this._t('admin.vis.hide'), this._t('admin.vis.hideTip')];
      return `<div class="adm-row ${pref === false ? 'off' : ''} ${e in draft ? 'dirty' : ''}">
        <span class="adm-ri">${dsEntityIcon(e.split('.')[0], st?.attributes?.device_class)}</span>
        <span class="adm-rn">${dsEsc(this._entName(e, area.name))}<small>${dsEsc(e)}</small></span>
        <span class="adm-rs">${dsEsc(this._entStatus(e))}</span>
        <button class="adm-tg ${cls}" data-eid="${dsEsc(e)}" title="${tip}">${label}</button>
      </div>`;
    };

    return `<div class="adm-fl">
      <div class="adm-rooms">
        <div class="adm-cap">${this._t('admin.rooms')}</div>
        ${floor.areas.map(a => `<button class="adm-room ${a.id === area.id ? 'act' : ''}" data-area="${dsEsc(a.id)}">
          ${a.icon} ${dsEsc(a.name)} <span>${a.allEntities.length}</span></button>`).join('')}
      </div>
      <div class="adm-devs">
        <div class="adm-cap">${area.icon} ${dsEsc(area.name)} · ${this._t('admin.devsSensors')}</div>
        ${keys.length ? keys.map(k => `<div class="adm-dev ${k === this._adminSelDev ? 'sel' : ''}">
          <div class="adm-dh">
            <span ${k !== '_none' ? `class="adm-pick" data-key="${dsEsc(k)}" title="${this._t('admin.pickOnPlan')}"` : ''}>${k === '_none' ? this._t('admin.noDevice') : dsEsc(this._devName(k))}</span>
            ${k !== '_none' ? `<button class="adm-bulk adm-icon" data-key="${dsEsc(k)}" title="${this._t('admin.iconTip')}">${this._t('admin.icon')}</button>` : ''}
            <button class="adm-bulk" data-dev="${dsEsc(k)}" data-show="1">${this._t('admin.showAll')}</button>
            <button class="adm-bulk" data-dev="${dsEsc(k)}" data-show="0">${this._t('admin.hideAll')}</button>
          </div>
          ${groups.get(k).map(row).join('')}
        </div>`).join('') : `<div class="empty">${this._t('admin.noEntities')}</div>`}
      </div>
      ${this._adminPlanHtml(floor, area)}
    </div>`;
  }

  /**
   * Plan views of the editor, as on the dashboard: TopView and 3D. The ids are the icon position keys of the drawn
   * picture (see _planSources); 3D gets no tab of its own when it shows the TopView picture or the vector drawing.
   */
  _adminViews(floor) {
    const { top, iso } = this._planSources(floor);
    return [[top.key, '▭ ' + this._t('view.top')], ...(iso.rd && iso.key !== top.key ? [[iso.key, '◈ ' + this._t('view.iso')]] : [])];
  }

  /** Draws the plan for the editor (main renderers in edit mode; selected room = room selected in the panel) */
  _adminPlanSvg(floor, view) {
    const prev = this._selectedArea, prevSel = this._planSelId;
    this._selectedArea = this._adminArea;
    this._planSelId = this._adminArea;
    this._planEdit = true;
    try {
      const { top, iso } = this._planSources(floor);
      const src = [top, iso].find(x => x.rd && x.key === view);
      return src ? this._renderImageHtml(floor, src.rd, '', '', src.key) : this._plan2DHtml(floor);
    } finally {
      this._selectedArea = prev;
      this._planSelId = prevSel;
      this._planEdit = false;
    }
  }

  /** PLAN column: view switcher, draggable icons, unplaced devices, X-Y of the selected device */
  _adminPlanHtml(floor, area) {
    this._ensureLayout();
    if (!window.DS_LAYOUT) return `<div class="adm-plan"><div class="soon">${this._t('admin.layoutLoading')}</div></div>`;
    const views = this._adminViews(floor);
    if (!views.some(([v]) => v === this._adminView)) this._adminView = views[0][0];
    const view = this._adminView;
    const svg = this._adminPlanSvg(floor, view);
    const unplaced = this._devGroups(area).filter(g => !this._devCfg(g.key).pos?.[view]);
    const sel = this._adminSelDev;
    const selPos = sel ? this._devCfg(sel).pos?.[view] : null;
    const noImg = view === '2d' && !window.DS_LAYOUT?.floors?.[floor.id];
    const rooms = this._adminMode === 'room';
    const modeSw = `<div class="vsw">${[['dev', this._t('admin.modeDevices')], ['room', this._t('admin.modeRooms')]].map(([m, l]) =>
      `<button class="adm-mode ${(rooms ? 'room' : 'dev') === m ? 'act' : ''}" data-mode="${m}">${l}</button>`).join('')}</div>`;
    if (rooms) return this._adminRoomEdHtml(floor, area, view, views, svg, modeSw);
    return `<div class="adm-plan">
      ${this._adminImgBarHtml(floor)}
      <div class="adm-pt">
        <span class="adm-cap">${this._t('admin.plan')}</span>
        <div class="vsw">${views.map(([v, l]) => `<button class="adm-view ${v === view ? 'act' : ''}" data-view="${v}">${l}</button>`).join('')}</div>
        ${modeSw}
        <button class="adm-bulk" id="adm-auto" title="${this._t('admin.autoPlaceTip')}">${this._t('admin.autoPlace')}</button>
      </div>
      ${noImg ? `<div class="adm-note">${this._t('admin.noImage')}</div>` : ''}
      ${view === '2d' ? `<div class="adm-note">${this._t('admin.pos2dNote')}</div>` : ''}
      <div class="adm-pv ${this._adminPick ? 'picking' : ''}">${svg}</div>
      <div class="adm-unp">
        <span class="adm-cap">${this._t('admin.unplaced', { area: dsEsc(area.name) })}</span>
        ${unplaced.length ? unplaced.map(g => `<button class="adm-chip ${g.key === this._adminPick ? 'act' : ''}" data-key="${dsEsc(g.key)}">
          ${dsEntityIcon(g.eid.split('.')[0], this._hass.states[g.eid]?.attributes?.device_class)} ${dsEsc(g.key !== g.eid ? this._devName(g.key) : this._entName(g.eid, area.name))}</button>`).join('')
          : `<span class="adm-muted">${this._t('admin.allPlaced')}</span>`}
        ${this._adminPick ? `<div class="adm-note">${this._t('admin.clickPlan')}</div>` : ''}
      </div>
      ${sel && selPos ? `<div class="adm-sel">
        <b>${dsEsc(this._devName(sel))}</b>
        <label>X <input type="number" class="adm-xy" data-i="0" step="any" value="${selPos[0]}"></label>
        <label>Y <input type="number" class="adm-xy" data-i="1" step="any" value="${selPos[1]}"></label>
        <button class="adm-bulk adm-icon" data-key="${dsEsc(sel)}">${this._t('admin.icon')}</button>
        <button class="adm-bulk" id="adm-unplace">${this._t('admin.unplace')}</button>
      </div>` : ''}
    </div>`;
  }

  /** Picture (layout image) drawn in an editor view, or null for the vector plan */
  _adminViewImage(floor, view) {
    const { top, iso } = this._planSources(floor);
    return [top, iso].find(x => x.rd && x.key === view)?.rd || null;
  }

  /**
   * PLAN column in "Room boundary" mode (03.11): the selected room's polygons with corner handles (drag),
   * + handles on the edges (add a corner), Delete corner / Draw rectangle / Reset.
   */
  _adminRoomEdHtml(floor, area, view, views, svg, modeSw) {
    const rd = this._adminViewImage(floor, view);
    const polys = rd ? this._roomPolys(area.id, view, rd) : null;
    let overlay = '';
    if (rd && polys) {
      const r = Math.max(6, Math.round(Math.max(rd.w, rd.h) / 45)), sel = this._adminRoomVtx;   // finger-sized handles
      overlay = '<g class="redit">' + polys.map((poly, pi) => {
        const pts = poly.map(p => p.join(',')).join(' ');
        const mids = poly.map((p, vi) => {
          const q = poly[(vi + 1) % poly.length];
          return `<g class="rm" data-pi="${pi}" data-vi="${vi}"><circle cx="${(p[0] + q[0]) / 2}" cy="${(p[1] + q[1]) / 2}" r="${r * 0.8}"/>
            <path d="M${(p[0] + q[0]) / 2 - r * 0.45} ${(p[1] + q[1]) / 2}h${r * 0.9}M${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2 - r * 0.45}v${r * 0.9}"/></g>`;
        }).join('');
        const verts = poly.map((p, vi) => `<circle class="rv ${sel && sel[0] === pi && sel[1] === vi ? 'sel' : ''}" data-pi="${pi}" data-vi="${vi}"
          cx="${p[0]}" cy="${p[1]}" r="${r}"/>`).join('');
        return `<polygon class="rp" data-pi="${pi}" points="${pts}" stroke-width="${Math.max(2, r / 3)}"/>${mids}${verts}`;
      }).join('') + '</g>';
    }
    const i = svg.lastIndexOf('</svg>');
    const plan = overlay && i > 0 ? svg.slice(0, i) + overlay + svg.slice(i) : svg;
    const canDel = this._adminRoomVtx && polys?.[this._adminRoomVtx[0]]?.length > 3;
    const custom = !!(this._adminRoomDraft?.[area.id]?.[view] || this._config?.admin?.rooms?.[area.id]?.poly?.[view]);
    return `<div class="adm-plan">
      ${this._adminImgBarHtml(floor)}
      <div class="adm-pt">
        <span class="adm-cap">${this._t('admin.plan')}</span>
        <div class="vsw">${views.map(([v, l]) => `<button class="adm-view ${v === view ? 'act' : ''}" data-view="${v}">${l}</button>`).join('')}</div>
        ${modeSw}
      </div>
      <div class="adm-note">${rd ? (polys ? this._t('admin.roomHint') : this._t('admin.roomNone')) : this._t('admin.roomImgOnly')}</div>
      <div class="adm-pv room-mode">${plan}</div>
      ${rd ? `<div class="adm-sel">
        <b>${dsEsc(area.name)}</b>
        <button class="adm-bulk" id="adm-rdel" ${canDel ? '' : 'disabled'}>${this._t('admin.roomDelPt')}</button>
        <button class="adm-bulk" id="adm-rnew">${this._t('admin.roomCreate')}</button>
        <button class="adm-bulk" id="adm-rreset" ${custom ? '' : 'disabled'}>${this._t('admin.roomReset')}</button>
      </div>` : ''}
    </div>`;
  }

  /** Icon dialog: emoji list, img/ file choice, size */
  _adminIconHtml(key) {
    const cfg = this._devCfg(key);
    const t = this._adminIconTmp || (this._adminIconTmp = { icon: cfg.icon || null, size: cfg.size || 1 });
    const isImg = t.icon && /\.(png|webp|gif|svg|jpe?g)$/i.test(t.icon);
    return `<div class="adm-modal"><div class="adm-mc">
      <div class="adm-mh"><b>${this._t('admin.icon')} · ${dsEsc(this._devName(key))}</b></div>
      <div class="adm-cap">${this._t('admin.presetIcons')}</div>
      <div class="adm-emo">
        <button class="adm-e ${!t.icon ? 'act' : ''}" data-icon="" title="${this._t('admin.defaultIcon')}">↺</button>
        ${DS_ICON_CHOICES.map(e => `<button class="adm-e ${t.icon === e ? 'act' : ''}" data-icon="${e}">${e}</button>`).join('')}
      </div>
      <div class="adm-cap">${this._t('admin.devIcons')}</div>
      ${DS_DEV_ICON_GROUPS.map(([g, ids]) => `<div class="adm-eg">${this._t('icons.grp.' + g)}</div>
        <div class="adm-emo">${ids.map(id => `<button class="adm-e ${t.icon === 'ds:' + id ? 'act' : ''}" data-icon="ds:${id}"
          title="${this._t('icons.' + id)}">${dsDevIconSvg(id)}</button>`).join('')}</div>`).join('')}
      <div class="adm-cap">${this._t('admin.imageFile')}</div>
      <label class="adm-file">${this._t('admin.chooseFile')}<input type="file" id="adm-file" accept="image/*"></label>
      <span class="adm-muted">${isImg ? dsEsc(t.icon) : this._t('admin.fileHint')}</span>
      <div class="adm-cap">${this._t('admin.size')}: ×<span id="adm-sz-v">${t.size.toFixed(1)}</span></div>
      <input type="range" id="adm-sz" min="0.5" max="3" step="0.1" value="${t.size}">
      <div class="adm-mf">
        <button class="adm-x" id="adm-ic-cancel">${this._t('admin.cancel')}</button>
        <button class="adm-x adm-save" id="adm-ic-ok">${this._t('admin.ok')}</button>
      </div>
    </div></div>`;
  }

  /** About tab (D15): version, license, source code link and contributors (DS_CREDITS) */
  _aboutHtml() {
    const link = (url, text) => (/^https:\/\//.test(url || '')
      ? `<a href="${dsEsc(url)}" target="_blank" rel="noopener noreferrer">${dsEsc(text)}</a>` : dsEsc(text));
    const repo = DS_CREDITS.repo
      ? link(DS_CREDITS.repo, DS_CREDITS.repo.replace(/^https:\/\//, ''))
      : `<span class="ab-muted">${this._t('about.repoSoon')}</span>`;
    const people = DS_CREDITS.contributors.map(c => `<div class="ab-c">${link(c.url, c.name)}
      <span>${dsEsc(c.role ? this._t(c.role) : '')}</span></div>`).join('');
    return `<div class="ab-wrap">
      <div class="ab-title">🚀 Deep Space Dashboard<small>v${DS_VERSION}</small></div>
      <div class="ab-row"><span>${this._t('about.version')}</span><span>${DS_VERSION}</span></div>
      <div class="ab-row"><span>${this._t('about.license')}</span><span>${dsEsc(DS_CREDITS.license)}</span></div>
      <div class="ab-row"><span>${this._t('about.repo')}</span><span>${repo}</span></div>
      <div class="ab-cap">${this._t('about.contributors')}</div>
      ${people}
      <div class="ab-muted">${this._t('about.thanks')}</div>
      <div class="ab-muted">${dsEsc(this._t('about.designedBy', { name: DS_CREDITS.author }))}</div>
    </div>`;
  }

  /** Adds the panel to the shadowRoot or redraws it */
  _mountAdmin() {
    let el = this.shadowRoot.getElementById('ds-admin');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ds-admin';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', this._t('admin.title'));
      // Inside the dashboard box: the panel always covers its area (see _placeAdmin)
      (this.shadowRoot.querySelector('.app') || this.shadowRoot).appendChild(el);
    }
    // Tabs: 0 = main screen layout, 1 = theme, then the HA floors (FLOOR names, HA order)
    const floors = this._haModel() || [];
    const themeTab = 1;
    // After the floors: Card Layout, then Device Discovery (with the number of new / changed / removed devices)
    const layoutTab = floors.length + 2;
    const shopTab = floors.length + 3;
    const discTab = floors.length + 4;
    const autoTab = floors.length + 5;
    const aboutTab = floors.length + 6;
    const disc = this._discDiff();
    const discN = disc.added.length + disc.changed.length + disc.removed.length;
    const tabs = [this._t('admin.tabMain'), this._t('admin.tabTheme'), ...floors.map(f => f.name), this._t('admin.tabCards'), this._t('admin.tabShop'),
      `${this._t('admin.tabDiscovery')}${discN ? ` (${discN})` : ''}`, this._t('admin.tabAuto'), this._t('admin.tabAbout')];
    if (this._adminTab >= tabs.length) this._adminTab = 0;
    const body = this._adminTab === 0 ? this._adminMainHtml()
      : this._adminTab === layoutTab ? this._layoutTabHtml()
      : this._adminTab === shopTab ? this._shopEdHtml()
      : this._adminTab === discTab ? this._discHtml(disc)
      : this._adminTab === autoTab ? this._autoHtml()
      : this._adminTab === aboutTab ? this._aboutHtml()
      : this._adminTab === themeTab ? this._themeTabHtml()
      : this._adminFloorHtml(floors[this._adminTab - 2]);
    const dirty = this._adminDirty();
    // Keep the list scroll positions across redraws
    const scroll = ['.adm-rooms', '.adm-devs', '.adm-b', '.cl-list', '.se-cats', '.se-items'].map(s => el.querySelector(s)?.scrollTop || 0);
    el.innerHTML = `
      <div class="adm-h">
        <h2>⚙ ${this._t('admin.title')}</h2>
        <span class="adm-u">${dsEsc(this._hass?.user?.name || '')}</span>
        ${dirty ? `<span class="adm-dirty">${this._t('admin.changes', { n: dirty })}</span><button class="adm-x" id="adm-cancel">${this._t('admin.discard')}</button>` : ''}
        <button class="adm-x adm-save" id="adm-save" ${dirty ? '' : 'disabled'}>${this._t('admin.save')}</button>
        <button class="adm-x" id="adm-close">${this._t('admin.close')}</button>
      </div>
      <div class="adm-tabs" role="tablist">
        ${tabs.map((t, i) => `<button class="adm-tab ${i === this._adminTab ? 'act' : ''}" role="tab" data-tab="${i}">${dsEsc(t)}</button>`).join('')}
      </div>
      <div class="adm-b">${body}</div>
      <div class="adm-f">
        <span class="adm-msg">${dirty ? this._t('admin.unsaved', { n: dirty }) : dsEsc(this._adminMsg || this._t('admin.footer'))}</span>
        <button class="adm-sig" id="adm-sig" data-tab="${aboutTab}">v${DS_VERSION} · ${dsEsc(this._t('about.designedBy', { name: DS_CREDITS.author }))}</button>
      </div>
      ${this._adminIconFor ? this._adminIconHtml(this._adminIconFor) : ''}
      ${this._adminTab === shopTab && this._shopEdIcon ? this._shopEdIconHtml() : ''}
      ${this._adminTab === autoTab ? this._autoAskHtml() : ''}`;
    el.lang = this._lang();   // the panel previews the drafted language
    this._placeAdmin(el);
    el.querySelector('.adm-rooms')?.scrollTo(0, scroll[0]);
    el.querySelector('.adm-devs')?.scrollTo(0, scroll[1]);
    el.querySelector('.adm-b')?.scrollTo(0, scroll[2]);
    el.querySelector('.cl-list')?.scrollTo(0, scroll[3]);
    el.querySelector('.se-cats')?.scrollTo(0, scroll[4]);
    el.querySelector('.se-items')?.scrollTo(0, scroll[5]);

    const redraw = () => { this._adminMsg = ''; this._adminRemember(); this._mountAdmin(); };
    el.querySelector('#adm-close').addEventListener('click', () => this._closeAdmin());
    el.querySelectorAll('.adm-tab, #adm-sig').forEach(b => b.addEventListener('click', () => {
      this._adminTab = parseInt(b.dataset.tab);
      this._adminArea = null;
      this._autoAsk = null;
      if (this._adminTab === autoTab) this._autoCfgs = null;   // read the automations again when the tab opens
      redraw();
    }));
    el.querySelectorAll('.adm-room').forEach(b => b.addEventListener('click', () => {
      this._adminArea = b.dataset.area;
      redraw();
    }));
    el.querySelectorAll('.adm-tg').forEach(b => b.addEventListener('click', () => {
      const eid = b.dataset.eid;
      this._adminSet(eid, this._adminNext(this._entPref(eid, this._adminDraft)));
      redraw();
    }));
    el.querySelectorAll('.adm-bulk[data-show]').forEach(b => b.addEventListener('click', () => {
      const show = b.dataset.show === '1';
      b.closest('.adm-dev').querySelectorAll('.adm-tg').forEach(t => this._adminSet(t.dataset.eid, show));
      redraw();
    }));
    el.querySelector('#adm-cancel')?.addEventListener('click', () => {
      this._adminDraft = {}; this._adminDevDraft = {}; this._adminLangDraft = undefined; this._adminStartDraft = undefined;
      this._adminSaverDraft = undefined; this._adminLayoutDraft = undefined; this._adminCardSel = null; this._adminCardsDraft = {};
      this._adminRoomDraft = {}; this._adminRoomVtx = null; this._adminImgDraft = {}; redraw();
    });
    el.querySelector('#adm-save')?.addEventListener('click', () => this._adminCommit());
    // Language: selecting the saved value again clears the draft
    el.querySelectorAll('.adm-lg').forEach(b => b.addEventListener('click', () => {
      const saved = DS_LANGS[this._adminCfg().language] ? this._adminCfg().language : 'auto';
      this._adminLangDraft = b.dataset.lang === saved ? undefined : b.dataset.lang;
      redraw();
    }));
    // Start floor/view: back to the saved values clears the draft
    el.querySelectorAll('[data-sfloor],[data-sview]').forEach(b => b.addEventListener('click', () => {
      const saved = this._adminStartSaved();
      const cur = Object.assign({}, this._adminStartDraft ?? saved);
      if ('sfloor' in b.dataset) cur.floor = b.dataset.sfloor || null;
      else cur.view = b.dataset.sview || null;
      this._adminStartDraft = cur.floor === saved.floor && cur.view === saved.view ? undefined : cur;
      redraw();
    }));
    // Screen saver: data-saver="key:value"; back to the saved values clears the draft
    el.querySelectorAll('[data-saver]').forEach(b => b.addEventListener('click', () => {
      const [k, v] = b.dataset.saver.split(/:(.*)/);
      const saved = this._saverSaved();
      const cur = Object.assign({}, this._adminSaverDraft ?? saved);
      cur[k] = k === 'on' ? v === '1' : k === 'notify' ? (v || null) : Number(v);
      this._adminSaverDraft = JSON.stringify(cur) === JSON.stringify(saved) ? undefined : cur;
      redraw();
    }));
    if (this._adminTab === discTab) {
      el.querySelector('#disc-scan')?.addEventListener('click', () => this._discScan());
      el.querySelector('#disc-all')?.addEventListener('click', () => this._discApprove(null));
      el.querySelectorAll('.disc-ok').forEach(b => b.addEventListener('click', () => this._discApprove([b.dataset.id])));
    } else if (this._adminTab === layoutTab) this._bindLayoutTab(el, redraw);
    else if (this._adminTab === shopTab) this._bindShopEd(el, redraw);
    else if (this._adminTab === themeTab) this._bindThemeTab(el);
    else if (this._adminTab === autoTab) this._bindAutoTab(el, redraw);
    else if (this._adminTab > 1) this._bindAdminPlan(el, floors[this._adminTab - 2], redraw);
  }

  /** Room boundary editor events (03.11): view switch, corner drag, add / delete corner, rectangle, reset */
  _bindRoomEditor(el, floor, view, redraw) {
    el.querySelectorAll('.adm-view').forEach(b => b.addEventListener('click', () => {
      this._adminView = b.dataset.view;
      this._adminRoomVtx = null;
      redraw();
    }));
    const areaId = this._adminArea;
    const rd = this._adminViewImage(floor, view);
    if (!rd || !areaId) return;
    const polys = () => JSON.parse(JSON.stringify(this._roomPolys(areaId, view, rd) || []));
    const put = v => {
      this._adminRoomDraft = this._adminRoomDraft || {};
      this._adminRoomDraft[areaId] = Object.assign({}, this._adminRoomDraft[areaId], { [view]: v });
    };
    const svg = el.querySelector('.adm-pv svg.plan');
    const toImg = ev => {
      const pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      return [Math.round(Math.min(rd.w, Math.max(0, p.x))), Math.round(Math.min(rd.h, Math.max(0, p.y)))];
    };
    // Drag a corner (a tap without movement selects it)
    svg?.querySelectorAll('.redit .rv').forEach(c => c.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      const pi = +c.dataset.pi, vi = +c.dataset.vi, ps = polys();
      const poly = svg.querySelector(`.redit .rp[data-pi="${pi}"]`);
      let moved = false;
      c.setPointerCapture(ev.pointerId);
      c.onpointermove = e2 => {
        moved = true;
        ps[pi][vi] = toImg(e2);
        c.setAttribute('cx', ps[pi][vi][0]); c.setAttribute('cy', ps[pi][vi][1]);
        poly?.setAttribute('points', ps[pi].map(p => p.join(',')).join(' '));
      };
      c.onpointerup = () => {
        c.onpointermove = null;
        if (moved) put(ps);
        this._adminRoomVtx = [pi, vi];
        redraw();
      };
    }));
    // + on an edge: new corner in the middle of that edge
    svg?.querySelectorAll('.redit .rm').forEach(m => m.addEventListener('click', ev => {
      ev.stopPropagation();
      const pi = +m.dataset.pi, vi = +m.dataset.vi, ps = polys(), poly = ps[pi], q = poly[(vi + 1) % poly.length];
      poly.splice(vi + 1, 0, [Math.round((poly[vi][0] + q[0]) / 2), Math.round((poly[vi][1] + q[1]) / 2)]);
      put(ps);
      this._adminRoomVtx = [pi, vi + 1];
      redraw();
    }));
    // A tap on another room selects it (same as in the device mode)
    svg?.addEventListener('click', ev => {
      const room = ev.target.closest?.('[data-area]');
      if (room && !ev.target.closest('.redit') && room.dataset.area !== areaId) {
        this._adminArea = room.dataset.area;
        this._adminRoomVtx = null;
        redraw();
      }
    });
    el.querySelector('#adm-rdel')?.addEventListener('click', () => {
      const [pi, vi] = this._adminRoomVtx || [];
      const ps = polys();
      if (!ps[pi] || ps[pi].length <= 3) return;
      ps[pi].splice(vi, 1);
      put(ps);
      this._adminRoomVtx = null;
      redraw();
    });
    // Rectangle in the middle of the picture (a quarter of its size), replaces the room's polygons
    el.querySelector('#adm-rnew')?.addEventListener('click', () => {
      const w = rd.w / 4, h = rd.h / 4, x = Math.round(rd.w / 2 - w / 2), y = Math.round(rd.h / 2 - h / 2);
      put([[[x, y], [Math.round(x + w), y], [Math.round(x + w), Math.round(y + h)], [x, Math.round(y + h)]]]);
      this._adminRoomVtx = null;
      redraw();
    });
    // Back to the layout file boundary (deletes the saved one on Save)
    el.querySelector('#adm-rreset')?.addEventListener('click', () => {
      put(null);
      this._adminRoomVtx = null;
      redraw();
    });
  }

  /** PLAN column and icon dialog events */
  _bindAdminPlan(el, floor, redraw) {
    const view = this._adminView;
    this._bindAdminImgBar(el, floor, redraw);
    el.querySelectorAll('.adm-mode').forEach(b => b.addEventListener('click', () => {
      this._adminMode = b.dataset.mode;
      this._adminPick = null;
      this._adminRoomVtx = null;
      redraw();
    }));
    if (this._adminMode === 'room') { this._bindRoomEditor(el, floor, view, redraw); return; }
    // Device selection (list header) and icon dialog
    el.querySelectorAll('.adm-pick').forEach(s => s.addEventListener('click', () => {
      this._adminSelDev = s.dataset.key === this._adminSelDev ? null : s.dataset.key;
      redraw();
    }));
    el.querySelectorAll('.adm-icon').forEach(b => b.addEventListener('click', () => {
      this._adminIconFor = b.dataset.key;
      this._adminIconTmp = null;
      redraw();
    }));
    el.querySelectorAll('.adm-view').forEach(b => b.addEventListener('click', () => {
      this._adminView = b.dataset.view;
      this._adminPick = null;
      redraw();
    }));
    // Unplaced device: select → click on the plan
    el.querySelectorAll('.adm-chip').forEach(b => b.addEventListener('click', () => {
      this._adminPick = b.dataset.key === this._adminPick ? null : b.dataset.key;
      redraw();
    }));
    el.querySelector('#adm-auto')?.addEventListener('click', () => {
      this._autoCollect = {};
      try { this._adminPlanSvg(floor, view); } finally {
        const got = this._autoCollect;
        this._autoCollect = null;
        const u = parseFloat(el.querySelector('.adm-pv svg')?.dataset.u) || 1;
        Object.entries(got).forEach(([k, p]) => this._adminSetPos(k, view, this._roundPos(p, u)));
        this._adminMsg = this._t('admin.autoPlaced', { n: Object.keys(got).length });
      }
      this._adminRemember();
      this._mountAdmin();
    });
    el.querySelector('#adm-unplace')?.addEventListener('click', () => {
      this._adminSetPos(this._adminSelDev, view, null);
      redraw();
    });
    el.querySelectorAll('.adm-xy').forEach(inp => inp.addEventListener('change', () => {
      const cur = this._devCfg(this._adminSelDev).pos?.[view];
      const v = parseFloat(inp.value);
      if (!cur || isNaN(v)) return;
      const p = [...cur];
      p[+inp.dataset.i] = v;
      this._adminSetPos(this._adminSelDev, view, p);
      redraw();
    }));

    // Plan: drag an icon, click a room (select it), put the selected unplaced device where clicked
    const svg = el.querySelector('.adm-pv svg.plan');
    if (svg) {
      const u = parseFloat(svg.dataset.u) || 1;
      const toView = ev => {
        const pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        return [p.x / u, p.y / u];
      };
      svg.querySelectorAll('.dev[data-key]').forEach(g => g.addEventListener('pointerdown', ev => {
        ev.preventDefault(); ev.stopPropagation();
        const key = g.dataset.key, start = toView(ev), ox = +g.dataset.vx, oy = +g.dataset.vy;
        let last = null;
        g.setPointerCapture(ev.pointerId);
        g.onpointermove = e2 => {
          const p = toView(e2), dx = p[0] - start[0], dy = p[1] - start[1];
          last = [ox + dx, oy + dy];
          g.setAttribute('transform', `translate(${dx * u} ${dy * u})`);
        };
        g.onpointerup = () => {
          g.onpointermove = null;
          this._adminSelDev = key;
          if (last) this._adminSetPos(key, view, this._roundPos(last, u));
          redraw();
        };
      }));
      svg.addEventListener('click', ev => {
        if (this._adminPick) {
          this._adminSetPos(this._adminPick, view, this._roundPos(toView(ev), u));
          this._adminSelDev = this._adminPick;
          this._adminPick = null;
          redraw();
          return;
        }
        const room = ev.target.closest?.('[data-area]');
        if (room && !ev.target.closest('.dev') && room.dataset.area !== this._adminArea) {
          this._adminArea = room.dataset.area;
          redraw();
        }
      });
    }

    // Icon dialog
    const modal = el.querySelector('.adm-modal');
    if (modal) {
      const t = this._adminIconTmp;
      const close = () => { this._adminIconFor = null; this._adminIconTmp = null; };
      modal.querySelectorAll('.adm-e').forEach(b => b.addEventListener('click', () => { t.icon = b.dataset.icon || null; this._mountAdmin(); }));
      modal.querySelector('#adm-file').addEventListener('change', ev => {
        const f = ev.target.files?.[0];
        if (f) { t.icon = 'img/' + f.name; this._mountAdmin(); }
      });
      const sz = modal.querySelector('#adm-sz');
      sz.addEventListener('input', () => { t.size = parseFloat(sz.value); modal.querySelector('#adm-sz-v').textContent = t.size.toFixed(1); });
      modal.querySelector('#adm-ic-cancel').addEventListener('click', () => { close(); redraw(); });
      modal.querySelector('#adm-ic-ok').addEventListener('click', () => {
        this._adminDevSet(this._adminIconFor, { icon: t.icon, size: t.size });
        close();
        redraw();
      });
      modal.addEventListener('click', e => { if (e.target === modal) { close(); redraw(); } });
    }
  }

  /**
   * Tab 1 "Editing Main Dashboard": schematic thumbnail of the main screen.
   * Solid boxes are areas that exist today, dashed boxes are empty placeholders (to be filled later).
   * Each box has a `data-slot` key, to link that area's settings later.
   */
  _adminMainHtml() {
    const saved = DS_LANGS[this._adminCfg().language] ? this._adminCfg().language : 'auto';
    const cur = this._adminLangDraft ?? saved;
    const langBtn = k => `<button class="adm-view adm-lg ${cur === k ? 'act' : ''}" data-lang="${k}">${
      k === 'auto' ? this._t('admin.langAuto', { lang: DS_LANG_NAMES[this._haLang()] }) : DS_LANG_NAMES[k]}</button>`;
    return `
      <div class="adm-lang">
        <span class="adm-cap">${this._t('admin.language')}</span>
        <div class="adm-pt">${['auto', ...Object.keys(DS_LANGS)].map(langBtn).join('')}</div>
        <span class="adm-muted">${this._t('admin.langHint')}</span>
      </div>
      ${this._adminStartHtml()}
      ${this._adminSaverHtml()}`;
  }

  /** Main tab: screen saver of the kiosk users (T9) */
  _adminSaverHtml() {
    const c = this._adminSaverDraft ?? this._saverSaved();
    const btn = (k, v, label, act) =>
      `<button class="adm-view ${act ? 'act' : ''}" data-saver="${k}:${dsEsc(String(v ?? ''))}">${dsEsc(label)}</button>`;
    const mins = (k, list) => list.map(n => btn(k, n, n ? this._t('saver.min', { n }) : this._t('saver.never'), c[k] === n)).join('');
    const svcs = Object.keys(this._hass?.services?.notify || {}).filter(s => s.startsWith('mobile_app_'));
    if (c.notify && !svcs.includes(c.notify)) svcs.push(c.notify);
    const users = [].concat(this._config?.kiosk_users || []).join(', ') || '—';
    const row = (cap, body, hint = '') => `
      <div class="adm-lang">
        <span class="adm-cap">${cap}</span>
        <div class="adm-pt">${body}</div>${hint ? `<span class="adm-muted">${hint}</span>` : ''}
      </div>`;
    const on = c.on !== false;
    return row(this._t('saver.title'),
        btn('on', 1, this._t('saver.on'), on) + btn('on', 0, this._t('saver.off'), !on),
        dsEsc(this._t('saver.hint', { users })))
      + (!on ? '' : row(this._t('saver.dim'), mins('dim', DS_SAVER_DIM))
        + row(this._t('saver.dark'), mins('dark', DS_SAVER_DARK))
        + row(this._t('saver.notify'),
          btn('notify', '', this._t('saver.none'), !c.notify) + svcs.map(s => btn('notify', s, s.replace(/^mobile_app_/, ''), c.notify === s)).join(''),
          c.notify ? '' : dsEsc(this._t('saver.noNotify')))
        + (!c.notify ? '' : row(this._t('saver.level'),
          DS_SAVER_LEVEL.map(l => btn('level', l, Math.round(l / 2.55) + '%', c.level === l)).join(''))));
  }

  /** Saved start floor/view (null = automatic) */
  _adminStartSaved() {
    const s = this._adminCfg().start || {};
    return { floor: s.floor || null, view: dsViewId(s.view) };   // older ids ('2d', '3dplus' …) are mapped
  }

  /** Main tab: floor and view the dashboard opens with on every load (T3) */
  _adminStartHtml() {
    const cur = this._adminStartDraft ?? this._adminStartSaved();
    const floors = this._haModel() || [];
    // A saved floor that no longer exists in HA is still shown, so it can be changed
    const opts = floors.map(f => [f.id, f.name]);
    if (cur.floor && !opts.some(([id]) => id === cur.floor)) opts.push([cur.floor, `${cur.floor} (?)`]);
    const btn = (attr, val, label, act) =>
      `<button class="adm-view ${act ? 'act' : ''}" data-${attr}="${dsEsc(val)}">${dsEsc(label)}</button>`;
    const views = this._viewList();
    const curView = dsViewId(cur.view);
    return `
      <div class="adm-lang">
        <span class="adm-cap">${this._t('admin.startFloor')}</span>
        <div class="adm-pt">${btn('sfloor', '', this._t('admin.startFloorAuto'), !cur.floor)}${
          opts.map(([id, name]) => btn('sfloor', id, name, cur.floor === id)).join('')}</div>
      </div>
      <div class="adm-lang">
        <span class="adm-cap">${this._t('admin.startView')}</span>
        <div class="adm-pt">${btn('sview', '', this._t('admin.startViewAuto'), !curView)}${
          views.map(([id, label]) => btn('sview', id, label, curView === id)).join('')}</div>
        <span class="adm-muted">${this._t('admin.startHint')}</span>
      </div>`;
  }

  /**
   * The panel sits inside the dashboard box (.app) with `inset: 0`, so it covers the dashboard area
   * exactly even if HA reloads the card and changes the reference of the fixed position.
   * If the HA top bar covers the top of the dashboard, the panel starts that much lower.
   */
  _placeAdmin(el = this.shadowRoot.getElementById('ds-admin')) {
    const box = el?.parentElement;
    if (!box?.getBoundingClientRect) return;
    const r = box.getBoundingClientRect();
    const k = box.offsetHeight ? r.height / box.offsetHeight : 1;   // screen scale (shrunk in the sim)
    el.style.top = Math.max(0, (this._haHeaderBottom() - r.top) / (k || 1)) + 'px';
  }

  /** Bottom edge of the HA top bar (px); 0 if hidden or not found */
  _haHeaderBottom() {
    const header = this._getHaKioskDom().huiRoot?.shadowRoot?.querySelector('.header');
    const r = header?.getBoundingClientRect();
    return r && r.height > 0 ? Math.round(r.bottom) : 0;
  }

  /** url_path of the dashboard holding this card (null for the default dashboard) */
  _dashboardPath() {
    if (this._config?.dashboard_url_path) return this._config.dashboard_url_path;
    const seg = (location.pathname || '').split('/')[1] || '';
    return seg && seg !== 'lovelace' ? seg : null;
  }

  /** Finds the first instance of this card type in the dashboard config tree */
  _findDsCard(node) {
    if (!node || typeof node !== 'object') return null;
    if (node.type === 'custom:deep-space-dashboard') return node;
    for (const v of Object.values(node)) {
      const hit = this._findDsCard(v);
      if (hit) return hit;
    }
    return null;
  }

  /**
   * Saves the admin settings: reads the dashboard config, changes only the card's `admin:` block
   * and writes it back. After the save HA reloads the card with the new config.
   */
  async _adminSave(admin) {
    if (this._hass?.user?.is_admin !== true) throw new Error(this._t('err.adminOnly'));
    const url_path = this._dashboardPath();
    const dash = await this._hass.callWS({ type: 'lovelace/config', url_path });
    const card = this._findDsCard(dash);
    if (!card) throw new Error(this._t('err.cardNotFound'));
    card.admin = admin;
    await this._hass.callWS({ type: 'lovelace/config/save', url_path, config: dash });
  }

  // ── Device Discovery (work package 01) ─────────────────────────────
  // The HA device registry (hass.devices, all integrations) is compared with the last approved list (admin.known:
  // { device_id: [name, area_id?] }). The HA side only refreshes:
  // the scan script (YAML `discovery_script`, run nightly by an automation or with "Scan now" here) writes its
  // time to an input_datetime (YAML `discovery_last_scan`).

  /** Device scan script entity (YAML `discovery_script`) */
  _discScriptEid() { return this._config?.discovery_script || 'script.device_scan'; }

  /** input_datetime with the time of the last scan (YAML `discovery_last_scan`) */
  _discLastEid() { return this._config?.discovery_last_scan || 'input_datetime.device_scan_last'; }

  /** New / changed (name, area) / removed devices */
  _discDiff() {
    const h = this._hass || {};
    const known = this._adminCfg().known || null;
    // Integration of a device: platform of its first entity
    const plat = {};
    for (const e of Object.values(h.entities || {})) if (e.device_id && !plat[e.device_id]) plat[e.device_id] = e.platform;
    const cur = {};
    for (const d of Object.values(h.devices || {})) {
      if (d.entry_type === 'service' || d.disabled_by) continue;   // service entries and disabled devices are not counted
      cur[d.id] = {
        id: d.id, name: d.name_by_user || d.name || d.id, area: d.area_id || null, integ: plat[d.id] || '',
        model: [d.manufacturer, d.model].filter(Boolean).join(' '),
      };
    }
    const out = { known: !!known, total: Object.keys(cur).length, added: [], changed: [], removed: [] };
    for (const d of Object.values(cur)) {
      const k = known?.[d.id];
      if (!k) out.added.push(d);
      else if (k[0] !== d.name || (k[1] || null) !== d.area) out.changed.push(Object.assign({ oldName: k[0], oldArea: k[1] || null }, d));
    }
    if (known) for (const [id, k] of Object.entries(known)) if (!cur[id]) out.removed.push({ id, name: k[0], area: k[1] || null });
    const by = (a, b) => String(a.name).localeCompare(String(b.name));
    out.added.sort(by); out.changed.sort(by); out.removed.sort(by);
    return out;
  }

  // ── Automations tab (04, request 3) ──────────────────────────────
  // Lists the HA automations in plain words (when / only if / does), grouped by floor, with the rooms they
  // touch; enable, disable and run now ask for confirmation first. Automations are made and edited in HA.

  /** Label id that hides an automation from the tab (YAML `automations_hidden_label`) */
  _autoHiddenLabel() { return this._config?.automations_hidden_label || 'ds_hidden'; }

  /** Automation entities shown in the tab (all except the ones with the hidden label) */
  _autoEids() {
    const h = this._hass || {};
    const hid = this._autoHiddenLabel();
    return Object.keys(h.states || {}).filter(e => e.startsWith('automation.') && !(h.entities?.[e]?.labels || []).includes(hid));
  }

  /** Reads the config of every shown automation (WS automation/config, HA admin only); null = could not be read */
  async _autoLoad() {
    if (this._autoBusy || !this._hass?.callWS) return;
    this._autoBusy = true;
    const out = {};
    await Promise.all(this._autoEids().map(async eid => {
      try { out[eid] = (await this._hass.callWS({ type: 'automation/config', entity_id: eid }))?.config || null; }
      catch (e) { out[eid] = null; }
    }));
    this._autoCfgs = out;
    this._autoBusy = false;
    if (this._adminOpen) this._mountAdmin();
  }

  /** Areas and floors an automation watches or acts on (entities, devices, areas and floors in its config) */
  _autoPlaces(cfg) {
    const h = this._hass || {};
    const areas = new Set(), floors = new Set();
    const addArea = a => { if (a && h.areas?.[a]) areas.add(a); };
    const walk = (x, key) => {
      if (Array.isArray(x)) { x.forEach(v => walk(v, key)); return; }
      if (x && typeof x === 'object') { for (const [k, v] of Object.entries(x)) walk(v, k); return; }
      if (typeof x !== 'string') return;
      if (key === 'entity_id') { const ent = h.entities?.[x]; addArea(ent?.area_id || h.devices?.[ent?.device_id]?.area_id); }
      else if (key === 'device_id') addArea(h.devices?.[x]?.area_id);
      else if (key === 'area_id') addArea(x);
      else if (key === 'floor_id' && h.floors?.[x]) floors.add(x);
    };
    if (cfg) walk([cfg.triggers || cfg.trigger, cfg.conditions || cfg.condition, cfg.actions || cfg.action]);
    for (const a of areas) if (h.areas[a].floor_id) floors.add(h.areas[a].floor_id);
    return { areas: [...areas], floors: [...floors] };
  }

  /** Names of entities / devices / areas / floors, at most 3 (HTML-escaped) */
  _autoEnts(ids) {
    const h = this._hass || {};
    const names = [].concat(ids ?? []).filter(x => typeof x === 'string' && x && !x.includes('{{')).map(id =>
      id.includes('.') ? this._entName(id) : h.devices?.[id] ? this._devName(id) : (h.areas?.[id]?.name || h.floors?.[id]?.name || id));
    if (!names.length) return '…';
    return dsEsc(names.slice(0, 3).join(', ')) + (names.length > 3 ? ` +${names.length - 3}` : '');
  }

  /** Seconds of an HA duration ("01:30:00", "-00:30", 90, { minutes: 5 }); 0 when unknown (templates) */
  _autoSecs(d) {
    if (d == null) return 0;
    if (typeof d === 'number') return d;
    if (typeof d === 'object') return (+d.days || 0) * 86400 + (+d.hours || 0) * 3600 + (+d.minutes || 0) * 60 + (+d.seconds || 0);
    const s = String(d).trim(), neg = s.startsWith('-');
    const p = s.replace(/^[-+]/, '').split(':').map(Number);
    if (!p.length || p.some(isNaN)) return 0;
    const v = p.length >= 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 3600 + p[1] * 60 : p[0];
    return neg ? -v : v;
  }

  _autoDur(sec) {
    sec = Math.abs(Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return [h && this._t('auto.dH', { n: h }), m && this._t('auto.dMin', { n: m }), s && !h && this._t('auto.dS', { n: s })]
      .filter(Boolean).join(' ') || this._t('auto.dS', { n: 0 });
  }

  /** "07:00:00" → "07:00"; an input_datetime entity → its name */
  _autoClock(v) {
    const m = /^(\d{1,2}):(\d{2})/.exec(String(v ?? ''));
    if (m) return `${m[1].padStart(2, '0')}:${m[2]}`;
    return typeof v === 'string' && v.includes('.') ? this._autoEnts(v) : dsEsc(String(v ?? ''));
  }

  /** A state value in words (on → "on", "home" → "home" …), otherwise as it is */
  _autoVal(v) {
    const k = 'auto.s.' + v;
    const t = this._t(k);
    return dsEsc(t === k ? String(v) : t);
  }

  /** A number with the unit of the (first) entity, or the name of an entity used as the limit */
  _autoNum(v, eid) {
    if (typeof v === 'string' && v.includes('.')) return this._autoEnts(v);
    const u = this._hass?.states?.[[].concat(eid ?? [])[0]]?.attributes?.unit_of_measurement;
    return dsEsc(`${v}${u ? (u === '%' ? '%' : ' ' + u) : ''}`);
  }

  _autoDays(w) {
    const fmt = new Intl.DateTimeFormat(this._locale(), { weekday: 'short' });
    const idx = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7 };
    return [].concat(w).map(d => idx[d] ? fmt.format(new Date(2024, 0, idx[d])) : d).map(dsEsc).join(', ');
  }

  /** One trigger in words */
  _autoTrig(t) {
    if (!t || typeof t !== 'object') return '';
    const kind = t.trigger || t.platform || '';
    const eid = t.entity_id || t.target?.entity_id;
    const ents = this._autoEnts(eid || t.device_id);
    const forTxt = () => { const s = this._autoSecs(t.for ?? t.options?.for); return s ? this._t('auto.t.for', { d: this._autoDur(s) }) : ''; };
    switch (kind) {
      case 'sun': {
        const ev = t.event === 'sunrise' ? 'sunrise' : 'sunset';
        const s = this._autoSecs(t.offset);
        return s ? this._t(`auto.t.${ev}${s > 0 ? 'After' : 'Before'}`, { d: this._autoDur(s) }) : this._t(`auto.t.${ev}`);
      }
      case 'time': return [].concat(t.at).map(a => this._t('auto.t.time', { t: this._autoClock(a) })).join(` ${this._t('auto.or')} `);
      case 'time_pattern':
        return this._t('auto.t.pattern', { p: dsEsc(['hours', 'minutes', 'seconds'].filter(k => t[k] != null).map(k => `${k} ${t[k]}`).join(', ')) });
      case 'state': {
        const to = t.to;
        if (to === 'on' || to === 'off') return this._t(`auto.t.${to}`, { e: ents }) + forTxt();
        if (to != null && typeof to !== 'object') return this._t('auto.t.to', { e: ents, s: this._autoVal(to) }) + forTxt();
        return this._t('auto.t.change', { e: ents }) + forTxt();
      }
      case 'numeric_state':
        if (t.above != null && t.below != null) return this._t('auto.t.between', { e: ents, a: this._autoNum(t.above, eid), b: this._autoNum(t.below, eid) }) + forTxt();
        return this._t(t.above != null ? 'auto.t.above' : 'auto.t.below', { e: ents, v: this._autoNum(t.above ?? t.below, eid) }) + forTxt();
      case 'homeassistant': return this._t(t.event === 'shutdown' ? 'auto.t.stop' : 'auto.t.start');
      case 'zone': return this._t(t.event === 'leave' ? 'auto.t.zoneLeave' : 'auto.t.zoneEnter', { e: ents, z: this._autoEnts(t.zone) });
      case 'device': return this._t('auto.t.device', { e: ents, x: dsEsc(String(t.subtype || t.type || '').replace(/_/g, ' ')) });
      case 'template': return this._t('auto.t.template');
      case 'event': return this._t('auto.t.event', { x: dsEsc(t.event_type || '') });
      case 'webhook': return this._t('auto.t.webhook');
    }
    // Purpose-specific triggers such as media_player.turned_on / light.turned_off
    const m = /^\w+\.turned_(on|off)$/.exec(kind);
    if (m) return this._t(`auto.t.${m[1]}`, { e: ents }) + forTxt();
    return this._t('auto.t.other', { x: dsEsc(kind) });
  }

  /** One condition in words ('' for conditions that only make sense inside "choose", e.g. trigger id) */
  _autoCond(c) {
    if (typeof c === 'string') return this._t('auto.c.template');
    if (!c || typeof c !== 'object' || c.enabled === false) return '';
    const eid = c.entity_id;
    const ents = this._autoEnts(eid);
    const sub = () => [].concat(c.conditions || []).map(x => this._autoCond(x)).filter(Boolean);
    switch (c.condition) {
      case 'state': return this._t('auto.c.state', { e: ents, s: [].concat(c.state).map(v => this._autoVal(v)).join(' / ') });
      case 'numeric_state':
        if (c.above != null && c.below != null) return this._t('auto.c.between', { e: ents, a: this._autoNum(c.above, eid), b: this._autoNum(c.below, eid) });
        return this._t(c.above != null ? 'auto.c.above' : 'auto.c.below', { e: ents, v: this._autoNum(c.above ?? c.below, eid) });
      case 'sun': return [c.after && this._t(`auto.c.after_${c.after}`), c.before && this._t(`auto.c.before_${c.before}`)].filter(Boolean).join(', ');
      case 'time': return [c.after && this._t('auto.c.after', { t: this._autoClock(c.after) }),
        c.before && this._t('auto.c.before', { t: this._autoClock(c.before) }), c.weekday && this._autoDays(c.weekday)].filter(Boolean).join(', ');
      case 'and': return sub().join(', ');
      case 'or': return this._t('auto.c.or', { x: sub().join(' / ') });
      case 'not': return this._t('auto.c.not', { x: sub().join(', ') });
      case 'zone': return this._t('auto.c.zone', { e: ents, z: this._autoEnts(c.zone) });
      case 'template': return this._t('auto.c.template');
      case 'trigger': return '';
    }
    return dsEsc(c.condition || '');
  }

  /** The actions in words (flattened: choose / if / sequence / parallel / repeat) */
  _autoActs(list, out = []) {
    for (const a of [].concat(list || [])) {
      if (!a || typeof a !== 'object' || a.enabled === false) continue;
      if (a.choose) { [].concat(a.choose).forEach(o => this._autoActs(o.sequence, out)); this._autoActs(a.default, out); continue; }
      if (a.if) { this._autoActs(a.then, out); this._autoActs(a.else, out); continue; }
      if (a.sequence || a.parallel) { this._autoActs(a.sequence || a.parallel, out); continue; }
      if (a.repeat) { this._autoActs(a.repeat.sequence, out); continue; }
      if (a.delay != null) { const s = this._autoSecs(a.delay); out.push(this._t('auto.a.delay', { d: s ? this._autoDur(s) : '…' })); continue; }
      if (a.wait_template || a.wait_for_trigger) { out.push(this._t('auto.a.wait')); continue; }
      if (a.scene) { out.push(this._t('auto.a.scene', { e: this._autoEnts(a.scene) })); continue; }
      if (a.device_id && a.type) {
        out.push(this._t('auto.a.device', { e: this._autoEnts(a.entity_id || a.device_id), x: dsEsc(String(a.type).replace(/_/g, ' ')) }));
        continue;
      }
      const svc = a.action || a.service;
      if (typeof svc !== 'string') continue;
      const [dom, srv] = svc.split('.');
      const d = a.data || {}, tg = a.target || {};
      const ids = tg.entity_id || d.entity_id || a.entity_id || tg.area_id || tg.device_id || tg.floor_id;
      const e = this._autoEnts(ids);
      if (dom === 'scene' && srv === 'turn_on') out.push(this._t('auto.a.scene', { e }));
      else if (dom === 'script') out.push(this._t('auto.a.script', { e: srv === 'turn_on' ? e : this._autoEnts('script.' + srv) }));
      else if (dom === 'notify' || dom === 'persistent_notification') out.push(this._t('auto.a.notify'));
      else if (srv === 'turn_on' && (d.brightness_pct != null || d.brightness != null))
        out.push(this._t('auto.a.onB', { e, b: dsEsc(d.brightness_pct ?? Math.round(d.brightness / 2.55)) }));
      else if (['turn_on', 'turn_off', 'toggle'].includes(srv)) out.push(this._t(`auto.a.${srv === 'turn_on' ? 'on' : srv === 'turn_off' ? 'off' : 'toggle'}`, { e }));
      else if (dom === 'climate' && srv === 'set_temperature') out.push(this._t('auto.a.temp', { e, v: dsEsc(d.temperature ?? '…') }));
      else if (dom === 'cover' && /^(open|close)_cover$/.test(srv)) out.push(this._t(srv === 'open_cover' ? 'auto.a.open' : 'auto.a.close', { e }));
      else if (dom === 'fan' && srv === 'set_percentage') out.push(this._t('auto.a.fan', { e, v: dsEsc(d.percentage ?? '…') }));
      else out.push(ids ? this._t('auto.a.call', { svc: dsEsc(svc), e }) : this._t('auto.a.svc', { svc: dsEsc(svc) }));
    }
    return out;
  }

  /** Icon from the first trigger: sunset, sunrise, night time, humidity … */
  _autoIcon(cfg) {
    const t = [].concat(cfg?.triggers || cfg?.trigger || [])[0] || {};
    const k = t.trigger || t.platform || '';
    const first = String([].concat(t.entity_id || t.target?.entity_id || [])[0] || '');
    if (k === 'sun') return t.event === 'sunrise' ? '🌅' : '🌇';
    if (k === 'time') { const h = parseInt(String([].concat(t.at)[0]), 10); return isNaN(h) ? '⏰' : h >= 21 || h < 5 ? '🌙' : '⏰'; }
    if (k === 'time_pattern') return '🔁';
    if (k === 'numeric_state') {
      const dc = this._hass?.states?.[first]?.attributes?.device_class;
      return dc === 'humidity' ? '💧' : dc === 'temperature' ? '🌡️' : '📈';
    }
    if (k === 'homeassistant') return '🏠';
    if (k === 'zone') return '📍';
    if (first.startsWith('media_player.') || k.startsWith('media_player.')) return '📺';
    if (k === 'state' || k === 'device' || /\.turned_/.test(k)) return '🔔';
    return '⚡';
  }

  _autoAgo(iso) {
    const ms = iso ? Date.now() - new Date(iso).getTime() : NaN;
    if (!(ms >= 0)) return this._t('auto.never');
    const s = ms / 1000;
    const t = s < 60 ? this._t('auto.justNow') : s < 3600 ? this._t('auto.agoMin', { n: Math.floor(s / 60) })
      : s < 86400 ? this._t('auto.agoH', { n: Math.floor(s / 3600) }) : this._t('auto.agoD', { n: Math.floor(s / 86400) });
    return this._t('auto.lastRun', { t });
  }

  _autoHtml() {
    const h = this._hass || {};
    const eids = this._autoEids();
    if (!this._autoCfgs || eids.some(e => !(e in this._autoCfgs))) this._autoLoad();
    const cfgs = this._autoCfgs || {};
    const floors = (this._haModel() || []).filter(f => f.id !== '_unassigned');
    const fName = id => floors.find(f => f.id === id)?.name || h.floors?.[id]?.name || id;
    const items = eids.map(eid => ({ eid, cfg: cfgs[eid], pl: this._autoPlaces(cfgs[eid]), name: this._entName(eid) }))
      .sort((a, b) => a.name.localeCompare(b.name, this._locale()));
    // One floor → that floor's group; several floors or no room → "Whole home"
    const groups = new Map([['_home', []], ...floors.map(f => [f.id, []])]);
    for (const it of items) groups.get(it.pl.floors.length === 1 && groups.has(it.pl.floors[0]) ? it.pl.floors[0] : '_home').push(it);
    const used = [...groups].filter(([, l]) => l.length);
    const filt = used.some(([g]) => g === this._autoFloor) ? this._autoFloor : null;
    const gName = g => g === '_home' ? this._t('auto.home') : fName(g);
    const on = items.filter(i => h.states[i.eid]?.state === 'on').length;
    const chip = (g, label, n) => `<button class="au-f ${filt === g ? 'act' : ''}" data-afloor="${g || ''}">${dsEsc(label)} <small>${n}</small></button>`;
    const card = it => {
      const st = h.states[it.eid];
      const state = st?.state, isOn = state === 'on', bad = state === 'unavailable';
      const cfg = it.cfg;
      const trig = cfg ? [].concat(cfg.triggers || cfg.trigger || []).map(t => this._autoTrig(t)).filter(Boolean) : [];
      const cond = cfg ? [].concat(cfg.conditions || cfg.condition || []).map(c => this._autoCond(c)).filter(Boolean) : [];
      const acts = cfg ? [...new Set(this._autoActs(cfg.actions || cfg.action))] : [];
      const row = (k, html) => html ? `<div class="au-r"><span class="au-k">${this._t(k)}</span><span class="au-v">${html}</span></div>` : '';
      const multi = it.pl.floors.length > 1;
      const places = it.pl.areas.length
        ? it.pl.areas.map(a => `<span class="au-chip">${dsEsc(h.areas[a].name)}${multi && h.areas[a].floor_id ? ` · ${dsEsc(fName(h.areas[a].floor_id))}` : ''}</span>`).join('')
        : it.pl.floors.length ? it.pl.floors.map(f => `<span class="au-chip">${dsEsc(fName(f))}</span>`).join('')
        : `<span class="au-chip">🏠 ${this._t('auto.home')}</span>`;
      const id = st?.attributes?.id;
      const eid = dsEsc(it.eid);
      return `
        <div class="au-card ${isOn ? '' : 'off'}">
          <div class="au-h"><span class="au-i">${this._autoIcon(cfg)}</span>
            <span class="au-n">${dsEsc(it.name)}<small>${this._autoAgo(st?.attributes?.last_triggered)}</small></span>
            <span class="au-st ${bad ? 'err' : isOn ? 'on' : ''}">${this._t(bad ? 'auto.unavail' : isOn ? 'auto.on' : 'auto.off')}</span></div>
          ${cfg?.description ? `<div class="au-d">${dsEsc(cfg.description)}</div>` : ''}
          ${cfg ? row('auto.when', trig.join(` <i>${this._t('auto.or')}</i> `)) + row('auto.if', cond.join(', ')) + row('auto.then', acts.join('<br>'))
            : cfg === null ? `<div class="adm-note">${this._t('auto.noDetail')}</div>` : ''}
          <div class="au-pl">${cfg === undefined ? '' : places}</div>
          <div class="au-btns">
            <button class="adm-x" data-auto="${eid}" data-op="run" ${bad ? 'disabled' : ''}>${this._t('auto.run')}</button>
            <button class="adm-x ${isOn ? '' : 'adm-save'}" data-auto="${eid}" data-op="${isOn ? 'off' : 'on'}" ${bad ? 'disabled' : ''}>${this._t(isOn ? 'auto.disable' : 'auto.enable')}</button>
            ${id ? `<a class="disc-lnk au-ha" href="/config/automation/edit/${encodeURIComponent(id)}" target="_blank">${this._t('auto.haLink')} ↗</a>` : ''}
          </div>
        </div>`;
    };
    return `
      <div class="au">
        <div class="au-bar">
          <span class="adm-note">${eids.length ? this._t('auto.summary', { on, off: items.length - on }) : ''}</span>
          <button class="adm-x" id="au-refresh" ${this._autoBusy ? 'disabled' : ''}>${this._t('auto.refresh')}</button>
        </div>
        ${!eids.length ? `<div class="disc-info">${this._t('auto.none')}</div>`
          : !this._autoCfgs ? `<div class="disc-info">${this._t('auto.loading')}</div>`
          : `<div class="au-fs">${chip(null, this._t('auto.all'), items.length)}${used.map(([g, l]) => chip(g, gName(g), l.length)).join('')}</div>
            ${used.filter(([g]) => !filt || g === filt).map(([g, l]) => `
              <div class="disc-sec"><div class="adm-cap">${dsEsc(gName(g))} (${l.length})</div><div class="au-list">${l.map(card).join('')}</div></div>`).join('')}`}
        <div class="adm-muted">${this._t('auto.footer', { label: dsEsc(this._autoHiddenLabel()) })}</div>
      </div>`;
  }

  /** Confirmation dialog for enable / disable / run now */
  _autoAskHtml() {
    const a = this._autoAsk;
    if (!a) return '';
    const name = dsEsc(this._entName(a.eid));
    return `
      <div class="au-ask" role="alertdialog" aria-modal="true">
        <div class="au-box">
          <div class="au-q">${this._t('auto.ask.' + a.op, { name })}</div>
          <div class="au-qb">${this._t('auto.askBody.' + a.op)}</div>
          <div class="au-btns">
            <button class="adm-x" id="au-no">${this._t('auto.cancel')}</button>
            <button class="adm-x adm-save" id="au-yes" ${this._autoBusyOp ? 'disabled' : ''}>${this._t('auto.do.' + a.op)}</button>
          </div>
        </div>
      </div>`;
  }

  _bindAutoTab(el, redraw) {
    el.querySelectorAll('[data-afloor]').forEach(b => b.addEventListener('click', () => { this._autoFloor = b.dataset.afloor || null; redraw(); }));
    el.querySelectorAll('[data-auto]').forEach(b => b.addEventListener('click', () => { this._autoAsk = { eid: b.dataset.auto, op: b.dataset.op }; redraw(); }));
    el.querySelector('#au-refresh')?.addEventListener('click', () => { this._autoCfgs = null; redraw(); });
    el.querySelector('#au-no')?.addEventListener('click', () => { this._autoAsk = null; redraw(); });
    el.querySelector('.au-ask')?.addEventListener('click', e => { if (e.target.classList.contains('au-ask')) { this._autoAsk = null; redraw(); } });
    el.querySelector('#au-yes')?.addEventListener('click', () => this._autoDo());
  }

  /** Runs the confirmed action: automation.turn_on / turn_off / trigger */
  async _autoDo() {
    const a = this._autoAsk;
    if (!a || this._autoBusyOp) return;
    this._autoBusyOp = true;
    this._mountAdmin();
    const name = this._entName(a.eid);
    const svc = { on: 'turn_on', off: 'turn_off', run: 'trigger' }[a.op];
    try {
      await this._hass.callService('automation', svc, { entity_id: a.eid });
      this._adminMsg = this._t('auto.done.' + a.op, { name });
    } catch (e) {
      this._adminMsg = this._t('auto.failed', { err: e?.message || e });
      console.warn('DeepSpace: automation service failed', e);
    }
    this._autoBusyOp = false;
    this._autoAsk = null;
    await new Promise(r => setTimeout(r, 300));   // let the new state reach the card
    if (this._adminOpen) this._mountAdmin();
  }

  _discHtml(d) {
    const h = this._hass || {};
    const aName = id => id ? dsEsc(h.areas?.[id]?.name || id) : `<i>${this._t('disc.noArea')}</i>`;
    const st = h.states?.[this._discLastEid()];
    const last = st && !['unknown', 'unavailable', ''].includes(st.state) ? dsEsc(String(st.state).slice(0, 16)) : this._t('disc.never');
    const hasScript = !!h.states?.[this._discScriptEid()];
    const n = d.added.length + d.changed.length + d.removed.length;
    const busy = !!this._discBusy;
    const lnk = id => `<a class="disc-lnk" href="/config/devices/device/${encodeURIComponent(id)}" target="_blank" title="${this._t('disc.haLink')}">↗</a>`;
    const ok = id => `<button class="adm-bulk disc-ok" data-id="${dsEsc(id)}" ${busy ? 'disabled' : ''}>${this._t('disc.approve')}</button>`;
    const meta = x => [x.integ, x.model].filter(Boolean).map(dsEsc).join(' · ');
    const sec = (title, list, rowFn) => list.length ? `
      <div class="disc-sec"><div class="adm-cap">${title} (${list.length})</div>${list.map(rowFn).join('')}</div>` : '';
    const added = x => `
      <div class="disc-row"><span class="adm-ri">🆕</span>
        <span class="adm-rn">${dsEsc(x.name)} ${lnk(x.id)}<small>${aName(x.area)}${meta(x) ? ' · ' + meta(x) : ''}</small></span>${ok(x.id)}</div>`;
    const changed = x => {
      const parts = [];
      if (x.oldName !== x.name) parts.push(`${this._t('disc.name')}: <span class="disc-old">${dsEsc(x.oldName)}</span> → ${dsEsc(x.name)}`);
      if (x.oldArea !== x.area) parts.push(`${this._t('disc.area')}: <span class="disc-old">${aName(x.oldArea)}</span> → ${aName(x.area)}`);
      return `
      <div class="disc-row"><span class="adm-ri">✏️</span>
        <span class="adm-rn">${dsEsc(x.name)} ${lnk(x.id)}<small>${parts.join(' · ')}${meta(x) ? ' · ' + meta(x) : ''}</small></span>${ok(x.id)}</div>`;
    };
    const removed = x => `
      <div class="disc-row"><span class="adm-ri">🗑️</span>
        <span class="adm-rn">${dsEsc(x.name)}<small>${aName(x.area)} · ${this._t('disc.goneInHa')}</small></span>${ok(x.id)}</div>`;
    return `
      <div class="disc">
        <div class="disc-bar">
          <span class="adm-note">${this._t('disc.lastScan', { t: last })}</span>
          <button class="adm-x" id="disc-scan" ${busy || !hasScript ? 'disabled' : ''}
            title="${this._t(hasScript ? 'disc.scanTip' : 'disc.scanMissing', { script: this._discScriptEid() })}">${this._t(busy ? 'disc.scanning' : 'disc.scanNow')}</button>
          <button class="adm-x adm-save" id="disc-all" ${n && !busy ? '' : 'disabled'}>${this._t('disc.approveAll')}${n ? ` (${n})` : ''}</button>
        </div>
        ${d.known ? '' : `<div class="disc-info">${this._t('disc.noBaseline', { n: d.total })}</div>`}
        ${n ? '' : `<div class="disc-info">${this._t('disc.noChanges')}</div>`}
        ${sec(this._t('disc.new'), d.added, added)}
        ${sec(this._t('disc.changed'), d.changed, changed)}
        ${sec(this._t('disc.removed'), d.removed, removed)}
        <div class="adm-muted">${this._t('disc.footer')}</div>
      </div>`;
  }

  /** Adds the selected (null = all) new/changed/removed devices to the approved list and saves it */
  async _discApprove(ids) {
    if (this._discBusy) return;
    const d = this._discDiff();
    const admin = JSON.parse(JSON.stringify(this._adminCfg()));
    admin.version = 1;
    const known = Object.assign({}, admin.known);
    const pick = ids ? new Set(ids) : null;
    const take = id => !pick || pick.has(id);
    for (const x of [...d.added, ...d.changed]) if (take(x.id)) known[x.id] = x.area ? [x.name, x.area] : [x.name];
    for (const x of d.removed) if (take(x.id)) delete known[x.id];
    admin.known = known;
    this._discBusy = true;
    this._adminMsg = this._t('admin.saving');
    this._mountAdmin();
    try {
      await this._adminSave(admin);
      this._discKnown = known;
      this._adminMsg = this._t('disc.approved');
    } catch (e) {
      this._adminMsg = this._t('admin.saveFailed', { err: e?.message || e });
      console.warn('DeepSpace: could not save the device approval', e);
    }
    this._discBusy = false;
    if (this._adminOpen) this._mountAdmin();
  }

  /** "Scan now": runs the scan script (called as a service, it waits for it to finish) */
  async _discScan() {
    if (this._discBusy) return;
    this._discBusy = true;
    this._adminMsg = this._t('disc.scanningMsg');
    this._mountAdmin();
    try {
      await this._hass.callService('script', this._discScriptEid().replace(/^script\./, ''), {});
      await new Promise(r => setTimeout(r, 1500));   // let the device registry update reach the card
      this._adminMsg = this._t('disc.scanDone');
    } catch (e) {
      this._adminMsg = this._t('disc.scanFailed', { err: e?.message || e });
      console.warn('DeepSpace: device scan failed', e);
    }
    this._discBusy = false;
    if (this._adminOpen) this._mountAdmin();
  }

  /** Clear the interval when the component is removed from the DOM */
  disconnectedCallback() {
    if (this._ticker) clearInterval(this._ticker);
    this._shopUnsubscribe();
    this._trClosePopup();
    clearInterval(this._enTimer);
    clearTimeout(this._enPopTimer);
    clearInterval(this._calTimer); this._calTimer = null;
    clearTimeout(this._calPopTimer);
    this._saverStop();
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7D2: SCREEN SAVER (work package T9)
  // Only for kiosk users (YAML `kiosk_users`, the wall tablet). No touch for `dim` minutes → the tablet
  // brightness drops (Companion app notify commands); after `dark` minutes a black layer covers the
  // whole page and the brightness goes to the minimum. One tap wakes it: the black layer swallows that
  // tap (nothing underneath is pressed), the brightness goes to 255 and the timers restart.
  // Without a notify service the dim stage is a see-through dark layer and the black stage only black.
  // ═══════════════════════════════════════════════════════════════

  _saverSaved() { return Object.assign({}, DS_SAVER_DEFAULTS, this._adminCfg().saver); }

  /** Is the signed-in user a kiosk user (YAML `kiosk_users`)? */
  _isKioskUserName() {
    const norm = s => String(s || '').toLowerCase().replace(/[\s_-]/g, '');
    const me = norm(this._hass?.user?.name);
    return !!me && [].concat(this._config?.kiosk_users || []).some(u => norm(u) === me);
  }

  /** Starts / stops the screen saver to match the user and the settings (called from set hass) */
  _saverInit() {
    const c = this._saverSaved();
    const want = this._isKioskUserName() && c.on !== false && (c.dim > 0 || c.dark > 0);
    if (want && !this._saverTimer) {
      this._saverLast = Date.now();
      this._saverStage = 0;
      this._saverUnknown = true;   // brightness after a page load is unknown (e.g. reloaded while black)
      this._saverAct = () => this._saverActivity();
      ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(t =>
        window.addEventListener(t, this._saverAct, { capture: true, passive: true }));
      this._saverTimer = setInterval(() => this._saverTick(), 5000);
    } else if (!want && this._saverTimer) {
      if (this._saverStage) this._saverBright(255);
      this._saverStop();
    }
  }

  _saverStop() {
    clearInterval(this._saverTimer); this._saverTimer = null;
    clearTimeout(this._saverWakeT);
    if (this._saverAct) ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(t =>
      window.removeEventListener(t, this._saverAct, { capture: true, passive: true }));
    this._saverAct = null;
    this._saverEl?.remove(); this._saverEl = null;
    this._saverStage = 0;
  }

  /** Stage the idle time calls for: 0 awake, 1 dim, 2 black */
  _saverTick() {
    const c = this._saverSaved();
    const idle = (Date.now() - this._saverLast) / 60000;
    const stage = c.dark > 0 && idle >= c.dark ? 2
      : c.dim > 0 && idle >= c.dim && !(c.dark > 0 && c.dim >= c.dark) ? 1 : 0;
    if (stage > this._saverStage && !this._saverWaking) this._saverSet(stage);
  }

  /** Any touch/key while awake or dim (the black stage is woken by its own layer) */
  _saverActivity() {
    if (this._saverStage === 2 || this._saverWaking) return;
    this._saverLast = Date.now();
    if (this._saverStage === 1 || this._saverUnknown) this._saverWake();
  }

  _saverSet(stage) {
    const c = this._saverSaved();
    this._saverStage = stage;
    this._saverUnknown = false;
    this._saverBright(stage === 2 ? DS_SAVER_BLACK_LEVEL : c.level);
    // Dim with brightness control: no layer; without it a see-through dark layer (touches pass through)
    if (stage === 1 && this._saverSvc()) { this._saverEl?.remove(); this._saverEl = null; return; }
    const el = this._saverEl?.isConnected ? this._saverEl : this._saverMount();
    el.style.background = stage === 2 ? '#000' : 'rgba(0,0,0,.6)';
    el.style.pointerEvents = stage === 2 ? 'auto' : 'none';
  }

  /** Back to awake: layer away, full brightness, timers restart */
  _saverWake() {
    this._saverWaking = false;
    this._saverStage = 0;
    this._saverUnknown = false;
    this._saverLast = Date.now();
    this._saverEl?.remove(); this._saverEl = null;
    this._saverBright(255);
  }

  /**
   * The layer lives on document.body (above HA dialogs, not wiped by _render).
   * The waking tap is swallowed: the layer stays a moment after the finger lifts, so the
   * click that follows a touch cannot reach the button underneath.
   */
  _saverMount() {
    const el = document.createElement('div');
    el.id = 'ds-saver';
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', this._t('saver.wake'));
    el.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;cursor:none;'
      + '-webkit-tap-highlight-color:transparent;touch-action:none;';
    const swallow = e => { e.preventDefault(); e.stopPropagation(); };
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'contextmenu', 'touchmove']
      .forEach(t => el.addEventListener(t, swallow, { passive: false }));
    const up = e => {
      swallow(e);
      if (this._saverStage !== 2 || this._saverWaking) return;
      this._saverWaking = true;
      clearTimeout(this._saverWakeT);
      this._saverWakeT = setTimeout(() => this._saverWake(), 400);
    };
    ['pointerup', 'touchend', 'mouseup'].forEach(t => el.addEventListener(t, up, { passive: false }));
    document.body.appendChild(el);
    this._saverEl = el;
    return el;
  }

  /** Notify service of the Companion app (without "notify."), only if HA knows it */
  _saverSvc() {
    const svc = this._saverSaved().notify;
    if (!svc) return null;
    const known = this._hass?.services;
    return !known || known.notify?.[svc] ? svc : null;
  }

  /** Sets the tablet brightness via the Companion app (auto brightness off, then the level) */
  _saverBright(level) {
    const svc = this._saverSvc();
    if (!svc || !this._hass?.callService) return;
    const send = (message, command) => Promise.resolve(this._hass.callService('notify', svc, { message, data: { command } }))
      .catch(e => console.warn('DeepSpace: screen saver brightness command failed', e));
    send('command_auto_screen_brightness', 'turn_off')
      .then(() => send('command_screen_brightness_level', Math.max(0, Math.min(255, Math.round(level)))));
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7E: SHOPPING LIST CARD (work package 03.03)
  // Entity: todo.shopping_list (YAML `shopping_entity`), HA's built-in Shopping list integration.
  // Items are not in the entity state (state = open item count) → live WebSocket subscription.
  // Quantity lives in the item name (the integration has no description field): "Milk ×2", "Cheese 500 g".
  // ═══════════════════════════════════════════════════════════════

  _shopEntity() { return this._config?.shopping_entity || 'todo.shopping_list'; }

  /** Subscribes to the todo items once per HA connection (called from set hass) */
  _shopSubscribe() {
    const conn = this._hass?.connection;
    const eid = this._shopEntity();
    if (!conn?.subscribeMessage || !this._hass.states[eid]) return;
    if (this._shopConn === conn && this._shopSubEid === eid) return;
    this._shopUnsubscribe();
    this._shopConn = conn;
    this._shopSubEid = eid;
    const p = conn.subscribeMessage(ev => {
      this._shopItems = Array.isArray(ev?.items) ? ev.items : [];
      if (this._dragging || this._adminOpen) { this._renderPending = true; return; }
      this._render();
    }, { type: 'todo/item/subscribe', entity_id: eid });
    this._shopUnsub = p;
    Promise.resolve(p).catch(e => {
      console.warn('[deep-space] todo/item/subscribe failed', e);
      this._shopConn = null;
    });
  }

  _shopUnsubscribe() {
    const p = this._shopUnsub;
    this._shopUnsub = null;
    this._shopConn = null;
    if (p) Promise.resolve(p).then(fn => typeof fn === 'function' && fn()).catch(() => {});
  }

  /** Open (not yet bought) items in list order; [] until the subscription delivers */
  _shopOpen() { return (this._shopItems || []).filter(i => i.status === 'needs_action'); }

  /** "Milk ×2" → {name:'Milk', qty:2, unit:''} | "Cheese 500 g" → {name:'Cheese', qty:500, unit:'g'} */
  _shopParse(summary) {
    const s = String(summary || '').trim();
    let m = s.match(/^(.+?)(?:\s*×|\s+x)\s*(\d+(?:[.,]\d+)?)$/i);
    if (m) return { name: m[1].trim(), qty: parseFloat(m[2].replace(',', '.')), unit: '' };
    m = s.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(kg|g|gr|l|ml|adet|pcs|stk)\.?$/i);
    if (m) return { name: m[1].trim(), qty: parseFloat(m[2].replace(',', '.')), unit: m[3] };
    return { name: s, qty: null, unit: '' };
  }

  /** Quantity label of a parsed item: "×2" / "500 g" / "" */
  _shopQtyText(p) {
    if (p.qty == null) return '';
    const n = p.qty.toLocaleString(this._locale());
    return p.unit ? `${n} ${p.unit}` : `×${n}`;
  }

  /** Open item count: from the subscription, else the entity state */
  _shopCount() {
    if (this._shopItems) return this._shopOpen().length;
    const n = parseInt(this._hass?.states?.[this._shopEntity()]?.state, 10);
    return isNaN(n) ? 0 : n;
  }

  /** Sidebar card: compact cart icon with a notification bubble (open item count); a tap opens the list */
  _shopSidebarHtml() {
    if (!this._hass?.states[this._shopEntity()]) return '';
    const n = this._shopCount();
    const title = dsEsc(`${this._t('card.shopping')} · ${this._t('shop.toBuy', { n })}`);
    return `<div class="lc shop-card shop-mini" title="${title}" aria-label="${title}" style="cursor:pointer">
      <span class="shop-cart">🛒${n ? `<span class="shop-badge">${n > 99 ? '99+' : n}</span>` : ''}</span>
    </div>`;
  }

  /** Bottom bar box: "🛒 Shopping list / 3 items" */
  _shopBarHtml() {
    if (!this._hass?.states[this._shopEntity()]) return '';
    return dsQiHtml('🛒 ' + this._t('card.shopping'), this._t('shop.count', { n: this._shopCount() }), 'purple')
      .replace('class="qi"', 'class="qi shop-card"');
  }

  // ── Shopping popup: add, mark bought, quantity −/+, delete, bought section, clear ──

  /**
   * Loads the product catalog once (deep-space-shopping.js → window.DS_SHOP_CATALOG).
   * Location: YAML `shopping_catalog_url`, else next to the card file (e.g. /hacsfiles/… with HACS),
   * else the asset folder (asset_base).
   */
  _shopLoadCatalog() {
    if (window.DS_SHOP_CATALOG || this._shopCatLoading) return;
    this._shopCatLoading = true;
    const s = document.createElement('script');
    const file = `deep-space-shopping.js?v=${DS_SHOP_CATALOG_VER}`;
    s.src = this._config?.shopping_catalog_url || (DS_CARD_BASE ? DS_CARD_BASE + file : this._asset(file));
    const done = () => { this._shopRefresh(); if (this._adminOpen) this._mountAdmin(); };
    s.onload = done;
    s.onerror = () => { window.DS_SHOP_CATALOG = { categories: [] }; console.warn('[deep-space] shopping catalog not found'); done(); };
    document.head.appendChild(s);
  }

  /** Categories in the active language: [{ id, icon, name, items: [{ icon, name }] }] */
  _shopCats() {
    // Admin-edited list (admin.cards.shopping.catalog): literal names, no translation
    const ed = this._adminCfg().cards?.shopping?.catalog;
    if (ed?.categories) return ed.categories.map(c => ({
      id: c.id, icon: c.icon, name: c.name, items: (c.items || []).map(it => ({ icon: it[0], name: it[1] })),
    }));
    const cat = window.DS_SHOP_CATALOG;
    if (!cat) return null;
    const li = { en: 0, tr: 1, de: 2, es: 3 }[this._lang()] ?? 0;
    return (cat.categories || []).map(c => ({
      id: c.id, icon: c.icon,
      name: (c.name && (c.name[li] || c.name[0])) || c.id,
      items: (c.items || []).map(it => ({ icon: it[0], name: it[1 + li] || it[1] })),
    }));
  }

  /** Open list items by lower-case name → parsed item */
  _shopOpenMap() {
    const loc = this._locale();
    return new Map(this._shopOpen().map(i => {
      const p = this._shopParse(i.summary);
      return [p.name.toLocaleLowerCase(loc), p];
    }));
  }

  /**
   * Quick-add area: category folders (iPhone-folder style); a tapped folder shows its products in a
   * 5-column grid that scrolls. A product already on the list is highlighted with its quantity.
   */
  _shopQuickHtml() {
    const cats = this._shopCats();
    if (!cats) { this._shopLoadCatalog(); return `<div class="sp-hint">${this._t('shop.loading')}</div>`; }
    const loc = this._locale();
    const open = this._shopOpenMap();
    const cur = this._shopCat && cats.find(c => c.id === this._shopCat);
    if (!cur) {
      const folders = cats.map(c => {
        const n = c.items.filter(it => open.has(it.name.toLocaleLowerCase(loc))).length;
        return `<button class="sp-fold" data-act="cat" data-cat="${dsEsc(c.id)}">
          <span class="sp-fico">${dsEsc(c.icon)}</span><small>${dsEsc(c.name)}</small>${n ? `<i>${n}</i>` : ''}</button>`;
      }).join('');
      return `<div class="sp-qhead"><span class="sp-lbl">${this._t('shop.quick')}</span></div>
        <div class="sp-grid sp-folders">${folders}</div>`;
    }
    const tiles = cur.items.map(it => {
      const p = open.get(it.name.toLocaleLowerCase(loc));
      const tag = p ? `<i>${dsEsc(this._shopQtyText(p) || '✓')}</i>` : '';
      return `<button class="sp-tile${p ? ' sp-on' : ''}" data-act="quick" data-name="${dsEsc(it.name)}">
        <span>${dsEsc(it.icon)}</span><small>${dsEsc(it.name)}</small>${tag}</button>`;
    }).join('');
    return `<div class="sp-qhead"><button class="sp-back" data-act="cats">‹ ${this._t('shop.back')}</button>
        <span class="sp-qtitle">${dsEsc(cur.icon)} ${dsEsc(cur.name)}</span></div>
      <div class="sp-grid sp-items">${tiles}</div>`;
  }

  /** Quick-add tile: an open item of that name (any unit) grows by one step, otherwise it is added */
  _shopQuick(name) {
    const loc = this._locale();
    const key = String(name).toLocaleLowerCase(loc);
    const it = this._shopOpen().find(i => this._shopParse(i.summary).name.toLocaleLowerCase(loc) === key);
    if (it) this._shopQty(it.uid, 1);
    else this._shopAdd(name);
  }

  /** Builds a summary back from name + quantity: "Milk ×2", "Cheese 500 g", "Bread" */
  _shopFormat(name, qty, unit) {
    if (qty == null) return name;
    const n = Math.round(qty * 100) / 100;
    const txt = n.toLocaleString(this._locale(), { maximumFractionDigits: 2, useGrouping: false });
    if (unit) return `${name} ${txt} ${unit}`;
    return n === 1 ? name : `${name} ×${txt}`;
  }

  /** −/+ step by unit: g/ml 100, kg/l 0.5, otherwise 1 */
  _shopStep(unit) {
    const u = String(unit || '').toLowerCase();
    if (u === 'g' || u === 'gr' || u === 'ml') return 100;
    if (u === 'kg' || u === 'l') return 0.5;
    return 1;
  }

  _shopCall(service, data = {}) {
    return this._hass.callService('todo', service, Object.assign({ entity_id: this._shopEntity() }, data))
      ?.catch?.(e => console.warn(`[deep-space] todo.${service} failed`, e));
  }

  /**
   * Adds an item; if the same name is already open (case-insensitive, same unit) its quantity grows instead.
   * "Milk" + "Milk" → "Milk ×2"; "Cheese 200 g" + "Cheese 300 g" → "Cheese 500 g".
   */
  _shopAdd(text) {
    const t = String(text || '').trim();
    if (!t) return;
    const p = this._shopParse(t);
    const key = p.name.toLocaleLowerCase(this._locale());
    const same = this._shopOpen().find(i => {
      const q = this._shopParse(i.summary);
      return q.name.toLocaleLowerCase(this._locale()) === key && (q.unit || '').toLowerCase() === (p.unit || '').toLowerCase();
    });
    if (same) {
      const q = this._shopParse(same.summary);
      const sum = (q.qty ?? 1) + (p.qty ?? 1);
      this._shopCall('update_item', { item: same.uid, rename: this._shopFormat(q.name, sum, q.unit) });
    } else {
      this._shopCall('add_item', { item: t });
    }
  }

  /** Quantity −/+ of one item (minimum one step; "×1" is written without a suffix) */
  _shopQty(uid, dir) {
    const it = (this._shopItems || []).find(i => i.uid === uid);
    if (!it) return;
    const p = this._shopParse(it.summary);
    const step = this._shopStep(p.unit);
    const next = Math.max(step, (p.qty ?? 1) + dir * step);
    if (next === (p.qty ?? 1)) return;
    this._shopCall('update_item', { item: uid, rename: this._shopFormat(p.name, next, p.unit) });
  }

  /** One list row; open rows: ✓ name qty − + 🗑, bought rows: ↺ name 🗑 */
  _shopRowHtml(i, done) {
    const p = this._shopParse(i.summary);
    const uid = dsEsc(i.uid);
    const q = this._shopQtyText(p);
    const btn = (act, label, title, cls = '') =>
      `<button class="sp-btn ${cls}" data-act="${act}" data-uid="${uid}" title="${dsEsc(this._t(title))}">${label}</button>`;
    if (done) {
      return `<div class="sp-row sp-done">
        ${btn('undo', '↺', 'shop.aUndo', 'sp-chk')}
        <span class="sp-name">${dsEsc(p.name)}${q ? ` <small class="sp-q">${dsEsc(q)}</small>` : ''}</span>
        ${btn('del', '🗑', 'shop.aDel')}
      </div>`;
    }
    const atMin = (p.qty ?? 1) <= this._shopStep(p.unit);
    return `<div class="sp-row">
      ${btn('check', '', 'shop.aCheck', 'sp-chk')}
      <span class="sp-name">${dsEsc(p.name)}${q ? ` <small class="sp-q">${dsEsc(q)}</small>` : ''}</span>
      ${btn('dec', '−', 'shop.aDec', atMin ? 'sp-off' : '')}${btn('inc', '+', 'shop.aInc')}
      ${btn('del', '🗑', 'shop.aDel')}
    </div>`;
  }

  /** Popup list part (re-rendered on every change; the header and input stay) */
  _shopBodyHtml() {
    if (!this._hass?.states[this._shopEntity()]) return `<div class="sp-hint">${this._t('shop.missing', { e: dsEsc(this._shopEntity()) })}</div>`;
    if (!this._shopItems) return `<div class="sp-hint">${this._t('shop.loading')}</div>`;
    const open = this._shopOpen();
    const done = this._shopItems.filter(i => i.status === 'completed');
    const openHtml = open.length ? open.map(i => this._shopRowHtml(i, false)).join('')
      : `<div class="sp-hint">${this._t('shop.empty')}</div>`;
    const doneHtml = done.length ? `<div class="sp-sec">
        <button class="sp-tog" data-act="toggle">${this._shopShowDone ? '▾' : '▸'} ${this._t('shop.done', { n: done.length })}</button>
        <button class="sp-clear" data-act="clear">${this._t('shop.clear')}</button>
      </div>${this._shopShowDone ? done.map(i => this._shopRowHtml(i, true)).join('') : ''}` : '';
    return openHtml + doneHtml;
  }

  /** Updates the open popup (list + counter) without touching the input */
  _shopRefresh() {
    const ov = this._shopPopupEl;
    if (!ov) return;
    const body = ov.querySelector('#sp-body');
    if (body) body.innerHTML = this._shopBodyHtml();
    const quick = ov.querySelector('#sp-quick');
    if (quick) {
      const prev = quick.querySelector('.sp-grid');
      const top = prev && prev.dataset.cat === String(this._shopCat || '') ? prev.scrollTop : 0;
      quick.innerHTML = this._shopQuickHtml();
      const grid = quick.querySelector('.sp-grid');
      if (grid) { grid.dataset.cat = String(this._shopCat || ''); grid.scrollTop = top; }
    }
    const sub = ov.querySelector('#sp-sub');
    if (sub) sub.textContent = this._t('shop.toBuy', { n: this._shopCount() });
  }

  _closeShopping() {
    this._shopPopupEl?.remove();
    this._shopPopupEl = null;
    if (this._renderPending) { this._renderPending = false; this._render(); }
  }

  // ── Admin Panel "🛒 Shopping" tab: edit categories, products and icons ──
  // The edited list is stored whole in admin.cards.shopping.catalog = { categories: [{ id, icon, name,
  // items: [[icon, name]] }] } (names as typed); without it the card uses the default catalog file.

  /** Working copy for the editor: draft → saved edit → default catalog in the active language (literal) */
  _shopEdGet() {
    const d = this._adminCardsDraft?.shopping;
    if (d && 'catalog' in d) {
      if (d.catalog) return d.catalog;
    } else {
      const saved = this._adminCfg().cards?.shopping?.catalog;
      if (saved?.categories) return JSON.parse(JSON.stringify(saved));
    }
    const def = window.DS_SHOP_CATALOG;
    if (!def) return null;
    const li = { en: 0, tr: 1, de: 2, es: 3 }[this._lang()] ?? 0;
    return { categories: (def.categories || []).map(c => ({
      id: c.id, icon: c.icon, name: (c.name && (c.name[li] || c.name[0])) || c.id,
      items: (c.items || []).map(it => [it[0], it[1 + li] || it[1]]),
    })) };
  }

  /** Stores the edited list in the card-settings draft (null = back to the default catalog) */
  _shopEdPut(cat) {
    this._adminCardsDraft = this._adminCardsDraft || {};
    const saved = this._adminCfg().cards?.shopping?.catalog;
    if (cat === null && !saved) { delete this._adminCardsDraft.shopping; return; }
    this._adminCardsDraft.shopping = Object.assign({}, this._adminCardsDraft.shopping, { catalog: cat });
  }

  /** Whether the popup currently uses an edited list (draft or saved) */
  _shopEdIsEdited() {
    const d = this._adminCardsDraft?.shopping;
    if (d && 'catalog' in d) return !!d.catalog;
    return !!this._adminCfg().cards?.shopping?.catalog;
  }

  _shopEdHtml() {
    const cat = this._shopEdGet();
    if (!cat) { this._shopLoadCatalog(); return `<div class="adm-muted">${this._t('shop.loading')}</div>`; }
    const cats = cat.categories;
    if (this._shopEdSel == null || this._shopEdSel >= cats.length) this._shopEdSel = 0;
    const sel = cats[this._shopEdSel];
    const t = k => dsEsc(this._t(k));
    const list = cats.map((c, i) => `<div class="se-cat${i === this._shopEdSel ? ' act' : ''}" data-act="sel" data-i="${i}">
        <span class="se-ci">${dsEsc(c.icon)}</span><span class="se-cn">${dsEsc(c.name)}</span><small>${c.items.length}</small></div>`).join('');
    const items = sel ? sel.items.map((it, j) => `<div class="se-it">
        <button class="se-ib" data-act="icon" data-k="item" data-j="${j}" title="${t('se.icon')}">${dsEsc(it[0])}</button>
        <input class="se-in" data-f="item" data-j="${j}" value="${dsEsc(it[1])}">
        <button class="se-b" data-act="idel" data-j="${j}" title="${t('se.delete')}">🗑</button></div>`).join('')
      : '';
    const head = sel ? `<div class="se-head">
        <button class="se-ib se-big" data-act="icon" data-k="cat" title="${t('se.icon')}">${dsEsc(sel.icon)}</button>
        <input class="se-in se-cname" data-f="cat" value="${dsEsc(sel.name)}">
        <button class="se-b" data-act="up" title="${t('se.up')}" ${this._shopEdSel === 0 ? 'disabled' : ''}>↑</button>
        <button class="se-b" data-act="down" title="${t('se.down')}" ${this._shopEdSel === cats.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="se-b" data-act="cdel" title="${t('se.delCat')}">🗑</button>
      </div>
      <form class="se-add" id="se-add" autocomplete="off">
        <input class="se-in" id="se-new" placeholder="${t('se.itemPh')}"><button class="adm-x" type="submit">${t('se.add')}</button>
      </form>
      <div class="adm-cap">${this._t('se.items', { n: sel.items.length })}</div>
      <div class="se-items">${items || `<div class="adm-muted">${t('se.empty')}</div>`}</div>` : '';
    return `<div class="se-wrap">
      <div class="se-left">
        <div class="adm-cap">${t('se.cats')} · ${t(this._shopEdIsEdited() ? 'se.edited' : 'se.deflt')}</div>
        <div class="se-cats">${list}</div>
        <div class="se-lbtn"><button class="adm-x" data-act="cadd">${t('se.addCat')}</button>
          <button class="adm-x" data-act="reset" ${this._shopEdIsEdited() ? '' : 'disabled'}>${t('se.reset')}</button></div>
      </div>
      <div class="se-right">${head}<div class="adm-muted se-hint">${t('se.hint')}</div></div>
    </div>`;
  }

  /** Icon picker: every emoji of the default catalog + free input */
  _shopEdIconHtml() {
    const cat = this._shopEdGet();
    const sel = cat?.categories[this._shopEdSel];
    const f = this._shopEdIcon;
    const cur = f.k === 'cat' ? sel?.icon : sel?.items[f.j]?.[0];
    const set = new Set();
    (window.DS_SHOP_CATALOG?.categories || []).forEach(c => { set.add(c.icon); c.items.forEach(it => set.add(it[0])); });
    DS_ICON_CHOICES.forEach(e => set.add(e));
    return `<div class="adm-modal"><div class="adm-mc se-mc">
      <div class="adm-mh"><b>${this._t('se.icon')}</b></div>
      <div class="adm-emo se-emo">${[...set].map(e => `<button class="adm-e ${e === cur ? 'act' : ''}" data-emo="${dsEsc(e)}">${dsEsc(e)}</button>`).join('')}</div>
      <div class="adm-cap">${this._t('se.own')}</div>
      <form class="se-add" id="se-own" autocomplete="off"><input class="se-in" id="se-own-in" maxlength="16" value="${dsEsc(cur || '')}">
        <button class="adm-x adm-save" type="submit">${this._t('admin.ok')}</button></form>
      <div class="adm-mf"><button class="adm-x" id="se-ic-cancel">${this._t('admin.cancel')}</button></div>
    </div></div>`;
  }

  _bindShopEd(el, redraw) {
    const root = el.querySelector('.se-wrap');
    const edit = fn => { const cat = this._shopEdGet(); if (!cat) return; fn(cat); this._shopEdPut(cat); redraw(); };
    root?.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      const i = this._shopEdSel;
      const j = parseInt(b.dataset.j, 10);
      switch (b.dataset.act) {
        case 'sel': this._shopEdSel = parseInt(b.dataset.i, 10); redraw(); break;
        case 'icon': this._shopEdIcon = { k: b.dataset.k, j }; redraw(); break;
        case 'idel': edit(cat => cat.categories[i].items.splice(j, 1)); break;
        case 'up': if (i > 0) { edit(cat => { const c = cat.categories; [c[i - 1], c[i]] = [c[i], c[i - 1]]; }); this._shopEdSel = i - 1; redraw(); } break;
        case 'down': edit(cat => { const c = cat.categories; if (i < c.length - 1) { [c[i + 1], c[i]] = [c[i], c[i + 1]]; this._shopEdSel = i + 1; } }); break;
        case 'cdel': {
          const c = this._shopEdGet()?.categories[i];
          if (c && confirm(this._t('se.delCatQ', { name: c.name, n: c.items.length }))) edit(cat => cat.categories.splice(i, 1));
          break;
        }
        case 'cadd': edit(cat => { cat.categories.push({ id: 'c' + Date.now().toString(36), icon: '🛒', name: this._t('se.newCat'), items: [] });
          this._shopEdSel = cat.categories.length - 1; }); break;
        case 'reset': if (confirm(this._t('se.resetQ'))) { this._shopEdPut(null); this._shopEdSel = 0; redraw(); } break;
      }
    });
    // Names: saved on change (blur / Enter), an empty product name deletes the product
    root?.querySelectorAll('input[data-f]').forEach(inp => inp.addEventListener('change', () => {
      const v = inp.value.trim();
      const i = this._shopEdSel;
      if (inp.dataset.f === 'cat') { if (v) edit(cat => { cat.categories[i].name = v; }); else redraw(); }
      else edit(cat => { const j = parseInt(inp.dataset.j, 10); if (v) cat.categories[i].items[j][1] = v; else cat.categories[i].items.splice(j, 1); });
    }));
    root?.querySelector('#se-add')?.addEventListener('submit', e => {
      e.preventDefault();
      const v = root.querySelector('#se-new').value.trim();
      if (!v) return;
      edit(cat => { const c = cat.categories[this._shopEdSel]; c.items.unshift([c.icon || '🛒', v]); });
      setTimeout(() => this.shadowRoot.getElementById('se-new')?.focus(), 0);
    });
    // Icon picker
    const modal = el.querySelector('.se-mc');
    if (modal) {
      const apply = emo => {
        const f = this._shopEdIcon; this._shopEdIcon = null;
        const v = String(emo || '').trim();
        if (!v) { redraw(); return; }
        edit(cat => { const c = cat.categories[this._shopEdSel]; if (f.k === 'cat') c.icon = v; else if (c.items[f.j]) c.items[f.j][0] = v; });
      };
      modal.querySelectorAll('[data-emo]').forEach(b => b.addEventListener('click', () => apply(b.dataset.emo)));
      modal.querySelector('#se-own').addEventListener('submit', e => { e.preventDefault(); apply(modal.querySelector('#se-own-in').value); });
      modal.querySelector('#se-ic-cancel').addEventListener('click', () => { this._shopEdIcon = null; redraw(); });
    }
  }

  /** Tap on the shopping card: large list popup (toggle) */
  _openShopping() {
    if (this._shopPopupEl?.isConnected) { this._closeShopping(); return; }
    this._shopCat = null;
    const tmp = document.createElement('div');
    tmp.innerHTML = `<div id="shop-overlay" class="sp-ov">
      <div class="sp-box">
        <div class="sp-top">
          <div><div class="sp-title">🛒 ${this._t('card.shopping')}</div><div class="sp-sub" id="sp-sub"></div></div>
          <div class="sp-x" id="sp-close">✕</div>
        </div>
        <form class="sp-add" id="sp-form" autocomplete="off">
          <input id="sp-in" type="text" enterkeyhint="done" placeholder="${dsEsc(this._t('shop.addPh'))}">
          <button type="submit">${this._t('shop.add')}</button>
        </form>
        <div class="sp-main">
          <div class="sp-body" id="sp-body"></div>
          <div class="sp-side">
            <div class="sp-quick" id="sp-quick"></div>
          </div>
        </div>
      </div>
    </div>`;
    const ov = tmp.firstElementChild;
    this.shadowRoot.appendChild(ov);
    this._shopPopupEl = ov;
    this._shopRefresh();
    ov.addEventListener('click', e => {
      if (e.target === ov || e.target.id === 'sp-close') { this._closeShopping(); return; }
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const uid = b.dataset.uid;
      switch (b.dataset.act) {
        case 'check': this._shopCall('update_item', { item: uid, status: 'completed' }); break;
        case 'undo': this._shopCall('update_item', { item: uid, status: 'needs_action' }); break;
        case 'inc': this._shopQty(uid, 1); break;
        case 'dec': this._shopQty(uid, -1); break;
        case 'del': this._shopCall('remove_item', { item: [uid] }); break;
        case 'clear': this._shopCall('remove_completed_items'); break;
        case 'quick': this._shopQuick(b.dataset.name); break;
        case 'cat': this._shopCat = b.dataset.cat; this._shopRefresh(); break;
        case 'cats': this._shopCat = null; this._shopRefresh(); break;
        case 'toggle': this._shopShowDone = !this._shopShowDone; this._shopRefresh(); break;
      }
    });
    const input = ov.querySelector('#sp-in');
    ov.querySelector('#sp-form').addEventListener('submit', e => {
      e.preventDefault();
      this._shopAdd(input.value);
      input.value = '';
      input.focus();
    });
    input.addEventListener('keydown', e => { if (e.key === 'Escape') this._closeShopping(); });
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7D: PUBLIC TRANSPORT CARD
  // Entity: YAML `transport_entity`, else the first sensor with a `departures` attribute (_transportEid)
  // Sidebar card → next 1 hour | popup → −30 min / +2 h
  // ═══════════════════════════════════════════════════════════════

  /** Badge colour by line type */
  _lineColor(type) {
    const m = { subway:'#f97316', tram:'#ef4444', bus:'#3b82f6', train:'#8b5cf6' };
    return m[type] || '#6b7280';
  }

  /** Sidebar card: departures within the next hour (max 5) */
  _transportHtml() {
    const eid = this._transportEid();
    if (!eid || !this._hass?.states[eid]) return '';
    const attr = this._hass.states[eid].attributes;
    const deps = (attr.departures || [])
      .filter(d => d.minutes_until_departure >= 0 && d.minutes_until_departure <= 60)
      .slice(0, 5);
    const station = dsEsc((attr.station_name || attr.friendly_name || '').trim().replace(/^-\s*/, ''));

    const rows = deps.length
      ? deps.map(d => {
          const delay = d.delay > 0 ? `<span style="color:#f87171;font-size:8px">+${d.delay}'</span>` : '';
          const rt    = d.is_realtime
            ? '<span style="color:#4ade80;font-size:8px">●</span>'
            : '<span style="color:rgba(var(--ds-fg-rgb),.25);font-size:8px">○</span>';
          const col = this._lineColor(d.transportation_type);
          return `<div style="display:flex;align-items:center;gap:5px;padding:3px 0;border-bottom:1px solid rgba(var(--ds-fg-rgb),.05)">
            <div style="font-size:10px;font-weight:600;color:rgb(var(--ds-fg-rgb));width:32px;flex-shrink:0">${d.departure_time}</div>
            <div style="background:${col};border-radius:4px;padding:1px 5px;font-size:9px;font-weight:700;color:#fff;flex-shrink:0">${d.line}</div>
            <div style="font-size:9px;color:rgba(var(--ds-fg-rgb),.65);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.destination}</div>
            <div style="display:flex;align-items:center;gap:2px;flex-shrink:0">${delay}${rt}</div>
            <div style="font-size:9px;color:rgba(var(--ds-fg-rgb),.4);width:18px;text-align:right;flex-shrink:0">${d.platform || ''}</div>
          </div>`;
        }).join('')
      : `<div style="font-size:10px;color:rgba(var(--ds-fg-rgb),.35);padding:6px 0">${this._t('transit.none1h')}</div>`;

    return `<div class="lc" id="transport-card" style="cursor:pointer">
      <div class="lbl" style="display:flex;justify-content:space-between">
        <span>🚇 ${station}</span>
        <span style="color:rgba(var(--ds-fg-rgb),.25);font-size:7px">${this._t('transit.next1h')}</span>
      </div>
      ${rows}
      <div style="margin-top:5px;font-size:8px;color:rgba(var(--ds-fg-rgb),.3);text-align:center">${this._t('transit.all')}</div>
    </div>`;
  }

  /**
   * Draws the transport popup into the Shadow DOM. _render() rewrites the Shadow DOM on every
   * HA update, so while the popup is open (_trOpen) it is mounted again after each render with
   * fresh departures, keeping its scroll position. It closes by itself after DS_TR_POPUP_MS
   * without interaction; a re-render does not restart that timer.
   */
  _trMountPopup() {
    this.shadowRoot.getElementById('tr-overlay')?.remove();
    const tmp = document.createElement('div');
    tmp.innerHTML = this._transportPopupHtml();
    const ov = tmp.firstElementChild;
    if (!ov) { this._trClosePopup(); return; }
    this.shadowRoot.appendChild(ov);
    const box = ov.firstElementChild;
    if (this._trScroll) box.scrollTop = this._trScroll;
    box.addEventListener('scroll', () => { this._trScroll = box.scrollTop; this._trArmTimer(); }, { passive: true });
    ['pointerdown', 'wheel', 'touchstart'].forEach(ev => box.addEventListener(ev, () => this._trArmTimer(), { passive: true }));
    ov.addEventListener('click', e => { if (e.target === ov) this._trClosePopup(); });
    ov.querySelector('#tr-close')?.addEventListener('click', () => this._trClosePopup());
    if (!this._trTimer) this._trArmTimer();
  }

  /** (Re)starts the auto-close timer of the transport popup */
  _trArmTimer() {
    clearTimeout(this._trTimer);
    this._trTimer = setTimeout(() => this._trClosePopup(), this._trPopupMs || DS_TR_POPUP_MS);
  }

  _trClosePopup() {
    clearTimeout(this._trTimer);
    this._trTimer = null;
    this._trOpen = false;
    this.shadowRoot?.getElementById('tr-overlay')?.remove();
  }

  /** Popup: all departures −30 min / +2 h */
  _transportPopupHtml() {
    const eid = this._transportEid();
    if (!eid || !this._hass?.states[eid]) return '';
    const attr = this._hass.states[eid].attributes;
    const deps = (attr.departures || [])
      .filter(d => d.minutes_until_departure >= -30 && d.minutes_until_departure <= 120);
    const station = dsEsc((attr.station_name || attr.friendly_name || '').trim().replace(/^-\s*/, ''));

    const rows = deps.map(d => {
      const past  = d.minutes_until_departure < 0;
      const delay = d.delay > 0
        ? `<span style="background:#ef4444;border-radius:3px;padding:0 3px;font-size:8px;color:#fff">+${d.delay}'</span>` : '';
      const rt  = d.is_realtime ? '<span style="color:rgb(var(--ds-ok-rgb))">●</span>' : '<span style="color:rgba(var(--ds-fg-rgb),.25)">○</span>';
      const col = this._lineColor(d.transportation_type);
      const minTxt = past
        ? this._t('transit.minAgo', { n: Math.abs(d.minutes_until_departure) })
        : this._t('transit.min', { n: d.minutes_until_departure });
      const notices = d.notices?.length
        ? `<div style="font-size:8px;color:rgb(var(--ds-warn-rgb));margin-top:1px">${d.notices.join(', ')}</div>` : '';
      return `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(var(--ds-fg-rgb),.06);opacity:${past ? '.45' : '1'}">
        <div style="width:38px;flex-shrink:0">
          <div style="font-size:12px;font-weight:600;color:rgb(var(--ds-fg-rgb))">${d.departure_time}</div>
          <div style="font-size:9px;color:rgba(var(--ds-fg-rgb),.4)">${minTxt}</div>
        </div>
        <div style="background:${col};border-radius:5px;padding:2px 7px;font-size:10px;font-weight:700;color:#fff;flex-shrink:0;min-width:32px;text-align:center">${d.line}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:11px;color:rgba(var(--ds-fg-rgb),.9);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.destination}</div>
          ${notices}
        </div>
        <div style="display:flex;align-items:center;gap:4px;flex-shrink:0">${delay}${rt}</div>
        <div style="font-size:10px;color:rgba(var(--ds-fg-rgb),.5);width:20px;text-align:center;flex-shrink:0">${d.platform || ''}</div>
      </div>`;
    }).join('') || `<div style="color:rgba(var(--ds-fg-rgb),.4);padding:12px 0;text-align:center">${this._t('transit.noneRange')}</div>`;

    return `<div id="tr-overlay" style="position:fixed;inset:0;z-index:9999;
      background:rgba(var(--ds-shade-rgb),.8);backdrop-filter:blur(var(--ds-glass-blur));
      display:flex;align-items:center;justify-content:center">
      <div style="width:520px;max-width:92vw;max-height:85vh;overflow-y:auto;
        background:var(--ds-popup-bg);
        border:1px solid rgba(var(--ds-fg-rgb),.12);border-radius:calc(20px * var(--ds-radius-k));padding:20px;
        scrollbar-width:none;position:relative">
        <style>#tr-overlay ::-webkit-scrollbar{display:none}</style>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
          <div>
            <div style="font-size:16px;font-weight:600;color:rgb(var(--ds-fg-rgb))">🚇 ${station}</div>
            <div style="font-size:10px;color:rgba(var(--ds-fg-rgb),.4);margin-top:2px">${this._t('transit.range')}</div>
          </div>
          <div id="tr-close" style="width:28px;height:28px;border-radius:50%;
            background:rgba(var(--ds-fg-rgb),.1);border:1px solid rgba(var(--ds-fg-rgb),.15);
            cursor:pointer;display:flex;align-items:center;justify-content:center;
            font-size:13px;color:rgba(var(--ds-fg-rgb),.8)">✕</div>
        </div>
        <div style="display:flex;gap:10px;margin-bottom:10px">
          <span style="font-size:9px;color:rgba(var(--ds-fg-rgb),.4)"><span style="color:rgb(var(--ds-ok-rgb))">●</span> ${this._t('transit.realtime')}</span>
          <span style="font-size:9px;color:rgba(var(--ds-fg-rgb),.4)"><span style="color:rgba(var(--ds-fg-rgb),.25)">○</span> ${this._t('transit.scheduled')}</span>
        </div>
        <div style="display:flex;font-size:8px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
          color:rgba(var(--ds-fg-rgb),.3);padding-bottom:4px;border-bottom:1px solid rgba(var(--ds-fg-rgb),.08)">
          <span style="width:38px">${this._t('transit.colTime')}</span>
          <span style="width:50px;margin-left:8px">${this._t('transit.colLine')}</span>
          <span style="flex:1;margin-left:8px">${this._t('transit.colDest')}</span>
          <span style="width:20px;text-align:center">${this._t('transit.colPlat')}</span>
        </div>
        ${rows}
      </div>
    </div>`;
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7G: ELECTRICITY CARD (work package 03.06)
  // Source of truth: HA Energy Dashboard prefs (energy/get_prefs). The admin manages sources and
  // devices there; the card only reads them. Consumption = daily `change` of the long-term statistics.
  // ═══════════════════════════════════════════════════════════════

  /** Starts loading once and refreshes every 5 minutes (called from set hass) */
  _enInit() {
    if (this._enTimer || !this._hass?.callWS) return;
    this._enTimer = setInterval(() => this._enLoad(), 5 * 60e3);
    this._enLoad();
  }

  /**
   * Normalised Energy prefs: { grid: [{from, to, price}], solar: [ids], battery: [{from, to}],
   * devices: [{id, name, rate}] }. Handles both the flat grid format and the newer flow_from/flow_to one.
   */
  _enParsePrefs(prefs) {
    const out = { grid: [], solar: [], battery: [], devices: [] };
    const priceOf = f => {
      if (f?.entity_energy_price) {
        const v = parseFloat(this._hass?.states?.[f.entity_energy_price]?.state);
        if (!isNaN(v)) return v;
      }
      return typeof f?.number_energy_price === 'number' ? f.number_energy_price : null;
    };
    for (const src of prefs?.energy_sources || []) {
      if (src.type === 'grid') {
        if (Array.isArray(src.flow_from) || Array.isArray(src.flow_to)) {
          (src.flow_from || []).forEach(f => out.grid.push({ from: f.stat_energy_from, to: null, price: priceOf(f) }));
          (src.flow_to || []).forEach(f => out.grid.push({ from: null, to: f.stat_energy_to, price: null }));
        } else {
          out.grid.push({ from: src.stat_energy_from || null, to: src.stat_energy_to || null, price: priceOf(src) });
        }
      } else if (src.type === 'solar' && src.stat_energy_from) {
        out.solar.push(src.stat_energy_from);
      } else if (src.type === 'battery') {
        out.battery.push({ from: src.stat_energy_from || null, to: src.stat_energy_to || null });
      }
    }
    for (const d of prefs?.device_consumption || []) {
      if (d.stat_consumption) out.devices.push({ id: d.stat_consumption, name: d.name || null, rate: d.stat_rate || null });
    }
    return out;
  }

  /** Fetches prefs + daily statistics (start of month or 7 days back, whichever is earlier) */
  async _enLoad() {
    if (!this._hass?.callWS || this._enBusy) return;
    this._enBusy = true;
    try {
      const prefs = await this._hass.callWS({ type: 'energy/get_prefs' });
      const p = this._enParsePrefs(prefs);
      const ids = [...new Set([
        ...p.grid.flatMap(g => [g.from, g.to]), ...p.solar,
        ...p.battery.flatMap(b => [b.from, b.to]), ...p.devices.map(d => d.id),
      ].filter(Boolean))];
      // 40 days back covers the month so far and the last 7 days in any time zone
      const start = new Date(Date.now() - 40 * 86400e3);
      const stats = ids.length ? await this._hass.callWS({
        type: 'recorder/statistics_during_period', start_time: start.toISOString(),
        period: 'day', statistic_ids: ids, types: ['change'], units: { energy: 'kWh' },
      }) : {};
      // stats → { id: { 'YYYY-MM-DD': kWh } } (day of the bucket start in the HA time zone)
      const byDay = {};
      for (const [id, rows] of Object.entries(stats || {})) {
        byDay[id] = {};
        (rows || []).forEach(r => {
          const v = Number(r.change);
          const k = this._enKey(new Date(r.start));
          if (isFinite(v)) byDay[id][k] = (byDay[id][k] || 0) + v;
        });
      }
      this._en = { prefs: p, byDay, start, at: Date.now(), err: null };
    } catch (e) {
      console.warn('DeepSpace: energy data could not be loaded', e);
      this._en = Object.assign({}, this._en, { err: e?.message || String(e), at: Date.now() });
    }
    this._enBusy = false;
    if (!this._adminOpen && !this._dragging) this._render(); else this._renderPending = true;
  }

  /**
   * 'YYYY-MM-DD' of a moment in the HA time zone. HA cuts the daily statistics at midnight of its own
   * zone; a device in another zone (the wall tablet ran on GMT) would otherwise miss "today".
   */
  _enKey(t) {
    const tz = this._hass?.config?.time_zone;
    if (tz) {
      try {
        if (this._enFmtTz !== tz) {
          this._enFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
          this._enFmtTz = tz;
        }
        const p = {};
        this._enFmt.formatToParts(t).forEach(x => { p[x.type] = x.value; });
        if (p.year && p.month && p.day) return `${p.year}-${p.month}-${p.day}`;
      } catch (e) { /* unknown zone → browser zone */ }
    }
    return dsDayKey(t);
  }

  /** Today's key in the HA time zone */
  _enToday() { return this._enKey(new Date()); }

  /** kWh of one statistic on a day ('YYYY-MM-DD' key) */
  _enStat(id, day) { return id ? (this._en?.byDay?.[id]?.[day] || 0) : 0; }

  /** Home consumption of a day: grid in − grid out + solar + battery out − battery in; no grid/solar → device sum */
  _enHomeDay(day) {
    const p = this._en?.prefs;
    if (!p) return 0;
    if (!p.grid.length && !p.solar.length && !p.battery.length) {
      return p.devices.reduce((a, d) => a + this._enStat(d.id, day), 0);
    }
    let v = 0;
    p.grid.forEach(g => { v += this._enStat(g.from, day) - this._enStat(g.to, day); });
    p.solar.forEach(id => { v += this._enStat(id, day); });
    p.battery.forEach(b => { v += this._enStat(b.from, day) - this._enStat(b.to, day); });
    return Math.max(0, v);
  }

  /** Grid price per kWh (first grid source with a price) */
  _enPrice() { return this._en?.prefs?.grid.find(g => g.price != null)?.price ?? null; }

  /** "4.3 kWh" (1 decimal under 100) */
  _enKwh(v) {
    const n = Number(v) || 0;
    return n.toLocaleString(this._locale(), { maximumFractionDigits: n < 100 ? 1 : 0, minimumFractionDigits: n < 100 ? 1 : 0 }) + ' kWh';
  }

  /** Money in the HA currency (cost = kWh × price); '' without a price */
  _enMoney(kwh) {
    const pr = this._enPrice();
    if (pr == null) return '';
    try {
      return (kwh * pr).toLocaleString(this._locale(), { style: 'currency', currency: this._hass?.config?.currency || 'EUR' });
    } catch (e) { return (kwh * pr).toFixed(2); }
  }

  /** Bottom bar value: today's kWh · cost, '—' while loading / without sources */
  _enBarValue() {
    const p = this._en?.prefs;
    if (!p || (!p.grid.length && !p.solar.length && !p.devices.length)) return '—';
    const kwh = this._enHomeDay(this._enToday());
    const m = this._enMoney(kwh);
    return this._enKwh(kwh) + (m ? ' · ' + m : '');
  }

  /** Bottom bar box: "⚡ Electricity / 4.3 kWh · €1.33" (a tap opens the popup) */
  _enBarHtml() {
    return dsQiHtml('⚡ ' + this._t('card.energy'), this._enBarValue(), 'blue', `title="${dsEsc(this._t('en.today'))}"`)
      .replace('class="qi"', 'class="qi en-card"');
  }

  // ── Electricity popup: summary, devices, last 7 days (+ flow animation, step 3) ──

  /** Short device name: friendly name without the usual energy suffixes */
  _enName(id, name) {
    if (name) return name;
    const fn = this._hass?.states?.[id]?.attributes?.friendly_name || id;
    return String(fn).replace(/\s+(total energy|energy consumption|energy)$/i, '') || fn;
  }

  /** Live power of a device in W (stat_rate entity, kW converted), null if unknown */
  _enWatts(id) {
    const st = id && this._hass?.states?.[id];
    const v = parseFloat(st?.state);
    if (!st || isNaN(v)) return null;
    return String(st.attributes?.unit_of_measurement || 'W').toLowerCase() === 'kw' ? v * 1000 : v;
  }

  /**
   * Rows of the device list: Energy "device consumption" entries; without any, the grid sources
   * (this home's prefs list single appliances as grid sources). Adds "Other" for untracked consumption.
   */
  _enItems(day) {
    const p = this._en?.prefs;
    if (!p) return { list: [], sources: false };
    const sources = !p.devices.length;
    const base = sources
      ? p.grid.filter(g => g.from).map(g => ({ id: g.from }))
      : p.devices.map(d => ({ id: d.id, name: d.name, rate: d.rate }));
    const list = base.map(d => ({
      id: d.id, name: this._enName(d.id, d.name), w: this._enWatts(d.rate),
      today: this._enStat(d.id, day), month: this._enMonth(d.id),
    }));
    if (!sources && (p.grid.length || p.solar.length)) {
      const rest = this._enHomeDay(day) - list.reduce((a, d) => a + d.today, 0);
      if (rest > 0.05) list.push({ id: null, name: this._t('en.other'), w: null, today: rest, month: null, other: true });
    }
    list.sort((a, b) => (!!a.other - !!b.other) || (b.today - a.today) || (b.month || 0) - (a.month || 0));
    return { list, sources };
  }

  /** Month-to-date kWh of one statistic (id) or of the home (no id) */
  _enMonth(id) {
    const today = this._enToday();
    let v = 0;
    for (let k = today.slice(0, 8) + '01'; k <= today; k = dsKeyAdd(k, 1)) {
      v += id === undefined ? this._enHomeDay(k) : this._enStat(id, k);
    }
    return v;
  }

  _enPopupHtml() {
    const today = this._enToday();
    const yday = dsKeyAdd(today, -1);
    const p = this._en?.prefs;
    const has = p && (p.grid.length || p.solar.length || p.devices.length);
    const tile = (lbl, kwh, hi) => `<div class="en-tile${hi ? ' en-hi' : ''}"><small>${lbl}</small>
      <b>${this._enKwh(kwh)}</b><span>${this._enMoney(kwh) || '&nbsp;'}</span></div>`;
    const homeT = has ? this._enHomeDay(today) : 0;

    // Device / source list (share bar relative to the biggest consumer today)
    const { list, sources } = this._enItems(today);
    const max = Math.max(0.001, ...list.map(d => d.today));
    const rows = list.map(d => `<div class="en-row${d.other ? ' en-other' : ''}">
        <span class="en-nm">${dsEsc(d.name)}${d.w != null ? `<i>${Math.round(d.w).toLocaleString(this._locale())} W</i>` : ''}</span>
        <span class="en-bar"><span style="width:${Math.round(d.today / max * 100)}%"></span></span>
        <span class="en-v">${this._enKwh(d.today)}</span>
        <span class="en-m">${d.month != null ? this._enKwh(d.month) : ''}</span>
      </div>`).join('') || `<div class="en-none">${this._t('en.noData')}</div>`;

    // Last 7 days (home consumption), today highlighted
    const days = [...Array(7)].map((_, i) => dsKeyAdd(today, i - 6));
    const vals = days.map(d => (has ? this._enHomeDay(d) : 0));
    const vmax = Math.max(0.001, ...vals);
    const week = days.map((d, i) => `<div class="en-day${i === 6 ? ' en-hi' : ''}">
        <em>${vals[i] >= 0.05 ? vals[i].toLocaleString(this._locale(), { maximumFractionDigits: vals[i] < 10 ? 1 : 0 }) : ''}</em>
        <span><span style="height:${Math.max(2, Math.round(vals[i] / vmax * 100))}%"></span></span>
        <small>${dsEsc(new Date(d + 'T12:00:00Z').toLocaleDateString(this._locale(), { weekday: 'short', timeZone: 'UTC' }))}</small>
      </div>`).join('');

    const at = this._en?.at ? new Date(this._en.at).toLocaleTimeString(this._locale(), { hour: '2-digit', minute: '2-digit' }) : '—';
    const price = this._enPrice();
    const sub = [this._t('en.updated', { t: at }),
      price != null ? this._enMoney(1) + ' / kWh' : ''].filter(Boolean).join(' · ');

    return `<div id="en-overlay" lang="${this._lang()}" style="position:fixed;inset:0;z-index:9999;background:rgba(var(--ds-shade-rgb),.8);
      backdrop-filter:blur(var(--ds-glass-blur));-webkit-backdrop-filter:blur(var(--ds-glass-blur));display:flex;align-items:center;justify-content:center">
      <div class="en-box">
        <style>
          #en-overlay ::-webkit-scrollbar{display:none}
          #en-overlay .en-box{width:580px;max-width:94vw;max-height:88vh;overflow-y:auto;box-sizing:border-box;
            background:var(--ds-popup-bg);border:1px solid rgba(var(--ds-fg-rgb),.12);
            border-radius:calc(20px * var(--ds-radius-k));padding:16px 18px;scrollbar-width:none;color:rgb(var(--ds-fg-rgb));font-size:12px}
          #en-overlay .en-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
          #en-overlay .en-hd b{font-size:16px;font-weight:600}
          #en-overlay .en-hd small{display:block;font-size:10px;color:rgba(var(--ds-fg-rgb),.4);margin-top:2px}
          #en-overlay #en-close{width:28px;height:28px;border-radius:50%;background:rgba(var(--ds-fg-rgb),.1);
            border:1px solid rgba(var(--ds-fg-rgb),.15);cursor:pointer;display:flex;align-items:center;justify-content:center;
            font-size:13px;color:rgba(var(--ds-fg-rgb),.8);flex-shrink:0}
          #en-overlay .en-tiles{display:flex;gap:8px;margin-bottom:12px}
          #en-overlay .en-tile{flex:1;background:rgba(var(--ds-fg-rgb),.05);border:1px solid rgba(var(--ds-fg-rgb),.1);
            border-radius:calc(12px * var(--ds-radius-k));padding:8px 10px;display:flex;flex-direction:column;gap:2px}
          #en-overlay .en-tile.en-hi{background:rgba(var(--ds-info-rgb),.1);border-color:rgba(var(--ds-info-rgb),.35)}
          #en-overlay .en-tile small,#en-overlay .en-sec{font-size:9px;font-weight:600;letter-spacing:.06em;
            text-transform:uppercase;color:rgba(var(--ds-fg-rgb),.4)}
          #en-overlay .en-tile b{font-size:17px;font-weight:600}
          #en-overlay .en-tile.en-hi b{color:rgb(var(--ds-info-rgb))}
          #en-overlay .en-tile span{font-size:11px;color:rgba(var(--ds-fg-rgb),.55)}
          #en-overlay .en-sec{display:flex;justify-content:space-between;margin:4px 0 6px;
            padding-bottom:4px;border-bottom:1px solid rgba(var(--ds-fg-rgb),.08)}
          #en-overlay .en-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid rgba(var(--ds-fg-rgb),.05)}
          #en-overlay .en-nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
          #en-overlay .en-nm i{font-style:normal;font-size:10px;color:rgb(var(--ds-warn-rgb));margin-left:6px}
          #en-overlay .en-bar{width:90px;height:6px;border-radius:calc(3px * var(--ds-radius-k));background:rgba(var(--ds-fg-rgb),.08);flex-shrink:0;overflow:hidden}
          #en-overlay .en-bar span{display:block;height:100%;border-radius:calc(3px * var(--ds-radius-k));background:rgb(var(--ds-info-rgb))}
          #en-overlay .en-other .en-bar span{background:rgba(var(--ds-fg-rgb),.3)}
          #en-overlay .en-other .en-nm{color:rgba(var(--ds-fg-rgb),.55)}
          #en-overlay .en-v{width:62px;text-align:right;flex-shrink:0;font-weight:600}
          #en-overlay .en-m{width:62px;text-align:right;flex-shrink:0;color:rgba(var(--ds-fg-rgb),.45);font-size:11px}
          #en-overlay .en-none{color:rgba(var(--ds-fg-rgb),.4);padding:12px 0;text-align:center}
          #en-overlay .en-week{display:flex;gap:6px;height:96px;margin-top:4px}
          #en-overlay .en-day{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}
          #en-overlay .en-day em{font-style:normal;font-size:9px;color:rgba(var(--ds-fg-rgb),.55);height:11px}
          #en-overlay .en-day>span{flex:1;width:100%;max-width:34px;display:flex;align-items:flex-end}
          #en-overlay .en-day>span span{display:block;width:100%;border-radius:4px 4px 2px 2px;background:rgba(var(--ds-info-rgb),.45)}
          #en-overlay .en-day.en-hi>span span{background:rgb(var(--ds-info-rgb))}
          #en-overlay .en-day small{font-size:9px;color:rgba(var(--ds-fg-rgb),.45)}
          #en-overlay #en-flow{margin:-4px 0 8px}
          #en-overlay #en-flow svg{display:block;width:100%;height:auto}
          #en-overlay .en-ln{fill:none;stroke:rgba(var(--ds-fg-rgb),.1)}
          #en-overlay .en-fl{fill:none;stroke-dasharray:1 9;stroke-linecap:round;animation:en-flow linear infinite}
          #en-overlay .en-fl.en-rev{animation-direction:reverse}
          #en-overlay .en-nd{fill:rgba(var(--ds-bg0-rgb),.85);stroke-width:1.5}
          #en-overlay .en-tx{fill:rgba(var(--ds-fg-rgb),.75);font-size:9px}
          #en-overlay .en-tx b,#en-overlay .en-tb{fill:rgb(var(--ds-fg-rgb));font-weight:600}
          @keyframes en-flow{to{stroke-dashoffset:-20}}
          #en-overlay .en-day.en-hi small{color:rgb(var(--ds-info-rgb));font-weight:600}
        </style>
        <div class="en-hd">
          <div><b>⚡ ${this._t('card.energy')}</b><small>${sub}</small></div>
          <div id="en-close">✕</div>
        </div>
        <div id="en-flow">${has ? this._enFlowSvg(today) : ''}</div>
        <div class="en-tiles">
          ${tile(this._t('en.today'), homeT, true)}
          ${tile(this._t('en.yesterday'), has ? this._enHomeDay(yday) : 0)}
          ${tile(this._t('en.month'), has ? this._enMonth() : 0)}
        </div>
        <div class="en-sec"><span>${this._t(sources ? 'en.sources' : 'en.devices')}</span>
          <span>${this._t('en.today')} · ${this._t('en.month')}</span></div>
        ${rows}
        <div class="en-sec" style="margin-top:12px"><span>${this._t('en.week')}</span><span>kWh</span></div>
        <div class="en-week">${week}</div>
      </div>
    </div>`;
  }

  /**
   * Energy flow diagram (own SVG): sources (grid, solar, battery) → home → devices.
   * Line width ∝ today's kWh, dot speed ∝ share; zero flows are drawn faint without dots.
   * The animation phase follows the wall clock (negative delay), so remounts do not make the dots jump.
   */
  _enFlowSvg(day) {
    const p = this._en.prefs;
    const W = 560, H = 150, hx = 250, hy = 75;
    const colors = { grid: '#60a5fa', solar: '#fbbf24', battery: '#4ade80', home: '#a78bfa', dev: '#60a5fa', other: 'rgba(255,255,255,.45)' };
    const sum = (ids) => ids.reduce((a, id) => a + this._enStat(id, day), 0);
    const kwh = v => v.toLocaleString(this._locale(), { maximumFractionDigits: v < 10 ? 1 : 0, minimumFractionDigits: v < 10 ? 1 : 0 });
    const esc = dsEsc;

    // Left: sources with today's net value (positive = towards the home)
    const src = [];
    if (p.solar.length) src.push({ k: 'solar', ic: '☀', lbl: this._t('en.solar'), v: sum(p.solar) });
    if (p.grid.length) {
      const v = sum(p.grid.map(g => g.from).filter(Boolean)) - sum(p.grid.map(g => g.to).filter(Boolean));
      src.push({ k: 'grid', ic: '⚡', lbl: this._t('en.grid'), v });
    }
    if (p.battery.length) {
      src.push({ k: 'battery', ic: '🔋', lbl: this._t('en.battery'),
        v: sum(p.battery.map(b => b.from).filter(Boolean)) - sum(p.battery.map(b => b.to).filter(Boolean)) });
    }
    // Right: devices (or grid sources), at most 5 nodes; the rest goes into "Other"
    let devs = this._enItems(day).list;
    if (devs.length > 5) {
      const rest = devs.slice(4).reduce((a, d) => a + d.today, 0);
      devs = devs.slice(0, 4).concat({ name: this._t('en.other'), today: rest, other: true });
    }
    const home = this._enHomeDay(day);
    const max = Math.max(0.001, home, ...src.map(x => Math.abs(x.v)), ...devs.map(d => d.today));
    const now = Date.now() / 1000;

    // One link: faint base line + animated dots when something flows
    const link = (x1, y1, x2, y2, v, col, rev) => {
      const mx = (x1 + x2) / 2;
      const d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
      const a = Math.abs(v), w = (1.2 + 3.8 * a / max).toFixed(1);
      if (a < 0.01) return `<path class="en-ln" d="${d}" stroke-width="1" stroke-dasharray="2 4"/>`;
      const dur = Math.max(0.7, 3.2 - 2.5 * a / max);
      return `<path class="en-ln" d="${d}" stroke-width="${w}"/>
        <path class="en-fl${rev ? ' en-rev' : ''}" d="${d}" stroke="${col}" stroke-width="${(+w + 1.4).toFixed(1)}"
          style="animation-duration:${dur.toFixed(2)}s;animation-delay:-${(now % dur).toFixed(2)}s"/>`;
    };
    const node = (x, y, r, col, ic) => `<circle class="en-nd" cx="${x}" cy="${y}" r="${r}" stroke="${col}"/>
      <text x="${x}" y="${y + r * 0.36}" text-anchor="middle" font-size="${Math.round(r * 0.95)}">${ic}</text>`;

    let svg = '';
    // Sources (x=60), spread vertically
    const sy = i => (src.length === 1 ? hy : 22 + i * ((H - 44) / Math.max(1, src.length - 1)));
    const sr = src.length > 1 ? 15 : 20;
    src.forEach((x, i) => {
      const y = sy(i);
      svg += link(60 + sr, y, hx - 26, hy, x.v, colors[x.k], x.v < 0);
    });
    // Devices (x=420), spread vertically
    const dy = i => (devs.length === 1 ? hy : 15 + i * ((H - 30) / Math.max(1, devs.length - 1)));
    devs.forEach((d, i) => { svg += link(hx + 26, hy, 420 - 12, dy(i), d.today, d.other ? colors.other : colors.dev); });
    src.forEach((x, i) => {
      const y = sy(i);
      svg += node(60, y, sr, colors[x.k], x.ic);
      svg += `<text class="en-tx" x="${60 + sr + 6}" y="${y - sr * 0.35}">${esc(x.lbl)} <tspan class="en-tb">${kwh(Math.abs(x.v))}</tspan></text>`;
    });
    svg += node(hx, hy, 26, colors.home, '🏠');
    svg += `<text class="en-tx" x="${hx}" y="${hy + 40}" text-anchor="middle">${esc(this._t('en.home'))} <tspan class="en-tb">${kwh(home)} kWh</tspan></text>`;
    devs.forEach((d, i) => {
      const y = dy(i);
      const nm = d.name.length > 16 ? d.name.slice(0, 15) + '…' : d.name;
      svg += node(420, y, 12, d.other ? colors.other : colors.dev, '•');
      svg += `<text class="en-tx" x="438" y="${y + 3}">${esc(nm)} <tspan class="en-tb">${kwh(d.today)}</tspan></text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(this._t('en.flow'))}">${svg}</svg>`;
  }

  /** Opens/closes the popup; stale data (> 1 min) is refreshed on open */
  _enTogglePopup() {
    if (this._enOpen) { this._enClosePopup(); return; }
    this._enOpen = true;
    this._enScroll = 0;
    this._enMountPopup();
    if (!this._en || Date.now() - (this._en.at || 0) > 60e3) this._enLoad();
  }

  /** (Re)mounts the popup with fresh content; called after every render while open */
  _enMountPopup() {
    this.shadowRoot.getElementById('en-overlay')?.remove();
    const tmp = document.createElement('div');
    tmp.innerHTML = this._enPopupHtml();
    const ov = tmp.firstElementChild;
    this.shadowRoot.appendChild(ov);
    const box = ov.firstElementChild;
    if (this._enScroll) box.scrollTop = this._enScroll;
    box.addEventListener('scroll', () => { this._enScroll = box.scrollTop; this._enArmTimer(); }, { passive: true });
    box.addEventListener('pointerdown', () => this._enArmTimer());
    ov.addEventListener('click', e => { if (e.target === ov) this._enClosePopup(); });
    ov.querySelector('#en-close')?.addEventListener('click', () => this._enClosePopup());
    if (!this._enPopTimer) this._enArmTimer();
  }

  /** Auto-close after 60 s without interaction (like the transport popup) */
  _enArmTimer() {
    clearTimeout(this._enPopTimer);
    this._enPopTimer = setTimeout(() => this._enClosePopup(), 60e3);
  }

  _enClosePopup() {
    clearTimeout(this._enPopTimer);
    this._enPopTimer = null;
    this._enOpen = false;
    this.shadowRoot?.getElementById('en-overlay')?.remove();
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7E: INTERNET POPUP (work package 03.07)
  // Tap on the internet card → all FRITZ!Box details. While open only its body is refreshed
  // (like the shopping popup); it closes itself after a period without touch (like the transport popup).
  // ═══════════════════════════════════════════════════════════════

  /** Toggles the internet details popup */
  _openNet() {
    if (this._netPopupEl?.isConnected) { this._closeNet(); return; }
    const tmp = document.createElement('div');
    tmp.innerHTML = `<div id="net-overlay" class="np-ov"><div class="np-box">
        <div class="np-top">
          <div><div class="np-title">🌐 ${this._t('card.internet')}</div><div class="np-sub">${dsEsc(this._netDevName())}</div></div>
          <div class="np-x" id="np-close">✕</div>
        </div>
        <div id="np-body"></div>
      </div></div>`;
    const ov = tmp.firstElementChild;
    this.shadowRoot.appendChild(ov);
    this._netPopupEl = ov;
    this._netRefresh();
    const arm = () => {
      clearTimeout(this._netTimer);
      this._netTimer = setTimeout(() => this._closeNet(), this._trPopupMs || 60000);
    };
    arm();
    ['pointerdown', 'wheel', 'touchstart'].forEach(ev => ov.addEventListener(ev, arm, { passive: true }));
    ov.addEventListener('click', e => { if (e.target === ov || e.target.id === 'np-close') this._closeNet(); });
  }

  _closeNet() {
    clearTimeout(this._netTimer);
    this._netPopupEl?.remove();
    this._netPopupEl = null;
    if (this._renderPending) { this._renderPending = false; this._render(); }
  }

  /** Refreshes the open popup's body with the current states */
  _netRefresh() {
    const body = this._netPopupEl?.querySelector('#np-body');
    if (body) body.innerHTML = this._netPopupBody();
  }

  /** Name of the FRITZ!Box device (HA registry), for the popup subtitle */
  _netDevName() {
    const eid = dsNetEid(this, 'connection', 'binary_sensor');
    const dev = this._hass?.devices?.[this._hass?.entities?.[eid]?.device_id];
    return dev?.name_by_user || dev?.name || 'FRITZ!Box';
  }

  /** Popup body: live speed tiles + detail rows (a row is left out if its entity is missing) */
  _netPopupBody() {
    const n = dsNetData(this), loc = this._locale();
    const num = (v, d = 1) => (isNaN(v) ? '—' : v.toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d }));
    const when = ts => new Date(ts).toLocaleString(loc, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const tile = (cls, dir, label, v, max) => {
      const raw = max > 0 && !isNaN(v) ? (v / max) * 100 : NaN;
      return `<div class="np-tile ${cls}">
        <div class="np-tl">${dir} ${label}</div>
        <div class="np-tv"><b>${dsNetFmt(this, v)}</b> Mbit/s</div>
        <div class="net-bar"><i style="width:${dsNetPct(v, max).toFixed(1)}%"></i></div>
        <div class="np-tp">${isNaN(raw) ? '' : this._t('net.ofLine', { p: num(raw, raw < 10 ? 1 : 0), max: dsNetFmt(this, max) })}</div>
      </div>`;
    };
    const rows = [];
    const row = (label, val, cls = '') => rows.push(`<div class="np-row"><span>${label}</span><b class="${cls}">${val}</b></div>`);
    row(this._t('net.conn'), this._t(n.online ? 'net.online' : 'net.offline'), n.online ? 'ok' : 'bad');
    const link = dsNetSt(this, 'link', 'binary_sensor')?.state;
    if (link) row(this._t('net.link'), this._t(link === 'on' ? 'net.linkUp' : 'net.linkDown'), link === 'on' ? 'ok' : 'bad');
    if (n.online && n.since) row(this._t('net.uptime'), `${dsNetDur(this, n.since)}<small>${this._t('net.since', { t: when(n.since) })}</small>`);
    if (!isNaN(n.maxDown) || !isNaN(n.maxUp)) row(this._t('net.maxRate'), `↓ ${dsNetFmt(this, n.maxDown)} · ↑ ${dsNetFmt(this, n.maxUp)} Mbit/s`);
    const amount = key => {
      const st = dsNetSt(this, key), v = parseFloat(st?.state);
      return isNaN(v) ? null : `${num(v)} ${dsEsc(st.attributes?.unit_of_measurement || 'GB')}`;
    };
    const rx = amount('gb_received'), tx = amount('gb_sent');
    if (rx) row(this._t('net.rx'), rx);
    if (tx) row(this._t('net.tx'), tx);
    const restart = Date.parse(dsNetSt(this, 'last_restart')?.state);
    if (!isNaN(restart)) row(this._t('net.restart'), when(restart));
    const cpu = dsNetSt(this, 'cpu_temperature'), cv = parseFloat(cpu?.state);
    if (!isNaN(cv)) row(this._t('net.cpu'), `${num(cv, 0)} ${dsEsc(cpu.attributes?.unit_of_measurement || '°C')}`, cv >= 85 ? 'warn' : '');
    const fw = this._hass?.states?.[dsNetEid(this, 'fritz_os', 'update')];
    if (fw) {
      const isNew = fw.state === 'on';
      row('FRITZ!OS', this._t(isNew ? 'net.fwNew' : 'net.fwOk',
        { v: dsEsc((isNew ? fw.attributes?.latest_version : fw.attributes?.installed_version) || '') }), isNew ? 'warn' : '');
    }
    return `<div class="np-lbl">${this._t('net.live')}</div>
      <div class="np-tiles">${tile('', '↓', this._t('net.down'), n.down, n.maxDown)}${tile('up', '↑', this._t('net.up'), n.up, n.maxUp)}</div>
      <div class="np-lbl">${this._t('net.details')}</div>
      <div class="np-rows">${rows.join('')}</div>`;
  }

} // class DeepSpaceDashboard


// ═══════════════════════════════════════════════════════════════════
// SECTION 8: REGISTRATION
// ═══════════════════════════════════════════════════════════════════

// Register as a custom element
customElements.define('deep-space-dashboard', DeepSpaceDashboard);

// Show in HA's card picker
window.customCards = window.customCards || [];
window.customCards.push({
  type: 'deep-space-dashboard',
  name: 'Deep Space Dashboard',
  description: 'Full-screen kiosk dashboard, optimized for wall tablets',

});