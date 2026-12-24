// Talks to the classroom server when there is one. Without a server (a copy opened from
// a file or a plain web host) it runs the same rules in this browser.
const Store = (() => {
  const KEY = 'wsmr-classes', TOKEN = 'wsmr-token';
  let mode = 'device', backend = null, token = null;

  function localBackend() {
    let state = {};
    try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* start empty */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* kept until the page closes */ } };
    // A light scramble only. Anyone using this device can already read its storage,
    // so device mode is for trying things out and for one shared classroom computer.
    const scramble = text => {
      let a = 2166136261, b = 5381;
      for (const c of `wsmr:${text}`) { a = Math.imul(a ^ c.codePointAt(0), 16777619); b = Math.imul(b, 33) ^ c.codePointAt(0); }
      return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
    };
    return createBackend({ state, save, platform: {
      hash: scramble, verify: (secret, stored) => scramble(secret) === stored, digest: scramble,
      token: () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join(''),
      random: n => crypto.getRandomValues(new Uint32Array(1))[0] % n,
    } });
  }
  function setToken(value) {
    token = value;
    try { value ? sessionStorage.setItem(TOKEN, value) : sessionStorage.removeItem(TOKEN); } catch { /* stays in memory */ }
  }
  async function init() {
    try { token = sessionStorage.getItem(TOKEN); } catch { /* stays in memory */ }
    if (location.protocol.startsWith('http')) {
      try {
        const reply = await fetch('/api/ping', { signal: AbortSignal.timeout(4000) });
        if ((await reply.json()).app === 'white-sands-music-range') mode = 'server';
      } catch { /* no server here */ }
    }
    if (mode === 'device') backend = localBackend();
  }
  async function call(action, body = {}) {
    let result;
    if (backend) result = JSON.parse(JSON.stringify(backend.call(action, body, token)));
    else {
      let reply;
      try {
        reply = await fetch(`/api/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` }, body: JSON.stringify(body) });
        result = await reply.json();
      } catch { throw new Error('We lost contact with the class computer. Try again.'); }
      if (!reply.ok) throw Object.assign(new Error(result.error), { status: reply.status });
    }
    if (result.token) setToken(result.token);
    return result;
  }
  return { init, call, forget: () => setToken(null), get signedIn() { return !!token; }, get mode() { return mode; } };
})();
