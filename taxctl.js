/* ===== Income tax and advance tax control (owner, 21 Dec 2026: "give the control of gst and other tds and income and advance tax
 * fetching details with smooth and fast flow for the smart auditing") =====
 * The challans the client paid under its PAN (Income Tax portal, PAN login, e-Pay Tax › Payment History) come in through the same
 * portal run as GST and TDS (phase 'it' in gst-fetch/runner.js and extension/background.js; one sign-in for income tax and advance
 * tax). They are kept on the reconciliation of the year as d.itc = { rows, from, at } and never mixed with the TDS challans (d.chl).
 *
 * Minor heads (Challan ITNS 280): 100 advance tax, 300 self-assessment tax, 400 tax on regular assessment, 102 surtax,
 * 106 / 107 tax on distributed profits / income, 800 secondary adjustment tax.
 * Advance tax (Income-tax Act 2025 ss. 403-408, old s.211): 15% by 15 June, 45% by 15 September, 75% by 15 December, 100% by
 * 15 March; presumptive income (old s.44AD / 44ADA) all of it by 15 March. Not payable when the year's tax less TDS / TCS is under
 * ₹10,000. Interest for deferment (old s.234C): 1% a month on the shortfall, for 3 months (1 month for the March instalment); no
 * interest on the June / September instalment when 12% / 36% was paid. Interest for default (old s.234B): 1% a month from 1 April
 * of the next year on the shortfall when less than 90% of the assessed tax was paid in advance. This is a working for the audit file;
 * the return and the department's computation decide the final interest.
 */
const ITX_HEAD={'100':'Advance tax','300':'Self-assessment tax','400':'Regular assessment tax','102':'Surtax','106':'Tax on distributed profits','107':'Tax on distributed income','800':'Secondary adjustment tax'};
function itxMinor(s){
  const t=String(s||''),m=/(?:^|\D)(100|102|106|107|300|400|800)(?:\D|$)/.exec(t);if(m)return m[1];
  const l=t.toLowerCase();if(/advance/.test(l))return'100';if(/self/.test(l))return'300';if(/regular/.test(l))return'400';return''}
/* the instalments of a financial year ('2026-27'), each with its due date and share of the year's tax */
function itxDues(fy,presumptive){const y=+String(fy).slice(0,4);
  return presumptive?[{due:(y+1)+'-03-15',pct:100,last:1}]:[{due:y+'-06-15',pct:15,safe:12},{due:y+'-09-15',pct:45,safe:36},{due:y+'-12-15',pct:75},{due:(y+1)+'-03-15',pct:100,last:1}]}
/* rows: the PAN challans; o: { tax (the year's tax less TDS / TCS, if known), presumptive, asOf ('YYYY-MM-DD') } */
function itxPlan(rows,fy,o){
  o=o||{};const y=+String(fy).slice(0,4),from=y+'-04-01',to=(y+1)+'-03-31',r2=v=>Math.round((+v||0)*100)/100;
  const all=(rows||[]).map(r=>({...r,head:itxMinor(r.minor)})).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const adv=all.filter(r=>r.head==='100'&&r.date>=from&&r.date<=to);
  /* self-assessment and regular assessment tax for this year are paid after it ends (until the next year's end) */
  const after=all.filter(r=>r.date>to&&r.date<=(y+2)+'-03-31');
  const sat=after.filter(r=>r.head==='300'),reg=after.filter(r=>r.head==='400');
  const other=all.filter(r=>!adv.includes(r)&&!sat.includes(r)&&!reg.includes(r));
  const sum=a=>r2(a.reduce((s,r)=>s+(+r.amount||0),0));
  const tax=+o.tax>0?+o.tax:0,asOf=o.asOf||new Date().toISOString().slice(0,10),liable=tax>=10000;
  const inst=itxDues(fy,o.presumptive).map(d=>{const paid=sum(adv.filter(r=>r.date<=d.due)),need=r2(tax*d.pct/100),past=d.due<asOf;
    const short=liable&&past&&!(d.safe&&tax&&paid>=tax*d.safe/100)?Math.max(0,r2(need-paid)):0;
    return{...d,paid,need,past,short,int:Math.round(short*0.01*(d.last?1:3))}});
  const advTot=sum(adv),c234c=inst.reduce((s,x)=>s+x.int,0);
  /* old s.234B: under 90% of the tax paid in advance; months from April of the next year to the self-assessment payment (or now) */
  let c234b=0,b90=liable&&advTot<tax*0.9;
  if(b90){let base=r2(tax-advTot),d0=new Date(Date.UTC(y+1,3,1));const pays=sat.concat(reg);let last=asOf>to?asOf:to;
    for(const p of pays){const m=Math.max(1,mthsBetween(d0,p.date));c234b+=Math.round(Math.min(base,+p.amount||0)*0.01*m);base=Math.max(0,r2(base-(+p.amount||0)))}
    if(base>0&&last>to)c234b+=Math.round(base*0.01*Math.max(1,mthsBetween(d0,last)))}
  return{fy,from,to,adv,sat,reg,other,advTot,satTot:sum(sat),regTot:sum(reg),otherTot:sum(other),tax,liable,inst,c234c,c234b,b90,
    paidTot:r2(advTot+sum(sat)+sum(reg))}}
