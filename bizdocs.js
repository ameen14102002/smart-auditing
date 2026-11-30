/* Smart Auditing — the business read from the Day Book decides the checklist's first procedure: documents verification.
   Owner, 29 Nov 2026: "analysing the daybook it should know the process and nature of the client and give that checklist that
   contains the very first procedure documents verification that is according to the business this document needed verify".
   Whenever a Tally Day Book is read (Programme tab, Ledger scrutiny, POS, Settlement), the business is worked out from it
   (onboard.js onboardProfile: nature, industry pack, process story, GST / TDS / payroll) and kept on the client (c.bizP).
   Every new audit then starts with "Documents verification": the documents the law and the audit need for this business, the
   documents the books themselves point to (a rent ledger asks for the rent agreement, a loan for its sanction letter, a POS ledger
   for the acquirer agreement and MPR, imports for bills of entry), and the documents of the audit's own area. An audit made earlier
   gets them with one click; results already marked are kept. */

/* documents the books point to: a ledger / party name in the Day Book → a document to see */
const BIZ_SIGNALS=[
  [/\brent\b|lease rent|office rent|godown rent/i,'Rent / lease agreements, registered and stamped, with the TDS on rent','Rent ledger in the books'],
  [/term loan|car loan|vehicle loan|machinery loan|\bod\b a\/?c|cash credit|\bcc a\/?c|bank loan|loan from bank|working capital/i,'Sanction letters, loan agreements, repayment schedules and the bank\'s year-end loan statement','Bank loans in the books'],
  [/unsecured loan|loan from director|loan from partner|loan from relative|deposit from/i,'Loan confirmations, board approval and lender KYC for unsecured loans; check ss.73 / 179 / 185 of the Companies Act (269SS / 269T for cash)','Unsecured loans in the books'],
  [/\bpos\b|\bedc\b|card collection|swipe|\bupi\b|paytm|phonepe|bharatpe|pine ?labs|razorpay|g ?pay|google ?pay|sound ?box/i,'Acquirer / payment-app agreements (MDR rates, settlement cycle), monthly MPR / settlement reports and the acquirers\' GST invoices for charges','Card / UPI collections in the books'],
  [/import|customs|bill of entry|\bigst on import|clearing (and|&) forwarding/i,'Bills of entry, customs duty challans, IEC and the shipping documents for each import','Imports in the books'],
  [/export|shipping bill|\blut\b|foreign currency|forex|brc|firc/i,'Shipping bills, LUT / bond for zero-rated supplies, BRC / FIRC for every export, IEC','Exports in the books'],
  [/salary|wages|bonus|gratuity|\bpf\b|provident|\besi\b|professional tax/i,'Appointment letters, monthly payroll registers, attendance, PF / ESI / PT registrations, returns and challans, Form 130 (earlier Form 16)','Payroll in the books'],
  [/director.{0,6}remuneration|partner.{0,6}(salary|remuneration|interest)|sitting fee/i,'Board / partners\' approval for remuneration and interest (Companies Act s.197 / partnership deed; Income-tax old s.40(b))','Remuneration to directors / partners'],
  [/vehicle|car\b|motor ?car|truck|lorry|tempo/i,'Vehicle RCs, insurance policies, and logbooks for vehicle running expenses','Vehicles in the books'],
  [/insurance/i,'Insurance policies: assets and stock covered, sum insured against book values, expiry dates','Insurance in the books'],
  [/job ?work|processing charges|labour charges|fabrication/i,'Job-work challans and ITC-04 returns; agreements with job workers; TDS on job work','Job work in the books'],
  [/commission|brokerage/i,'Agreements with agents / brokers, commission working, TDS on commission','Commission in the books'],
  [/professional fee|consultancy|legal fee|technical fee|audit fee/i,'Engagement letters and invoices for professional services, TDS on professional fees','Professional fees in the books'],
  [/contractor|sub-?contract|civil work|labour contract/i,'Work orders and contracts, measurement / completion certificates, TDS on contracts','Contract payments in the books'],
  [/advertis|marketing|promotion/i,'Advertising contracts / insertion orders and proof of the campaign','Advertising in the books'],
  [/donation|csr/i,'Donation receipts, 80G certificates, CSR committee approval and CSR spend report','Donations / CSR in the books'],
  [/fixed deposit|\bfd\b|investment|mutual fund|shares/i,'FD receipts, investment statements (CAS / demat) and the interest / dividend certificates','Investments in the books'],
  [/machinery|plant|building|furniture|computer|fixed asset|capital work/i,'Fixed asset register, purchase invoices for additions, title deeds for land and buildings, physical verification report','Fixed assets in the books'],
  [/stock|inventory|raw material|finished goods|closing stock/i,'Stock statements given to the bank, stock register and the year-end physical count sheets','Stock in the books'],
  [/electricity|power|water charges/i,'Electricity and water bills with meter numbers in the entity\'s name','Utilities in the books'],
  [/cash\b|petty cash/i,'Cash book with denomination-wise counts and the cash-limit approvals (cash payments over ₹10,000 a day disallowed)','Cash in the books'],
  [/gst|cgst|sgst|igst/i,'GST registration(s), GSTR-1, 3B, 2B and 9 / 9C for the period, and the e-invoice / e-way bill records','GST in the books'],
  [/\btds\b|tax deducted|\btcs\b/i,'TAN, TDS / TCS challans, quarterly statements (Forms 138, 140, 144, 143 from tax year 2026-27; 24Q, 26Q, 27Q, 27EQ before) and Form 168 (earlier 26AS) / AIS','TDS / TCS in the books'],
  [/subsidy|grant|incentive/i,'Sanction orders for subsidies / grants and their conditions','Subsidies in the books'],
  [/related|sister concern|group company|associate/i,'Related-party list, approvals for related-party transactions (Companies Act s.188) and confirmations','Related parties in the books']];
