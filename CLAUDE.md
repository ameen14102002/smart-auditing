# Smart Auditing: working rules

Smart Auditing is the **branch app** of **1Go** (the home base). The two are linked:

- 1Go repository: `ameen14102002/company-software-suite` (Electron Windows app; Supabase project "1Go", `panlovvikswjxjkxzjcw`).
- This repository: `ameen14102002/smart-auditing` (web app on GitHub Pages; Supabase project "smart-auditing", `mkwwrkvsjafzxvlbfwla`).

**Owner's rule (23 Nov 2026):** a change in one app that touches the link between them must be made in **both** repositories in the
same piece of work. If you are working here and the change needs 1Go (its Smart Auditing tile, `app/smartaudit.js`, `src/main.js`
`saCall` / `onego:sa-bridge`, `src/auth.js`, the 1Go Supabase `my_access` / `app_users.audit`), attach `company-software-suite`
and change it too, then release 1Go (version bump; the owner publishes the release).

The links between the two apps:
- **GST and TDS data no longer come from 1Go** (owner, 28 Nov 2026: "i dont want this app to depend on the 1go"). Smart Auditing
  takes them itself with the **portal helper** in `gst-fetch/` (runs on the person's computer, 127.0.0.1:8790; packed as
  `portal-helper.zip` by the Pages workflow). Its portal steps, `gst-fetch/page.js`, are generated from 1Go's
  `src/portalpreload.js` (`npm run page` in gst-fetch): when 1Go's portal steps change, rebuild page.js here too. The person signs
  in on the portal with the CAPTCHA / OTP; GSTR-2B over 1000 documents is taken as JSON (all parts).
- **Portal logins (owner, 29 Nov 2026: "save the login credentials for the client gst and tds ... like 1go")**: client master ›
  Portal logins (`plogins.js`): GST, Income Tax (PAN), Income Tax (TAN) and TRACES. User IDs, PAN and TAN are on the client record;
  passwords go only to the portal helper on 127.0.0.1 (`gst-fetch/logins.js`), encrypted with Windows DPAPI as 1Go does, never to
  Supabase; the runner fills them only on the portal's own login page. Never store a password in the database or send it elsewhere.
- **Get from 1Go is back (owner, 16 Dec 2026: "merge with 1go ... it will fetch data through 1go")**: `onego-link.js` (the 23-27 Nov hand-off, restored as its
  own file: `onegoPanel` under the Fetch panel in recon.js, `hoStart` opens `onego://smart-auditing?h=..&t=..`, the portal CAPTCHA is typed here, files
  come in through `handoffs` / `handoff_parts`). Migration 0013_unlock_handoff.sql gives the grants of 0004 / 0006 / 0010 back (applied to the
  Smart Auditing project 16 Dec 2026); 1Go 2.13.1 turns its side on (`SA_FNS` in src/main.js, take() in app/smartaudit.js). It sits next to the
  extension and the helper, which still work; the passwords never leave 1Go. Keep migration 0011's note above for history only.
