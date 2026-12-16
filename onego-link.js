/* ===== Get from 1Go (owner, 16 Dec 2026: "merge with 1go like it will fetch data through 1go") =====
 * Smart Auditing asks the 1Go Windows app to take GST returns and TDS challans from the portals (the person types the CAPTCHA here),
 * and reads the files 1Go sends back. 1Go 2.13.1 turns its side on again; the database functions are opened again by migration 0013.
 * This is the 23-27 Nov 2026 hand-off, restored as its own file; the matching is still done here, 1Go files nothing and no password
 * leaves 1Go. The other ways (browser extension, portal helper, file drop) stay as they are. */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
function onegoPanel(c,d){
  const can=mode==='supa',fm=fyMonths(fyNow()),now=new Date().toISOString().slice(0,7),def=fm.filter(m=>m<now),H=ui.ho&&ui.ho.client===c.id?ui.ho:null,sel=ui.hoSel||{items:['GSTR1','GSTR2B','GSTR3B','TDS'],months:def.length?def:fm.slice(0,1)};
  const st=H?({pending:'Waiting for 1Go to open…',working:'1Go is downloading from the portals…',done:'Done',failed:'1Go could not finish',cancelled:'Cancelled'}[H.status]||H.status):'';
  return `<div class="panel" style="margin-top:12px"><h3>${ic('down')}Get from 1Go</h3><p class="small muted" style="margin:-4px 0 8px">1Go (the Windows app) signs in to the GST and Income Tax portals on your computer (you type the CAPTCHA here), downloads the returns and challans, and sends them here. All matching is done in Smart Auditing; 1Go files nothing.</p>
   ${can?'':'<p class="small"><span class="tag y">Needs the online version</span> This copy of Smart Auditing is not connected to your workspace, so 1Go cannot send data into it. Open it from the <b>Smart Auditing</b> tile in 1Go (it signs you in with your 1Go account), or at <a href="https://ameen14102002.github.io/smart-auditing/" target="_blank" rel="noopener">ameen14102002.github.io/smart-auditing</a>.</p>'}
   <div class="chips" style="margin:0 0 6px">${[['GSTR1','GSTR-1'],['GSTR2B','GSTR-2B'],['GSTR3B','GSTR-3B'],['TDS','TDS challans']].map(([k,l])=>`<label class="chip" style="cursor:pointer"><input type="checkbox" data-hoitem="${k}" ${sel.items.includes(k)?'checked':''} style="width:16px;min-height:16px">${l}</label>`).join('')}</div>
   <div class="chips" style="margin:0 0 8px">${fm.map(m=>`<label class="chip" style="cursor:pointer;${m>now?'opacity:.55':''}"><input type="checkbox" data-homonth="${m}" ${sel.months.includes(m)?'checked':''} style="width:16px;min-height:16px">${mLabel(m)}</label>`).join('')}</div>
   ${!c.gstin?'<p class="small"><span class="tag y">GSTIN needed</span> Add the client\'s GSTIN in the client master so 1Go knows which client to download.</p>':''}
   <div class="row"><button class="btn" data-act="hoStart" ${can&&!(H&&['pending','working'].includes(H.status)&&!(H.expires_at&&Date.parse(H.expires_at)<Date.now()))?'':'disabled'}>${ic('down')}Get from 1Go</button>${H&&H.link?`<a class="btn ghost" href="${esc(H.link)}">Open 1Go again</a>`:''}${H?`<span class="small"><b>${esc(st)}</b>${H.message?' · '+esc(H.message):''}${hoQuiet(H)}</span>`:''}</div>
   ${H&&H.status==='working'&&H.captcha?capBox(H.captcha):''}
   ${H&&H.status==='pending'?'<p class="small muted" style="margin:6px 0 0">If nothing opens, update 1Go to version 2.13.1 or later (it turns the Smart Auditing link back on), then click <b>Open 1Go again</b>.</p>':''}</div>`}