/* documents of each audit area (template key) */
const BIZ_AREA={
  p2p:[['Vendor master with PAN, GSTIN, bank details and MSME (Udyam) status','Fake or duplicate vendors start here.'],['Approved purchase orders, rate contracts and quotations','What was agreed before buying.'],['Goods receipt notes / inward register','Proof the goods came.'],['Delegation of authority for purchase approvals','Who may approve how much.']],
  o2c:[['Customer master with credit limits and approvals','Who may buy on credit.'],['Price list and discount approvals','What should have been charged.'],['Sales orders, delivery challans / e-way bills and proof of delivery','Sale only when goods leave.'],['Credit-note approvals and sales returns register','Every reduction in sales explained.']],
  payroll:[['Employee master with joining / leaving dates and KYC','Ghost employees start here.'],['Attendance and leave records','Pay follows days worked.'],['Salary revision approvals','Every change approved.'],['PF, ESI, PT returns and challans; Form 16','Statutory deductions deposited.']],
  fa:[['Fixed asset register with tag numbers and locations','Every asset traceable.'],['Capex approvals and purchase invoices','Additions approved and real.'],['Title deeds, RC books and lease deeds','Ownership.'],['Last physical verification report','CARO 3(i)(b).']],
  inv:[['Stock register / bin cards','The record to count against.'],['Year-end count sheets signed by the counters','Physical proof.'],['Valuation working (cost or NRV) and slow-moving list','AS 2 / Ind AS 2.'],['Stock statements given to the bank','Must agree with the books (CARO 3(ii)(b)).']],
  cash:[['Bank statements for every account for the whole period','The other side of every BRS.'],['Bank reconciliations prepared by the client','Their own control.'],['Cash book and cash count certificates','Cash in hand proof.'],['Bank balance confirmations and FD receipts','Independent evidence (SA 505).']],
  stat:[['Registrations: GSTIN, TAN, PF, ESI, PT, Shops & Establishment, trade licence','The law the entity must follow.'],['Returns and challans of every law for the period','Filed and paid on time.'],['Notices and orders from any department','Pending demands and disputes.']],
  itgc:[['User list with roles in Tally / ERP','Who can do what.'],['Backup logs and restore tests','Data can be recovered.'],['Audit-trail (edit log) setting and report','Companies (Accounts) Rules, Rule 3(1).']],
  dpdp:[['Privacy notices and consent forms (website, app, joining forms, KYC forms)','What people were told and agreed to.'],['Record of personal data held, its purposes and where it is kept','The data map.'],['Contracts with processors: payroll agency, cloud, software, CRM, call centre','Vendors bound to the same safeguards.'],['Information security policy, user access list, encryption and backup settings, access logs','Reasonable security safeguards.'],['Breach response plan and incident register','Who tells the Board and the people affected, within 72 hours.'],['Retention and erasure schedule','Data kept no longer than needed.'],['Grievance / request register and the published contact person','Rights answered on time.']],
  gov:[['Board / partners\' meeting minutes','Decisions behind the numbers.'],['Related-party list and approvals','s.188 / AS 18.'],['Policies: delegation of authority, purchase, HR','The rules the team must follow.']],
  rbia:[['Loan files with sanction, KYC and security documents','Each loan legal and secured.'],['Asset classification and provisioning working','RBI norms.']],
  broker:[['Client KYC and agreements','SEBI requirement.'],['Exchange and depository reports','Agree to the books.']],
  vouch:[['Bills, invoices and approvals for the sampled vouchers','Each entry supported.']],
  gsttds:[['GSTR-1, 3B and 2B for each month; TDS returns and challans','Agree with the books.']],
  fin:[['Trial balance, ledger-wise, for the period','The spine of every test.'],['Provisions and accrual workings','Expenses of the period booked.']],
  prod:[['Production plans, bills of material and production reports','Planned vs actual.'],['Material issue slips and scrap register','Consumption and wastage.']],
  ls:[['Ledger masters (List of Accounts) from Tally','Groups of every ledger.']],
  pos:[['Acquirer / payment-app agreements with MDR and settlement cycle','The rates the bank may charge.'],['Monthly MPR / settlement reports for each terminal and QR','Transaction-level proof.'],['GST invoices of the acquirers for charges','Input credit on charges.']]};

