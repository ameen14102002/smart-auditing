/* Smart Auditing — the SIA file: each audit kept to ICAI's Standards on Internal Audit, compendium of February 2026 (applicable from
   1 April 2026). Owner, 30 Nov 2026: "Research and update a major thing".
   What the standards ask that the app had no place for, and what this adds on each audit's "SIA file" tab:
   - SIA 120 Terms of engagement: the engagement letter's ten components (purpose and objectives, independence and reporting,
     scope and approach, accountability and authority, roles and responsibilities, limitations and confidentiality, quality and
     conformance with SIAs, reporting and compensation, ownership of working papers, termination), deliverables, who signed and when.
     A signed letter must be in place before work begins; reports are due within 30 days of the end of fieldwork unless agreed.
     The letter is drafted from the client and the audit and printed for signature.
   - SIA 210 Knowledge of the entity: a memo prefilled from what the Day Book showed (bizdocs.js) and the client master.
   - SIA 240 Use of tools: a register of every data tool the audit relied on, with its inputs, settings, run date and output; the
     completeness and accuracy checks the app runs on the data itself (bank statement running balance, vouchers that balance,
     dates inside the period); what was done with the anomalies (raised, explained or still open) and the limitations.
   - SIA 280 Irregularities and fraud: red flags gathered from the work, fraud risk factors and the auditor's conclusion.
   - SIA 290 Communication: the log of meetings and communications with management and those charged with governance.
   - Conformance: every SIA in the set with its status worked out from the file (letter signed before work, memo, tools checked,
     evidence, preparer and reviewer, open review notes, communications, report within 30 days), which the auditor may override
     with a reason. The report gets two annexures: conformance with SIAs, and tools and data relied on. */