/* the portal's CAPTCHA (or the Income Tax portal's secure access message) of the running 1Go request, typed here */
function capBox(k){const it=k.portal==='ittan';
  return `<div class="panel" style="margin-top:10px;border:2px solid var(--accent,#2b6cb0)"><h3>${it?'Income Tax portal':'GST portal'} sign-in for 1Go</h3>
   ${k.kind==='secure'?`<p class="small">Your secure access message on the portal:</p><p style="font-size:16px;font-weight:700;text-align:center;border:1px solid var(--line,#ccd);border-radius:8px;padding:8px">${esc(k.text||'')}</p><p class="small muted">Click only if this is the message you set on the portal.</p><div class="row"><button class="btn" data-act="hoCap" data-v="YES">Yes, it is mine: sign in</button></div>`
   :`${k.retry?'<p class="small"><span class="tag r">Not accepted</span> That CAPTCHA was wrong. Type this new one.</p>':'<p class="small muted">Type the characters you see. 1Go signs in on your computer and downloads in the background.</p>'}
   <img alt="CAPTCHA" src="${esc(k.img||'')}" style="display:block;margin:6px 0;max-width:260px;background:#fff;border-radius:6px">
   <div class="row"><input id="hocapin" maxlength="12" autocomplete="off" spellcheck="false" style="max-width:12em;font-size:18px;letter-spacing:3px" data-n="${esc(String(k.n||''))}"><button class="btn" data-act="hoCap">Sign in</button></div>`}</div>`}
async function hoCap(t){const H=ui.ho;if(!H||!H.captcha)return;const v=t.dataset.v||(document.getElementById('hocapin')?.value||'').trim();if(!v)return document.getElementById('hocapin')?.focus();
  t.disabled=true;const {error}=await sb.rpc('handoff_captcha_answer',{hid:H.id,ans:v});
  if(error){t.disabled=false;return toast(error.message)}H.captcha=null;H.capSent=true;toast('Sent to 1Go: signing in…');render()}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='hocapin'){const b=document.querySelector('[data-act="hoCap"]');if(b)b.click()}});
async function hoStart(c){
  const items=[...document.querySelectorAll('[data-hoitem]:checked')].map(x=>x.dataset.hoitem),months=[...document.querySelectorAll('[data-homonth]:checked')].map(x=>x.dataset.homonth).sort();
  ui.hoSel={items,months};
  if(!items.length||!months.length)return toast('Choose what to get and at least one month.');
  if(items.some(i=>i!=='TDS')&&!isGstin(c.gstin))return toast('Add the client\'s GSTIN in the client master first.');
  const token=hex(crypto.getRandomValues(new Uint8Array(32))),th=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
  const req={app:'Smart Auditing',v:1,client:c.name,gstin:(c.gstin||'').toUpperCase(),pan:(c.gstin||'').slice(2,12).toUpperCase(),fy:fyNow(),months:months.map(m=>({fy:fyOfKey(m),month:+m.slice(5,7)})),items,by:session?.user?.email||''};
  const {data:id,error}=await sb.rpc('handoff_create',{ws:ws.id,client:c.id,req,thash:th});if(error)return toast('Could not start: '+error.message);
  const link='onego://smart-auditing?h='+encodeURIComponent(id)+'&t='+token;
  ui.ho={id,client:c.id,status:'pending',link,message:''};render();
  location.href=link;hoWatch();}
/* 1Go quiet, or the request ran out: say so plainly instead of waiting on "working" */
function hoQuiet(H){if(!H||H.status!=='working')return'';const now=Date.now(),up=Date.parse(H.updated_at||0),ex=Date.parse(H.expires_at||0),got=(H.said||[]).length;
  if(ex&&ex<now)return `<br><span style="color:var(--hi)">This request ended without 1Go finishing it (1Go may have been closed).${got?' The returns already received are kept.':''} Click Get from 1Go to ask again.</span>`;
  if(up&&now-up>20*60000)return `<br><span class="muted">No news from 1Go for ${Math.round((now-up)/60000)} minutes. The GST portal can take up to 30 minutes to prepare GSTR-1 for a month; keep 1Go open.${got?' Returns received so far are already in.':''}</span>`;return''}
