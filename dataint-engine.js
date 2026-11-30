/* Smart Auditing — data integrity and irregularity tests on a Tally Day Book (SIA 230 evidence, SIA 240 use of tools, SIA 280 fraud).
   30 Nov 2026, continuing the SIA file. Pure functions on the vouchers of ledger-engine.js parse():
   V = [[date, voucher type, number, narration, [[ledger, dr 1/0, amount], ...], meta {mid, aid, by} | 0], ...]
   1 Gaps in voucher numbering, by voucher type and numbering series (prefix / suffix), leaving out numbers of cancelled vouchers:
     a missing number is a voucher deleted (or never made) and is asked about.
   2 The same voucher number used twice in a series; the same payment entered twice (same date, party and amount).
   3 Back-dated entries: Tally's MASTERID rises as vouchers are created, so a voucher created after others carrying a date well before
     theirs was entered later for an earlier date (period-end adjustments, entries after the books were reviewed).
   4 Benford's law on the first digit of payment and journal amounts (Nigrini's mean absolute deviation: up to 0.006 close conformity,
     0.012 acceptable, 0.015 marginal, above that non-conformity), with the digits that stand out.
   5 Amounts just under a limit: cash payments of ₹9,000–10,000 (the ₹10,000 a day cash limit, s.36 of the Income-tax Act 2025, old
     s.40A(3)) and payments just under round approval figures; round-sum payments and journals; entries on Sundays.
   Results are facts for the auditor to follow up, not conclusions. */
