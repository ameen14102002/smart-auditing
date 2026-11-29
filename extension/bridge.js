/* Smart Auditing portal assistant: the bridge on Smart Auditing's own pages.
   Smart Auditing asks with window.postMessage({ __sa: 'req', id, op, body }); the answer comes back as { __sa: 'res', id, ok, data | error }.
   It runs only on Smart Auditing's site (and a copy on this computer for testing); the background checks the sender again. */
(() => {
  const VERSION = chrome.runtime.getManifest().version;
  const mark = () => { try { document.documentElement.dataset.saExt = VERSION; } catch (e) {} };
  mark(); document.addEventListener('DOMContentLoaded', mark);
  window.postMessage({ __sa: 'hello', version: VERSION }, location.origin);
  window.addEventListener('message', e => {
    if (e.source !== window || e.origin !== location.origin) return;
    const m = e.data; if (!m || m.__sa !== 'req') return;
    chrome.runtime.sendMessage({ t: 'sa', op: String(m.op || ''), body: m.body || {} }).then(r => {
      window.postMessage({ __sa: 'res', id: m.id, ok: !!(r && r.ok), data: r && r.d, error: r && r.error }, location.origin);
    }).catch(err => window.postMessage({ __sa: 'res', id: m.id, ok: false, error: 'The Smart Auditing extension did not answer: ' + (err && err.message || err) }, location.origin));
  });
})();
