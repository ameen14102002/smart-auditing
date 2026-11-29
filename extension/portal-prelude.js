/* Smart Auditing portal assistant, on the portal's pages (the extension's own world, before page.js):
   page.js (the portal steps built from 1Go's) talks through window.__saPortalCall; here that goes to the background, which answers
   only for the run's own window. It also passes on the GSTR-3B figures and blob files from portal-main.js, and clicks Logout when
   the background asks. Nothing on the portal is filed, paid or changed. */
(() => {
  if (window.top !== window || window.__saPortalCall) return;
  const call = (ch, a) => chrome.runtime.sendMessage({ t: 'portal', ch: String(ch), a: Array.isArray(a) ? a : [] }).catch(() => (ch === 'portal:job' ? null : false));
  Object.defineProperty(window, '__saPortalCall', { value: call });
  window.addEventListener('message', e => {
    if (e.source !== window || !e.data) return;
    if (e.data.__saR3b) chrome.runtime.sendMessage({ t: 'r3b', url: String(e.data.url || ''), text: String(e.data.text || '') }).catch(() => {});
  });
  const blobs = new Map();
  window.addEventListener('message', e => { if (e.source === window && e.data && e.data.__saBlob) { const f = blobs.get(e.data.__saBlob); if (f) { blobs.delete(e.data.__saBlob); f(e.data.buf || null); } } });
  const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  chrome.runtime.onMessage.addListener((m, s, reply) => {
    if (!m || s.id !== chrome.runtime.id) return;
    if (m.t === 'getblob') {
      new Promise(ok => { blobs.set(m.url, ok); window.postMessage({ __saGetBlob: m.url }, location.origin); setTimeout(() => ok(null), 20000); })
        .then(buf => reply(buf ? { b64: b64(buf) } : null));
      return true;
    }
    if (m.t === 'getsame') {   // a file on this same portal address, read as the page would (its own sign-in)
      fetch(m.url, { credentials: 'include' }).then(r => (r.ok ? r.arrayBuffer() : null)).then(buf => reply(buf ? { b64: b64(buf) } : null)).catch(() => reply(null));
      return true;
    }
    if (m.t === 'logout') {
      const l = [...document.querySelectorAll('a, button')].find(x => /^\s*log\s*-?\s*out\s*$/i.test(x.innerText || x.textContent || ''));
      if (l) l.click(); else if (m.lo) location.href = m.lo;
      reply(true); return;
    }
    if (m.t === 'goto') { location.href = m.url; reply(true); return; }
  });
  /* keep the background awake while a portal page of a run is open */
  setInterval(() => chrome.runtime.sendMessage({ t: 'ping' }).catch(() => {}), 20000);
})();
