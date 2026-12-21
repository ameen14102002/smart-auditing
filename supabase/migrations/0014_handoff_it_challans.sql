-- 21 Dec 2026 (owner: "1go should run on the background automatically and fetch data ... the captcha should redirect to the smart auditing"):
-- Get from 1Go also brings the income tax / advance tax challans of the client's PAN login (Payment History) as kind IT_CHALLANS.
alter table public.handoff_parts drop constraint if exists handoff_parts_kind_check;
alter table public.handoff_parts add constraint handoff_parts_kind_check
  check (kind in ('GSTR1','GSTR2B','GSTR3B','TDS_CHALLANS','IT_CHALLANS','TDS_OTHER','NOTE'));
