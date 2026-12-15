/* Smart Auditing — the internal audit report workbook, house template (29 Nov 2026).
   Owner: "we need a amazing excel report so research about various audit excel report and build our very own audit report template
   it should not be like a AI ... it should be professional".
   Structure follows the IIA Practice Guide "Audit Reports" and ICAI's Standards on Internal Audit, compendium of February 2026
   (applicable from 1 April 2026): SIA 310 Presentation and Communication of Internal Audit Report, SIA 290 Communication with
   Management and Those Charged with Governance, SIA 260 Review and Supervision, SIA 250 Documentation, SIA 230 Evidence:
   Cover with document control and distribution · Contents · 1 Executive summary (background, overall assessment, observations by
   area and rating, key observations, areas operating satisfactorily) · 2 Scope and approach (objectives, scope, procedures,
   information relied on, inherent limitations) · 3 Detailed observations (condition, criteria, root cause, risk and implication,
   impact, recommendation, management response, owner, target date, status) · 4 Management action plan (tracker with status list) ·
   5 Working papers, one per procedure (header with preparer and reviewer, objective, results, exceptions, conclusion) with their
   detail schedules · Annexures: rating definitions, documents and data sources, evidence index, glossary.
   House style: Excel's own palette (navy text, light blue table heads, Excel's red / amber / green rating cells), Calibri Light
   headings, hairline rules, totals ruled like accounts (single over, double under, live SUM formulas), A4 with print titles,
   "Strictly private and confidential" header and page x of y footer; nothing loud. Writer: xlpro.js (IAX). */
