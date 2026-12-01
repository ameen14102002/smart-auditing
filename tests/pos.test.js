const P=require('../pos-engine.js'),assert=require('assert');let n=0;const t=(name,f)=>{f();n++;console.log('ok',name)};
const prof={small:false,upiFrom:'2026-10-15'};
const days={};const add=(d,ch,a)=>{(days[d]=days[d]||{d,sales:0,cash:0,credit:0,ch:{},ref:{}}).ch[ch]=a};
// Mon 2 Nov 2026 .. sales on card ch
['2026-11-02','2026-11-03','2026-11-07','2026-11-08'].forEach(d=>add(d,'HDFC POS',10000));
const ch={...P.defaultChannel('HDFC POS'),mix:{debit:50,credit:50}};
t('settlement dates skip Sunday and 2nd Saturday',()=>{assert.equal(P.settleDate('2026-11-07',ch,new Set()),'2026-11-09');assert.equal(P.settleDate('2026-11-14',ch,new Set()),'2026-11-16');assert.equal(P.settleDate('2026-11-21',ch,new Set()),'2026-11-23');assert.equal(P.settleDate('2026-11-28',ch,new Set()),'2026-11-30')});
t('hidden net credit',()=>{const bank=[{d:'2026-11-03',nar:'HDFC POS SETTL 1234',cr:9840,dr:0},{d:'2026-11-04',nar:'HDFC POS SETTL',cr:9840,dr:0},{d:'2026-11-09',nar:'HDFC POS SETTL',cr:19680,dr:0}];
  const r=P.reconcile({channels:[ch],days,bank,prof}).per[0];assert.equal(r.rows[0].shown,'Hidden in the net credit');assert.equal(r.rows[0].st,'Matched');assert.equal(r.rows[0].ded,160);assert.equal(r.rows.length,3);assert.ok(r.rows[2].why.includes('2 '.trim())||r.rows[2].days.length===2)});
t('charges in the narration',()=>{const bank=[{d:'2026-11-03',nar:'POS SETTL HDFC GROSS 10000 MDR 135.59 GST 24.41',cr:9840,dr:0}];
  const r=P.reconcile({channels:[ch],days:{'2026-11-02':days['2026-11-02']},bank,prof}).per[0].rows[0];assert.equal(r.shown,'Shown in narration');assert.equal(r.st,'Matched')});
t('narration disagrees with the credit',()=>{const bank=[{d:'2026-11-03',nar:'POS SETTL HDFC MDR 100 GST 18',cr:9840,dr:0}];
  const r=P.reconcile({channels:[ch],days:{'2026-11-02':days['2026-11-02']},bank,prof}).per[0].rows[0];assert.equal(r.st,'Charge differs')});
t('gross credit, charges debited separately',()=>{const bank=[{d:'2026-11-03',nar:'HDFC POS SETTL',cr:10000,dr:0},{d:'2026-11-03',nar:'HDFC MDR CHGS',cr:0,dr:160}];
  const r=P.reconcile({channels:[ch],days:{'2026-11-02':days['2026-11-02']},bank,prof}).per[0].rows[0];assert.equal(r.shown,'Debited separately');assert.equal(r.ded,160);assert.equal(r.st,'Matched')});
t('gross credit, charges once a month',()=>{const bank=[{d:'2026-11-03',nar:'HDFC POS SETTL',cr:10000,dr:0},{d:'2026-11-04',nar:'HDFC POS SETTL',cr:10000,dr:0},{d:'2026-11-30',nar:'HDFC MERCHANT DISCOUNT NOV',cr:0,dr:320}];
  const R=P.reconcile({channels:[ch],days:{'2026-11-02':days['2026-11-02'],'2026-11-03':days['2026-11-03']},bank,prof}).per[0];assert.equal(R.rows[0].shown,'Debited monthly');assert.equal(R.months[0].st,'Matched');assert.equal(R.months[0].debited,320)});
t('too much deducted',()=>{const bank=[{d:'2026-11-03',nar:'HDFC POS SETTL',cr:9500,dr:0}];
  const r=P.reconcile({channels:[ch],days:{'2026-11-02':days['2026-11-02']},bank,prof}).per[0].rows[0];assert.equal(r.st,'Deduction too high')});
