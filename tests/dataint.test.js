const test=require('node:test'),assert=require('assert'),D=require('../dataint-engine.js');
const v=(d,vt,no,amt,{cash,party='Ravi Traders',mid=0}={})=>[d,vt,String(no),'',[[party,1,amt],[cash?'Cash':'HDFC Bank',0,amt]],mid?{mid,aid:mid,by:'acct'}:0];
test('gaps: missing numbers found, cancelled numbers not counted, small series ignored',()=>{
  const V=[];for(let i=1;i<=30;i++)if(![7,8,15].includes(i))V.push(v('2026-05-'+String(1+(i%28)).padStart(2,'0'),'Payment','P/'+i+'/26-27',1000*i));
  const G=D.gaps(V,{Payment:['P/15/26-27']});assert.equal(G.length,1);assert.equal(G[0].missing,2);assert.deepEqual(G[0].ranges.map(r=>[r.from,r.to]),[[7,8]]);assert.equal(G[0].series,'P/…/26-27');
  assert.equal(D.gaps(V.slice(0,5)).length,0)});
test('duplicates: same number twice and same payment entered twice',()=>{
  const V=[v('2026-05-01','Payment',5,25000),v('2026-05-03','Payment',5,1200),v('2026-05-04','Payment',9,48000),v('2026-05-04','Payment',10,48000)];
  const R=D.duplicates(V);assert.equal(R.nos.length,1);assert.equal(R.same.length,1);assert.equal(R.same[0].amt,48000)});
test('back-dated entries by creation order (MASTERID)',()=>{
  const V=[];for(let i=1;i<=25;i++)V.push(v('2026-06-'+String(i).padStart(2,'0'),'Journal',i,500,{mid:100+i}));
  V.push(v('2026-03-31','Journal',99,750000,{mid:200}));const B=D.backdated(V);assert.equal(B.usable,true);assert.equal(B.list.length,1);assert.equal(B.list[0].d,'2026-03-31');assert.ok(B.list[0].lag>80)});
test('Benford: natural amounts conform, invented ones do not',()=>{
  let x=1234;const rnd=()=>(x=(x*16807)%2147483647)/2147483647;const nat=Array.from({length:3000},()=>Math.round(10**(1+rnd()*5)));
  const b1=D.benford(nat);assert.equal(b1.usable,true);assert.ok(b1.mad<=0.012,b1.mad);
  const fake=Array.from({length:1000},(_,i)=>[48000,49000,47500,9800,9900][i%5]);const b2=D.benford(fake);assert.equal(b2.level,'Nonconformity');assert.ok(b2.spikes.includes(4)&&b2.spikes.includes(9));
  assert.equal(D.benford([100,200]).usable,false)});
test('limits: cash just under ₹10,000, round sums, Sundays, just under approval limits',()=>{
  const V=[v('2026-05-03','Payment',1,9800,{cash:1}),v('2026-05-04','Payment',2,9950,{cash:1}),v('2026-05-05','Payment',3,6000,{cash:1}),v('2026-05-06','Journal',4,200000),v('2026-05-07','Payment',5,49500)];
  const L=D.limits(V);assert.equal(L.cashPay.length,2);assert.equal(L.round.length,1);assert.equal(L.sun.length,1);assert.equal(L.justUnder.length,1)});
test('changes after entry: ALTERID above later vouchers, closed-period changes, renumbering sweeps kept apart',()=>{
  const V=[];let aid=0;const m=(d,vt,no,amt,mid)=>{const x=v(d,vt,no,amt,{mid});x[5]={mid,aid:++aid,by:'acct'};return x};
  for(let i=1;i<=30;i++)V.push(m('2026-04-'+String(i).padStart(2,'0'),'Payment',i,1000*i,i));
  for(let i=1;i<=20;i++)V.push(m('2026-05-'+String(i).padStart(2,'0'),'Payment',30+i,500,30+i));
  V[2][5].aid=++aid;V[2][5].ab='owner';                           /* April voucher changed after May was entered */
  for(let i=1;i<=6;i++)V.push(m('2026-06-0'+i,'Sales',i,800,60+i));
  for(let i=50;i<56;i++)V[i][5].aid=1000+i-50;                     /* a sweep over six sales vouchers */
  V.push(m('2026-06-20','Receipt',1,900,80));
  const E=D.edits(V);assert.equal(E.usable,true);assert.equal(E.list.length,1);assert.equal(E.list[0].no,'3');assert.equal(E.list[0].closed,true);
  assert.equal(E.list[0].ab,'owner');assert.ok(E.list[0].later>=40);assert.equal(E.batches.length,1);assert.equal(E.batches[0].n,6);
  const U=[];for(let i=1;i<=25;i++)U.push(m('2026-04-01','Payment',i,100,100+i));assert.equal(D.edits(U).list.length,0);
  assert.equal(D.edits(V.slice(0,5)).usable,false)});
