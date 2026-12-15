/**
 * Deep Space Dashboard — PC simulation: mock `hass` object
 * ────────────────────────────────────────────────────────────────────
 * Imitates the part of the `hass` object that HA hands to Lovelace cards and that the
 * card uses. Data source: window.DS_SNAPSHOT (sim/hass-snapshot.js).
 * Optional home-specific overrides: window.DS_SIM_LOCAL (sim/local-overrides.js, not in the
 * public repository) — { config, energyPrefs, energyBase, calendarEvents, shoppingItems }.
 *
 * Imitated:
 *   hass.states / user / floors / areas / entities / devices / language / themes
 *   hass.callService()                       → changes states locally
 *   hass.connection.sendMessagePromise()     → weather.get_forecasts response
 *   hass.callWS(lovelace/config[/save])      → dashboard config kept in memory (Admin Panel);
 *                                              on save the card is refreshed with the new config like in HA (onConfig)
 *   hass.fire('hass-more-info')              → simple info dialog
 *   energy/get_prefs, recorder/statistics_during_period (03.06)
 *                                            → Energy Dashboard settings and made-up daily kWh
 *   todo.shopping_list (03.03)               → item list in memory; connection.subscribeMessage
 *                                              (todo/item/subscribe), WS todo/item/list and
 *                                              todo.add_item / update_item / remove_item / remove_completed_items
 *   hass.fetchWithAuth (04)                → /api/image/upload (floor images, kept as blob URLs)
 *   automations (04)                         → made-up automations built from the snapshot's lights and
 *                                              sensors; WS automation/config, automation.turn_on / turn_off / trigger
 *   hass.callApi (03.04)                     → calendars/<id> (made-up "Family" calendar), Remote Calendar
 *                                              config flow; WS config/entity_registry/list
 *
 * Behaves like HA: every change produces a NEW hass object for the card
 * (cards redraw in `set hass()`).
 */