/* ---------- how the business actually behaves (owner: "it should know the process and nature of the client") ----------
   Ledger names alone mislead: a shop with a term loan is not a lender, and "pos" is inside "deposit". So the vouchers are read too:
   counter sales collected in cash / card / UPI → retail; interest earned and loans given → a lender; materials consumed or
   production entries → manufacturing; goods bought and sold on credit to parties → trading; fees billed with little bought → services. */
var __bizV=null;
const CH_RX=/\bpos\b|\bedc\b|card|swipe|\bupi\b|phone ?pe|paytm|bharat ?pe|g ?pay|google ?pay|pine ?labs|razorpay|sound ?box|wallet/i,CASH_RX=/^cash\b|\bcash$|cash in hand|petty cash/i;
function bizBehaviour(V){
  const B={sales:0,counter:0,channel:0,interestIn:0,loanGiven:0,consume:0,prodV:0,purchase:0,credit:0,fees:0,days:new Set()};
  for(const v of V||[]){const vt=String(v.vt||''),E=v.E||[],nm=e=>String(e.l||e.n||'');
    if(/manufactur|stock journal|production|material issue/i.test(vt))B.prodV++;
    for(const e of E){const n=nm(e);
      if(!e.dr&&/interest (income|received|earned)|interest on loans? given|finance income/i.test(n))B.interestIn+=e.a;
      if(e.dr&&/loans? (given|to|advanced)|loan to customer|advance against gold/i.test(n))B.loanGiven+=e.a;
      if(e.dr&&/consumption|raw material consumed|material consumed|wip|work in progress/i.test(n))B.consume+=e.a;
      if(!e.dr&&/fees? (income|received)|service (income|charges received)|consultancy income|professional (fee )?income|commission income/i.test(n))B.fees+=e.a}
    if(/purchase/i.test(vt)&&!/order|return/i.test(vt))B.purchase++;
    if(/sale|invoice|pos/i.test(vt)&&!/order|return|credit note/i.test(vt)){B.sales++;if(v.d)B.days.add(v.d);
      const drs=E.filter(e=>e.dr).map(nm);
      if(drs.some(n=>CH_RX.test(n)))B.channel++;
      if(drs.length&&drs.every(n=>CH_RX.test(n)||CASH_RX.test(n)))B.counter++;else B.credit++}}
  B.counterShare=B.sales?B.counter/B.sales:0;B.days=B.days.size;return B}