test('who entered what: bill and payment by one person, occasional users, one person doing everything',()=>{
  const V=[];const u=(d,vt,no,amt,by,party='Ravi Traders')=>{const x=v(d,vt,no,amt,{party,mid:V.length+1});if(/Purchase/.test(vt))x[4]=[['Purchase GST 18%',1,amt],[party,0,amt]];x[5].by=by;V.push(x)};
  for(let i=1;i<=30;i++)u('2026-05-02','Purchase',i,1000,'clerk','Sup'+i);for(let i=1;i<=30;i++)u('2026-05-03','Payment',i,1000,'cashier','Sup'+i);
  u('2026-05-04','Purchase',31,9000,'cashier','Mehta & Co');u('2026-05-05','Payment',31,9000,'cashier','Mehta & Co');u('2026-05-06','Journal',1,250000,'admin','Director loan');
  const R=D.users(V);assert.equal(R.usable,true);assert.equal(R.pairs.length,1);assert.equal(R.pairs[0].party,'Mehta & Co');assert.equal(R.rare.length,1);assert.equal(R.rare[0].user,'admin');assert.equal(R.single,false);
  const S=V.map(x=>{const y=[...x];y[5]={...x[5],by:'one'};return y});assert.equal(D.users(S).single,true);
  assert.equal(D.users(V.map(x=>[...x.slice(0,5),0])).usable,false)});
test('reversals: same entry undone after a month end, sale cancelled by a credit note, ordinary pairs not matched',()=>{
  const V=[['2026-03-29','Sales','S/90','',[['Kiran Stores',1,500000],['Sales',0,500000]],0],['2026-04-03','Journal','J/1','',[['Sales',1,500000],['Kiran Stores',0,500000]],0],
    ['2026-05-10','Sales','S/91','',[['Asha Mart',1,80000],['Sales',0,80000]],0],['2026-05-20','Credit Note','CN/4','',[['Sales Returns',1,80000],['Asha Mart',0,80000]],0],
    ['2026-05-11','Payment','P/1','',[['Rent',1,40000],['HDFC Bank',0,40000]],0],['2026-06-11','Payment','P/2','',[['Rent',1,40000],['HDFC Bank',0,40000]],0]];
  const R=D.reversals(V);assert.equal(R.length,2);assert.equal(R[0].year,true);assert.equal(R[0].cross,true);assert.equal(R[1].kind,'Sale cancelled by credit note');assert.equal(R[1].cross,false)});
test('payees: paid with no bill, one-off party billed and paid within days, expense ledgers left out',()=>{
  const V=[['2026-05-02','Payment','P/1','',[['Sai Enterprises',1,180000],['HDFC Bank',0,180000]],0],['2026-05-03','Payment','P/2','',[['Office Rent',1,90000],['HDFC Bank',0,90000]],0],
    ['2026-05-10','Purchase','B/7','',[['Purchase GST 18%',1,240000],['Om Supplies',0,240000]],0],['2026-05-12','Payment','P/3','',[['Om Supplies',1,240000],['HDFC Bank',0,240000]],0],
    ['2026-05-10','Purchase','B/8','',[['Purchase GST 18%',1,300000],['Regular Mills',0,300000]],0],['2026-06-30','Payment','P/4','',[['Regular Mills',1,300000],['HDFC Bank',0,300000]],0]];
  const R=D.payees(V);assert.deepEqual(R.noBill.map(x=>x.party),['Sai Enterprises']);assert.deepEqual(R.quick.map(x=>x.party),['Om Supplies']);assert.equal(R.quick[0].gap,2)});