(function () {
  'use strict';

  const ON_OFF_DOMAINS = ['light', 'switch', 'fan', 'input_boolean', 'media_player'];
  const LOCAL = window.DS_SIM_LOCAL || {};

  class MockHass {
    constructor(snapshot, { onChange, onLog, onConfig } = {}) {
      this._snap = snapshot;
      this._states = JSON.parse(JSON.stringify(snapshot.states));
      this._user = { id: 'sim-admin', name: 'Admin', is_admin: true };
      this._onChange = onChange || (() => {});
      this._log = onLog || (() => {});
      this._onConfig = onConfig || (() => {});
      // Shopping list (03.03): like HA's shopping_list, only uid/summary/status
      this._todo = { 'todo.shopping_list': JSON.parse(JSON.stringify(LOCAL.shoppingItems || [
        { uid: 's1', summary: 'Milk ×2', status: 'needs_action' },
        { uid: 's2', summary: 'Bread', status: 'needs_action' },
        { uid: 's3', summary: 'Cheese 500 g', status: 'needs_action' },
        { uid: 's4', summary: 'Eggs ×10', status: 'needs_action' },
        { uid: 's5', summary: 'Coffee', status: 'needs_action' },
        { uid: 's6', summary: 'Apples 1 kg', status: 'needs_action' },
        { uid: 's7', summary: 'Toilet paper', status: 'completed' },
      ])) };
      this._todoSubs = [];
      this._todoSeq = 100;
      this._todoState();
      // Calendar (03.04): made-up "Family" calendar (relative to today), Remote Calendar config flow
      this._cals = { 'calendar.family': { name: 'Family', entry: 'sim-entry-family', events: this._calSample() } };
      this._calFlows = {};
      this._calState();
      // Automations (04): made-up configs, entity registry rows (labels) and states
      this._autoInit();
      // Like in real HA: the card sits alone in a panel view
      this._dashboard = { views: [{ title: 'Deep Space', path: 'deep-space', type: 'panel', cards: [JSON.parse(JSON.stringify(snapshot.config))] }] };
    }

    /** Copy of the dashboard config in memory (for tests). */
    dashboardConfig() { return JSON.parse(JSON.stringify(this._dashboard)); }

    /**
     * Changes the device registry (Device Discovery tests): fn(devices) edits a copy.
     * E.g. sim.simDevices(d => { d.x = {id:'x', name:'New', area_id:null}; delete d.y; })
     */
    simDevices(fn) {
      const devs = JSON.parse(JSON.stringify(this._snap.devices));
      fn(devs);
      this._snap = Object.assign({}, this._snap, { devices: devs });
      this._log('⚙ device registry changed (sim)');
      this._emit();
    }

    /** Changes the signed-in user (kiosk tests). */
    setUser(user) {
      this._user = Object.assign({}, user);
      this._emit();
    }

    /** Back to the snapshot. */
    reset() {
      this._states = JSON.parse(JSON.stringify(this._snap.states));
      this._todoState();
      this._calState();
      this._autoState();
      this._log('↺ States reset to the snapshot');
      this._emit();
    }

    /** Builds the hass object for the card (a new reference every time). */
    build() {
      const self = this;
      const lang = LOCAL.language || 'en';
      return {
        states: Object.assign({}, this._states),
        user: Object.assign({}, this._user),
        floors: this._snap.floors,
        areas: this._snap.areas,
        entities: this._entities,
        devices: this._snap.devices,
        language: lang,
        locale: { language: lang, number_format: 'language', time_format: '24' },
        themes: { darkMode: true },
        config: Object.assign({ location_name: 'Home', time_zone: 'Europe/Berlin', unit_system: { temperature: '°C' } }, LOCAL.haConfig || {}),
        // Registered services (only what the card looks up: Companion app notify services for the screen saver)
        services: LOCAL.services || { notify: { mobile_app_tablet: {}, mobile_app_phone: {}, persistent_notification: {} } },
        callService: (domain, service, data) => self._callService(domain, service, data || {}),
        connection: {
          sendMessagePromise: msg => self._ws(msg),
          subscribeMessage: (cb, msg) => self._subscribe(cb, msg),
        },
        callWS: msg => self._ws(msg),
        callApi: (method, path, body) => self._api(method, path, body),
        fetchWithAuth: (path, init) => self._fetch(path, init || {}),
        fire: (type, detail) => self._fire(type, detail),
      };
    }

    // ── Calendar (03.04) ─────────────────────────────────────────
    /** Made-up events from today on (local time); LOCAL.calendarEvents(d, day, t) can replace them */
    _calSample() {
      const d = (day, h, m = 0) => { const x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + day); x.setHours(h, m); return x; };
      const day = n => { const x = d(n, 0); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
      const t = (s, a, b, extra = {}) => Object.assign({ summary: s, start: { dateTime: a.toISOString() }, end: { dateTime: b.toISOString() } }, extra);
      if (typeof LOCAL.calendarEvents === 'function') return LOCAL.calendarEvents(d, day, t);
      // Titles start with a person's name like in a real family calendar ("Alex - …", "Sam …");
      // overlapping times are there to test the grid
      return [
        t('Breakfast', d(0, 8), d(0, 9)),
        t('Sam dentist', d(0, 14, 30), d(0, 15, 30), { location: 'City centre' }),
        t('Sam scouts', d(0, 17, 30), d(0, 18, 30)),
        t('Strength training', d(0, 18), d(0, 19, 30)),
        t('Adult training', d(0, 19, 30), d(0, 21, 15)),
        { summary: 'Robin birthday 🎂', start: { date: day(1) }, end: { date: day(2) } },
        t('Kids training U11/13', d(1, 17), d(1, 18, 15)),
        t('Performance training U15/18', d(1, 18), d(1, 20)),
        t('Alex - Book club', d(1, 18), d(1, 23, 30), { location: 'Library café' }),
        t('Fitness training', d(1, 20), d(1, 21, 30)),
        { summary: 'Club tournament', start: { date: day(2) }, end: { date: day(3) } },
        t('Jamie: paint the bathroom', d(2, 9), d(2, 14)),
        t('Robin swimming lesson', d(3, 17), d(3, 18)),
        t('Solar panel site visit', d(4, 11), d(4, 13)),
        t('Alex - Doctor', d(5, 13), d(5, 14)),
        t('Family dinner', d(6, 18, 30), d(6, 21)),
        t('Football match', d(9, 11), d(9, 13)),
      ];
    }

    // ── Automations (04) ─────────────────────────────────────────
    /** Made-up automations with the snapshot's own lights / humidity sensor / switch, so the rooms are real */
    _autoInit() {
      const st = this._snap.states, ents = this._snap.entities || {}, devs = this._snap.devices || {};
      const area = e => ents[e]?.area_id || devs[ents[e]?.device_id]?.area_id || null;
      const lights = Object.keys(st).filter(e => e.startsWith('light.') && area(e) && st[e].state !== 'unavailable');
      const hum = Object.keys(st).find(e => st[e].attributes?.device_class === 'humidity' && area(e));
      const fan = Object.keys(st).find(e => /^(fan|switch)\./.test(e) && st[e].state !== 'unavailable');
      const tv = Object.keys(st).find(e => e.startsWith('media_player.'));
      const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
      const L = (i, n) => lights.slice(i, i + n);
      const list = [];
      const add = (eid, name, config, extra = {}) => list.push(Object.assign({ eid, name, config: Object.assign({ id: String(1700000000000 + list.length), alias: name, mode: 'single' }, config), state: 'on', last: null, labels: [] }, extra));
      if (lights.length) {
        add('automation.lights_after_sunset', 'Lights on after sunset', {
          description: 'Turns on the living area lights a quarter of an hour after sunset.',
          triggers: [{ trigger: 'sun', event: 'sunset', offset: '00:15:00' }],
          actions: [{ action: 'light.turn_on', target: { entity_id: L(0, 3) }, data: { brightness_pct: 80 } }],
        }, { last: ago(20) });
        add('automation.night_mode', 'Night light mode at midnight', {
          description: 'At midnight most lights go off and one stays on dimmed as a night light.',
          triggers: [{ trigger: 'time', at: '00:00:00' }],
          actions: [{ action: 'light.turn_off', target: { entity_id: L(0, 2) } },
            { action: 'light.turn_on', target: { entity_id: L(2, 1) }, data: { brightness_pct: 10 } }],
        }, { last: ago(14) });
        add('automation.lights_off_after_sunrise', 'Lights off after sunrise', {
          triggers: [{ trigger: 'sun', event: 'sunrise', offset: '01:00:00' }],
          conditions: [{ condition: 'time', weekday: ['mon', 'tue', 'wed', 'thu', 'fri'] }],
          actions: [{ action: 'light.turn_off', target: { area_id: [...new Set(lights.map(area))].slice(0, 2) } }],
        }, { last: ago(5) });
      }
      if (hum && fan) {
        add('automation.fan_on_high_humidity', 'Fan on high humidity', {
          description: 'Runs the fan for 15 minutes when the humidity stays high.',
          triggers: [{ trigger: 'numeric_state', entity_id: hum, above: 70, for: { minutes: 2 } }],
          conditions: [{ condition: 'time', after: '07:00:00', before: '23:00:00' }],
          actions: [{ action: fan.split('.')[0] + '.turn_on', target: { entity_id: fan } }, { delay: '00:15:00' },
            { action: fan.split('.')[0] + '.turn_off', target: { entity_id: fan } }],
        }, { state: 'off' });
      }
      if (tv && lights.length) {
        add('automation.tv_backlight', 'TV backlight sync', {
          triggers: [{ trigger: 'media_player.turned_on', target: { entity_id: tv }, id: 'on' },
            { trigger: 'media_player.turned_off', target: { entity_id: tv }, options: { for: '00:00:10' }, id: 'off' }],
          actions: [{ choose: [
            { conditions: [{ condition: 'trigger', id: 'on' }], sequence: [{ action: 'light.turn_on', target: { entity_id: L(lights.length - 1, 1) } }] },
            { conditions: [{ condition: 'trigger', id: 'off' }], sequence: [{ action: 'light.turn_off', target: { entity_id: L(lights.length - 1, 1) } }] }] }],
          mode: 'restart',
        }, { last: ago(50) });
      }
      add('automation.nightly_device_scan', 'Nightly device scan', {
        triggers: [{ trigger: 'time', at: '00:00:00' }],
        actions: [{ action: 'script.device_scan' }],
      }, { last: ago(9), labels: ['ds_hidden'] });   // hidden in the Automations tab by its label
      this._autos = list;
      this._entities = Object.assign({}, ents);
      for (const a of list) this._entities[a.eid] = { entity_id: a.eid, device_id: null, area_id: null, name: null, hidden: false, entity_category: null, platform: 'automation', labels: a.labels };
      this._autoState();
    }

    _autoState() {
      for (const a of this._autos || []) {
        this._states[a.eid] = {
          entity_id: a.eid, state: a.state,
          attributes: { id: a.config.id, friendly_name: a.name, last_triggered: a.last, mode: a.config.mode, current: 0 },
          last_changed: new Date().toISOString(), last_updated: new Date().toISOString(),
        };
      }
    }

    _calState() {
      const now = new Date().toISOString();
      for (const [eid, c] of Object.entries(this._cals)) {
        const next = c.events.find(e => new Date(e.end.dateTime || e.end.date) > new Date());
        this._states[eid] = { entity_id: eid, state: 'off',
          attributes: { friendly_name: c.name, message: next?.summary || '' }, last_changed: now, last_updated: now };
      }
    }

    /**
     * hass.fetchWithAuth (04): POST /api/image/upload → the picture stays in the browser as a blob URL and
     * /api/image/serve/<id>/original is mapped to it through window.DS_ASSETS (the card looks there first).
     */
    async _fetch(path, init) {
      if (path === '/api/image/upload' && init.method === 'POST' && init.body instanceof FormData) {
        if (!this._user.is_admin) { this._log('  ⚠ /api/image/upload refused (not admin)'); return new Response('', { status: 401 }); }
        const file = init.body.get('file');
        const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
        window.DS_ASSETS = window.DS_ASSETS || {};
        window.DS_ASSETS[`/api/image/serve/${id}/original`] = URL.createObjectURL(file);
        this._log(`⇪ /api/image/upload ${file.name} (${file.type}, ${Math.round(file.size / 1024)} KB) → ${id}`);
        await new Promise(r => setTimeout(r, 150));
        return new Response(JSON.stringify({ id, name: file.name, content_type: file.type, filesize: file.size,
          uploaded_at: new Date().toISOString() }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      this._log(`ℹ fetchWithAuth not answered in the simulation: ${init.method || 'GET'} ${String(path).slice(0, 80)}`);
      return new Response('', { status: 404 });
    }

    /** hass.callApi: calendars/<id>, config_entries/flow (remote_calendar) */
    async _api(method, path, body) {
      await new Promise(r => setTimeout(r, 150));
      const m = /^calendars\/([^?]+)\?start=([^&]+)&end=(.+)$/.exec(path);
      if (method === 'GET' && m) {
        const c = this._cals[m[1]];
        if (!c) throw new Error('Entity not found');
        const a = new Date(decodeURIComponent(m[2])), b = new Date(decodeURIComponent(m[3]));
        this._log(`⚙ GET calendars/${m[1]}`);
        return c.events.filter(e => new Date(e.end.dateTime || e.end.date) > a && new Date(e.start.dateTime || e.start.date) < b);
      }
      if (!this._user.is_admin && path.startsWith('config/')) throw new Error('Unauthorized');
      if (method === 'POST' && path === 'config/config_entries/flow') {
        if (body?.handler !== 'remote_calendar') return { type: 'abort', reason: 'not_implemented' };
        const id = 'sim-flow-' + (++this._todoSeq);
        this._calFlows[id] = true;
        this._log('⚙ config flow started: remote_calendar');
        return { flow_id: id, type: 'form', step_id: 'user', errors: {}, data_schema: [
          { name: 'calendar_name', required: true, type: 'string' },
          { name: 'url', required: true, type: 'string' },
          { name: 'verify_ssl', default: true, type: 'boolean' },
        ] };
      }
      const f = /^config\/config_entries\/flow\/(.+)$/.exec(path);
      if (f && method === 'DELETE') { delete this._calFlows[f[1]]; this._log('⚙ config flow closed'); return null; }
      if (f && method === 'POST') {
        if (!this._calFlows[f[1]]) return { type: 'abort', reason: 'unknown_flow' };
        // The address is not logged (secret); an address not starting with "http" imitates a connection error
        const url = String(body?.url || '');
        this._log(`⚙ config flow step: calendar_name=${body?.calendar_name}, url=<hidden, ${url.length} characters>`);
        if (!/^(https?|webcal):\/\//i.test(url)) return { flow_id: f[1], type: 'form', step_id: 'user', errors: { base: 'cannot_connect' } };
        delete this._calFlows[f[1]];
        const slug = String(body.calendar_name || 'calendar').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'calendar';
        const eid = 'calendar.' + slug;
        if (this._cals[eid]) return { type: 'abort', reason: 'already_configured' };
        const x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + 1); x.setHours(9);
        const y = new Date(x); y.setHours(10);
        this._cals[eid] = { name: body.calendar_name, entry: 'sim-entry-' + slug,
          events: [{ summary: 'Example: ' + body.calendar_name, start: { dateTime: x.toISOString() }, end: { dateTime: y.toISOString() } }] };
        setTimeout(() => { this._calState(); this._emit(); }, 300);
        return { type: 'create_entry', result: { entry_id: this._cals[eid].entry, domain: 'remote_calendar', title: body.calendar_name } };
      }
      this._log(`ℹ callApi not answered in the simulation: ${method} ${path.slice(0, 80)}`);
      throw new Error('Not found');
    }

    _emit() { this._onChange(this.build()); }

    // ── Shopping list (todo) ─────────────────────────────────────
    /** State of the todo entity = number of open items (like HA) */
    _todoState() {
      for (const [eid, items] of Object.entries(this._todo)) {
        const n = items.filter(i => i.status === 'needs_action').length;
        const now = new Date().toISOString();
        this._states[eid] = { entity_id: eid, state: String(n),
          attributes: { friendly_name: 'Shopping list', supported_features: 15 }, last_changed: now, last_updated: now };
      }
    }

    /** The list changed: update the state, notify the subscribers */
    _todoChanged(eid) {
      this._todoState();
      const items = JSON.parse(JSON.stringify(this._todo[eid] || []));
      this._todoSubs.filter(s => s.eid === eid).forEach(s => s.cb({ items }));
    }

    /** Imitates a change from outside (e.g. a phone): sim.simTodo(items => items.push({...})) */
    simTodo(fn, eid = 'todo.shopping_list') {
      fn(this._todo[eid]);
      this._log('⚙ shopping list changed from outside (sim)');
      this._todoChanged(eid);
      this._emit();
    }

    async _subscribe(cb, msg) {
      if (msg?.type === 'todo/item/subscribe' && this._todo[msg.entity_id]) {
        const sub = { eid: msg.entity_id, cb };
        this._todoSubs.push(sub);
        this._log(`⚙ todo/item/subscribe ${msg.entity_id}`);
        setTimeout(() => cb({ items: JSON.parse(JSON.stringify(this._todo[msg.entity_id])) }), 50);
        return () => { this._todoSubs = this._todoSubs.filter(s => s !== sub); };
      }
      this._log(`ℹ subscription not answered in the simulation: ${JSON.stringify(msg).slice(0, 120)}`);
      return () => {};
    }

    /** todo.* services (HA: item = uid or item name) */
    _todoService(service, eid, data) {
      const items = this._todo[eid];
      const find = ref => items.find(i => i.uid === ref) || items.find(i => i.summary === ref);
      if (service === 'add_item') {
        items.push({ uid: 's' + (++this._todoSeq), summary: String(data.item), status: 'needs_action' });
      } else if (service === 'update_item') {
        const it = find(data.item);
        if (!it) { this._log(`  ⚠ no such item: ${data.item}`); return; }
        if (data.rename != null) it.summary = String(data.rename);
        if (data.status) it.status = data.status;
      } else if (service === 'remove_item') {
        const refs = [].concat(data.item || []);
        this._todo[eid] = items.filter(i => !refs.includes(i.uid) && !refs.includes(i.summary));
      } else if (service === 'remove_completed_items') {
        this._todo[eid] = items.filter(i => i.status !== 'completed');
      } else {
        this._log(`  ℹ todo.${service} is not imitated in the simulation`);
        return;
      }
      this._todoChanged(eid);
    }

    _set(eid, patch) {
      const cur = this._states[eid];
      if (!cur) return;
      const now = new Date().toISOString();
      this._states[eid] = Object.assign({}, cur, patch, {
        attributes: Object.assign({}, cur.attributes, patch.attributes || {}),
        last_changed: patch.state && patch.state !== cur.state ? now : cur.last_changed,
        last_updated: now,
      });
    }

    /** Device Discovery: scan script and its "last scan" input_datetime (card options or defaults) */
    _discEids() {
      const cfg = this._dashboard?.views?.[0]?.cards?.[0] || {};
      return {
        script: cfg.discovery_script || 'script.device_scan',
        last: cfg.discovery_last_scan || 'input_datetime.device_scan_last',
      };
    }

    async _callService(domain, service, data) {
      const ids = [].concat(data.entity_id || []);
      this._log(`▶ ${domain}.${service} ${ids.join(', ')}${Object.keys(data).length > 1 ? ' ' + JSON.stringify(Object.assign({}, data, { entity_id: undefined })) : ''}`);

      // Device Discovery: the scan script writes the last scan time (change the registry with simDevices())
      const disc = this._discEids();
      if (domain === 'script' && 'script.' + service === disc.script) {
        await new Promise(r => setTimeout(r, 600));
        const now = new Date();
        const p = n => String(n).padStart(2, '0');
        this._states[disc.last] = {
          entity_id: disc.last,
          state: `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`,
          attributes: { friendly_name: 'Device scan last', has_date: true, has_time: true },
          last_changed: now.toISOString(), last_updated: now.toISOString(),
        };
        this._log('  ✓ device scan (sim): last scan time written');
        this._emit();
        return;
      }

      if (domain === 'automation') {
        for (const eid of ids) {
          const st = this._states[eid];
          if (!st) { this._log(`  ⚠ ${eid} is not an automation in the sim`); continue; }
          if (service === 'turn_on' || service === 'turn_off') this._set(eid, { state: service === 'turn_on' ? 'on' : 'off' });
          else if (service === 'trigger') {
            this._set(eid, { attributes: { last_triggered: new Date().toISOString() } });
            this._log(`  ✓ ${eid} run (sim: actions only logged)`);
          }
        }
        await new Promise(r => setTimeout(r, 120));
        this._emit();
        return;
      }

      if (domain === 'todo') {
        for (const eid of ids) {
          if (this._todo[eid]) this._todoService(service, eid, data);
          else this._log(`  ⚠ ${eid} is not a todo list in the sim`);
        }
        await new Promise(r => setTimeout(r, 120));
        this._emit();
        return;
      }

      for (const eid of ids) {
        const st = this._states[eid];
        if (!st) { this._log(`  ⚠ ${eid} is not in the snapshot`); continue; }
        if (st.state === 'unavailable') { this._log(`  ⚠ ${eid} unavailable — would not respond in real HA either`); continue; }

        if (ON_OFF_DOMAINS.includes(domain) || domain === 'homeassistant') {
          const target = service === 'toggle' ? (st.state === 'on' ? 'off' : 'on')
            : service === 'turn_on' ? 'on' : service === 'turn_off' ? 'off' : null;
          if (target) {
            const attrs = {};
            if (domain === 'light') {
              attrs.brightness = target === 'on'
                ? (data.brightness ?? (data.brightness_pct != null ? Math.round(data.brightness_pct * 2.55) : (st.attributes.brightness || 204)))
                : null;
              if (data.rgb_color) Object.assign(attrs, { rgb_color: data.rgb_color, color_mode: 'rgb', effect: null });
              if (data.hs_color) {
                // hs → rgb like HA does (full value), so the card shows the new colour
                const [h, s] = data.hs_color, f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (1 - s / 100 * Math.max(0, Math.min(k, 4 - k, 1)))); };
                Object.assign(attrs, { hs_color: data.hs_color, rgb_color: [f(5), f(3), f(1)], color_mode: 'hs', effect: null });
              }
              if (data.color_temp_kelvin) Object.assign(attrs, { color_temp_kelvin: data.color_temp_kelvin, color_mode: 'color_temp', effect: null });
              if (data.effect) attrs.effect = data.effect;
            }
            this._set(eid, { state: target, attributes: attrs });
          }
        } else if (domain === 'climate') {
          if (service === 'set_temperature') this._set(eid, { attributes: { temperature: data.temperature } });
          if (service === 'set_hvac_mode') this._set(eid, { state: data.hvac_mode });
          if (service === 'turn_on') this._set(eid, { state: 'heat' });
          if (service === 'turn_off') this._set(eid, { state: 'off' });
        } else if (domain === 'cover') {
          const m = { open_cover: 'open', close_cover: 'closed' };
          if (m[service]) this._set(eid, { state: m[service] });
        } else {
          this._log(`  ℹ ${domain}.${service} is not imitated in the simulation (only logged)`);
        }
      }
      // Imitate the small delay of real HA
      await new Promise(r => setTimeout(r, 120));
      this._emit();
    }

    async _ws(msg) {
      if (msg && msg.type === 'call_service' && msg.domain === 'weather' && msg.service === 'get_forecasts') {
        const eid = [].concat(msg.target?.entity_id || [])[0];
        const kind = msg.service_data?.type === 'hourly' ? 'hourly' : 'daily';
        return { response: { [eid]: { forecast: this._snap.forecast[kind] || [] } } };
      }
      if (msg && msg.type === 'todo/item/list' && this._todo[msg.entity_id]) {
        return { items: JSON.parse(JSON.stringify(this._todo[msg.entity_id])) };
      }
      if (msg && msg.type === 'lovelace/config') {
        this._log(`⚙ lovelace/config read (url_path=${msg.url_path})`);
        return this.dashboardConfig();
      }
      if (msg && msg.type === 'lovelace/config/save') {
        // Real HA also accepts it only from an admin session
        if (!this._user.is_admin) { this._log('  ⚠ lovelace/config/save refused (not an admin)'); throw new Error('Unauthorized'); }
        this._dashboard = JSON.parse(JSON.stringify(msg.config));
        this._log(`⚙ lovelace/config/save (url_path=${msg.url_path}) admin=${JSON.stringify(msg.config.views?.[0]?.cards?.[0]?.admin ?? null)}`);
        await new Promise(r => setTimeout(r, 120));
        this._onConfig(JSON.parse(JSON.stringify(this._dashboard.views[0].cards[0])));
        return null;
      }
      // Electricity (03.06): Energy Dashboard settings + daily statistics
      if (msg && msg.type === 'automation/config') {
        const a = this._autos.find(x => x.eid === msg.entity_id);
        if (!a) throw { code: 'not_found', message: 'Entity not found' };
        return { config: JSON.parse(JSON.stringify(a.config)) };
      }
      if (msg && msg.type === 'energy/get_prefs') return JSON.parse(JSON.stringify(this._energyPrefs()));
      if (msg && msg.type === 'recorder/statistics_during_period') return this._energyStats(msg);
      // Thermostat history (03.12): made-up 8 hours (cooling → heating → cooling), HA compressed format {s, a, lu}
      if (msg && msg.type === 'history/history_during_period') return this._climHistory(msg);
      // Calendar (03.04): to find the new Remote Calendar entity from its config entry
      if (msg && msg.type === 'config/entity_registry/list') {
        return Object.entries(this._cals || {}).map(([eid, c]) => ({ entity_id: eid, config_entry_id: c.entry, platform: 'remote_calendar' }));
      }
      this._log(`ℹ WebSocket message not answered in the simulation: ${JSON.stringify(msg).slice(0, 120)}`);
      return {};
    }

    // ── Thermostat history (03.12) ────────────────────────────
    _climHistory(msg) {
      const t0 = Date.parse(msg.start_time), t1 = msg.end_time ? Date.parse(msg.end_time) : Date.now();
      const out = {};
      for (const id of msg.entity_ids || []) {
        const st = this._states[id];
        if (!st || !id.startsWith('climate.')) { out[id] = []; continue; }
        const a0 = st.attributes || {}, end = parseFloat(a0.current_temperature) || 19;
        const rows = [];
        // 0–35 %: cooling, 35–70 %: heating (target 21.5), 70–100 %: off, slow cooling → current value
        for (let i = 0, n = 32; i <= n; i++) {
          const f = i / n, t = t0 + (t1 - t0) * f;
          let cur, heat = f >= .35 && f < .7;
          if (f < .35) cur = end + 1.2 - f * 2;
          else if (heat) cur = Math.min(21.5, end + .5 + (f - .35) * 9);
          else cur = Math.max(end, 21.3 - (f - .7) * 10);
          rows.push({ s: heat ? 'heat' : 'off', lu: t / 1000,
            a: Object.assign({}, a0, { current_temperature: Math.round(cur * 10) / 10, temperature: heat ? 21.5 : 5,
              hvac_action: heat ? 'heating' : 'off' }) });
        }
        out[id] = rows;
      }
      return out;
    }

    // ── Electricity (03.06) ──────────────────────────────────────
    /** Energy Dashboard settings: sim.energyPrefs = {...} → LOCAL.energyPrefs → demo settings */
    _energyPrefs() {
      if (this.energyPrefs) return this.energyPrefs;
      if (LOCAL.energyPrefs) return LOCAL.energyPrefs;
      const grid = id => ({ type: 'grid', stat_energy_from: id, stat_energy_to: null, stat_cost: null,
        entity_energy_price: null, number_energy_price: 0.31, cost_adjustment_day: 0 });
      return {
        energy_sources: [grid('sensor.house_energy'), grid('sensor.dryer_energy'), grid('sensor.washing_machine_energy')],
        device_consumption: [], device_consumption_water: [],
      };
    }

    /** Made-up daily consumption (kWh): fixed per statistic, varying by day; today = the hours so far */
    _energyStats(msg) {
      const base = LOCAL.energyBase || { 'sensor.house_energy': 6.5, 'sensor.dryer_energy': 1.6, 'sensor.washing_machine_energy': 0.9 };
      const per = msg.period === 'hour' ? 3600e3 : 86400e3;
      const day0 = new Date(msg.start_time);
      if (msg.period !== 'hour') day0.setHours(0, 0, 0, 0);   // HA: daily buckets start at midnight
      const end = msg.end_time ? new Date(msg.end_time) : new Date();
      const out = {};
      for (const id of msg.statistic_ids || []) {
        if (!(id in base) && !id.endsWith('_energy')) continue;
        const b = base[id] ?? 0.5, rows = [];
        // Daily steps follow calendar days (buckets stay at midnight across DST changes)
        const next = t => (msg.period === 'hour' ? t + per : new Date(t).setDate(new Date(t).getDate() + 1));
        for (let t = day0.getTime(); t < end.getTime(); t = next(t)) {
          const d = new Date(t), seed = (d.getDate() * 7 + id.length * 3) % 10;
          const v = msg.period === 'hour' ? b / 24 * (0.4 + seed / 8) : b * (0.4 + seed / 8);
          const frac = Math.min(1, (Date.now() - t) / (next(t) - t));
          if (frac <= 0) break;
          rows.push({ start: t, end: next(t), change: Math.round(v * frac * 1000) / 1000 });
        }
        out[id] = rows;
      }
      return out;
    }

    _fire(type, detail) {
      this._log(`⚑ event: ${type} ${detail ? JSON.stringify(detail) : ''}`);
      if (type === 'hass-more-info' && detail?.entityId) {
        window.dispatchEvent(new CustomEvent('sim-more-info', { detail: this._states[detail.entityId] || { entity_id: detail.entityId } }));
      }
    }
  }

  window.MockHass = MockHass;
})();