t('not received and in transit',()=>{const bank=[{d:'2026-11-03',nar:'HDFC POS SETTL',cr:9840,dr:0},{d:'2026-11-06',nar:'NEFT OTHER',cr:5,dr:0}];
  const R=P.reconcile({channels:[ch],days:{'2026-11-02':days['2026-11-02'],'2026-11-03':days['2026-11-03'],'2026-11-07':days['2026-11-07']},bank,prof}).per[0];assert.equal(R.rows[1].st,'Not received');assert.equal(R.rows[2].st,'In transit')});
t('UPI nil below 2000, 0.4% capped above, from 15 Oct 2026',()=>{const u=P.defaultChannel('PhonePe UPI');assert.equal(P.chargeOf('UPI',1500,u,prof,'2026-11-02').mdr,0);assert.equal(P.chargeOf('UPI',10000,u,prof,'2026-11-02').mdr,40);assert.equal(P.chargeOf('UPI',100000,u,prof,'2026-11-02').mdr,300);assert.equal(P.chargeOf('UPI',10000,u,prof,'2026-10-01').mdr,0);assert.equal(P.chargeOf('UPI',10000,u,{p2pm:true,upiFrom:'2026-10-15'},'2026-11-02').mdr,0);assert.equal(P.chargeOf('UPI',10000,u,{},'2026-11-02').mdr,0,'no start date: nil');assert.equal(P.chargeOf('UPI',10000,u,{upiFrom:'2026-10-15',upiFlat5:true},'2026-11-02').mdr,5);assert.equal(P.chargeOf('RuPay Credit UPI',10000,{...u,rates:{credit:1.8}},{},'2026-11-02').mdr,180)});
t('RuPay debit nil, debit capped',()=>{assert.equal(P.chargeOf('RuPay Debit',50000,ch,prof,'2026-11-02').mdr,0);assert.equal(P.chargeOf('Visa Debit',500000,ch,prof,'2026-11-02').mdr,1000);assert.equal(P.chargeOf('Visa Debit',10000,ch,{small:true},'2026-11-02').mdr,40)});
t('UPI first (same day), card T+1, each takes its own credit',()=>{const u={...P.defaultChannel('PhonePe UPI'),cycle:'T0'},c2={...P.defaultChannel('HDFC POS'),mix:{debit:100}};
  const D={'2026-11-02':{d:'2026-11-02',ch:{'PhonePe UPI':5000,'HDFC POS':5000},ref:{}}};
  const bank=[{d:'2026-11-02',nar:'PHONEPE UPI SETTL',cr:5000,dr:0},{d:'2026-11-03',nar:'HDFC POS SETTL',cr:4957.52,dr:0}];
  const R=P.reconcile({channels:[c2,u],days:D,bank,prof}).per;assert.equal(R[0].ch.name,'HDFC POS');assert.equal(R[0].rows[0].st,'Matched');assert.equal(R[0].rows[0].gotOn,'2026-11-03');assert.equal(R[1].rows[0].gotOn,'2026-11-02');assert.equal(R[1].rows[0].st,'Matched')});
t('card and UPI of one acquirer paid in one credit',()=>{const a={...P.defaultChannel('Paytm Card'),kind:'card',mix:{debit:100}},b={...P.defaultChannel('Paytm UPI'),kind:'upi'};
  const D={'2026-11-02':{d:'2026-11-02',ch:{'Paytm Card':6000,'Paytm UPI':4000},ref:{}}};
  const bank=[{d:'2026-11-03',nar:'PAYTM ONE97 SETTL',cr:9915,dr:0}];
  const R=P.reconcile({channels:[a,b],days:D,bank,prof}).per;assert.equal(R[0].rows[0].st,'Matched');assert.ok(R[1].rows[0].why.includes('one credit'));assert.equal(R2(R[0].rows[0].got+R[1].rows[0].got),9915)});
