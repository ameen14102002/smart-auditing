/* Smart Auditing — POS reconciliation engine: sales by POS / card / UPI, what the bank should deduct and when it should pay, matched
   to the bank credits. Owner, 29 Nov 2026: "pos reconciliation on behalf of the sales ... it should automatically calculate how much
   the pos and how it will deducted and the bank of the client will act how and it should match sales of this day was received this
   day by deducting the pos ... pos vs sales vs receipt which should give the accuracy and trustable report".
   How it works (see the doc "POS, UPI and card payments: how they work and how to audit them", 29 Nov 2026):
   - each collection route is a CHANNEL (a Tally ledger such as "HDFC POS" or "Paytm", or a payment mode of the billing report);
   - a channel has its acquirer's rules: settlement cycle (instant, same day, T+1, T+2), on banking days or all 365 days, net
     (charges taken out of each credit) or gross (charged later), and the merchant discount rate by instrument;
   - MDR: RuPay debit nil (S.O. 5067(E), 14 Sep 2026); other debit cards capped by RBI at 0.40% (max ₹200) for merchants up to ₹20 lakh
     turnover and 0.90% (max ₹1,000) above (DPSS.CO.PD No.1633, 6 Dec 2017); credit, Amex and international cards at the agreement's
     rates; UPI nil up to ₹2,000, 0.4% above with a ₹300 cap from 15 Oct 2026, nil for P2PM merchants; GST 18% on the MDR;
   - every sale day gets an expected credit date and an allowed range of deduction; the bank credits are matched to it (one credit for
     several days, several credits for one day, early or late), and what does not fit is reported;
   - with the acquirer's settlement report (MPR) each transaction is checked too: recorded in the books, charged at the right rate,
     paid into the bank.
   Pure functions, no screen: runs in the app and in tests. */
