# Smart Auditing

An internal audit workbench for Indian CA firms and in-house audit teams. It runs in the browser, keeps data and evidence in Supabase, and is deployed to GitHub Pages.

**Live app:** https://ameen14102002.github.io/smart-auditing/

## How the work flows

**Client master → what applies → roadmap → audit → evidence → findings → report**

**Audit types by area.** Finance & accounts (Finance & accounts; Cash & bank), Business cycles (Sales & receivables; Purchase & payables; Production & operations), Assets & inventory (Inventory & stores; Fixed assets), People (HR & payroll), Tax & compliance (Statutory compliance), Governance, IT & risk (Governance & related parties; IT audit) and Sector-specific (Lending / RBIA; Broker / DP). Each shows what it covers and its procedures (Audits → Audit types). Each client's **Audit plan** tab lists the audits that apply, why, how often, and the audits started.

**Audit programme in every audit.** Vouching and the GST reconciliations are mandatory; each audit type adds its own procedures; TDS vs books is optional. A procedure that does not apply can be marked N/A with a reason (not vouching or GST). The audit cannot be Reported until the programme is done. Procedures and their standard references:
- **Bank reconciliation (BRS)** (Cash & bank): bank statement vs bank book, matched by amount, cheque / ref and date; cheques not presented (stale over 3 months), deposits not credited, bank-only entries, items cleared in the next statement; the BRS in the standard format.
- **Physical cash verification** (Cash & bank): count by denomination, IOUs, cash book balance, certificate in the report.
- **Debtors / Creditors (CRS)** (Sales / Purchase): balances, FIFO ageing, statement-of-account reconciliation, balance confirmation letters (selected by materiality), MSME dues over 45 days.
- **Physical stock verification** (Inventory) and **fixed assets physical verification** (Fixed assets): key items plus a seeded random sample; shortages, excess, condition; assets not found / not in use / not tagged.
- **Statutory compliance (due dates)** (Statutory compliance; HR & payroll): GST, TDS / TCS, PF, ESI, advance tax, annual returns and company filings from the client master; TDS deposit dates filled from the challans.
- **Analytical review** (Finance & accounts): month-wise sales, purchases and GST with unusual months flagged for explanation.

**Monthly internal audit.** Vouching and GST & TDS compliance are audit topics of their own, mandatory every month. Each audit type lists its real audit procedures (the checklist) and the tools it uses. New audits default to last month.

**Roadmap: quarter, half-year or year.** Generate asks which period. Work is split by month, most important first: planning, opening balances, a statutory dues health-check and catch-up in the first month; vouching, GST & TDS, cash & bank and due dates every month; focus areas by risk score (high first and again each quarter, medium twice, low once, at most two a month); calendar work in its month (half-year confirmations, tax audit readiness, GSTR-9, company filings, year-end verification).

**Follow-up (SIA 310).** Each client's Action taken tab tracks open findings, days past the agreed date, high-risk items to escalate, repeat findings (the same issue raised before), and closure verified by risk (re-test, documentary proof or management confirmation). The Monthly report tab builds one report for management: audits of the month, procedures, findings, open earlier findings and compliance exceptions.

**Data tests** also include Benford's law (first digits) and bills split just under approval limits.

**Visits, observation reports and the month-end report.** Each client's *Visits & reports* tab: record each visit as it is made (date, time, team, client staff met, audits worked on, work done, pending points). Findings raised from a visit, or on its day, belong to it, and each visit gives its own **observation report** (four visits, four reports; six visits, six). At the end of the month the **internal audit report** is built from them by itself: summary and key observations, the visits and their observations, observations by area, the audits and procedures, earlier findings still open and compliance exceptions. Home lists last month's reports that are ready.

**Quality and follow-through.**
- **Risk and control matrix:** every checklist step shows the risk it addresses and whether it is preventive or detective; each is tested for design (effective / weak) and operation. RCM view, CSV, and Annexure G in the report.
- **Reviewer notes (SIA 350):** on any step, procedure or the whole audit, with replies; the reviewer cannot sign and the audit cannot be reported while a note is open.
- **Draft findings to management (SIA 360):** the Findings tab creates a 30-day link (online version); management opens it without an account, gives response, owner and target date for each finding, and the auditor puts the answers into the findings in one click (`mgmt_links`, migration 0009).
- **Reminders:** the Action taken tab lists actions due within a week or past due, with a ready email.
- **Home:** every client's last-month audits, procedures done, open and past-due findings, escalations, overdue statutory items and open review notes.

