/* Regression test for the Excel download crash (xlsxSave / IAX.book routing).

   Bug: iareport.js overrides buildReport to return IAX-style sheets (carrying
   cells + set, not rows) and tags the array with __ia so SA_XLSX.book routes
   to IAX.book. But report-xlsx.js maps that output through
   .map(sh=>[sh.name,null,{styled:sh}]) — a new array that loses the __ia
   marker. xlsxSave then called SA_XLSX.book(B), which fell back to the
   xlsxsa writer, crashing on sh.rows.map (IAX sheets have cells, not rows).
   Every Excel download that goes through xlsxSave (xAudit, xProc, xrGo,
   xrMonth) failed silently.

   Fix: xlsxSave now detects IAX-style sheets by shape and routes them to
   IAX.book directly.

   Run: npm test  (node --test, no dependencies) */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

/* Load the full app (all modules share one scope, like the browser) and
   expose the key functions for testing. */
const el = () => ({ style: {}, dataset: {}, appendChild() {}, click() {}, remove() {}, setAttribute() {}, addEventListener() {}, href: '', download: '', textContent: '', value: '', checked: false, classList: { add() {}, remove() {}, toggle() {} }, insertAdjacentHTML() {}, querySelector: () => null });
const ctx = {
  document: { addEventListener() {}, createElement: el, createTextNode: () => ({}), querySelector: s => s === '#toast' ? el() : null, querySelectorAll: () => [], body: el(), head: el(), documentElement: el(), getElementById: () => null, forms: [], title: '' },
  TextEncoder, Uint8Array, DataView, ArrayBuffer, Map, Set, Date, Math, String, Number, Boolean, Array, Object, JSON, RegExp, parseInt, parseFloat, isNaN, isFinite,
  location: { origin: 'https://x', pathname: '/', hash: '' }, navigator: {}, localStorage: { getItem() { return null; }, setItem() {} }, sessionStorage: { getItem() { return null; }, setItem() {} },
  URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, Blob: function () {}, console,
  supabase: {}, addEventListener() {}, removeEventListener() {},
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
  MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; },
};
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
const vm = require('vm');
vm.createContext(ctx);
const files = ['logic.js', 'pdfrows.js', 'clogo.js', 'ui.js', 'vouching.js', 'recon.js', 'procs.js', 'follow.js', 'quality.js', 'more.js', 'visits.js', 'settle-engine.js', 'settle.js', 'export.js', 'xlsxsa.js', 'gstengine.js', 'gstlink.js', 'report-xlsx.js', 'xlpro.js', 'ledger-engine.js', 'ledger.js', 'pos-engine.js', 'pos.js', 'knowledge.js', 'onboard.js', 'dataint-engine.js', 'siafile.js', 'bizdocs.js', 'iareport.js', 'rectify.js', 'design.js', 'navy.js', 'plogins.js'];
let all = files.map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n;\n');
all += '\n;\nwindow.ACT=ACT;window.S=S;window.IC=IC;window.xlsxSave=xlsxSave;window.SA_XLSX=SA_XLSX;window.IAX=IAX;window.buildReport=buildReport;window.buildIA=buildIA;window.auditReportSheets=auditReportSheets;';
vm.runInContext(all, ctx, { filename: 'app.js' });
const W = ctx.window;

/* Build minimal but realistic state: one client, one audit, one observation. */
function setup() {
  W.S.clients = [{ id: 'c1', name: 'Axeon', type: 'private', gstin: '33AASFA4190K1Z5', turnover: 100, networth: 50, profit: 10, employees: 20, biz: 'trading', reg: 'gst', system: 'Tally', risks: [] }];
  W.S.audits = [{ id: 'a1', clientId: 'c1', title: 'FY26 audit', period: '2026-27', stage: 'Fieldwork', items: [{ q: 'Check sales', ref: 'SIA', d: 'eff', r: 'ok', n: 'test' }], tests: {}, procs: {}, conc: {} }];
  W.S.observations = [{ id: 'o1', clientId: 'c1', auditId: 'a1', title: 'Missing approval', rating: 'M', status: 'Open', condition: 'x', criteria: 'y', cause: 'z', effect: 'e', rec: 'r', response: '', owner: '', due: '' }];
  W.S.evidence = [];
  W.ui = { ptab: 'gst', stAll: true, stAllP: true, stAllA: true, party: {} };
}

test('xlsxSave routes IAX-style sheets to IAX.book (the xAudit path)', async () => {
  setup();
  const sheets = W.auditReportSheets([W.S.audits[0]], W.S.audits[0].title);
  // auditReportSheets returns IAX-style sheets (cells, not rows) with __ia stripped.
  assert.equal(sheets.length > 0, true);
  // Before the fix this threw "Cannot read properties of undefined (reading 'map')".
  await W.xlsxSave(sheets, 'Smart Auditing - Internal audit report - Axeon - FY26 audit - 2026-27');
});

test('xlsxSave routes IAX-style sheets through buildReport.map (the xProc path)', async () => {
  setup();
  // This is exactly what ACT.xProc in report-xlsx.js does:
  // buildReport([a],{only:k}).map(sh=>[sh.name,null,{styled:sh}])
  const sheets = W.buildReport([W.S.audits[0]], { only: 'gst' }).map(sh => [sh.name, null, { styled: sh }]);
  await W.xlsxSave(sheets, 'GST - Axeon - FY26 audit');
});

test('xlsxSave still handles RS-style sheets (styleSheet) via SA_XLSX.book', async () => {
  setup();
  // RS-style sheets carry rows (not cells). These must still go through SA_XLSX.book.
  const W2 = ctx.window;
  const rsSheets = W2.styleSheet('Procedure', [['Step', 'Result'], ['Check sales', 'OK'], ['Check purchases', 'Exception']], 'sub test');
  const arr = [[rsSheets.name, rsSheets.rows, { styled: rsSheets }]];
  await W2.xlsxSave(arr, 'Procedure test');
});

test('IAX.book produces a valid xlsx (PK zip header) from IAX sheets', () => {
  setup();
  const R = W.buildIA([W.S.audits[0]], { only: 'gst' });
  const u = W.IAX.book(R.sheets, R.props);
  assert.equal(u[0], 0x50); // 'P'
  assert.equal(u[1], 0x4b); // 'K' — a valid zip/xlsx
});