(function () {
  const SIAS = [
    ['QSIA 1', 'Internal Audit Quality Aspects', 'firm'], ['QSIA 2', 'Peer Review and Third-Party Assessment', 'firm'],
    ['SIA 110', 'Basic Principles of Internal Audit'], ['SIA 120', 'Terms of Internal Audit Engagement'], ['SIA 130', 'Managing the Internal Audit Function', 'firm'],
    ['SIA 140', 'Internal Controls'], ['SIA 150', 'Risk Management'], ['SIA 160', 'Compliance with Laws and Regulations'],
    ['SIA 210', 'Knowledge of the Entity and its Environment'], ['SIA 220', 'Internal Audit Planning'], ['SIA 230', 'Internal Audit Evidence'],
    ['SIA 240', 'Use of Tools'], ['SIA 250', 'Internal Audit Documentation'], ['SIA 260', 'Review and Supervision of Audit Assignments'],
    ['SIA 270', 'Experts and Third-Party Engagement'], ['SIA 280', 'Irregularities and Fraud'], ['SIA 290', 'Communication with Management and Those Charged with Governance'],
    ['SIA 310', 'Presentation and Communication of Internal Audit Report'], ['SIA 320', 'Issuing Assurance Reports'], ['SIA 330', 'Special Purpose Reports']];
  const ST = { met: ['g', 'Met'], part: ['y', 'Partly met'], open: ['r', 'Not yet'], na: ['n', 'Not applicable'], firm: ['n', 'Firm level'] };
  const LETTER = [
    ['purpose', 'Purpose and objectives of internal audit'], ['indep', 'Independence, reporting structure and protocol'], ['scope', 'Scope and approach'],
    ['authority', 'Accountability and authority (access to records, people and premises)'], ['roles', 'Roles and responsibilities of management and the internal auditor'],
    ['limits', 'Limitations and confidentiality'], ['quality', 'Quality assurance and conformance with the Standards on Internal Audit'], ['report', 'Reporting and compensation'],
    ['papers', 'Ownership of working papers'], ['term', 'Termination of the arrangement']];
  const FRAUD = [['pressure', 'Pressure: targets, cash-flow stress, bonuses tied to results'], ['opportunity', 'Opportunity: weak segregation of duties, override, cash handling, few reviews'], ['attitude', 'Attitude / rationalisation: tone at the top, past irregularities, disputes'], ['related', 'Related parties and unusual transactions'], ['it', 'IT access: shared passwords, edits after entry, audit trail off']];
  const COMM = ['Opening meeting', 'Information request', 'Interim discussion', 'Exit meeting', 'Draft report issued', 'Management responses received', 'Final report issued', 'Presentation to Audit Committee / Board', 'Other'];

  const sia = a => a.sia || {};
  const save = (a, patch) => put('audits', a.id, { ...a, sia: { ...sia(a), ...patch } });
  const dmin = L => L.filter(Boolean).sort()[0] || '';
  const firstWork = a => dmin([...auditEvidence(a).map(e => (e.uploadedAt || '').slice(0, 10)), ...S.observations.filter(o => o.auditId === a.id).map(o => (o.createdAt || '').slice(0, 10)), (a.prepAt || '').slice(0, 10)]);
  const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

  /* ---------- the letter, drafted from the client and the audit ---------- */
  function draftLetter(a, c) {
    const firm = (typeof ws !== 'undefined' && ws && ws.name) || 'The internal auditors', area = (TEMPLATES[a.t]?.name || a.title), cov = (UNI[a.t]?.covers || []).join('; ');
    return {
      purpose: `To provide independent assurance to the management and those charged with governance of ${c.name} on the design and operating effectiveness of internal controls over ${area.toLowerCase()}, and on compliance with applicable laws and the entity's policies, and to recommend improvements.`,
      indep: `${firm.replace(/^The /, 'The ')} will act independently and objectively. Reports will be addressed to the ${c.reportTo || 'Managing Director / Board'}${c.audcom ? ' and the Audit Committee' : ''}. We confirm that no member of the engagement team has a relationship with the entity that impairs independence.`,
      scope: `${a.title} for ${a.period || 'the period agreed'}${cov ? ', covering ' + cov : ''}. Work will be risk-based, using walkthroughs, tests of controls and transactions on a sample basis, and data analysis of the entity's records (Tally Day Book, bank statements, GST and TDS returns) where available.`,
      authority: `Management will give us full, free and unrestricted access to records, systems, premises and personnel relevant to the scope, and the information and explanations we need.`,
      roles: `Management is responsible for designing and maintaining internal controls, for the accuracy of the records and information given to us, and for responding to observations with an action plan. We are responsible for planning and performing the work in accordance with the Standards on Internal Audit and reporting our observations.`,
      limits: `Our work is performed on a test basis and is not designed to detect every weakness or irregularity; it is not an audit of the financial statements. All information obtained will be kept confidential and used only for this engagement.`,
      quality: `The engagement will be performed in accordance with the Standards on Internal Audit issued by ICAI (compendium of February 2026), including review and supervision of the work, and the firm's quality control procedures.`,
      report: `Draft observations will be discussed with management before the report is finalised. The report will be issued within 30 days of completing fieldwork unless agreed otherwise in writing. Fees: ${c.fee ? c.fee : 'as agreed separately'}.`,
      papers: `Working papers prepared by us are our property. Copies of evidence provided by the entity remain the entity's property.`,
      term: `Either party may end this arrangement by giving ${c.notice || '30 days'} written notice; work done up to that date will be billed.`
    };
  }
  function letterHtml(a, c, L) {
    const firm = (typeof ws !== 'undefined' && ws && ws.name) || 'Internal Audit', T = { ...draftLetter(a, c), ...(L.terms || {}) };
    const deliv = (L.deliv || 'Internal audit report with observations, ratings and management action plan; working papers on request; presentation to the Audit Committee / Board if required').split(/\n|;/).map(x => x.trim()).filter(Boolean);
    return `<!doctype html><html><head><meta charset="utf-8"><title>Engagement letter – ${esc(c.name)}</title><style>@page{size:A4;margin:22mm 20mm}body{font:11pt/1.5 Calibri,'Segoe UI',Arial,sans-serif;color:#262626;max-width:170mm;margin:0 auto}h1{font:300 20pt 'Calibri Light',Calibri,sans-serif;color:#1F3864;margin:0 0 2mm}.band{border-bottom:2px solid #C9A227;margin-bottom:8mm;padding-bottom:3mm}.k{color:#595959;font-size:9pt;letter-spacing:.06em;text-transform:uppercase}h2{font-size:11pt;color:#1F3864;margin:6mm 0 1mm}p{margin:0 0 2mm}table{border-collapse:collapse;width:100%;margin-top:10mm}td{padding:2mm 0;vertical-align:top;width:50%}.sig{border-top:1px solid #595959;padding-top:2mm;margin-top:16mm}</style></head><body>
      <div class="band"><div class="k">${esc(firm)} · Strictly private and confidential</div><h1>Engagement letter: internal audit</h1><div>${esc(c.name)} · ${esc(a.title)} · ${esc(a.period || '')}</div></div>
      <p>${fmtD(L.date || today())}</p><p>To the ${esc(L.addressee || c.reportTo || 'Board of Directors')}<br>${esc(c.name)}${c.address ? '<br>' + esc(c.address) : ''}</p>
      <p>This letter sets out the terms on which we will carry out the internal audit described below, as required by SIA 120, Terms of Internal Audit Engagement.</p>
      ${LETTER.map(([k, h], i) => `<h2>${i + 1}. ${esc(h)}</h2><p>${esc(T[k] || '')}</p>`).join('')}
      <h2>${LETTER.length + 1}. Deliverables and timelines</h2>${deliv.map(x => `<p>– ${esc(x)}</p>`).join('')}<p>Fieldwork: ${L.fwFrom ? fmtD(L.fwFrom) : 'to be agreed'} to ${L.fwTo ? fmtD(L.fwTo) : a.due ? fmtD(a.due) : 'to be agreed'}; report by ${L.fwTo || a.due ? fmtD(addDays(L.fwTo || a.due, 30)) : 'within 30 days of fieldwork'}.</p>
      <p style="margin-top:6mm">Please sign and return a copy of this letter to confirm your agreement.</p>
      <table><tr><td><div class="sig">For ${esc(firm)}<br>${esc(L.partner || 'Engagement Partner')}</div></td><td><div class="sig">Accepted for ${esc(c.name)}<br>${esc(L.approver || 'Authorised signatory')}${L.authority ? ' (' + esc(L.authority) + ')' : ''}</div></td></tr></table></body></html>`;
  }

  /* ---------- SIA 240: the tools relied on, and checks on the data itself ---------- */
  function bankCheck(rows) {   // running balance: previous balance + credit − debit = balance
    let n = 0, breaks = 0, first = '', last = ''; const ex = [];
    for (let i = 1; i < rows.length; i++) { const p = rows[i - 1], r = rows[i]; if (p.bal == null || r.bal == null || p.bal === '' || r.bal === '') continue; n++;
      const want = Math.round(((+p.bal) + (+r.cr || 0) - (+r.dr || 0)) * 100) / 100; if (Math.abs(want - (+r.bal)) > 0.5) { breaks++; if (ex.length < 5) ex.push(fmtD(r.d) + ': expected ' + want + ', statement shows ' + r.bal); } }
    if (rows.length) { first = rows[0].d; last = rows[rows.length - 1].d; }
    return { n, breaks, ex, first, last, rows: rows.length };
  }
  function voucherCheck(V) {   // every voucher's debits equal its credits
    let bad = 0; const ex = []; let first = '', last = '';
    for (const v of V) { const dr = v[4].filter(e => e[1]).reduce((t, e) => t + e[2], 0), cr = v[4].filter(e => !e[1]).reduce((t, e) => t + e[2], 0); if (Math.abs(dr - cr) > 0.5) { bad++; if (ex.length < 5) ex.push(v[1] + ' ' + v[2] + ' of ' + fmtD(v[0]) + ': Dr ' + Math.round(dr) + ' vs Cr ' + Math.round(cr)); } if (!first || v[0] < first) first = v[0]; if (!last || v[0] > last) last = v[0]; }
    return { n: V.length, bad, ex, first, last };
  }
  let _dm = {}; const dint = (d, X) => { const k = (d.ls?.at || '') + X.V.length; if (_dm.k !== k) _dm = { k, v: DINT.run(X.V, { cancelled: d.ls?.skipped?.nos || {} }) }; return _dm.v; };
  function dataChecks(a, c) {
    const d = pOpen(c), out = [];
    try { for (const ac of d.brs?.accts || []) { const R = ac.bank?.rows || []; if (!R.length) continue; const k = bankCheck(R); out.push({ src: 'Bank statement: ' + (ac.name || 'account'), what: 'Running balance (opening + credits − debits = closing) for every line', n: k.n, fail: k.breaks, ex: k.ex, range: k.first && fmtD(k.first) + ' to ' + fmtD(k.last) }); } } catch (e) {}
    try { const X = typeof posData === 'function' ? posData(d) : null; if (X?.bank?.length) { const k = bankCheck(X.bank); out.push({ src: 'Bank statement (POS reconciliation)', what: 'Running balance for every line', n: k.n, fail: k.breaks, ex: k.ex, range: k.first && fmtD(k.first) + ' to ' + fmtD(k.last) }); } } catch (e) {}
    try { const X = typeof lsData === 'function' ? lsData(d) : null; if (X?.V?.length) { const k = voucherCheck(X.V); out.push({ src: 'Tally Day Book (' + (d.ls?.file || 'imported') + ')', what: 'Each voucher balances (debits = credits); dates of the vouchers', n: k.n, fail: k.bad, ex: k.ex, range: fmtD(k.first) + ' to ' + fmtD(k.last) });
      if (typeof DINT !== 'undefined') { const R = dint(d, X), rg = fmtD(R.from) + ' to ' + fmtD(R.to), rs = r => r.from === r.to ? '' + r.from : r.from + '–' + r.to;
        out.push({ src: 'Day Book: voucher numbering', what: 'Completeness: no number missing in any series (cancelled vouchers allowed for)', n: R.n, fail: R.gaps.reduce((t, g) => t + g.missing, 0), ex: R.gaps.slice(0, 4).map(g => g.vt + ' ' + g.series + ': ' + g.missing + ' missing (' + g.ranges.slice(0, 4).map(rs).join(', ') + (g.ranges.length > 4 ? ', …' : '') + ')'), range: rg, flag: 'M',
          detail: { h: ['Voucher type', 'Series', 'Missing numbers', 'Between dates'], rows: R.gaps.flatMap(g => g.ranges.map(r => [g.vt, g.series, rs(r), fmtD(r.between[0]) + ' – ' + fmtD(r.between[1])])) } });
        out.push({ src: 'Day Book: duplicates', what: 'The same voucher number twice; the same payment (date, party, amount) entered twice', n: R.n, fail: R.dup.nos.length + R.dup.same.length, ex: [...R.dup.nos.slice(0, 3).map(x => x.vt + ' no. ' + x.no + ' used ' + x.dates.length + ' times'), ...R.dup.same.slice(0, 3).map(x => fmtD(x.d) + ' ' + x.party + ' ' + inr(x.amt) + ' × ' + x.n)], range: rg, flag: 'H',
          detail: { h: ['Kind', 'Date', 'Party / voucher', 'Amount', 'Vouchers'], rows: [...R.dup.nos.map(x => ['Number used twice', x.dates.map(fmtD).join(', '), x.vt + ' ' + x.no, x.amts.join(' / '), '']), ...R.dup.same.map(x => ['Same payment twice', fmtD(x.d), x.party, inr(x.amt), x.vch])] } });
        out.push({ src: 'Day Book: back-dated entries', what: R.back.usable ? 'Vouchers created (Tally MASTERID) after vouchers dated more than 7 days later' : 'Not possible: the export has no entry IDs (export the Day Book from Tally in XML with all details)', n: R.back.usable ? R.n : 0, fail: R.back.list.length, ex: R.back.list.slice(0, 4).map(x => x.vt + ' ' + x.no + ' dated ' + fmtD(x.d) + ' entered after ' + fmtD(x.after) + ' (' + x.lag + ' days)' + (x.by ? ' by ' + x.by : '')), range: rg, flag: 'H', na: !R.back.usable,
          detail: { h: ['Date of voucher', 'Voucher', 'Amount', 'Entered after a voucher dated', 'Days back', 'Entered by', 'Narration'], rows: R.back.list.map(x => [fmtD(x.d), x.vt + ' ' + x.no, inr(x.amt), fmtD(x.after), x.lag, x.by, x.nar]) } });
        const E = R.ed || { usable: false, list: [], batches: [] }, co = typeof c.type === 'string' && /^(private|opc|public|listed|sec8)$/.test(c.type);
        out.push({ src: 'Day Book: changes after entry', what: E.usable ? 'Vouchers changed after later vouchers were entered (Tally ALTERID above that of vouchers created after it); changes to a month already closed' + (co ? '. A company must keep an edit log that cannot be switched off (Companies (Accounts) Rules 2014 r.3(1)): read the before and after in TallyPrime Edit Log (Alt+Q on the voucher)' : '') : 'Not possible: the export has no entry and alteration IDs (export the Day Book from Tally in XML with all details)',
          n: E.usable ? E.n : 0, fail: E.closed || 0, warn: !E.closed && (E.list.length + E.batches.length) > 0, na: !E.usable, range: rg, flag: 'H',
          ex: E.usable ? [E.list.length + ' voucher' + (E.list.length === 1 ? '' : 's') + ' changed after entry, ' + (E.closed || 0) + ' after the next month was entered' + (E.batches.length ? '; ' + E.batches.length + ' sweep' + (E.batches.length === 1 ? '' : 's') + ' (renumbering or bulk change)' : ''), ...E.list.filter(x => x.closed).slice(0, 3).map(x => x.vt + ' ' + x.no + ' of ' + fmtD(x.d) + ' (' + inr(x.amt) + ') changed after entries up to ' + fmtD(x.upto) + (x.ab ? ' by ' + x.ab : ''))] : [],
          detail: E.usable ? { h: ['Date of voucher', 'Voucher', 'Amount', 'Changed after entries dated up to', 'Vouchers entered before the change', 'Closed month', 'Entered by', 'Changed by', 'Narration'], rows: [...E.list.map(x => [fmtD(x.d), x.vt + ' ' + x.no, inr(x.amt), fmtD(x.upto), x.later, x.closed ? 'Yes' : '', x.by, x.ab, x.nar]), ...E.batches.map(b => [fmtD(b.from) + ' – ' + fmtD(b.to), b.vt + ': ' + b.n + ' vouchers in one sweep', '', fmtD(b.upto), '', '', '', '', 'Renumbering after an insert or delete, or a bulk alteration: see the Edit Log Summary'])].slice(0, 500) } : null });
        const Us = R.us || { usable: false, list: [], pairs: [], rare: [] };
        out.push({ src: 'Day Book: who entered what', what: Us.usable ? 'Segregation of duties (SIA 140): entries per user; one person passing both the bill and its payment, or the sale and its collection, for the same party; occasional users\' payments and journals' : 'Not possible: the vouchers carry no user names (Tally records them only with security control on; export in XML with all details)',
          n: Us.usable ? Us.n : 0, fail: Us.pairs.length, warn: Us.single || Us.rare.length > 0, na: !Us.usable, range: rg, flag: 'M',
          ex: Us.usable ? [Us.list.length + ' user' + (Us.list.length === 1 ? '' : 's') + ': ' + Us.list.slice(0, 4).map(x => x.user + ' ' + x.share + '%').join(', ') + (Us.single ? ' (one person enters nearly everything: segregation is not possible, so review by another person matters more)' : ''), ...(Us.pairs.length ? [Us.pairs.length + ' part' + (Us.pairs.length === 1 ? 'y' : 'ies') + ' where one user passed both sides, e.g. ' + Us.pairs.slice(0, 2).map(x => x.user + ': ' + x.party + ' (' + x.kind.toLowerCase() + ')').join('; ')] : []), ...(Us.rare.length ? [Us.rare.length + ' payment / journal entr' + (Us.rare.length === 1 ? 'y' : 'ies') + ' by occasional users (' + [...new Set(Us.rare.map(x => x.user))].join(', ') + ')'] : [])] : [],
          detail: Us.usable ? { h: ['Kind', 'User', 'Party / voucher', 'Amount (billed)', 'Paid / collected, or share of entries', 'Notes'], rows: [...Us.list.map(x => ['Entries', x.user, Object.entries(x.by).map(([k, y]) => ({ pur: 'Purchase', pay: 'Payment', sal: 'Sales', rec: 'Receipt', jv: 'Journal', con: 'Contra', oth: 'Other' })[k] + ' ' + y.n).join(', '), inr(x.amt), x.share + '%', x.changed ? x.changed + ' vouchers of others changed' : '']),
            ...Us.pairs.map(x => [x.kind + ' by one user', x.user, x.party, inr(x.a1), inr(x.a2), x.kind === 'Bill and payment' ? 'Bill booked and paid by the same person' : 'Sale billed and collection entered by the same person']),
            ...Us.rare.map(x => ['Occasional user', x.user, x.vt + ' ' + x.no + ' of ' + fmtD(x.d) + (x.party ? ', ' + x.party : ''), inr(x.amt), '', x.nar])].slice(0, 500) } : null });
        const B = R.ben; out.push({ src: 'Day Book: Benford\'s law', what: 'First digits of payment, purchase and journal amounts against Benford\'s law (Nigrini MAD)', n: B.n, fail: B.usable && B.level === 'Nonconformity' ? 1 : 0, warn: B.usable && B.level === 'Marginal conformity', na: !B.usable, ex: B.usable ? ['MAD ' + B.mad + ': ' + B.level + (B.spikes.length ? '; more amounts than expected start with ' + B.spikes.join(', ') : '')] : ['Fewer than 300 amounts: the test is not meaningful'], range: rg, flag: 'M',
          detail: B.usable ? { h: ['First digit', 'Amounts', 'Actual %', 'Benford %', 'Z'], rows: B.rows.map(r => [r.d, r.n, r.ap, r.ep, r.z]) } : null });
        const L = R.lim, splitting = L.cashPay.length >= 5 && L.cashShare > 30;
        out.push({ src: 'Day Book: cash just under ₹10,000', what: 'Cash payments of ₹9,000–10,000 (limit of s.36 of the Income-tax Act 2025, old s.40A(3)): share of all cash payments of ₹5,000–10,000', n: L.cashBand, fail: splitting ? L.cashPay.length : 0, warn: !splitting && L.cashPay.length >= 5, ex: [L.cashPay.length + ' payments (' + L.cashShare + '% of the band; about 15% is normal)'], range: rg, flag: 'M',
          detail: { h: ['Date', 'Voucher', 'Party', 'Amount'], rows: L.cashPay.map(x => [fmtD(x.d), x.no, x.party, inr(x.amt)]) } });
        out.push({ src: 'Day Book: round sums, Sundays, just under limits', what: 'Payments / journals in round ₹10,000s; entries on Sundays; payments just under ₹50,000 / 1 / 2 / 5 lakh', n: R.n, fail: 0, warn: (L.round.length + L.sun.length + L.justUnder.length) > 0, ex: [L.round.length + ' round sums, ' + L.sun.length + ' on Sundays, ' + L.justUnder.length + ' just under a limit'], range: rg,
          detail: { h: ['Kind', 'Date', 'Voucher', 'Party', 'Amount'], rows: [...L.round.map(x => ['Round sum', fmtD(x.d), x.vt + ' ' + x.no, x.party, inr(x.amt)]), ...L.sun.map(x => ['Sunday', fmtD(x.d), x.vt + ' ' + x.no, x.party, inr(x.amt)]), ...L.justUnder.map(x => ['Under ' + inr(x.lim), fmtD(x.d), x.vt + ' ' + x.no, x.party, inr(x.amt)])].slice(0, 500) } });
      } } } catch (e) { console.warn('data checks', e); }
    return out;
  }
  function toolsUsed(a, c) {
    const L = [];
    for (const k of programmeOf(a)) {
      if (k === 'chk') continue;
      let f; try { f = _withAudit(a, () => procFacts(a, c, k)); } catch (e) { continue; }
      const st = pStatus(k, c, a); if (!st || st.st === 'todo' || st.st === 'opt' || st.st === 'na') continue;
      const ev = (() => { try { return evOfProc(a, c, k); } catch (e) { return []; } })(), obs = (() => { try { return obsOfProc(a, k, obsOfReport([a])); } catch (e) { return []; } })();
      const raised = f.problems.filter(q => obs.some(o => sameT(q.t, o.title))).length, expl = (sia(a).expl || {})[k] || '';
      L.push({ k, name: f.name, purpose: PR[k]?.why || f.plain || '', inputs: ev.map(e => e.name).slice(0, 6).join('; ') || 'Data imported on the procedure screen', status: st.text || '', flags: f.problems.length, raised, expl,
        open: Math.max(0, f.problems.length - raised - (expl ? f.problems.length - raised : 0)), version: 'Smart Auditing ' + (window.SA_BUILD || document.querySelector('script[src*="ui.js"]')?.src.split('v=')[1] || ''), ref: f.ref || '' });
    }
    return L;
  }

  /* ---------- SIA 280: red flags from the work ---------- */
  const FLAG_RX = /cash|booked as cash|unrecorded|more received than sold|split|round|weekend|holiday|duplicate|same (bank|pan)|related|after (year|period)|without (approval|bill)|override|edit|deleted|reversal|journal|benford|unexplained|not received|suspense|fake|ghost|missing/i;
  function redFlags(a, c) {
    const L = [];
    for (const k of programmeOf(a)) { let f; try { f = _withAudit(a, () => procFacts(a, c, k)); } catch (e) { continue; } for (const q of f.problems) if (q.r === 'H' || FLAG_RX.test(q.t)) L.push({ src: f.name, t: q.t, r: q.r, amt: q.amt || 0 }); }
    for (const o of S.observations.filter(o => o.auditId === a.id)) if (o.rating === 'H' || FLAG_RX.test(o.title)) L.push({ src: 'Observation', t: o.title, r: o.rating, amt: +o.amount || 0 });
    for (const k of dataChecks(a, c)) if (k.flag && k.fail) L.push({ src: 'Data check', t: k.src.replace('Day Book: ', '') + ': ' + k.ex[0], r: k.flag, amt: 0 });
    return L;
  }

  /* ---------- conformance, worked out from the file ---------- */
  function conformance(a, c) {
    const s = sia(a), L = s.letter || {}, fw = firstWork(a), ev = auditEvidence(a), obs = S.observations.filter(o => o.auditId === a.id), C2 = s.comms || [];
    const tested = a.items.filter(i => i.r).length, exNoNote = a.items.filter(i => i.r === 'ex' && !i.n && !ev.some(e => e.item === a.items.indexOf(i))).length;
    const tools = toolsUsed(a, c), checks = dataChecks(a, c), biz = typeof bizOf === 'function' ? bizOf(c) : null, flags = redFlags(a, c), open = typeof openNotes === 'function' ? openNotes(a).length : 0;
    const fwEnd = L.fwTo || (C2.find(x => x.type === 'Exit meeting')?.d) || a.due || '', issued = (C2.find(x => x.type === 'Final report issued')?.d) || '';
    const R = {};
    R['QSIA 1'] = ['firm', 'Quality of the firm\'s internal audit practice: assessed at firm level, not on each audit.'];
    R['QSIA 2'] = ['firm', 'Peer review / third-party assessment of the firm.'];
    R['SIA 110'] = L.indep ? ['met', 'Independence and objectivity confirmed in the engagement terms' + (L.indepBy ? ' by ' + L.indepBy : '') + '.'] : ['open', 'Confirm independence and objectivity of the team (engagement terms).'];
    R['SIA 120'] = !L.signed ? ['open', 'No signed engagement letter recorded. Draft it below and record the date it was signed.'] : fw && L.signed > fw ? ['part', 'Letter signed on ' + fmtD(L.signed) + ', after work began on ' + fmtD(fw) + '. SIA 120 needs it in place before work begins.'] : ['met', 'Engagement letter signed on ' + fmtD(L.signed) + (L.approver ? ' by ' + L.approver : '') + (fw ? ', before work began (' + fmtD(fw) + ')' : '') + '.'];
    R['SIA 130'] = ['firm', 'Managing the internal audit function: the firm\'s methodology, people and plan.'];
    R['SIA 140'] = a.items.length ? (tested >= a.items.length * 0.8 ? ['met', tested + ' of ' + a.items.length + ' controls tested for design and operation.'] : tested ? ['part', 'Only ' + tested + ' of ' + a.items.length + ' controls tested so far.'] : ['open', 'No control tested yet.']) : ['open', 'No checklist.'];
    R['SIA 150'] = (c.risks || []).length || (a.rcm && Object.keys(a.rcm).length) ? ['met', 'Risks of the area identified (' + ((c.risks || []).length || Object.keys(a.rcm).length) + ') and linked to the controls tested.'] : ['part', 'Record the risks of the area (client › Audit plan, or the risk & control matrix).'];
    R['SIA 160'] = programmeOf(a).some(k => ['gst', 'tds', 'gsttds', 'stat', 'pay'].includes(k)) ? (['gst', 'tds', 'stat'].some(k => programmeOf(a).includes(k) && ['done', 'doing'].includes(pStatus(k, c, a)?.st)) ? ['met', 'Compliance with GST, TDS and other laws tested in the programme.'] : ['part', 'Compliance procedures are in the programme but not done yet.']) : ['part', 'No compliance procedure in this audit; record which laws apply and how they are covered.'];
    R['SIA 210'] = s.entity?.done ? ['met', 'Knowledge of the entity documented on ' + fmtD(s.entity.done) + '.'] : biz ? ['part', 'The business was read from the books (' + (biz.label || biz.biz) + '); complete and confirm the memo.'] : ['open', 'Import the Day Book or write the knowledge-of-the-entity memo.'];
    R['SIA 220'] = a.period && a.due && programmeOf(a).length > 1 ? ['met', 'Programme of ' + programmeOf(a).length + ' procedures, period ' + a.period + ', fieldwork due ' + fmtD(a.due) + '.'] : ['part', 'Set the period, the fieldwork date and the programme.'];
    R['SIA 230'] = !tested ? ['open', 'No evidence recorded yet.'] : !ev.length ? ['part', 'Steps tested with working notes, but no evidence file is on the audit (copies of documents, workings, confirmations).'] : exNoNote ? ['part', exNoNote + ' exception' + (exNoNote === 1 ? '' : 's') + ' without a working note or evidence file.'] : ['met', ev.length + ' evidence file' + (ev.length === 1 ? '' : 's') + '; every exception has a note or evidence.'];
    const failed = checks.filter(x => x.fail && !/^Day Book: /.test(x.src)), irreg = checks.filter(x => x.fail && /^Day Book: /.test(x.src)), openT = tools.filter(t => t.open > 0);
    R['SIA 240'] = !tools.length && !checks.length ? ['na', 'No data tool relied on in this audit.'] : failed.length ? ['part', failed.length + ' data check' + (failed.length === 1 ? '' : 's') + ' failed (' + failed.map(x => x.src).join(', ') + '): the data must be corrected or the limitation stated.'] : openT.length ? ['part', openT.length + ' tool' + (openT.length === 1 ? '' : 's') + ' flagged anomalies not yet raised or explained (' + openT.map(t => t.name).join(', ') + ').'] : ['met', (tools.length ? tools.length + ' tool' + (tools.length === 1 ? '' : 's') + ' recorded with inputs and outputs; ' : '') + (checks.length ? checks.length + ' data check' + (checks.length === 1 ? '' : 's') + ' run (' + checks.filter(x => !x.fail && !x.na).length + ' clean, ' + irreg.length + ' with matters to follow up); ' : '') + 'anomalies raised or explained.' + (irreg.length ? ' Irregularity tests found matters to follow up (' + irreg.map(x => x.src.replace('Day Book: ', '')).join(', ') + '): see SIA 280.' : '')];
    R['SIA 250'] = a.prepBy ? ['met', 'Working papers prepared and signed by ' + whoS(a.prepBy) + ' on ' + fmtD(a.prepAt) + '.'] : ['open', 'Sign the working papers as preparer (Sign-off).'];
    R['SIA 260'] = a.revBy && !open ? (a.revBy === a.prepBy ? ['part', 'Reviewed by the preparer: the review must be by another person.'] : ['met', 'Reviewed by ' + whoS(a.revBy) + ' on ' + fmtD(a.revAt) + '; no open review notes.']) : a.revBy ? ['part', open + ' review note' + (open === 1 ? '' : 's') + ' still open.'] : ['open', 'Not yet reviewed.' + (open ? ' ' + open + ' open review notes.' : '')];
    R['SIA 270'] = s.expert?.used ? (s.expert.name && s.expert.eval ? ['met', 'Expert ' + s.expert.name + ' used; competence and work evaluated.'] : ['part', 'Record the expert, the terms and the evaluation of their work.']) : ['na', 'No expert or third party used.'];
    R['SIA 280'] = s.fraud?.done ? ['met', 'Fraud risk considered on ' + fmtD(s.fraud.done) + (flags.length ? '; ' + flags.length + ' red flag' + (flags.length === 1 ? '' : 's') + ' assessed.' : '.')] : flags.length ? ['open', flags.length + ' red flag' + (flags.length === 1 ? '' : 's') + ' in the work; record the fraud risk consideration and conclusion.'] : ['part', 'Record the fraud risk consideration and conclusion.'];
    const hasOpen = C2.some(x => x.type === 'Opening meeting'), hasExit = C2.some(x => x.type === 'Exit meeting'), resp = obs.filter(o => o.response).length;
    R['SIA 290'] = hasOpen && hasExit && (!obs.length || resp === obs.length) ? ['met', 'Opening and exit meetings held; ' + (obs.length ? 'management responses received for all ' + obs.length + ' observations.' : 'no observations.')] : (C2.length || resp) ? ['part', [!hasOpen && 'no opening meeting recorded', !hasExit && 'no exit meeting recorded', obs.length && resp < obs.length && (obs.length - resp) + ' observation(s) without management response'].filter(Boolean).join('; ') + '.'] : ['open', 'Record the communications with management (opening meeting, exit meeting, draft report, responses).'];
    const due = fwEnd ? addDays(fwEnd, 30) : '';
    R['SIA 310'] = issued ? (due && issued > due ? ['part', 'Report issued on ' + fmtD(issued) + ', more than 30 days after fieldwork ended (' + fmtD(fwEnd) + ').'] : ['met', 'Report issued on ' + fmtD(issued) + (fwEnd ? ', within 30 days of fieldwork (' + fmtD(fwEnd) + ')' : '') + '.']) : ['open', 'Report not yet issued' + (due ? '; due by ' + fmtD(due) + ' (30 days after fieldwork)' : '') + '.'];
    R['SIA 320'] = s.assurance ? ['part', 'Assurance engagement: record the criteria, the level of assurance and the user\'s agreement to the form of report.'] : ['na', 'Not an assurance engagement.'];
    R['SIA 330'] = s.special ? ['part', 'Special purpose report: record the specific objectives and users.'] : ['na', 'Not a special purpose report.'];
    for (const [k, v] of Object.entries(s.over || {})) if (v && v.st && R[k]) R[k] = [v.st, (v.why ? v.why + ' ' : '') + '(set by the auditor)'];
    return { R, tools, checks, flags, fw, fwEnd };
  }
  const whoS = id => typeof who === 'function' ? who(id) : id;

  /* ---------- the tab ---------- */
  function siaTab(a) {
    const c = S.clients.find(x => x.id === a.clientId) || {}, s = sia(a), L = s.letter || {}, X = conformance(a, c), sec = ui.siaSec || '';
    const cnt = k => Object.values(X.R).filter(x => x[0] === k).length, T = draftLetter(a, c), terms = { ...T, ...(L.terms || {}) };
    const card = (k, title, body) => `<div class="panel" id="sia-${k}" style="margin-top:14px"><h3 style="margin:0 0 8px">${title}</h3>${body}</div>`;
    const inp = (path, v, ph, type) => `<input ${type ? `type="${type}"` : ''} data-sia="${path}" value="${esc(v || '')}" placeholder="${esc(ph || '')}" style="min-height:32px">`;
    const ta = (path, v, ph, rows) => `<textarea data-sia="${path}" rows="${rows || 3}" placeholder="${esc(ph || '')}" style="width:100%">${esc(v || '')}</textarea>`;
    const biz = typeof bizOf === 'function' ? bizOf(c) : null, E = s.entity || {};
    const conf = `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div class="kpi good"><b>${cnt('met')}</b><span>Met</span></div><div class="kpi"><b>${cnt('part')}</b><span>Partly met</span></div><div class="kpi"><b>${cnt('open')}</b><span>Not yet</span></div><div class="kpi"><b>${cnt('na') + cnt('firm')}</b><span>Not applicable / firm level</span></div></div>
      <div class="scroll" style="margin-top:10px"><table><thead><tr><th>Standard</th><th>Status</th><th>What the file shows</th><th>Set by the auditor</th></tr></thead><tbody>${SIAS.map(([k, n]) => { const [st, why] = X.R[k] || ['open', '']; const o = (s.over || {})[k] || {};
        return `<tr><td><b>${k}</b><div class="small muted">${esc(n)}</div></td><td><span class="tag ${ST[st][0]}">${ST[st][1]}</span></td><td class="small">${esc(why)}</td><td><select data-siaover="${k}" style="width:auto;min-height:28px"><option value="">Worked out</option>${Object.entries(ST).map(([v, [, l]]) => `<option value="${v}" ${o.st === v ? 'selected' : ''}>${l}</option>`).join('')}</select>${o.st ? `<input data-siaoverwhy="${k}" value="${esc(o.why || '')}" placeholder="Reason" style="min-height:28px;margin-top:4px">` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <p class="small muted" style="margin:8px 0 0">ICAI Standards on Internal Audit, compendium of February 2026, applicable from 1 April 2026 (recommendatory until ICAI makes them mandatory). The status is worked out from the audit file each time; set it yourself only with a reason.</p>`;
    const letter = `<div class="row small muted" style="margin:-4px 0 10px">A signed letter must be in place before work begins (SIA 120). ${X.fw ? 'Work on this audit began on <b>' + fmtD(X.fw) + '</b>.' : ''}</div>
      <div class="grid2"><label class="f">Addressed to${inp('letter.addressee', L.addressee, c.reportTo || 'Board of Directors')}</label><label class="f">Engagement partner${inp('letter.partner', L.partner, 'Name, membership no.')}</label>
      <label class="f">Approved by (entity)${inp('letter.approver', L.approver, 'Name and designation')}</label><label class="f">Approving authority${inp('letter.authority', L.authority, 'Board / Audit Committee / per delegation of powers')}</label>
      <label class="f">Fieldwork from${inp('letter.fwFrom', L.fwFrom, '', 'date')}</label><label class="f">Fieldwork to${inp('letter.fwTo', L.fwTo || a.due, '', 'date')}</label>
      <label class="f">Letter date${inp('letter.date', L.date, '', 'date')}</label><label class="f">Signed and returned on${inp('letter.signed', L.signed, '', 'date')}</label></div>
      <label class="small row" style="gap:6px;margin:8px 0"><input type="checkbox" data-siachk="letter.indep" ${L.indep ? 'checked' : ''} style="width:16px;min-height:16px">The team is independent of the entity and has no conflict of interest (SIA 110)</label>
      <label class="f">Deliverables (one a line)${ta('letter.deliv', L.deliv, 'Internal audit report with observations, ratings and management action plan', 2)}</label>
      <details style="margin-top:8px"><summary class="small" style="cursor:pointer"><b>The ten terms</b> (drafted from the client and the audit; change any)</summary>${LETTER.map(([k, h], i) => `<label class="f" style="margin-top:8px">${i + 1}. ${esc(h)}${ta('letter.terms.' + k, terms[k], '', 3)}</label>`).join('')}</details>
      <div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-act="siaLetter">${ic('report')}Open the letter to print / sign</button>${L.fwTo || a.due ? `<span class="small muted">Report due by <b>${fmtD(addDays(L.fwTo || a.due, 30))}</b> (30 days after fieldwork)</span>` : ''}</div>`;
    const entity = `${biz ? `<div class="small" style="margin-bottom:8px;padding:8px 10px;background:var(--panel2,#f4f6fa);border-radius:8px"><b>From the books:</b> ${esc(biz.label || biz.biz)} · ${esc(biz.story || biz.plain || '')}${biz.behaviour?.sales ? ' · ' + biz.behaviour.counter + ' of ' + biz.behaviour.sales + ' sales collected at the counter' : ''}${biz.gst ? ' · GST registered' : ''}${biz.tds ? ' · deducts TDS' : ''}${biz.employees ? ' · about ' + biz.employees + ' employee' + (biz.employees === 1 ? '' : 's') : ''}</div>` : '<p class="small muted">Import the Day Book (Programme tab) and the business is read from it.</p>'}
      <div class="grid2">${[['nature', 'Nature of business, products and customers', biz?.story || ''], ['owners', 'Ownership, governance and key people', ''], ['laws', 'Laws and regulations that apply', [biz?.gst && 'GST', biz?.tds && 'Income-tax TDS', biz?.employees && 'PF / ESI / payroll laws', c.type === 'private' && 'Companies Act 2013'].filter(Boolean).join(', ')], ['systems', 'Accounting and IT systems', c.system || 'Tally'], ['risks', 'Key risks of the area', (c.risks || []).map(r => r.t || r).slice(0, 6).join('; ')], ['related', 'Related parties and group', '']].map(([k, l, d]) => `<label class="f">${l}${ta('entity.' + k, E[k] ?? d, '', 2)}</label>`).join('')}</div>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn ${E.done ? 'ghost' : ''}" data-act="siaDone" data-v="entity">${E.done ? 'Confirmed on ' + fmtD(E.done) + ' · confirm again' : 'Confirm the memo'}</button></div>`;
    const tools = `<p class="small muted" style="margin:-4px 0 8px">Every data tool the audit relied on, what went in, what came out and what was done with what it flagged; and checks of the data itself (SIA 240).</p>
      <div class="scroll"><table><thead><tr><th>Tool / procedure</th><th>Inputs</th><th>Result</th><th class="num">Flagged</th><th class="num">Raised as observations</th><th>Anomalies not raised: why</th></tr></thead><tbody>${X.tools.map(t => `<tr><td><b>${esc(t.name)}</b><div class="small muted">${esc(t.version)}</div></td><td class="small">${esc(t.inputs)}</td><td class="small">${esc(t.status)}</td><td class="num">${t.flags}</td><td class="num">${t.raised}</td><td>${t.flags > t.raised ? `<input data-sia="expl.${t.k}" value="${esc(t.expl)}" placeholder="Investigated: e.g. timing, explained by management, below materiality" style="min-height:30px;min-width:16em">` : '<span class="small muted">—</span>'}</td></tr>`).join('') || '<tr><td colspan="6" class="muted small">No data tool used yet.</td></tr>'}</tbody></table></div>
      <h4 style="margin:12px 0 6px">Checks of the data (completeness and accuracy)</h4>
      <div class="scroll"><table><thead><tr><th>Data</th><th>Check</th><th>Period covered</th><th class="num">Lines checked</th><th>Result</th></tr></thead><tbody>${X.checks.map(k => `<tr><td>${esc(k.src)}</td><td class="small">${esc(k.what)}</td><td class="small">${esc(k.range || '')}</td><td class="num">${(k.n || 0).toLocaleString('en-IN')}</td><td>${k.na ? `<span class="tag n">Not possible</span><div class="small muted">${esc(k.ex.join(' · '))}</div>` : k.fail ? `<span class="tag r">${k.fail} found</span><div class="small muted">${esc(k.ex.join(' · '))}</div>` : k.warn ? `<span class="tag y">Look at</span><div class="small muted">${esc(k.ex.join(' · '))}</div>` : `<span class="tag g">Passed</span>${k.ex.length && k.detail ? `<div class="small muted">${esc(k.ex.join(' · '))}</div>` : ''}`}${k.detail && k.detail.rows.length ? `<details style="margin-top:4px"><summary class="small" style="cursor:pointer">Show ${k.detail.rows.length}</summary><div class="scroll" style="max-height:300px"><table><thead><tr>${k.detail.h.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${k.detail.rows.slice(0, 300).map(r => `<tr>${r.map(x => `<td class="small">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="muted small">No bank statement or Day Book on this client yet.</td></tr>'}</tbody></table></div>
      <label class="f" style="margin-top:10px">Limitations of the data or tools that affect the conclusions${ta('toolsLimit', s.toolsLimit, 'e.g. bank statement for April missing; Day Book exported without narration', 2)}</label>`;
    const fr = s.fraud || {};
    const fraud = `<p class="small muted" style="margin:-4px 0 8px">Red flags from the work so far (high-rated findings and patterns that can point to irregularities):</p>
      ${X.flags.length ? `<ul class="small" style="margin:0 0 10px 18px">${X.flags.slice(0, 15).map(f => `<li><span class="tag ${f.r === 'H' ? 'r' : f.r === 'M' ? 'y' : 'n'}">${f.r || '–'}</span> ${esc(f.t)} <span class="muted">· ${esc(f.src)}${f.amt ? ' · ' + inr(Math.round(f.amt)) : ''}</span></li>`).join('')}</ul>` : '<p class="small">No red flag in the work so far.</p>'}
      <div class="grid2">${FRAUD.map(([k, l]) => `<label class="small row" style="gap:6px;align-items:flex-start"><input type="checkbox" data-siachk="fraud.${k}" ${fr[k] ? 'checked' : ''} style="width:16px;min-height:16px;margin-top:2px"><span>${esc(l)}</span></label>`).join('')}</div>
      <label class="f" style="margin-top:8px">Procedures performed in response, and conclusion${ta('fraud.concl', fr.concl, 'e.g. Discussed with the MD; tested journal entries posted after hours; no indication of fraud beyond the matters reported', 3)}</label>
      <label class="small row" style="gap:6px;margin-top:6px"><input type="checkbox" data-siachk="fraud.report" ${fr.report ? 'checked' : ''} style="width:16px;min-height:16px">A suspected irregularity has been reported to those charged with governance</label>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn ${fr.done ? 'ghost' : ''}" data-act="siaDone" data-v="fraud">${fr.done ? 'Concluded on ' + fmtD(fr.done) + ' · conclude again' : 'Record the conclusion'}</button></div>`;
    const C2 = s.comms || [];
    const comms = `<div class="scroll"><table><thead><tr><th>Date</th><th>Type</th><th>With</th><th>Matters</th><th></th></tr></thead><tbody>${C2.map((x, i) => `<tr><td>${fmtD(x.d)}</td><td>${esc(x.type)}</td><td class="small">${esc(x.with || '')}</td><td class="small">${esc(x.notes || '')}</td><td><button class="btn ghost sm" data-act="siaCommDel" data-v="${i}">Remove</button></td></tr>`).join('') || '<tr><td colspan="5" class="small muted">Nothing recorded yet.</td></tr>'}</tbody></table></div>
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:flex-end"><label class="f" style="flex:0 0 10em">Date<input type="date" id="siaCd" value="${today()}" style="min-height:32px"></label><label class="f" style="flex:0 0 16em">Type<select id="siaCt" style="min-height:32px">${COMM.map(t => `<option>${t}</option>`).join('')}</select></label><label class="f" style="flex:1 1 12em">With<input id="siaCw" placeholder="Names and roles" style="min-height:32px"></label><label class="f" style="flex:2 1 18em">Matters discussed / sent<input id="siaCn" style="min-height:32px"></label><button class="btn" data-act="siaComm">${ic('plus')}Add</button></div>`;
    const ex = s.expert || {};
    const expert = `<label class="small row" style="gap:6px"><input type="checkbox" data-siachk="expert.used" ${ex.used ? 'checked' : ''} style="width:16px;min-height:16px">An expert or third party was used (valuer, IT specialist, lawyer, stock taker)</label>${ex.used ? `<div class="grid2" style="margin-top:8px"><label class="f">Expert and field${inp('expert.name', ex.name, 'Name, qualification')}</label><label class="f">Terms of engagement${inp('expert.terms', ex.terms, 'Scope, independence, access')}</label></div><label class="f">Evaluation of their competence, objectivity and work${ta('expert.eval', ex.eval, '', 2)}</label>` : ''}
      <div class="row" style="gap:16px;margin-top:8px"><label class="small row" style="gap:6px"><input type="checkbox" data-siachk="assurance" ${s.assurance ? 'checked' : ''} style="width:16px;min-height:16px">Assurance engagement (SIA 320)</label><label class="small row" style="gap:6px"><input type="checkbox" data-siachk="special" ${s.special ? 'checked' : ''} style="width:16px;min-height:16px">Special purpose report (SIA 330)</label></div>`;
    const nav = [['conf', 'Conformance'], ['letter', 'SIA 120 Engagement terms'], ['entity', 'SIA 210 The entity'], ['tools', 'SIA 240 Tools and data'], ['fraud', 'SIA 280 Fraud'], ['comms', 'SIA 290 Communications'], ['expert', 'SIA 270 / 320 / 330']];
    const cur = sec || 'conf';
    const body = { conf: card('conf', 'Conformance with the Standards on Internal Audit', conf), letter: card('letter', 'SIA 120 · Terms of internal audit engagement', letter), entity: card('entity', 'SIA 210 · Knowledge of the entity and its environment', entity), tools: card('tools', 'SIA 240 · Use of tools', tools), fraud: card('fraud', 'SIA 280 · Irregularities and fraud', fraud), comms: card('comms', 'SIA 290 · Communication with management and those charged with governance', comms), expert: card('expert', 'SIA 270 Experts · SIA 320 Assurance · SIA 330 Special purpose', expert) }[cur];
    return `<div class="row" style="gap:6px;flex-wrap:wrap">${nav.map(([k, l]) => `<button class="chip" data-act="siaSec" data-v="${k}" style="${cur === k ? 'border-color:var(--acc);color:var(--acc-ink);font-weight:700' : ''}">${esc(l)}${k === 'conf' ? ` <span class="tag ${cnt('open') ? 'r' : cnt('part') ? 'y' : 'g'}" style="margin-left:4px">${cnt('met')}/${SIAS.length - cnt('na') - cnt('firm')}</span>` : ''}</button>`).join('')}</div>${body}`;
  }

  /* ---------- saving ---------- */
  const setPath = (o, path, v) => { const k = path.split('.'), r = { ...o }; let x = r; for (let i = 0; i < k.length - 1; i++) { x[k[i]] = { ...(x[k[i]] || {}) }; x = x[k[i]]; } x[k[k.length - 1]] = v; return r; };
  document.addEventListener('change', e => {
    const t = e.target, ds = t.dataset; if (!(ds.sia || ds.siachk || ds.siaover || ds.siaoverwhy)) return; const a = A(); if (!a) return;
    if (ds.siaover) { const over = { ...(sia(a).over || {}) }; if (t.value) over[ds.siaover] = { ...(over[ds.siaover] || {}), st: t.value }; else delete over[ds.siaover]; save(a, { over }); return render(); }
    if (ds.siaoverwhy) { const over = { ...(sia(a).over || {}) }; over[ds.siaoverwhy] = { ...(over[ds.siaoverwhy] || {}), why: t.value }; save(a, { over }); return; }
    const path = ds.sia || ds.siachk, v = ds.siachk ? t.checked : t.value; const S2 = setPath(sia(a), path, v);
    put('audits', a.id, { ...a, sia: S2 }); if (ds.siachk) render();
  });
  Object.assign(ACT, {
    siaSec: t => { ui.siaSec = t.dataset.v; render(); },
    siaDone: t => { const a = A(), k = t.dataset.v; save(a, { [k]: { ...(sia(a)[k] || {}), done: today() } }); toast('Recorded'); render(); },
    siaComm: () => { const a = A(), d = document.getElementById('siaCd').value, type = document.getElementById('siaCt').value; if (!d) return toast('Enter the date'); save(a, { comms: [...(sia(a).comms || []), { d, type, with: document.getElementById('siaCw').value, notes: document.getElementById('siaCn').value }].sort((x, y) => x.d.localeCompare(y.d)) }); render(); },
    siaCommDel: t => { const a = A(), L = [...(sia(a).comms || [])]; L.splice(+t.dataset.v, 1); save(a, { comms: L }); render(); },
    siaLetter: () => { const a = A(), c = S.clients.find(x => x.id === a.clientId) || {}, w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to open the letter'); w.document.write(letterHtml(a, c, sia(a).letter || {})); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 400); }
  });
  window.siaTab = siaTab; window.siaConformance = conformance; window.SIA_LIST = SIAS; window.SIA_ST = ST;
})();