async function hoWatch(){
  clearTimeout(hoWatch.t);const H=ui.ho;if(!H||mode!=='supa')return;
  const {data,error}=await sb.from('handoffs').select('status,message,captcha,updated_at,expires_at').eq('id',H.id).maybeSingle();
  if(!error&&data){const n=d=>d&&d.captcha?String(d.captcha.n||'')+(d.captcha.at||''):'';let ch=data.status!==H.status||data.message!==H.message||n(data)!==n(H);Object.assign(H,data);const q=hoQuiet(H);if(q!==H.lastQuiet){H.lastQuiet=q;ch=true}
    if(ch){schedule();if(data.captcha&&document.hidden===false)setTimeout(()=>document.getElementById('hocapin')?.focus(),300)}}
  if(H.status==='done'||H.status==='failed'){await hoCollect(H,true);return}
  if(H.status==='cancelled')return;
  /* while 1Go works: take in the returns already sent, every 15 seconds */
  if(H.status==='working'&&Date.now()-(H.lastTake||0)>15000){H.lastTake=Date.now();hoCollect(H,false)}
  hoWatch.t=setTimeout(hoWatch,H.status==='working'?3000:4000)}
/* what 1Go sends is taken in as it arrives (each return as soon as it is downloaded), and at the end the rest */
async function hoCollect(H,final=true){
  const c=S.clients.find(x=>x.id===H.client);if(!c||H.collected||H.taking)return;H.taking=true;H.got=H.got||new Set();H.said=H.said||[];H.errs=H.errs||[];
  try{
  const {data:parts,error}=await sb.from('handoff_parts').select('id,name,kind,period,data').eq('handoff_id',H.id).order('id');
  if(error){if(final)toast('Could not read what 1Go sent: '+error.message);return}
  const res=[],fresh=(parts||[]).filter(p=>!H.got.has(p.id));
  for(const p of fresh){H.got.add(p.id);try{
    if(p.kind==='TDS_CHALLANS'){res.push({kind:'chl',rows:(p.data.rows||[]).map(x=>({bsr:String(x.bsr),date:ymdOf(x.date),serial:String(x.serial||''),amount:+x.amount||0,section:x.section||'',minor:x.minor||''}))});continue}
    if(p.kind==='NOTE'||p.kind==='TDS_OTHER')continue;
    let buf,name=p.name;if(p.data.b64){const bin=atob(p.data.b64);buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);buf=buf.buffer}else{buf=new TextEncoder().encode(JSON.stringify(p.data.json??p.data)).buffer;if(!/\.json$/i.test(name))name+='.json'}
    const prev=ui.rcMonth;ui.rcMonth=fpToKey(p.period)||p.period||'';const r=await readPortalFile(name,buf,p.kind==='GSTR2B'?'g2b':'');ui.rcMonth=prev;
    for(const x of r)if(!x.period&&x.kind!=='chl')x.period=fpToKey(p.period)||p.period;res.push(...r);
    try{await rcEvidence(c,new File([buf],name),'GST portal data via 1Go')}catch(e){}
  }catch(e){H.errs.push(p.name+': '+e.message)}}
  if(res.length){try{const said=await putPortal(c,mergeG1(res),'1Go');H.said.push(...said);if(!final)toast('From 1Go: '+said.join(', '))}catch(e){H.errs.push(e.message)}}
  if(!final){schedule();return}
  H.collected=true;const d=rcOpen(c);await put('recons',d.id,{...d,handoffs:[...(d.handoffs||[]),H.id].slice(-50)});
  H.message=(H.said.length?'Received: '+H.said.join(', '):'Nothing usable was received')+(H.errs.length?'. Problems: '+H.errs.join('; '):'')+(H.message?' · 1Go: '+H.message:'');
  toast(H.said.length?H.said.length+' sets of data received from 1Go':'1Go sent nothing usable');schedule()}finally{H.taking=false}}
Object.assign(ACT,{hoStart:()=>hoStart(C()),hoCap:t=>hoCap(t)});
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.dataset.hoitem||t.dataset.homonth))ui.hoSel={items:[...document.querySelectorAll('[data-hoitem]:checked')].map(x=>x.dataset.hoitem),months:[...document.querySelectorAll('[data-homonth]:checked')].map(x=>x.dataset.homonth)}});
