/* Regression test for the GST reconciliation book-side monthly total filter.

   Bug #1 (fixed in recon.js): the r2 (GSTR-2B vs purchase books) book-side
   monthly total used `isGstin(x.g) && taxOf(x)!==0`, which dropped GST-bearing
   purchase invoices that carry no GSTIN in the book record. The portal side
   kept them, so the app reported a bogus multi-crore difference. The total now
   uses `taxOf(x)!==0` (matching the invoice-level matching loop), so invoices
   with empty GSTIN but real tax are counted.

   Run: npm test  (node --test, no dependencies) */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

/* Load the browser-globals recon.js into an isolated function scope, stubbing
   the globals it touches at load time. */
const src = fs.readFileSync(path.join(__dirname, '..', 'recon.js'), 'utf8');
const stubs = {
  S: { recons: [] },
  IC: {},
  ui: {},
  ACT: {},
  esc: s => String(s),
  inr: () => '',
  ic: () => '',
  fyNow: () => '2026-27',
  isGstin: g => !!(g && String(g).replace(/\s/g, '').length >= 10),
  toDate: () => null,
};
const loaded = new Function(
  'S', 'IC', 'ui', 'ACT', 'esc', 'inr', 'ic', 'fyNow', 'isGstin', 'toDate',
  'document', 'window',
  src + '\n;return { recon, taxOf, R2, fyMonths };'
)(stubs.S, stubs.IC, stubs.ui, stubs.ACT, stubs.esc, stubs.inr, stubs.ic,
  stubs.fyNow, stubs.isGstin, stubs.toDate,
  { addEventListener() {} }, { addEventListener() {}, location: {} });

/* Build a record shaped like the live 'recons' collection: FY 2026-27, June
   books + GSTR-2B. The book has one GST-bearing purchase with an EMPTY GSTIN
   and a matching GSTR-2B line, plus a zero-GST purchase that must be excluded
   from the r2 book total (and from the matching set). */
function makeRec() {
  return {
    id: 'test', fy: '2026-27',
    bP: {
      file: 'books.xml', at: 'now',
      months: {
        '2026-06': {
          n: 2,
          tot: { tx: 13359990, i: 0, c: 0, s: 0, cs: 0 }, // placeholder, overwritten below
          inv: [
            // GST-bearing purchase, NO GSTIN in the book — must be counted.
            { n: 'AXE/26-27/0030', g: '', k: 'inv', d: '2026-06-30',
              tx: 13356000, i: 0, c: 333900, s: 0, cs: 0, v: 13689900, p: 'Axeon' },
            // Zero-GST purchase — must be EXCLUDED from the r2 book total.
            { n: 'ZERO/001', g: '33AASFA4190K1Z5', k: 'inv', d: '2026-06-30',
              tx: 1000, i: 0, c: 0, s: 0, cs: 0, v: 1000, p: 'Zero' },
          ],
        },
      },
    },
    g2b: {
      '2026-06': {
        tot: { tx: 13356000, i: 0, c: 333900, s: 0, cs: 0 },
          inv: [
          { n: 'AXE/26-27/0030', g: '33AASFA4190K1Z5', k: 'inv', d: '2026-06-30',
            tx: 13356000, i: 0, c: 333900, s: 0, cs: 0, a: 333900, v: 13689900, p: 'Axeon' },
          ],
      },
    },
  };
}

test('taxOf sums i + c + s', () => {
  assert.equal(loaded.taxOf({ i: 10, c: 20, s: 30, cs: 5 }), 60);
  assert.equal(loaded.taxOf({ i: 0, c: 333900, s: 0, cs: 0 }), 333900);
});

test('r2 book-side monthly total includes a GST-bearing invoice with no GSTIN', () => {
  const rec = makeRec();
  const r = loaded.recon(rec, 'r2');
  const jun = r.months.find(x => x.m === '2026-06');
  // The book total (a) must include the empty-GSTIN invoice: tx 13,356,000.
  // Before the fix it dropped it and showed a bogus difference.
  assert.equal(jun.a.tx, 13356000);
  assert.equal(jun.a.c, 333900);
});

test('r2 book-side monthly total excludes a zero-GST purchase', () => {
  const rec = makeRec();
  const r = loaded.recon(rec, 'r2');
  const jun = r.months.find(x => x.m === '2026-06');
  // The zero-GST purchase (tx 1000) must NOT be in the book total.
  assert.equal(jun.a.tx, 13356000);
  assert.notEqual(jun.a.tx, 13357000);
});

test('r2 shows the true small difference, not a multi-crore gap', () => {
  const rec = makeRec();
  const r = loaded.recon(rec, 'r2');
  // Both sides now carry the same invoice -> difference is ~0.
  const jun = r.months.find(x => x.m === '2026-06');
  assert.ok(Math.abs(jun.dtx) <= 10, 'dtx should be within rounding tolerance, got ' + jun.dtx);
  assert.ok(Math.abs(jun.dtax) <= 10, 'dtax should be within rounding tolerance, got ' + jun.dtax);
});

test('r2 invoice matching keeps the empty-GSTIN invoice (not books-only)', () => {
  const rec = makeRec();
  const r = loaded.recon(rec, 'r2');
  // The matching loop uses taxOf!==0, so the empty-GSTIN invoice is included
  // and matched to the portal line via the invoice-number fallback. It gets
  // status 'gstin' (book GSTIN empty vs portal GSTIN present) — a real
  // data-quality flag, NOT 'books' (only in books).
  const gstinRows = r.inv.filter(x => x.st === 'gstin');
  assert.ok(gstinRows.length >= 1, 'the empty-GSTIN purchase should be matched, not left books-only');
  assert.equal(r.count.books || 0, 0, 'the empty-GSTIN invoice must not be left unmatched in the books');
});

test('r2 state flags the GSTIN discrepancy as bad (correct behaviour)', () => {
  const rec = makeRec();
  const r = loaded.recon(rec, 'r2');
  // The book carries no GSTIN where the portal does — a genuine discrepancy
  // the audit should surface. The totals match (fix applied); the state is
  // 'bad' because of the GSTIN difference, which is the correct flag.
  assert.equal(r.state, 'bad');
  // The value difference is zero — the fix means no bogus multi-crore gap.
  assert.ok(Math.abs(r.months.find(x => x.m === '2026-06').dtx) <= 10);
});