const _indDetectB=indDetect;indDetect=function(P){const r=_indDetectB(P),V=__bizV;if(!V)return r;const B=bizBehaviour(V);P.behaviour={...B};
  const pick=k=>{const p=IND[k];return p?{...r,key:k,pack:p,why:k}:r};
  /* a lender only if it earns interest or lends; otherwise the loan words were the client's own borrowings */
  if(r.key==='finance'&&!(B.interestIn>0||B.loanGiven>0)){const nx=(r.hits||[]).find(h=>h.k!=='finance');r.key=nx?nx.k:'generic';r.pack=IND[r.key];r.hits=(r.hits||[]).filter(h=>h.k!=='finance')}
  /* most sales collected at the counter (cash / card / UPI) on many days → a shop; a shop of a special kind (pharmacy, restaurant,
     showroom of vehicles, hotel) keeps its own pack */
  const shopKinds=['pharma','food','hospitality','auto_dealer','healthcare','fmcg'];
  if(B.sales>=10&&B.counterShare>=0.5&&(B.channel>0||B.days>=10)&&!shopKinds.includes(r.key))return pick('retail');
  if((B.consume>0||B.prodV>0)&&!['manufacturing','textile','pharma','food','chemical_import'].includes(r.key)&&r.key!=='construction')return pick('manufacturing');
  if(B.interestIn>0&&B.loanGiven>0)return pick('finance');
  return r};
const _onboardProfileB=onboardProfile;onboardProfile=function(V,files){__bizV=V;try{const P=_onboardProfileB(V,files);
  if(P.industryKey==='retail'&&P.biz!=='manufacturing')P.biz='trading';
  if(P.behaviour?.consume>0||P.behaviour?.prodV>0)P.biz='manufacturing';
  return P}finally{__bizV=null}};

/* the business from a Day Book */
function bizFromText(text,fileName){const V=onboardParse([text]);return onboardProfile(V,[{name:fileName||'Day Book'}])}
function bizDocsOf(P,c,t){
  const out=[],seen=new Set(),add=(g,doc,why)=>{const k=doc.toLowerCase().slice(0,60);if(seen.has(k))return;seen.add(k);out.push({g,t:doc,why})};
  try{for(const x of onboardDocs(P,c))add(x.g,x.t,x.why)}catch(e){}
  const names=[...(P.ledgerNames||[]),...(P.partyNames||[]).slice(0,400)].join(' | ');
  /* a document the books point to that is already asked for (by topic) is not asked twice: the books' reason is added to it */
  const TOPIC=[[/gst/i,/gst (registration|returns?)|gstr/i],[/cash book/i,/cash book/i],[/settlement report|mpr/i,/settlement report|mpr|acquirer/i],[/rent/i,/rent|lease/i],[/sanction letters/i,/sanction letters|loan (ledger|file)/i],[/payroll|pf \/ esi|appointment/i,/payroll|pf.{0,6}esi|muster|appointment/i],[/stock/i,/stock (register|statement)|bin card/i],[/tds/i,/tds returns?|tds \/ tcs/i],[/fixed asset/i,/fixed asset register/i]];
  for(const [rx,doc,seenAs] of BIZ_SIGNALS){if(!rx.test(names))continue;const tp=TOPIC.find(([a])=>a.test(doc)),dup=tp&&out.find(x=>tp[1].test(x.t));
    if(dup){dup.why=(dup.why?dup.why+' ':'')+seenAs+' — also: '+doc.replace(/^./,m=>m.toLowerCase())+'.';continue}add('From the books',doc,seenAs+'.')}
  for(const [doc,why] of (BIZ_AREA[t]||[])){const tp=TOPIC.find(([a])=>a.test(doc)),dup=tp&&out.find(x=>tp[1].test(x.t));if(dup){dup.why=(dup.why?dup.why+' ':'')+why;continue}add((TEMPLATES[t]?.name||'This audit'),doc,why)}
  return out}
