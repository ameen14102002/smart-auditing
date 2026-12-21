/* Smart Auditing portal assistant: the background. The same run as the portal helper (gst-fetch/runner.js), inside the person's own
   Chrome or Edge, with nothing else to install:
   - one portal window per run, signed out of the portal first (its cookies cleared), so one client's login never carries into the next;
   - the client's saved login is filled in on the portal's own login page (https, exact address); the person types the CAPTCHA / OTP;
   - page.js (built from 1Go's tested portal steps) walks the Returns Dashboard; each return and month in turn; GSTR-1 as JSON, GSTR-2B
     as Excel (JSON, every part, when the portal says it is over 1,000 documents), GSTR-3B as the figures the portal's page receives;
     TDS challans read from the challan list on TRACES or the Income Tax portal (TAN login);
   - every file is also saved in Downloads\Smart Auditing portal downloads\<client>\FY <year>\, and handed to Smart Auditing;
   - at the end the portal's own Logout is clicked, the window closes and the portal's cookies are cleared again.
   Passwords: kept in this browser's extension storage, encrypted (AES-GCM) with a key the browser keeps and that cannot be read out;
   never sent to Smart Auditing's database or anywhere else. Nothing is filed, paid or changed on any portal. */
const VERSION = chrome.runtime.getManifest().version;
const KINDS = {
  gst: { label: 'GST portal', login: 'https://services.gst.gov.in/services/login', loginHost: 'services.gst.gov.in', hosts: /(^|\.)gst\.gov\.in$/i, site: 'https://www.gst.gov.in' },
  /* owner, 21 Dec 2026: income tax and advance tax challans from the client's PAN login (e-Pay Tax > Payment History); the page steps
     are the TAN login's own, so page.js is told 'ittan' for this phase (see job()) and nothing generated from 1Go changes */
  it: { label: 'Income Tax portal (PAN)', login: 'https://eportal.incometax.gov.in/iec/foservices/#/login', loginHost: 'eportal.incometax.gov.in', hosts: /(^|\.)incometax\.gov\.in$/i, site: 'https://www.incometax.gov.in' },
  ittan: { label: 'Income Tax portal (TAN)', login: 'https://eportal.incometax.gov.in/iec/foservices/#/login', loginHost: 'eportal.incometax.gov.in', hosts: /(^|\.)incometax\.gov\.in$/i, site: 'https://www.incometax.gov.in' },
  traces: { label: 'TRACES', login: 'https://www.tdscpc.gov.in/app/login.xhtml?usr=Ded', loginHost: 'www.tdscpc.gov.in', hosts: /(^|\.)tdscpc\.gov\.in$/i, site: 'https://www.tdscpc.gov.in' }
};
const SITES = [/^https:\/\/ameen14102002\.github\.io\/smart-auditing\//i, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i];
const RETURNS = { GSTR1: 'GSTR-1', GSTR2B: 'GSTR-2B', GSTR3B: 'GSTR-3B' };
const FMT = { GSTR1: 'JSON', GSTR2B: 'EXCEL', GSTR3B: 'DATA' };
const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DASHBOARD = 'https://return.gst.gov.in/returns/auth/dashboard';
const LOGOUT = 'https://services.gst.gov.in/services/logout';
const ITEM_WAIT = 150000, GAP = 2500, LONG_WAIT = 32 * 60000, SIGNIN_WAIT = 20 * 60000, CHUNK = 4 << 20;
const FOLDER = 'Smart Auditing portal downloads';

const yearOf = (fy, m) => { const y = +String(fy).slice(0, 4); return m < 4 ? y + 1 : y; };
const fyOf = ym => { const [y, m] = ym.split('-').map(Number); const s = m >= 4 ? y : y - 1; return s + '-' + String((s + 1) % 100).padStart(2, '0'); };
const safeName = s => { let n = String(s || '').replace(/[\\/:*?"<>|~]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80).replace(/[. ]+$/, ''); if (/^(CON|PRN|AUX|NUL|COM\d|LPT\d)(\.|$)/i.test(n)) n = '_' + n; return n || 'Client'; };
const hostOf = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.hostname.toLowerCase() : ''; } catch (e) { return ''; } };
const label = it => RETURNS[it.ret] + ' ' + MON3[+it.month - 1] + '-' + yearOf(it.fy, +it.month);
const ymOf = it => yearOf(it.fy, +it.month) + '-' + String(it.month).padStart(2, '0');
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const extOf = n => { const m = /\.[A-Za-z0-9]{1,8}$/.exec(String(n || '')); return m ? m[0].toLowerCase() : ''; };

/* ---------- saved logins: AES-GCM with a key kept in IndexedDB that cannot be exported ---------- */
const LKINDS = ['gst', 'it', 'ittan', 'traces'], TAN_RE = /^[A-Z]{4}[0-9]{5}[A-Z]$/;
function idb() { return new Promise((ok, no) => { const r = indexedDB.open('sa-keys', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function theKey() {
  const db = await idb();
  const get = () => new Promise((ok, no) => { const t = db.transaction('k').objectStore('k').get('main'); t.onsuccess = () => ok(t.result); t.onerror = () => no(t.error); });
  let k = await get(); if (k) return k;
  k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  await new Promise((ok, no) => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').put(k, 'main'); t.oncomplete = ok; t.onerror = () => no(t.error); });
  return k;
}
async function seal(plain) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await theKey(), new TextEncoder().encode(plain))); return { iv: b64(iv), ct: b64(ct) }; }
async function open(box) { try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await theKey(), unb64(box.ct))); } catch (e) { return ''; } }
const readL = async () => (await chrome.storage.local.get('logins')).logins || {};
const writeL = L => chrome.storage.local.set({ logins: L });
const ckey = c => String(c || '').trim().slice(0, 80);
async function lList(cid) { const c = (await readL())[ckey(cid)] || {}, out = {}; for (const k of LKINDS) { const r = c[k]; out[k] = r ? { user: r.u || '', saved: !!r.p, extra: r.x || {} } : { user: '', saved: false, extra: {} }; } return { logins: out, encrypt: true }; }
async function lSet(cid, o) {
  const co = ckey(cid); if (!co) throw new Error('No client.'); o = o || {};
  const kind = String(o.kind || ''); if (!LKINDS.includes(kind)) throw new Error('Unknown portal.');
  const L = await readL(), c = L[co] = L[co] || {}, r = c[kind] = c[kind] || {};
  if (o.name) c._name = String(o.name).slice(0, 120);
  r.u = String(o.user || '').trim().slice(0, 80);
  if (o.tan != null) { const tan = String(o.tan).toUpperCase().replace(/\s+/g, ''); if (tan && !TAN_RE.test(tan)) throw new Error('That TAN does not look right (for example CHEA12345B).'); r.x = tan ? { tan } : {}; }
  if (typeof o.pass === 'string' && o.pass !== '') r.p = await seal(o.pass.slice(0, 200));
  if (o.clearPass) delete r.p;
  if (!r.u && !r.p && !(r.x && r.x.tan)) delete c[kind];
  if (!LKINDS.some(k => c[k])) delete L[co];
  await writeL(L); return lList(co);
}
async function lSecret(cid, kind) { const r = ((await readL())[ckey(cid)] || {})[kind]; if (!r) return null; return { user: r.u || '', pass: r.p ? await open(r.p) : '', extra: r.x || {} }; }

/* ---------- the run ---------- */
const runs = new Map(); let current = null;
class Run {
  constructor(req) {
    this.id = 'r' + Date.now().toString(36);
    this.co = String(req.client || '').trim().slice(0, 120) || 'Client';
    this.cid = String(req.clientId || '').trim().slice(0, 80);
    this.gstin = String(req.gstin || '').toUpperCase().replace(/\s+/g, '');
    this.user = String(req.user || '').trim().slice(0, 80);
    this.tan = String(req.tan || '').toUpperCase().replace(/\s+/g, '');
    const months = [...new Set((req.months || []).filter(m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)))].sort().slice(0, 36);
    const want = new Set((req.items || []).map(x => String(x).toUpperCase()));
    this.items = [];
    const skip = new Set((Array.isArray(req.skip) ? req.skip : []).map(String));   // owner, 21 Dec 2026: return-months Smart Auditing already has
    for (const m of months) for (const ret of ['GSTR1', 'GSTR2B', 'GSTR3B']) if (want.has(ret) && !skip.has(ret + ':' + m)) this.items.push({ ret, fmt: FMT[ret], fy: fyOf(m), month: String(+m.slice(5)) });
    this.tds = want.has('TDS') ? (req.tdsFrom === 'ittan' ? 'ittan' : 'traces') : '';
    this.itx = want.has('ITAX') || want.has('ADVTAX') ? 'it' : '';
    this.pan = String(req.pan || '').toUpperCase().replace(/\s+/g, '');
    this.phases = [...(this.items.length ? ['gst'] : []), ...(this.tds ? [this.tds] : []), ...(this.itx ? ['it'] : [])];
    if (!this.phases.length) throw new Error('Choose at least one return and month.');
    if (this.items.length && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(this.gstin)) throw new Error('The client has no valid GSTIN.');
    this.status = 'running'; this.text = 'Opening the portal window...'; this.log = []; this.results = []; this.files = []; this.challans = []; this.itch = [];
    this.qi = 0; this.stage = {}; this.at0 = Date.now(); this.dl = new Map();
  }
  say(t) { t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!t || t === this.text) return; this.text = t; this.log.push({ at: Date.now(), t }); if (this.log.length > 200) this.log.shift(); }
  view() {
    return { id: this.id, status: this.status, client: this.co, text: this.text, phase: this.kind || '', signedIn: !!this.stage.signedIn,
      qi: Math.min(this.qi, this.items.length), qn: this.items.length, results: this.results.map(({ file, ...r }) => r),
      files: this.files.map((f, n) => ({ n, name: f.name, ret: f.ret, month: f.ym, fmt: f.fmt, size: f.size, part: f.part || 0, onDisk: !f.bytes })),
      challans: this.challans.length, itChallans: this.itch.length, log: this.log.slice(-12), startedAt: this.at0 };
  }
  async clearSite(kind) { const K = KINDS[kind]; try { await chrome.browsingData.remove({ origins: [K.site, 'https://' + K.loginHost] }, { cookies: true, localStorage: true, indexedDB: true, cacheStorage: true, serviceWorkers: true }); } catch (e) {} }
  async start() { this.next(); }
  async next() {
    if (this.status !== 'running') return;
    const kind = this.phases.shift(); if (!kind) return this.end(false);
    this.kind = kind; this.stage = {}; this.relogins = 0; this.done = false;
    const K = KINDS[kind];
    await this.clearSite(kind);   // a fresh session for this client
    let L = null; try { L = this.cid ? await lSecret(this.cid, kind) : null; } catch (e) {}
    this.say(L && L.pass ? 'The ' + K.label + ' is opening with the saved login. Type the CAPTCHA' + (kind === 'gst' ? '' : ' (and the OTP if asked)') + ' there; Smart Auditing does the rest.'
      : 'Sign in to the ' + K.label + ' in the window that opened: username, password, CAPTCHA' + (kind === 'gst' ? '' : ' and OTP if asked') + '. Smart Auditing does the rest.');
    clearTimeout(this.signTimer);
    this.signTimer = setTimeout(() => { if (!this.stage.signedIn && !this.done) { this.say('No sign-in in 20 minutes: the run was stopped. Start it again when ready.'); this.phaseEnd(true); } }, SIGNIN_WAIT);
    if (this.tabId != null) { try { await chrome.tabs.update(this.tabId, { url: K.login, active: true }); await chrome.windows.update(this.winId, { focused: true }); return; } catch (e) { this.tabId = null; } }
    const w = await chrome.windows.create({ url: K.login, focused: true, state: 'maximized' });
    this.winId = w.id; this.tabId = w.tabs[0].id;
  }
  goto(u) { if (this.tabId != null) chrome.tabs.update(this.tabId, { url: u }).catch(() => {}); }
  /* a page the portal opens in a new tab is opened in the run's own tab (as 1Go does); anything else closes after a minute */
  popup(tab) {
    setTimeout(async () => {
      let t = null; try { t = await chrome.tabs.get(tab.id); } catch (e) { return; }
      const u = t.pendingUrl || t.url || '', K = KINDS[this.kind];
      if (/^https:/i.test(u) && K && K.hosts.test(hostOf(u))) { chrome.tabs.remove(tab.id).catch(() => {}); this.goto(u); return; }
      setTimeout(() => chrome.tabs.remove(tab.id).catch(() => {}), 60000);
    }, 2500);
  }
  /* messages from page.js (1Go's channel names); only from the run's own tab, on the portal's own address */
  async call(sender, ch, a) {
    const K = KINDS[this.kind]; if (!K || this.done || sender.frameId !== 0 || !K.hosts.test(hostOf(sender.url))) return ch === 'portal:job' ? null : false;
    switch (ch) {
      case 'portal:job': return this.job(sender.url);
      case 'portal:stage': return this.setStage(String(a[0] || ''));
      case 'portal:item': return this.item(+a[0], String(a[1] || ''), String(a[2] || ''));
      case 'portal:relogin': return this.relogin();
      case 'portal:note': case 'portal:bar': this.say(a[0]); return true;
      case 'portal:challans': return this.takeChallans(sender.url, a[1]);
      case 'portal:json': case 'portal:tdszip': return '';
      default: return false;
    }
  }
  async job(url) {
    const K = KINDS[this.kind], h = hostOf(url); if (!h || !K.hosts.test(h)) return null;
    const gst = this.kind === 'gst', it = gst ? this.items[this.qi] : null;
    if (it && !this.timer && this.stage.signedIn) this.arm();
    const o = { kind: this.kind === 'it' ? 'ittan' : this.kind, action: gst ? (it ? 'DL_' + it.ret : 'DONE') : 'READ_CHALLANS', lcash: false, lcredit: false, wantLed: false,
      fmt: it ? it.fmt : '', fy: it ? it.fy : '', month: it ? it.month : '', bulk: this.items.length > 1, qi: this.qi, qn: this.items.length,
      done: this.results.filter(r => r.outcome === 'saved').length, skipped: this.results.filter(r => r.outcome !== 'saved').length,
      stage: { ...this.stage }, hasJson: false, jsonName: '', gstin: '', pans: [], csi: null, tdsUp: null,
      bg: !!((this.kind === 'ittan' || this.kind === 'it') && this.stage.signedIn) };
    if (h === K.loginHost && !this.stage.signedIn) {
      let L = null; try { L = this.cid ? await lSecret(this.cid, this.kind) : null; } catch (e) { L = null; }
      const tan = (L && L.extra && L.extra.tan) || this.tan;
      o.user = (L && L.user) || (gst ? this.user : this.kind === 'ittan' ? tan : this.kind === 'it' ? this.pan : '');
      o.pass = (L && L.pass) || ''; o.extra = tan && this.kind !== 'it' ? { tan } : {};
    }
    return o;
  }
  setStage(name) {
    name = name.slice(0, 30);
    { const m = /^files([2-9])$/.exec(name); if (m) { this.expect = +m[1]; return true; } }
    if (!/^[a-z]+$/i.test(name)) return false;
    if (name === 'needsme') { this.say('The portal needs you for a moment: answer it in the portal window and Smart Auditing carries on.'); chrome.windows.update(this.winId, { focused: true }).catch(() => {}); return true; }
    if (name === 'chdone') { setTimeout(() => this.phaseEnd(false), 500); return true; }
    if (name === 'big') { this.bigToJson(); return true; }
    if (name === 'signedIn' && !this.stage.signedIn) { clearTimeout(this.signTimer); this.say('Signed in. ' + (this.kind === 'gst' ? 'Taking ' + this.items.length + ' return' + (this.items.length === 1 ? '' : 's') + '...' : 'Open the challan list; Smart Auditing reads it.')); }
    this.stage[name] = 1; return true;
  }
  bigToJson() {
    const it = this.items[this.qi]; if (it && it.ret === 'GSTR2B' && it.fmt === 'EXCEL') { it.fmt = 'JSON'; it.big = 1; }
    this.stage = { signedIn: 1, dash: 1, big: 1 }; clearTimeout(this.timer); this.timer = null; this.nfile = 0; this.got = 0; this.expect = 0; this.firstFile = '';
  }
  arm() {
    clearTimeout(this.timer); const qi = this.qi, it = this.items[qi] || {};
    const wait = (it.ret === 'GSTR2B') || (it.ret === 'GSTR1' && it.fmt === 'JSON') ? LONG_WAIT : ITEM_WAIT;
    this.timer = setTimeout(() => { if (this.qi === qi) this.advance('timeout', 'no file came from the portal in time'); }, wait);
  }
  advance(outcome, text, file) {
    if (this.kind !== 'gst' || this.qi >= this.items.length) return;
    clearTimeout(this.timer); this.timer = null;
    const it = this.items[this.qi];
    this.results.push({ ret: it.ret, fmt: it.fmt, month: ymOf(it), label: label(it), outcome, text: String(text || '').slice(0, 200), file: file || '' });
    if (outcome !== 'saved') this.say(label(it) + ': ' + String(text || outcome).slice(0, 160) + '. Moving on.');
    if (outcome === 'pending' && it.ret === 'GSTR1' && !it.again && this.items.length < 400) this.items.push({ ...it, again: 1 });
    this.qi++; this.stage = { signedIn: 1, dash: 1 }; this.nfile = 0; this.expect = 0; this.got = 0; this.firstFile = '';
    if (this.qi >= this.items.length) return this.phaseEnd(false);
    clearTimeout(this.nextT); this.nextT = setTimeout(() => { if (!this.done) this.goto(DASHBOARD); }, GAP);
  }
  item(qi, outcome, text) { if (this.kind !== 'gst' || qi !== this.qi || !/^(notfiled|noperiod|pending|notfound|failed)$/.test(outcome)) return false; this.advance(outcome, text); return true; }
  relogin() {
    if (this.kind !== 'gst') return false;
    clearTimeout(this.timer); this.timer = null; clearTimeout(this.nextT);
    if (++this.relogins > 3) { for (; this.qi < this.items.length; this.qi++) { const it = this.items[this.qi]; this.results.push({ ret: it.ret, fmt: it.fmt, month: ymOf(it), label: label(it), outcome: 'failed', text: 'the GST portal ended the session too many times' }); } this.phaseEnd(false); return false; }
    this.stage = {}; setTimeout(() => this.goto(KINDS.gst.login), 1500);
    this.say('The GST portal ended the session. Sign in again in the portal window; Smart Auditing carries on from where it stopped.');
    return true;
  }
  /* a download the portal starts in the run's window: named, filed under the client and year, and read for Smart Auditing */
  started(d) {
    let qi0 = this.kind === 'gst' && this.qi < this.items.length ? this.qi : -1;
    if (qi0 > 0 && !this.stage.tile) qi0--;
    const cur = qi0 >= 0 ? this.items[qi0] : null;
    if (cur && qi0 === this.qi) { clearTimeout(this.timer); const t = this.timer = setTimeout(() => { if (this.qi === qi0 && this.timer === t) this.advance('timeout', 'the file started but did not finish in time'); }, ITEM_WAIT * 4); }
    const raw = String(d.filename || '').split(/[\\/]/).pop() || String(d.url || '').split(/[?#]/)[0].split('/').pop() || 'download';
    const rx = extOf(raw) || ({ 'application/json': '.json', 'application/zip': '.zip', 'application/pdf': '.pdf' })[d.mime] || (/sheet|excel/i.test(d.mime || '') ? '.xlsx' : '');
    let dir = FOLDER + '/' + safeName(this.co), name = safeName(raw.slice(0, raw.length - extOf(raw).length) || 'download') + rx, part = 0;
    if (cur) { dir += '/FY ' + cur.fy; part = qi0 === this.qi ? (this.nfile = (this.nfile || 0) + 1) : 2; name = safeName(RETURNS[cur.ret] + ' ' + MON3[+cur.month - 1] + '-' + yearOf(cur.fy, +cur.month) + ' ' + this.gstin + (part > 1 || this.expect > 1 ? ' part ' + part : '')) + rx; }
    const rec = { id: d.id, qi0, cur, part, name, path: dir + '/' + name, url: d.finalUrl || d.url, rx };
    this.dl.set(d.id, rec); return rec;
  }
  async finished(id, ok, why) {
    const rec = this.dl.get(id); if (!rec) return; this.dl.delete(id);
    const { cur, qi0, part, rx } = rec, live = !!(cur && this.qi === qi0);
    if (!ok) { if (live) this.advance('failed', 'the download did not finish (' + (why || 'interrupted') + ')'); return; }
    const want = cur ? ({ EXCEL: /\.(xlsx?|zip)$/i, JSON: /\.(json|zip)$/i, PDF: /\.pdf$/i })[cur.fmt] : null;
    if (live && want && !want.test(rec.name)) {
      if (cur.ret === 'GSTR2B' && !cur.big) { this.say(label(cur) + ': the portal gave a ' + rx.slice(1).toUpperCase() + ', not the Excel. Taking the file from the download page...'); this.bigToJson(); setTimeout(() => this.goto(DASHBOARD), 1500); return; }
      return this.advance('failed', 'the portal gave a ' + rx.slice(1).toUpperCase() + ' file, not ' + cur.fmt);
    }
    const bytes = await this.bytesOf(rec.url);
    this.files.push({ name: rec.name, bytes, size: bytes ? bytes.length : 0, ret: cur ? cur.ret : '', fmt: cur ? cur.fmt : '', ym: cur ? ymOf(cur) : '', part, disk: rec.path });
    if (!cur) { this.say('Saved ' + rec.name + '.'); return; }
    if (!live) { const r = this.results[qi0]; if (r && r.outcome !== 'saved') Object.assign(r, { outcome: 'saved', text: 'the file came late, after the run had moved on' }); return; }
    this.say(label(cur) + ' saved' + (this.expect > 1 ? ' (file ' + part + ' of ' + this.expect + ')' : '') + '.');
    this.stage.downloaded = 1; this.got = (this.got || 0) + 1;
    if (this.expect > 1 && this.got < this.expect) { this.firstFile = this.firstFile || rec.name; return; }
    this.advance('saved', this.expect > 1 ? this.got + ' files' : '', this.firstFile || rec.name);
  }
  /* the file's bytes, read as the portal page would: a file the page made itself from the page; a portal address from the page if
     it is the page's own address, otherwise with this browser's sign-in to the portal. If none works, the file is still on disk. */
  async bytesOf(url) {
    const ask = async m => { try { const r = await chrome.tabs.sendMessage(this.tabId, m, { frameId: 0 }); return r && r.b64 ? unb64(r.b64) : null; } catch (e) { return null; } };
    if (/^blob:/i.test(url)) return ask({ t: 'getblob', url });
    if (/^data:/i.test(url)) { try { return new Uint8Array(await (await fetch(url)).arrayBuffer()); } catch (e) { return null; } }
    if (!/^https:/i.test(url) || !(KINDS[this.kind] && KINDS[this.kind].hosts.test(hostOf(url)))) return null;
    let tabHost = ''; try { tabHost = hostOf((await chrome.tabs.get(this.tabId)).url); } catch (e) {}
    if (tabHost && tabHost === hostOf(url)) { const b = await ask({ t: 'getsame', url }); if (b) return b; }
    try { const r = await fetch(url, { credentials: 'include', cache: 'no-store' }); if (r.ok && !/text\/html/i.test(r.headers.get('content-type') || '')) return new Uint8Array(await r.arrayBuffer()); } catch (e) {}
    return null;
  }
  /* GSTR-3B: the filed return's figures, as the portal's own page received them */
  r3b(url, text) {
    if (this.kind !== 'gst' || this.done) return;
    const cur = this.items[this.qi]; if (!cur || cur.ret !== 'GSTR3B' || !this.stage.tile || !KINDS.gst.hosts.test(hostOf(url))) return;
    let j = null; try { j = JSON.parse(text); } catch (e) { return; }
    const has3b = (x, d = 0) => { if (!x || typeof x !== 'object' || d > 6) return null; if (x.sup_details || x.itc_elg || (x.osup_det && x.isup_rev)) return x.sup_details || x.itc_elg ? x : { sup_details: x, ret_period: x.ret_period }; for (const v of Object.values(x)) { const y = has3b(v, d + 1); if (y) return y; } return null; };
    const qi = this.qi; if (!this.d3 || this.d3.qi !== qi) this.d3 = { qi, parts: [] };
    this.d3.parts.push(j); if (this.d3.parts.length > 12) this.d3.parts.shift();
    const r3 = has3b(j); if (!r3 || this.d3.timer) return;
    this.d3.timer = setTimeout(() => {
      if (this.qi !== qi || this.done) return;
      const mm = +cur.month, yy = yearOf(cur.fy, mm), period = String(mm).padStart(2, '0') + yy, fp = String(r3.ret_period || '');
      if (fp && fp !== period) return this.advance('failed', 'the portal showed GSTR-3B of ' + fp + ', not ' + period);
      const name = safeName('GSTR-3B data ' + MON3[mm - 1] + '-' + yy + ' ' + this.gstin) + '.json';
      const body = JSON.stringify({ kind: '1go-gstr3b-data', gstin: this.gstin || r3.gstin || '', period, r3b: r3, parts: this.d3.parts }, null, 1), bytes = new TextEncoder().encode(body);
      const path = FOLDER + '/' + safeName(this.co) + '/FY ' + cur.fy + '/' + name;
      { const u = 'data:application/json;base64,' + b64(bytes); ownPaths.set(u, path); chrome.downloads.download({ url: u, filename: path, conflictAction: 'uniquify', saveAs: false }).then(id => ownIds.add(id)).catch(() => {}); setTimeout(() => ownPaths.delete(u), 60000); }
      this.files.push({ name, bytes, size: bytes.length, ret: 'GSTR3B', fmt: 'DATA', ym: yy + '-' + String(mm).padStart(2, '0'), part: 0, disk: path });
      this.say(label(cur) + ' figures saved.'); this.advance('saved', '', name);
    }, 3000);
  }
  takeChallans(url, rows) {
    const K = KINDS[this.kind]; if (this.kind === 'gst' || !K.hosts.test(hostOf(url))) return false;
    const into = this.kind === 'it' ? this.itch : this.challans;   // TDS (TAN) and income tax (PAN) challans never mix
    const have = new Set(into.map(c => c.bsr + '|' + c.date + '|' + c.serial)); let n = 0;
    for (const r of (Array.isArray(rows) ? rows : []).slice(0, 1000)) {
      if (!r || typeof r !== 'object') continue;
      const bsr = String(r.bsr || '').replace(/\D/g, ''), serial = String(r.serial || '').replace(/\D/g, ''), date = String(r.date || ''), amount = +r.amount;
      if (!/^\d{7}$/.test(bsr) || !/^\d{1,5}$/.test(serial) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !(amount >= 0) || amount > 1e12) continue;
      const c = { bsr, serial: serial.padStart(5, '0'), date, amount: Math.round(amount * 100) / 100, minor: String(r.minor || '').slice(0, 40), section: String(r.section || '').slice(0, 20), cin: String(r.cin || '').replace(/\D/g, '').slice(0, 20) };
      const k = c.bsr + '|' + c.date + '|' + c.serial; if (have.has(k)) continue; have.add(k); into.push(c); n++;
    }
    if (n) this.say(into.length + ' challan' + (into.length === 1 ? '' : 's') + ' taken from ' + K.label + '.');
    return n;
  }
  phaseEnd(closed) {
    if (this.done) return; this.done = true;
    clearTimeout(this.timer); clearTimeout(this.nextT); clearTimeout(this.signTimer); this.timer = null;
    if (this.kind === 'gst') for (; this.qi < this.items.length; this.qi++) { const it = this.items[this.qi]; this.results.push({ ret: it.ret, fmt: it.fmt, month: ymOf(it), label: label(it), outcome: 'notdone', text: closed ? 'the portal window was closed' : 'not reached' }); }
    const kind = this.kind, wasIn = !!this.stage.signedIn;
    const go = async () => { await this.clearSite(kind); if (this.status === 'running') this.next(); };
    if (!closed && wasIn && this.tabId != null) {
      this.say(kind === 'gst' ? 'Downloads finished. Logging out of the GST portal...' : 'Challans read. Logging out...');
      setTimeout(() => { chrome.tabs.sendMessage(this.tabId, { t: 'logout', lo: kind === 'gst' ? LOGOUT : '' }, { frameId: 0 }).catch(() => {}); setTimeout(go, 5000); }, 4000);
    } else setTimeout(go, 300);
  }
  async end(closed) {
    if (this.status !== 'running') return;
    if (closed && !this.done) this.phaseEnd(true);
    this.phases = []; this.status = 'done';
    const saved = this.results.filter(r => r.outcome === 'saved').length;
    this.say((this.items.length ? 'GST: ' + saved + ' of ' + this.results.length + ' saved. ' : '') + (this.tds ? this.challans.length + ' TDS challans read. ' : '') + (this.itx ? this.itch.length + ' income tax / advance tax challans read. ' : '') + 'Files are in Downloads\\' + FOLDER + '.');
    const w = this.winId; this.tabId = null; this.winId = null;
    if (w != null) chrome.windows.remove(w).catch(() => {});
    for (const k of Object.keys(KINDS)) this.clearSite(k);
  }
  stop() { if (this.status !== 'running') return; if (this.stage.signedIn && !this.done) { this.phases = []; this.phaseEnd(false); setTimeout(() => this.end(false), 12000); } else this.end(true); }
}

/* ---------- browser events ---------- */
const ownIds = new Set(), ownPaths = new Map();   // files the extension writes itself (the GSTR-3B figures)
chrome.windows.onRemoved.addListener(id => { if (current && current.winId === id && current.status === 'running') { current.tabId = null; current.winId = null; current.end(true); } });
chrome.tabs.onCreated.addListener(tab => { if (current && current.status === 'running' && tab.openerTabId != null && tab.openerTabId === current.tabId) current.popup(tab); });
const fromRun = d => { if (!current || current.status !== 'running' || ownIds.has(d.id) || d.byExtensionId === chrome.runtime.id) return false; const K = KINDS[current.kind]; if (!K) return false;
  const u = String(d.url || ''), h = /^blob:/i.test(u) ? hostOf(u.slice(5)) : hostOf(u), rh = hostOf(d.referrer || '');
  return (h && K.hosts.test(h)) || (/^data:/i.test(u) && rh && K.hosts.test(rh)); };
/* every download of the run is booked when it starts (onCreated always fires); the file name in Downloads is suggested when the browser
   asks for it */
chrome.downloads.onCreated.addListener(d => { if (fromRun(d) && !current.dl.has(d.id)) current.started(d); });
chrome.downloads.onDeterminingFilename.addListener((d, suggest) => {
  if (d.byExtensionId === chrome.runtime.id) { const p = ownPaths.get(d.url); if (p) { ownIds.add(d.id); suggest({ filename: p, conflictAction: 'uniquify' }); } else suggest(); return; }
  if (!current || ownIds.has(d.id) || !(current.dl.has(d.id) || fromRun(d))) { suggest(); return; }
  const rec = current.dl.get(d.id) || current.started(d);
  /* the name the portal gives is only known now: keep its extension */
  const rx = extOf(d.filename); if (rx && rx !== rec.rx) { rec.name = rec.name.slice(0, rec.name.length - rec.rx.length) + rx; rec.path = rec.path.slice(0, rec.path.length - rec.rx.length) + rx; rec.rx = rx; }
  suggest({ filename: rec.path, conflictAction: 'uniquify' });
});
chrome.downloads.onChanged.addListener(c => {
  if (!current || !c.state) return;
  if (c.state.current === 'complete') current.finished(c.id, true);
  else if (c.state.current === 'interrupted') current.finished(c.id, false, c.error && c.error.current);
});

/* ---------- messages ---------- */
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (!m || sender.id !== chrome.runtime.id) return;
  if (m.t === 'portal') {
    if (!current || current.status !== 'running' || !sender.tab || sender.tab.id !== current.tabId) { reply(m.ch === 'portal:job' ? null : false); return; }
    Promise.resolve(current.call(sender, m.ch, m.a || [])).then(reply, () => reply(false)); return true;
  }
  if (m.t === 'r3b') { if (current && sender.tab && sender.tab.id === current.tabId) current.r3b(m.url, m.text); return; }
  if (m.t === 'ping') { reply(true); return; }
  if (m.t === 'sa') {
    if (!SITES.some(r => r.test(sender.url || ''))) { reply({ ok: false, error: 'This extension answers Smart Auditing only.' }); return; }
    sa(m.op, m.body || {}).then(d => reply({ ok: true, d }), e => reply({ ok: false, error: e && e.message || String(e) })); return true;
  }
});
async function sa(op, b) {
  const run = b.id && runs.get(String(b.id));
  switch (op) {
    case 'health': return { ok: true, service: 'smart-auditing-extension', version: VERSION, busy: !!(current && current.status === 'running'), logins: true, encrypt: true, folder: 'Downloads\\' + FOLDER };
    case 'fetch': {
      if (current && current.status === 'running') throw new Error('A portal run is already open (' + current.co + '). Finish or stop it first.');
      const r = new Run(b); runs.set(r.id, r); current = r;
      for (const [id, x] of runs) if (x !== r && x.status !== 'running' && Date.now() - x.at0 > 6 * 3600000) runs.delete(id);
      r.start(); return { id: r.id };
    }
    case 'status': if (!run) throw new Error('No such run (the browser may have been restarted).'); return run.view();
    case 'challans': if (!run) throw new Error('No such run.'); return { rows: run.challans, it: run.itch || [] };
    case 'stop': if (run) run.stop(); return { ok: !!run };
    case 'file': {
      const f = run && run.files[+b.n]; if (!f) throw new Error('No such file.');
      if (!f.bytes) throw new Error('This file is in Downloads\\' + f.disk.replace(/\//g, '\\') + ' but could not be read here: drop it into Smart Auditing.');
      const off = Math.max(0, +b.off || 0), part = f.bytes.subarray(off, off + CHUNK);
      return { name: f.name, total: f.bytes.length, off, b64: b64(part) };
    }
    case 'logins.list': return lList(b.client);
    case 'logins.set': return lSet(b.client, b);
    case 'logins.remove': { const L = await readL(); delete L[ckey(b.client)]; await writeL(L); return lList(b.client); }
    default: throw new Error('Unknown request.');
  }
}