function R2(n){return Math.round(n*100)/100}
console.log(n,'pos tests passed');
t('bank-led: no POS ledger, card / UPI booked as cash is caught',()=>{
  const days={'2026-11-02':{d:'2026-11-02',sales:30000,cash:30000,credit:0,ch:{},ref:{}},'2026-11-03':{d:'2026-11-03',sales:20000,cash:20000,credit:0,ch:{},ref:{}}};
  const bank=[{d:'2026-11-03',nar:'MPOS SETTL HDFC BANK TID 1',cr:9800,dr:0},{d:'2026-11-03',nar:'PHONEPE UPI SETTLEMENT',cr:5000,dr:0},{d:'2026-11-04',nar:'CASH DEPOSIT',cr:15000,dr:0}];
  const R=P.bankLed({bank,days,prof:{},chNames:[]});assert.equal(R.BC.length,2);assert.equal(R.rows[0].st,'Card / UPI booked as cash');assert.equal(R.rows[1].st,'Agrees')});
t('bank-led: receipts more than the day\'s sales (unrecorded sales)',()=>{
  const days={'2026-11-02':{d:'2026-11-02',sales:5000,cash:5000,credit:0,ch:{},ref:{}}};
  const R=P.bankLed({bank:[{d:'2026-11-03',nar:'MPOS SETTL HDFC',cr:9800,dr:0}],days,prof:{},chNames:[]});assert.equal(R.rows[0].st,'More received than sold')});
t('bank-led: a POS ledger in the books that is wrong',()=>{
  const days={'2026-11-02':{d:'2026-11-02',sales:30000,cash:10000,credit:0,ch:{'Card Sales':20000},ref:{}}};
  const R=P.bankLed({bank:[{d:'2026-11-03',nar:'MPOS SETTL HDFC',cr:9800,dr:0}],days,prof:{},chNames:['Card Sales']});assert.equal(R.rows[0].st,'Card / UPI over-booked')});
t('bank-led: direct UPI payments (NPCI UPI/CR narration), aggregator RTGS and a NEFT from Paytm',()=>{
  const B=P.bankChannels([{d:'2026-11-02',nar:'UPI/CR/631234567890/RAMESH K/SBIN/ramesh@okaxis/Payment',cr:450,dr:0},{d:'2026-11-02',nar:'UPI/CR/631234567891/ANITA/HDFC/anita@ybl/',cr:1200,dr:0},
    {d:'2026-11-03',nar:'RTGS CR-UTIB0000000-RAZORPAY SOFTWARE PVT LTD-AXISCN0123',cr:620000,dr:0},{d:'2026-11-03',nar:'NEFT CR-UTIB0000000-ONE97 COMMUNICATIONS LTD-PAYTM SETTLEMENT',cr:15000,dr:0},{d:'2026-11-04',nar:'NEFT CR-SALARY ADVANCE RETURN',cr:5000,dr:0}]);
  const k=B.map(x=>x.key+':'+x.credits.length).sort().join(',');assert.equal(k,'direct|upi:2,paytm|mixed:1,razorpay|mixed:1');const d=B.find(x=>x.direct);assert.equal(d.cycle,'INST')});
t('UPI small merchant (P2PM) by month: no charge up to ₹1 lakh a month, charged after three months above it; capital-market rate',()=>{
  const S=P.smallMonths({'2026-11':80000,'2026-12':150000,'2027-01':150000,'2027-02':150000,'2027-03':150000,'2027-04':90000});
  assert.equal(S.has('2026-11'),true);assert.equal(S.has('2026-12'),true);assert.equal(S.has('2027-02'),true);assert.equal(S.has('2027-03'),false);assert.equal(S.has('2027-04'),false);
  const prof={upiFrom:'2026-11-01'};Object.defineProperty(prof,'_small',{value:S});
  assert.equal(P.upiCharge(5000,prof,'2026-11-10'),0);assert.equal(P.upiCharge(5000,prof,'2027-03-10'),20);
  assert.equal(P.upiCharge(5000,{upiFrom:'2026-11-01',p2pm:'small'},'2026-12-10'),0);assert.equal(P.upiCharge(100000,{upiFrom:'2026-11-01',upiCap:true},'2026-12-10'),20)});