- **Get through 1Go in the background (owner, 21 Dec 2026: "it should not open 1go for the data ... 1go should run on the background
  automatically ... the captcha should redirect to the smart auditing")**: onego-link.js panel sits first on the Data tab ("Get everything
  missing through 1Go" = `hoStart(c,true)`); the request carries `pan`, `fy`, `skip` (return-months already here) and items ITAX / ADVTAX.
  The link goes through a hidden iframe. 1Go 2.19.0: `SA_FNS` filled again, a start by link stays hidden (`SA_HIDDEN`), `saDeliver` never
  brings the window forward, smartaudit.js `begin()` runs on the computer's own refreshed session (`__goSAWho`) without a Start click and
  shows 1Go only to sign in, to choose a client, or for a login with no saved password. PAN challans come as part kind `IT_CHALLANS`
  (migration 0014, applied 21 Dec 2026) into `d.itc`. The CAPTCHA box scrolls into view and the tab title says so; polling is 1.2 s while
  a CAPTCHA waits, and returns are taken in every 5 s.
- **Extension (owner, 29 Nov 2026: "go for extension")**: `extension/` is a Chrome / Edge extension that does the helper's work with
  nothing else to install (background.js is a port of gst-fetch/runner.js; page.js is copied from gst-fetch at publish). When it is in
  the browser, recon.js `helper()` sends every request to it (same paths); otherwise to the helper. Passwords in the extension are
  AES-GCM with a non-exportable browser key. Keep runner.js and background.js in step when the run changes.
  The old handoff tables and functions (migrations 0004, 0006, 0010) are no longer used by the app; since 30 Nov 2026 nobody can call
  them (0011_lock_handoff.sql) and 1Go 1.93.1 shows a note for an old link instead of running the hand-off.
- **Portal control (owner, 21 Dec 2026: "give the control of gst and other tds and income and advance tax fetching details with smooth
  and fast flow")**: recon.js `fetchPanel` is one panel for GST, TDS, income tax and advance tax: what is in for the year, "Fetch everything
  missing" (`fetchStart(true)`), and `req.skip` so return-months already in are not taken again. Items `ITAX` / `ADVTAX` add a phase `it`
  (Income Tax portal, PAN login, e-Pay Tax › Payment History) to runner.js and background.js; its challans go to `run.itch`, `/challans/:id`
  returns them as `it`, and they are kept as `d.itc` (never mixed with the TDS challans `d.chl`). page.js is told kind 'ittan' for that phase
  (same portal steps), so nothing generated from 1Go changed. taxctl.js (pure `itxPlan`, tests/taxctl.test.js) is the tab "Income &
  advance tax": instalments 15/45/75/100% (presumptive 100% by 15 March), old s.234C / 234B interest, Raise observation. Helper 2.2.0,
  extension 1.1.0: the person must take the new helper or extension for income tax and advance tax.
- **One sign-in and one client master**: edge function `supabase/functions/onego-bridge` (verify_jwt off; it checks the 1Go
  sign-in and `my_access`, including `audit`, on 1Go's server). Deploy it after any change.
- **Access**: only the 1Go owner and users the owner switched Smart Auditing on for (1Go › Users) see the tile or can use the bridge.

Ledger scrutiny (28 Nov 2026): audit type `ls` and procedure `ls` (ledger-engine.js pure engine, ledger.js screen and hooks);
the vouchers sit in their own collection `lsdata`; tests run up to the audit's ageing date (stAsOf). Law references follow the
Income-tax Act, 2025 from 1 Apr 2026 (TDS s.393; rates and limits unchanged), with the old 1961 sections named alongside.
Opening balances (28 Nov 2026): Sales vs receipts takes Tally ledger masters XML (opening bills / advances, BILLALLOCATIONS with
OPENINGBALANCE; Tally writes debits negative) as `settle.O`; settle-engine `openingPostings` adds them as entries on their bill dates.
Client logos (28 Nov 2026): `clogo.js`. Paste/drop an image on a client's page or master form; the app removes a plain background,
crops, drops stray bits, sizes it and puts it on a white (or, for a light logo, dark) tile, and saves one finished version on the
client record (`c.logo`: `img` transparent PNG for re-editing, `xl` the finished tile shown everywhere). `clogo(c,h)` draws it in the
app; `buildReport` puts the same tile on the Excel cover and every sheet's title bar (xlsxsa.js `sh.images`).
Look (28 Nov 2026, owner approved): "Navy" skin in `navy.css` / `navy.js`, with 1Go 1.68/1.69 as the reference but Smart Auditing's own
scene: a live canvas (ledger rows stream into a magnifier lens and leave as ticks) on sign-in, a still of it at the menu foot and the
dashboard band; glass sign-in card that remembers the last person; gold open-page bar, a colour per area, working-paper background.
The logo and the book-and-magnifier intro keep their sequence (navy only adds light). `?skin=classic` switches it off.
POS reconciliation (29 Nov 2026): procedure `pos` (pos-engine.js pure engine, pos.js screen and hooks; data in collection `posdata`).
Sales from the Tally Day Book (POS / card / UPI / wallet ledgers found by name) or a billing collection report; bank statement (or the
BRS one); optional acquirer MPR per channel. Each channel has its acquirer (rule book `ACQ` with each platform's published cycle),
cycle (instant / same day / T+1 / T+2), banking or all days, and how the bank shows charges: hidden in the net credit, written in the
narration, debited separately or monthly ("Find it out" reads each credit). Faster channels (UPI) are matched first; one credit for
several days, several credits for one day, and one credit for card + UPI of one acquirer are found. MDR: RuPay debit nil; debit caps
0.40% (≤₹20 lakh) / 0.90%; UPI 0.4% above ₹2,000 (cap ₹300; ₹5 for railways, telecom, insurance, fuel, utilities) only from the date
set in the profile: NPCI deferred the 15 Oct 2026 start on 13 Oct 2026 to a date to be notified. Small merchants (P2PM: UPI QR receipts up to ₹1 lakh a
month) pay nil and move to P2M after three consecutive months above it: prof.p2pm 'auto' (default) works it out per month from the UPI
received (pos-engine smallMonths), 'small' / 'p2m' force it; capital-market payments 0.02% capped ₹300 (prof.upiCap). Still no new
start date as of 1 Dec 2026. Tests: tests/pos.test.js.
Business from the books (29 Nov 2026): bizdocs.js. Every Day Book read (Programme, ledger scrutiny, POS, settlement) keeps the business
on the client (`c.bizP`; onboarded clients use `c.onboard.profile`); the industry is checked against behaviour (counter sales → retail,
interest earned / loans given → lender, consumption / production → manufacturing). Every new audit opens with "Documents
verification" steps for that business, the documents the books point to and the audit area; an older audit gets them in one click.
POS without a billing report (29 Nov 2026): most clients give only the Tally sales and the bank statement (a day-wise mode report comes
only from billing software such as GOFRUGAL / iCube), and Tally may have no POS ledger or a wrong one. pos-engine `bankLed` finds the
settlement credits in the bank by narration (`bankChannels`: acquirer + card / UPI), takes each back to the sale days it pays for
(reverse of the cycle), grosses it up by the allowed charges and sets it against the books of those days: total, cash, sales to a
bank ledger and any POS ledgers. Results: agrees, card / UPI booked as cash, more received than sold, card / UPI under- / over-booked,
not received. Narrations (research 29 Nov 2026): NPCI UPI Circular 43 "UPI/CR/<ref>/<payer>/<bank>/<vpa>" = a payment straight into the
account (its own channel, same day); aggregators pay by NEFT from a nodal / escrow account and big batches by RTGS (Razorpay Smart
Settlements above ₹5 lakh), naming themselves; the aggregator named wins over the bank that carried it (AXISCN / UTIB codes). MPR
payouts are matched by UTR first, then exact net amount within two days, then the day's total. It runs whenever a bank statement is there (the whole check without POS ledgers; a check of them otherwise).
Report workbook (29 Nov 2026, owner: "professional ... not like AI"): iareport.js (template) on xlpro.js (writer: composed styles,
header / footer, print titles, links, lists, document properties). Structure per IIA Practice Guide "Audit Reports" and ICAI SIA 370:
Cover with document control and distribution, Contents, 1 Executive summary, 2 Scope and approach, 3 Detailed observations (IA- raised,
DA- from data analysis), 4 Management action plan, 5 working papers WPn with schedules WPn.m, Annexures A–D. House style (owner: "use colour"): navy title bands with a gold rule,
navy table heads, light-blue section bands, rating tiles and red / amber / green observation heads, coloured tabs, Calibri Light headings, totals with SUM formulas and a double rule, A4, "Strictly private and confidential".
`buildReport` now returns this workbook (SA_XLSX.book hands it to IAX.book). Check it in LibreOffice's PDF render, not a mock-up.
Standards and law references (research 30 Nov 2026): SIAs follow ICAI's February 2026 compendium, applicable from 1 Apr 2026
(recommendatory until made mandatory): 110 Basic Principles, 120 Terms of Engagement, 130 Managing the IA Function, 140 Internal Controls,
150 Risk Management, 160 Compliance with Laws, 210 Knowledge of the Entity, 220 Planning, 230 Evidence (sampling, analytics), 240 Use of
Tools, 250 Documentation, 260 Review and Supervision, 270 Experts, 280 Irregularities and Fraud, 290 Communication with Management /
TCG, 310 Presentation and Communication of the IA Report, 320 Assurance Reports, 330 Special Purpose Reports; QSIA 1 and 2. The old
numbers (SIA 320 evidence, 330 documentation, 350 review, 370 reporting, 390 follow-up, 5 / 6 / 11 / 120 / 150) were mapped by subject.
TDS forms from tax year 2026-27 (Income-tax Rules 2026): 24Q→138, 26Q→140, 27Q→144, 27EQ→143, 16→130, 16A→131, 26AS→168, 13→128.
GST from 1 Nov 2026 (Notification 03/2026-CT, Finance Act 2026 ss.153–155): post-supply discounts via s.34 credit note with the
recipient's ITC reversal, no prior agreement / invoice linking; 90% provisional refunds (s.54).
SIA file (30 Nov 2026, owner: "research and update a major thing"): siafile.js, audit tab "SIA file". SIA 120 engagement letter (ten
components per SIA 120 Annexure 3, drafted from client + audit, printed for signature; signed before work began, report due 30 days
after fieldwork); SIA 210 entity memo prefilled from c.bizP; SIA 240 tool register from the programme (inputs, result, anomalies raised
or explained) plus data checks (bank running balance, vouchers balance, date range); SIA 280 red flags + risk factors + conclusion;
SIA 290 communication log; SIA 270 / 320 / 330 flags. `siaConformance(a,c)` works out every SIA's status from the file (auditor may
override with a reason; stored a.sia). Report: Annexure E (conformance, terms, communications, fraud) and F (tools and data).
Data integrity and irregularity tests (30 Nov 2026): dataint-engine.js (pure, tests/dataint.test.js) on the ledger-scrutiny Day Book:
voucher-number gaps per series (counter = the digit run that changes; cancelled numbers from parse skipped.nos left out), duplicate
numbers and same payment twice, back-dated entries by Tally MASTERID (parse now keeps meta {mid, aid, by} as V[i][5]), Benford first
digit (Nigrini MAD 0.006 / 0.012 / 0.015; needs 300+ amounts), cash payments of ₹9,000–10,000 (s.36 ITA 2025), round sums, Sundays,
just under ₹50k / 1 / 2 / 5 lakh. Changes after entry (audit trail): parse keeps ALTEREDBY as V[i][5].ab; `edits(V)` finds vouchers whose ALTERID is above that of
vouchers created after them (changed later), how late (after entries dated up to …; a closed month when that is a later month), and
sweeps of 5+ of one type with consecutive ALTERIDs (renumbering / bulk change) kept apart; for companies it points to TallyPrime Edit Log
(Companies (Accounts) Rules r.3(1)). Who entered what (SIA 140): `users(V)` from ENTEREDBY: entries per user, one user passing both the bill and
its payment or the sale and its collection for one party (party = credit side of a bill, debit side of a payment), one person entering
≥95%, and payments / journals by occasional users (≤20 entries, <2%). Reversals (SIA 280 cut-off): `reversals(V)`: an entry undone by a later one
(same ledgers and amounts, opposite sides) or a sale cancelled by a credit note / sales return to the same party for the same amount,
within 45 days; flagged when entered in a month's last 7 days and undone the next month (year end: March → April). Payees (SIA 280): `payees(V)`: suppliers paid ≥₹50,000 with no bill
booked in the period, and one-off parties (≤3 entries) billed and paid ≥₹1 lakh within 3 days; customers and expense / tax / salary /
loan ledgers (NOTPARTY) left out. Shown as SIA 240 data checks with details; findings feed SIA 280 red flags and Annexure F.
Each data check with findings has "Raise observation" (siafile `raiseFromCheck`: title, criteria, effect, recommendation from `DOBS` by
check key, condition from its findings; observation carries `dck`) or a "why not raised" note (a.sia.dexpl); SIA 240 stays part-met
while a check's findings are neither raised nor explained.
Personal data protection (research 30 Nov 2026): audit type `dpdp` "Personal data protection (DPDP Act)" (logic.js TEMPLATES, 15 steps with
DPDP Act 2023 sections and DPDP Rules 2025 rules: data map, lawful ground, r.3 notice, withdrawal, s.9 / r.10 children, s.8(5) / r.6
safeguards, one-year logs, s.8(6) / r.7 breach within 72 hours (CERT-In 6 hours), s.8(2) processors, s.8(7) / r.8 erasure, contact and
grievances, rights ss.11–14, s.16 transfers, s.10 SDF); applicability "DPDP Act: personal data protection" (yes with employees or
individual customers, else check) and a roadmap item "DPDP readiness review before 13 May 2027"; UNI scope, quality.js risks and bizdocs
documents. Dates: Rules notified 13 Nov 2025; Consent Manager rule from 13 Nov 2026; every other duty from 13 May 2027 (MeitY consulted on
shortening it in Jan 2026; no change notified as of late Oct 2026). Update the dates here and in logic.js if MeitY notifies a change.
Labour codes (research 30 Nov 2026): the four codes in force from 21 Nov 2025 (Central Rules notified 8 May 2026; many state rules still
draft). Payroll verification (more.js payCheck) flags 'Wages under the Code': basic + DA under half of gross, the excess allowances
counted as wages (Code on Wages s.2(y)) and the PF difference up to the ₹15,000 ceiling. HR & payroll checklist adds: the 50% wage rule,
wages by the 7th (s.17), full and final within two working days (s.17(2)), appointment letters (OSH Code s.6), fixed-term gratuity after
one year (Code on Social Security s.53).
E-invoicing (research 30 Nov 2026): parse keeps PARTYGSTIN and TallyPrime's IRN / IRNACKNO / IRNACKDATE / IRNCANCELLED in V[i][5] (gst, irn,
ira, irc; ackDay reads Tally and IRP date forms). dataint `einvoice(V,{aato})` (aato = c.turnover in crore): B2B sales / notes without an IRN
where e-invoicing applies (> ₹5 crore), IRN more than 30 days after the invoice (IRP refuses at ₹10 crore+ since 1 Apr 2025), acknowledged
before the invoice date (date changed after the IRN), cancelled IRN with the voucher standing; and expenses needing reverse-charge
self-invoices with an IRN from 1 Jan 2027 (Notification 04/2026-CT: RCMDOM unregistered suppliers, RCMIMP imported services; r.47A 30 days).
SIA file check "Day Book: e-invoicing" (DOBS key e-invoicing).
Bank statement analytics (30 Nov 2026): dataint `bankScan(rows)` on BRS accounts (else the POS bank): cheques / NACH / ECS returned both ways
(ours = credit back after our debit: NI Act s.138), return charges, cash deposits ₹45,000–49,999 or split in a day to ₹50,000+ (PAN limit),
cash withdrawn per FY above ₹1 crore (TDS by the bank, ITA 2025 s.393(3), old 194N), overdrawn days, penal / minimum-balance charges, and
₹1 lakh+ out and back within 7 days sharing a name (round tripping). SIA file check "Bank statement: transactions worth a look" (irr: true,
so it counts as an irregularity test, not a failed data check).
Related parties (1 Dec 2026): client master "Related parties" (c.rpl, one per line). dataint `related(V,{names})` seeds names from it and
from capital / current / drawings / director / partner / proprietor / loan-from / remuneration ledgers; lists other party ledgers that
carry a seed's full name (strong) or a seed's surname / group-firm name, with sales, purchases, paid, received, other. SIA file check
"Day Book: related parties" (warn only; DOBS key related-parties: s.188, ss.185/186, AS 18 / Ind AS 24).
Studio look (14 Dec 2026, owner: "everything each and everything should be rebuilt throughout the website ... you have full rights"): `studio.css`
is now the default skin (`data-skin="studio"`, set early in index.html; navy.js defaults to it and stays inert). It only re-skins: it overrides the
styles.css tokens and restyles classes (sign-in hero, glass rail, one large frosted sheet for #main, serif headings, Plus Jakarta Sans text, JetBrains
Mono figures), with no markup or logic changes. `?skin=navy` brings back the 28 Nov look and `?skin=classic` the original; the choice is remembered.
`studio.css` must stay in the Pages workflow's `cp` list. `demo.html` is the scroll-animated preview of the same look (all its CSS is under `.pv2`).

Report house style (14 Dec 2026, owner: "humankind style, not AI default ... with the client logo"): iareport.js is now a plain ruled working-paper look (warm ink, one brick rule colour 7A3E2F, Cambria headings, paper-tinted ruled table heads, muted red / amber / green only for ratings and status). The CLIENT's logo (clogoPng) sits top-left on the cover and every sheet, not Smart Auditing's. `reportDoc` (ui.js) uses the same style with A4 @page and a "PDF" button (ACT.openPdf: opens the report and the browser's Save as PDF). `xlsxSave` (export.js) now keeps one writer per file, shows the real error in the toast and shortens file names; report-xlsx.js passes `__ia` (document properties) through.
Client Excel (14 Dec 2026, owner chose "Indian CA-firm working paper", then asked for charts): `buildClient` (iareport.js, ACT.xClient) is Excel's own look
(Calibri 11, gridlines on, ruled cells; Excel's own palette: blue 4472C4 table heads with white text, pale-blue totals, Excel Good / Neutral / Bad fills on Risk; charts at the top of Summary). Sheets: Cover, Summary, Observations,
Procedures, Checklist, Notes. Observations is the register (Sr. No., Area, Observation, Criteria, Cause, Effect / Risk involved, Risk, Amount involved (Rs.),
Recommendation, Management Reply, Agree / Disagree, Responsibility, Time line, Status, Date of compliance, Delay (days) = formula, Auditor's Remarks).
Summary: headline figures, six native charts (risk, area x risk, amount by risk, status, pending / closed by person, pending by Time line) then tables A risk, B area, C status, D person responsible, E Time line, F key observations (live links to Observations), G areas with no exceptions, all COUNTIFS / SUMIFS on Observations. Default look is 'b' Ledger green (owner, 15 Dec 2026); 'a' Office blue and 'c' Maroon letterhead via window.CLIENT_LOOK or opt.look. Client logo top-left. MINIFS must be written `_xlfn.MINIFS`.
