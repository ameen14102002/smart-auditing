-- Ledger scrutiny vouchers (lsdata) and POS reconciliation data (posdata) are kept in records of their own.
-- They were missing from the allowed collections, so their saves were refused and the next refresh cleared them from the screen.
alter table public.records drop constraint records_col_check;
alter table public.records add constraint records_col_check check (col = any (array['clients','audits','observations','evidence','vouching','recons','procs','lsdata','posdata']));