(function (root) {
  const R2 = n => Math.round(n * 100) / 100;
  const amtOf = v => v[4].filter(e => e[1]).reduce((t, e) => t + e[2], 0);
  const sunday = d => new Date(d + 'T00:00:00Z').getUTCDay() === 0;
  const isCash = l => /^cash\b|\bcash$|cash in hand|petty cash/i.test(l);
  const isBank = l => /\bbank\b|current a\/?c|\bod a\/?c|\bc\/?c a\/?c/i.test(l) && !/charges|interest|loan/i.test(l);
  const partyOf = v => { const E = v[4].filter(e => !isCash(e[0]) && !isBank(e[0]) && !/gst|tds|tcs|round ?off|cgst|sgst|igst|cess/i.test(e[0])); return (E.find(e => e[1]) || E[0] || [''])[0]; };

  /* 1 numbering. A series can carry its number anywhere: "123", "P/123/26-27", "INV-2026-0123". Each number is split into runs of
     digits; within one voucher type and shape, the counter is the run that changes most, the other runs (year, branch) fix the series. */
  const runs = no => { const t = String(no || '').match(/\d+|\D+/g) || []; return { shape: t.map(x => /^\d/.test(x) ? '#' : x).join(''), d: t.filter(x => /^\d/.test(x)) }; };
  function seriesMap(V) {
    const byShape = {};
    for (const v of V) { const r = runs(v[2]); if (!r.d.length) continue; const k = v[1] + '|' + r.shape; (byShape[k] = byShape[k] || []).push([v, r.d]); }
    const out = {};
    for (const [k, L] of Object.entries(byShape)) {
      const nr = L[0][1].length; let ci = nr - 1, best = -1;
      for (let i = 0; i < nr; i++) { const n = new Set(L.map(x => x[1][i])).size; if (n > best) { best = n; ci = i; } }
      for (const [v, d] of L) { const shape = k.split('|').slice(1).join('|'); let j = -1; const key = v[1] + '|' + shape.replace(/#/g, () => { j++; return j === ci ? '…' : d[j]; });
        (out[key] = out[key] || { vt: v[1], series: shape.replace(/#/g, (() => { let q = -1; return () => { q++; return q === ci ? '…' : d[q]; }; })()), nums: [], dates: {}, ci }).nums.push(+d[ci]); out[key].dates[+d[ci]] = v[0]; }
    }
    return out;
  }
  function seriesOf(no, ci) { const r = runs(no); if (!r.d.length) return null; const i = ci == null ? r.d.length - 1 : ci; let j = -1; return { key: r.shape.replace(/#/g, () => { j++; return j === i ? '…' : r.d[j]; }), n: +r.d[i] }; }
  function gaps(V, cancelled) {
    const S = seriesMap(V), out = [];
    for (const [k, x] of Object.entries(S)) {
      const C = new Set(); for (const no of (cancelled || {})[x.vt] || []) { const s = seriesOf(no, x.ci); if (s && x.vt + '|' + s.key === k) C.add(s.n); }
      const all = V.filter(v => v[1] === x.vt).length; if (x.nums.length < 10 || x.nums.length < all * 0.3) continue;
      const set = new Set(x.nums), lo = Math.min(...x.nums), hi = Math.max(...x.nums); if (hi - lo > 200000) continue;
      const miss = []; for (let n = lo; n <= hi; n++) if (!set.has(n) && !C.has(n)) miss.push(n);
      if (!miss.length) continue;
      const R = []; for (const n of miss) { const r = R[R.length - 1]; if (r && n === r.to + 1) r.to = n; else R.push({ from: n, to: n }); }
      const near = n => { let a = n - 1, b = n + 1; while (a >= lo && !x.dates[a]) a--; while (b <= hi && !x.dates[b]) b++; return [x.dates[a] || '', x.dates[b] || '']; };
      out.push({ vt: x.vt, series: x.series, first: lo, last: hi, count: x.nums.length, missing: miss.length, cancelled: C.size, ranges: R.slice(0, 40).map(r => ({ ...r, between: near(r.from) })) });
    }
    return out.sort((a, b) => b.missing - a.missing);
  }
  /* 2 duplicates */
  function duplicates(V) {
    const byNo = {}, byKey = {};
    for (const v of V) {
      if (v[2]) { const k = v[1] + '|' + v[2]; (byNo[k] = byNo[k] || []).push(v); }
      if (/payment|purchase|journal|contra/i.test(v[1])) { const a = R2(amtOf(v)), p = partyOf(v); if (a >= 1000 && p) { const k = v[0] + '|' + p + '|' + a; (byKey[k] = byKey[k] || []).push(v); } }
    }
    const nos = Object.values(byNo).filter(L => L.length > 1).map(L => ({ vt: L[0][1], no: L[0][2], dates: L.map(v => v[0]), amts: L.map(v => R2(amtOf(v))) }));
    const same = Object.values(byKey).filter(L => L.length > 1).map(L => ({ d: L[0][0], party: partyOf(L[0]), amt: R2(amtOf(L[0])), n: L.length, vch: L.map(v => v[1] + ' ' + v[2]).join(', ') }));
    return { nos, same };
  }
  /* 3 back-dated: created (MASTERID) after vouchers dated later by more than `days` */
  function backdated(V, days = 7) {
    const W = V.filter(v => v[5] && v[5].mid).sort((a, b) => a[5].mid - b[5].mid); if (W.length < 20) return { usable: false, list: [] };
    const DAY = 864e5, list = []; let maxD = '';
    for (const v of W) { if (maxD && v[0] < maxD) { const lag = Math.round((Date.parse(maxD) - Date.parse(v[0])) / DAY); if (lag > days) list.push({ d: v[0], vt: v[1], no: v[2], amt: R2(amtOf(v)), after: maxD, lag, by: v[5].by || '', nar: v[3] }); } if (!maxD || v[0] > maxD) maxD = v[0]; }
    return { usable: true, list: list.sort((a, b) => b.lag - a.lag) };
  }
  /* 4 Benford, first digit */
  const BEN = [0, ...Array.from({ length: 9 }, (_, i) => Math.log10(1 + 1 / (i + 1)))];
  function benford(amounts) {
    const A = amounts.filter(a => a >= 10); const n = A.length; if (n < 300) return { n, usable: false };
    const c = Array(10).fill(0); for (const a of A) { const d = +String(Math.floor(a)).replace(/^0+/, '')[0]; if (d) c[d]++; }
    const rows = []; let mad = 0;
    for (let d = 1; d <= 9; d++) { const ap = c[d] / n, ep = BEN[d], z = (Math.abs(ap - ep) - 1 / (2 * n)) / Math.sqrt(ep * (1 - ep) / n); mad += Math.abs(ap - ep); rows.push({ d, n: c[d], ap: R2(ap * 100), ep: R2(ep * 100), z: R2(Math.max(0, z)) }); }
    mad /= 9; const level = mad <= 0.006 ? 'Close conformity' : mad <= 0.012 ? 'Acceptable conformity' : mad <= 0.015 ? 'Marginal conformity' : 'Nonconformity';
    return { n, usable: true, mad: Math.round(mad * 10000) / 10000, level, rows, spikes: rows.filter(r => r.z > 1.96 && r.ap > r.ep).map(r => r.d) };
  }
  /* 5 just under a limit, round sums, Sundays */
  function limits(V) {
    const cashPay = [], round = [], sun = [], justUnder = [];
    for (const v of V) {
      const a = R2(amtOf(v)), cashCr = v[4].some(e => !e[1] && isCash(e[0]));
      if (/payment/i.test(v[1]) && cashCr && a >= 9000 && a <= 10000) cashPay.push({ d: v[0], no: v[2], amt: a, party: partyOf(v) });
      if (/payment|journal/i.test(v[1]) && a >= 10000 && a % 10000 === 0) round.push({ d: v[0], vt: v[1], no: v[2], amt: a, party: partyOf(v) });
      if (/payment|journal|contra/i.test(v[1]) && sunday(v[0])) sun.push({ d: v[0], vt: v[1], no: v[2], amt: a, party: partyOf(v) });
      for (const lim of [50000, 100000, 200000, 500000]) if (/payment|purchase/i.test(v[1]) && a >= lim * 0.95 && a < lim) justUnder.push({ d: v[0], vt: v[1], no: v[2], amt: a, lim, party: partyOf(v) });
    }
    const cashAll = V.filter(v => /payment/i.test(v[1]) && v[4].some(e => !e[1] && isCash(e[0]))), band = cashAll.filter(v => { const a = amtOf(v); return a >= 5000 && a <= 10000; });
    /* in a normal spread of cash payments between ₹5,000 and ₹10,000, the last tenth (₹9,000–10,000) holds about a seventh (Benford-like); a much larger share points to splitting */
    const share = band.length ? cashPay.length / band.length : 0;
    return { cashPay, cashShare: R2(share * 100), cashBand: band.length, round, sun, justUnder };
  }
  function run(V, opt = {}) {
    return { n: V.length, from: V[0]?.[0] || '', to: V[V.length - 1]?.[0] || '', gaps: gaps(V, opt.cancelled), dup: duplicates(V), back: backdated(V, opt.lagDays || 7),
      ben: benford(V.filter(v => /payment|journal|purchase/i.test(v[1])).map(amtOf)), lim: limits(V) };
  }
  const api = { run, gaps, duplicates, backdated, benford, limits, seriesOf, BEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DINT = api;
})(typeof window !== 'undefined' ? window : globalThis);