/* compact profile kept on the client: what the business is and the documents, recomputed for each audit area */
function bizKeep(P,file){return{at:new Date().toISOString(),file:file||'',biz:P.biz,key:P.industryKey,label:P.industryLabel||P.industry,story:P.story||'',plain:P.industryPack?.plain||'',
  gst:!!P.gst,tds:!!P.tds,behaviour:P.behaviour||null,employees:P.employees||null,from:P.from,to:P.to,vouchers:P.vouchers,ledgerNames:(P.ledgerNames||[]).slice(0,1500),partyNames:(P.partyNames||[]).slice(0,400),
  industry:P.industry,industryPack:P.industryPack?{n:P.industryPack.n,plain:P.industryPack.plain,docs:P.industryPack.docs}:null}}
async function bizLearn(c,text,file){try{const P=bizFromText(text,file);const k=bizKeep(P,file);const cur=S.clients.find(x=>x.id===c.id)||c;await put('clients',c.id,{...cur,bizP:k});return k}catch(e){console.warn('business not read',e);return null}}
/* from vouchers already imported for ledger scrutiny (no file needed) */
function bizFromLs(c){const d=pOpen(c),X=typeof lsData==='function'?lsData(d):null;if(!X?.V?.length)return null;
  const V=X.V.map(v=>({d:v[0],vt:v[1],vno:v[2],nar:v[3],party:'',ref:'',E:v[4].map(([l,dr,a])=>({l,n:l,dr:!!dr,a}))}));return onboardProfile(V,[{name:d.ls?.file||'Day Book'}])}

const bizOf=c=>c?.bizP||(c?.onboard?.profile?bizKeep(c.onboard.profile,(c.onboard.profile.files||[]).join(', ')):null);
const BIZ_N={manufacturing:'Manufacturing',trading:'Trading',services:'Services',finance:'Finance'};
function bizSteps(c,t){const P=bizOf(c);if(!P)return[];return bizDocsOf(P,c,t).map(x=>({q:'Documents verification: '+x.t,ref:x.g+' · SA 500 / SA 230'+(x.why?' — '+x.why:''),r:'',n:'',sec:'docs'}))}

/* every new audit opens with the documents of this business */
const _newAuditB=newAudit;newAudit=function(clientId,t,period,due,o={}){
  const c=S.clients.find(x=>x.id===clientId);_newAuditB(clientId,t,period,due,o);
  if(!bizOf(c))return;
  setTimeout(()=>{const a=S.audits.filter(x=>x.clientId===clientId).sort((x,y)=>String(y.createdAt).localeCompare(String(x.createdAt)))[0];if(!a||a.items.some(i=>i.sec==='docs'))return;
    put('audits',a.id,{...a,items:[...bizSteps(c,a.t),...a.items]})},0)};