**More procedures.**
- **Payroll verification (HR & payroll):** salary register per month: shared bank account / PAN / UAN (possible ghost employees), missing KYC, PF at 12% of PF wages (₹15,000 ceiling), ESI at 0.75% of gross up to ₹21,000, net pay, pay after leaving, totals vs PF / ESI / TDS challans and the bank transfer, joiners, leavers and pay changes over 20%.
- **Form 26AS vs books (GST & TDS, optional):** the TRACES text file (or CSV / Excel) against TDS receivable in the books, deductor by deductor.
- **GST filing dates:** paste the lines of the portal's Track Return Status / View Filed Returns into the due-date tracker.
- **BRS month by month:** keep each month's reconciliation.

**Import the books once.** The Programme tab takes one Tally Day Book: it feeds vouching, GST & TDS, the bank ledgers (BRS), the debtors and creditors and the analytical review. Annexure F of the report holds the programme and each procedure's result.

1. **Client master.** Enter the entity type, group position, nature of business, regulator, cost-records sector and last year's figures. As you type, the app shows which audits, laws and returns apply, each with its reason and legal basis:
   - **Company law:** internal audit (s.138), CARO 2020, internal financial controls reporting, secretarial audit, Audit Committee, vigil mechanism, CSR, Ind AS, cost records and cost audit, audit trail.
   - **Other entities:** LLP audit, and audit under trust or society law.
   - **Income tax:** tax audit (Income-tax Act 2025 s.63) and transfer pricing.
   - **GST:** returns, GSTR-9 and GSTR-9C.
   - **Labour:** EPF and ESI.
   - **Regulators:** RBI, SEBI and IRDAI rules.
2. **Risk register.** Built from what applies, scored as inherent risk × control risk. The score sets how often each process is audited: every quarter, every half-year or once a year.
3. **Roadmap.** A quarterly year plan (Indian FY, Apr–Mar):
   - **Two ways to set it up:** generate it from the client master, or upload your own plan as Excel or CSV with columns Area, Activity, Quarter, Owner and Checks.
   - **Coverage check:** lists every applicable requirement that no roadmap item covers.
   - **Ticking off:** an item counts as done when its audit is reported or closed.
4. **Audit workspace.** A stage stepper (Planned → Fieldwork → Review → Reported → Closed) and these tabs:
   - **Checklist:** for each check, mark Satisfactory, Exception or N/A, write working notes and attach evidence.
   - **Mandatory procedures card:** vouching and the four GST reconciliations are required in every audit (TDS vs books is optional, only where the client deducts TDS). The audit cannot be moved to Reported or Closed until both are done.
   - **Data tests:** upload a ledger as Excel or CSV. It is tested for duplicates, round sums, Sunday entries, cash above ₹10,000 and the top 1% by value, and the ledger is kept as evidence.
   - **Vouching:** see below (SIA 320 evidence, SIA 5 sampling).
   - **GST & TDS:** see below (SIA 150 compliance with laws).
   - **Evidence:** drag-and-drop files. Each file is fingerprinted with SHA-256, and spreadsheets get a summary of their sheets, rows and headers.
   - **Findings:** condition, criteria, cause, effect, rating, action plan and linked evidence.
   - **Sign-off:** preparer and reviewer (SIA 350).
   - **Report:** see below.
5. **Report.** Built in the SIA 310 structure:
   - Cover details and executive summary.
   - Scope, with the regulatory context for that process.
   - Approach.
   - Results of testing, with evidence references (E1, E2…).
   - Detailed findings.
   - Status of previous findings.
   - **Annexure A:** evidence index with SHA-256 fingerprints.
   - **Annexure B:** spreadsheet evidence.
   - **Annexure C:** data tests.
   - **Annexure D:** vouching (says "Not completed" if it is not done).
   - **Annexure E:** GST and TDS reconciliations, with the auditor's conclusion on each.

   Download the report as an HTML file (opens in Word), or as a ZIP with every evidence file and an index CSV.

**Vouching (an audit procedure; same method for every client):** done in the audit's Vouching tab; the data is shared by the client's audits of the same financial year.
- **Import:** a Tally Day Book XML (UTF-16 or UTF-8), or a voucher or GST register as CSV/Excel from any software.
- **Classify:** each voucher becomes a purchase, sales, purchase return (debit note), sales return (credit note), payment, receipt or journal.
- **Analyse each type:** value bands; local (CGST + SGST), interstate (IGST) and non-GST; parties without GSTIN; top parties; monthly pattern.
- **Standard sampling method:**
  - **Key items:** every voucher at or above the tolerable error (default 5% of value) is vouched in full.
  - **Monetary unit sample of the rest:** size = remaining value × confidence factor (80% 1.61 · 90% 2.31 · 95% 3.0) ÷ tolerable error.
  - **Risk picks:** round sums, Sundays, period-end cut-off, interstate, non-GST and unregistered parties.
  - **Other methods:** random, systematic and stratified are also available.
  - **Repeatable:** the same data and seed always give the same sample.
