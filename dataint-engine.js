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
   6 Changes after entry (audit trail): Tally gives every object a MASTERID when it is created and a new ALTERID, from one rising
     company-wide counter, every time it is created or changed. A voucher never changed keeps an ALTERID below those of the vouchers
     created after it; a voucher with an ALTERID above that of a voucher created later was changed after that one was entered. The
     last unchanged voucher below its ALTERID tells how late the change was: a change made after the following month's vouchers were
     entered is a change to a period already closed. Many vouchers of one type changed in one sweep (consecutive ALTERIDs) are usually
     Tally renumbering after an insert or delete, or a bulk alteration, and are shown as one batch. Companies must keep an edit log
     that cannot be switched off (Companies (Accounts) Rules 2014, rule 3(1), from 1 Apr 2023): the auditor reads the before and
     after of each change in TallyPrime Edit Log (Alt+Q on the voucher; Edit Log Summary).
   7 Who entered what (SIA 140 segregation of duties): Tally records the user who entered each voucher (ENTEREDBY, with security on).
     Per user: vouchers by type, amounts, changes made. Flags one person passing both the bill and its payment (Purchase + Payment),
     or both the sale and its collection (Sales + Receipt), on the same party; one person entering nearly everything (no segregation
     possible); occasional users (a handful of entries, often an owner or administrator) whose payments and journals are listed.
   8 Reversals and cut-off (SIA 280, revenue and expense in the right period): a voucher undone by a later one with the same ledgers and
     amounts on opposite sides, or a sale cancelled by a credit note / sales return to the same party for the same amount, within 45
     days. Those that cross a month end (entered in the last 7 days, undone the next month) are the classic way to dress up a month or
     year: sales booked to meet a target and taken back after.
   9 Payees worth a look (SIA 280, fictitious suppliers): parties paid ₹50,000 or more in the period with no bill booked to them in it
     (an opening balance may explain it), and one-off parties (at most 3 entries) billed and paid ₹1 lakh or more within 3 days.
     Expense, tax, salary, loan, capital and bank ledgers are left out: they are paid without a bill as a matter of course.
  10 E-invoicing (CGST Rules r.48(4), Notification 13/2020-CT as amended): B2B sales and notes (party GSTIN on the voucher) without an
     IRN where e-invoicing applies (aggregate turnover above ₹5 crore in any year since 2017-18); IRNs acknowledged more than 30 days
     after the invoice date (the IRP refuses these for turnover of ₹10 crore or more, from 1 Apr 2025); acknowledgement dated before the
     invoice (the voucher date was changed after the IRN); IRN cancelled while the voucher stands. From 1 Jan 2027 (Notification
     04/2026-CT) reverse-charge self-invoices for unregistered suppliers (RCMDOM) and for imported services (RCMIMP) also need an IRN,
     within 30 days of receiving the supply (r.47A): the expenses that will need one are listed by month.
  11 Bank statement analytics (rows {d, nar, dr, cr, bal}): cheques and mandates returned (a customer's cheque that bounced; the
     entity's own cheque, NACH or ECS that bounced: Negotiable Instruments Act s.138 and a sign of cash strain), with the return charges;
     cash deposited just under ₹50,000 or several deposits in a day that together reach it (PAN needed at ₹50,000, Income-tax Rules,
     structuring); cash withdrawn in the year above ₹1 crore (TDS by the bank, s.393(3) of the Income-tax Act 2025, old s.194N);
     overdrawn days and penal / minimum-balance charges; the same amount of ₹1 lakh or more sent out and back in within 7 days to or
     from the same name (round tripping).
  12 Related parties (SIA 280; Companies Act ss.188, 185, 186; AS 18 / Ind AS 24): the people named in the client master, plus those the
     books name themselves (capital, current, drawings, director, partner, proprietor, loan-from and remuneration ledgers). Every other
     party ledger carrying one of their full names, or a distinctive surname, or a group firm's name, is listed with its sales,
     purchases, payments, receipts and other dealings, and the link that brought it in. Undisclosed related parties are the point.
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
  /* 6 changes after entry, from MASTERID / ALTERID */
  function edits(V) {
    const W = V.filter(v => v[5] && v[5].mid && v[5].aid).sort((a, b) => a[5].mid - b[5].mid); if (W.length < 20) return { usable: false, list: [], batches: [] };
    const n = W.length, suf = Array(n + 1).fill(Infinity); for (let i = n - 1; i >= 0; i--) suf[i] = Math.min(suf[i + 1], W[i][5].aid);
    const keep = [], ch = []; for (let i = 0; i < n; i++) (W[i][5].aid > suf[i + 1] ? ch : keep).push(i);
    const mon = d => String(d || '').slice(0, 7);
    /* last unchanged voucher created before the change: unchanged ALTERIDs rise with MASTERID, so a binary search finds it */
    const lastBelow = aid => { let lo = 0, hi = keep.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[keep[m]][5].aid < aid) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    /* latest voucher date among unchanged vouchers keep[a..b]: sparse table of maxima */
    const K = keep.map(x => W[x][0]), T = [K]; for (let w = 1; 2 * w <= K.length; w *= 2) { const P = T[T.length - 1], Q = []; for (let q = 0; q + 2 * w <= K.length; q++) Q.push(P[q] > P[q + w] ? P[q] : P[q + w]); T.push(Q); }
    const maxD = (a, b) => { if (a > b) return ''; const L = 31 - Math.clz32(b - a + 1), P = T[L]; return P[a] > P[b - (1 << L) + 1] ? P[a] : P[b - (1 << L) + 1]; };
    const firstAfter = i => { let lo = 0, hi = keep.length; while (lo < hi) { const m = (lo + hi) >> 1; if (keep[m] > i) hi = m; else lo = m + 1; } return lo; };
    let list = ch.map(i => { const v = W[i], k = lastBelow(v[5].aid), j = k >= 0 ? W[keep[k]] : null, p = firstAfter(i), later = Math.max(0, k - p + 1), upto = maxD(p, k);
      return { d: v[0], vt: v[1], no: v[2], amt: R2(amtOf(v)), aid: v[5].aid, by: v[5].by || '', ab: v[5].ab || '', nar: v[3], later, upto, after: j ? j[1] + ' ' + j[2] : '', closed: !!upto && mon(upto) > mon(v[0]) }; });
    /* sweeps: 5 or more of one voucher type with ALTERIDs within 3 of each other */
    const byA = [...list].sort((a, b) => a.aid - b.aid), batches = []; let cur = [];
    const flush = () => { if (cur.length >= 5) { batches.push({ vt: cur[0].vt, n: cur.length, from: cur.reduce((m, x) => x.d < m ? x.d : m, cur[0].d), to: cur.reduce((m, x) => x.d > m ? x.d : m, cur[0].d), upto: cur[cur.length - 1].upto }); cur.forEach(x => x.batch = true); } cur = []; };
    for (const x of byA) { const p = cur[cur.length - 1]; if (p && (x.aid - p.aid > 3 || x.vt !== p.vt)) flush(); cur.push(x); } flush();
    list = list.filter(x => !x.batch).sort((a, b) => (b.closed - a.closed) || b.amt - a.amt);
    return { usable: true, n, list, batches, closed: list.filter(x => x.closed).length };
  }
  /* 7 users */
  function users(V) {
    const W = V.filter(v => v[5] && v[5].by); if (W.length < 20 || W.length < V.length * 0.5) return { usable: false, list: [], pairs: [], rare: [] };
    const kind = vt => /purchase|debit note/i.test(vt) ? 'pur' : /payment/i.test(vt) ? 'pay' : /sales|credit note/i.test(vt) ? 'sal' : /receipt/i.test(vt) ? 'rec' : /journal/i.test(vt) ? 'jv' : /contra/i.test(vt) ? 'con' : 'oth';
    const skip = l => isCash(l) || isBank(l) || /gst|tds|tcs|round ?off|cess|^(purchase|sales?)\b|purchases?\s|sales?\s(a\/?c|account|@|gst|local|interstate|exempt)|discount|freight/i.test(l);
    /* the party: credit side of a bill and debit side of a payment for suppliers, the other way round for customers */
    const pty = (v, k) => { const want = k === 'pur' || k === 'rec' ? 0 : 1; const e = v[4].find(e => e[1] === want && !skip(e[0])) || v[4].find(e => !skip(e[0])); return e ? e[0] : ''; };
    const U = {}, P = {};
    for (const v of W) { const u = v[5].by, k = kind(v[1]), a = amtOf(v), x = U[u] = U[u] || { user: u, n: 0, amt: 0, by: {}, changed: 0 };
      x.n++; x.amt += a; (x.by[k] = x.by[k] || { n: 0, amt: 0 }).n++; x.by[k].amt += a;
      const p = pty(v, k); if (p && 'pur pay sal rec'.includes(k)) { const q = (P[u + '|' + p] = P[u + '|' + p] || { user: u, party: p, pur: 0, pay: 0, sal: 0, rec: 0 }); q[k] += a; } }
    for (const v of V) if (v[5] && v[5].ab && v[5].ab !== v[5].by && U[v[5].ab]) U[v[5].ab].changed++;
    const list = Object.values(U).map(x => ({ ...x, amt: R2(x.amt), share: R2(x.n / W.length * 100) })).sort((a, b) => b.n - a.n);
    const pairs = []; for (const q of Object.values(P)) { if (q.pur && q.pay) pairs.push({ user: q.user, party: q.party, kind: 'Bill and payment', a1: R2(q.pur), a2: R2(q.pay) }); if (q.sal && q.rec) pairs.push({ user: q.user, party: q.party, kind: 'Sale and collection', a1: R2(q.sal), a2: R2(q.rec) }); }
    pairs.sort((a, b) => Math.min(b.a1, b.a2) - Math.min(a.a1, a.a2));
    const rare = []; if (list.length > 1) for (const x of list) if (x.n <= 20 && x.share < 2) for (const v of W) if (v[5].by === x.user && /payment|journal|contra/i.test(v[1])) rare.push({ user: x.user, d: v[0], vt: v[1], no: v[2], amt: R2(amtOf(v)), party: partyOf(v), nar: v[3] });
    return { usable: true, n: W.length, list, pairs, rare, single: list.length === 1 || list[0].share >= 95 };
  }
  /* 8 reversals across period ends */
  function reversals(V, days = 45) {
    const DAY = 864e5, t = d => Date.parse(d), sig = (v, neg) => { const m = {}; for (const [l, dr, a] of v[4]) m[l] = (m[l] || 0) + (dr ? a : -a) * (neg ? -1 : 1); return Object.keys(m).sort().map(l => l + ':' + Math.round(m[l] * 100)).join('|'); };
    const eom = d => { const x = new Date(d + 'T00:00:00Z'); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); return last - x.getUTCDate() < 7; };
    const idx = {}, used = new Set(), list = [];
    V.forEach((v, i) => { const k = sig(v, false); if (!k) return; (idx[k] = idx[k] || []).push(i); });
    V.forEach((v, i) => { if (used.has(i) || amtOf(v) < 1000) return; const L = idx[sig(v, true)] || [];
      const j = L.find(j => j !== i && !used.has(j) && t(V[j][0]) >= t(v[0]) && t(V[j][0]) - t(v[0]) <= days * DAY && (V[j][0] > v[0] || j > i)); if (j == null) return;
      used.add(i); used.add(j); const r = V[j]; list.push({ kind: 'Same entry reversed', d: v[0], vt: v[1], no: v[2], d2: r[0], vt2: r[1], no2: r[2], amt: R2(amtOf(v)), party: partyOf(v), cross: v[0].slice(0, 7) !== r[0].slice(0, 7) && eom(v[0]), year: v[0].slice(5, 7) === '03' && r[0].slice(5, 7) === '04' }); });
    /* sale then credit note / return to the same party, same amount */
    const pD = v => (v[4].find(e => e[1] && !isCash(e[0]) && !isBank(e[0]) && !/gst|tds|tcs|round|cess/i.test(e[0])) || [''])[0], pC = v => (v[4].find(e => !e[1] && !isCash(e[0]) && !isBank(e[0]) && !/gst|tds|tcs|round|cess/i.test(e[0])) || [''])[0];
    const cn = {}; V.forEach((v, j) => { if (/credit note|sales return|rejection in/i.test(v[1]) && !used.has(j)) { const k = pC(v) + '|' + R2(amtOf(v)); (cn[k] = cn[k] || []).push(j); } });
    V.forEach((v, i) => { if (!/^sales|sales$|\bsales\b/i.test(v[1]) || /return/i.test(v[1]) || used.has(i) || amtOf(v) < 1000) return; const L = cn[pD(v) + '|' + R2(amtOf(v))] || [];
      const j = L.find(j => !used.has(j) && t(V[j][0]) >= t(v[0]) && t(V[j][0]) - t(v[0]) <= days * DAY); if (j == null) return;
      used.add(i); used.add(j); const r = V[j]; list.push({ kind: 'Sale cancelled by credit note', d: v[0], vt: v[1], no: v[2], d2: r[0], vt2: r[1], no2: r[2], amt: R2(amtOf(v)), party: pD(v), cross: v[0].slice(0, 7) !== r[0].slice(0, 7) && eom(v[0]), year: v[0].slice(5, 7) === '03' && r[0].slice(5, 7) === '04' }); });
    return list.sort((a, b) => (b.year - a.year) || (b.cross - a.cross) || b.amt - a.amt);
  }
  /* 9 payees */
  const NOTPARTY = /salar|wage|rent|electric|telephone|tax|gst|tds|tcs|cess|duty|interest|loan|capital|drawing|director|partner|bonus|pf|esi|provident|insurance|expense|charges|fees|commission|freight|petty|suspense|advance tax|income tax|profit|round/i;
  function payees(V) {
    const P = {}, DAY = 864e5;
    for (const v of V) { const pay = /payment/i.test(v[1]), bill = /purchase|journal|debit note/i.test(v[1]) && !pay;
      for (const [l, dr, a] of v[4]) { if (isCash(l) || isBank(l) || NOTPARTY.test(l)) continue;
        if (pay && dr) { const x = P[l] = P[l] || { party: l, paid: 0, billed: 0, n: 0, first: v[0], bills: [], pays: [] }; x.paid += a; x.n++; x.pays.push([v[0], a, v[1] + ' ' + v[2]]); if (v[0] < x.first) x.first = v[0]; }
        else if (bill && !dr && /purchase/i.test(v[1]) || (bill && !dr && P[l])) { const x = P[l] = P[l] || { party: l, paid: 0, billed: 0, n: 0, first: v[0], bills: [], pays: [] }; x.billed += a; x.n++; x.bills.push([v[0], a, v[1] + ' ' + v[2]]); if (v[0] < x.first) x.first = v[0]; } } }
    const cust = new Set(); for (const v of V) if (/sales|receipt/i.test(v[1])) for (const [l] of v[4]) cust.add(l);
    const noBill = [], quick = [];
    for (const x of Object.values(P)) { if (cust.has(x.party)) continue;
      if (x.paid >= 50000 && !x.billed) noBill.push({ party: x.party, paid: R2(x.paid), n: x.pays.length, first: x.pays.map(p => p[0]).sort()[0], vch: x.pays.slice(0, 4).map(p => p[2]).join(', ') });
      if (x.n <= 3 && x.billed >= 100000 && x.paid >= 100000) { const b = x.bills.map(p => Date.parse(p[0])).sort()[0], p = x.pays.map(p => Date.parse(p[0])).sort()[0], gap = Math.round((p - b) / DAY);
        if (gap >= 0 && gap <= 3) quick.push({ party: x.party, billed: R2(x.billed), paid: R2(x.paid), d: x.bills[0][0], gap, vch: [...x.bills, ...x.pays].map(p => p[2]).join(', ') }); }
    }
    return { noBill: noBill.sort((a, b) => b.paid - a.paid), quick: quick.sort((a, b) => b.paid - a.paid) };
  }
  /* 10 e-invoicing */
  const RCM_DOM = /legal|advocate|lawyer|freight|transport|\bgta\b|lorry|truck|security (service|charges|guard)|sponsor|director.*(fee|sitting)|\brent\b/i;
  const IMP_SVC = /\baws\b|amazon web services|google (cloud|workspace|ads)|g ?suite|microsoft|azure|office ?365|zoom|linkedin|facebook|meta (ads|platforms)|instagram ads|adobe|github|atlassian|slack|canva|openai|chatgpt|anthropic|claude|godaddy|hostinger|shopify|dropbox|notion|figma|mailchimp|salesforce|hubspot|cloudflare|digital ?ocean|apple developer|import of service|foreign/i;
  function einvoice(V, opt = {}) {
    const aato = +opt.aato || 0, DAY = 864e5, doc = v => /sales|credit note|debit note/i.test(v[1]) && !/order|quotation|delivery/i.test(v[1]);
    const b2b = V.filter(v => doc(v) && v[5] && v[5].gst), withIrn = b2b.filter(v => v[5].irn), anyIrn = V.some(v => v[5] && v[5].irn);
    const applies = aato > 5 || (!aato && anyIrn), noIrn = applies && anyIrn ? b2b.filter(v => !v[5].irn) : [];
    const late = [], before = [], canc = [];
    for (const v of V) { const m = v[5]; if (!m || !m.irn) continue;
      if (m.irc) canc.push(v);
      if (m.ira) { const g = Math.round((Date.parse(m.ira) - Date.parse(v[0])) / DAY); if (g > 30) late.push([v, g]); else if (g < 0) before.push([v, g]); } }
    const rcm = {}; for (const v of V) { if (!/payment|purchase|journal/i.test(v[1])) continue;
      for (const [l, dr, a] of v[4]) { if (!dr || isCash(l) || isBank(l) || /gst|tds|cess/i.test(l)) continue; const nm = l + ' ' + v[3]; const k = IMP_SVC.test(nm) ? 'RCMIMP' : RCM_DOM.test(l) ? 'RCMDOM' : ''; if (!k) continue;
        const key = v[0].slice(0, 7) + '|' + k; const x = rcm[key] = rcm[key] || { m: v[0].slice(0, 7), k, n: 0, amt: 0, eg: [] }; x.n++; x.amt += a; if (x.eg.length < 3) x.eg.push(l); break; } }
    const row = (v, extra) => ({ d: v[0], vt: v[1], no: v[2], gst: v[5].gst || '', amt: R2(amtOf(v)), ...extra });
    return { aato, applies, anyIrn, b2b: b2b.length, withIrn: withIrn.length, noIrn: noIrn.map(v => row(v)), late: late.map(([v, g]) => row(v, { ack: v[5].ira, days: g })), before: before.map(([v, g]) => row(v, { ack: v[5].ira, days: g })), canc: canc.map(v => row(v)),
      rcm: Object.values(rcm).map(x => ({ ...x, amt: R2(x.amt) })).sort((a, b) => a.m.localeCompare(b.m) || a.k.localeCompare(b.k)) };
  }
  /* 11 bank statement analytics */
  const RET = /\b(rtn|ret|return(ed)?|bounce[d]?|unpaid|dishono(u)?r|insuff|funds? insuff|exceeds arrangement|refer to drawer)\b/i, RETCHG = /(rtn|ret|return|bounce).{0,12}(chg|chrg|charge)|(chg|chrg|charge).{0,12}(rtn|ret|return|bounce)/i;
  const MANDATE = /\b(nach|ecs|ach|mandate|si\b|standing instruction|emi)\b/i, CASHDEP = /\b(cash dep|by cash|cash deposit|cdm|cash cr|csh dep|deposit by cash)\b/i, CASHWD = /\b(cash w(d|dl|ithdrawal)|atm|by self|self chq|to self|cwdr|cash paid|atw|nwd)\b/i;
  const PENAL = /penal|overdue|min(imum)? ?bal|non[- ]?maint|excess (over )?limit|overdrawn|od interest|interest on od|irregular/i, WORDS = n => String(n || '').toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !/^(NEFT|RTGS|IMPS|UPI|TRANSFER|TRF|PAYMENT|BANK|INDIA|LIMITED|LTD|PVT|PRIVATE|FROM|CASH|CHQ|CHEQUE|DEPOSIT|ACCOUNT|SELF|BRANCH|MUMBAI|DELHI|CHENNAI|SBIN|HDFC|ICIC|UTIB|KKBK)$/.test(w));
  function bankScan(rows, opt = {}) {
    const R = (rows || []).filter(r => r && r.d), DAY = 864e5, t = d => Date.parse(d);
    const ret = [], retChg = [], cashDep = [], depDay = {}, wd = {}, od = new Set(), penal = [], rt = [];
    R.forEach((r, i) => { const n = r.nar || '';
      if (RETCHG.test(n) && r.dr) retChg.push(r);
      else if (RET.test(n) && (r.dr || r.cr)) { const amt = r.dr || r.cr; let orig = null; for (let j = i - 1; j >= 0 && t(r.d) - t(R[j].d) <= 30 * DAY; j--) if ((r.dr ? R[j].cr : R[j].dr) === amt) { orig = R[j]; break; }
        ret.push({ d: r.d, amt, nar: n, kind: r.dr ? 'Cheque deposited by us came back (customer\'s cheque bounced)' : MANDATE.test(n) ? 'Our NACH / ECS / mandate debit bounced' : 'Our cheque came back unpaid', ours: !r.dr, orig: orig ? orig.d : '' }); }
      if (r.cr && CASHDEP.test(n)) { cashDep.push(r); (depDay[r.d] = depDay[r.d] || []).push(r); }
      if (r.dr && CASHWD.test(n)) { const fy = (+r.d.slice(5, 7) >= 4 ? +r.d.slice(0, 4) : +r.d.slice(0, 4) - 1); wd[fy] = (wd[fy] || 0) + r.dr; }
      if (r.bal != null && r.bal < 0) od.add(r.d);
      if (r.dr && PENAL.test(n)) penal.push(r);
    });
    const under = cashDep.filter(r => r.cr >= 45000 && r.cr < 50000), split = Object.entries(depDay).filter(([d, L]) => L.length > 1 && L.every(r => r.cr < 50000) && L.reduce((a, r) => a + r.cr, 0) >= 50000).map(([d, L]) => ({ d, n: L.length, amt: R2(L.reduce((a, r) => a + r.cr, 0)) }));
    /* round tripping: out then back (or in then out), same amount ≥ ₹1 lakh, within 7 days, a shared name in the narrations */
    const big = R.filter(r => (r.dr || r.cr) >= 100000), used = new Set();
    for (let i = 0; i < big.length; i++) { const a = big[i]; if (used.has(a)) continue; const wa = WORDS(a.nar); if (!wa.length) continue;
      for (let j = i + 1; j < big.length && t(big[j].d) - t(a.d) <= 7 * DAY; j++) { const b = big[j]; if (used.has(b)) continue; const amtA = a.dr || a.cr, amtB = b.dr || b.cr;
        if (amtA !== amtB || !!a.dr === !!b.dr || RET.test(b.nar)) continue; const wb = WORDS(b.nar), same = wa.filter(w => wb.includes(w)); if (!same.length) continue;
        used.add(a); used.add(b); rt.push({ d: a.d, d2: b.d, amt: amtA, out: !!a.dr, name: same.join(' '), nar: a.nar, nar2: b.nar }); break; } }
    const lim = +opt.cashLimit || 10000000;
    return { n: R.length, from: R[0]?.d || '', to: R[R.length - 1]?.d || '', ret, ours: ret.filter(x => x.ours).length, retChg: retChg.map(r => ({ d: r.d, amt: r.dr, nar: r.nar })), under: under.map(r => ({ d: r.d, amt: r.cr, nar: r.nar })), split,
      wd: Object.entries(wd).map(([fy, amt]) => ({ fy: fy + '-' + String((+fy + 1) % 100).padStart(2, '0'), amt: R2(amt), over: amt > lim })), od: [...od].sort(), penal: penal.map(r => ({ d: r.d, amt: r.dr, nar: r.nar })), rt };
  }
  /* 12 related parties */
  const RP_SEED = /\b(capital|current a\/?c|current account|drawings?|director|partner|proprietor|proprietress|karta|loan from|unsecured loan|remuneration|salary to|rent to)\b/i;
  const COMMON = /^(SHRI|SMT|SRI|MR|MRS|MS|DR|KUMAR|KUMARI|DEVI|BHAI|BEN|BAI|LAL|CHAND|PRASAD|SINGH|ALI|KHAN|MOHAMMED|MOHAMMAD|MOHD|NATH|RAM|RAJ|SONS|TRADERS|ENTERPRISES|INDUSTRIES|AGENCIES|STORES|COMPANY|LIMITED|LTD|PVT|LLP|PRIVATE|INDIA|GROUP|ASSOCIATES|BROTHERS|BROS|AND|THE|LOAN|CAPITAL|CURRENT|DRAWINGS|DIRECTOR|PARTNER|PROPRIETOR|REMUNERATION|SALARY|RENT|ACCOUNT|UNSECURED|FROM|TO|HUF)$/;
  const toks = n => String(n || '').toUpperCase().replace(/\([^)]*\)/g, ' ').replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !COMMON.test(w));
  function related(V, opt = {}) {
    const L = new Set(); for (const v of V) for (const [l] of v[4]) L.add(l);
    const seeds = []; for (const n of String(opt.names || '').split(/\n|;/).map(x => x.trim()).filter(Boolean)) seeds.push({ name: n, from: 'client master' });
    for (const l of L) if (RP_SEED.test(l) && !isCash(l) && !isBank(l)) { const nm = l.replace(RP_SEED, ' ').replace(/\b(a\/?c|account|of|to|from|mr|mrs|ms|shri|smt)\b/gi, ' ').replace(/[()\-:.,]/g, ' ').replace(/\s+/g, ' ').trim(); if (toks(nm).length) seeds.push({ name: nm, from: l }); }
    if (!seeds.length) return { seeds: [], list: [] };
    const S2 = seeds.map(x => ({ ...x, t: toks(x.name) })).filter(x => x.t.length), sur = {}; for (const x of S2) if (x.t.length >= 2 || /firm|ltd|limited|llp|pvt|private|traders|enterprises|industries|&/i.test(x.name)) { const w = x.t[x.t.length - 1]; (sur[w] = sur[w] || []).push(x); }
    const seedL = new Set(seeds.map(x => x.from)), out = {};
    for (const l of L) { if (seedL.has(l) || isCash(l) || isBank(l) || RP_SEED.test(l) || /gst|tds|tcs|cess|sales|purchase|expense|charges|interest|round/i.test(l)) continue; const lt = toks(l); if (!lt.length) continue;
      let why = ''; for (const x of S2) { if (x.t.length >= 2 && x.t.every(w => lt.includes(w))) { why = 'carries the name ' + x.name + ' (' + x.from + ')'; break; } }
      if (!why) for (const w of lt) if (sur[w]) { const x = sur[w][0]; why = 'shares the name ' + w.charAt(0) + w.slice(1).toLowerCase() + ' with ' + x.name + ' (' + x.from + ')'; break; }
      if (why) out[l] = { party: l, why, strong: why.startsWith('carries'), sales: 0, purch: 0, paid: 0, recd: 0, other: 0, n: 0 }; }
    for (const v of V) { const pay = /payment/i.test(v[1]), rec = /receipt/i.test(v[1]), sal = /sales|credit note/i.test(v[1]), pur = /purchase|debit note/i.test(v[1]);
      for (const [l, dr, a] of v[4]) { const x = out[l]; if (!x) continue; x.n++; if (sal) x.sales += dr ? a : -a; else if (pur) x.purch += dr ? -a : a; else if (pay && dr) x.paid += a; else if (rec && !dr) x.recd += a; else x.other += a; } }
    const list = Object.values(out).filter(x => x.n).map(x => ({ ...x, sales: R2(x.sales), purch: R2(x.purch), paid: R2(x.paid), recd: R2(x.recd), other: R2(x.other), tot: R2(Math.abs(x.sales) + Math.abs(x.purch) + x.paid + x.recd + x.other) })).sort((a, b) => (b.strong - a.strong) || b.tot - a.tot);
    return { seeds: seeds.map(x => x.name + ' (' + x.from + ')'), list };
  }
  function run(V, opt = {}) {
    return { n: V.length, from: V[0]?.[0] || '', to: V[V.length - 1]?.[0] || '', gaps: gaps(V, opt.cancelled), dup: duplicates(V), back: backdated(V, opt.lagDays || 7),
      ben: benford(V.filter(v => /payment|journal|purchase/i.test(v[1])).map(amtOf)), lim: limits(V), ed: edits(V), us: users(V), rev: reversals(V), pe: payees(V), ei: einvoice(V, { aato: opt.aato }), rp: related(V, { names: opt.rp }) };
  }
  const api = { run, gaps, duplicates, backdated, benford, limits, edits, users, reversals, payees, einvoice, bankScan, related, seriesOf, BEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DINT = api;
})(typeof window !== 'undefined' ? window : globalThis);
