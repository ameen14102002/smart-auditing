/* Smart Auditing — portal logins on the client master (owner, 29 Nov 2026: "in the client master add to save the login credentials
   for the client gst and tds and whatever like 1go and fetch from portal should work like how 1go does").
   As in 1Go (src/portal.js, 1.48.0 / 1.53.0):
   - the GST portal, the Income Tax portal (PAN), the Income Tax portal with the TAN (for TDS) and TRACES;
   - the user IDs (and PAN / TAN) are part of the client master, like any other client detail;
   - a PASSWORD never goes to Smart Auditing's database or anywhere on the internet: it is handed straight to the portal helper on
     this computer (127.0.0.1), which keeps it encrypted with Windows' own protection for this Windows user (DPAPI, as 1Go does) and
     fills it in only on the portal's own login page. The page can see whether a password is saved, never the password;
   - the CAPTCHA, OTP and the Income Tax "secure access message" stay with the person; nothing is filed, paid or changed. */
(function () {
  'use strict';
  const P = [
    { k: 'gst', t: 'GST portal', id: 'Username', ph: 'GST portal username', hint: 'services.gst.gov.in' },
    { k: 'it', t: 'Income Tax portal', id: 'PAN / user ID', ph: 'PAN or user ID', hint: 'eportal.incometax.gov.in (PAN login)' },
    { k: 'ittan', t: 'Income Tax portal, TAN login', id: 'TAN / user ID', ph: 'TAN, e.g. CHEA12345B', hint: 'for TDS: Payment History' },
    { k: 'traces', t: 'TRACES', id: 'User ID', ph: 'TRACES user ID', hint: 'tdscpc.gov.in (deductor login, with the TAN)' }
  ];
  const ST = {};   // client id -> { logins, encrypt, online }
  const hurl = () => (typeof helperUrl === 'function' ? helperUrl() : 'http://127.0.0.1:8790');
  /* the extension in this browser, or the portal helper on this computer (recon.js helper()) */
  async function call(path, body) {
    const r = await helper(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
    return r.json();
  }
  const isTan = t => /^[A-Z]{4}[0-9]{5}[A-Z]$/.test(t), isPan = t => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(t);

  /* the fields, inside the client master form */
  window.plFieldset = function (c, ed) {
    const po = (c && c.portal) || {}, s = (c && ST[c.id]) || {};
    const row = p => {
      const L = s.logins && s.logins[p.k], saved = !!(L && L.saved), u = (po[p.k] && po[p.k].user) || (L && L.user) || '';
      const st = !ed ? '<span class="tag">After the client is saved</span>' : s.old ? '<span class="tag y">Update the helper</span>' : s.online === false ? '<span class="tag y">Not set up</span>' : !s.logins ? '<span class="tag">Checking…</span>' : saved ? '<span class="tag g">Password saved</span>' : u ? '<span class="tag y">No password</span>' : '<span class="tag">Not set</span>';
      return `<div class="plrow"><div class="plh"><div><b>${p.t}</b><div class="small muted">${p.hint}</div></div><span id="pl-s-${p.k}">${st}</span></div>
        <div class="plin"><label class="f">${p.id}<input id="pl-u-${p.k}" autocomplete="off" spellcheck="false" placeholder="${p.ph}" value="${esc(u)}"></label>
        <label class="f">Password<span class="pl-pw"><input id="pl-p-${p.k}" type="password" autocomplete="new-password" placeholder="${saved ? 'Saved · type to change' : 'Password'}" ${ed ? '' : 'disabled'}>${saved ? `<button type="button" class="btn ghost sm" data-pl="forget" data-k="${p.k}" title="Remove the saved password from this computer">Forget</button>` : ''}</span></label></div></div>`;
    };
    return `<fieldset class="plset"><legend>Portal logins (GST, Income Tax, TDS)</legend>
      <div class="plin"><label class="f">PAN<input id="cf-pan" maxlength="10" placeholder="e.g. AAACK1234F" value="${esc((c && c.pan) || '')}" style="text-transform:uppercase"></label>
      <label class="f">TAN<input id="cf-tan" maxlength="10" placeholder="e.g. CHEA12345B" value="${esc((c && c.tan) || '')}" style="text-transform:uppercase"></label></div>
      ${P.map(row).join('')}
      <div class="row" style="margin-top:12px;gap:12px;align-items:center;flex-wrap:nowrap">${ed ? `<button type="button" class="btn" data-pl="save" style="flex:none">${ic('lock')}Save logins</button>` : ''}
        <span class="small muted">${ed ? 'User IDs are kept with the client. <b>Passwords never go to Smart Auditing’s database</b>: they stay in this browser’s Smart Auditing extension (or the portal helper on this computer), encrypted, and are filled in only on the portal’s own login page. You type the CAPTCHA and OTP.' : 'Save the client first; then add its portal passwords here.'}</span></div>
      ${ed && s.online === false ? `<div class="banner" style="margin-top:10px">Neither the Smart Auditing extension nor the portal helper is set up in this browser, so passwords cannot be saved yet (user IDs can). Add the extension once: <a href="smart-auditing-extension.zip" download>download it</a>, unzip, open <code>chrome://extensions</code> or <code>edge://extensions</code>, turn on Developer mode, <b>Load unpacked</b>, choose the folder, and reload this page.</div>` : ''}
      ${ed && s.old ? `<div class="banner" style="margin-top:10px">The portal helper on this computer is an older version that cannot keep logins. <a href="portal-helper.zip" download>Download the new portal helper</a>, unzip it over the old folder, and start it again.</div>` : ''}
      ${ed && s.online && s.encrypt === false ? `<div class="banner" style="margin-top:10px">Windows could not protect passwords on this computer, so none are saved: type them on the portal yourself.</div>` : ''}</fieldset>`;
  };
  /* PAN, TAN and the user IDs go with the client master */
  window.plForm = function () {
    if (!document.getElementById('pl-u-gst')) return {};
    const portal = {}; for (const p of P) { const u = (document.getElementById('pl-u-' + p.k).value || '').trim(); if (u) portal[p.k] = { user: u.slice(0, 80) }; }
    return { pan: (val('cf-pan') || '').toUpperCase().replace(/\s+/g, ''), tan: (val('cf-tan') || '').toUpperCase().replace(/\s+/g, ''), portal };
  };
  /* what to send to the helper: the passwords typed (read now, before the form is redrawn) */
  function typed() { const o = []; for (const p of P) { const e = document.getElementById('pl-p-' + p.k); if (e && e.value) o.push({ k: p.k, pass: e.value }); } return o; }
  async function push(cid, name, form, pws) {
    const tan = form.tan || '', jobs = P.map(p => {
      const user = (form.portal[p.k] && form.portal[p.k].user) || '', pw = pws.find(x => x.k === p.k);
      const L = ST[cid] && ST[cid].logins && ST[cid].logins[p.k];
      if (!pw && !(L && (L.user !== user || (['ittan', 'traces'].includes(p.k) && (L.extra || {}).tan !== tan)))) return null;
      return { kind: p.k, user, name, ...(pw ? { pass: pw.pass } : {}), ...(['ittan', 'traces'].includes(p.k) && isTan(tan) ? { tan } : {}) };
    }).filter(Boolean);
    if (!jobs.length) return 0;
    let last = null; for (const b of jobs) last = await call('/logins/' + encodeURIComponent(cid), b);
    ST[cid] = { ...last, online: true }; return jobs.filter(j => j.pass).length;
  }
  async function load(cid) {
    try { const j = await call('/logins/' + encodeURIComponent(cid)); ST[cid] = { ...j, online: true }; }
    catch (e) { ST[cid] = { online: false }; try { const h = await call('/health'); if (h && h.ok && !h.logins) ST[cid] = { online: true, old: true }; } catch (x) {} }
    if (ui.view === 'edit' && ui.id === cid) redrawSet();
  }
  function redrawSet() {
    const f = document.querySelector('fieldset.plset'), c = C(); if (!f || !c) return;
    const keep = [...f.querySelectorAll('input[id]')].map(e => [e.id, e.value]);   // what is being typed stays
    f.outerHTML = plFieldset(c, true);
    for (const [id, v] of keep) { const e = document.getElementById(id); if (e) e.value = v; }
  }
  /* called by the client form's own Save, with the new record */
  window.plAfterSave = function (cid, rec) {
    const pws = typed(); if (!document.getElementById('pl-u-gst')) return;
    const form = { tan: rec.tan || '', portal: rec.portal || {} };
    if (!pws.length && !(ST[cid] && ST[cid].online)) return;
    push(cid, rec.name, form, pws).then(n => { if (n) toast(n + ' portal password' + (n === 1 ? '' : 's') + ' saved on this computer'); })
      .catch(e => toast(/fetch/i.test(e.message) ? 'The portal helper is not running, so the passwords were not saved (the user IDs were). Start it and save again.' : e.message));
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-pl]'); if (!b) return; e.preventDefault();
    const c = C(); if (!c) return;
    if (b.dataset.pl === 'forget') {
      try { const j = await call('/logins/' + encodeURIComponent(c.id), { kind: b.dataset.k, user: (document.getElementById('pl-u-' + b.dataset.k).value || '').trim(), clearPass: true, name: c.name }); ST[c.id] = { ...j, online: true }; redrawSet(); toast('Password removed from this computer'); }
      catch (x) { toast(x.message); }
      return;
    }
    if (b.dataset.pl === 'save') {
      const f = plForm(); if (f.tan && !isTan(f.tan)) return toast('That TAN does not look right (for example CHEA12345B).');
      if (f.pan && !isPan(f.pan)) return toast('That PAN does not look right (for example AAACK1234F).');
      const pws = typed();
      await put('clients', c.id, { ...c, ...f });
      try { const n = await push(c.id, c.name, f, pws); toast(n ? 'Logins saved · ' + n + ' password' + (n === 1 ? '' : 's') + ' kept on this computer, encrypted' : 'Logins saved'); }
      catch (x) { ST[c.id] = { online: false }; toast(pws.length ? 'User IDs saved. The portal helper is not running, so the passwords were not saved: start it and save again.' : 'User IDs saved'); }
      render();
    }
  });
  /* each time the client master opens, ask the helper what is saved for this client */
  const _r = render; let lastId = null;
  render = function () { _r(); if (ui.view === 'edit' && ui.id && document.querySelector('fieldset.plset')) { if (lastId !== ui.id || !ST[ui.id]) { lastId = ui.id; load(ui.id); } } else lastId = null; };
  window.PL = { P, ST, load };
})();