(function (root) {
  const R2 = n => Math.round((+n || 0) * 100) / 100;
  const DAY = 864e5, ymd = t => new Date(t).toISOString().slice(0, 10), addD = (d, n) => ymd(Date.parse(d + 'T00:00:00Z') + n * DAY);
  const dow = d => new Date(d + 'T00:00:00Z').getUTCDay();
  const GST = 0.18;
  /* UPI MDR (0.4% on P2M payments above ₹2,000, at most ₹300; ₹5 flat for railways, telecom, insurance, fuel and utilities; nil for
     P2PM merchants, UPI Lite and AutoPay) was due on 15 Oct 2026 but NPCI deferred it on 13 Oct 2026 to a date to be notified after
     Diwali. So nothing is charged unless the start date is set (prof.upiFrom). RuPay credit cards and wallets on UPI are charged at
     the card / wallet rate whatever the date. */
  /* Small merchants (P2PM) pay nothing: those receiving up to ₹1 lakh a month through UPI QR; a merchant above ₹1 lakh for three
     consecutive months moves to P2M (NPCI framework, research 1 Dec 2026). prof.p2pm: true = always small, false = always P2M, unset =
     worked out month by month from the UPI received (prof._small, a set of 'YYYY-MM'; a month after one at or below ₹1 lakh stays small; without
     three months of history and all of them above, the month's own receipts decide). Capital-market payments (mutual funds, brokers): 0.02%, at most ₹300 (prof.upiCap). */
  const upiOn = (prof, d) => !!prof.upiFrom && d >= prof.upiFrom && !(prof.p2pm === true || prof.p2pm === 'small') && !(prof.p2pm !== false && prof.p2pm !== 'p2m' && prof._small && prof._small.has(d.slice(0, 7)));
  const upiCharge = (a, prof, d) => !upiOn(prof, d) || a <= 2000 ? 0 : prof.upiFlat5 ? 5 : prof.upiCap ? Math.min(a * 0.0002, 300) : Math.min(a * 0.004, 300);
  /* months in which the merchant is a small (P2PM) merchant, from UPI received per month */
  function smallMonths(byMonth) {
    const M = Object.keys(byMonth).sort(), out = new Set(), big = m => (byMonth[m] || 0) > 100000;
    const prev = (m, k) => { let [y, mo] = m.split('-').map(Number); mo -= k; while (mo < 1) { mo += 12; y--; } return y + '-' + String(mo).padStart(2, '0'); };
    for (const m of M) { const h = [1, 2, 3].map(k => prev(m, k)), kn = h.filter(x => x in byMonth); if (kn.some(x => !big(x)) || (kn.length < 3 && !big(m))) out.add(m); }
    return out;
  }

  /* ---------- banking days: no Sundays, no 2nd and 4th Saturdays, no listed holidays ---------- */
  function isBankDay(d, hol) { const w = dow(d); if (w === 0) return false; if (w === 6) { const n = Math.ceil(+d.slice(8) / 7); if (n === 2 || n === 4) return false; } return !(hol && hol.has(d)); }
  function settleDate(d, ch, hol) {
    const cyc = ch.cycle || 'T1', all = ch.days === '365';
    if (cyc === 'INST') return d;
    let n = cyc === 'T0' ? 0 : cyc === 'T2' ? 2 : 1, x = d;
    if (all) return addD(d, n);
    if (n === 0) { while (!isBankDay(x, hol)) x = addD(x, 1); return x; }
    while (n > 0) { x = addD(x, 1); if (isBankDay(x, hol)) n--; }
    return x;
  }
  /* working days between two dates (late by how many banking days) */
  function bankDaysBetween(a, b, hol, all) { if (b <= a) return 0; let n = 0, x = a; while (x < b && n < 400) { x = addD(x, 1); if (all || isBankDay(x, hol)) n++; } return n; }

  /* ---------- channels: how each ledger / payment mode is named ---------- */
  const KIND_RX = [
    ['amex', /amex|american express/i],
    ['upi', /\bupi\b|g ?pay|google ?pay|phone ?pe|bharat ?pe|bhim|\bqr\b|sound ?box|cred ?pay|whatsapp pay|amazon pay upi/i],
    ['card', /card|swipe|\bpos\b|\bedc\b|pine ?labs|mswipe|ezetap|m-?pos|worldline|innoviti|\bvisa\b|master ?card|rupay|\bdiners\b|razorpay pos|paytm edc|machine/i],
    ['wallet', /wallet|sodexo|pluxee|zeta|mobikwik|freecharge|ticket restaurant/i],
    ['mixed', /paytm|razorpay|cashfree|payu|ccavenue|instamojo|juspay|easebuzz/i]
  ];
  const kindOf = name => { for (const [k, rx] of KIND_RX) if (rx.test(name)) return k; return ''; };
  /* the acquirer from the name, with its usual cycle; every value is the client's to change from the agreement */
  /* the rule book: how each acquirer / app pays, from its own published terms (checked 29 Nov 2026). Every value is only the
     starting point: the client's agreement (or the settlement report) decides, and each can be changed on the screen. */
  const ACQ = {
    hdfc: { n: 'HDFC Bank', rx: /hdfc/i, cycle: 'T1', days: 'bank', note: 'POS / SmartHub: next banking day after the batch is closed; a batch not closed is paid a day later.' },
    icici: { n: 'ICICI Bank', rx: /icici|eazypay/i, cycle: 'T1', days: '365', note: 'Settles all 365 days; instant card settlement costs MDR + 0.08% (debit) or + 0.20% (credit).' },
    sbi: { n: 'State Bank of India', rx: /\bsbi\b|state bank|yono merchant/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    axis: { n: 'Axis Bank', rx: /axis/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    kotak: { n: 'Kotak Mahindra Bank', rx: /kotak|kmbl/i, cycle: 'T1', days: 'bank', note: 'Next day; same-day option in two cycles (2 pm cut-off paid by 5:30 pm, 5 pm paid by 8:30 pm, not on Sundays) at 0.20% + GST; instant UPI 24x7 for Kotak current accounts.' },
    yes: { n: 'Yes Bank', rx: /\byes ?bank/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    idfc: { n: 'IDFC FIRST Bank', rx: /idfc/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    indus: { n: 'IndusInd Bank', rx: /indusind/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    canara: { n: 'Canara Bank', rx: /canara/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    bob: { n: 'Bank of Baroda', rx: /baroda|\bbob\b/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    pine: { n: 'Pine Labs', rx: /pine ?labs|plutus/i, cycle: 'T1', days: 'bank', note: 'Next business day; weekend settlement and same-day are options at a fee shown in the MPR summary.' },
    paytm: { n: 'Paytm', rx: /paytm|one97/i, cycle: 'T1', days: '365', note: 'Money collected till midnight is paid the next day (T+N calendar days, usually T+1; bank holidays can extend it); instant and same-day settlement are options; net of charges and refunds. Paid by NEFT from its nodal / escrow account (Axis Bank since Feb 2024): the narration names One97 / Paytm; the UTR is in the settlement report.' },
    phonepe: { n: 'PhonePe', rx: /phone ?pe/i, cycle: 'T1', days: 'bank', note: 'Daily settlement by 8 am the next day; not on Sundays, 2nd and 4th Saturdays and bank holidays; "Settle Now" early settlements (up to hourly) come as extra credits; net of commission and refunds.' },
    gpay: { n: 'Google Pay for Business', rx: /g ?pay|google ?pay/i, cycle: 'INST', days: '365', note: 'Instant (each payment) or daily (one lump sum after midnight, in the next morning\'s statement); "Settle now" batches; credits carry a Settlement ID.' },
    bharatpe: { n: 'BharatPe', rx: /bharat ?pe|resilient/i, cycle: 'T1', days: '365', note: 'Day-end auto settlement or on demand; money kept in a BharatPe balance is not in the bank until withdrawn.' },
    razorpay: { n: 'Razorpay', rx: /razorpay/i, cycle: 'T2', days: 'bank', note: 'T+2 working days by default (T+7 international); instant settlements on demand for a fee; net of fees and GST. NEFT from the nodal account; Smart Settlements above ₹5 lakh come as one RTGS credit.' },
    cashfree: { n: 'Cashfree', rx: /cashfree/i, cycle: 'T1', days: 'bank', note: 'T+1 bank working days by default; T+0 and instant options; Auto Collect can settle 365 days.' },
    payu: { n: 'PayU', rx: /\bpayu\b/i, cycle: 'T2', days: 'bank', note: 'Usually T+2 working days; one NEFT a batch blending card, UPI and BNPL, net of MDR and GST (narration like "NEFT CR … PAYU SETTLEMENT").' },
    mswipe: { n: 'Mswipe', rx: /mswipe/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    ezetap: { n: 'Ezetap / Razorpay POS', rx: /ezetap|razorpay pos/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    worldline: { n: 'Worldline', rx: /worldline|ingenico/i, cycle: 'T1', days: 'bank', note: 'Next banking day.' },
    amex: { n: 'American Express', rx: /amex|american express/i, cycle: 'T2', days: 'bank', note: 'Amex acquires its own cards and pays net of its discount rate, on the cycle in the agreement.' },
    other: { n: 'Other', rx: /$^/, cycle: 'T1', days: 'bank', note: 'Set the cycle from the agreement.' }
  };
  /* the aggregator named in a narration wins over the bank that carried the money (a Razorpay or Paytm payout names their nodal
     bank too: "UTIB…", "AXISCN…") */
  const AGG_FIRST = ['paytm', 'phonepe', 'razorpay', 'cashfree', 'payu', 'pine', 'bharatpe', 'mswipe', 'ezetap', 'worldline', 'gpay', 'amex'];
  const acqOf = name => { for (const k of AGG_FIRST) if (ACQ[k] && ACQ[k].rx.test(name)) return k; for (const [k, a] of Object.entries(ACQ)) if (!AGG_FIRST.includes(k) && a.rx.test(name)) return k; return 'other'; };
  /* words that find the channel's credits in the bank statement; settlement credits nearly always carry one of the generic ones */
  const GENERIC = 'settl|\\bpos\\b|mpos|\\bedc\\b|merchant|\\bmid\\b|\\btid\\b|card|\\bupi\\b|batch';
  /* the words of each kind: a UPI credit says UPI / VPA / QR, a card credit says POS / EDC / CARD / TID; a mixed acquirer may say either */
  const KIND_WORDS = { upi: 'settl|\\bupi\\b|\\bvpa\\b|\\bqr\\b|collect|merchant|batch', card: 'settl|\\bpos\\b|mpos|\\bedc\\b|card|\\btid\\b|\\bmid\\b|merchant|batch', amex: 'amex|american express|settl', wallet: 'wallet|settl|merchant', mixed: GENERIC };
  const BRAND = { direct: 'upi', cashfree: 'cashfree', payu: 'payu', ezetap: 'ezetap', worldline: 'worldline', hdfc: 'hdfc', icici: 'icici|eazypay', sbi: 'sbi', axis: 'axis', kotak: 'kotak|kmbl', yes: 'yes ?bank', idfc: 'idfc', indus: 'indusind', canara: 'canara', bob: 'baroda|bob', pine: 'pine|plutus', paytm: 'paytm|one97', phonepe: 'phonepe', razorpay: 'razorpay', mswipe: 'mswipe', bharatpe: 'bharatpe|resilient', gpay: 'google', amex: 'amex|american express', other: '' };
  function defaultChannel(name, kind0) {
    const kind = kind0 || kindOf(name) || 'card', acq = acqOf(name), A = ACQ[acq];
    return { name, kind, acq, cycle: kind === 'upi' && acq === 'gpay' ? 'INST' : A.cycle, days: A.days, model: 'auto', words: [BRAND[acq], KIND_WORDS[kind] || GENERIC].filter(Boolean).join('|'),
      rates: { credit: kind === 'amex' ? 2.5 : 1.8, intl: 3, debit: null, amex: 2.5, wallet: kind === 'upi' ? 1.1 : 1.5 }, mix: null };
  }

  /* ---------- the merchant discount rate ---------- */
  /* debit cards: RBI's cap by the merchant's turnover of last year (small: up to ₹20 lakh) */
  const debitCap = small => small ? { r: 0.40, cap: 200 } : { r: 0.90, cap: 1000 };
  /* the rate in % (before GST) a channel may charge on a day for each instrument, and the range for a day whose mix is not known */
  function rateRange(ch, prof, d) {
    const r = ch.rates || {}, dc = debitCap(!!prof.small), deb = r.debit != null && r.debit !== '' ? Math.min(+r.debit, dc.r) : dc.r;
    const upi = upiOn(prof, d) ? (prof.upiFlat5 ? 0.25 : prof.upiCap ? 0.02 : 0.4) : 0;
    const inst = { rupay: 0, debit: deb, credit: +r.credit || 0, intl: +r.intl || 0, amex: +r.amex || 0, upi, wallet: +r.wallet || 0 };
    const set = ch.kind === 'upi' ? ['upi'] : ch.kind === 'amex' ? ['amex'] : ch.kind === 'wallet' ? ['wallet'] : ch.kind === 'mixed' ? ['rupay', 'upi', 'debit', 'credit', 'intl', 'wallet'] : ['rupay', 'debit', 'credit', 'intl'];
    const vals = set.map(k => inst[k]);
    let exp = null;
    if (ch.mix) { let t = 0, w = 0; for (const [k, p] of Object.entries(ch.mix)) if (inst[k] != null && +p > 0) { t += inst[k] * p; w += +p; } if (w > 0) exp = t / w; }
    return { min: Math.min(...vals), max: Math.max(...vals), exp, inst, set };
  }
  /* the charge on one transaction (MPR rows): by its card type, with the debit cap and the UPI threshold */
  function chargeOf(type, amt, ch, prof, d) {
    const t = String(type || '').toLowerCase(), R = rateRange(ch, prof, d).inst, dc = debitCap(!!prof.small);
    let k = /rupay/.test(t) && /credit/.test(t) ? 'credit' : /upi|bhim|vpa/.test(t) && /wallet|ppi/.test(t) ? 'wallet' : /upi|bhim|vpa/.test(t) ? 'upi' : /amex|american/.test(t) ? 'amex' : /intl|international|foreign|overseas/.test(t) ? 'intl' : /rupay/.test(t) && /debit/.test(t) ? 'rupay' : /debit|prepaid/.test(t) ? 'debit' : /credit|corporate|commercial|business/.test(t) ? 'credit' : /wallet/.test(t) ? 'wallet' : ch.kind === 'upi' ? 'upi' : '';
    if (!k) return null;
    let m = amt * R[k] / 100;
    if (k === 'debit') m = Math.min(m, dc.cap);
    if (k === 'upi') m = upiCharge(amt, prof, d);
    return { k, mdr: R2(m), gst: R2(m * GST) };
  }

  /* ---------- sales from the Tally Day Book ----------
     V = [[date, voucher type, number, narration, [[ledger, dr 1/0, amount], ...]], ...]; groups = { ledger: 'group › parent' } */
  const isBankLedger = (l, g) => /bank accounts|bank o\.?d|bank occ|cash-in-hand/i.test(g || '') || (!g && /\bbank\b|current a\/?c|\bc\/a\b|od a\/?c|savings a\/?c/i.test(l) && !kindOf(l));
  const isCash = (l, g) => /cash-in-hand/i.test(g || '') || (/^cash\b|\bcash$|petty cash|cash in hand/i.test(l) && !kindOf(l));
  const isSalesLedger = (l, g) => /sales accounts/i.test(g || '') || (!g && /\bsales?\b|revenue|turnover/i.test(l) && !/return|purchase|cost/i.test(l));
  const isCharges = l => /bank charges|commission|mdr|merchant discount|swipe charges|card charges|pos charges|gateway charges|edc charges|terminal rent/i.test(l);
  function channelsInBooks(V, groups) {
    const seen = {};
    for (const v of V) for (const [l, dr, a] of v[4]) { const g = groups[l] || '', k = kindOf(l); if (!k || isBankLedger(l, g) || isSalesLedger(l, g) || isCharges(l) || /charges|expense|rent|commission/i.test(l + ' ' + g)) continue; const s = seen[l] = seen[l] || { name: l, kind: k, dr: 0, n: 0 }; if (dr) { s.dr += a; s.n++; } }
    return Object.values(seen).filter(s => s.n >= 2).sort((a, b) => b.dr - a.dr);
  }
  /* per day: sales (cash, each channel, on credit), what each channel collected, its refunds, and the books' own settlement entries */
  function booksByDay(V, groups, chNames) {
    const CH = new Set(chNames), days = {}, books = {};
    const day = d => days[d] = days[d] || { d, sales: 0, cash: 0, credit: 0, ch: {}, ref: {} };
    for (const v of V) {
      const [d, vt, no, , E] = v, isSale = /sale|invoice|pos/i.test(vt) && !/return|credit note|order/i.test(vt), isRet = /return|credit note/i.test(vt);
      const bankDr = E.some(([l, dr]) => dr && isBankLedger(l, groups[l]));
      for (const [l, dr, a] of E) {
        if (!CH.has(l)) continue;
        if (dr && !bankDr) { const D = day(d); D.ch[l] = R2((D.ch[l] || 0) + a); }
        else if (!dr && bankDr) { const B = books[l] = books[l] || []; const chg = E.filter(([x, xd]) => xd && isCharges(x)).reduce((t, x) => t + x[2], 0), bank = E.filter(([x, xd]) => xd && isBankLedger(x, groups[x])).reduce((t, x) => t + x[2], 0); B.push({ d, vno: no, amt: a, bank: R2(bank), charges: R2(chg) }); }
        else if (!dr) { const D = day(d); D.ref[l] = R2((D.ref[l] || 0) + a); }
      }
      if (isSale) { const D = day(d); for (const [l, dr, a] of E) if (dr) { if (isCash(l, groups[l])) D.cash = R2(D.cash + a); else if (isBankLedger(l, groups[l])) D.bank = R2((D.bank || 0) + a); else if (!CH.has(l)) D.credit = R2(D.credit + a); } D.sales = R2(E.filter(x => x[1]).reduce((t, x) => t + x[2], 0) + D.sales); }
      if (isRet) { const D = day(d); D.sales = R2(D.sales - E.filter(x => !x[1]).reduce((t, x) => t + x[2], 0)); }
    }
    return { days, books };
  }

  /* ---------- sales from a billing-system report: Date + Mode + Amount, or one column per mode ---------- */
  const lc = v => String(v ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  const numOf = v => { if (typeof v === 'number') return v; const s = String(v ?? '').replace(/[,₹\s]/g, ''); const neg = /^\(.*\)$/.test(s) || /dr$/i.test(s); const n = parseFloat(s.replace(/[()]/g, '').replace(/(cr|dr)$/i, '')); return isFinite(n) ? (neg ? -Math.abs(n) : n) : 0; };
  function headerOf(rows, test) { for (let h = 0; h < Math.min(40, rows.length); h++) { const H = (rows[h] || []).map(lc); if (test(H)) return { h, H }; } return null; }
  const col = (H, ...k) => { for (const x of k) { const i = H.findIndex(h => x instanceof RegExp ? x.test(h) : h.includes(x)); if (i >= 0) return i; } return -1; };
  function salesFromRows(rows, ymdOf) {
    const MODES = /^(cash|card|cards|credit card|debit card|cc|dc|upi|upi\/qr|qr|amex|wallet|paytm|phonepe|phone pe|gpay|google pay|bharatpe|swipe|pos|edc|online|razorpay|pine ?labs|sodexo|pluxee|coupon|voucher|gift voucher|swiggy|zomato|cheque|neft|credit|credit sale|others?)s?( amount| amt| collection)?$/;
    const H = headerOf(rows, H => H.some(v => /date/.test(v)) && (H.some(v => /mode|tender|payment type|pay type|settlement type|paid by|payment method/.test(v)) || H.filter(v => MODES.test(v)).length >= 2));
    if (!H) throw new Error('No header row with a Date column and a payment mode (or one column per mode: Cash, Card, UPI) was found.');
    const cd = col(H.H, /^(bill |invoice |txn |transaction )?date/, 'date'), cm = col(H.H, 'mode', 'tender', 'payment type', 'pay type', 'settlement type', 'paid by', 'payment method'), ca = col(H.H, /^(net |bill |paid |tender )?amount/, 'amount', 'value', 'total'), cb = col(H.H, 'bill no', 'invoice no', 'bill number', 'invoice number', 'receipt no');
    const out = [];
    for (const r of rows.slice(H.h + 1)) {
      const d = ymdOf(r[cd]); if (!d) continue;
      if (cm >= 0 && ca >= 0) { const a = numOf(r[ca]), m = String(r[cm] || '').trim(); if (a && m) out.push({ d, mode: m, amt: R2(a), bill: cb >= 0 ? String(r[cb] || '') : '' }); continue; }
      H.H.forEach((h, j) => { if (MODES.test(h)) { const a = numOf(r[j]); if (a) out.push({ d, mode: h.replace(/ (amount|amt|collection)$/, '').replace(/\b\w/g, c => c.toUpperCase()), amt: R2(a), bill: cb >= 0 ? String(r[cb] || '') : '' }); } });
    }
    if (!out.length) throw new Error('The report has a header but no dated rows with amounts.');
    return out;
  }
  function billingByDay(rows) {
    const days = {}, modes = {};
    for (const x of rows) { const D = days[x.d] = days[x.d] || { d: x.d, sales: 0, cash: 0, credit: 0, ch: {}, ref: {}, bills: {} }; D.sales = R2(D.sales + x.amt);
      if (/^cash$/i.test(x.mode)) { D.cash = R2(D.cash + x.amt); continue; }
      if (/^credit( sale)?$|on account|due|pending/i.test(x.mode)) { D.credit = R2(D.credit + x.amt); continue; }
      modes[x.mode] = 1; if (x.amt < 0) D.ref[x.mode] = R2((D.ref[x.mode] || 0) - x.amt); else { D.ch[x.mode] = R2((D.ch[x.mode] || 0) + x.amt); (D.bills[x.mode] = D.bills[x.mode] || []).push(x.amt); } }
    return { days, modes: Object.keys(modes) };
  }

  /* ---------- the acquirer's settlement report (MPR), any layout ---------- */
  function parseMPR(rows, ymdOf) {
    const H = headerOf(rows, H => H.some(v => /date/.test(v)) && H.some(v => /amount|gross|value/.test(v)) && H.some(v => /mdr|commission|charge|fee|discount|net|settle/.test(v)));
    if (!H) throw new Error('No header row with a transaction date, an amount and the charges (MDR / commission) or net amount was found in the settlement report.');
    const c = (...k) => col(H.H, ...k);
    const ci = { td: c(/^(txn|tran|transaction|trans|sale) ?(date|dt)/, 'transaction date', 'txn date', /^date$/), sd: c(/settle(ment)? ?(date|dt)/, 'payout date', 'credit date', 'value date', 'paid date'),
      gross: c(/^(gross|txn|tran|transaction|sale|original) ?(amount|amt|value)/, 'gross', /^amount$/, 'amount'), mdr: c(/^mdr|commission|merchant discount|msf|^charges?$|^fee/, 'mdr', 'commission', 'charge', 'fee'),
      gst: c(/^(gst|igst|service tax|tax)( amount| on mdr)?$/, 'gst', 'tax'), net: c(/^net|settled amount|settlement amount|payable|credited amount|net amount/, 'net'),
      type: c('card type', 'card variant', 'scheme', 'network', 'card brand', 'product', 'payment mode', 'instrument', 'pay mode', 'card category'), tid: c(/^tid$|terminal/, 'tid'), rrn: c('rrn', 'approval', 'auth code', 'reference'), utr: c(/^utr|settlement utr|bank ref|bank reference|neft ref|payout ref/), mid: c(/^mid$|merchant id/) };
    if (ci.td < 0) ci.td = col(H.H, 'date');
    const out = [];
    for (const r of rows.slice(H.h + 1)) {
      const td = ymdOf(r[ci.td]); if (!td) continue;
      const gross = Math.abs(numOf(r[ci.gross])); if (!gross) continue;
      const neg = numOf(r[ci.gross]) < 0 || /refund|reversal|void|chargeback/i.test(String(r[ci.type] || '') + ' ' + String(r[ci.rrn] || ''));
      const mdr = ci.mdr >= 0 ? Math.abs(numOf(r[ci.mdr])) : null, gst = ci.gst >= 0 && ci.gst !== ci.mdr ? Math.abs(numOf(r[ci.gst])) : null;
      const net = ci.net >= 0 ? Math.abs(numOf(r[ci.net])) : (mdr != null ? R2(gross - mdr - (gst || 0)) : null);
      out.push({ td, sd: ci.sd >= 0 ? ymdOf(r[ci.sd]) : '', gross: R2(gross), mdr: mdr != null ? R2(mdr) : null, gst: gst != null ? R2(gst) : null, net: net != null ? R2(net) : null, type: ci.type >= 0 ? String(r[ci.type] || '').trim() : '', tid: ci.tid >= 0 ? String(r[ci.tid] || '').trim() : '', rrn: ci.rrn >= 0 ? String(r[ci.rrn] || '').trim() : '', utr: ci.utr >= 0 ? String(r[ci.utr] || '').trim() : '', neg });
    }
    if (!out.length) throw new Error('The settlement report has a header but no transactions.');
    return out;
  }

  /* ---------- matching one channel's expected settlements to the bank credits ---------- */
  function subsets(list, lo, hi, want) {   // the set of credits (at most 12 looked at) whose sum falls in [lo, hi], nearest to want
    const L = list.slice(0, 12); let best = null;
    for (let m = 1; m < 1 << L.length; m++) { let s = 0; for (let i = 0; i < L.length; i++) if (m & 1 << i) s += L[i].cr; if (s >= lo && s <= hi) { const e = Math.abs(s - want); if (!best || e < best.e - 0.005 || (Math.abs(e - best.e) < 0.005 && bits(m) < bits(best.m))) best = { m, e, s }; } }
    return best ? L.filter((_, i) => best.m & 1 << i) : null;
  }
  const bits = m => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; };

  /* how a bank shows the charges: some put them in the narration of the credit ("SETTL 10000 MDR 180 GST 32.40"), some debit them
     separately (each day or once a month), many show nothing and only the net amount comes in */
  const CHG_RX = /\b(mdr|msf|merchant disc(ount)?|commission|comm|chgs?|charges?|fee|discount)\b/i;
  function narCharges(nar) {
    const t = String(nar || ''), num = rx => { const m = t.match(rx); return m ? +m[m.length - 1].replace(/,/g, '') : null; };
    const mdr = num(/\b(?:mdr|msf|comm(?:ission)?|chgs?|charges?|fee|disc(?:ount)?)\b[^\d]{0,8}([\d,]+(?:\.\d+)?)/i);
    const gst = num(/\b(?:gst|igst|cgst|tax|st)\b[^\d]{0,8}([\d,]+(?:\.\d+)?)/i);
    const gross = num(/\b(?:gross|txn amt|sale amt|amt|amount)\b[^\d]{0,8}([\d,]+(?:\.\d+)?)/i);
    return mdr != null || gst != null ? { mdr, gst, gross } : null;
  }
  function reconcile(o) {
    const { channels, days, bank, prof = {}, mpr = {}, books = {}, periodTo } = o;
    if ((prof.p2pm == null || prof.p2pm === '' || prof.p2pm === 'auto') && !prof._small) { const bm = {}; for (const ch of channels || []) if (ch.kind === 'upi') for (const [d, D] of Object.entries(days || {})) { const a = D.ch?.[ch.name] || 0; if (a) bm[d.slice(0, 7)] = (bm[d.slice(0, 7)] || 0) + a; } if (Object.keys(bm).length) Object.defineProperty(prof, '_small', { value: smallMonths(bm), configurable: true }); }
    const hol = new Set(prof.holidays || []), stmtTo = bank.length ? bank[bank.length - 1].d : '', stmtFrom = bank.length ? bank[0].d : '';
    const used = new Set(), out = [];
    const SPEED = { INST: 0, T0: 1, T1: 2, T2: 3 };
    const order = channels.map((c, i) => ({ c, i })).sort((a, b) => (SPEED[a.c.cycle || 'T1'] - SPEED[b.c.cycle || 'T1']) || ((a.c.kind === 'upi' ? 0 : 1) - (b.c.kind === 'upi' ? 0 : 1)) || a.i - b.i).map(x => x.c);
    for (const ch of order) {
      const rx = ch.words ? new RegExp(ch.words, 'i') : null, all = ch.days === '365';
      const cand = bank.map((b, i) => ({ ...b, i })).filter(b => b.cr > 0 && (!ch.acct || ch.acct === 'any' || b.acct === ch.acct) && (!rx || rx.test(b.nar + ' ' + (b.ref || ''))));
      /* the sales of each day, and the day they should be paid */
      const G = {}, dayRows = [];
      for (const D of Object.values(days).sort((a, b) => a.d.localeCompare(b.d))) {
        const gross = R2((D.ch[ch.name] || 0) - (D.ref[ch.name] || 0)); if (!gross) continue;
        const sd = settleDate(D.d, ch, hol), rr = rateRange(ch, prof, D.d);
        /* UPI: nil below ₹2,000 a payment; with the bill amounts of a billing report the day's charge is known exactly */
        let expMdr = rr.exp != null ? gross * rr.exp / 100 : ch.kind === 'upi' && !upiOn(prof, D.d) ? 0 : null;
        if (ch.kind === 'upi' && D.bills && D.bills[ch.name]) expMdr = D.bills[ch.name].reduce((t, a) => t + upiCharge(a, prof, D.d), 0);
        const g = G[sd] = G[sd] || { sd, days: [], gross: 0, lo: 0, hi: 0, exp: 0, expKnown: true };
        g.days.push(D.d); g.gross = R2(g.gross + gross);
        g.lo = R2(g.lo + gross * (1 - rr.max * (1 + GST) / 100)); g.hi = R2(g.hi + gross * (1 - rr.min * (1 + GST) / 100));
        if (expMdr == null) g.expKnown = false; else g.exp = R2(g.exp + gross - expMdr * (1 + GST));
        dayRows.push({ d: D.d, gross, sd });
      }
      const groups = Object.values(G).sort((a, b) => a.sd.localeCompare(b.sd));
      const byDate = {}; for (const b of cand) (byDate[b.d] = byDate[b.d] || []).push(b);
      const free = d => (byDate[d] || []).filter(b => !used.has(b.i));
      const brand = ch.words ? new RegExp(ch.words.split('|').filter(w => !/settl|batch/.test(w)).join('|') || '$^', 'i') : null;
      const chgDr = bank.map((b, i) => ({ ...b, i })).filter(b => b.dr > 0 && (!ch.acct || ch.acct === 'any' || b.acct === ch.acct) && CHG_RX.test(b.nar + ' ' + (b.ref || '')) && (!brand || brand.test(b.nar + ' ' + (b.ref || ''))));
      const usedDr = new Set();
      const tolAbs = 1, mode = ch.model || 'auto', net = mode !== 'gross';
      const want = g => g.expKnown ? g.exp : R2((g.lo + g.hi) / 2);
      /* a credit (or credits of one day) fits a group if it is within the allowed deduction; anything from 90% of the sales up to a
         little over the sales is looked at, so a deduction too high, or a credit too big, is found and reported, not missed */
      const range = g => net ? [R2(g.gross * 0.9) - tolAbs, R2(g.gross * 1.02) + tolAbs] : [R2(g.gross * 0.98) - tolAbs, R2(g.gross * 1.02) + tolAbs];
      function find(g, dates) {
        const [lo, hi] = range(g), w = net ? want(g) : g.gross;
        for (const d of dates) {
          const L = free(d); if (!L.length) continue;
          const one = L.filter(b => b.cr >= lo && b.cr <= hi).sort((a, b) => Math.abs(a.cr - w) - Math.abs(b.cr - w))[0];
          if (one) return { d, credits: [one] };
          const S = subsets(L, lo, hi, w); if (S) return { d, credits: S };
        }
        return null;
      }
      const ordered = sd => { const L = [sd]; for (let k = 1; k <= 5; k++) L.push(addD(sd, k)); L.push(addD(sd, -1), addD(sd, -2)); return L; };
      const res = [];
      for (const g of groups) { const m = find(g, ordered(g.sd)); if (m) m.credits.forEach(b => used.add(b.i)); res.push({ g, m }); }
      /* two expected settlements paid as one (a holiday not in the list, or a batch closed late) */
      for (let i = 0; i < res.length - 1; i++) {
        const a = res[i], b = res[i + 1]; if (a.m || b.m) continue;
        const g = { sd: b.g.sd, days: [...a.g.days, ...b.g.days], gross: R2(a.g.gross + b.g.gross), lo: R2(a.g.lo + b.g.lo), hi: R2(a.g.hi + b.g.hi), exp: R2(a.g.exp + b.g.exp), expKnown: a.g.expKnown && b.g.expKnown };
        const m = find(g, ordered(a.g.sd).concat(ordered(b.g.sd))); if (m) { m.credits.forEach(x => used.add(x.i)); res.splice(i, 2, { g, m, merged: true }); }
      }
      /* what each settlement says */
      const rows = res.map(({ g, m, merged }) => {
        const got = m ? R2(m.credits.reduce((t, b) => t + b.cr, 0)) : 0; let ded = m ? R2(g.gross - got) : null, pct = m && g.gross ? R2(ded / g.gross * 100) : null;
        const maxPct = g.gross ? R2((g.gross - g.lo) / g.gross * 100) : 0, minPct = g.gross ? R2((g.gross - g.hi) / g.gross * 100) : 0;
        const late = m ? bankDaysBetween(g.sd, m.d, hol, all) : 0;
        let st, why;
        if (!m) {
          if (stmtTo && g.sd > stmtTo) { st = 'In transit'; why = 'due on ' + g.sd + ', after the bank statement ends (' + stmtTo + ')'; }
          else if (stmtFrom && g.sd < stmtFrom) { st = 'Before the statement'; why = 'due on ' + g.sd + ', before the bank statement starts (' + stmtFrom + ')'; }
          else { st = 'Not received'; why = 'no credit of about ' + g.gross + ' near ' + g.sd; }
        } else if (net && ded < -tolAbs) { st = 'Excess credit'; why = 'the bank paid ' + R2(-ded) + ' more than the sales in the books'; }
        else if (!net && Math.abs(ded) > tolAbs) { st = ded > 0 ? 'Short credit' : 'Excess credit'; why = 'gross settlement differs from the sales by ' + R2(Math.abs(ded)); }
        else if (net && ded > g.gross - g.lo + tolAbs) { st = 'Deduction too high'; why = pct + '% taken; the agreed rates allow at most ' + maxPct + '% (with GST)'; }
        else if (late > 1) { st = 'Received late'; why = late + ' banking days after the due date ' + g.sd; }
        else { st = 'Matched'; why = late === 1 ? 'one banking day after the due date' : m.d < g.sd ? 'paid before the due date (same-day settlement)' : ''; }
        if (m && merged) why = (why ? why + '; ' : '') + 'two settlements paid together';
        if (m && m.credits.length > 1) why = (why ? why + '; ' : '') + m.credits.length + ' credits for these sales';
        /* how the bank showed the charge for these sales */
        let shown = '', shownAmt = null, chgOn = '';
        if (m) {
          const nc = m.credits.map(b => narCharges(b.nar + ' ' + (b.ref || ''))).filter(Boolean);
          if (Math.abs(got - g.gross) <= tolAbs) {
            /* the full sale came in: the charge is debited on its own; look a few days ahead for it */
            const lim = g.gross * (maxPct || 3) / 100 + tolAbs, dates = [m.d, addD(m.d, 1), addD(m.d, 2), addD(m.d, 3)];
            const x = chgDr.filter(b => !usedDr.has(b.i) && dates.includes(b.d) && b.dr <= lim).sort((a, b) => a.d.localeCompare(b.d))[0];
            if (g.gross - g.lo <= tolAbs) shown = 'No charge';
            else if (x) { usedDr.add(x.i); shown = 'Debited separately'; shownAmt = R2(x.dr); chgOn = x.d; ded = shownAmt; pct = R2(shownAmt / g.gross * 100); }
            else if (shown !== 'No charge') { shown = 'Charged later'; }
          } else if (nc.length) { const t = R2(nc.reduce((a, c) => a + (c.mdr || 0) + (c.gst || 0), 0)); shown = 'Shown in narration'; shownAmt = t; }
          else shown = 'Hidden in the net credit';
          if (shown === 'Shown in narration' && Math.abs(shownAmt - ded) > tolAbs) { why = (why ? why + '; ' : '') + 'the narration says ' + shownAmt + ' was charged but ' + ded + ' is missing from the credit'; if (st === 'Matched') st = 'Charge differs'; }
          if (shown === 'Debited separately') { if (pct > maxPct + 0.01) { st = 'Deduction too high'; why = pct + '% debited on ' + chgOn + '; the agreed rates allow at most ' + maxPct + '% (with GST)'; } }
          if (mode === 'net' && shown === 'Charged later') why = (why ? why + '; ' : '') + 'the full sale came in although the channel is set as net';
        }
        const expDed = g.expKnown ? R2(g.gross - g.exp) : null;
        return { ch: ch.name, shown, shownAmt, chgOn, days: g.days, gross: g.gross, due: g.sd, got, gotOn: m ? m.d : '', ded, pct, minPct, maxPct, expDed, diff: expDed != null && m ? R2(ded - expDed) : null, late, st, why,
          credits: m ? m.credits.map(b => ({ d: b.d, cr: b.cr, nar: b.nar, ref: b.ref || '', acct: b.acct || '' })) : [] };
      });
      /* a day charged well above the channel's own usual rate: the agreed range may be wide (international cards), but a jump from
         the usual is worth a look */
      const pcts = rows.filter(r => r.st === 'Matched' && r.pct > 0).map(r => r.pct).sort((a, b) => a - b), med = pcts.length >= 5 ? pcts[pcts.length >> 1] : null;
      if (med != null) for (const r of rows) if (r.st === 'Matched' && r.pct > med * 1.5 && r.pct - med > 0.3 && (r.pct - med) * r.gross / 100 > 50) { r.st = 'Above usual charge'; r.why = (r.why ? r.why + '; ' : '') + r.pct + '% taken against the usual ' + med + '% of this channel (' + R2((r.pct - med) * r.gross / 100) + ' more)'; r.usual = med; }
      /* charges debited in one lump (usually at month end) for sales whose full amount came in */
      const monthly = {};
      for (const b of chgDr) if (!usedDr.has(b.i)) { const M = monthly[b.d.slice(0, 7)] = monthly[b.d.slice(0, 7)] || { m: b.d.slice(0, 7), debited: 0, lines: [], gross: 0, lo: 0, hi: 0, exp: 0 }; M.debited = R2(M.debited + b.dr); M.lines.push({ d: b.d, dr: b.dr, nar: b.nar }); }
      for (const r of rows) if (r.shown === 'Charged later') { const k = r.gotOn.slice(0, 7), M = monthly[k] = monthly[k] || { m: k, debited: 0, lines: [], gross: 0, lo: 0, hi: 0, exp: 0 }; M.gross = R2(M.gross + r.gross); M.lo = R2(M.lo + r.gross * r.minPct / 100); M.hi = R2(M.hi + r.gross * r.maxPct / 100); if (r.expDed != null) M.exp = R2(M.exp + r.expDed); }
      const months = Object.values(monthly).sort((a, b) => a.m.localeCompare(b.m)).map(M => ({ ...M, st: !M.gross ? 'Charges without gross settlements' : M.hi <= tolAbs && !M.debited ? 'Matched' : !M.debited ? (stmtTo && stmtTo.slice(0, 7) <= M.m ? 'Not yet debited' : 'Not debited') : M.debited > M.hi + tolAbs ? 'Deduction too high' : M.debited < M.lo - tolAbs ? 'Less than expected' : 'Matched' }));
      for (const r of rows) if (r.shown === 'Charged later') { const M = months.find(x => x.m === r.gotOn.slice(0, 7)); if (M && M.debited) { r.shown = 'Debited monthly'; r.chgOn = M.lines.map(l => l.d).join(', '); } }
      /* credits that look like this channel's settlements but have no sale behind them */
      const strong = ch.words ? new RegExp(ch.words.split('|').filter(w => !/settl|pos|mpos|edc|merchant|mid|tid|card|upi|batch/.test(w)).join('|') || '$^', 'i') : null;
      const orphan = [], oCand = { cand, strong, first: dayRows.length ? dayRows[0].d : '' };
      /* the books' own entries for the channel: settlements and charges booked; and what should be in transit at the end */
      const B = books[ch.name] || [], bookIn = R2(dayRows.reduce((t, x) => t + x.gross, 0)), bookOut = R2(B.reduce((t, x) => t + x.amt, 0)), chargesBooked = R2(B.reduce((t, x) => t + x.charges, 0));
      const transit = R2(rows.filter(r => r.st === 'In transit').reduce((t, r) => t + r.gross, 0));
      /* the acquirer's own report: every transaction recorded, charged right and paid */
      const M = mpr[ch.name] || null; let mc = null;
      if (M && M.length) {
        const byTd = {}, over = []; let mdrM = 0, mdrCalc = 0, unk = 0;
        for (const t of M) { const s = t.neg ? -1 : 1; byTd[t.td] = R2((byTd[t.td] || 0) + s * t.gross);
          if (!t.neg && t.mdr != null) { const c = chargeOf(t.type, t.gross, ch, prof, t.td); mdrM += t.mdr; if (c) { mdrCalc += c.mdr; if (t.mdr > c.mdr + 0.5) over.push({ ...t, calc: c.mdr, k: c.k }); } else unk++; } }
        const dayDiff = []; const allD = new Set([...Object.keys(byTd), ...dayRows.map(x => x.d)]);
        for (const d of [...allD].sort()) { const b = dayRows.find(x => x.d === d)?.gross || 0, m = byTd[d] || 0; if (Math.abs(b - m) > tolAbs) dayDiff.push({ d, books: b, mpr: m, diff: R2(m - b) }); }
        /* each payout: first by its UTR in the bank narration, then by the exact net amount within two days, then by the day's total */
        const byU = {}; for (const t of M) if (t.utr && t.net != null) { const u = byU[t.utr] = byU[t.utr] || { sd: t.sd, n: 0 }; u.n = R2(u.n + (t.neg ? -1 : 1) * t.net); }
        const payDiff = [], seenU = new Set();
        for (const [u, x] of Object.entries(byU)) { const hit = bank.find(b => b.cr > 0 && (String(b.nar) + ' ' + String(b.ref || '')).replace(/\s/g, '').includes(u.replace(/\s/g, '')));
          if (hit) { seenU.add(u); if (Math.abs(hit.cr - x.n) > tolAbs) payDiff.push({ sd: x.sd || hit.d, mpr: x.n, bank: hit.cr, diff: R2(hit.cr - x.n), utr: u }); }
          else { const near = bank.find(b => b.cr > 0 && Math.abs(b.cr - x.n) <= tolAbs && x.sd && Math.abs(Date.parse(b.d) - Date.parse(x.sd)) <= 2 * DAY); if (near) seenU.add(u); else payDiff.push({ sd: x.sd, mpr: x.n, bank: 0, diff: R2(-x.n), utr: u }); } }
        const bySd = {}; for (const t of M) if (t.sd && t.net != null && !(t.utr && byU[t.utr])) bySd[t.sd] = R2((bySd[t.sd] || 0) + (t.neg ? -1 : 1) * t.net);
        for (const [sd, n] of Object.entries(bySd).sort()) { const L = cand.filter(b => b.d === sd), got = R2(L.reduce((t, b) => t + b.cr, 0)); if (Math.abs(got - n) > tolAbs) { const S = subsets(L, n - tolAbs, n + tolAbs, n); if (!S) payDiff.push({ sd, mpr: n, bank: got, diff: R2(got - n) }); } }
        mc = { n: M.length, mdr: R2(mdrM), calc: R2(mdrCalc), over, unknown: unk, dayDiff, payDiff, rupayCharged: over.filter(x => x.k === 'rupay') };
      }
      out.push({ ch, rows, orphan, oCand, mc, months, sum: {
        shown: rows.reduce((t, r) => (r.shown && (t[r.shown] = (t[r.shown] || 0) + 1), t), {}), chargesBank: R2(rows.reduce((t, r) => t + (r.ded > 0 ? r.ded : 0), 0) + Object.values(monthly).reduce((t, M) => t + M.debited, 0) - rows.filter(r => r.shown === 'Debited separately').reduce((t, r) => t + 0, 0)),
        gross: bookIn, got: R2(rows.reduce((t, r) => t + r.got, 0)), ded: R2(rows.filter(r => r.ded != null).reduce((t, r) => t + r.ded, 0)),
        grossMatched: R2(rows.filter(r => r.gotOn).reduce((t, r) => t + r.gross, 0)), ok: rows.filter(r => r.st === 'Matched').length, n: rows.length,
        notRecv: R2(rows.filter(r => r.st === 'Not received').reduce((t, r) => t + r.gross, 0)), late: rows.filter(r => r.st === 'Received late').length,
        high: R2(rows.filter(r => r.st === 'Deduction too high').reduce((t, r) => t + (r.ded - (r.gross * r.maxPct / 100)), 0)), excess: R2(rows.filter(r => r.st === 'Excess credit').reduce((t, r) => t + (-r.ded), 0)),
        transit, orphan: 0, bookOut, chargesBooked, ledgerBal: R2(bookIn - bookOut - chargesBooked) } });
    }
    /* one credit for several channels of the same acquirer on the same day (Paytm, Pine Labs, Razorpay: card and UPI paid together) */
    const open = [];
    for (const P of out) for (const r of P.rows) if (r.st === 'Not received') open.push({ P, r });
    const byKey = {}; for (const x of open) (byKey[x.P.ch.acq + '|' + x.r.due] = byKey[x.P.ch.acq + '|' + x.r.due] || []).push(x);
    for (const L of Object.values(byKey)) {
      if (new Set(L.map(x => x.P.ch.name)).size < 2) continue;
      const gross = R2(L.reduce((t, x) => t + x.r.gross, 0)), lo = R2(L.reduce((t, x) => t + x.r.gross * (1 - x.r.maxPct / 100), 0)) - 1, hi = R2(gross * 1.0) + 1;
      const rxs = L.map(x => x.P.ch.words ? new RegExp(x.P.ch.words, 'i') : null), due = L[0].r.due;
      let hit = null;
      for (const d of [due, addD(due, 1), addD(due, 2), addD(due, 3)]) {
        const C = bank.map((b, i) => ({ ...b, i })).filter(b => b.d === d && b.cr > 0 && !used.has(b.i) && rxs.some(rx => !rx || rx.test(b.nar + ' ' + (b.ref || ''))));
        const S = subsets(C, lo, hi, (lo + hi) / 2); if (S) { hit = { d, S }; break; }
      }
      if (!hit) continue;
      hit.S.forEach(b => used.add(b.i));
      const got = R2(hit.S.reduce((t, b) => t + b.cr, 0)), names = [...new Set(L.map(x => x.P.ch.name))];
      for (const { P, r } of L) {
        const share = R2(got * r.gross / gross);
        Object.assign(r, { got: share, gotOn: hit.d, ded: R2(r.gross - share), pct: R2((r.gross - share) / r.gross * 100), st: 'Matched', shown: Math.abs(got - gross) <= 1 ? 'Charged later' : 'Hidden in the net credit',
          why: 'paid in one credit of ' + got + ' with ' + names.filter(n => n !== P.ch.name).join(', ') + ' (shared by sales)', credits: hit.S.map(b => ({ d: b.d, cr: b.cr, nar: b.nar, ref: b.ref || '', acct: b.acct || '' })) });
        P.sum.got = R2(P.sum.got + share); P.sum.ded = R2(P.sum.ded + r.ded); P.sum.grossMatched = R2(P.sum.grossMatched + r.gross); P.sum.ok++; P.sum.notRecv = R2(P.sum.notRecv - r.gross);
      }
    }
    /* credits that look like settlements but have no sale behind them: worked out once every channel has taken its own, and given
       to the channel whose brand the narration names (else the first whose words it carries) */
    const taken = new Set();
    for (const pass of [1, 2]) for (const P of out) { const { cand, strong, first } = P.oCand;
      for (const b of cand) { if (used.has(b.i) || taken.has(b.i)) continue; if (periodTo && b.d > addD(periodTo, 7)) continue; if (first && b.d < first) continue;
        const txt = b.nar + ' ' + (b.ref || ''), brand = strong && strong.test(txt);
        if (pass === 1 ? brand : /settl|mpos|\bedc\b|\bpos\b/i.test(b.nar)) { taken.add(b.i); P.orphan.push(b); } } }
    for (const P of out) { P.sum.orphan = R2(P.orphan.reduce((t, b) => t + b.cr, 0)); delete P.oCand; }
    /* back in the order the person set */
    out.sort((a, b) => channels.indexOf(a.ch) - channels.indexOf(b.ch));
    return { per: out, stmtFrom, stmtTo };
  }

  /* ---------- bank-led check: no billing report, and Tally may have no POS ledger (or a wrong one) ----------
     Owner, 29 Nov 2026: "every client doesn't give us the [day] report ... only Gofrugal and iCube clients give what they receive in
     cash, card or UPI ... bank statement will be there and there will be no pos ledger in tally but if there may be it correct or
     incorrect". The settlement credits are found in the bank statement by their narration (acquirer and card / UPI words), each is
     taken back to the sale days it pays for (the reverse of the settlement cycle), grossed up by the charges allowed, and set against
     the books of those days: total sales, cash sales, sales to a bank ledger and the POS / UPI ledgers if there are any. */
  const SETTLE_RX = /settl|mpos|\bpos\b|\bedc\b|merchant|\bmid\b|\btid\b|batch|card|\bupi\b|phone ?pe|paytm|one97|bharat ?pe|resilient|razorpay|pine ?labs|plutus|cashfree|payu|mswipe|ezetap|worldline|google|g ?pay|amex|american express/i;
  /* NPCI UPI Circular 43: a UPI payment straight into the account reads "UPI/CR/<ref>/<payer>/<bank>/<vpa>/<note>" (bank QR, or an
     app set to instant settlement): each one is a payment, not a batch. Aggregators pay from their nodal / escrow account by NEFT, and
     large batches by RTGS (Razorpay Smart Settlements above ₹5 lakh), naming themselves in the narration. */
  const AGG_RX = /one97|paytm|phone ?pe|razorpay|payu|cashfree|pine ?labs|plutus|bharat ?pe|resilient|mswipe|ezetap|worldline|innoviti|easebuzz|juspay|ccavenue|infibeam|instamojo|google|amex|american express/i;
  const DIRECT_UPI = /^\s*upi[\/ -]+cr\b|\bupi\/cr\//i;
  const NOT_SETTLE = /cash dep|by cash|\bcdm\b|cash deposit|\bself\b|loan|interest|refund of|reversal|salary|rtgs|chq dep|\bclg\b|clearing|dividend|tax refund|\bnach\b/i;
  function bankChannels(bank) {
    const out = {};
    for (const [i, b] of bank.entries()) { if (!(b.cr > 0)) continue; const t = b.nar + ' ' + (b.ref || ''); if (!SETTLE_RX.test(t) && !DIRECT_UPI.test(b.nar)) continue; if (NOT_SETTLE.test(t) && !AGG_RX.test(t)) continue;
      const direct = DIRECT_UPI.test(b.nar) && !AGG_RX.test(t) && !/settl|batch|merchant|mpos|\bpos\b/i.test(t);
      const acq = direct ? 'other' : acqOf(t), kind = direct ? 'upi' : /\bupi\b|\bvpa\b|\bqr\b|phone ?pe|g ?pay|google|bharat ?pe|collect/i.test(t) && !/mpos|\bpos\b|\bedc\b|card|\btid\b/i.test(t) ? 'upi' : /amex|american express/i.test(t) ? 'amex' : (/one97|paytm|razorpay|payu|cashfree|juspay|easebuzz|ccavenue|instamojo|pine ?labs/i.test(t) && !/mpos|\bpos\b|\bedc\b|card|\btid\b|\bupi\b/i.test(t) ? 'mixed' : 'card');
      const key = (direct ? 'direct' : acq) + '|' + kind, A = ACQ[acq];
      const ch = out[key] = out[key] || { key, acq, kind, direct, name: direct ? 'UPI payments straight into the account' : (A.n === 'Other' ? 'Other acquirer' : A.n) + (kind === 'upi' ? ' – UPI' : kind === 'amex' ? '' : kind === 'mixed' ? ' – card and UPI' : ' – card'), cycle: direct || (kind === 'upi' && acq === 'gpay') ? 'INST' : A.cycle, days: direct ? '365' : A.days, credits: [] };
      ch.credits.push({ ...b, i }); }
    return Object.values(out).sort((a, b) => b.credits.length - a.credits.length);
  }
  const RS_ = n => '₹' + Math.round(+n || 0).toLocaleString('en-IN');
  function bankLed(o) {
    const { bank, days, prof = {}, books = {}, chNames = [], periodTo } = o, hol = new Set(prof.holidays || []);
    if ((prof.p2pm == null || prof.p2pm === '' || prof.p2pm === 'auto') && !prof._small) { const bm = {}; for (const r of bank || []) if (r.cr && /\bupi\b/i.test(r.nar || '')) bm[r.d.slice(0, 7)] = (bm[r.d.slice(0, 7)] || 0) + r.cr; if (Object.keys(bm).length) Object.defineProperty(prof, '_small', { value: smallMonths(bm), configurable: true }); }
    const BC = bankChannels(bank), dlist = Object.keys(days).sort(); if (!dlist.length) return { BC, rows: [], sum: null };
    const first = dlist[0], last = periodTo && periodTo < dlist[dlist.length - 1] ? periodTo : dlist[dlist.length - 1];
    /* every day of the period, books or not */
    const all = []; for (let d = first; d <= last; d = addD(d, 1)) all.push(d);
    const G = {};   /* sale-day group key -> {days, credits by channel} */
    const credTo = {};
    for (const ch of BC) {
      const cfg = { ...defaultChannel(ch.name, ch.kind), ...(o.overrides && o.overrides[ch.key] || {}), kind: ch.kind, cycle: (o.overrides && o.overrides[ch.key]?.cycle) || ch.cycle, days: (o.overrides && o.overrides[ch.key]?.days) || ch.days };
      ch.cfg = cfg;
      /* which sale days does a credit on date D pay for? the days whose settlement date is D */
      const back = {}; for (let d = addD(first, -7); d <= last; d = addD(d, 1)) { const sd = settleDate(d, cfg, hol); (back[sd] = back[sd] || []).push(d); }
      for (const b of ch.credits) {
        let sdays = (back[b.d] || []).filter(d => d >= first && d <= last);
        if (!sdays.length) { if (b.d < first || b.d > addD(last, 6)) continue; let x = addD(b.d, -1); while (x >= first && !days[x]) x = addD(x, -1); if (x >= first) sdays = [x]; else continue; }
        const rr = rateRange(cfg, prof, sdays[0]), lo = b.cr / (1 - rr.min * (1 + GST) / 100), hi = b.cr / (1 - rr.max * (1 + GST) / 100), mid = rr.exp != null ? b.cr / (1 - rr.exp * (1 + GST) / 100) : cfg.kind === 'upi' && !upiOn(prof, sdays[0]) ? b.cr : (lo + hi) / 2;
        const k = sdays.join('+'), g = G[k] = G[k] || { days: sdays, by: {}, net: 0, lo: 0, hi: 0, mid: 0, credits: [] };
        g.by[ch.name] = R2((g.by[ch.name] || 0) + b.cr); g.net = R2(g.net + b.cr); g.lo = R2(g.lo + lo); g.hi = R2(g.hi + hi); g.mid = R2(g.mid + mid); g.credits.push({ d: b.d, cr: b.cr, nar: b.nar, ch: ch.name });
        credTo[b.i] = k;
      }
    }
    /* cash deposited, by date (for the cash side) */
    const cashDep = {}; for (const b of bank) if (b.cr > 0 && /cash dep|by cash|\bcdm\b|cash deposit/i.test(b.nar)) cashDep[b.d] = R2((cashDep[b.d] || 0) + b.cr);
    /* sale days with no settlement credit: their own group, so a day paid nothing shows */
    const inG = new Set(Object.values(G).flatMap(g => g.days));
    for (const d of dlist) if (d <= last && !inG.has(d)) G[d] = { days: [d], by: {}, net: 0, lo: 0, hi: 0, mid: 0, credits: [] };
    const tol = 1, rows = Object.values(G).sort((a, b) => a.days[0].localeCompare(b.days[0])).map(g => {
      const D = g.days.map(d => days[d] || {}), sum = f => R2(D.reduce((t, x) => t + (f(x) || 0), 0));
      const sales = sum(x => x.sales), cash = sum(x => x.cash), toBank = sum(x => x.bank), credit = sum(x => x.credit);
      const posBooks = sum(x => chNames.reduce((t, n) => t + (x.ch?.[n] || 0) - (x.ref?.[n] || 0), 0)), digitalBooks = R2(posBooks + toBank);
      let st = 'Agrees', why = '', amt = 0;
      if (!sales && g.net) { st = 'Receipts with no sales'; why = 'card / UPI money received for days with no sales in the books'; amt = g.lo; }
      else if (g.net && g.lo > sales + tol) { st = 'More received than sold'; why = 'card / UPI receipts imply sales of at least ' + RS_(g.lo) + ', more than the total sales in the books (' + RS_(sales) + ')'; amt = R2(g.lo - sales); }
      else if (chNames.length || toBank) {
        if (g.lo > digitalBooks + tol) { st = 'Card / UPI under-booked'; why = 'the bank received card / UPI money implying ' + RS_(g.lo) + '–' + RS_(g.hi) + ' of sales; the books show ' + RS_(digitalBooks) + ' by card / UPI' + (cash ? '; the rest is probably in cash sales' : ''); amt = R2(g.lo - digitalBooks); }
        else if (digitalBooks > g.hi + tol) { st = 'Card / UPI over-booked'; why = 'the books show ' + RS_(digitalBooks) + ' by card / UPI but the bank received only ' + RS_(g.net) + ' (at most ' + RS_(g.hi) + ' of sales)'; amt = R2(digitalBooks - g.hi); }
      } else if (g.net && cash > R2(sales - g.lo) + tol) { st = 'Card / UPI booked as cash'; why = 'all sales are booked as cash (or credit) but ' + RS_(g.net) + ' came by card / UPI: cash in hand in the books is overstated'; amt = R2(Math.min(g.lo, cash - (sales - g.hi > 0 ? sales - g.hi : 0))); }
      if (st === 'Agrees' && !g.net && (digitalBooks > tol)) { st = 'Not received'; why = 'the books show ' + RS_(digitalBooks) + ' by card / UPI but no settlement came for these days'; amt = digitalBooks; }
      const impliedCash = Math.round(Math.max(0, sales - credit - g.mid));
      return { days: g.days, sales, cash, credit, toBank, posBooks, digitalBooks, net: g.net, lo: g.lo, hi: g.hi, mid: g.mid, by: g.by, credits: g.credits, impliedCash, cashDep: R2(g.days.reduce((t, d) => t + (cashDep[d] || 0), 0)), st, why, amt };
    });
    const S2 = f => R2(rows.reduce((t, r) => t + (f(r) || 0), 0));
    const sum = { sales: S2(r => r.sales), cash: S2(r => r.cash), credit: S2(r => r.credit), digitalBooks: S2(r => r.digitalBooks), net: S2(r => r.net), lo: S2(r => r.lo), hi: S2(r => r.hi), mid: S2(r => r.mid), impliedCash: S2(r => r.impliedCash), cashDep: R2(Object.entries(cashDep).filter(([d]) => d >= first && d <= addD(last, 3)).reduce((t, [, v]) => t + v, 0)), ok: rows.filter(r => r.st === 'Agrees').length, n: rows.length };
    sum.chargesImplied = R2(sum.mid - sum.net);
    return { BC, rows, sum, first, last };
  }

  const api = { smallMonths, upiCharge, bankChannels, bankLed, narCharges, CHG_RX, isBankDay, settleDate, bankDaysBetween, kindOf, acqOf, ACQ, defaultChannel, rateRange, chargeOf, debitCap, channelsInBooks, booksByDay, salesFromRows, billingByDay, parseMPR, reconcile, upiOn, upiCharge, GST };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.POSR = api;
})(typeof window !== 'undefined' ? window : globalThis);
