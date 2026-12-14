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

  /* ===== Client copy: management workbook =====
     Built the way a finance analyst builds one: inputs (Register) -> calculations (Analysis) -> presentation (Dashboard), with
     checks and an assumptions cell. Dashboard: KPIs, exposure, ageing of actions, heat map, key messages, largest exposures, owners.
     Everything on the Dashboard is a formula; nothing is typed in except the yellow cells. */
  function buildClient(audits, opt = {}) {
    const D = collect(audits, opt), { cl, procs, op, IA, DA, final } = D; audits = D.audits;
    const cname = cl.map(c => c.name).join(', '), periods = [...new Set(audits.map(a => a.period).filter(Boolean))].join(', '), area = audits.map(a => a.title).join('; ');
    const status = final ? 'Final' : 'Draft', date = today();
    const logo = cl.length === 1 && typeof clogoPng === 'function' ? clogoPng(cl[0]) : null;
    const hf = { l: cname + '  |  Internal audit', r: 'Private and confidential', fl: firmName(), fc: '', fr: status + '  ' + fmtD(date) };
    const all = [...IA, ...DA], n = all.length, T = n + 25, R1 = 7, RL = R1 + T - 1;
    const RTX = { H: 'High', M: 'Medium', L: 'Low' };
    const P = { ink: '1F2933', slate: '2F4858', mid: '5B7C8D', line: 'CBD5DB', band: 'E8EEF1', pale: 'F6F8FA', white: 'FFFFFF', red: 'C0504D', amb: 'E3A92C', grn: '6AA173', rT: 'A32A2A', aT: '8A5A00', gT: '2F6B3A', rF: 'F6DEDC', aF: 'FBEFD0', gF: 'E1EFE4', inp: 'FFF8DC', inh: 'E9C46A' };
    const RCOL = { H: P.rT, M: P.aT, L: P.gT };
    const th = (h, fill, fc) => ({ font: { b: true, sz: 10, c: fc || P.white }, fill: fill || P.slate, border: { t: ['thin', P.slate], b: ['thin', P.slate], l: ['thin', P.white], r: ['thin', P.white] }, al: { h: h || 'left', v: 'center', wrap: true, indent: h === 'center' || h === 'right' ? 0 : 1 } });
    const td = (h, e = {}) => ({ font: { sz: 10, c: P.ink, ...(e.font || {}) }, border: { b: ['thin', P.line] }, al: { h: h || 'left', v: e.v || 'top', wrap: true, indent: h === 'center' || h === 'right' ? 0 : 1 }, fill: e.fill, num: e.num });
    const inp = (h, num) => td(h, { fill: P.inp, num });
    const sec = { font: { b: true, sz: 11, c: P.slate }, border: { b: ['medium', P.slate] }, al: { v: 'bottom' } };
    const L = c => IAX.ref(1, c).replace(/\d+/, ''), $ = (r, c) => `$${L(c)}$${r}`;
    const OPENx = st => `${st},"<>Closed",${st},"<>Implemented"`;
    const mk = (name, W, o = {}) => IAX.sheet(name, W, { portrait: o.portrait !== false, hf, zoom: 100, grid: o.grid, freeze: o.freeze, titles: o.titles, filter: o.filter, onePage: o.onePage, tab: o.tab });
    const ht = (txt, w, sz = 10) => Math.max(16, lines(String(txt || ''), w * 0.9, sz) * lh(sz) + 5);
    const ASOF = 'Notes!$B$6';

    /* ---------- Register (inputs) ---------- */
    const COLS = [['Ref.', 8, 'center'], ['Rating', 10, 'center'], ['Area', 20], ['Observation', 30], ['What we found', 40], ['What it should be (criteria)', 32], ['Cause', 26], ['Effect', 30], ['Recommendation', 36], ['Impact (Rs)', 13, 'right'],
      ['Management agrees?', 14, 'center'], ['Management comment and action', 36], ['Person responsible', 16], ['Target date', 12, 'center'], ['Status', 12, 'center'], ['Date closed', 12, 'center'],
      ['Days overdue', 10, 'center'], ['Falls due', 14, 'center'], ['Rank by impact', 9, 'center'], ['Our follow-up note', 30]];
    const c = { ref: 1, rate: 2, area: 3, obs: 4, cond: 5, crit: 6, cause: 7, eff: 8, rec: 9, amt: 10, agree: 11, act: 12, own: 13, due: 14, st: 15, done: 16, late: 17, bucket: 18, rank: 19, note: 20 };
    const rg = k => `Register!$${L(c[k])}$${R1}:$${L(c[k])}$${RL}`;
    const reg = mk('Register', COLS.map(x => x[1]), { portrait: false, grid: false, freeze: { row: 6, col: 2 }, titles: '$5:$6', filter: IAX.ref(6, 1) + ':' + IAX.ref(RL, 20), tab: P.slate });
    reg.height(1, logo ? 44 : 6);
    if (logo) { const h = 36, w = Math.min(150, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); reg.images.push({ png: logo.png, x: 4, y: 4, w, h: hh, alt: 'Client logo' }); }
    reg.set(2, 1, 'Register of observations', { font: { b: true, sz: 16, c: P.slate }, al: { v: 'center' } }); reg.height(2, 26);
    reg.set(3, 1, cname + '   |   ' + area + (periods ? '   |   ' + periods : ''), { font: { sz: 10, c: P.mid }, al: { v: 'center' } }); reg.height(3, 16);
    reg.set(4, 1, 'Management: please complete the yellow columns. The Dashboard and the Analysis sheet update from this register.', { font: { i: true, sz: 9, c: P.mid }, al: { v: 'center' } }); reg.height(4, 16);
    const band = (c1, c2, t, fill, fc) => reg.merge(5, c1, 5, c2, t, { font: { b: true, sz: 9, c: fc }, fill, al: { h: 'left', v: 'center', indent: 1 }, border: { l: ['thin', P.white], r: ['thin', P.white] } });
    band(1, 10, 'AUDITOR\'S OBSERVATION', P.band, P.slate); band(11, 16, 'MANAGEMENT\'S RESPONSE  (to be completed)', 'F5E3A8', '6B4E00'); band(17, 19, 'CALCULATED', P.band, P.slate); band(20, 20, 'FOLLOW-UP', P.band, P.slate); reg.height(5, 18);
    COLS.forEach(([h, , al], i) => reg.set(6, i + 1, h, i >= 10 && i <= 15 || i === 19 ? th(al, P.inh, P.ink) : th(al))); reg.height(6, 34);
    const dv = v => (v && /^\d{4}-\d{2}-\d{2}/.test(v)) ? { date: String(v).slice(0, 10) } : '';
    for (let i = 0; i < T; i++) {
      const r = R1 + i, x = all[i], z = i % 2 ? P.pale : undefined;
      const tdz = (h, e = {}) => td(h, { ...e, fill: z });
      if (x) {
        reg.set(r, c.ref, x.ref, tdz('center')); reg.set(r, c.rate, RTX[x.r], tdz('center', { font: { b: true, c: RCOL[x.r] } })); reg.set(r, c.area, x.area, tdz()); reg.set(r, c.obs, x.t, tdz('left', { font: { b: true } }));
        reg.set(r, c.cond, x.cond || '', tdz()); reg.set(r, c.crit, x.crit || '', tdz()); reg.set(r, c.cause, x.cause || '', tdz()); reg.set(r, c.eff, x.eff || '', tdz()); reg.set(r, c.rec, x.rec || '', tdz());
        reg.set(r, c.amt, x.amt || '', tdz('right', { num: IN0 }));
        reg.set(r, c.agree, '', inp('center')); reg.set(r, c.act, x.resp || '', inp()); reg.set(r, c.own, x.owner || '', inp()); reg.set(r, c.due, dv(x.due), inp('center', DT));
        reg.set(r, c.st, x.st || 'Open', inp('center')); reg.set(r, c.done, '', inp('center', DT)); reg.set(r, c.note, '', inp());
        reg.height(r, Math.min(160, Math.max(...[[x.t, 30], [x.area, 20], [x.cond, 40], [x.crit, 32], [x.cause, 26], [x.eff, 30], [x.rec, 36], [x.resp, 36]].map(([t, w]) => ht(t, w)))));
      } else {
        for (let k = 1; k <= 10; k++) reg.set(r, k, '', tdz(k === 10 ? 'right' : 'left', { num: k === 10 ? IN0 : undefined }));
        for (const k of [c.agree, c.act, c.own, c.due, c.st, c.done, c.note]) reg.set(r, k, '', inp(k === c.act || k === c.own || k === c.note ? 'left' : 'center', k === c.due || k === c.done ? DT : undefined)); reg.height(r, 16);
      }
      const d = IAX.ref(r, c.due), s = IAX.ref(r, c.st), rf = IAX.ref(r, c.ref), am = IAX.ref(r, c.amt), done = `OR(${s}="Closed",${s}="Implemented")`;
      reg.set(r, c.late, { f: `IF(OR(${d}="",${done}),"",IF(${ASOF}>${d},${ASOF}-${d},""))` }, tdz('center', { num: '0' }));
      reg.set(r, c.bucket, { f: `IF(OR(${rf}="",${done}),"",IF(${d}="","No date",IF(${d}<${ASOF},"Overdue",IF(${d}<=${ASOF}+30,"Within 30 days",IF(${d}<=${ASOF}+60,"31-60 days",IF(${d}<=${ASOF}+90,"61-90 days","Over 90 days"))))))` }, tdz('center'));
      reg.set(r, c.rank, { f: `IF(OR(${rf}="",${am}=""),"",RANK(${am},${rg('amt')})+COUNTIF(${$(R1, c.amt)}:${am},${am})-1)` }, tdz('center', { num: '0' }));
    }
    reg.list(R1, c.agree, RL, c.agree, ['Agree', 'Partly agree', 'Disagree']); reg.list(R1, c.st, RL, c.st, STATUS);
    const sq = k => `${IAX.ref(R1, c[k])}:${IAX.ref(RL, c[k])}`, st1 = `$${L(c.st)}${R1}`, d1 = `$${L(c.due)}${R1}`;
    reg.condfmt(sq('due'), [{ f: `AND(${d1}<>"",${d1}<${ASOF},${st1}<>"Closed",${st1}<>"Implemented")`, font: P.rT, fill: P.rF, b: true }]);
    reg.condfmt(sq('late'), [{ f: `AND(ISNUMBER($${L(c.late)}${R1}),$${L(c.late)}${R1}>0)`, font: P.rT, fill: P.rF, b: true }]);
    reg.condfmt(sq('st'), [{ f: `${st1}="Closed"`, font: P.gT, fill: P.gF, b: true }, { f: `${st1}="Implemented"`, font: P.gT, fill: P.gF }, { f: `${st1}="In progress"`, font: P.aT, fill: P.aF }, { f: `${st1}="Not accepted"`, font: P.rT, fill: P.rF }]);
    reg.condfmt(sq('bucket'), [{ f: `$${L(c.bucket)}${R1}="Overdue"`, font: P.rT, b: true }]);

    /* ---------- Analysis (calculations) ---------- */
    const AW = [36, 13, 13, 13, 13, 13, 13, 16, 14], an = mk('Analysis', AW, { portrait: false, grid: false, tab: P.mid });
    an.height(1, 8); an.set(2, 1, 'Analysis', { font: { b: true, sz: 16, c: P.slate }, al: { v: 'center' } }); an.height(2, 26);
    an.set(3, 1, 'Calculation sheet. The Dashboard reads everything from here, and this sheet reads the Register. Please do not type over formulas.', { font: { i: true, sz: 9, c: P.mid } }); an.height(3, 16);
    const A = {}; let ar = 5;
    const asec = t => { an.merge(ar, 1, ar, 9, t, sec); an.height(ar, 22); ar++; };
    const KEYS = [['n', 'Observations raised', `COUNTA(${rg('ref')})`, '0'], ['H', 'High', `COUNTIF(${rg('rate')},"High")`, '0'], ['M', 'Medium', `COUNTIF(${rg('rate')},"Medium")`, '0'], ['Lw', 'Low', `COUNTIF(${rg('rate')},"Low")`, '0'],
      ['open', 'Actions still open', `COUNTIFS(${OPENx(rg('st'))},${rg('ref')},"<>")`, '0'], ['over', 'Actions past their target date', `COUNTIFS(${rg('due')},"<"&${ASOF},${rg('due')},"<>",${OPENx(rg('st'))},${rg('ref')},"<>")`, '0'],
      ['closed', 'Closed', `COUNTIF(${rg('st')},"Closed")`, '0'], ['closedPct', 'Closed as % of observations', null, '0%'], ['exp', 'Financial exposure noted (Rs)', `SUM(${rg('amt')})`, IN0], ['expH', 'Exposure in High-rated observations (Rs)', `SUMIFS(${rg('amt')},${rg('rate')},"High")`, IN0],
      ['expHp', 'High-rated share of exposure', null, '0%'], ['expOpen', 'Exposure on actions still open (Rs)', `SUMIFS(${rg('amt')},${OPENx(rg('st'))},${rg('ref')},"<>")`, IN0], ['highOpen', 'High-rated observations still open', `COUNTIFS(${rg('rate')},"High",${OPENx(rg('st'))})`, '0'],
      ['next', 'Next target date (open actions)', null, DT]];
    asec('1.  Key figures'); an.set(ar, 1, 'Measure', th('left')); an.set(ar, 2, 'Value', th('right')); an.height(ar, 20); ar++;
    for (const [k, lab, f, fmt] of KEYS) { A[k] = `Analysis!$B$${ar}`; const rr = ar; let ff = f;
      if (k === 'closedPct') ff = `IF(${A.n.replace('Analysis!', '')}=0,0,${A.closed.replace('Analysis!', '')}/${A.n.replace('Analysis!', '')})`;
      if (k === 'expHp') ff = `IF(${A.exp.replace('Analysis!', '')}=0,0,${A.expH.replace('Analysis!', '')}/${A.exp.replace('Analysis!', '')})`;
      if (k === 'next') ff = `IF(COUNTIFS(${rg('due')},">="&${ASOF},${OPENx(rg('st'))},${rg('ref')},"<>")=0,"",_xlfn.MINIFS(${rg('due')},${rg('due')},">="&${ASOF},${OPENx(rg('st'))},${rg('ref')},"<>"))`;
      an.set(rr, 1, lab, td()); an.set(rr, 2, { f: n || k === 'next' ? ff : '0' }, td('right', { num: fmt })); ar++; }
    ar++;
    asec('2.  By area');
    ['Area', 'High', 'Medium', 'Low', 'Total', 'Open', 'Past target', 'Exposure (Rs)', 'Share of exposure'].forEach((h, i) => an.set(ar, i + 1, h, th(i === 0 ? 'left' : 'right'))); an.height(ar, 22); ar++;
    const areas = [...new Set([...procs.map(p => p.f.name), ...all.map(x => x.area)])], a0 = ar, a1 = ar + areas.length - 1, totRow = a1 + 1;
    for (const nm of areas) { const q = `"${nm.replace(/"/g, '""')}"`, Ar = rg('area');
      an.set(ar, 1, nm, td());
      ['High', 'Medium', 'Low'].forEach((k, i) => an.set(ar, 2 + i, { f: n ? `COUNTIFS(${Ar},${q},${rg('rate')},"${k}")` : '0' }, td('right', { num: '0' })));
      an.set(ar, 5, { f: `SUM(${IAX.ref(ar, 2)}:${IAX.ref(ar, 4)})` }, td('right', { num: '0', font: { b: true } }));
      an.set(ar, 6, { f: n ? `COUNTIFS(${Ar},${q},${OPENx(rg('st'))})` : '0' }, td('right', { num: '0' }));
      an.set(ar, 7, { f: n ? `COUNTIFS(${Ar},${q},${rg('due')},"<"&${ASOF},${rg('due')},"<>",${OPENx(rg('st'))})` : '0' }, td('right', { num: '0' }));
      an.set(ar, 8, { f: n ? `SUMIFS(${rg('amt')},${Ar},${q})` : '0' }, td('right', { num: IN0 }));
      an.set(ar, 9, { f: `IF(${$(totRow, 8)}=0,0,${IAX.ref(ar, 8)}/${$(totRow, 8)})` }, td('right', { num: '0%' })); ar++; }
    const tot = { font: { b: true, sz: 10, c: P.ink }, border: { t: ['thin', P.ink], b: ['double', P.ink] }, al: { h: 'right', v: 'center' } };
    an.set(ar, 1, 'Total', { ...tot, al: { h: 'left', v: 'center', indent: 1 } }); for (let k = 2; k <= 8; k++) an.set(ar, k, { f: `SUM(${IAX.ref(a0, k)}:${IAX.ref(a1, k)})` }, k === 8 ? { ...tot, num: IN0 } : { ...tot, num: '0' }); an.set(ar, 9, { f: `SUM(${IAX.ref(a0, 9)}:${IAX.ref(a1, 9)})` }, { ...tot, num: '0%' }); ar += 2;
    asec('3.  Status of actions'); ['Status', 'Number', 'Share', 'Exposure (Rs)'].forEach((h, i) => an.set(ar, i + 1, h, th(i === 0 ? 'left' : 'right'))); an.height(ar, 22); ar++;
    const s0 = ar; for (const st of STATUS) { an.set(ar, 1, st, td()); an.set(ar, 2, { f: n ? `COUNTIF(${rg('st')},"${st}")` : '0' }, td('right', { num: '0' })); an.set(ar, 3, { f: `IF(${A.n.replace('Analysis!', '')}=0,0,${IAX.ref(ar, 2)}/${A.n.replace('Analysis!', '')})` }, td('right', { num: '0%' })); an.set(ar, 4, { f: n ? `SUMIFS(${rg('amt')},${rg('st')},"${st}")` : '0' }, td('right', { num: IN0 })); ar++; }
    const s1 = ar - 1; ar++;
    asec('4.  When open actions fall due'); ['Falls due', 'Number', 'Exposure (Rs)'].forEach((h, i) => an.set(ar, i + 1, h, th(i === 0 ? 'left' : 'right'))); an.height(ar, 22); ar++;
    const BK = ['Overdue', 'Within 30 days', '31-60 days', '61-90 days', 'Over 90 days', 'No date'], b0 = ar;
    for (const b of BK) { an.set(ar, 1, b, td()); an.set(ar, 2, { f: n ? `COUNTIF(${rg('bucket')},"${b}")` : '0' }, td('right', { num: '0' })); an.set(ar, 3, { f: n ? `SUMIFS(${rg('amt')},${rg('bucket')},"${b}")` : '0' }, td('right', { num: IN0 })); ar++; }
    const b1 = ar - 1; ar++;
    asec('5.  By person responsible  (type the names in the yellow cells)'); ['Person responsible', 'Open', 'Past target', 'Exposure open (Rs)'].forEach((h, i) => an.set(ar, i + 1, h, th(i === 0 ? 'left' : 'right'))); an.height(ar, 22); ar++;
    const owners = [...new Set(all.map(x => x.owner).filter(Boolean))].slice(0, 8), o0 = ar;
    for (let i = 0; i < 8; i++) { const nm = IAX.ref(ar, 1);
      an.set(ar, 1, owners[i] || '', inp('left'));
      an.set(ar, 2, { f: `IF(${nm}="","",COUNTIFS(${rg('own')},${nm},${OPENx(rg('st'))}))` }, td('right', { num: '0' }));
      an.set(ar, 3, { f: `IF(${nm}="","",COUNTIFS(${rg('own')},${nm},${rg('due')},"<"&${ASOF},${rg('due')},"<>",${OPENx(rg('st'))}))` }, td('right', { num: '0' }));
      an.set(ar, 4, { f: `IF(${nm}="","",SUMIFS(${rg('amt')},${rg('own')},${nm},${OPENx(rg('st'))}))` }, td('right', { num: IN0 })); ar++; }
    const o1 = ar - 1; ar++;
    asec('6.  Largest exposures'); ['Rank', 'Ref.', 'Observation', '', 'Area', 'Rating', 'Exposure (Rs)', 'Cumulative share', 'Status'].forEach((h, i) => an.set(ar, i + 1, h, th(i === 0 || i === 1 || i === 5 || i === 8 ? 'center' : i >= 6 ? 'right' : 'left'))); an.merge(ar, 3, ar, 4, 'Observation', th('left')); an.height(ar, 22); ar++;
    const t0 = ar; for (let k = 1; k <= 5; k++) { const ix = col => `IFERROR(INDEX(${rg(col)},MATCH(${k},${rg('rank')},0)),"")`;
      an.set(ar, 1, k, td('center', { num: '0' })); an.set(ar, 2, { f: ix('ref') }, td('center')); an.merge(ar, 3, ar, 4, { f: ix('obs') }, td('left', { font: { b: true } })); an.set(ar, 5, { f: ix('area') }, td()); an.set(ar, 6, { f: ix('rate') }, td('center'));
      an.set(ar, 7, { f: `IF(${IAX.ref(ar, 2)}="","",${ix('amt')})` }, td('right', { num: IN0 })); an.set(ar, 8, { f: `IF(OR(${IAX.ref(ar, 2)}="",${A.exp.replace('Analysis!', '')}=0),"",SUM(${$(t0, 7)}:${IAX.ref(ar, 7)})/${A.exp.replace('Analysis!', '')})` }, td('right', { num: '0%' })); an.set(ar, 9, { f: ix('st') }, td('center')); an.height(ar, 22); ar++; }
    const t1 = ar - 1; ar++;
    asec('7.  Checks'); const ck0 = ar; const nn = A.n.replace('Analysis!', '');
    [['Areas add up to the number of observations', `IF(${IAX.ref(totRow, 5)}=${nn},"OK","CHECK")`], ['High + Medium + Low equals the number of observations', `IF(${A.H.replace('Analysis!', '')}+${A.M.replace('Analysis!', '')}+${A.Lw.replace('Analysis!', '')}=${nn},"OK","CHECK")`],
      ['Every observation has a valid status', `IF(SUM(${IAX.ref(s0, 2)}:${IAX.ref(s1, 2)})=${nn},"OK","CHECK")`], ['Exposure by area equals the total on the Register', `IF(ROUND(${IAX.ref(totRow, 8)}-${A.exp.replace('Analysis!', '')},0)=0,"OK","CHECK")`],
      ['Open actions by due date equal open actions', `IF(SUM(${IAX.ref(b0, 2)}:${IAX.ref(b1, 2)})=${A.open.replace('Analysis!', '')},"OK","CHECK")`]].forEach(([lab, f]) => { an.set(ar, 1, lab, td()); an.set(ar, 2, { f: n ? f : '"OK"' }, td('center', { font: { b: true, c: P.gT } })); ar++; });
    const ck1 = ar - 1; an.set(ar, 1, 'Overall', { ...tot, al: { h: 'left', v: 'center', indent: 1 } }); an.set(ar, 2, { f: `IF(COUNTIF(${IAX.ref(ck0, 2)}:${IAX.ref(ck1, 2)},"OK")=ROWS(${IAX.ref(ck0, 2)}:${IAX.ref(ck1, 2)}),"All checks OK","Review checks")` }, { ...tot, al: { h: 'center', v: 'center' } }); A.chk = `Analysis!$B$${ar}`;
    an.condfmt(`${IAX.ref(ck0, 2)}:${IAX.ref(ar, 2)}`, [{ f: `OR(${IAX.ref(ck0, 2)}="CHECK",${IAX.ref(ck0, 2)}="Review checks")`, font: P.rT, fill: P.rF, b: true }]);

    /* ---------- Dashboard (presentation) ---------- */
    const W = [1.5, ...Array(12).fill(11.5), 1.5], S = mk('Dashboard', W, { portrait: false, onePage: false, tab: P.slate });
    const tc = logo ? 4 : 2;
    S.height(1, 8); S.height(2, 50);
    if (logo) { const h = 44, w = Math.min(170, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); S.images.push({ png: logo.png, x: 12, y: 8, w, h: hh, alt: 'Client logo' }); }
    S.merge(2, tc, 2, 10, 'Internal audit dashboard', { font: { b: true, sz: 20, c: P.slate }, al: { v: 'center' } });
    S.merge(2, 11, 2, 13, status.toUpperCase(), { font: { b: true, sz: 10, c: P.mid }, al: { h: 'right', v: 'center' } });
    S.merge(3, tc, 3, 10, cname + '   |   ' + area + (periods ? '   |   ' + periods : ''), { font: { sz: 10, c: P.mid }, al: { v: 'center' } });
    S.merge(3, 11, 3, 13, { f: `"As at "&TEXT(${ASOF},"dd mmm yyyy")` }, { font: { sz: 10, c: P.mid }, al: { h: 'right', v: 'center' } }); S.height(3, 20);
    for (let k = 2; k <= 13; k++) S.style(4, k, { border: { b: ['medium', P.slate] } }); S.height(4, 5); S.height(5, 10);
    const card = (i, label, fx, fmt, cap, color, vsz) => { const c1 = 2 + i * 2, bd = { t: ['medium', color], l: ['medium', P.white], r: ['medium', P.white] };
      S.merge(6, c1, 6, c1 + 1, label, { font: { b: true, sz: 8, c: P.mid }, fill: P.pale, border: bd, al: { h: 'left', v: 'bottom', indent: 1 } });
      S.merge(7, c1, 7, c1 + 1, fx, { font: { b: true, sz: vsz || 22, c: P.ink }, fill: P.pale, border: { l: ['medium', P.white], r: ['medium', P.white] }, num: fmt, al: { h: 'left', v: 'center', indent: 1 } });
      S.merge(8, c1, 8, c1 + 1, cap, { font: { sz: 9, c: P.mid }, fill: P.pale, border: { l: ['medium', P.white], r: ['medium', P.white] }, al: { h: 'left', v: 'top', indent: 1, wrap: true } }); };
    S.height(6, 18); S.height(7, 36); S.height(8, 30);
    const opColor = { 'Satisfactory': P.grn, 'Needs improvement': P.amb, 'Unsatisfactory': P.red }[op] || P.mid;
    card(0, 'OVERALL OPINION', op, undefined, 'Auditor\'s overall assessment', opColor, 14);
    card(1, 'OBSERVATIONS', { f: A.n }, '0', { f: `"High "&${A.H}&"  |  Medium "&${A.M}&"  |  Low "&${A.Lw}` }, P.slate);
    card(2, 'EXPOSURE NOTED (Rs)', { f: A.exp }, IN0, { f: `TEXT(${A.expHp},"0%")&" is in High-rated observations"` }, P.slate, 20);
    card(3, 'ACTIONS STILL OPEN', { f: A.open }, '0', { f: `"of "&${A.n}&" observations"` }, P.amb);
    card(4, 'PAST TARGET DATE', { f: A.over }, '0', { f: `IF(${A.next}="","No future deadline set","Next deadline "&TEXT(${A.next},"dd mmm yyyy"))` }, P.red);
    card(5, 'CLOSED', { f: A.closedPct }, '0%', { f: `${A.closed}&" of "&${A.n}&" closed"` }, P.grn);
    S.condfmt('J7:K7', [{ f: `${A.over}>0`, font: P.rT }, { f: `${A.over}=0`, font: P.gT }]);
    S.height(9, 12);
    const H = (r, c1, c2, t) => { S.merge(r, c1, r, c2, t, sec); S.height(r, 22); };
    H(10, 2, 7, 'Where the exposure is (Rs)'); H(10, 8, 13, 'How the observations are spread'); const CR = 14, C1 = 11; for (let r = C1; r < C1 + CR; r++) S.height(r, 19);
    const C2 = C1 + CR + 1; S.height(C2 - 1, 10); H(C2, 2, 7, 'When open actions fall due'); H(C2, 8, 13, 'Status of actions'); const C3 = C2 + 1; for (let r = C3; r < C3 + CR; r++) S.height(r, 19);
    let r = C3 + CR + 1; S.height(r - 1, 10);
    H(r, 2, 7, 'Heat map: observations by area and rating'); H(r, 8, 13, 'Key messages'); r++;
    const hm0 = r;
    S.merge(r, 2, r, 4, 'Area', th('left')); S.set(r, 5, 'High', th('center', P.red)); S.set(r, 6, 'Medium', th('center', P.amb, P.ink)); S.set(r, 7, 'Low', th('center', P.grn)); S.height(r, 30); r++;
    areas.forEach((nm, i) => { const ar1 = a0 + i; S.merge(r, 2, r, 4, nm, td('left', { v: 'center' })); [2, 3, 4].forEach((k, j) => S.set(r, 5 + j, { f: `Analysis!${IAX.ref(ar1, k)}` }, { ...td('center', { v: 'center', num: '0' }), font: { b: true, sz: 11, c: P.ink } })); S.height(r, Math.max(24, ht(nm, 34))); r++; });
    const hm1 = r - 1;
    const shade = (col, dark, mid, lite, txt) => { const cl0 = `${col}${hm0 + 1}`; return [{ f: `${cl0}>=3`, fill: dark, font: txt, b: true }, { f: `${cl0}=2`, fill: mid, font: P.ink, b: true }, { f: `${cl0}=1`, fill: lite, font: P.ink, b: true }, { f: `${cl0}=0`, font: 'B8C2C8' }]; };
    S.condfmt(`E${hm0 + 1}:E${hm1}`, shade('E', P.red, 'E3A19B', P.rF, P.white)); S.condfmt(`F${hm0 + 1}:F${hm1}`, shade('F', P.amb, 'F0CB7A', P.aF, P.ink)); S.condfmt(`G${hm0 + 1}:G${hm1}`, shade('G', P.grn, 'A5CBAA', P.gF, P.white));
    /* key messages: formulas on the Analysis figures */
    const expA = `Analysis!$H$${a0}:$H$${a1}`, namA = `Analysis!$A$${a0}:$A$${a1}`;
    const MSG = n ? [
      `"1.  "&${A.H}&" of "&${A.n}&" observations are rated High; "&${A.highOpen}&" of them "&IF(${A.highOpen}=1,"is","are")&" still open."`,
      `IF(${A.exp}=0,"2.  No financial exposure has been quantified yet.","2.  "&INDEX(${namA},MATCH(MAX(${expA}),${expA},0))&" carries the largest exposure: Rs "&TEXT(MAX(${expA}),"${IN0}")&" ("&TEXT(MAX(${expA})/${A.exp},"0%")&" of the total).")`,
      `IF(${A.exp}=0,"3.  Exposure concentration cannot be shown until amounts are entered.","3.  The two largest items make up "&TEXT(IFERROR(Analysis!${IAX.ref(t0 + 1, 8)},1),"0%")&" of the exposure.")`,
      `"4.  "&${A.over}&" action"&IF(${A.over}=1," is","s are")&" past the target date"&IF(${A.next}="",".","; the next deadline is "&TEXT(${A.next},"dd mmm yyyy")&".")`,
      `"5.  "&${A.closed}&" of "&${A.n}&" observations are closed ("&TEXT(${A.closedPct},"0%")&"); Rs "&TEXT(${A.expOpen},"${IN0}")&" of exposure sits on actions still open."`] : [`"No observations were raised in this review."`];
    MSG.forEach((f, i) => { S.merge(hm0 + i, 8, hm0 + i, 13, { f }, { font: { sz: 10, c: P.ink }, border: { b: ['thin', P.line] }, al: { v: 'center', wrap: true, indent: 1 } }); });
    for (let k = hm0; k < hm0 + MSG.length; k++) S.height(k, Math.max(S.h[k] || 0, 34));
    r = Math.max(hm1, hm0 + MSG.length - 1) + 2; S.height(r - 1, 10);
    H(r, 2, 13, 'Largest exposures'); r++;
    S.set(r, 2, 'Rank', th('center')); S.set(r, 3, 'Ref.', th('center')); S.merge(r, 4, r, 7, 'Observation', th('left')); S.merge(r, 8, r, 9, 'Area', th('left')); S.set(r, 10, 'Rating', th('center')); S.set(r, 11, 'Exposure (Rs)', th('right')); S.set(r, 12, 'Cumulative', th('right')); S.set(r, 13, 'Status', th('center')); S.height(r, 22); r++;
    const tp0 = r; for (let k = 0; k < 5; k++) { const a = t0 + k, z = k % 2 ? P.pale : undefined, ref = col => ({ f: `Analysis!${IAX.ref(a, col)}` });
      S.set(r, 2, { f: `IF(Analysis!${IAX.ref(a, 2)}="","",Analysis!${IAX.ref(a, 1)})` }, td('center', { fill: z, num: '0', v: 'center' })); S.set(r, 3, ref(2), td('center', { fill: z, v: 'center' })); S.merge(r, 4, r, 7, ref(3), td('left', { fill: z, v: 'center', font: { b: true } })); S.merge(r, 8, r, 9, ref(5), td('left', { fill: z, v: 'center' }));
      S.set(r, 10, ref(6), td('center', { fill: z, v: 'center' })); S.set(r, 11, ref(7), td('right', { fill: z, v: 'center', num: IN0 })); S.set(r, 12, ref(8), td('right', { fill: z, v: 'center', num: '0%' })); S.set(r, 13, ref(9), td('center', { fill: z, v: 'center' })); S.height(r, 26); r++; }
    S.condfmt(`J${tp0}:J${r - 1}`, [{ f: `$J${tp0}="High"`, font: P.rT, fill: P.rF, b: true }, { f: `$J${tp0}="Medium"`, font: P.aT, fill: P.aF, b: true }, { f: `$J${tp0}="Low"`, font: P.gT, fill: P.gF, b: true }]);
    S.condfmt(`M${tp0}:M${r - 1}`, [{ f: `OR($M${tp0}="Closed",$M${tp0}="Implemented")`, font: P.gT, fill: P.gF }, { f: `$M${tp0}="In progress"`, font: P.aT, fill: P.aF }]);
    r++; S.height(r - 1, 10); H(r, 2, 13, 'Actions by person responsible'); r++;
    S.merge(r, 2, r, 6, 'Person responsible', th('left')); S.set(r, 7, 'Open', th('center')); S.set(r, 8, 'Past target', th('center')); S.merge(r, 9, r, 10, 'Exposure open (Rs)', th('right')); S.height(r, 22); r++;
    const ow0 = r; for (let k = 0; k < 8; k++) { const a = o0 + k, z = k % 2 ? P.pale : undefined, ref = col => ({ f: `IF(Analysis!${IAX.ref(a, 1)}="","",Analysis!${IAX.ref(a, col)})` });
      S.merge(r, 2, r, 6, ref(1), td('left', { fill: z, v: 'center' })); S.set(r, 7, ref(2), td('center', { fill: z, v: 'center', num: '0' })); S.set(r, 8, ref(3), td('center', { fill: z, v: 'center', num: '0' })); S.merge(r, 9, r, 10, ref(4), td('right', { fill: z, v: 'center', num: IN0 })); S.height(r, 20); r++; }
    S.condfmt(`H${ow0}:H${r - 1}`, [{ f: `AND(ISNUMBER($H${ow0}),$H${ow0}>0)`, font: P.rT, b: true }]);
    r++; S.merge(r, 2, r, 9, { f: `"Model checks: "&${A.chk}&".   Figures are calculated on the Analysis sheet from the Register."` }, { font: { i: true, sz: 9, c: P.mid }, al: { v: 'center' } }); S.height(r, 18);
    S.condfmt(`B${r}`, [{ f: `ISNUMBER(SEARCH("Review",$B$${r}))`, font: P.rT, b: true }]);
    S.merge(r, 10, r, 13, 'Open the Notes sheet for definitions', { ...{ font: { sz: 9, c: '0563C1', u: true }, al: { h: 'right', v: 'center' } } }); S.link(r, 10, "'Notes'!A1");
    /* charts (read the Analysis sheet) */
    const AR = (col, a, b) => `Analysis!$${col}$${a}:$${col}$${b}`;
    S.chart({ type: 'bar', title: '', cats: AR('A', a0, a1), from: [1, C1 - 1], to: [7, C1 - 1 + CR], legend: false, gap: 40, series: [{ name: 'Exposure', ref: AR('H', a0, a1), color: P.slate, label: P.ink, fmt: '#,##0;;;' }] });
    S.chart({ type: 'bar', stacked: true, title: '', cats: AR('A', a0, a1), from: [7, C1 - 1], to: [13, C1 - 1 + CR], gap: 40, series: [{ name: 'High', ref: AR('B', a0, a1), color: P.red }, { name: 'Medium', ref: AR('C', a0, a1), color: P.amb, label: P.ink }, { name: 'Low', ref: AR('D', a0, a1), color: P.grn }] });
    S.chart({ type: 'col', title: '', cats: AR('A', b0, b1), from: [1, C3 - 1], to: [7, C3 - 1 + CR], legend: false, gap: 45, series: [{ name: 'Actions', ref: AR('B', b0, b1), color: P.mid, label: P.ink, points: [P.red, P.amb, P.mid, P.mid, P.mid, 'A6A6A6'] }] });
    S.chart({ type: 'col', title: '', cats: AR('A', s0, s1), from: [7, C3 - 1], to: [13, C3 - 1 + CR], legend: false, gap: 45, series: [{ name: 'Actions', ref: AR('B', s0, s1), color: P.mid, label: P.ink, points: [P.red, P.amb, P.grn, 'A6A6A6', P.slate] }] });

    /* ---------- Work done ---------- */
    const wd = mk('Work done', [8, 30, 56, 26, 12, 16], { portrait: false, grid: false, freeze: { row: 5, col: 0 }, titles: '$5:$5', filter: IAX.ref(5, 1) + ':' + IAX.ref(5 + Math.max(procs.length, 1), 6), tab: P.mid });
    const top = (sh, t) => { sh.height(1, logo ? 44 : 6); if (logo) { const h = 36, w = Math.min(150, Math.round(logo.w * h / logo.h)), hh = Math.round(w * logo.h / logo.w); sh.images.push({ png: logo.png, x: 4, y: 4, w, h: hh, alt: 'Client logo' }); }
      sh.set(2, 1, t, { font: { b: true, sz: 16, c: P.slate }, al: { v: 'center' } }); sh.height(2, 26); sh.set(3, 1, cname + '   |   ' + area, { font: { sz: 10, c: P.mid }, al: { v: 'center' } }); sh.height(3, 16); sh.height(4, 8); };
    top(wd, 'Work done');
    ['Ref.', 'Area', 'What we looked at', 'Outcome', 'Exceptions', 'Amount (Rs)'].forEach((h, i) => wd.set(5, i + 1, h, th(i === 0 ? 'center' : i > 3 ? 'right' : 'left'))); wd.height(5, 24);
    procs.forEach((p, i) => { const rr = 6 + i, ex = p.f.problems.length + p.obs.filter(o => !p.f.problems.some(q => sameT(q.t, o.title))).length, pl = String(p.f.plain || '').slice(0, 400), z = i % 2 ? P.pale : undefined, tcol = { ok: P.gT, warn: P.aT, bad: P.rT, none: P.mid }[p.tone];
      wd.set(rr, 1, p.wp, td('center', { fill: z })); wd.set(rr, 2, p.f.name, td('left', { fill: z, font: { b: true } })); wd.set(rr, 3, pl, td('left', { fill: z })); wd.set(rr, 4, OUTCOME[p.tone], td('left', { fill: z, font: { b: true, c: tcol } })); wd.set(rr, 5, ex, td('right', { fill: z, num: '0' })); wd.set(rr, 6, Math.round(p.f.money || 0) || '', td('right', { fill: z, num: IN0 })); wd.height(rr, Math.max(ht(pl, 56), ht(p.f.name, 30))); });
    if (!procs.length) wd.set(6, 1, 'No procedures yet.', { font: { i: true, sz: 10, c: P.mid } });

    /* ---------- Checklist ---------- */
    const steps = []; for (const a of audits) for (const it of (a.items || [])) steps.push([a.title, it.q, { ok: 'Satisfactory', ex: 'Exception', na: 'Not applicable' }[it.r] || 'Not tested', it.n || '']);
    const ck = mk('Checklist', [24, 62, 16, 44], { portrait: false, grid: false, freeze: { row: 5, col: 0 }, titles: '$5:$5', filter: IAX.ref(5, 1) + ':' + IAX.ref(5 + Math.max(steps.length, 1), 4), tab: P.mid });
    top(ck, 'Audit checklist'); ['Audit', 'Audit step', 'Result', 'Working note'].forEach((h, i) => ck.set(5, i + 1, h, th(i === 2 ? 'center' : 'left'))); ck.height(5, 24);
    steps.forEach((s, i) => { const rr = 6 + i, z = i % 2 ? P.pale : undefined; s.forEach((v, k) => ck.set(rr, k + 1, v, td(k === 2 ? 'center' : 'left', { fill: z, font: k === 2 ? { b: v === 'Exception', c: v === 'Exception' ? P.rT : v === 'Satisfactory' ? P.gT : P.ink } : {} }))); ck.height(rr, Math.max(ht(s[1], 62), ht(s[3], 44), ht(s[0], 24))); });
    if (!steps.length) ck.set(6, 1, 'No checklist steps.', { font: { i: true, sz: 10, c: P.mid } });

    /* ---------- Notes (assumptions and definitions; the as-at date is read by every sheet) ---------- */
    const prepBy = audits.map(a => whoN(a.prepBy)).filter(Boolean)[0] || '', revBy = audits.map(a => whoN(a.revBy)).filter(Boolean)[0] || '';
    const N2 = mk('Notes', [30, 18, 84], { tab: P.mid }); top(N2, 'Notes and assumptions');
    N2.set(5, 1, 'Assumptions', sec); N2.set(5, 2, '', sec); N2.set(5, 3, '', sec); N2.height(5, 22);
    N2.set(6, 1, 'As-at date', td('left', { v: 'center' })); N2.set(6, 2, { f: 'TODAY()' }, { ...inp('center', DT), al: { h: 'center', v: 'center' } }); N2.set(6, 3, 'Used to work out days overdue and when actions fall due. It follows today\'s date. Type a fixed date over it to freeze the report at that date.', td('left', { v: 'center' })); N2.height(6, 32);
    let q = 8; const hd = t => { N2.set(q, 1, t, sec); N2.set(q, 2, '', sec); N2.set(q, 3, '', sec); N2.height(q, 22); q++; };
    const row = (k, v) => { N2.set(q, 1, k, td('left', { font: { b: true } })); N2.merge(q, 2, q, 3, v, td('left')); N2.height(q, ht(v, 100)); q++; };
    hd('Purpose'); row('This workbook', 'It gives ' + cname + ' the results of the internal audit of ' + area + (periods ? ' for ' + periods : '') + ' and records management\'s response. Management completes the yellow cells on the Register; the Analysis sheet and the Dashboard then update on their own.');
    q++; hd('How the figures are worked out');
    row('Open action', 'Any observation whose status is not Closed or Implemented.'); row('Past target date', 'An open action whose target date is before the as-at date.'); row('Exposure', 'The sum of the Impact (Rs) column. It is the amount involved in each observation, not a loss estimate.');
    row('Falls due', 'Open actions grouped by how far the target date is from the as-at date: overdue, within 30 days, 31-60, 61-90, over 90, or no date set.'); row('Rank by impact', 'Observations ordered by Impact (Rs). Equal amounts are ranked in Register order.'); row('Checks', 'The Analysis sheet tests that its totals agree to the Register. The Dashboard shows the result at the foot.');
    q++; hd('Ratings'); for (const k of ['H', 'M', 'L']) { N2.set(q, 1, RTX[k], td('left', { font: { b: true, c: RCOL[k] } })); const v = RDEF[k][0] + '  Action expected: ' + RDEF[k][1].toLowerCase() + '.'; N2.merge(q, 2, q, 3, v, td('left')); N2.height(q, ht(v, 100)); q++; }
    q++; hd('Status'); [['Open', 'Not started.'], ['In progress', 'Action agreed and under way.'], ['Implemented', 'Done; we have yet to confirm it.'], ['Not accepted', 'Management does not agree. Please give the reason in the comment column.'], ['Closed', 'Confirmed by us.']].forEach(([k, v]) => row(k, v));
    q++; hd('Colours'); N2.set(q, 1, 'Yellow cell', { ...inp('left') , font: { b: true, sz: 10, c: P.ink } }); N2.merge(q, 2, q, 3, 'To be filled in by management.', td('left')); q++; N2.set(q, 1, 'Red on pink', td('left', { fill: P.rF, font: { b: true, c: P.rT } })); N2.merge(q, 2, q, 3, 'Target date has passed and the action is not closed.', td('left')); q++;
    q++; hd('Limits of our work'); row('', 'Our work was done on a test basis and relied on information given by management. It was not designed to find every weakness or error and is not an audit of the financial statements. This file is for ' + cname + ' only and should not be given to others without our written consent.');
    q++; hd('Document control'); row('Version', final ? '1.0 final' : '0.1 draft'); row('Issued', fmtD(date) + ' by ' + firmName()); row('Prepared by', prepBy); row('Reviewed by', revBy);
    q++; hd('Acceptance by management'); for (const k of ['Name', 'Designation', 'Date']) { N2.set(q, 1, k, td('left', { v: 'center' })); N2.merge(q, 2, q, 3, '', inp()); N2.height(q, 22); q++; }
    q++; hd('Sheets'); [['Dashboard', 'Summary of results'], ['Register', 'Each observation, with space for management\'s response'], ['Analysis', 'Calculations behind the Dashboard, and the checks'], ['Work done', 'The checks we carried out and the outcome'], ['Checklist', 'Audit steps and results']].forEach(([s, d]) => { N2.set(q, 1, s, { font: { sz: 10, c: '0563C1', u: true }, al: { v: 'center' } }); N2.link(q, 1, `'${s}'!A1`); N2.merge(q, 2, q, 3, d, td('left')); q++; });

    return { sheets: [S, reg, an, wd, ck, N2], props: { font: 'Calibri', title: 'Internal audit - ' + cname, subject: area, author: firmName(), company: firmName(), keywords: 'internal audit; ' + periods, category: status } };
  }

  window.buildClient = buildClient;
  /* the app asks for buildReport(...) and hands it to SA_XLSX.book: give it the new workbook */
  window.buildIA = buildIA;
  buildReport = function (audits, opt = {}) { const R = buildIA(audits, opt); const arr = R.sheets; arr.__ia = R.props; return arr; };
  const _book = SA_XLSX.book; SA_XLSX.book = function (sheets) { return sheets && sheets.__ia ? IAX.book(sheets, sheets.__ia) : _book(sheets); };
  /* the per-procedure Excel (ACT.xProc) and the report sheets used by other exports */
  ACT.xProc = async t => { const a = A(), c = C(), k = t.dataset.v; toast('Preparing Excel…'); const R = buildIA([a], { only: k }); const blob = new Blob([IAX.book(R.sheets, R.props)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); const u = URL.createObjectURL(blob), el = document.createElement('a'); el.href = u; el.download = fileSafe((PR[k]?.n || k) + ' - ' + c.name + ' - ' + (a.period || a.title)) + '.xlsx'; el.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
})();
