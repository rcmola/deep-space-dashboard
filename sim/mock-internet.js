/**
 * Deep Space Dashboard — PC simulation: live FRITZ!Box data for the internet card (03.07)
 * ────────────────────────────────────────────────────────────────────
 * The download/upload rates in the snapshot are fixed. On request this file changes them
 * every few seconds (with an occasional "heavy download" moment) and imitates a lost connection.
 *
 *   index.html?net=live          → live data starts on load
 *   __dsSim.netLive(true|false)  → start / stop live data
 *   __dsSim.netOffline(true)     → no connection (binary_sensor …_connection = off, rates 0)
 *
 * Off by default, so that other tests do not get a redraw every few seconds.
 * Entity prefix: the first sensor.*_download_throughput in the snapshot (like the card's auto-detection).
 */
(function () {
  'use strict';

  /** FRITZ!Box entity prefix of the snapshot */
  function prefix(mock) {
    const e = Object.keys(mock._states).sort().find(id => id.startsWith('sensor.') && id.endsWith('_download_throughput'));
    return e ? e.slice('sensor.'.length, -'_download_throughput'.length) : 'fritz_box';
  }

  /** Changes a state (a new object, like HA) */
  function setState(mock, eid, state) {
    const st = mock._states[eid];
    if (!st) return;
    const now = new Date().toISOString();
    mock._states[eid] = Object.assign({}, st, { state: String(state), last_changed: now, last_updated: now });
  }

  /** One sample: mostly light traffic, a heavy download with 20 % probability (kB/s, the FRITZ!Box unit) */
  function sample(mock, P) {
    const burst = Math.random() < 0.2;
    setState(mock, `sensor.${P}_download_throughput`, (burst ? 20000 + Math.random() * 45000 : 80 + Math.random() * 1500).toFixed(1));
    setState(mock, `sensor.${P}_upload_throughput`, (burst ? 1500 + Math.random() * 7000 : 8 + Math.random() * 220).toFixed(1));
  }

  window.dsSimInternet = function (mock, sim) {
    const P = prefix(mock);
    let timer = null;
    sim.netLive = (on = true, ms = 4000) => {
      clearInterval(timer);
      timer = null;
      if (on) {
        const tick = () => { sample(mock, P); mock._emit(); };
        tick();
        timer = setInterval(tick, ms);
      }
      return !!timer;
    };
    sim.netOffline = (off = true) => {
      setState(mock, `binary_sensor.${P}_connection`, off ? 'off' : 'on');
      if (off) {
        sim.netLive(false);
        setState(mock, `sensor.${P}_download_throughput`, 0);
        setState(mock, `sensor.${P}_upload_throughput`, 0);
      }
      mock._emit();
    };
    if (new URLSearchParams(location.search).get('net') === 'live') sim.netLive(true);
  };
})();
