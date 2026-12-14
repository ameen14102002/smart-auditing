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
  const C = { ink: '211F1C', sub: '5B564E', mute: '8A847A', navy: '211F1C', blue: '7A3E2F', sky: 'CFC8BA', hair: 'DAD4C8', head: '211F1C', label: 'F5F1E9', band: 'ECE6D8', zebra: 'FBF9F4', gold: '7A3E2F', white: 'FFFFFF' };
  const IN0 = '[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0', IN2 = '[>=10000000]##\\,##\\,##\\,##0.00;[>=100000]##\\,##\\,##0.00;##,##0.00', NEG0 = '#,##0;(#,##0)', NEG2 = '#,##0.00;(#,##0.00)', DT = 'dd-mmm-yyyy';
  const RT = { H: ['High', 'F2DDD7', '8E2F20'], M: ['Medium', 'F4E8CC', '7D5A10'], L: ['Low', 'E1EAE0', '3F6247'] };
  const OPN = { 'Satisfactory': ['E1EAE0', '3F6247'], 'Needs improvement': ['F4E8CC', '7D5A10'], 'Unsatisfactory': ['F2DDD7', '8E2F20'] };
  const ST = {
    kick: { font: { b: true, sz: 8, c: C.mute } }, h1: { font: { name: 'Cambria', sz: 20, c: C.navy }, al: { v: 'bottom' } },
    rule: { border: { b: ['medium', C.navy] } }, ruleT: { border: { b: ['thin', C.hair] } },
    h2: { font: { b: true, sz: 11, c: C.navy }, al: { v: 'bottom' } }, h3: { font: { b: true, sz: 10, c: C.ink }, al: { v: 'bottom' } },
    p: { font: { sz: 10, c: C.ink }, al: { v: 'top', wrap: true } }, note: { font: { i: true, sz: 9, c: C.sub }, al: { v: 'top', wrap: true } },
    th: h => ({ font: { b: true, sz: 9, c: C.ink }, fill: C.label, border: { t: ['thin', C.ink], b: ['medium', C.ink] }, al: { h: h || 'left', v: 'center', wrap: true, indent: h === 'center' ? 0 : 1 } }),
    td: (h, x = {}) => ({ font: { sz: 10, c: C.ink, b: !!x.b }, fill: x.z ? C.zebra : undefined, border: { b: ['thin', C.hair] }, num: x.num, al: { h: h || 'left', v: 'top', wrap: h !== 'right', indent: h === 'center' ? 0 : 1 } }),
    tot: (h, num) => ({ font: { b: true, sz: 10, c: C.ink }, border: { t: ['thin', C.ink], b: ['double', C.ink] }, num, al: { h: h || 'left', v: 'center', indent: 1 } }),
    lab: { font: { b: true, sz: 9, c: C.sub }, border: { b: ['thin', C.hair] }, al: { v: 'top', wrap: true, indent: 1 } },
    val: x => ({ font: { sz: 10, c: C.ink, b: !!(x && x.b) }, border: { b: ['thin', C.hair] }, num: x && x.num, al: { v: 'top', wrap: true, indent: 1, h: x && x.h } }),
    pill: (k, sz) => { const r = RT[k]; return r ? { font: { b: true, sz: sz || 9, c: r[2] }, fill: r[1], al: { h: 'center', v: 'center' } } : { font: { sz: 9, c: C.sub }, fill: C.label, al: { h: 'center', v: 'center' } }; },
    op: (o, sz) => { const r = OPN[o] || [C.label, C.sub]; return { font: { b: true, sz: sz || 11, c: r[1] }, fill: r[0], al: { h: 'center', v: 'center', wrap: true } }; },
    link: { font: { sz: 10, c: C.blue, u: true }, border: { b: ['thin', C.hair] }, al: { v: 'top', indent: 1 } }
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
        if (logo) { const h = 40, w = Math.min(150, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); S.images.push({ png: logo.png, x: 14, y: 12, w, h: hh, alt: 'Client logo' }); S.height(r, Math.max(46, hh + 8)); } else S.height(r, 6);
        r++;
        S.merge(r, 2, r, last, kicker, { font: { b: true, sz: 8, c: C.mute }, al: { v: 'bottom' } }); S.height(r, 18); r++;
        S.merge(r, 2, r, last, title, { font: { name: 'Cambria', sz: 20, c: C.ink }, al: { v: 'center' } }); S.height(r, 34); r++;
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

  /* ---------- a data sheet (real columns, filter, frozen head, print titles), landscape ---------- */
  let curLogo = null;
  function DataSheet(name, title, kicker, cols, rows, o = {}) {
    if (!o.logo) o = { ...o, logo: curLogo };
    const W = [2, ...cols.map(k => k.w), 2], S = IAX.sheet(name, W, { portrait: false, hf: o.hf, freeze: { row: 6, col: o.freezeCol || 0 }, titles: '$6:$6', zoom: 100, tab: o.tab });
    S.height(1, 6); const dl = o.logo || null;
    if (dl) { const h = 30, w = Math.min(120, Math.round(dl.w * h / dl.h)), hh = Math.round(w * dl.h / dl.w); S.images.push({ png: dl.png, x: 10, y: 6, w, h: hh, alt: 'Client logo' }); }
    S.set(2, 2, kicker, { font: { b: true, sz: 8, c: C.mute }, al: { v: 'bottom' } }); S.height(2, dl ? 40 : 16);
    S.set(3, 2, title, { font: { name: 'Cambria', sz: 18, c: C.ink }, al: { v: 'center' } }); S.height(3, 30);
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
      const P = Page('Cover', { hf: { ...hf }, firstPlain: true, tab: '7A3E2F' }), S = P.S;
      S.height(1, 10); S.height(2, 8);
      S.merge(3, 2, 3, 13, 'Strictly private and confidential', { font: { b: true, sz: 8, c: C.mute }, al: { h: 'right' } }); S.height(3, 16);
      if (logo) { const h0 = 80, w = Math.min(200, Math.round(logo.w * h0 / logo.h)), h = Math.round(w * logo.h / logo.w); S.images.push({ png: logo.png, x: 14, y: 26, w, h, alt: 'Client logo' }); S.height(4, Math.max(20, h - 10)); S.height(5, 24); } else { S.height(4, 6); S.height(5, 6); }
      S.height(6, 14);
      S.merge(7, 2, 7, 13, 'Internal audit report', { font: { b: true, sz: 10, c: C.gold }, al: { v: 'bottom' } }); S.height(7, 22);
      S.merge(8, 2, 8, 13, cname, { font: { name: 'Cambria', sz: 28, c: C.ink }, al: { v: 'center', wrap: true } }); S.height(8, cname.length > 34 ? 78 : 44);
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
    const exec = Page(N.exec, { hf, tab: '7A3E2F' }); exec.head(kick, '1.  Executive summary', logo);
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
    const con = Page(N.contents, { hf, tab: '7A3E2F' }); con.head(kick, 'Contents', logo);
    {
      const rows = [['', 'Cover and document control', 'Cover'], ['1', 'Executive summary', N.exec], ['2', 'Scope and approach', N.scope], ['3', 'Detailed observations', N.obs], ['4', 'Management action plan', N.plan], ...wpAll.filter(s => /^WP\d+ /.test(s.name)).map(s => ['5.' + s.name.match(/^WP(\d+)/)[1], 'Working paper: ' + s.name.replace(/^WP\d+ /, ''), s.name]), ['A', 'Rating definitions', N.annA], ['B', 'Documents and data sources', N.annB], ['C', 'Evidence index', N.annC], ['D', 'Glossary', N.annD], ...(annE ? [['E', 'Conformance with the Standards on Internal Audit', N.annE], ['F', 'Tools and data relied on (SIA 240)', N.annF]] : [])];
      con.table([{ h: 'Section', span: 2, k: 'c' }, { h: 'Title', span: 7, k: 'b' }, { h: 'Sheet', span: 3 }], rows.map(x => Object.assign(x, { links: [null, L(x[2]), L(x[2])] })));
      con.gap(1, 10); con.para('Supporting schedules to each working paper follow it, numbered WP n.1, n.2 and so on. Every table in the schedules can be filtered; headings repeat on each printed page.', ST.note);
    }

    sheets.push(con.out(), exec.out(), scope.out(), obsP.out(), plan, ...wpAll, annA.out(), annB, annC, annD.out(), ...(annE ? [annE.out(), annF] : []));
    return { sheets, props: { title: 'Internal audit report – ' + cname, subject: area, author: firmName(), company: firmName(), keywords: 'internal audit; ' + periods, category: status } };
  }

  /* ===== Client copy: a workbook made for Excel (not the report on paper) =====
     Dashboard (live figures, two charts, top priorities, what worked), Register (observation in five parts, management's response,
     follow-up, days overdue, 25 spare rows), Work done, Checklist and a Read me. Colours follow the data (conditional formats). */
  function buildClient(audits, opt = {}) {
    const D = collect(audits, opt), { cl, procs, op, IA, DA, final } = D; audits = D.audits;
    const c0 = cl[0] || {}, cname = cl.map(c => c.name).join(', '), periods = [...new Set(audits.map(a => a.period).filter(Boolean))].join(', '), area = audits.map(a => a.title).join('; ');
    const status = final ? 'Final' : 'Draft for discussion', date = today();
    const logo = cl.length === 1 && typeof clogoPng === 'function' ? clogoPng(cl[0]) : null;
    const hf = { l: 'Strictly private and confidential', r: cname, fl: firmName(), fc: '', fr: status + '  |  ' + fmtD(date) };
    const all = [...IA, ...DA], n = all.length, SPARE = 25, T = n + SPARE, R1 = 8, RL = R1 + T - 1;
    const RTX = { H: 'High', M: 'Medium', L: 'Low' }, KICK = ('Internal audit  |  ' + cname).toUpperCase();
    const INP = { fill: 'FFF6DB' }, GREEN = ['E1EAE0', '3F6247'], AMB = ['F4E8CC', '7D5A10'], RED = ['F2DDD7', '8E2F20'];
    const L = c => IAX.ref(1, c).replace(/\d+/, '');
    const OPEN_NOT = (st) => `${st},"<>Closed",${st},"<>Implemented"`;

    /* ---------- Register ---------- */
    const RC = { ref: 2, rate: 3, obs: 4, area: 5, cond: 6, crit: 7, cause: 8, eff: 9, rec: 10, amt: 11, agree: 12, act: 13, own: 14, due: 15, st: 16, done: 17, late: 18, note: 19 };
    const RW = [2, 8, 10, 32, 20, 40, 34, 28, 32, 38, 13, 13, 36, 16, 13, 13, 13, 11, 34, 2];
    const rg = c => `Register!$${L(c)}$${R1}:$${L(c)}$${RL}`;
    const reg = IAX.sheet('Register', RW, { portrait: false, hf, freeze: { row: 7, col: 4 }, titles: '$6:$7', zoom: 100, tab: 'B5483A', filter: IAX.ref(7, 2) + ':' + IAX.ref(RL, 19) });
    reg.height(1, 6);
    if (logo) { const h = 30, w = Math.min(120, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); reg.images.push({ png: logo.png, x: 10, y: 6, w, h: hh, alt: 'Client logo' }); }
    reg.set(2, 2, KICK, { font: { b: true, sz: 8, c: C.mute }, al: { v: 'bottom' } }); reg.height(2, logo ? 40 : 16);
    reg.set(3, 2, 'Observations and management response', { font: { name: 'Cambria', sz: 18, c: C.ink }, al: { v: 'center' } }); reg.height(3, 30);
    for (let c = 2; c <= 19; c++) reg.style(4, c, { border: { b: ['medium', C.gold] } }); reg.height(4, 5);
    reg.set(5, 2, 'Please complete the cream columns: say whether you agree, what will be done, who is responsible, by when, and the status. Colours and the Dashboard update on their own.', { font: { i: true, sz: 9, c: C.sub }, al: { v: 'center' } }); reg.height(5, 20);
    const band = (c1, c2, t, fill, fc) => reg.merge(6, c1, 6, c2, t, { font: { b: true, sz: 9, c: fc }, fill, al: { h: 'left', v: 'center', indent: 1 }, border: { l: ['thin', C.white] } });
    band(2, 11, 'AUDITOR\'S OBSERVATION', 'E6E0D2', C.ink); band(12, 17, 'MANAGEMENT\'S RESPONSE  —  PLEASE COMPLETE', 'F2E3B3', '5E4A12'); band(18, 19, 'FOLLOW-UP', 'E6E0D2', C.ink); reg.height(6, 20);
    const HD = [[2, 'Ref.', 'center'], [3, 'Rating', 'center'], [4, 'Observation', 'left'], [5, 'Area', 'left'], [6, 'What we found', 'left'], [7, 'What should happen (criteria)', 'left'], [8, 'Cause', 'left'], [9, 'Why it matters', 'left'], [10, 'What we recommend', 'left'], [11, 'Impact (₹)', 'right'],
      [12, 'Agree?', 'center'], [13, 'Action agreed', 'left'], [14, 'Owner', 'left'], [15, 'Target date', 'center'], [16, 'Status', 'center'], [17, 'Date closed', 'center'], [18, 'Days overdue', 'center'], [19, 'Auditor\'s follow-up note', 'left']];
    for (const [c, t, h] of HD) reg.set(7, c, t, c >= 12 && c <= 17 ? { ...ST.th(h), fill: 'F2E3B3' } : ST.th(h)); reg.height(7, 30);
    const dateV = v => (v && /^\d{4}-\d{2}-\d{2}/.test(v)) ? { date: String(v).slice(0, 10) } : '';
    for (let i = 0; i < T; i++) {
      const r = R1 + i, x = all[i], z = i % 2 === 1, td = (h, e = {}) => ({ ...ST.td(h, { z }), ...e }), ip = (h, e = {}) => ({ ...ST.td(h), ...INP, ...e });
      if (x) {
        reg.set(r, RC.ref, x.ref, td('center')); reg.set(r, RC.rate, RTX[x.r], ST.pill(x.r)); reg.set(r, RC.obs, x.t, td('left', { font: { b: true, sz: 10, c: C.ink } })); reg.set(r, RC.area, x.area, td('left'));
        reg.set(r, RC.cond, x.cond || '', td('left')); reg.set(r, RC.crit, x.crit || '—', td('left')); reg.set(r, RC.cause, x.cause || '—', td('left')); reg.set(r, RC.eff, x.eff || '', td('left')); reg.set(r, RC.rec, x.rec || '', td('left'));
        reg.set(r, RC.amt, x.amt || '', numSt(x.amt, td('right')));
        reg.set(r, RC.agree, '', ip('center')); reg.set(r, RC.act, x.resp || '', ip('left')); reg.set(r, RC.own, x.owner || '', ip('left')); reg.set(r, RC.due, dateV(x.due), ip('center', { num: DT }));
        reg.set(r, RC.st, x.st || 'Open', ip('center')); reg.set(r, RC.done, '', ip('center', { num: DT }));
        const ln = Math.max(...[[x.t, 32, 1], [x.cond, 40], [x.crit, 34], [x.cause, 28], [x.eff, 32], [x.rec, 38], [x.resp, 36], [x.area, 20]].map(([t, w]) => lines(String(t || ''), w, 10))); reg.height(r, Math.max(30, Math.min(150, ln * lh(10) + 6)));
      } else {
        for (let c = RC.ref; c <= RC.amt; c++) reg.set(r, c, '', { ...ST.td(c === 3 || c === 2 ? 'center' : 'left', { z }), num: c === RC.amt ? IN0 : undefined });
        for (const c of [RC.agree, RC.act, RC.own, RC.due, RC.st, RC.done]) reg.set(r, c, '', ip(c === RC.act || c === RC.own ? 'left' : 'center', c === RC.due || c === RC.done ? { num: DT } : {})); reg.height(r, 20);
      }
      reg.set(r, RC.late, { f: `IF(OR(${IAX.ref(r, RC.due)}="",${IAX.ref(r, RC.st)}="Closed",${IAX.ref(r, RC.st)}="Implemented"),"",IF(TODAY()>${IAX.ref(r, RC.due)},TODAY()-${IAX.ref(r, RC.due)},""))` }, td('center', { font: { b: true, sz: 10, c: C.ink }, num: '0' }));
      reg.set(r, RC.note, '', ip('left'));
    }
    reg.list(R1, RC.agree, RL, RC.agree, ['Agree', 'Partly agree', 'Disagree']); reg.list(R1, RC.st, RL, RC.st, STATUS);
    const sq = (c1, c2) => `${IAX.ref(R1, c1)}:${IAX.ref(RL, c2 || c1)}`, stC = `$${L(RC.st)}${R1}`, dueC = `$${L(RC.due)}${R1}`;
    reg.condfmt(sq(RC.st), [{ f: `${stC}="Closed"`, font: GREEN[1], fill: GREEN[0], b: true }, { f: `${stC}="Implemented"`, font: GREEN[1], fill: GREEN[0] }, { f: `${stC}="In progress"`, font: AMB[1], fill: AMB[0] }, { f: `${stC}="Not accepted"`, font: RED[1], fill: RED[0] }]);
    reg.condfmt(sq(RC.due), [{ f: `AND(${dueC}<>"",${dueC}<TODAY(),${stC}<>"Closed",${stC}<>"Implemented")`, font: RED[1], fill: RED[0], b: true }]);
    reg.condfmt(sq(RC.late), [{ f: `AND(ISNUMBER($${L(RC.late)}${R1}),$${L(RC.late)}${R1}>0)`, font: RED[1], fill: RED[0], b: true }]);
    reg.condfmt(sq(RC.ref, RC.amt), [{ f: `${stC}="Closed"`, font: C.mute }]);

    /* ---------- Dashboard ---------- */
    const W = [2, ...Array(12).fill(12.5), 2], S = IAX.sheet('Dashboard', W, { portrait: true, onePage: true, hf, zoom: 100, tab: '7A3E2F' });
    const H2 = (r, t) => { S.merge(r, 2, r, 13, t, { font: { name: 'Cambria', b: true, sz: 12, c: C.ink }, border: { b: ['thin', C.ink] }, al: { v: 'bottom' } }); S.height(r, 24); };
    S.height(1, 8);
    if (logo) { const h = 44, w = Math.min(170, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); S.images.push({ png: logo.png, x: 14, y: 10, w, h: hh, alt: 'Client logo' }); }
    S.merge(2, 2, 2, 13, 'INTERNAL AUDIT  ·  CLIENT COPY  ·  ' + status.toUpperCase(), { font: { b: true, sz: 8, c: C.mute }, al: { h: 'right', v: 'top' } }); S.height(2, 54);
    S.merge(3, 2, 3, 13, cname, { font: { name: 'Cambria', sz: 24, c: C.ink }, al: { v: 'center' } }); S.height(3, 36);
    S.merge(4, 2, 4, 13, area + (periods ? '   ·   ' + periods : ''), { font: { name: 'Cambria', sz: 12, c: C.sub }, al: { v: 'center' } }); S.height(4, 22);
    for (let c = 2; c <= 13; c++) S.style(5, c, { border: { b: ['medium', C.gold] } }); S.height(5, 6); S.height(6, 12);
    const tile = (i, label, f, fill, fc, num) => { const c1 = 2 + i * 2;
      S.merge(7, c1, 7, c1 + 1, label, { font: { b: true, sz: 8, c: fc }, fill, al: { h: 'center', v: 'bottom' }, border: { l: ['thin', C.white] } });
      S.merge(8, c1, 8, c1 + 1, f, { font: { name: 'Cambria', b: true, sz: 24, c: fc }, fill, num, al: { h: 'center', v: 'center' }, border: { l: ['thin', C.white] } }); };
    const cntR = k => ({ f: n ? `COUNTIF(${rg(RC.rate)},"${RTX[k]}")` : '0' });
    const OVER = `COUNTIFS(${rg(RC.due)},"<"&TODAY(),${rg(RC.due)},"<>",${OPEN_NOT(rg(RC.st))},${rg(RC.ref)},"<>")`;
    S.height(7, 18); S.height(8, 46);
    tile(0, 'OBSERVATIONS', { f: n ? `COUNTA(${rg(RC.ref)})` : '0' }, C.label, C.ink);
    tile(1, 'HIGH', cntR('H'), RT.H[1], RT.H[2]); tile(2, 'MEDIUM', cntR('M'), RT.M[1], RT.M[2]); tile(3, 'LOW', cntR('L'), RT.L[1], RT.L[2]);
    tile(4, 'OVERDUE', { f: n ? OVER : '0' }, C.label, C.ink);
    tile(5, 'CLOSED', { f: n ? `IF(COUNTA(${rg(RC.ref)})=0,0,COUNTIF(${rg(RC.st)},"Closed")/COUNTA(${rg(RC.ref)}))` : '0' }, C.label, C.ink, '0%');
    S.condfmt('J7:K8', [{ f: '$J$8>0', font: RED[1], fill: RED[0] }, { f: '$J$8=0', font: GREEN[1], fill: GREEN[0] }]);
    S.merge(9, 2, 9, 13, { f: n ? `"Still open: "&COUNTIFS(${OPEN_NOT(rg(RC.st))},${rg(RC.ref)},"<>")&"      ·      Financial impact noted: ₹ "&TEXT(SUM(${rg(RC.amt)}),"[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0")` : '"No observations were raised."' }, { font: { sz: 9, c: C.sub }, al: { h: 'center', v: 'center' } }); S.height(9, 20);
    S.height(10, 8);
    S.merge(11, 2, 11, 3, 'Overall opinion', { ...ST.lab, al: { v: 'center', indent: 1 } }); S.merge(11, 4, 11, 6, op, ST.op(op, 12));
    S.merge(11, 7, 11, 13, OPDEF[op] || '', { ...ST.p, al: { v: 'center', wrap: true, indent: 1 } }); S.height(11, 50); S.height(12, 12);
    /* tables first (the charts read them), laid out below the charts */
    const CH1 = 14, CHR = 16;                     /* chart band: rows 14 .. 14+CHR-1 */
    H2(13, 'Where things stand');
    for (let r = CH1; r < CH1 + CHR; r++) S.height(r, 19);
    let r = CH1 + CHR + 1;
    H2(r, 'By area'); r++; S.height(r, 4); r++;
    for (const [t, a, b, h] of [['Area', 2, 5, 'left'], ['High', 6, 6, 'center'], ['Medium', 7, 7, 'center'], ['Low', 8, 8, 'center'], ['Total', 9, 9, 'center'], ['Open', 10, 10, 'center'], ['Overdue', 11, 11, 'center'], ['Impact (₹)', 12, 13, 'right']]) S.merge(r, a, r, b, t, ST.th(h)); S.height(r, 22); r++;
    const areas = [...new Set([...procs.map(p => p.f.name), ...all.map(x => x.area)])], ar0 = r;
    for (const ar of areas) {
      const q = `"${ar.replace(/"/g, '""')}"`, z = (r - ar0) % 2 === 1, td = h => ST.td(h, { z }), A = rg(RC.area);
      S.merge(r, 2, r, 5, ar, td('left'));
      ['High', 'Medium', 'Low'].forEach((k, i) => S.set(r, 6 + i, { f: n ? `COUNTIFS(${A},${q},${rg(RC.rate)},"${k}")` : '0' }, td('center')));
      S.set(r, 9, { f: `SUM(${IAX.ref(r, 6)}:${IAX.ref(r, 8)})` }, { ...td('center'), font: { b: true, sz: 10, c: C.ink } });
      S.set(r, 10, { f: n ? `COUNTIFS(${A},${q},${OPEN_NOT(rg(RC.st))})` : '0' }, td('center'));
      S.set(r, 11, { f: n ? `COUNTIFS(${A},${q},${rg(RC.due)},"<"&TODAY(),${rg(RC.due)},"<>",${OPEN_NOT(rg(RC.st))})` : '0' }, td('center'));
      S.merge(r, 12, r, 13, { f: n ? `SUMIFS(${rg(RC.amt)},${A},${q})` : '0' }, numSt(1, td('right')));
      S.height(r, 20); r++;
    }
    const ar1 = r - 1; S.merge(r, 2, r, 5, 'Total', ST.tot('left'));
    for (let c = 6; c <= 11; c++) S.set(r, c, { f: `SUM(${IAX.ref(ar0, c)}:${IAX.ref(ar1, c)})` }, ST.tot('center'));
    S.merge(r, 12, r, 13, { f: `SUM(${IAX.ref(ar0, 12)}:${IAX.ref(ar1, 12)})` }, ST.tot('right', IN0)); S.height(r, 20);
    S.condfmt(`${IAX.ref(ar0, 11)}:${IAX.ref(r, 11)}`, [{ f: `${IAX.ref(ar0, 11)}>0`, font: RED[1], b: true }]);
    r++; S.merge(r, 2, r, 13, { f: n ? `IF(${IAX.ref(r - 1, 9)}=COUNTA(${rg(RC.ref)}),"✔  Check: the totals above agree with the Register.","✖  Check: the totals above do not agree with the Register. An area on the Register may have been renamed.")` : '"✔  Check: nothing to compare."' }, { font: { i: true, sz: 9, c: C.sub }, al: { v: 'center' } }); S.height(r, 20);
    S.condfmt(`B${r}`, [{ f: `LEFT($B$${r},1)="✖"`, font: RED[1], b: true }, { f: `LEFT($B$${r},1)="✔"`, font: GREEN[1] }]);
    r += 2;
    /* progress on actions */
    H2(r, 'Progress on actions'); r++; S.height(r, 4); r++;
    for (const [t, a, b, h] of [['Status', 2, 5, 'left'], ['Count', 6, 7, 'center'], ['Share', 8, 9, 'center']]) S.merge(r, a, r, b, t, ST.th(h)); S.height(r, 22); r++;
    const st0 = r;
    STATUS.forEach((st, i) => { const z = i % 2 === 1; S.merge(r, 2, r, 5, st, ST.td('left', { z })); S.merge(r, 6, r, 7, { f: n ? `COUNTIF(${rg(RC.st)},"${st}")` : '0' }, ST.td('center', { z }));
      S.merge(r, 8, r, 9, { f: n ? `IF(COUNTA(${rg(RC.ref)})=0,0,${IAX.ref(r, 6)}/COUNTA(${rg(RC.ref)}))` : '0' }, { ...ST.td('center', { z }), num: '0%' }); S.height(r, 20); r++; });
    const st1 = r - 1; r++;
    /* most serious */
    H2(r, 'Most serious observations (the first five on the Register)'); r++; S.height(r, 4); r++;
    for (const [t, a, b, h] of [['Ref.', 2, 2, 'center'], ['Rating', 3, 3, 'center'], ['Observation', 4, 8, 'left'], ['Owner', 9, 10, 'left'], ['Target date', 11, 11, 'center'], ['Status', 12, 13, 'center']]) S.merge(r, a, r, b, t, ST.th(h)); S.height(r, 22); r++;
    const tp0 = r;
    for (let i = 0; i < 5; i++) { const rr = R1 + i, z = i % 2 === 1, fx = c => ({ f: `IF(Register!${IAX.ref(rr, RC.ref)}="","",Register!${IAX.ref(rr, c)}&"")` });
      S.set(r, 2, fx(RC.ref), ST.td('center', { z })); S.set(r, 3, fx(RC.rate), { ...ST.td('center', { z }), font: { b: true, sz: 9, c: C.ink } }); S.merge(r, 4, r, 8, fx(RC.obs), { ...ST.td('left', { z }), font: { b: true, sz: 10, c: C.ink } });
      S.merge(r, 9, r, 10, fx(RC.own), ST.td('left', { z })); S.set(r, 11, { f: `IF(Register!${IAX.ref(rr, RC.due)}="","",Register!${IAX.ref(rr, RC.due)})` }, { ...ST.td('center', { z }), num: DT }); S.merge(r, 12, r, 13, fx(RC.st), ST.td('center', { z })); S.height(r, 22); r++; }
    S.condfmt(`C${tp0}:C${r - 1}`, [{ f: `$C${tp0}="High"`, font: RT.H[2], fill: RT.H[1], b: true }, { f: `$C${tp0}="Medium"`, font: RT.M[2], fill: RT.M[1], b: true }, { f: `$C${tp0}="Low"`, font: RT.L[2], fill: RT.L[1], b: true }]);
    S.condfmt(`L${tp0}:M${r - 1}`, [{ f: `OR($L${tp0}="Closed",$L${tp0}="Implemented")`, font: GREEN[1], fill: GREEN[0] }, { f: `$L${tp0}="In progress"`, font: AMB[1], fill: AMB[0] }]);
    r++;
    /* what worked */
    const okp = procs.filter(p => p.tone === 'ok');
    H2(r, 'Where controls worked'); r++; S.height(r, 4); r++;
    if (okp.length) okp.slice(0, 8).forEach((p, i) => { const z = i % 2 === 1; S.set(r, 2, '✔', { font: { b: true, sz: 11, c: GREEN[1] }, fill: z ? C.zebra : undefined, border: { b: ['thin', C.hair] }, al: { h: 'center', v: 'center' } }); S.merge(r, 3, r, 5, p.f.name, ST.td('left', { z, b: true })); S.merge(r, 6, r, 13, String(p.f.plain || 'No exceptions noted.').slice(0, 180), ST.td('left', { z })); S.height(r, 24); r++; });
    else { S.merge(r, 2, r, 13, 'No area was free of exceptions in this review.', { font: { i: true, sz: 10, c: C.sub }, al: { indent: 1 } }); S.height(r, 20); r++; }
    r++; S.merge(r, 2, r, 13, 'Start with the Read me sheet if this is your first time in the workbook.', { ...ST.link }); S.link(r, 2, "'Read me'!A1"); S.height(r, 20);
    /* charts read the tables above */
    const CA = `Dashboard!$B$${ar0}:$B$${ar1}`;
    S.chart({ type: 'bar', stacked: true, title: 'Observations by area', cats: CA, from: [1, CH1 - 1], to: [7, CH1 - 1 + CHR], series: [
      { name: 'High', ref: `Dashboard!$F$${ar0}:$F$${ar1}`, color: 'B5483A' }, { name: 'Medium', ref: `Dashboard!$G$${ar0}:$G$${ar1}`, color: 'C58A1B' }, { name: 'Low', ref: `Dashboard!$H$${ar0}:$H$${ar1}`, color: '4E7A5A' }] });
    S.chart({ type: 'col', title: 'Actions by status', cats: `Dashboard!$B$${st0}:$B$${st1}`, from: [7, CH1 - 1], to: [13, CH1 - 1 + CHR], legend: false, gap: 45, series: [
      { name: 'Actions', ref: `Dashboard!$F$${st0}:$F$${st1}`, color: '7A3E2F', label: '211F1C', points: ['B5483A', 'C58A1B', '7FA088', 'A6A6A6', '4E7A5A'] }] });

    /* ---------- Work done ---------- */
    const OC = { ok: ST.pill('L'), warn: ST.pill('M'), bad: ST.pill('H'), none: ST.pill('') };
    const work = DataSheet('Work done', 'Work done', KICK,
      [{ h: 'Ref.', w: 8, k: 'c' }, { h: 'Area', w: 30, k: 'b' }, { h: 'What we looked at', w: 56 }, { h: 'Outcome', w: 24, k: 'c' }, { h: 'Exceptions', w: 12, k: 'n' }, { h: 'Amount involved (₹)', w: 18, k: 'n' }],
      procs.map(p => [p.wp, p.f.name, String(p.f.plain || '').slice(0, 400), { v: OUTCOME[p.tone], st: OC[p.tone] }, p.f.problems.length + p.obs.filter(o => !p.f.problems.some(q => sameT(q.t, o.title))).length, Math.round(p.f.money || 0) || '']),
      { hf, tab: 'C58A1B', logo, freezeCol: 3, sub: 'Outcome: green = no exceptions noted, amber = exceptions noted, red = significant exceptions, grey = not performed.', empty: 'No procedures yet.' });

    /* ---------- Checklist ---------- */
    const steps = [];
    for (const a of audits) for (const it of (a.items || [])) steps.push([a.title, it.q, { v: { ok: 'Satisfactory', ex: 'Exception', na: 'Not applicable' }[it.r] || 'Not tested', st: it.r === 'ok' ? ST.pill('L') : it.r === 'ex' ? ST.pill('H') : ST.pill('') }, it.n || '']);
    const chk = DataSheet('Checklist', 'Audit checklist', KICK,
      [{ h: 'Audit', w: 24 }, { h: 'Audit step', w: 62, k: 'b' }, { h: 'Result', w: 16, k: 'c' }, { h: 'Working note', w: 44 }], steps, { hf, tab: '7F7F7F', logo, freezeCol: 0, empty: 'No checklist steps.' });

    /* ---------- Read me ---------- */
    const G = Page('Read me', { hf, tab: '7F7F7F' }); G.head(KICK, 'Read me', logo);
    G.h2('About this workbook');
    G.para('This workbook gives ' + cname + ' the results of the internal audit of ' + area + (periods ? ' for ' + periods : '') + ', and a place to record management\'s response. It is a working file: please complete it, do not just read it.');
    G.h2('How to use it');
    G.bullets(['Open the Register. For each observation choose Agree, Partly agree or Disagree, write the action, name the owner, set a target date and keep the status up to date.', 'The Dashboard counts and charts update by themselves. Days overdue appears once a target date has passed and the action is still open.', 'To add an observation of your own, use the next empty cream row. Keep the Area name the same as in the table on the Dashboard so it is counted.', 'Please return the completed file by the date agreed with us. We will confirm closed items before the next review.']);
    G.h2('Colours');
    G.table([{ h: 'You will see', span: 3, k: 'b' }, { h: 'It means', span: 9 }], [[{ v: 'Cream cell', st: { ...ST.td('left', { b: true }), ...INP } }, 'Please complete this cell.'], [{ v: 'Red date or number', st: { ...ST.td('left', { b: true }), font: { b: true, sz: 10, c: RED[1] }, fill: RED[0] } }, 'The target date has passed and the action is not closed.'], [{ v: 'Green status', st: { ...ST.td('left', { b: true }), font: { b: true, sz: 10, c: GREEN[1] }, fill: GREEN[0] } }, 'Implemented or closed.'], [{ v: 'Amber status', st: { ...ST.td('left', { b: true }), font: { b: true, sz: 10, c: AMB[1] }, fill: AMB[0] } }, 'Action in progress.'], ['Grey text on a row', 'The item is closed.']]);
    G.h2('Ratings');
    G.table([{ h: 'Rating', span: 2, k: 'r' }, { h: 'What it means', span: 7 }, { h: 'Please act', span: 3 }], ['H', 'M', 'L'].map(k => [k, RDEF[k][0], RDEF[k][1]]));
    G.h2('Status');
    G.table([{ h: 'Status', span: 2, k: 'b' }, { h: 'When to use it', span: 10 }], [['Open', 'Not started.'], ['In progress', 'Action agreed and under way.'], ['Implemented', 'Done, waiting for us to confirm.'], ['Not accepted', 'Management does not agree. Please say why in the Action agreed column.'], ['Closed', 'We have confirmed the fix.']]);
    G.h2('Limits of our work');
    G.para('Our work was done on a test basis and relied on information provided by management. It was not designed to find every weakness or every error, and it is not an audit of the financial statements. This workbook is for ' + cname + ' only and should not be shared with others without our written consent.');
    const prepBy = audits.map(a => whoN(a.prepBy)).filter(Boolean)[0] || '', revBy = audits.map(a => whoN(a.revBy)).filter(Boolean)[0] || '';
    G.h2('Document control and sign-off');
    G.kv([['Version', final ? '1.0 (final)' : '0.1 (draft for discussion)'], ['Issued', fmtD(date) + ' by ' + firmName()], ['Prepared by', prepBy || '—'], ['Reviewed by', revBy || '—'], ['Accepted for ' + cname, { v: '' , st: { ...ST.val(), ...INP } }.v || '', { st: { ...ST.val(), ...INP } }], ['Name, designation and date', '', { st: { ...ST.val(), ...INP } }]], 3);
    const gs = G.out();

    return { sheets: [S, reg, work, chk, gs], props: { title: 'Internal audit – client copy – ' + cname, subject: area, author: firmName(), company: firmName(), keywords: 'internal audit; ' + periods, category: status } };
  }

  window.buildClient = buildClient;
  /* the app asks for buildReport(...) and hands it to SA_XLSX.book: give it the new workbook */
  window.buildIA = buildIA;
  buildReport = function (audits, opt = {}) { const R = buildIA(audits, opt); const arr = R.sheets; arr.__ia = R.props; return arr; };
  const _book = SA_XLSX.book; SA_XLSX.book = function (sheets) { return sheets && sheets.__ia ? IAX.book(sheets, sheets.__ia) : _book(sheets); };
  /* the per-procedure Excel (ACT.xProc) and the report sheets used by other exports */
  ACT.xProc = async t => { const a = A(), c = C(), k = t.dataset.v; toast('Preparing Excel…'); const R = buildIA([a], { only: k }); const blob = new Blob([IAX.book(R.sheets, R.props)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); const u = URL.createObjectURL(blob), el = document.createElement('a'); el.href = u; el.download = fileSafe((PR[k]?.n || k) + ' - ' + c.name + ' - ' + (a.period || a.title)) + '.xlsx'; el.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
})();
