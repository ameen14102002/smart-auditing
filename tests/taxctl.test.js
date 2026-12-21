/* Income tax and advance tax control (taxctl.js): minor heads, instalments, interest. Run: npm test */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { itxMinor, itxPlan } = require('../taxctl.js');
const ch = (date, amount, minor) => ({ bsr: '0510308', serial: String(Math.random()).slice(2, 7), date, amount, minor });
test('minor heads from the portal words', () => {
  assert.equal(itxMinor('(100) Advance Tax'), '100');
  assert.equal(itxMinor('Self Assessment Tax (300)'), '300');
  assert.equal(itxMinor('Tax on Regular Assessment'), '400');
  assert.equal(itxMinor('Minor head 100'), '100');
  assert.equal(itxMinor('2026'), '');
});
test('instalments, shortfalls and old s.234C interest', () => {
  const rows = [ch('2026-06-14', 15000, '100'), ch('2026-09-20', 30000, '(100) Advance tax'), ch('2026-12-10', 30000, '100'), ch('2027-07-20', 25000, '300'), ch('2025-12-01', 9999, '100')];
  const P = itxPlan(rows, '2026-27', { tax: 100000, asOf: '2027-08-01' });
  assert.equal(P.advTot, 75000);
  assert.equal(P.satTot, 25000);
  assert.equal(P.otherTot, 9999);              // last year's advance tax is not this year's
  const [j, s, d, m] = P.inst;
  assert.equal(j.short, 0);                     // 15% paid
  assert.equal(s.paid, 15000); assert.equal(s.short, 30000); assert.equal(s.int, 900);   // 45,000 due, 15,000 paid by 15 Sep
  assert.equal(d.short, 0);
  assert.equal(m.short, 25000); assert.equal(m.int, 250);   // March: one month
  assert.equal(P.c234c, 1150);
  assert.equal(P.b90, true);                    // 75% < 90%
  assert.equal(P.c234b, 25000 * 0.01 * 4);      // April to July
});
test('safe harbour 12% / 36% and not liable under 10,000', () => {
  const P = itxPlan([ch('2026-06-15', 12000, '100'), ch('2026-09-15', 36000, '100')], '2026-27', { tax: 100000, asOf: '2026-10-01' });
  assert.equal(P.inst[0].short, 0); assert.equal(P.inst[1].short, 0);
  const Q = itxPlan([], '2026-27', { tax: 9000, asOf: '2027-04-10' });
  assert.equal(Q.liable, false); assert.equal(Q.c234c, 0);
});
test('presumptive: all by 15 March', () => {
  const P = itxPlan([ch('2027-03-10', 50000, '100')], '2026-27', { tax: 50000, presumptive: true, asOf: '2027-04-01' });
  assert.equal(P.inst.length, 1); assert.equal(P.inst[0].short, 0);
});
