-- 16 Dec 2026 (owner: "merge with 1go ... it will fetch data through 1go"): the 1Go hand-off is turned on again, next to the browser
-- extension and the portal helper. 1Go 2.13.1 takes the Smart Auditing link again. These are the grants of migrations 0004, 0006 and 0010
-- that 0011 took away. Every function checks the one-time token (or the signed-in workspace member) itself, as before.
grant execute on function public.handoff_create(uuid, text, jsonb, text) to authenticated;
grant execute on function public.handoff_fetch(uuid, text) to anon, authenticated;
grant execute on function public.handoff_put(uuid, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.handoff_finish(uuid, text, text, text) to anon, authenticated;
grant execute on function public.handoff_note(uuid, text, text) to anon, authenticated;
grant execute on function public.handoff_captcha(uuid, text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.handoff_captcha_take(uuid, text) to anon, authenticated;
grant execute on function public.handoff_captcha_answer(uuid, text) to authenticated;
