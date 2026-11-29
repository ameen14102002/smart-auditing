/* Smart Auditing portal assistant, on the GST portal's pages (the page's own world):
   - GSTR-3B: the filed return's figures, as the portal's own page receives them (no address is called, nothing is changed);
   - a file the portal makes in the page itself (a blob: link) stays readable for three minutes after the portal lets go of it, so
     the assistant can hand the same file to Smart Auditing.
   Only messages to this same window; only answers that look like GSTR-3B figures are passed on. */
(() => {
  if (window.__saMain) return; Object.defineProperty(window, '__saMain', { value: 1 });
  const send = (url, text) => {
    if (typeof text !== 'string' || text.length > 5e6 || !/sup_details|itc_elg|osup_det|ret_period/.test(text)) return;
    window.postMessage({ __saR3b: 1, url: String(url || ''), text }, location.origin);
  };
  const skip = u => /\.(js|css|png|svg|jpe?g|gif|woff2?)(\?|$)/i.test(String(u || ''));
  const F = window.fetch;
  window.fetch = function (...a) {
    const p = F.apply(this, a);
    p.then(r => { try { if (!skip(r.url)) r.clone().text().then(t => send(r.url, t)).catch(() => {}); } catch (e) {} }).catch(() => {});
    return p;
  };
  const O = XMLHttpRequest.prototype.open, S = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u, ...r) { this.__saU = u; return O.call(this, m, u, ...r); };
  XMLHttpRequest.prototype.send = function (...a) {
    this.addEventListener('load', () => { try { if (skip(this.__saU)) return; const t = this.responseType === '' || this.responseType === 'text' ? this.responseText : this.responseType === 'json' ? JSON.stringify(this.response) : ''; send(this.responseURL || this.__saU, t); } catch (e) {} });
    return S.apply(this, a);
  };
  /* blob: files */
  const keep = new Map(), C = URL.createObjectURL, R = URL.revokeObjectURL;
  URL.createObjectURL = function (o) { const u = C.call(URL, o); try { if (o instanceof Blob) { keep.set(u, o); setTimeout(() => keep.delete(u), 600000); } } catch (e) {} return u; };
  URL.revokeObjectURL = function (u) { setTimeout(() => { keep.delete(u); R.call(URL, u); }, 180000); };
  window.addEventListener('message', async e => {
    if (e.source !== window || !e.data || !e.data.__saGetBlob) return;
    const u = String(e.data.__saGetBlob), b = keep.get(u);
    let buf = null; try { buf = b ? await b.arrayBuffer() : await (await F.call(window, u)).arrayBuffer(); } catch (x) { buf = null; }
    window.postMessage({ __saBlob: u, buf }, location.origin, buf ? [buf] : []);
  });
})();
