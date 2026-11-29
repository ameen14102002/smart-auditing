/* stand-in GST portal over https (any *.gst.gov.in host), the same pages as gst-fetch/test/mock-run.mjs */
import https from 'node:https'; import fs from 'node:fs'; import path from 'node:path';
const D = new URL('../../gst-fetch/test/', import.meta.url).pathname;
const html = (b, extra = '') => `<!doctype html><html><body><a href="#" onclick="location.href='https://services.gst.gov.in/services/logout';return false">Logout</a>${b}<script>${extra}</script></body></html>`;
const Q = u => new URL(u, 'https://x').searchParams.get('m') || '';
const pages = {
  '/services/login': () => html(`<input id="username"><input id="user_pass" type="password"><input id="captcha"><button onclick="location.href='/services/auth/fowelcome'">LOGIN</button>`),
  '/services/auth/fowelcome': () => html('<h3>Welcome</h3>'),
  '/services/logout': () => html('<h3>Logged out</h3>'),
  '/returns/auth/dashboard': () => html(`
    <select id="fy"><option>Select</option><option>2025-26</option><option>2026-27</option></select>
    <select id="q"><option>Select</option><option>Quarter 1 (Apr - Jun)</option><option>Quarter 2 (Jul - Sep)</option></select>
    <select id="p"><option>Select</option><option value="04">April</option><option value="05">May</option><option value="06">June</option></select>
    <button id="s">SEARCH</button><div id="t"></div>`, `
    s.onclick=()=>{const m=p.value;t.innerHTML=
     '<div><h4>GSTR1</h4><p>Status - Filed</p><button onclick="location.href=\\'/returns/auth/gstr1/offline?m='+m+'\\'">PREPARE OFFLINE</button><button>VIEW</button></div>'+
     '<div><h4>GSTR2B</h4><button onclick="location.href=\\'/returns/auth/gstr2b?m='+m+'\\'">VIEW</button><button onclick="location.href=\\'/returns/auth/gstr2b/download?m='+m+'\\'">DOWNLOAD</button></div>'+
     '<div><h4>GSTR3B</h4><p>Status - Filed</p><button onclick="location.href=\\'/returns/auth/gstr3b?m='+m+'\\'">VIEW</button></div>'};`),
  '/returns/auth/gstr1/offline': u => html(`<a>DOWNLOAD</a><button id="g">Generate JSON File to Download</button><div id="l"></div>`,
    `g.onclick=()=>setTimeout(()=>{l.innerHTML='<a href="/files/g1-${Q(u)}.zip">Click here to download - File 1</a>'},2500)`),
  '/returns/auth/gstr2b': u => html(Q(u) === '05' ? `<button disabled class="disabled">DOWNLOAD GSTR-2B DETAILS (EXCEL)</button>` :
    /* April: the Excel made in the page itself (a blob: link), as the portal does */
    `<a id="x" href="#">DOWNLOAD GSTR-2B DETAILS (EXCEL)</a>`, Q(u) === '05' ? '' : `x.onclick=async e=>{e.preventDefault();const b=await (await fetch('/files/g2b-${Q(u)}.xlsx')).blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='GSTR2B_excel.xlsx';document.body.appendChild(a);a.click();URL.revokeObjectURL(a.href)}`),
  '/returns/auth/gstr2b/download': u => html(`<button id="g">GENERATE JSON FILE TO DOWNLOAD</button><button>GENERATE EXCEL FILE TO DOWNLOAD</button><div id="l"></div>`,
    `g.onclick=()=>setTimeout(()=>{l.innerHTML='<a href="/files/g2b-${Q(u)}-1.json">Download File 1</a> <a href="/files/g2b-${Q(u)}-2.json">Download File 2</a>'},2500)`),
  '/returns/auth/gstr3b': u => html('<h3>GSTR-3B</h3>', `fetch('/returns/auth/api/gstr3b?m=${Q(u)}').then(r=>r.json())`),
  '/returns/auth/api/gstr3b': u => JSON.stringify({ status: 1, data: { ret_period: Q(u) + '2026', sup_details: { osup_det: { txval: 10000, iamt: 0, camt: 900, samt: 900, csamt: 0 } }, itc_elg: { itc_avl: [] } } })
};
https.createServer({ key: fs.readFileSync(process.argv[2] || 'key.pem'), cert: fs.readFileSync(process.argv[3] || 'cert.pem') }, (req, res) => {
  const u = req.url, p = u.split('?')[0];
  if (p === '/services/auth/fowelcome' || p === '/services/login') res.setHeader('Set-Cookie', 'sid=abc; Path=/; Domain=.gst.gov.in; Secure; SameSite=Lax');
  if (p.startsWith('/files/')) { const f = path.join(D, path.basename(p)); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    if (!/sid=abc/.test(req.headers.cookie || '')) { res.writeHead(403, { 'Content-Type': 'text/html' }); return res.end('not signed in'); }
    res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment; filename="' + path.basename(p) + '"' }); return res.end(fs.readFileSync(f)); }
  const f = pages[p]; if (!f) { res.writeHead(404); return res.end('not in mock ' + p); }
  res.writeHead(200, { 'Content-Type': p.includes('/api/') ? 'application/json' : 'text/html' }); res.end(f(u));
}).listen(8443, () => console.log('portal on 8443'));