/* checklist: say what the business is, and put the documents first in an audit made before */
const _checklistTabB=checklistTab;checklistTab=function(a,ev,obs){const h=_checklistTabB(a,ev,obs);if(ui.rcm)return h;
  const c=S.clients.find(x=>x.id===a.clientId);if(!c)return h;const P=bizOf(c),nd=a.items.filter(i=>i.sec==='docs').length;
  if(!P){const can=typeof lsData==='function'&&lsData(pOpen(c))?.V?.length;
    return `<div class="panel" style="margin-bottom:12px;border-left:4px solid var(--hi)"><b>The checklist does not know ${esc(c.name)}'s business yet.</b> <span class="small muted">Import the Tally Day Book (Programme tab) and the first procedure becomes the documents this business needs verified.</span>${can?` <button class="btn sm" data-act="bizLearnLs" style="margin-left:8px">Read the business from the Day Book already imported</button>`:''}</div>`+h}
  const steps=bizSteps(c,a.t),miss=steps.filter(s=>!a.items.some(i=>i.q===s.q));
  return `<div class="panel" style="margin-bottom:12px;border-left:4px solid var(--acc)"><div class="row"><div class="sp"><b>${esc(P.label||BIZ_N[P.biz]||P.biz)}</b> <span class="tag n">${esc(BIZ_N[P.biz]||P.biz)}</span>${P.gst?' <span class="tag n">GST</span>':''}${P.tds?' <span class="tag n">TDS</span>':''}${P.employees?` <span class="tag n">~${P.employees} employee${P.employees===1?'':'s'}</span>`:''}
    <div class="small muted" style="margin-top:4px">${esc(P.story||P.plain||'')}</div>${P.behaviour&&P.behaviour.sales?`<div class="small" style="margin-top:2px">How it was read: ${P.behaviour.counter} of ${P.behaviour.sales} sales collected at the counter (cash, card, UPI)${P.behaviour.credit?', '+P.behaviour.credit+' on credit to parties':''}${P.behaviour.interestIn?'; interest earned':''}${P.behaviour.consume||P.behaviour.prodV?'; materials consumed / production entries':''}.</div>`:''}<div class="small muted">Read from ${esc(P.file||'the Day Book')} · ${(P.vouchers||0).toLocaleString('en-IN')} vouchers · ${fmtD(P.from)} to ${fmtD(P.to)}</div></div>
    <div class="row" style="gap:6px">${miss.length?`<button class="btn sm" data-act="bizDocsIn">${nd?'Add '+miss.length+' more document'+(miss.length===1?'':'s'):'Put the '+miss.length+' documents to verify first'}</button>`:`<span class="tag g">${nd} documents to verify, first</span>`}<button class="btn ghost sm" data-act="bizRelearn" title="Read the business again from the Day Book already imported">Read again</button></div></div></div>`+h};
Object.assign(ACT,{
  bizDocsIn:()=>{const a=A(),c=S.clients.find(x=>x.id===a.clientId),steps=bizSteps(c,a.t).filter(s=>!a.items.some(i=>i.q===s.q));if(!steps.length)return;
    const docs=a.items.filter(i=>i.sec==='docs'),rest=a.items.filter(i=>i.sec!=='docs');
    /* results, notes, evidence and observations are tied to the step number: move them with their steps */
    const order=[...docs,...steps,...rest],old=a.items,map=old.map(it=>order.indexOf(it));
    for(const e of S.evidence)if(e.auditId===a.id&&e.item!=null&&map[e.item]>=0&&map[e.item]!==e.item)put('evidence',e.id,{...e,item:map[e.item]});
    for(const o of S.observations)if(o.auditId===a.id&&o.item!=null&&map[o.item]>=0&&map[o.item]!==o.item)put('observations',o.id,{...o,item:map[o.item]});
    put('audits',a.id,{...a,items:order});toast(steps.length+' documents to verify put first')},
  bizLearnLs:async()=>{const a=A(),c=S.clients.find(x=>x.id===a.clientId),P=bizFromLs(c);if(!P)return toast('No Day Book imported yet.');await put('clients',c.id,{...c,bizP:bizKeep(P,pOpen(c).ls?.file)});toast('Business read: '+(P.industryLabel||P.biz))},
  bizRelearn:async()=>{const a=A(),c=S.clients.find(x=>x.id===a.clientId),P=bizFromLs(c);if(!P)return toast('Import the Day Book again on the Programme tab to read the business again.');await put('clients',c.id,{...c,bizP:bizKeep(P,pOpen(c).ls?.file)});toast('Business read again: '+(P.industryLabel||P.biz))}});

/* every Day Book read anywhere teaches the client's business */
const _procFilesB=procFiles;procFiles=async function(c,kind,files,i){
  if(['books','settle','lsbooks','posbooks'].includes(kind)){const f=[...files].find(x=>extOf(x.name)==='xml');
    if(f)(async()=>{try{const k=await bizLearn(c,decodeBuf(await f.arrayBuffer()),f.name);if(k){toast('Business read from the books: '+(k.label||k.biz));render()}}catch(e){console.warn('business not read',e)}})()}
  return _procFilesB(c,kind,files,i)};