(function () {
  const C = { ink: '211F1C', sub: '5B564E', mute: '8A847A', navy: '211F1C', blue: '1F5C3F', sky: 'C5D6CA', hair: 'D5DCD7', grid: '7F8F85', head: '1F5C3F', label: 'E2EFDA', band: 'E2EFDA', zebra: 'F6FAF3', gold: '1F5C3F', white: 'FFFFFF' };
  const BX = (s = 'thin') => ({ t: [s, C.grid], b: [s, C.grid], l: [s, C.grid], r: [s, C.grid] });
  const IN0 = '[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0', IN2 = '[>=10000000]##\\,##\\,##\\,##0.00;[>=100000]##\\,##\\,##0.00;##,##0.00', NEG0 = '#,##0;(#,##0)', NEG2 = '#,##0.00;(#,##0.00)', DT = 'dd-mmm-yyyy';
  const RT = { H: ['High', 'F2DDD7', '8E2F20'], M: ['Medium', 'F4E8CC', '7D5A10'], L: ['Low', 'E1EAE0', '3F6247'] };
  const OPN = { 'Satisfactory': ['E1EAE0', '3F6247'], 'Needs improvement': ['F4E8CC', '7D5A10'], 'Unsatisfactory': ['F2DDD7', '8E2F20'] };
  const ST = {
    kick: { font: { b: true, sz: 8, c: C.mute } }, h1: { font: { name: 'Cambria', sz: 20, c: C.navy }, al: { v: 'bottom' } },
    rule: { border: { b: ['medium', C.navy] } }, ruleT: { border: { b: ['thin', C.hair] } },
    h2: { font: { b: true, sz: 11, c: C.navy }, al: { v: 'bottom' } }, h3: { font: { b: true, sz: 10, c: C.ink }, al: { v: 'bottom' } },
    p: { font: { sz: 10, c: C.ink }, al: { v: 'top', wrap: true } }, note: { font: { i: true, sz: 9, c: C.sub }, al: { v: 'top', wrap: true } },
    th: h => ({ font: { b: true, sz: 9, c: 'FFFFFF' }, fill: C.head, border: BX(), al: { h: h || 'left', v: 'center', wrap: true, indent: h === 'center' ? 0 : 1 } }),
    td: (h, x = {}) => ({ font: { sz: 10, c: C.ink, b: !!x.b }, fill: x.z ? C.zebra : undefined, border: BX(), num: x.num, al: { h: h || 'left', v: 'top', wrap: h !== 'right', indent: h === 'center' ? 0 : 1 } }),
    tot: (h, num) => ({ font: { b: true, sz: 10, c: C.ink }, fill: C.label, border: { t: ['thin', C.grid], b: ['double', C.grid], l: ['thin', C.grid], r: ['thin', C.grid] }, num, al: { h: h || 'left', v: 'center', indent: 1 } }),
    lab: { font: { b: true, sz: 9, c: C.ink }, fill: C.label, border: BX(), al: { v: 'top', wrap: true, indent: 1 } },
    val: x => ({ font: { sz: 10, c: C.ink, b: !!(x && x.b) }, border: BX(), num: x && x.num, al: { v: 'top', wrap: true, indent: 1, h: x && x.h } }),
    pill: (k, sz) => { const r = RT[k]; return r ? { font: { b: true, sz: sz || 9, c: r[2] }, fill: r[1], border: BX(), al: { h: 'center', v: 'center' } } : { font: { sz: 9, c: C.sub }, fill: C.label, border: BX(), al: { h: 'center', v: 'center' } }; },
    op: (o, sz) => { const r = OPN[o] || [C.label, C.sub]; return { font: { b: true, sz: sz || 11, c: r[1] }, fill: r[0], al: { h: 'center', v: 'center', wrap: true } }; },
    link: { font: { sz: 10, c: C.blue, u: true }, border: BX(), al: { v: 'top', indent: 1 } }
  };
  const fmt = v => typeof v === 'number' ? v : v;
  const numSt = (v, base, two) => base.num ? base : { ...base, num: (typeof v === 'number' && v < 0) ? (two ? NEG2 : NEG0) : (two ? IN2 : IN0) };

  /* how many lines a text takes in w Excel width units (Calibri 10) */
  function lines(t, w, sz = 10, bold) {
    const cap = Math.max(4, Math.floor((w - 1.2) * (bold ? 1.05 : 1.17) * 10 / sz)); let n = 0;
    for (const par of String(t ?? '').split('\n')) { let cur = 0, l = 1; for (const word of par.split(/\s+/)) { const k = word.length; if (!k) continue; if (cur === 0) { cur = k; while (cur > cap) { l++; cur -= cap; } } else if (cur + 1 + k <= cap) cur += 1 + k; else { l++; cur = k; while (cur > cap) { l++; cur -= cap; } } } n += l; }
    return n;
  }
  const lh = sz => Math.round(sz * 1.36 * 10) / 10;

  /* ---------- a narrative page on a fixed grid: A margin, B..M content ---------- */
  const GRID = [2, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 8.7, 2];
  const LAST = 13;
  function Page(name, o) {
    const W = o.widths || GRID, last = o.last || LAST, S = IAX.sheet(name, W, { portrait: o.portrait !== false, hf: o.hf, titles: o.titles, firstPlain: o.firstPlain, freeze: o.freeze, zoom: 100, tab: o.tab });
    let r = 1; const spanW = (c1, c2) => W.slice(c1 - 1, c2).reduce((t, x) => t + x, 0);
    const P = {
      S, W, last, get r() { return r; }, set r(v) { r = v; },
      gap(n = 1, h = 8) { for (let i = 0; i < n; i++) { S.height(r, h); r++; } return P; },
      head(kicker, title, logo) {
        S.height(1, 8); r = 2;
        S.height(r, 6);
        r++;
        S.merge(r, 2, r, last, kicker, { font: { b: true, sz: 8, c: C.mute }, al: { v: 'bottom' } }); S.height(r, 18); r++;
        { let tc = 2, rh = 34; if (logo) { const h = 40, w = Math.min(150, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); tc = startCol(W, w + 14); rh = Math.max(34, Math.round(hh * 0.75) + 8);
            S.images.push({ png: logo.png, x: 14, y: Math.round((8 + 6 + 18) * 4 / 3 + (rh * 4 / 3 - hh) / 2), w, h: hh, alt: 'Client logo' }); }
          S.merge(r, tc, r, last, title, { font: { name: 'Cambria', sz: 20, c: C.ink }, al: { v: 'center' } }); S.height(r, rh); r++; }
        for (let c = 2; c <= last; c++) S.style(r, c, { border: { b: ['medium', C.gold] } }); S.height(r, 6); r++;
        r++; return P;
      },
      h2(t) { S.height(r, 10); r++; S.merge(r, 2, r, last, t, { font: { name: 'Cambria', b: true, sz: 12, c: C.ink }, border: { b: ['thin', C.ink] }, al: { v: 'bottom' } }); S.height(r, 22); r++; S.height(r, 6); r++; return P; },
      h3(t) { S.merge(r, 2, r, last, t, ST.h3); S.height(r, 18); r++; return P; },
      para(t, st = ST.p, c1 = 2) { if (!t) return P; const n = lines(t, spanW(c1, last), st.font.sz, st.font.b); S.merge(r, c1, r, last, t, st); S.height(r, Math.max(15, n * lh(st.font.sz) + 3)); r++; return P; },
      bullets(L) { for (const t of L) { S.set(r, 2, '–', { font: { sz: 10, c: C.sub }, al: { h: 'right', v: 'top' } }); P.para(t, ST.p, 3); } return P; },
      kv(L, span = 3) {
        for (const [k, v, x] of L) { const vw = spanW(2 + span, last), n = Math.max(lines(v, vw, 10, x && x.b), lines(k, spanW(2, 1 + span), 9, true));
          S.merge(r, 2, r, 1 + span, k, ST.lab); const vs = x && x.st ? x.st : ST.val(x); const val = typeof v === 'number' ? v : (v == null || v === '' ? '—' : v);
          S.merge(r, 2 + span, r, last, val, typeof val === 'number' ? numSt(val, { ...vs, al: { ...vs.al, h: 'left' } }) : vs); S.height(r, Math.max(17, n * lh(10) + 5)); if (x && x.link) S.link(r, 2 + span, x.link); r++; }
        return P;
      },
      /* cols: [{h, span, k:'t'|'n'|'n2'|'c'|'d'|'r'|'b'|'link', sum}] */
      table(cols, rows, opt = {}) {
        let c = 2; const at = cols.map(k => { const a = c; c += k.span; return [a, c - 1]; }), al = k => /^n/.test(k.k) ? 'right' : /^[cdr]$/.test(k.k) ? 'center' : 'left';
        const hn = Math.max(...cols.map((k, i) => lines(k.h, spanW(at[i][0], at[i][1]), 9, true)));
        cols.forEach((k, i) => S.merge(r, at[i][0], r, at[i][1], k.h, ST.th(al(k))));
        S.height(r, Math.max(20, hn * lh(9) + 6)); const h0 = r; r++;
        if (!rows.length) { S.merge(r, 2, r, at[at.length - 1][1], opt.empty || 'None.', { ...ST.td(), font: { i: true, sz: 10, c: C.sub } }); S.height(r, 18); r++; return P; }
        const r1 = r;
        let zi = 0;
        for (const row of rows) {
          let n = 1; const z = (zi++) % 2 === 1;
          cols.forEach((k, i) => { let v = row[i], st; const w = spanW(at[i][0], at[i][1]);
            if (v && typeof v === 'object' && !v.f && !v.date && v.v !== undefined) { st = v.st; v = v.v; }
            if (k.k === 'r') { st = st || ST.pill(v); v = RT[v] ? RT[v][0] : (v || '—'); }
            else if (k.k === 'd') { st = st || ST.td('center', { num: DT, z }); if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) v = { date: v }; }
            else if (/^n/.test(k.k)) { st = st || numSt(v, ST.td('right', { z }), k.k === 'n2'); }
            else st = st || ST.td(al(k), { b: k.k === 'b', z });
            S.merge(r, at[i][0], r, at[i][1], v ?? '', st);
            if (row.links && row.links[i]) { S.link(r, at[i][0], row.links[i]); S.style(r, at[i][0], ST.link); }
            if (typeof v === 'string') n = Math.max(n, lines(v, w, 10, k.k === 'b')); });
          S.height(r, Math.max(18, n * lh(10) + 6)); r++;
        }
        if (opt.total) { cols.forEach((k, i) => { const [a, b] = at[i]; const v = i === 0 ? opt.total : k.sum ? { f: `SUM(${IAX.ref(r1, a)}:${IAX.ref(r - 1, a)})` } : ''; S.merge(r, a, r, b, v, ST.tot(al(k), k.sum ? IN0 : undefined)); }); S.height(r, 20); r++; }
        return P;
      },
      out() { return S; }
    };
    return P;
  }

  /* first column (from B) that starts to the right of a logo this many pixels wide, so the name can follow the logo on the same line */
  const startCol = (W, px) => { let x = 0, k = 2; while (k < W.length && x < px) { x += Math.trunc(W[k - 1] * 7 + 5); k++; } return k; };

  /* ---------- a data sheet (real columns, filter, frozen head, print titles), landscape ---------- */
  let curLogo = null;
  function DataSheet(name, title, kicker, cols, rows, o = {}) {
    if (!o.logo) o = { ...o, logo: curLogo };
    const W = [2, ...cols.map(k => k.w), 2], S = IAX.sheet(name, W, { portrait: false, hf: o.hf, freeze: { row: 6, col: o.freezeCol || 0 }, titles: '$6:$6', zoom: 100, tab: o.tab });
    S.height(1, 6); const dl = o.logo || null;
    let tc = 2; if (dl) { const h = 34, w = Math.min(130, Math.round(dl.w * h / dl.h)), hh = Math.round(w * dl.h / dl.w); tc = startCol(W, w + 14); S.images.push({ png: dl.png, x: 10, y: Math.round(22 * 4 / 3 + (40 * 4 / 3 - hh) / 2), w, h: hh, alt: 'Client logo' }); }
    S.set(2, 2, kicker, { font: { b: true, sz: 8, c: C.mute }, al: { v: 'bottom' } }); S.height(2, 16);
    S.set(3, tc, title, { font: { name: 'Cambria', sz: 18, c: C.ink }, al: { v: 'center' } }); S.height(3, dl ? 40 : 30);
    for (let c = 2; c <= cols.length + 1; c++) S.style(4, c, { border: { b: ['medium', C.gold] } }); S.height(4, 5);
    if (o.sub) S.set(5, 2, o.sub, { font: { i: true, sz: 9, c: C.sub }, al: { v: 'center' } }); S.height(5, 18);
    const al = k => /^n/.test(k.k) ? 'right' : /^[cdr]$/.test(k.k) ? 'center' : 'left';
    cols.forEach((k, i) => S.set(6, i + 2, k.h, ST.th(al(k)))); S.height(6, Math.max(22, Math.max(...cols.map(k => lines(k.h, k.w, 9, true))) * lh(9) + 6));
    let r = 7;
    if (!rows.length) { S.set(r, 2, o.empty || 'None.', { font: { i: true, sz: 10, c: C.sub } }); r++; }
    let zi = 0;
    for (const row of rows) {
      let n = 1; const z = (zi++) % 2 === 1;
      cols.forEach((k, i) => { let v = row[i], st;
        if (v && typeof v === 'object' && !v.f && !v.date && v.v !== undefined) { st = v.st; v = v.v; }
        if (k.k === 'r') { st = st || ST.pill(v); v = RT[v] ? RT[v][0] : (v || '—'); }
        else if (k.k === 'd') { st = st || ST.td('center', { num: DT, z }); if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) v = { date: v }; }
        else if (/^n/.test(k.k)) st = st || numSt(v, ST.td('right', { z }), k.k === 'n2');
        else st = st || ST.td(al(k), { b: k.k === 'b', z });
        S.set(r, i + 2, v ?? '', st); if (row.links && row.links[i]) { S.link(r, i + 2, row.links[i]); S.style(r, i + 2, ST.link); }
        if (typeof v === 'string' && k.k !== 'n') n = Math.max(n, Math.min(12, lines(v, k.w, 10))); });
      S.height(r, Math.max(17, n * lh(10) + 5)); r++;
    }
    if (o.total && rows.length) { cols.forEach((k, i) => S.set(r, i + 2, i === 0 ? o.total : k.sum ? { f: `SUM(${IAX.ref(7, i + 2)}:${IAX.ref(r - 1, i + 2)})` } : '', ST.tot(al(k), k.sum ? IN0 : undefined))); S.height(r, 20); r++; }
    if (o.list) { const j = cols.findIndex(k => k.h === o.list.col); if (j >= 0 && rows.length) S.list(7, j + 2, 6 + rows.length, j + 2, o.list.values); }
    if (rows.length && o.filter !== false) S.opt.filter = IAX.ref(6, 2) + ':' + IAX.ref(6 + rows.length, cols.length + 1);
    return S;
  }

  /* ---------- the facts ---------- */
  const firmName = () => (typeof ws !== 'undefined' && ws && ws.name) || 'Internal Audit';
  const whoN = id => id ? (typeof who === 'function' ? who(id) : id) : '';
  const fD = d => d ? fmtD(d) : '';
  const OPDEF = { 'Satisfactory': 'Controls are adequately designed and operating effectively. Observations, if any, are minor and do not expose the area to significant risk.', 'Needs improvement': 'Controls are generally in place, but weaknesses in their design or operation were noted that require management\'s attention within a reasonable time.', 'Unsatisfactory': 'Significant weaknesses were noted in the design or operation of controls, exposing the area to an unacceptable level of risk. Immediate management action is required.' };
  const RDEF = { H: ['A significant control weakness or non-compliance that could result in material financial loss, a regulatory breach or reputational damage.', 'Immediate; within 30 days'], M: ['A control weakness that could affect the achievement of the process objectives if not addressed.', 'Within 60 to 90 days'], L: ['A minor weakness, or an opportunity to improve efficiency or good practice.', 'By the next review cycle'] };
  const STATUS = ['Open', 'In progress', 'Implemented', 'Not accepted', 'Closed'];
  const OUTCOME = { ok: 'No exceptions noted', warn: 'Exceptions noted', bad: 'Significant exceptions noted', none: 'Not performed' };

  function collect(audits, opt) {
    audits = audits.filter(Boolean);
    const cl = [...new Set(audits.map(a => a.clientId))].map(id => S.clients.find(x => x.id === id)).filter(Boolean);
    const O = obsOfReport(audits), procs = [], seen = new Set(); let n = 0;
    for (const a of audits) { const c = S.clients.find(x => x.id === a.clientId); if (!c) continue;
      for (const k of (opt.only ? [opt.only] : programmeOf(a))) { const key = k === 'chk' ? a.id + k : c.id + k; if (seen.has(key)) continue; seen.add(key);
        const f = _withAudit(a, () => procFacts(a, c, k)), obs = obsOfProc(a, k, O), ev = evOfProc(a, c, k); if (f.money == null) f.money = 0; f.money += obs.reduce((t, o) => t + (+o.amount || 0), 0);
        procs.push({ a, c, k, f, obs, ev, tone: toneFor(f, obs), wp: 'WP' + (++n) }); } }
    const op = opinionAll(O, procs);
    /* observations: formally raised (IA), then exceptions from data analytics not raised as observations (DA) */
    const areaOf = o => { const p = procs.find(p => p.obs.includes(o)); return p ? p.f.name : (audits.find(a => a.id === o.auditId)?.title || 'General'); };
    const IA = [...O].sort((x, y) => ('HML'.indexOf(x.rating) - 'HML'.indexOf(y.rating)) || ((+y.amount || 0) - (+x.amount || 0))).map((o, i) => ({ ref: 'IA-' + String(i + 1).padStart(2, '0'), r: o.rating, t: o.title, area: areaOf(o), wp: procs.find(p => p.obs.includes(o))?.wp || '',
      cond: o.condition, crit: o.criteria, cause: o.cause, eff: o.effect, rec: o.rec, resp: o.response, owner: o.owner, due: o.due, st: o.status || 'Open', amt: +o.amount || 0 }));
    const DA = []; for (const p of procs) for (const q of p.f.problems) { if (p.obs.some(o => sameT(q.t, o.title))) continue; DA.push({ r: q.r, t: q.t, area: p.f.name, wp: p.wp, cond: q.d, crit: '', cause: '', eff: q.why, rec: q.todo, resp: '', owner: '', due: '', st: 'Open', amt: q.amt ? Math.round(q.amt) : 0 }); }
    DA.sort((x, y) => ('HML'.indexOf(x.r) - 'HML'.indexOf(y.r)) || (y.amt - x.amt)); DA.forEach((d, i) => d.ref = 'DA-' + String(i + 1).padStart(2, '0'));
    const final = audits.length && audits.every(a => ['Reported', 'Closed'].includes(a.stage));
    return { audits, cl, O, procs, op, IA, DA, final };
  }

  const SNX = { pos: 'POS and UPI', ls: 'Ledger scrutiny', settle: 'Sales and purchases' };
  function buildIA(audits, opt = {}) {
    const snm = p => (SNX[p.k] || shortName(p.k, p.a, false)).slice(0, 24);
    const D = collect(audits, opt), { cl, procs, op, IA, DA, final } = D; audits = D.audits;
    const c0 = cl[0] || {}, cname = cl.map(c => c.name).join(', '), periods = [...new Set(audits.map(a => a.period).filter(Boolean))].join(', '), area = audits.map(a => a.title).join('; ');
    const status = final ? 'Final report' : 'Draft for discussion', ver = final ? '1.0' : '0.1 (draft)', date = today(), logo = cl.length === 1 ? (typeof clogoPng === 'function' ? clogoPng(cl[0]) : null) : null; curLogo = logo;
    const hf = { l: 'Strictly private and confidential', r: cname + '  |  Internal audit report', fl: firmName() + '  |  ' + area.slice(0, 60), fr: status + '  |  ' + fmtD(date) };
    const kick = ('Internal audit report  |  ' + cname).toUpperCase();
    const sheets = [], N = { contents: 'Contents', exec: '1 Executive summary', scope: '2 Scope and approach', obs: '3 Detailed observations', plan: '4 Action plan', annA: 'A Rating definitions', annB: 'B Documents', annC: 'C Evidence', annD: 'D Glossary', annE: 'E SIA conformance', annF: 'F Tools and data' };
    const L = n => `'${n.replace(/'/g, "''")}'!A1`;
    const prepBy = audits.map(a => whoN(a.prepBy)).filter(Boolean)[0] || '', prepAt = audits.map(a => a.prepAt).filter(Boolean)[0] || '', revBy = audits.map(a => whoN(a.revBy)).filter(Boolean)[0] || '', revAt = audits.map(a => a.revAt).filter(Boolean)[0] || '';
    const all = [...IA, ...DA], cnt = k => all.filter(x => x.r === k).length;
    const wpSheets = [];   /* [wp, name, detail names] */

    /* ===== Cover ===== */
    {
      const P = Page('Cover', { hf: { ...hf }, firstPlain: true, tab: '1F5C3F' }), S = P.S;
      S.height(1, 10); S.height(2, 8);
      S.merge(3, 2, 3, 13, 'Strictly private and confidential', { font: { b: true, sz: 8, c: C.mute }, al: { h: 'right' } }); S.height(3, 16);
      S.height(4, 6); S.height(5, 6);
      S.height(6, 14);
      S.merge(7, 2, 7, 13, 'Internal audit report', { font: { b: true, sz: 10, c: C.gold }, al: { v: 'bottom' } }); S.height(7, 22);
      { let nc = 2, rh = cname.length > 34 ? 78 : 44;
        if (logo) { const h0 = 64, w = Math.min(170, Math.round(logo.w * h0 / logo.h)), h = Math.round(w * logo.h / logo.w); nc = startCol(P.W, w + 18); rh = Math.max(rh, Math.round(h * 0.75) + 12);
          const above = 10 + 8 + 16 + 6 + 6 + 14 + 22; S.images.push({ png: logo.png, x: 14, y: Math.round(above * 4 / 3 + (rh * 4 / 3 - h) / 2), w, h, alt: 'Client logo' }); }
        S.merge(8, nc, 8, 13, cname, { font: { name: 'Cambria', sz: 28, c: C.ink }, al: { v: 'center', wrap: true } }); S.height(8, rh); }
      for (let c = 2; c <= 13; c++) S.style(9, c, { border: { b: ['medium', C.gold] } }); S.height(9, 6);
      S.merge(10, 2, 10, 13, area, { font: { name: 'Cambria', sz: 14, c: C.sub }, al: { v: 'center', wrap: true } }); S.height(10, area.length > 60 ? 44 : 26);
      S.merge(11, 2, 11, 13, 'Period under review: ' + (periods || '—'), { font: { sz: 11, c: C.ink } }); S.height(11, 20);
      S.height(12, 10);
      S.merge(13, 2, 13, 4, status, { font: { b: true, sz: 10, c: final ? '3F6247' : '7D5A10' }, fill: final ? 'E1EAE0' : 'F4E8CC', border: { t: ['thin', final ? '3F6247' : '7D5A10'], b: ['thin', final ? '3F6247' : '7D5A10'], l: ['thin', final ? '3F6247' : '7D5A10'], r: ['thin', final ? '3F6247' : '7D5A10'] }, al: { h: 'center' } }); S.height(13, 22);
      S.merge(13, 6, 13, 13, 'Issued ' + fmtD(date) + ' by ' + firmName(), { font: { sz: 9, c: C.sub }, al: { v: 'center' } });
      S.height(14, 14); S.height(15, 10);
      P.r = 18; P.h3('Document control');
      P.kv([['Report status', status, { b: true }], ['Version', ver], ['Date of issue', fmtD(date)], ['Prepared by (SIA 250)', prepBy ? prepBy + (prepAt ? ', ' + fD(prepAt) : '') : 'To be signed'], ['Reviewed by (SIA 260)', revBy ? revBy + (revAt ? ', ' + fD(revAt) : '') : 'To be reviewed'], ['Engagement', audits.map(a => a.title + (a.period ? ' (' + a.period + ')' : '')).join('; ')]], 3);
      P.gap(1, 14); P.h3('Distribution');
      P.kv([['For action', c0.owner || 'Process owners of the areas reviewed'], ['For information', c0.distribution || 'Managing Director / Chief Executive Officer; Chief Financial Officer; Audit Committee']], 3);
      P.gap(2, 14);
      P.para('This report has been prepared solely for the management and those charged with governance of ' + cname + ' in connection with the internal audit described in it, in accordance with the Standards on Internal Audit issued by the Institute of Chartered Accountants of India (compendium of February 2026). It should not be shared with any other party, or used for any other purpose, without our written consent.', ST.note);
      P.gap(1, 10); for (let c = 2; c <= 13; c++) S.style(P.r, c, { border: { t: ['thin', C.ink] } }); S.merge(P.r, 2, P.r, 13, firmName(), { font: { b: true, sz: 10, c: C.sub }, al: { v: 'center' } }); S.height(P.r, 22);
      S.opt.hf.first = ''; sheets.push(S);
    }

    /* ===== 1 Executive summary ===== */
    const exec = Page(N.exec, { hf, tab: '1F5C3F' }); exec.head(kick, '1.  Executive summary', logo);
    {
      const P = exec, biz = typeof bizOf === 'function' ? bizOf(c0) : null;
      P.h2('1.1  Background');
      const bg = [cname + (c0.type ? ' is a ' + String(c0.type).replace(/^private$/, 'private limited company').replace(/^llp$/, 'limited liability partnership') : '') + (c0.industry ? ' engaged in ' + String(c0.industry).toLowerCase() : biz?.label ? ' operating in ' + biz.label.toLowerCase() : '') + '.', biz?.story ? biz.story : '', 'We carried out an internal audit of ' + area.toLowerCase() + ' for the period ' + (periods || 'under review') + '. This report sets out our overall assessment, the observations arising from our work and the actions agreed with management.'].filter(Boolean).join(' ');
      P.para(bg);
      P.h2('1.2  Overall assessment');
      { const S = P.S, r = P.r; S.merge(r, 2, r + 1, 4, op, ST.op(op, 12)); S.merge(r, 5, r + 1, 13, OPDEF[op] || '', { ...ST.p, al: { v: 'center', wrap: true, indent: 1 } }); S.height(r, 22); S.height(r + 1, 22); P.r = r + 2; P.gap(1, 8); }
      { const S = P.S, r = P.r, T = [['High', cnt('H'), 'B5483A', 'FFFFFF'], ['Medium', cnt('M'), 'C58A1B', 'FFFFFF'], ['Low', cnt('L'), '4E7A5A', 'FFFFFF'], ['Total observations', all.length, C.navy, 'FFFFFF']];
        T.forEach(([l, n, f, c], i) => { const c1 = 2 + i * 3; S.merge(r, c1, r, c1 + 2, n, { font: { b: true, sz: 22, c }, fill: f, al: { h: 'center', v: 'bottom' } }); S.merge(r + 1, c1, r + 1, c1 + 2, l, { font: { b: true, sz: 9, c }, fill: f, al: { h: 'center', v: 'top' } }); });
        S.height(r, 34); S.height(r + 1, 20); P.r = r + 2; P.gap(1, 10); }
      const money = all.reduce((t, x) => t + (x.amt || 0), 0);
      P.para(`Based on the procedures performed, ${all.length ? `we noted ${all.length} matter${all.length === 1 ? '' : 's'} for management's attention: ${cnt('H')} rated High, ${cnt('M')} Medium and ${cnt('L')} Low` + (money ? `, with a quantified financial impact of ₹${Math.round(money).toLocaleString('en-IN')}` : '') + '.' : 'no reportable matters arose.'} ${IA.length ? IA.length + ' of these have been raised as formal observations (section 3, references IA-); the remainder arose from our analysis of the data (references DA-).' : all.length ? 'All arose from our analysis of the data (references DA-) and are set out in section 3 for management\'s response.' : ''} ${procs.filter(p => p.tone === 'none').length ? procs.filter(p => p.tone === 'none').length + ' planned procedure' + (procs.filter(p => p.tone === 'none').length === 1 ? ' was' : 's were') + ' not performed and ' + (procs.filter(p => p.tone === 'none').length === 1 ? 'is' : 'are') + ' excluded from this assessment.' : ''}`.replace(/\s+/g, ' ').trim());
      P.h2('1.3  Summary of observations by area');
      const areas = [...new Set(all.map(x => x.area))];
      P.table([{ h: 'Area reviewed', span: 6 }, { h: 'High', span: 1, k: 'n', sum: 1 }, { h: 'Medium', span: 1, k: 'n', sum: 1 }, { h: 'Low', span: 1, k: 'n', sum: 1 }, { h: 'Total', span: 1, k: 'n', sum: 1 }, { h: 'Impact (₹)', span: 2, k: 'n', sum: 1 }],
        areas.map(ar => { const L2 = all.filter(x => x.area === ar); return [ar, L2.filter(x => x.r === 'H').length, L2.filter(x => x.r === 'M').length, L2.filter(x => x.r === 'L').length, L2.length, Math.round(L2.reduce((t, x) => t + (x.amt || 0), 0))]; }), { total: 'Total', empty: 'No observations.' });
      const key = all.filter(x => x.r !== 'L').slice(0, 10);
      P.h2('1.4  Key observations');
      if (key.length) P.table([{ h: 'Ref.', span: 1, k: 'c' }, { h: 'Observation', span: 6, k: 'b' }, { h: 'Rating', span: 1, k: 'r' }, { h: 'Impact (₹)', span: 2, k: 'n' }, { h: 'Target date', span: 2, k: 'd' }],
        key.map(x => Object.assign([x.ref, x.t, x.r, x.amt || '', x.due || ''], { links: [L(N.obs)] })));
      else P.para('No observation was rated High or Medium.');
      const good = procs.filter(p => p.tone === 'ok');
      P.h2('1.5  Areas where controls operated satisfactorily');
      if (good.length) P.bullets(good.map(p => p.f.name + ': ' + (p.f.stText || 'no exceptions noted') + '.'));
      else P.para('None of the procedures performed was free of exceptions.');
      P.h2('1.6  Acknowledgement');
      P.para('We thank the management and staff of ' + cname + ' for the information and co-operation extended to us during the review.');
    }

    /* ===== 2 Scope and approach ===== */
    const scope = Page(N.scope, { hf, tab: '4A5A6A' }); scope.head(kick, '2.  Scope and approach', logo);
    {
      const P = scope;
      P.h2('2.1  Objectives');
      P.bullets(audits.map(a => 'To evaluate the design and operating effectiveness of the internal controls over ' + a.title.toLowerCase() + ', and compliance with applicable laws and the entity\'s policies, for ' + (a.period || 'the period under review') + '.'));
      P.h2('2.2  Scope');
      const cov = [...new Set(audits.flatMap(a => (UNI[a.t]?.covers || [])))];
      P.kv([['Entity', cname], ['Areas', area], ['Period', periods || '—'], ...(cov.length ? [['Matters covered', cov.join('; ')]] : []), ['Accounting system', c0.system || 'Tally']], 3);
      P.h2('2.3  Procedures performed');
      P.table([{ h: 'W/P', span: 1, k: 'c' }, { h: 'Procedure', span: 4, k: 'b' }, { h: 'Reference', span: 3 }, { h: 'Outcome', span: 4 }],
        procs.map(p => Object.assign([p.wp, p.f.name, p.f.ref || '', OUTCOME[p.tone] + (p.f.problems.length + p.obs.length ? ' (' + (p.f.problems.length + p.obs.length) + ')' : '')], { links: [L(p.wp + ' ' + snm(p))] })), { empty: 'No procedure was performed.' });
      P.h2('2.4  Approach');
      P.para('We obtained an understanding of the processes through discussion with the process owners and a review of the records; identified the key risks and the controls over them; tested the controls and the underlying transactions, on a sample basis or, where data was available in electronic form, for the whole population using data analysis; and discussed our observations with management before finalising this report. The working papers supporting each procedure are in section 5 of this workbook.');
      P.h2('2.5  Inherent limitations');
      P.para('Our work was performed on a test basis and relied on the information and explanations provided by management. It was not designed to detect every weakness in internal control or every instance of fraud or error, and it does not constitute an audit of the financial statements. Controls effective during the period may become inadequate because of changes in conditions; projections of our assessment to future periods are subject to that risk.', ST.p);
    }

    /* ===== 3 Detailed observations ===== */
    const obsP = Page(N.obs, { hf, tab: 'B5483A' }); obsP.head(kick, '3.  Detailed observations', logo);
    {
      const P = obsP, S = P.S;
      P.para('Observations are presented in order of rating. Ratings are defined in Annexure A. References IA- are observations raised during the audit; references DA- are exceptions identified from our analysis of the entity\'s data, for management\'s response.', ST.note);
      if (!all.length) P.para('No reportable observations arose from the procedures performed.');
      for (const x of all) {
        P.gap(1, 10);
        const dark = { H: 'B5483A', M: 'C58A1B', L: '4E7A5A' }[x.r] || C.navy, light = RT[x.r]?.[1] || C.band, r = P.r;
        S.merge(r, 2, r, 3, x.ref, { font: { b: true, sz: 11, c: C.white }, fill: dark, al: { h: 'center', v: 'center' } });
        S.merge(r, 4, r, 11, x.t, { font: { b: true, sz: 11, c: C.ink }, fill: light, al: { v: 'center', wrap: true, indent: 1 } });
        S.merge(r, 12, r, 13, (RT[x.r]?.[0] || '—').toUpperCase(), { font: { b: true, sz: 9, c: C.white }, fill: dark, al: { h: 'center', v: 'center' } });
        S.height(r, Math.max(22, lines(x.t, 8 * 8.7, 11, true) * lh(11) + 6)); P.r = r + 1; P.gap(1, 4);
        P.kv([['Area', x.area + (x.wp ? '  (working paper ' + x.wp + ')' : '')], ['Observation', x.cond || x.t], ['Criteria', x.crit || '—'], ['Root cause', x.cause || 'To be confirmed with management'], ['Risk and implication', x.eff || '—'], ['Financial impact (₹)', x.amt || 'Not quantified', x.amt ? { h: 'left' } : null], ['Recommendation', x.rec || '—'], ['Management response', x.resp || 'Awaited'], ['Responsibility', x.owner || 'To be agreed'], ['Target date', x.due ? fmtD(x.due) : 'To be agreed'], ['Status', x.st]], 3);
      }
    }

    /* ===== 4 Management action plan ===== */
    const plan = DataSheet(N.plan, '4.  Management action plan', kick,
      [{ h: 'Ref.', w: 8, k: 'c' }, { h: 'Area', w: 20 }, { h: 'Observation', w: 34, k: 'b' }, { h: 'Rating', w: 10, k: 'r' }, { h: 'Recommendation', w: 38 }, { h: 'Management response / agreed action', w: 34 }, { h: 'Responsibility', w: 16 }, { h: 'Target date', w: 12, k: 'd' }, { h: 'Status', w: 12, k: 'c' }, { h: 'Impact (₹)', w: 13, k: 'n', sum: 1 }],
      all.map(x => [x.ref, x.area, x.t, x.r, x.rec || '', x.resp || '', x.owner || '', x.due || '', x.st, x.amt || '']), { hf, tab: 'C58A1B', sub: 'Track each action to closure. Status is a drop-down list; details of each observation are in section 3.', total: 'Total', list: { col: 'Status', values: STATUS }, empty: 'No actions arise from this review.', freezeCol: 1 });

    /* ===== 5 Working papers ===== */
    const wpAll = [];
    for (const p of procs) {
      const nm = p.wp + ' ' + snm(p), P = Page(nm, { hf, tab: { ok: '4E7A5A', warn: 'C58A1B', bad: 'B5483A', none: 'A6A6A6' }[p.tone] }), { f, a, c } = p;
      P.head(kick, '5.' + p.wp.slice(2) + '  ' + f.name, cl.length === 1 ? logo : (typeof clogoPng === 'function' ? clogoPng(c) : null));
      const conc = f.conc || {};
      P.kv([['Client', c.name], ['Period', a.period || '—'], ['Working paper', p.wp + (f.ref ? '  ·  ' + f.ref : '')], ['Prepared by', a.prepBy ? whoN(a.prepBy) + (a.prepAt ? ', ' + fD(a.prepAt) : '') : '—'], ['Reviewed by', a.revBy ? whoN(a.revBy) + (a.revAt ? ', ' + fD(a.revAt) : '') : '—']], 3);
      P.h2('Objective'); P.para(f.plain);
      P.h2('Result');
      P.kv([['Outcome', OUTCOME[p.tone], { st: { ...ST.val({ b: true }), font: { b: true, sz: 10, c: { ok: '006100', warn: '9C5700', bad: '9C0006', none: C.sub }[p.tone] } } }], ['Status', f.stText || '—'], ['Exceptions', f.problems.length + p.obs.length], ...(f.money ? [['Amount involved (₹)', Math.round(f.money), { h: 'left' }]] : []), ['Evidence on file', p.ev.length ? p.ev.length + ' file' + (p.ev.length === 1 ? '' : 's') + ' (Annexure C)' : 'None']], 3);
      if (p.k === 'settle') for (const e of f.extra) { const { W, s, r, AG } = e;
        P.h3(W[0] + ' vs ' + W[2]);
        P.table([{ h: 'Measure', span: 7 }, { h: 'Amount (₹)', span: 3, k: 'n' }, { h: 'Bills', span: 2, k: 'n' }], [[W[0] + ' billed in the period', Math.round(s.sum(s.B)), s.B.length], ['Pending as per Tally (bill-wise)', Math.round(e.tally), ''], ['Less: settled but not adjusted against bills in Tally', Math.round(e.notReal), ''], [{ v: 'Outstanding after adjustment', st: ST.td('left', { b: true }) }, { v: Math.round(e.real), st: numSt(1, ST.td('right', { b: true })) }, ''], [W[2][0].toUpperCase() + W[2].slice(1) + ' not matched to any bill (advances)', Math.round(e.un), '']]);
        const B = ['0–30 days', '31–60 days', '61–90 days', '91–180 days', 'Over 180 days'], tot = [0, 0, 0, 0, 0]; for (const q of Object.values(AG)) q.age.forEach((v, i) => { if (v > 0) tot[i] += v; }); const sum = tot.reduce((x, y) => x + y, 0);
        P.gap(1, 6); P.table([{ h: 'Ageing', span: 6 }, { h: 'Amount (₹)', span: 3, k: 'n', sum: 1 }, { h: '% of total', span: 3, k: 'n2' }], B.map((b, i) => [b, Math.round(tot[i]), sum ? Math.round(tot[i] / sum * 1000) / 10 : 0]), { total: 'Total' }); P.gap(1, 6); }
      if (p.k === 'gst' || p.k === 'tds') { P.h3('Comparisons'); P.table([{ h: 'Comparison', span: 4 }, { h: 'Result', span: 2, k: 'c' }, { h: 'Explanation', span: 4 }, { h: 'Difference (₹)', span: 2, k: 'n' }], f.extra.map(e => e.none ? [RC[e.rk], 'No data', 'Books and returns for these months not yet added.', ''] : [RC[e.rk], { v: e.r.state === 'bad' ? 'Difference' : 'Agreed', st: ST.pill(e.r.state === 'bad' ? 'H' : 'L') }, String(RMEAN[e.rk]?.(e.r) || '').replace(/<[^>]+>/g, ''), Math.round(Math.abs(e.diff || 0))])); }
      if (p.k === 'chk') { P.h2('Audit steps and results'); P.table([{ h: '#', span: 1, k: 'c' }, { h: 'Audit step', span: 6 }, { h: 'Result', span: 2, k: 'c' }, { h: 'Working note', span: 3 }], a.items.map((it, i) => [i + 1, it.q, { v: { ok: 'Satisfactory', ex: 'Exception', na: 'Not applicable' }[it.r] || 'Not tested', st: it.r === 'ok' ? ST.pill('L') : it.r === 'ex' ? ST.pill('H') : ST.pill('') }, it.n || ''])); }
      P.h2('Exceptions noted');
      const ex = [...p.f.problems.map(q => { const d = DA.find(x => x.t === q.t && x.wp === p.wp); return [d ? d.ref : (IA.find(x => sameT(q.t, x.t))?.ref || ''), q.t, q.r, q.amt ? Math.round(q.amt) : '', String(q.d || '').slice(0, 500)]; }), ...p.obs.filter(o => !p.f.problems.some(q => sameT(q.t, o.title))).map(o => [IA.find(x => x.t === o.title)?.ref || '', o.title, o.rating, +o.amount || '', o.condition || ''])];
      P.table([{ h: 'Ref.', span: 1, k: 'c' }, { h: 'Exception', span: 4, k: 'b' }, { h: 'Rating', span: 1, k: 'r' }, { h: 'Amount (₹)', span: 2, k: 'n' }, { h: 'Details', span: 4 }], ex.map(x => Object.assign(x, { links: [x[0] ? L(N.obs) : null] })), { empty: p.tone === 'none' ? 'Procedure not performed.' : 'No exceptions were noted.' });
      /* detail schedules */
      let det = []; try { det = (p.k === 'settle' ? [...stSheets(pOpen(c), 'S'), ...stSheets(pOpen(c), 'P')].filter(x => !/findings/i.test(x[0])) : p.k === 'chk' ? [] : procSheets(a, c, p.k)).filter(x => x[1] && x[1].length > 1); } catch (e) { det = []; }
      const dn = det.map((d, i) => p.wp + '.' + (i + 1) + ' ' + String(d[0]).replace(/^(GST|TDS|Vouching|Debtors|Creditors|LS|POS) ?[–-]? ?/i, '').slice(0, 22));
      if (det.length) { P.h2('Supporting schedules'); P.table([{ h: 'Schedule', span: 2, k: 'c' }, { h: 'Content', span: 7 }, { h: 'Lines', span: 3, k: 'n' }], det.map((d, i) => Object.assign([p.wp + '.' + (i + 1), d[0], d[1].length - 1], { links: [L(dn[i]), L(dn[i])] }))); }
      P.h2('Conclusion');
      P.para(conc.text || ({ ok: 'Based on the work performed, the controls in this area operated satisfactorily.', issue: 'Based on the work performed, the exceptions above require management action.' }[conc.st]) || (p.tone === 'none' ? 'Procedure not performed.' : 'Conclusion to be recorded by the auditor.'));
      wpAll.push(P.out());
      det.forEach((d, i) => { const rows = d[1], head = rows[0], body = rows.slice(1, 20001);
        const isD = j => body.slice(0, 60).some(r => /^\d{4}-\d{2}-\d{2}$/.test(String(r[j] ?? ''))), isN = j => body.slice(0, 100).filter(r => r[j] !== '' && r[j] != null).every(r => typeof r[j] === 'number') && body.some(r => typeof r[j] === 'number');
        const cols = head.map((h, j) => { const k = isD(j) ? 'd' : isN(j) ? (/amount|₹|value|tax|total|balance|difference|net|outstanding|pending|billed|igst|cgst|sgst|cess|charges|received|sales|credit|debit/i.test(h) && !/days|count|no\.|number/i.test(h) ? 'n2' : 'n') : 't';
          const w = k === 'd' ? 12 : /^n/.test(k) ? 14 : Math.min(42, Math.max(10, String(h).length + 2, ...body.slice(0, 300).map(r => Math.min(42, String(r[j] ?? '').length + 2)))); return { h: String(h), w, k }; });
        wpAll.push(DataSheet(dn[i], p.wp + '.' + (i + 1) + '  ' + d[0], kick, cols, body.map(r => head.map((_, j) => r[j] ?? '')), { hf, tab: 'BDD7EE', sub: f.name + '  ·  supporting schedule to ' + p.wp + (rows.length > 20001 ? '  ·  first 20,000 lines' : '') }));
      });
    }

    /* ===== Annexures ===== */
    const annA = Page(N.annA, { hf, tab: '7F7F7F' }); annA.head(kick, 'Annexure A.  Rating definitions', logo);
    annA.h2('Overall assessment of the area');
    annA.table([{ h: 'Assessment', span: 3, k: 'c' }, { h: 'Definition', span: 9 }], Object.keys(OPDEF).map(k => [{ v: k, st: ST.op(k, 10) }, OPDEF[k]]));
    annA.h2('Rating of individual observations');
    annA.table([{ h: 'Rating', span: 2, k: 'r' }, { h: 'Definition', span: 7 }, { h: 'Expected action', span: 3 }], ['H', 'M', 'L'].map(k => [k, RDEF[k][0], RDEF[k][1]]));
    const DOCS = docsUsed(audits, cl, procs);
    const annB = DataSheet(N.annB, 'Annexure B.  Documents and data sources', kick, [{ h: 'Ref.', w: 7, k: 'c' }, { h: 'Document / data', w: 38, k: 'b' }, { h: 'Type', w: 30 }, { h: 'Period', w: 22 }, { h: 'Records', w: 30 }, { h: 'Used for', w: 36 }, { h: 'Source', w: 18 }, { h: 'Received', w: 12, k: 'd' }],
      DOCS.map(x => [x.id, x.doc || '', x.type || '', x.period || '', x.records || '', x.used || '', x.src || '', x.at || '']), { hf, tab: '7F7F7F', sub: 'Information relied on in this report.', empty: 'No documents recorded.' });
    const EV = [...new Set(audits.flatMap(a => auditEvidence(a)))];
    const annC = DataSheet(N.annC, 'Annexure C.  Evidence index', kick, [{ h: '#', w: 5, k: 'c' }, { h: 'File', w: 44, k: 'b' }, { h: 'Purpose', w: 40 }, { h: 'Linked to', w: 24 }, { h: 'Received', w: 12, k: 'd' }, { h: 'By', w: 20 }, { h: 'Integrity (SHA-256, first 16)', w: 22 }],
      EV.map((e, i) => [i + 1, e.name || '', e.purpose || '', e.item != null ? 'Checklist step ' + (+e.item + 1) : (procs.find(p => p.ev.includes(e))?.wp || ''), (e.uploadedAt || '').slice(0, 10), e.uploadedBy || '', (e.sha256 || '').slice(0, 16)]), { hf, tab: '7F7F7F', sub: 'Files held on the audit file.', empty: 'No files are held on the audit file.' });
    /* Annexure E: conformance with the Standards on Internal Audit; Annexure F: tools and data relied on (SIA 240) */
    let annE = null, annF = null;
    if (typeof siaConformance === 'function' && audits.length === 1) {
      const a1 = audits[0], X = siaConformance(a1, c0), s1 = a1.sia || {}, L1 = s1.letter || {};
      annE = Page(N.annE, { hf, tab: '7F7F7F' }); annE.head(kick, 'Annexure E.  Conformance with SIAs', logo);
      annE.para('Standards on Internal Audit issued by ICAI, compendium of February 2026 (applicable from 1 April 2026). The status of each standard is drawn from the audit file.', ST.note);
      const SC = { met: ['C6EFCE', '006100', 'Met'], part: ['FFEB9C', '9C5700', 'Partly met'], open: ['FFC7CE', '9C0006', 'Not yet'], na: ['F2F2F2', '595959', 'Not applicable'], firm: ['F2F2F2', '595959', 'Firm level'] };
      annE.table([{ h: 'Standard', span: 2, k: 'b' }, { h: 'Title', span: 4 }, { h: 'Status', span: 2, k: 'c' }, { h: 'Evidence in the audit file', span: 4 }],
        SIA_LIST.map(([k, n]) => { const [st, why] = X.R[k] || ['open', '']; const z = SC[st]; return [k, n, { v: z[2], st: { font: { b: true, sz: 9, c: z[1] }, fill: z[0], al: { h: 'center', v: 'center' } } }, why]; }));
      if (L1.signed || L1.approver) { annE.h2('Terms of engagement (SIA 120)'); annE.kv([['Engagement letter', (L1.date ? 'Dated ' + fmtD(L1.date) : '—') + (L1.signed ? '; signed and returned on ' + fmtD(L1.signed) : '; not yet signed')], ['Approved by', [L1.approver, L1.authority].filter(Boolean).join(', ') || '—'], ['Engagement partner', L1.partner || '—'], ['Fieldwork', (L1.fwFrom ? fmtD(L1.fwFrom) : '—') + ' to ' + (L1.fwTo ? fmtD(L1.fwTo) : a1.due ? fmtD(a1.due) : '—')]], 3); }
      if ((s1.comms || []).length) { annE.h2('Communications with management (SIA 290)'); annE.table([{ h: 'Date', span: 2, k: 'd' }, { h: 'Type', span: 3 }, { h: 'With', span: 3 }, { h: 'Matters', span: 4 }], s1.comms.map(x => [x.d, x.type, x.with || '', x.notes || ''])); }
      if (s1.fraud?.done) { annE.h2('Consideration of irregularities and fraud (SIA 280)'); annE.para((s1.fraud.concl || 'Concluded') + ' (recorded on ' + fmtD(s1.fraud.done) + ').'); }
      annF = DataSheet(N.annF, 'Annexure F.  Tools and data (SIA 240)', kick,
        [{ h: 'Tool / procedure', w: 30, k: 'b' }, { h: 'Purpose', w: 44 }, { h: 'Inputs', w: 40 }, { h: 'Result', w: 34 }, { h: 'Anomalies flagged', w: 11, k: 'n' }, { h: 'Raised as observations', w: 12, k: 'n' }, { h: 'Others: how dealt with', w: 36 }],
        X.tools.map(t => [t.name, t.purpose, t.inputs, t.status, t.flags, t.raised, t.flags > t.raised ? (t.expl || 'Open: to be investigated') : '']).concat(X.checks.map(k => ['Data check: ' + k.src, k.what, k.range || '', k.na ? 'Not possible: ' + k.ex.join('; ') : k.fail ? k.fail + ' found: ' + k.ex.join('; ') : k.warn ? 'To look at: ' + k.ex.join('; ') : 'Passed (' + (k.n || 0).toLocaleString('en-IN') + ' lines)' + (k.ex.length && k.detail ? ': ' + k.ex.join('; ') : ''), k.na ? '' : (k.fail || (k.warn ? 1 : '')), ...(() => { if (k.na || !(k.fail || k.warn) || typeof siaCheckState !== 'function') return ['', '']; const z = siaCheckState(a1, k); return [z.raised ? 1 : 0, z.raised ? 'Raised: ' + z.raised : z.expl || 'Open: to be investigated']; })()])),
        { hf, tab: '7F7F7F', sub: (s1.toolsLimit ? 'Limitations: ' + s1.toolsLimit : 'Every data tool the audit relied on, its inputs and outputs, and the checks of the data itself.'), empty: 'No data tool was relied on.' });
    }
    const annD = Page(N.annD, { hf, tab: '7F7F7F' }); annD.head(kick, 'Annexure D.  Glossary', logo);
    annD.table([{ h: 'Term', span: 3, k: 'b' }, { h: 'Meaning', span: 9 }], (typeof GLOSS !== 'undefined' ? GLOSS : []).map(([a, b]) => [a, b]));

    /* ===== Contents (after the names are known) ===== */
    const con = Page(N.contents, { hf, tab: '1F5C3F' }); con.head(kick, 'Contents', logo);
    {
      const rows = [['', 'Cover and document control', 'Cover'], ['1', 'Executive summary', N.exec], ['2', 'Scope and approach', N.scope], ['3', 'Detailed observations', N.obs], ['4', 'Management action plan', N.plan], ...wpAll.filter(s => /^WP\d+ /.test(s.name)).map(s => ['5.' + s.name.match(/^WP(\d+)/)[1], 'Working paper: ' + s.name.replace(/^WP\d+ /, ''), s.name]), ['A', 'Rating definitions', N.annA], ['B', 'Documents and data sources', N.annB], ['C', 'Evidence index', N.annC], ['D', 'Glossary', N.annD], ...(annE ? [['E', 'Conformance with the Standards on Internal Audit', N.annE], ['F', 'Tools and data relied on (SIA 240)', N.annF]] : [])];
      con.table([{ h: 'Section', span: 2, k: 'c' }, { h: 'Title', span: 7, k: 'b' }, { h: 'Sheet', span: 3 }], rows.map(x => Object.assign(x, { links: [null, L(x[2]), L(x[2])] })));
      con.gap(1, 10); con.para('Supporting schedules to each working paper follow it, numbered WP n.1, n.2 and so on. Every table in the schedules can be filtered; headings repeat on each printed page.', ST.note);
    }

    sheets.push(con.out(), exec.out(), scope.out(), obsP.out(), plan, ...wpAll, annA.out(), annB, annC, annD.out(), ...(annE ? [annE.out(), annF] : []));
    return { sheets, props: { title: 'Internal audit report – ' + cname, subject: area, author: firmName(), company: firmName(), keywords: 'internal audit; ' + periods, category: status } };
  }

  /* ===== Client copy: Indian CA-firm working paper (owner, 14 Dec 2026: "Indian CA-firm working paper") =====
     Excel's own look: Calibri 11, gridlines on, black text, grey headings, ruled cells, Sr. No. / Particulars / Amount (Rs.) wording
     of an audit report (Observation, Risk, Recommendation, Management Reply, Responsibility, Time line). No charts, cards or tints.
     Summary figures are formulas on the Observations sheet. */
  function buildClient(audits, opt = {}) {
    const D = collect(audits, opt), { cl, procs, op, IA, DA, final } = D; audits = D.audits;
    const cname = cl.map(c => c.name).join(', '), periods = [...new Set(audits.map(a => a.period).filter(Boolean))].join(', '), area = audits.map(a => a.title).join('; ');
    const status = final ? 'Final' : 'Draft', date = today();
    const logo = cl.length === 1 && typeof clogoPng === 'function' ? clogoPng(cl[0]) : null;
    const hf = { l: cname, r: 'Internal Audit Report' + (periods ? ' - ' + periods : ''), fl: firmName(), fc: '', fr: status + '  ' + fmtD(date) };
    const all = [...IA, ...DA], n = all.length, T = n + 20, R1 = 6, RL = R1 + T - 1, SZ = 11;
    const RTX = { H: 'High', M: 'Medium', L: 'Low' }, RC = { H: 'C00000', M: 'C55A11', L: '548235' };
    /* three looks of the same workbook; the owner picks one (14 Dec 2026). window.CLIENT_LOOK or opt.look: 'a' | 'b' | 'c' */
    const LOOKS = {
      a: { nm: 'Office blue', hb: '4472C4', head: 'D9E1F2', ttl: '305496', tf: 'Calibri', band: null, rf: { H: 'FFC7CE', M: 'FFEB9C', L: 'C6EFCE' }, rt: { H: '9C0006', M: '9C5700', L: '006100' }, ch: { H: 'C00000', M: 'ED7D31', L: '70AD47' }, st: ['7F7F7F', '5B9BD5', '70AD47', 'FFC000', 'A5A5A5', 'ED7D31'], bar: '7F7F7F' },
      b: { nm: 'Ledger green', hb: '1F5C3F', head: 'E2EFDA', ttl: '1F5C3F', tf: 'Cambria', band: null, rf: { H: 'F4CCCC', M: 'FFE8B3', L: 'D5E8D4' }, rt: { H: '8B1A1A', M: '7A5200', L: '1F5C3F' }, ch: { H: 'B03A2E', M: 'E0A030', L: '4E8F5A' }, st: ['9AA5A0', '6FA8B8', '4E8F5A', 'E0A030', 'C9CFCB', 'B03A2E'], bar: '4E8F5A' },
      c: { nm: 'Maroon letterhead', hb: '7B1E3A', head: 'F3E6D8', ttl: 'FFFFFF', tf: 'Cambria', band: '7B1E3A', rf: { H: 'F2C9CF', M: 'FBE3B8', L: 'DCE6D5' }, rt: { H: '7B1E3A', M: '8A5A00', L: '3F5E3A' }, ch: { H: '9B1B30', M: 'D98E2B', L: '5E7D5A' }, st: ['A89F94', 'C9A66B', '5E7D5A', 'D98E2B', 'D9D2C7', '9B1B30'], bar: '7B1E3A' } };
    const LK = LOOKS[opt.look || (typeof window !== 'undefined' && window.CLIENT_LOOK) || 'b'] || LOOKS.b;
    const BLK = '000000', GRID = '808080', HEAD = LK.head, HB = LK.hb;
    const RF = LK.rf, RT2 = LK.rt;
    const bx = { t: ['thin', GRID], b: ['thin', GRID], l: ['thin', GRID], r: ['thin', GRID] };
    const th = h => ({ font: { b: true, sz: SZ, c: 'FFFFFF' }, fill: HB, border: bx, al: { h: h || 'center', v: 'center', wrap: true } });
    const td = (h, e = {}) => ({ font: { sz: SZ, c: BLK, ...(e.font || {}) }, border: bx, fill: e.fill, al: { h: h || 'left', v: e.v || 'top', wrap: true }, num: e.num });
    const L = c => IAX.ref(1, c).replace(/\d+/, '');
    const OPENx = st => `${st},"<>Closed",${st},"<>Implemented"`;
    const mk = (name, W, o = {}) => IAX.sheet(name, W, { portrait: o.portrait !== false, hf, zoom: 100, grid: true, freeze: o.freeze, titles: o.titles, filter: o.filter, onePage: o.onePage });
    const ht = (txt, w) => Math.max(16, lines(String(txt || ''), w * 0.85, SZ) * lh(SZ) + 4);
    const pxw = W => W.reduce((t, x) => t + Math.trunc(x * 7 + 5), 0);
    const top = (sh, W, t, s2) => { sh.height(1, 66);
      if (logo) { const h = 56, w = Math.min(200, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); sh.images.push({ png: logo.png, x: 4, y: 4, w, h: hh, alt: 'Client logo' }); }
      else sh.set(1, 1, cname, { font: { b: true, sz: 16, c: LK.band ? BLK : LK.ttl, name: LK.tf }, al: { v: 'center' } });
      if (LK.band) for (let k = 1; k <= W.length; k++) sh.set(2, k, k === 1 ? t : '', { font: { b: true, sz: 15, c: 'FFFFFF', name: LK.tf }, fill: LK.band, al: { v: 'center' } });
      else sh.set(2, 1, t, { font: { b: true, sz: 14, c: LK.ttl, name: LK.tf }, al: { v: 'center' } });
      sh.height(2, LK.band ? 28 : 24); sh.set(3, 1, s2, { font: { sz: SZ, c: BLK }, al: { v: 'center' } }); sh.height(3, 18); };
    const sub = cname + (periods ? '   -   For the period ' + periods : '');

    /* ---------- Observations ---------- */
    const COLS = [['Sr. No.', 7, 'center'], ['Area', 20], ['Observation', 40], ['Criteria', 30], ['Cause', 26], ['Effect / Risk involved', 30], ['Risk', 10, 'center'], ['Amount involved (Rs.)', 15, 'right'], ['Recommendation', 36],
      ['Management Reply', 36], ['Agree / Disagree', 13, 'center'], ['Responsibility', 16], ['Time line', 13, 'center'], ['Status', 13, 'center'], ['Date of compliance', 13, 'center'], ['Delay (days)', 9, 'center'], ['Auditor\'s Remarks', 30]];
    const c = { sr: 1, area: 2, obs: 3, crit: 4, cause: 5, eff: 6, risk: 7, amt: 8, rec: 9, reply: 10, agree: 11, resp: 12, due: 13, st: 14, done: 15, delay: 16, rem: 17 };
    const rg = k => `Observations!$${L(c[k])}$${R1}:$${L(c[k])}$${RL}`;
    const ob = mk('Observations', COLS.map(x => x[1]), { portrait: false, freeze: { row: 5, col: 3 }, titles: '$5:$5', filter: IAX.ref(5, 1) + ':' + IAX.ref(RL, 17) });
    top(ob, COLS.map(x => x[1]), 'Statement of Observations', sub);
    ob.set(4, 1, 'The columns from Management Reply to Date of compliance are to be filled in by the auditee.', { font: { i: true, sz: 10, c: BLK }, al: { v: 'center' } }); ob.height(4, 16);
    COLS.forEach(([h, , al], i) => ob.set(5, i + 1, h, th(al === 'right' ? 'center' : al))); ob.height(5, 36);
    const dv = v => (v && /^\d{4}-\d{2}-\d{2}/.test(v)) ? { date: String(v).slice(0, 10) } : '';
    for (let i = 0; i < T; i++) {
      const r = R1 + i, x = all[i];
      if (x) {
        ob.set(r, c.sr, i + 1, td('center', { num: '0' })); ob.set(r, c.area, x.area, td()); ob.set(r, c.obs, x.t + (x.cond ? '\n' + x.cond : ''), td());
        ob.set(r, c.crit, x.crit || '', td()); ob.set(r, c.cause, x.cause || '', td()); ob.set(r, c.eff, x.eff || '', td());
        ob.set(r, c.risk, RTX[x.r], td('center', { fill: RF[x.r], font: { b: true, c: RT2[x.r] } })); ob.set(r, c.amt, x.amt || '', td('right', { num: IN0 })); ob.set(r, c.rec, x.rec || '', td());
        ob.set(r, c.reply, x.resp || '', td()); ob.set(r, c.agree, '', td('center')); ob.set(r, c.resp, x.owner || '', td()); ob.set(r, c.due, dv(x.due), td('center', { num: DT }));
        ob.set(r, c.st, x.st || 'Open', td('center')); ob.set(r, c.done, '', td('center', { num: DT })); ob.set(r, c.rem, '', td());
        ob.height(r, Math.min(190, Math.max(...[[x.t + (x.cond ? '\n' + x.cond : ''), 40], [x.area, 20], [x.crit, 30], [x.cause, 26], [x.eff, 30], [x.rec, 36], [x.resp, 36]].map(([t, w]) => ht(t, w)))));
      } else { for (let k = 1; k <= 17; k++) ob.set(r, k, '', td(k === 1 || k === 7 || (k >= 11 && k <= 16 && k !== 12) ? 'center' : k === 8 ? 'right' : 'left', { num: k === 8 ? IN0 : k === 13 || k === 15 ? DT : undefined })); ob.height(r, 17); }
      const d = IAX.ref(r, c.due), s = IAX.ref(r, c.st);
      ob.set(r, c.delay, { f: `IF(OR(${d}="",${s}="Closed",${s}="Implemented"),"",IF(TODAY()>${d},TODAY()-${d},""))` }, td('center', { num: '0' }));
    }
    ob.list(R1, c.agree, RL, c.agree, ['Agree', 'Partly agree', 'Disagree']); ob.list(R1, c.st, RL, c.st, STATUS);

    /* ---------- Summary ---------- */
    const SW = [8, 40, 14, 14, 14, 14, 14, 18], sm = mk('Summary', SW, { portrait: false });
    top(sm, SW, 'Summary of Observations', sub);
    sm.set(4, 1, '', {}); sm.merge(5, 1, 5, 8, 'Overall opinion:  ' + op + '.   ' + (OPDEF[op] || ''), { font: { sz: SZ, c: BLK }, al: { v: 'center', wrap: true } }); sm.height(5, 36);
    /* headline figures: one row of labelled numbers, all formulas on the Observations sheet */
    sm.set(7, 1, 'Headline figures', { font: { b: true, sz: 12, c: LK.band ? LK.hb : LK.ttl, name: LK.tf } });
    [['Observations raised', n ? `COUNTA(${rg('obs')})` : '0', '0'], ['High risk', n ? `COUNTIF(${rg('risk')},"High")` : '0', '0'], ['Pending (not implemented / closed)', n ? `COUNTIFS(${rg('obs')},"<>",${OPENx(rg('st'))})` : '0', '0'], ['Closed', n ? `COUNTIF(${rg('st')},"Closed")` : '0', '0'],
      ['Delayed beyond Time line', n ? `COUNTIFS(${rg('due')},"<"&TODAY(),${rg('due')},"<>",${OPENx(rg('st'))})` : '0', '0'], ['Amount involved (Rs.)', n ? `SUM(${rg('amt')})` : '0', IN0]].forEach(([h, f, nf], i) => {
      sm.set(8, i + 2, h, th()); sm.set(9, i + 2, { f }, { font: { b: true, sz: 16, c: LK.band ? LK.hb : LK.ttl, name: LK.tf }, border: bx, al: { h: 'center', v: 'center' }, num: nf }); });
    sm.height(8, 36); sm.height(9, 32);
    let r = 46; sm.breaks.push(22, 44); sm.set(r, 1, 'A.  Observations by risk', { font: { b: true, sz: SZ, c: BLK } }); r++;
    ['Sr. No.', 'Risk', 'No. of observations', 'Pending', 'Closed', 'Delayed beyond Time line', 'Amount involved (Rs.)'].forEach((h, i) => sm.set(r, i + 1, h, th())); sm.height(r, 36); r++;
    const r0 = r;
    ['High', 'Medium', 'Low'].forEach((k, i) => { sm.set(r, 1, i + 1, td('center', { num: '0' })); sm.set(r, 2, k, td('left', { fill: RF[k[0]], font: { b: true, c: RT2[k[0]] } }));
      sm.set(r, 3, { f: n ? `COUNTIF(${rg('risk')},"${k}")` : '0' }, td('center', { num: '0' })); sm.set(r, 4, { f: n ? `COUNTIFS(${rg('risk')},"${k}",${OPENx(rg('st'))})` : '0' }, td('center', { num: '0' }));
      sm.set(r, 5, { f: n ? `COUNTIFS(${rg('risk')},"${k}",${rg('st')},"Closed")` : '0' }, td('center', { num: '0' })); sm.set(r, 6, { f: n ? `COUNTIFS(${rg('risk')},"${k}",${rg('due')},"<"&TODAY(),${rg('due')},"<>",${OPENx(rg('st'))})` : '0' }, td('center', { num: '0' }));
      sm.set(r, 7, { f: n ? `SUMIFS(${rg('amt')},${rg('risk')},"${k}")` : '0' }, td('right', { num: IN0 })); r++; });
    const tot = (h, num) => ({ font: { b: true, sz: SZ, c: BLK }, fill: HEAD, border: bx, al: { h: h || 'center', v: 'center' }, num });
    sm.set(r, 1, '', tot()); sm.set(r, 2, 'Total', tot('left')); for (let k = 3; k <= 7; k++) sm.set(r, k, { f: `SUM(${IAX.ref(r0, k)}:${IAX.ref(r - 1, k)})` }, tot(k === 7 ? 'right' : 'center', k === 7 ? IN0 : '0')); const rT = r; r += 2;
    sm.set(r, 1, 'B.  Observations by area', { font: { b: true, sz: SZ, c: BLK } }); r++;
    ['Sr. No.', 'Area', 'High', 'Medium', 'Low', 'Total', 'Amount involved (Rs.)'].forEach((h, i) => sm.set(r, i + 1, h, th())); sm.height(r, 24); r++;
    const areas = [...new Set([...procs.map(p => p.f.name), ...all.map(x => x.area)])], a0 = r;
    areas.forEach((nm, i) => { const q = `"${nm.replace(/"/g, '""')}"`; sm.set(r, 1, i + 1, td('center', { num: '0' })); sm.set(r, 2, nm, td());
      ['High', 'Medium', 'Low'].forEach((k, j) => sm.set(r, 3 + j, { f: n ? `COUNTIFS(${rg('area')},${q},${rg('risk')},"${k}")` : '0' }, td('center', { num: '0' })));
      sm.set(r, 6, { f: `SUM(${IAX.ref(r, 3)}:${IAX.ref(r, 5)})` }, td('center', { num: '0', font: { b: true } })); sm.set(r, 7, { f: n ? `SUMIFS(${rg('amt')},${rg('area')},${q})` : '0' }, td('right', { num: IN0 })); sm.height(r, ht(nm, 40)); r++; });
    sm.set(r, 1, '', tot()); sm.set(r, 2, 'Total', tot('left')); for (let k = 3; k <= 7; k++) sm.set(r, k, { f: `SUM(${IAX.ref(a0, k)}:${IAX.ref(r - 1, k)})` }, tot(k === 7 ? 'right' : 'center', k === 7 ? IN0 : '0')); const aT = r; r += 2;
    sm.set(r, 1, 'Check', { font: { b: true, sz: SZ, c: BLK } }); sm.merge(r, 2, r, 4, { f: n ? `IF(AND(${IAX.ref(aT, 6)}=${IAX.ref(rT, 3)},ROUND(${IAX.ref(aT, 7)}-${IAX.ref(rT, 7)},0)=0),"Table A agrees with Table B","Table A and Table B do not agree - please check the Area column")` : '"Table A agrees with Table B"' }, { font: { sz: SZ, c: BLK }, al: { v: 'center' } });
    r += 2; sm.set(r, 1, 'C.  Observations by status', { font: { b: true, sz: SZ, c: BLK } }); r++;
    ['Sr. No.', 'Status', 'No. of observations', 'Amount involved (Rs.)'].forEach((h, i) => sm.set(r, i + 1, h, th())); sm.height(r, 24); r++;
    const s0 = r; STATUS.forEach((k, i) => { sm.set(r, 1, i + 1, td('center', { num: '0' })); sm.set(r, 2, k, td()); sm.set(r, 3, { f: n ? `COUNTIF(${rg('st')},"${k}")` : '0' }, td('center', { num: '0' })); sm.set(r, 4, { f: n ? `SUMIFS(${rg('amt')},${rg('st')},"${k}")` : '0' }, td('right', { num: IN0 })); r++; });
    const s1 = r - 1; sm.set(r, 1, '', tot()); sm.set(r, 2, 'Total', tot('left')); sm.set(r, 3, { f: `SUM(${IAX.ref(s0, 3)}:${IAX.ref(s1, 3)})` }, tot('center', '0')); sm.set(r, 4, { f: `SUM(${IAX.ref(s0, 4)}:${IAX.ref(s1, 4)})` }, tot('right', IN0)); r += 2;
    /* D. by person responsible */
    sm.set(r, 1, 'D.  Observations by person responsible', { font: { b: true, sz: SZ, c: BLK } }); r++;
    ['Sr. No.', 'Responsibility', 'No. of observations', 'Pending', 'Closed', 'Delayed beyond Time line', 'Amount involved (Rs.)'].forEach((h, i) => sm.set(r, i + 1, h, th())); sm.height(r, 36); r++;
    const owners = [...new Set(all.map(x => (x.owner || '').trim()).filter(Boolean))], noOwn = all.some(x => !(x.owner || '').trim()), o0 = r, qq = s => `"${String(s).replace(/"/g, '""')}"`;
    owners.forEach((nm, i) => { sm.set(r, 1, i + 1, td('center', { num: '0' })); sm.set(r, 2, nm, td());
      sm.set(r, 3, { f: `COUNTIF(${rg('resp')},${qq(nm)})` }, td('center', { num: '0' })); sm.set(r, 4, { f: `COUNTIFS(${rg('resp')},${qq(nm)},${OPENx(rg('st'))})` }, td('center', { num: '0' }));
      sm.set(r, 5, { f: `COUNTIFS(${rg('resp')},${qq(nm)},${rg('st')},"Closed")` }, td('center', { num: '0' })); sm.set(r, 6, { f: `COUNTIFS(${rg('resp')},${qq(nm)},${rg('due')},"<"&TODAY(),${rg('due')},"<>",${OPENx(rg('st'))})` }, td('center', { num: '0' }));
      sm.set(r, 7, { f: `SUMIFS(${rg('amt')},${rg('resp')},${qq(nm)})` }, td('right', { num: IN0 })); r++; });
    const oN = r - 1; if (noOwn) { sm.set(r, 1, owners.length + 1, td('center', { num: '0' })); sm.set(r, 2, 'Not assigned', td('left', { font: { i: true } }));
      [[3, 'C'], [4, 'D'], [5, 'E'], [6, 'F'], [7, 'G']].forEach(([k]) => { const hl = { 3: 2, 4: 4, 5: 5, 6: 6, 7: 7 }[k]; sm.set(r, k, { f: `${IAX.ref(9, hl)}-${owners.length ? `SUM(${IAX.ref(o0, k)}:${IAX.ref(oN, k)})` : '0'}` }, td(k === 7 ? 'right' : 'center', { num: k === 7 ? IN0 : '0' })); }); r++; }
    const oE = r - 1; sm.set(r, 1, '', tot()); sm.set(r, 2, 'Total', tot('left')); for (let k = 3; k <= 7; k++) sm.set(r, k, { f: `SUM(${IAX.ref(o0, k)}:${IAX.ref(oE, k)})` }, tot(k === 7 ? 'right' : 'center', k === 7 ? IN0 : '0')); r += 2;
    /* E. pending actions by Time line */
    sm.set(r, 1, 'E.  Pending observations by Time line', { font: { b: true, sz: SZ, c: BLK } }); r++;
    ['Sr. No.', 'Time line', 'No. of observations', 'Amount involved (Rs.)'].forEach((h, i) => sm.set(r, i + 1, h, th())); sm.height(r, 36); r++;
    const g0 = r, DUE = rg('due'), PO = OPENx(rg('st')), AG = [['Overdue (Time line has passed)', `${DUE},"<"&TODAY(),${DUE},"<>"`], ['Due within 30 days', `${DUE},">="&TODAY(),${DUE},"<="&TODAY()+30`], ['Due in 31 to 90 days', `${DUE},">"&TODAY()+30,${DUE},"<="&TODAY()+90`], ['Due after 90 days', `${DUE},">"&TODAY()+90`]];
    AG.forEach(([nm, cr_], i) => { sm.set(r, 1, i + 1, td('center', { num: '0' })); sm.set(r, 2, nm, td()); sm.set(r, 3, { f: `COUNTIFS(${cr_},${PO})` }, td('center', { num: '0' })); sm.set(r, 4, { f: `SUMIFS(${rg('amt')},${cr_},${PO})` }, td('right', { num: IN0 })); r++; });
    sm.set(r, 1, 5, td('center', { num: '0' })); sm.set(r, 2, 'No Time line given', td()); sm.set(r, 3, { f: `${IAX.ref(9, 4)}-SUM(${IAX.ref(g0, 3)}:${IAX.ref(r - 1, 3)})` }, td('center', { num: '0' })); sm.set(r, 4, { f: `SUMIFS(${rg('amt')},${PO})-SUM(${IAX.ref(g0, 4)}:${IAX.ref(r - 1, 4)})` }, td('right', { num: IN0 })); r++;
    const g1 = r - 1; sm.set(r, 1, '', tot()); sm.set(r, 2, 'Total pending', tot('left')); sm.set(r, 3, { f: `SUM(${IAX.ref(g0, 3)}:${IAX.ref(g1, 3)})` }, tot('center', '0')); sm.set(r, 4, { f: `SUM(${IAX.ref(g0, 4)}:${IAX.ref(g1, 4)})` }, tot('right', IN0)); r += 2;
    /* F. key observations */
    sm.set(r, 1, 'F.  Key observations (High risk first, then by amount)', { font: { b: true, sz: SZ, c: BLK } }); r++;
    ['Sr. No.', 'Observation', 'Risk', 'Amount involved (Rs.)', 'Responsibility', 'Time line', 'Status'].forEach((h, i) => sm.set(r, i + 1, h, th())); sm.height(r, 36); r++;
    const RK = { H: 0, M: 1, L: 2 }, key = all.map((x, i) => ({ x, i })).sort((p, q) => RK[p.x.r] - RK[q.x.r] || (q.x.amt || 0) - (p.x.amt || 0)).slice(0, 10);
    key.forEach(({ x, i }, k) => { const or = R1 + i, ob_ = cc => `Observations!${L(c[cc])}${or}`;
      sm.set(r, 1, k + 1, td('center', { num: '0' })); sm.set(r, 2, x.t, td()); sm.set(r, 3, { f: ob_('risk') }, td('center', { fill: RF[x.r], font: { b: true, c: RT2[x.r] } })); sm.set(r, 4, { f: ob_('amt') + '+0' }, td('right', { num: IN0 }));
      sm.set(r, 5, { f: `IF(${ob_('resp')}="","",${ob_('resp')})` }, td()); sm.set(r, 6, { f: `IF(${ob_('due')}="","",${ob_('due')})` }, td('center', { num: DT })); sm.set(r, 7, { f: ob_('st') }, td('center')); sm.height(r, Math.max(18, ht(x.t, 40))); r++; });
    if (!key.length) { sm.set(r, 2, 'No observations raised.', td()); r++; }
    r++;
    /* charts, at the top: 3 rows of two */
    sm.set(11, 1, 'Charts (drawn from the tables below)', { font: { b: true, sz: 12, c: LK.band ? LK.hb : LK.ttl, name: LK.tf } });
    const cr = 12, ab = (cc, a, b) => `'Summary'!$${cc}$${a}:$${cc}$${b}`, CH = LK.ch;
    sm.chart({ type: 'pie', title: 'Observations by risk (number)', cats: ab('B', r0, r0 + 2), series: [{ name: 'Observations', ref: ab('C', r0, r0 + 2), points: [CH.H, CH.M, CH.L] }], from: [0, cr - 1], to: [3, cr + 9] });
    sm.chart({ type: 'bar', stacked: true, title: 'Observations by area and risk (number)', cats: ab('B', a0, aT - 1), series: [['C', 'High', CH.H], ['D', 'Medium', CH.M], ['E', 'Low', CH.L]].map(([cc, nm, col]) => ({ name: nm, ref: ab(cc, a0, aT - 1), color: col })), from: [3, cr - 1], to: [8, cr + 9] });
    sm.chart({ type: 'col', title: 'Amount involved by risk (Rs.)', cats: ab('B', r0, r0 + 2), series: [{ name: 'Amount (Rs.)', ref: ab('G', r0, r0 + 2), color: LK.bar, points: [CH.H, CH.M, CH.L], label: '000000', fmt: IN0 }], legend: false, from: [0, cr + 10], to: [3, cr + 20] });
    sm.chart({ type: 'pie', title: 'Observations by status (number)', cats: ab('B', s0, s1), series: [{ name: 'Status', ref: ab('C', s0, s1), points: LK.st.slice(0, STATUS.length) }], from: [3, cr + 10], to: [8, cr + 20] });
    sm.chart({ type: 'bar', stacked: true, title: 'Pending and closed by person responsible (number)', cats: ab('B', o0, oE), series: [['D', 'Pending', CH.M], ['E', 'Closed', CH.L]].map(([cc, nm, col]) => ({ name: nm, ref: ab(cc, o0, oE), color: col })), from: [0, cr + 21], to: [3, cr + 31] });
    sm.chart({ type: 'col', title: 'Pending observations by Time line (number)', cats: ab('B', g0, g1), series: [{ name: 'Pending', ref: ab('C', g0, g1), color: LK.bar, points: [CH.H, CH.M, LK.st[1], CH.L, LK.st[0]], label: '000000' }], legend: false, from: [3, cr + 21], to: [8, cr + 31] });
    r += 2; sm.set(r, 1, 'G.  Areas where no exceptions were noted', { font: { b: true, sz: SZ, c: BLK } }); r++;
    const okp = procs.filter(p => p.tone === 'ok'); if (okp.length) okp.forEach((p, i) => { sm.set(r, 1, i + 1, td('center', { num: '0' })); sm.merge(r, 2, r, 5, p.f.name, td()); r++; }); else { sm.set(r, 2, 'None', { font: { sz: SZ, c: BLK } }); r++; }
    r++; sm.set(r, 1, 'The figures above are calculated from the Observations sheet and change when status, Time line or amounts are updated there.', { font: { i: true, sz: 10, c: BLK } });

    /* ---------- Procedures performed ---------- */
    const PW = [8, 34, 60, 26, 13, 18], pf = mk('Procedures', PW, { portrait: false, freeze: { row: 5, col: 0 }, titles: '$5:$5' });
    top(pf, PW, 'Procedures Performed', sub);
    ['Sr. No.', 'Area', 'Procedure', 'Result', 'No. of exceptions', 'Amount involved (Rs.)'].forEach((h, i) => pf.set(5, i + 1, h, th())); pf.height(5, 36);
    procs.forEach((p, i) => { const rr = 6 + i, ex = p.f.problems.length + p.obs.filter(o => !p.f.problems.some(q => sameT(q.t, o.title))).length, pl = String(p.f.plain || '').slice(0, 400);
      pf.set(rr, 1, i + 1, td('center', { num: '0' })); pf.set(rr, 2, p.f.name, td()); pf.set(rr, 3, pl, td()); pf.set(rr, 4, OUTCOME[p.tone], td()); pf.set(rr, 5, ex, td('center', { num: '0' })); pf.set(rr, 6, Math.round(p.f.money || 0) || '', td('right', { num: IN0 })); pf.height(rr, Math.max(ht(pl, 60), ht(p.f.name, 34))); });
    if (!procs.length) pf.set(6, 2, 'No procedures yet.', { font: { sz: SZ, c: BLK } });

    /* ---------- Checklist ---------- */
    const steps = []; for (const a of audits) for (const it of (a.items || [])) steps.push([a.title, it.q, { ok: 'Satisfactory', ex: 'Exception', na: 'Not applicable' }[it.r] || 'Not tested', it.n || '']);
    const CW = [8, 26, 64, 16, 44], ck = mk('Checklist', CW, { portrait: false, freeze: { row: 5, col: 0 }, titles: '$5:$5' });
    top(ck, CW, 'Audit Checklist', sub); ['Sr. No.', 'Audit', 'Audit step', 'Result', 'Remarks'].forEach((h, i) => ck.set(5, i + 1, h, th())); ck.height(5, 30);
    steps.forEach((s, i) => { const rr = 6 + i; ck.set(rr, 1, i + 1, td('center', { num: '0' })); ck.set(rr, 2, s[0], td()); ck.set(rr, 3, s[1], td()); ck.set(rr, 4, s[2], td('center', { font: { b: s[2] === 'Exception' } })); ck.set(rr, 5, s[3], td()); ck.height(rr, Math.max(ht(s[1], 64), ht(s[3], 44), ht(s[0], 26))); });
    if (!steps.length) ck.set(6, 2, 'No checklist steps.', { font: { sz: SZ, c: BLK } });

    /* ---------- Notes ---------- */
    const prepBy = audits.map(a => whoN(a.prepBy)).filter(Boolean)[0] || '', revBy = audits.map(a => whoN(a.revBy)).filter(Boolean)[0] || '';
    const NW = [8, 28, 90], nt = mk('Notes', NW, { portrait: false }); top(nt, NW, 'Notes to the Report', sub);
    let q = 5; const hd = t => { nt.set(q, 1, t, { font: { b: true, sz: SZ, c: BLK } }); nt.height(q, 20); q++; };
    const row = (k, v) => { nt.set(q, 2, k, td('left', { font: { b: true } })); nt.set(q, 3, v, td()); nt.height(q, Math.max(ht(v, 90), ht(k, 28))); q++; };
    hd('1.  Basis of the report'); row('Scope', 'Internal audit of ' + area + (periods ? ' for the period ' + periods : '') + ' carried out on a test basis, with reliance on the records and explanations given by the management.');
    row('Limitation', 'Our work was not designed to find every weakness or error and is not an audit of the financial statements. This report is for ' + cname + ' only and should not be given to any other person without our written consent.');
    q++; hd('2.  Risk rating'); for (const k of ['H', 'M', 'L']) row(RTX[k], RDEF[k][0] + '  Action expected: ' + RDEF[k][1].toLowerCase() + '.');
    q++; hd('3.  Status'); [['Open', 'Not started.'], ['In progress', 'Action agreed and under way.'], ['Implemented', 'Done by the auditee; to be confirmed by us.'], ['Not accepted', 'Auditee does not agree. Reason to be given in Management Reply.'], ['Closed', 'Confirmed by us.']].forEach(([k, v]) => row(k, v));
    q++; hd('4.  Delay (days)'); row('Delay', 'Number of days from the Time line to today for observations that are not Implemented or Closed.');
    q++; hd('5.  Report details'); row('Status of report', final ? 'Final' : 'Draft for discussion'); row('Date', fmtD(date)); row('Issued by', firmName()); row('Prepared by', prepBy); row('Reviewed by', revBy);
    q++; hd('6.  Acceptance by the auditee'); for (const k of ['Name', 'Designation', 'Signature and date']) { nt.set(q, 2, k, td('left', { v: 'center' })); nt.set(q, 3, '', td()); nt.height(q, 26); q++; }

    /* ---------- Cover ---------- */
    const VW = [8, 34, 70], cv = mk('Cover', VW, { portrait: false, onePage: true });
    cv.height(1, logo ? 80 : 20); if (logo) { const h = 64, w = Math.min(220, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); cv.images.push({ png: logo.png, x: Math.max(4, Math.round((pxw(VW) - w) / 2)), y: 8, w, h: hh, alt: 'Client logo' }); }
    const mid = (r, t, sz, b, hh) => { cv.merge(r, 1, r, 3, t, { font: { b: !!b, sz, c: b ? (LK.band ? LK.hb : LK.ttl) : BLK, name: b ? LK.tf : undefined }, al: { h: 'center', v: 'center', wrap: true } }); cv.height(r, hh); };
    mid(3, cname.toUpperCase(), 18, true, cname.length > 40 ? 56 : 32); mid(4, 'INTERNAL AUDIT REPORT', 14, true, 26); mid(5, area, 12, false, area.length > 70 ? 40 : 22); mid(6, periods ? 'For the period ' + periods : '', 12, false, 22); mid(7, status + ' report  -  ' + fmtD(date), 11, false, 22);
    mid(8, 'Prepared by ' + firmName(), 11, false, 22); cv.height(9, 16);
    cv.set(10, 1, 'Sr. No.', th()); cv.set(10, 2, 'Sheet', th()); cv.set(10, 3, 'Particulars', th()); cv.height(10, 22);
    [['Summary', 'Summary of observations by risk and by area'], ['Observations', 'Statement of observations, with columns for the Management Reply'], ['Procedures', 'Procedures performed and results'], ['Checklist', 'Audit checklist'], ['Notes', 'Basis of the report, risk rating, status and acceptance']].forEach(([s, d], i) => { const rr = 11 + i; cv.set(rr, 1, i + 1, td('center', { num: '0' })); cv.set(rr, 2, s, { ...td('left'), font: { sz: SZ, c: '0563C1', u: true } }); cv.link(rr, 2, `'${s}'!A1`); cv.set(rr, 3, d, td()); cv.height(rr, 20); });

    return { sheets: [cv, sm, ob, pf, ck, nt], props: { font: 'Calibri', title: 'Internal audit report - ' + cname, subject: area, author: firmName(), company: firmName(), keywords: 'internal audit; ' + periods, category: status } };
  }

  window.buildClient = buildClient;
  /* the app asks for buildReport(...) and hands it to SA_XLSX.book: give it the new workbook */
  window.buildIA = buildIA;
  buildReport = function (audits, opt = {}) { const R = buildIA(audits, opt); const arr = R.sheets; arr.__ia = R.props; return arr; };
  const _book = SA_XLSX.book; SA_XLSX.book = function (sheets) { return sheets && sheets.__ia ? IAX.book(sheets, sheets.__ia) : _book(sheets); };
  /* the per-procedure Excel (ACT.xProc) and the report sheets used by other exports */
  ACT.xProc = async t => { const a = A(), c = C(), k = t.dataset.v; toast('Preparing Excel…'); const R = buildIA([a], { only: k }); const blob = new Blob([IAX.book(R.sheets, R.props)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); const u = URL.createObjectURL(blob), el = document.createElement('a'); el.href = u; el.download = fileSafe((PR[k]?.n || k) + ' - ' + c.name + ' - ' + (a.period || a.title)) + '.xlsx'; el.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
})();