test('e-invoicing: B2B sale without IRN, IRN after 30 days, date changed after IRN, cancelled IRN, reverse-charge self-invoices from Jan 2027',()=>{
  const s=(d,no,meta)=>[d,'Sales',no,'',[['Kiran Stores',1,118000],['Sales',0,100000],['Output IGST',0,18000]],{mid:0,aid:0,by:'',ab:'',gst:'29ABCDE1234F1Z5',...meta}];
  const V=[s('2026-05-02','S/1',{irn:1,ira:'2026-05-02'}),s('2026-05-03','S/2',{}),s('2026-05-04','S/3',{irn:1,ira:'2026-06-20'}),s('2026-05-10','S/4',{irn:1,ira:'2026-05-08'}),s('2026-05-11','S/5',{irn:1,ira:'2026-05-11',irc:1}),
    ['2026-05-12','Payment','P/1','',[['Legal Fees',1,50000],['HDFC Bank',0,50000]],0],['2026-05-13','Payment','P/2','AWS invoice',[['Software Subscription',1,20000],['HDFC Bank',0,20000]],0]];
  const R=D.einvoice(V,{aato:40});assert.equal(R.applies,true);assert.deepEqual(R.noIrn.map(x=>x.no),['S/2']);assert.equal(R.late[0].no,'S/3');assert.equal(R.late[0].days,47);
  assert.equal(R.before[0].no,'S/4');assert.equal(R.canc[0].no,'S/5');assert.deepEqual(R.rcm.map(x=>x.k),['RCMDOM','RCMIMP']);
  assert.equal(D.einvoice(V,{aato:3}).noIrn.length,0)});
test('bank statement: bounced cheques both ways, cash just under ₹50,000 and split deposits, cash withdrawn over ₹1 crore, overdrawn days, round tripping',()=>{
  const r=(d,nar,dr,cr,bal=100000)=>({d,nar,dr,cr,bal});
  const R=[r('2026-05-02','CHQ DEP 123456 KIRAN STORES',0,80000),r('2026-05-05','CHQ RTN 123456 INSUFF FUNDS',80000,0),r('2026-05-05','CHQ RET CHARGES',590,0),
    r('2026-05-06','CHQ PAID 000045 OM SUPPLIES',60000,0),r('2026-05-08','CHQ 000045 RETURNED FUNDS INSUFFICIENT',0,60000),r('2026-05-09','NACH RTN BAJAJ FIN EMI',0,25000,-5000),
    r('2026-05-10','CASH DEP BRANCH',0,49500),r('2026-05-11','BY CASH',0,30000),r('2026-05-11','BY CASH',0,30000),
    r('2026-05-12','RTGS TO SHREE RAM TRADERS',500000,0),r('2026-05-15','RTGS FROM SHREE RAM TRADERS',0,500000),r('2026-06-01','MIN BAL CHARGES',590,0)];
  for(let i=0;i<11;i++)R.push(r('2026-07-'+String(i+1).padStart(2,'0'),'CASH WDL SELF',1000000,0));
  const B=D.bankScan(R);assert.equal(B.ret.length,3);assert.equal(B.ours,2);assert.equal(B.ret[0].orig,'2026-05-02');assert.equal(B.retChg.length,1);
  assert.equal(B.under.length,1);assert.equal(B.split.length,1);assert.equal(B.wd[0].over,true);assert.equal(B.od.length,1);assert.equal(B.penal.length,1);assert.equal(B.rt.length,1);assert.equal(B.rt[0].name,'SHREE TRADERS')});
test('related parties: from capital and director ledgers and the client master, by full name, surname or group firm',()=>{
  const V=[['2026-04-01','Journal','J/1','',[['Rakesh Agarwal Capital A/c',0,100000],['Cash',1,100000]],0],['2026-04-02','Payment','P/1','',[['Director Remuneration - Sunita Agarwal',1,50000],['HDFC Bank',0,50000]],0],
    ['2026-04-05','Purchase','B/1','',[['Purchase GST 18%',1,300000],['Agarwal Textiles',0,300000]],0],['2026-04-08','Payment','P/2','',[['Agarwal Textiles',1,300000],['HDFC Bank',0,300000]],0],
    ['2026-04-09','Sales','S/1','',[['Meera Fabrics LLP',1,120000],['Sales',0,120000]],0],['2026-04-10','Sales','S/2','',[['Kiran Stores',1,90000],['Sales',0,90000]],0]];
  const R=D.related(V,{names:'Meera Fabrics LLP'});assert.deepEqual(R.list.map(x=>x.party).sort(),['Agarwal Textiles','Meera Fabrics LLP']);
  const a=R.list.find(x=>x.party==='Agarwal Textiles');assert.equal(a.purch,300000);assert.equal(a.paid,300000);assert.match(a.why,/Agarwal/);
  assert.equal(D.related(V,{}).list.length,1)});