- **Worksheet:** each sampled voucher has a checklist for its type, a result, a misstatement amount, a note and evidence. Errors are projected to the population and compared with the tolerable error; exceptions can be raised as findings, and the results appear in the audit report as Annexure D.

**GST & TDS reconciliations (an audit procedure):** done in the audit's GST & TDS tab.
- **Books:** Tally Day Book XML (sales, purchases, credit / debit notes and TDS ledgers), or CSV / Excel registers.
- **Portal files:** GSTR-1 JSON or ZIP, GSTR-2B Excel or JSON, GSTR-3B JSON (or the summary template), TDS challan list. Or **Get from 1Go** (team version): 1Go downloads them from the portals on your computer and sends them here; the matching is done only in Smart Auditing.
- **The five reconciliations:** GSTR-1 vs sales books, GSTR-2B vs purchase books (invoice by invoice: only in books, only in the return, value differs, GSTIN differs, different month, ITC not available), GSTR-3B vs GSTR-1, GSTR-3B vs GSTR-2B, and TDS vs books (due dates, carried-forward shortfall, interest estimate, challans not in the books).
- **Each one:** month-wise table, CSV, "Raise finding" (linked to the audit), and the auditor's conclusion and notes.
- **Get from 1Go:** a one-time request (token kept only as its SHA-256, valid 2 hours) and an `onego://smart-auditing` link; needs 1Go 1.66.0 or later.

**Team workspaces:** you sign in with email and password, create a workspace, and colleagues join with its join code. Postgres row-level security and Storage policies make each workspace's records and files visible only to its members.

Thresholds are as of November 2026. The applicability results are a planning guide, not legal advice.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | Design system and layout |
| `logic.js` | Data, storage, sign-in, applicability rules, roadmap, data tests, evidence storage |
| `ui.js` | Views, routing (URL hash), events, report builder |
| `vouching.js` | Voucher import (Tally XML, CSV, Excel), analysis, sampling, vouching worksheet |
| `rectify.js` | The rectification loop: materiality (SIA 320), journal-entry testing (SIA 280), findings hub, finding quality gate (SIA 310), closure enforcement (SIA 310), escalation + Audit Committee pack, confirmation tracker, plan approval, report lock with versions |
| `tests/rectify.test.js` | Unit tests for the rectification core (`npm test`, no dependencies) |
| `supabase/migrations/` | Database schema, access rules, evidence bucket and policies |
| `.github/workflows/pages.yml` | Deploys the site to GitHub Pages on every push to `main` |
| `.github/workflows/test.yml` | Syntax-checks every JS file and runs the unit tests on every push / PR |

Libraries loaded from CDNs: `@supabase/supabase-js` 2.45.4 (jsDelivr). SheetJS 0.18.5 (Excel reading) and JSZip 3.10.1 (evidence ZIP) are loaded from cdnjs only when needed.

## Configuration

The Supabase URL and publishable key are set in the `SB` constant in `logic.js`. The publishable key is meant to be public; access is controlled by the policies in `supabase/migrations/`.

The Supabase dashboard needs these settings under **Authentication → URL Configuration**:

- **Site URL:** `https://ameen14102002.github.io/smart-auditing/`
- **Redirect URLs:** add the same address.

## Run locally

Serve the folder with any static server (for example `python3 -m http.server`) and open `index.html`. Without Supabase available, the app runs in preview mode, where data stays in the browser tab.

## Sales vs receipts · Purchases vs payments (bill settlement and ageing)
From the Tally Day Book XML (with bill-wise details), every sale is matched to its receipts and every purchase to its payments, per party:
1. **Bill reference**: New Ref → Agst Ref, and bills adjusted against an Advance.
2. **Party and amount** (not closed by bills in Tally): one to one, one receipt for several bills in a row, or one bill paid in parts.
3. **On account**: what is left, oldest bill first.

Books are often not adjusted bill-wise, so three figures are kept apart per party: **pending as per Tally** (bill-wise), **settled but not closed in Tally**
(matched by party and amount or on account: not a real outstanding, only to be adjusted in the books; listed in the sheet "To close in Tally"), and the
**real outstanding**. The ageing can be seen both ways: real ageing (after matching) and ageing as per Tally.

Each line shows how it was booked in Tally (New Ref, Agst Ref, Advance, On account, or no bill details). The ageing is built from this matching:
open bills by bill date; advances and on-account amounts not adjusted, by their own date, as credits. The Debtors and Creditors ageing uses the same figures.
Findings with one-click observations: share not closed bill-wise, over-settled bills, receipts or payments possibly posted to the wrong party,
advances over 90 days, bills open over 180 days, settlement after the credit period (MSME 45 days), opening bills, parties on both sides.