/* part of a month counts as a whole month */
function mthsBetween(d0,ymd){const d=new Date(ymd+'T00:00:00Z');if(isNaN(d))return 0;return(d.getUTCFullYear()-d0.getUTCFullYear())*12+(d.getUTCMonth()-d0.getUTCMonth())+1}

if(typeof module!=='undefined'&&module.exports){module.exports={itxMinor,itxDues,itxPlan,ITX_HEAD}}
else{
/* ---------- the tab "Income & advance tax" on the GST & TDS page ---------- */
var itxTab=function(c,d){
  const set=d.itx||{},P=itxPlan(d.itc?.rows||[],d.fy,{tax:set.tax,presumptive:set.pre}),n=(d.itc?.rows||[]).length;
  const dl=x=>fmtD(x),row=r=>`<tr><td>${dl(r.date)}</td><td>${esc(ITX_HEAD[r.head]||r.minor||'—')}</td><td>${esc(r.bsr)} / ${esc(r.serial)}</td><td class="num">${inr(r.amount)}</td></tr>`;
  if(!n)return `<div class="panel"><h3>Income & advance tax</h3><p class="small muted">No income tax challans yet for FY ${esc(d.fy)}. On the <a href="#" data-act="rtab" data-v="data">Data</a> tab tick <b>Income tax</b> or <b>Advance tax</b> under Fetch from the portals: one sign-in with the client's PAN on the Income Tax portal brings every challan from Payment History (advance tax, self-assessment and regular assessment tax). ${c.pan?'PAN '+esc(c.pan)+'.':'<span class="tag y">Add the PAN in the client master</span>'}</p></div>`;
  return `<div class="grid2 even" style="margin-bottom:14px"><div class="panel"><h3>Advance tax, FY ${esc(d.fy)}</h3>
    <div class="row"><label class="f" style="flex:0 1 16em">Tax for the year, less TDS / TCS (₹)<input type="number" min="0" step="1" data-itxtax="1" value="${set.tax||''}" placeholder="from the computation"></label>
    <label class="chip" style="cursor:pointer;align-self:flex-end"><input type="checkbox" data-itxpre="1" ${set.pre?'checked':''} style="width:16px;min-height:16px">Presumptive (all by 15 March)</label></div>
    ${P.tax?(P.liable?'':`<p class="small"><span class="tag g">Not liable</span> Tax under ₹10,000: no advance tax due.</p>`):'<p class="small muted">Type the year\'s tax (after TDS / TCS) to see each instalment against what was due and the interest.</p>'}
    <div class="scroll"><table><thead><tr><th>Instalment</th><th class="num">Due (cumulative)</th><th class="num">Paid by then</th><th class="num">Short</th><th class="num">Interest (old s.234C)</th></tr></thead><tbody>
    ${P.inst.map(x=>`<tr><td>${dl(x.due)} · ${x.pct}%</td><td class="num">${P.tax?inr(x.need):'—'}</td><td class="num">${inr(x.paid)}</td><td class="num">${x.short?`<b style="color:var(--hi)">${inr(x.short)}</b>`:x.past?'<span style="color:var(--ok)">✓</span>':'<span class="muted">not yet due</span>'}</td><td class="num">${x.int?inr(x.int):'—'}</td></tr>`).join('')}
    <tr><td><b>Total</b></td><td class="num">${P.tax?inr(P.tax):'—'}</td><td class="num"><b>${inr(P.advTot)}</b></td><td></td><td class="num"><b>${inr(P.c234c)}</b></td></tr></tbody></table></div>
    ${P.b90?`<p class="small"><span class="tag y">Under 90% paid in advance</span> Interest for default (old s.234B) about ${inr(P.c234b)} so far.</p>`:''}
    ${P.c234c||P.c234b?`<div class="row" style="margin-top:8px"><button class="btn ghost" data-act="itxObs">Raise observation</button></div>`:''}</div>
   <div class="panel"><h3>Tax paid under the PAN</h3><div class="tiles" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:8px">
    ${[['Advance tax',P.advTot],['Self-assessment',P.satTot],['Regular assessment',P.regTot],['Other / other years',P.otherTot]].map(([l,v])=>`<div class="panel" style="padding:8px 10px;margin:0"><div class="small muted">${l}</div><b>${inr(v)}</b></div>`).join('')}</div>
    <p class="small muted">${n} challan${n===1?'':'s'} from ${esc(d.itc.from||'the portal')}${d.itc.at?' · '+dl(d.itc.at.slice(0,10)):''}. Self-assessment and regular assessment tax paid from 1 April ${+d.fy.slice(0,4)+1} to 31 March ${+d.fy.slice(0,4)+2} are taken as this year's.</p>
    <div class="row"><button class="btn ghost" data-act="itxCsv">${ic('down')}Challans (CSV)</button></div></div></div>
   <div class="scroll"><table><thead><tr><th>Date</th><th>Kind</th><th>BSR / serial</th><th class="num">Amount</th></tr></thead><tbody>${[...P.adv,...P.sat,...P.reg,...P.other].map(row).join('')}</tbody></table></div>`};
Object.assign(ACT,{
  itxCsv:()=>{const c=C(),d=rcOpen(c),q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    dlFile(fileSafe(c.name)+' Income tax challans FY '+d.fy+'.csv',[['Date','Kind','Minor head','BSR code','Challan serial','CIN','Amount'],...(d.itc?.rows||[]).map(r=>[r.date,ITX_HEAD[itxMinor(r.minor)]||'',r.minor||'',r.bsr,r.serial,r.cin||'',r.amount])].map(x=>x.map(q).join(',')).join('\n'))},
  itxObs:()=>{const c=C(),d=rcOpen(c),s=d.itx||{},P=itxPlan(d.itc?.rows||[],d.fy,{tax:s.tax,presumptive:s.pre});
    newObs({clientId:c.id,auditId:A()?.id||'',title:'Advance tax not paid as due, FY '+d.fy,rating:P.c234c+P.c234b>50000?'H':'M',
      condition:`Tax for FY ${d.fy} after TDS / TCS ${inr(P.tax)}; advance tax paid ${inr(P.advTot)}. `+P.inst.filter(x=>x.short).map(x=>`By ${fmtD(x.due)} ${x.pct}% (${inr(x.need)}) was due and ${inr(x.paid)} paid`).join('; ')+`. Interest for deferment about ${inr(P.c234c)}`+(P.b90?`, for default about ${inr(P.c234b)}`:'')+'.',
      criteria:'Income-tax Act 2025 ss. 403-408 (old s.211): advance tax of 15%, 45%, 75% and 100% by 15 June, 15 September, 15 December and 15 March; interest for deferment and default (old ss.234C and 234B).',
      effect:'Interest that is not a deductible expense, and cash flow lost.',rec:'Estimate the year\'s income before each instalment from the books, and pay the advance tax by the due dates; keep the working on file.'})}});
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fxopen)ui.fxOpen=t.open},true);
document.addEventListener('change',e=>{const t=e.target;if(!(t.dataset.itxtax||t.dataset.itxpre))return;const c=C(),d=rcOpen(c),s={...(d.itx||{})};
  if(t.dataset.itxtax)s.tax=Math.max(0,+t.value||0);else s.pre=t.checked;put('recons',d.id,{...d,itx:s})});
}
