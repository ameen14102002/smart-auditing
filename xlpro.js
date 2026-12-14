/* Smart Auditing — Excel writer for the audit report (29 Nov 2026). No library, works offline.
   Styles are composed freely ({font, fill, border, num, al}) and kept once each; a sheet has column widths, cells, merges, row
   heights, pictures, internal links, drop-down lists, frozen panes, row breaks, print titles, page set-up and header / footer;
   the book carries its title, author and company in the document properties.
   IAX.sheet(name, widths, opt) -> sheet;  sheet.set(row, col, value, style) (1-based);  IAX.book(sheets, props) -> Uint8Array. */
(function () {
  'use strict';
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    for (const [name, text] of files) {
      const nb = enc.encode(name), data = typeof text === 'string' ? enc.encode(text) : text, crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, data);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length;
    }
    const csz = cen.reduce((t, a) => t + a.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
    const all = [...parts, ...cen, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((t, a) => t + a.length, 0)); let p = 0; for (const a of all) { out.set(a, p); p += a.length; }
    return out;
  }
  const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const colL = n => { let s = ''; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const ref = (r, c) => colL(c) + r;

  /* ---------- styles, composed: {font:{b,i,u,sz,c,name}, fill, border:{t,b,l,r:[style,colour]}, num, al:{h,v,wrap,indent}} ---------- */
  const NUMS = {}; let numNext = 164; let DEFFONT = 'Calibri';
  const numId = f => { if (!f) return 0; const builtin = { 'General': 0, '0': 1, '0.00': 2, '#,##0': 3, '#,##0.00': 4, '0%': 9, '0.00%': 10 }; if (builtin[f] != null) return builtin[f]; if (!NUMS[f]) NUMS[f] = numNext++; return NUMS[f]; };
  function stylesXml(list, dxfs) {
    const fonts = [], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>'];
    const idx = (arr, x) => { let i = arr.indexOf(x); if (i < 0) { arr.push(x); i = arr.length - 1; } return i; };
    const fontX = f => `<font>${f.b ? '<b/>' : ''}${f.i ? '<i/>' : ''}${f.u ? '<u/>' : ''}<sz val="${f.sz || 10}"/><color rgb="FF${f.c || '262626'}"/><name val="${f.name || DEFFONT}"/><family val="2"/></font>`;
    const side = (n, s) => s ? `<${n} style="${s[0]}"><color rgb="FF${s[1] || 'BFBFBF'}"/></${n}>` : `<${n}/>`;
    const borderX = b => `<border>${side('left', b.l)}${side('right', b.r)}${side('top', b.t)}${side('bottom', b.b)}<diagonal/></border>`;
    fonts.push(fontX({}));
    const xfs = list.map(s => {
      const fo = idx(fonts, fontX(s.font || {})), fi = s.fill ? idx(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${s.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
      const bo = s.border ? idx(borders, borderX(s.border)) : 0, nf = numId(s.num), a = s.al || {};
      const al = (a.h || a.v || a.wrap || a.indent) ? `<alignment${a.h ? ` horizontal="${a.h}"` : ''} vertical="${a.v || 'center'}"${a.wrap ? ' wrapText="1"' : ''}${a.indent ? ` indent="${a.indent}"` : ''}/>` : '<alignment vertical="center"/>';
      return `<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${bo}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1">${al}</xf>`;
    });
    const nf = Object.entries(NUMS);
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${nf.length ? `<numFmts count="${nf.length}">${nf.map(([f, i]) => `<numFmt numFmtId="${i}" formatCode="${xe(f)}"/>`).join('')}</numFmts>` : ''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length + 1}"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>${dxfs && dxfs.length ? `<dxfs count="${dxfs.length}">${dxfs.join('')}</dxfs>` : ''}</styleSheet>`;
  }

  /* ---------- a sheet ---------- */
  function sheet(name, widths, opt = {}) {
    const S = { name: String(name).replace(/[\\/?*\[\]:]/g, ' ').slice(0, 31), w: widths || [], cells: {}, h: {}, merges: [], links: [], lists: [], images: [], charts: [], cf: [], breaks: [], opt, maxR: 0, maxC: widths ? widths.length : 0 };
    S.set = (r, c, v, st) => { S.cells[r] = S.cells[r] || {}; S.cells[r][c] = { v, st }; if (r > S.maxR) S.maxR = r; if (c > S.maxC) S.maxC = c; return S; };
    S.style = (r, c, st) => { const x = S.cells[r]?.[c]; if (x) x.st = st; else S.set(r, c, null, st); return S; };
    S.merge = (r1, c1, r2, c2, v, st) => { if (v !== undefined) S.set(r1, c1, v, st); for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (r !== r1 || c !== c1) S.style(r, c, st); if (r2 > r1 || c2 > c1) S.merges.push(ref(r1, c1) + ':' + ref(r2, c2)); return S; };
    S.height = (r, pt) => { S.h[r] = pt; if (r > S.maxR) S.maxR = r; return S; };
    /* conditional colours: S.condfmt('B7:B50', [{f:'$K7="Closed"', font:'3F6247', fill:'E1EAE0', b:true}])  (formula, first cell relative) */
    S.condfmt = (sq, rules) => { S.cf.push({ sq, rules }); return S; };
    /* chart: {type:'bar'|'col', stacked, title, cats:"'Dashboard'!$B$15:$B$20", series:[{name:ref or text, ref, color, points:[colours]}], from:[col,row], to:[col,row] (0-based, as Excel anchors)} */
    S.chart = c => { S.charts.push(c); return S; };
    S.link = (r, c, target) => { S.links.push({ ref: ref(r, c), loc: target }); return S; };
    S.list = (r1, c1, r2, c2, values) => { S.lists.push({ sq: ref(r1, c1) + ':' + ref(r2, c2), src: '"' + values.join(',') + '"' }); return S; };
    return S;
  }
  const serial = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); if (!m) return null; return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(1899, 11, 30)) / 864e5); };
  function sheetXml(S, sid, idOf, dxOf) {
    const rows = [];
    for (let r = 1; r <= S.maxR; r++) {
      const R = S.cells[r] || {}, ht = S.h[r];
      const cs = Object.keys(R).map(Number).sort((a, b) => a - b).map(c => {
        const { v, st } = R[c], s = st ? ` s="${idOf(st)}"` : '', rf = ref(r, c);
        if (v && typeof v === 'object' && v.f) return `<c r="${rf}"${s}><f>${xe(v.f)}</f></c>`;
        if (v == null || v === '') return s ? `<c r="${rf}"${s}/>` : '';
        if (v && typeof v === 'object' && v.date) { const n = serial(v.date); return n != null ? `<c r="${rf}"${s}><v>${n}</v></c>` : `<c r="${rf}"${s} t="inlineStr"><is><t>${xe(v.date)}</t></is></c>`; }
        if (typeof v === 'number' && isFinite(v)) return `<c r="${rf}"${s}><v>${Math.round(v * 100) / 100}</v></c>`;
        return `<c r="${rf}"${s} t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
      }).join('');
      if (cs || ht) rows.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cs}</row>`);
    }
    const o = S.opt, fr = o.freeze || {}, pane = fr.row || fr.col ? `<pane${fr.col ? ` xSplit="${fr.col}"` : ''}${fr.row ? ` ySplit="${fr.row}"` : ''} topLeftCell="${colL((fr.col || 0) + 1)}${(fr.row || 0) + 1}" activePane="${fr.row && fr.col ? 'bottomRight' : fr.row ? 'bottomLeft' : 'topRight'}" state="frozen"/>` : '';
    const hf = o.hf || {}, H = s => xe(String(s || '').replace(/&/g, '&&'));
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr>${o.tab ? `<tabColor rgb="FF${o.tab}"/>` : ''}<pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${ref(Math.max(1, S.maxR), Math.max(1, S.maxC))}"/><sheetViews><sheetView workbookViewId="0"${o.grid ? '' : ' showGridLines="0"'}${o.zoom ? ` zoomScale="${o.zoom}" zoomScaleNormal="${o.zoom}"` : ''}${sid === 0 ? ' tabSelected="1"' : ''}${o.layout ? ' view="pageLayout"' : ''}>${pane}<selection${pane ? ` pane="${fr.row && fr.col ? 'bottomRight' : fr.row ? 'bottomLeft' : 'topRight'}"` : ''} activeCell="${o.active || 'B2'}" sqref="${o.active || 'B2'}"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15" x14ac:dyDescent="0.25" xmlns:x14ac="http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac"/><cols>${S.w.map((x, j) => `<col min="${j + 1}" max="${j + 1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.join('')}</sheetData>${o.filter ? `<autoFilter ref="${o.filter}"/>` : ''}${S.merges.length ? `<mergeCells count="${S.merges.length}">${S.merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}${S.cf.length ? S.cf.map((g, gi) => `<conditionalFormatting sqref="${g.sq}">${g.rules.map((q, qi) => `<cfRule type="expression" dxfId="${dxOf(q)}" priority="${gi * 20 + qi + 1}"><formula>${xe(q.f)}</formula></cfRule>`).join('')}</conditionalFormatting>`).join('') : ''}${S.lists.length ? `<dataValidations count="${S.lists.length}">${S.lists.map(d => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorStyle="warning" sqref="${d.sq}"><formula1>${xe(d.src)}</formula1></dataValidation>`).join('')}</dataValidations>` : ''}${S.links.length ? `<hyperlinks>${S.links.map(l => `<hyperlink ref="${l.ref}" location="${xe(l.loc)}" display="${xe(l.loc)}"/>`).join('')}</hyperlinks>` : ''}<printOptions horizontalCentered="1"/><pageMargins left="${o.portrait ? 0.6 : 0.45}" right="${o.portrait ? 0.6 : 0.45}" top="0.75" bottom="0.7" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${o.portrait ? 'portrait' : 'landscape'}" fitToWidth="1" fitToHeight="${o.onePage ? 1 : 0}"/><headerFooter differentFirst="${o.firstPlain ? 1 : 0}"><oddHeader>&amp;L&amp;"Calibri,Regular"&amp;8&amp;K7F7F7F${H(hf.l)}&amp;R&amp;"Calibri,Regular"&amp;8&amp;K7F7F7F${H(hf.r)}</oddHeader><oddFooter>&amp;L&amp;"Calibri,Regular"&amp;8&amp;K7F7F7F${H(hf.fl)}&amp;C&amp;"Calibri,Regular"&amp;8&amp;K7F7F7FPage &amp;P of &amp;N&amp;R&amp;"Calibri,Regular"&amp;8&amp;K7F7F7F${H(hf.fr)}</oddFooter>${o.firstPlain ? `<firstFooter>&amp;C&amp;"Calibri,Regular"&amp;8&amp;K7F7F7F${H(hf.first || '')}</firstFooter>` : ''}</headerFooter>${S.breaks.length ? `<rowBreaks count="${S.breaks.length}" manualBreakCount="${S.breaks.length}">${S.breaks.map(b => `<brk id="${b}" max="16383" man="1"/>`).join('')}</rowBreaks>` : ''}${S.images.length || S.charts.length ? '<drawing r:id="rId1"/>' : ''}</worksheet>`;
  }
  /* pictures: {png, x, y, w, h} in pixels from the sheet's top-left */
  const EMU = 9525, colPx = w => Math.trunc(w * 7 + 5), rowPx = pt => pt * 4 / 3;
  function place(S, x, y) {
    let c = 0, left = x; for (;;) { const p = colPx(S.w[c] != null ? S.w[c] : 8.43); if (left < p || c > 200) break; left -= p; c++; }
    let r = 0, top = y; for (;;) { const p = rowPx(S.h[r + 1] || 15); if (top < p || r > 3000) break; top -= p; r++; }
    return { c, cOff: Math.round(left * EMU), r, rOff: Math.round(top * EMU) };
  }
  const drawingXml = (S, rid, cids) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${S.images.map((im, i) => {
    const p = place(S, im.x, im.y), cx = Math.round(im.w * EMU), cy = Math.round(im.h * EMU);
    return `<xdr:oneCellAnchor><xdr:from><xdr:col>${p.c}</xdr:col><xdr:colOff>${p.cOff}</xdr:colOff><xdr:row>${p.r}</xdr:row><xdr:rowOff>${p.rOff}</xdr:rowOff></xdr:from><xdr:ext cx="${cx}" cy="${cy}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i + 2}" name="Picture ${i + 1}" descr="${xe(im.alt || 'Logo')}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${rid[i]}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`;
  }).join('')}${S.charts.map((ch, i) => `<xdr:twoCellAnchor><xdr:from><xdr:col>${ch.from[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${ch.from[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${ch.to[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${ch.to[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${S.images.length + i + 2}" name="Chart ${i + 1}" descr="${xe(ch.title || 'Chart')}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="rId${cids[i]}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`).join('')}</xdr:wsDr>`;
  const chartXml = ch => {
    if (ch.type === 'pie') { const q = ch.series[0], tx0 = '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>';
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1100" b="1"/></a:pPr><a:r><a:rPr lang="en-US" sz="1100" b="1"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${xe(ch.title || '')}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:doughnutChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>${xe(q.name)}</c:v></c:tx>${(q.points || []).map((p, k) => `<c:dPt><c:idx val="${k}"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="${p}"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr></c:dPt>`).join('')}<c:dLbls><c:numFmt formatCode="0;;;" sourceLinked="0"/><c:spPr><a:noFill/></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1000" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/><c:showLeaderLines val="0"/></c:dLbls><c:cat><c:strRef><c:f>${xe(ch.cats)}</c:f></c:strRef></c:cat><c:val><c:numRef><c:f>${xe(q.ref)}</c:f></c:numRef></c:val></c:ser><c:firstSliceAng val="0"/><c:holeSize val="55"/></c:doughnutChart><c:spPr><a:noFill/></c:spPr></c:plotArea><c:legend><c:legendPos val="r"/><c:overlay val="0"/>${tx0}</c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="6350"><a:solidFill><a:srgbClr val="808080"/></a:solidFill></a:ln></c:spPr>${tx0}</c:chartSpace>`; }
    const horiz = ch.type === 'bar', grp = ch.stacked ? 'stacked' : 'clustered', tx = '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>';
    const sers = ch.series.map((q, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx>${/^'?[A-Za-z].*!/.test(q.name) ? `<c:strRef><c:f>${xe(q.name)}</c:f></c:strRef>` : `<c:v>${xe(q.name)}</c:v>`}</c:tx><c:spPr><a:solidFill><a:srgbClr val="${q.color}"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/>${(q.points || []).map((p, k) => `<c:dPt><c:idx val="${k}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="${p}"/></a:solidFill></c:spPr></c:dPt>`).join('')}<c:dLbls><c:numFmt formatCode="${xe(q.fmt || '0;;;')}" sourceLinked="0"/><c:spPr><a:noFill/></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900" b="1"><a:solidFill><a:srgbClr val="${q.label || 'FFFFFF'}"/></a:solidFill></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>${ch.stacked ? '<c:dLblPos val="ctr"/>' : '<c:dLblPos val="outEnd"/>'}<c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>${xe(ch.cats)}</c:f></c:strRef></c:cat><c:val><c:numRef><c:f>${xe(q.ref)}</c:f></c:numRef></c:val></c:ser>`).join('');
    const line = '<c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="808080"/></a:solidFill></a:ln></c:spPr>';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1100" b="1"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:r><a:rPr lang="en-US" sz="1100" b="1"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${xe(ch.title || '')}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="${horiz ? 'bar' : 'col'}"/><c:grouping val="${grp}"/><c:varyColors val="0"/>${sers}<c:gapWidth val="${ch.gap || 55}"/>${ch.stacked ? '<c:overlap val="100"/>' : ''}<c:axId val="50010"/><c:axId val="50020"/></c:barChart><c:catAx><c:axId val="50010"/><c:scaling><c:orientation val="${horiz ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${horiz ? 'l' : 'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>${line}${tx}<c:crossAx val="50020"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="50020"/><c:scaling><c:orientation val="minMax"/><c:min val="0"/></c:scaling><c:delete val="1"/><c:axPos val="${horiz ? 'b' : 'l'}"/><c:numFmt formatCode="0" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="50010"/><c:crosses val="${horiz ? 'max' : 'autoZero'}"/><c:crossBetween val="between"/></c:valAx><c:spPr><a:noFill/></c:spPr></c:plotArea>${ch.legend === false ? '' : `<c:legend><c:legendPos val="b"/><c:overlay val="0"/>${tx}</c:legend>`}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="6350"><a:solidFill><a:srgbClr val="808080"/></a:solidFill></a:ln></c:spPr>${tx}</c:chartSpace>`;
  };
  const relsXml = L => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${L.map(([id, type, t]) => `<Relationship Id="rId${id}" Type="${/^http/.test(type) ? type : 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/' + type}" Target="${t}"/>`).join('')}</Relationships>`;

  function book(sheets, props = {}) {
    DEFFONT = props.font || 'Calibri';
    for (const k in NUMS) delete NUMS[k]; numNext = 164;
    const styles = [], key = new Map(), idOf = st => { const k = JSON.stringify(st); if (!key.has(k)) { key.set(k, styles.length + 1); styles.push(st); } return key.get(k); };
    /* unique sheet names */
    const used = new Set(); for (const s of sheets) { let n = s.name, i = 2; while (used.has(n.toLowerCase())) n = s.name.slice(0, 28) + ' ' + i++; s.name = n; used.add(n.toLowerCase()); }
    const dxfs = [], dxKey = new Map(), dxOf = q => { const k = JSON.stringify([q.font, q.fill, q.b]); if (!dxKey.has(k)) { dxKey.set(k, dxfs.length); dxfs.push(`<dxf>${q.font || q.b ? `<font>${q.b ? '<b/>' : ''}${q.font ? `<color rgb="FF${q.font}"/>` : ''}</font>` : ''}${q.fill ? `<fill><patternFill><bgColor rgb="FF${q.fill}"/></patternFill></fill>` : ''}</dxf>`); } return dxKey.get(k); };
    const sx = sheets.map((s, i) => sheetXml(s, i, idOf, dxOf));
    const media = [], pics = [], drawn = [];
    const chartFiles = [];
    sheets.forEach((s, i) => {
      if (!s.images.length && !s.charts.length) return; const rid = [], seen = new Map();
      for (const im of s.images) { let m = media.indexOf(im.png); if (m < 0) { media.push(im.png); m = media.length - 1; } if (!seen.has(m)) seen.set(m, seen.size + 1); rid.push(seen.get(m)); }
      const cids = [], crel = []; s.charts.forEach(ch => { chartFiles.push(chartXml(ch)); const id = seen.size + 1 + cids.length; cids.push(id); crel.push([id, 'chart', `../charts/chart${chartFiles.length}.xml`]); });
      drawn.push(i); const d = drawn.length;
      pics.push([`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, relsXml([[1, 'drawing', `../drawings/drawing${d}.xml`]])], [`xl/drawings/drawing${d}.xml`, drawingXml(s, rid, cids)], [`xl/drawings/_rels/drawing${d}.xml.rels`, relsXml([...[...seen].map(([m, id]) => [id, 'image', `../media/image${m + 1}.png`]), ...crel])]);
    });
    chartFiles.forEach((x, i) => pics.push([`xl/charts/chart${i + 1}.xml`, x]));
    media.forEach((m, i) => pics.push([`xl/media/image${i + 1}.png`, m]));
    const names = sheets.map((s, i) => s.opt.titles ? `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xe(s.name.replace(/'/g, "''"))}'!${s.opt.titles}</definedName>` : '').join('') + sheets.map((s, i) => s.opt.filter ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xe(s.name.replace(/'/g, "''"))}'!${s.opt.filter.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>` : '').join('');
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const files = [
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${media.length ? '<Default Extension="png" ContentType="image/png"/>' : ''}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}${drawn.map((_, d) => `<Override PartName="/xl/drawings/drawing${d + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`).join('')}${chartFiles.map((_, i) => `<Override PartName="/xl/charts/chart${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`],
      ['_rels/.rels', relsXml([[1, 'officeDocument', 'xl/workbook.xml'], [2, 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml'], [3, 'extended-properties', 'docProps/app.xml']])],
      ['docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe(props.title || '')}</dc:title><dc:subject>${xe(props.subject || '')}</dc:subject><dc:creator>${xe(props.author || '')}</dc:creator><cp:keywords>${xe(props.keywords || '')}</cp:keywords><cp:lastModifiedBy>${xe(props.author || '')}</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified><cp:category>${xe(props.category || '')}</cp:category></cp:coreProperties>`],
      ['docProps/app.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Excel</Application><Company>${xe(props.company || '')}</Company></Properties>`],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0" tabRatio="800"/></bookViews><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${names ? `<definedNames>${names}</definedNames>` : ''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', relsXml([...sheets.map((_, i) => [i + 1, 'worksheet', `worksheets/sheet${i + 1}.xml`]), [sheets.length + 1, 'styles', 'styles.xml']])],
      ...sx.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
      ['xl/styles.xml', stylesXml(styles, dxfs)],
      ...pics
    ];
    return zip(files);
  }
  window.IAX = { sheet, book, colL, ref };
})();