## Excel exports for review
- **Each procedure**: an Excel button on the procedure (every table, amounts as numbers).
- **One audit**: "Export the audit to Excel" on the Programme tab, or "Excel of this audit" on the Report tab: programme, checklist, every procedure, the sales and purchase settlement and the observations.
- **Several audits, or everything so far**: Reports › Audit report in Excel (tick the audits), or the client's month › Month report in Excel. Sheets: Audit report (opinion, summary by audit, key observations), Process and results, Checklist, Observations (with management responses), For discussion (columns for management's view and the decision), and the settlement sheets: ageing, bill vs receipt / payment with days and how each was booked, findings.
- The automatic internal audit report (HTML / Word, with evidence) is unchanged.

## GST matching: 1Go's engine
GSTR-2B vs purchases and GSTR-1 vs sales are matched by 1Go's own engine (`gstengine.js`, copied unchanged from 1Go `app/recon2b.js`),
so both apps reconcile alike: supplier's bill number from Tally's Reference (not the voucher number), numbers written differently
(core of the number), bills with no GSTIN in the books (by name, date and tax), GSTIN typos, debit notes against the suppliers' credit
notes, and a tax statement A − B = D − E that closes to 0. 1Go's checks (previous-year bills, reverse charge, ITC not available,
duplicates, odd rates, wrong state, possible pairs) are listed under "What to do". When 1Go's engine changes, copy it again.

## Excel
Every Excel is a styled .xlsx written by 1Go's writer (`xlsxsa.js`, offline). The audit's Excel is its internal audit report:
a report sheet (engagement, opinion, summary by audit, key observations, sign-off), process and results, checklist, observations,
points for discussion (yellow cells for management's view and the decision), the evidence annex, and each procedure's working.

## Sales vs receipts on real Day Books (settle-engine.js)
Proven on a real Tally Day Book (393 MB, UTF-16, 5,549 vouchers): every open bill agrees with Tally's own bill-wise outstanding
(179 of 179 sales bill names, 24 of 24 purchase) and every party ties back to the books. It reads in about 2.4 seconds in the browser.
Orders and delivery notes (which repeat the invoice) are left out; receipts and payments are known by their bank or cash ledger,
whatever the voucher type is called; bill numbers are compared on their core (AXE/26-27/0001 = AXE/2627/0001); bill numbers and party
names are read from narrations; a bill can be closed by a receipt together with a discount note, TDS or a journal; small differences
(bank charges) are shown; invoices booked against another bill's number, and receipts booked to another ledger, are reported.

## The Excel report (report-xlsx.js)
Cover and contents · Summary (opinion, a traffic light for every procedure, what to fix first) · How to read (colours, words used) ·
one sheet per procedure (what we checked in plain words, result at a glance, problems, observations, evidence, conclusion) with its
colour-coded detail sheets · Findings register · Observations · For discussion (yellow cells for management) · Documents used ·
Evidence annex. Indian number format, banded rows, print-ready (landscape, fit to width, page numbers).

## Get from 1Go (migration 0010)
1Go writes its progress to the request (handoff_note) and sends each return as soon as it is downloaded; Smart Auditing takes them in
as they arrive. A working request stays alive (an hour after the last sign of life, up to 12 hours): before, a run of several GSTR-1
JSON months outlived the 2-hour request and Smart Auditing waited on "working". Needs 1Go 1.67.7.

## The rectification loop: Find → Prove → Discuss → Fix → Re-test

Every exception from every procedure lands in the **Findings hub** (top of each audit's Programme tab), with its amount assessed against **materiality** (overall / performance / trivial, SIA 320, suggested from the client master and overridable per client). One click raises a draft finding.

- **Prove (SIA 310):** the finding quality gate blocks sending a finding to management until title, condition, criteria, cause, effect, recommendation, owner and target date are all filled. The gate panel on each observation shows what is missing.
- **Journal-entry testing (SIA 280):** in the Data tests tab, upload the journal export — period-end cut-off, round sums, entries at or above overall materiality, Sundays, adjustment / suspense narrations and duplicates are flagged, each with one-click findings.
- **Discuss (SIA 360):** the management link now refuses incomplete findings; responses flow back into the observations.
- **Fix:** Action taken tracks owner and agreed date; the Home page escalates high-risk findings over 30 days late and repeat findings to the **Audit Committee**, with a one-click **Audit Committee pack** (scope, materiality, opinion with stated criteria, key findings, overdue actions, compliance exceptions).
- **Re-test (SIA 310):** high-risk findings cannot close without evidence attached and a re-test note; the Action taken tab lists every closure gap.
- **Discipline:** reviewer sign-off is required before an audit can be Reported; reporting or closing keeps a version snapshot (restorable, history preserved); confirmations are tracked per party; the audit plan approval and independence are recorded per client.

Run the tests with `npm test` (Node 18+, no dependencies). CI (`.github/workflows/test.yml`) syntax-checks all JS and runs them on every push.
