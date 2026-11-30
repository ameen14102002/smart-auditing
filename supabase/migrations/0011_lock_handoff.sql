-- 30 Nov 2026: the 1Go hand-off (migrations 0004, 0006, 0010) is retired: Smart Auditing takes GST and TDS itself since 28 Nov 2026
-- and 1Go 1.93.1 calls none of these. The functions and the tables stay (history is kept); nobody can call the functions any more.
revoke execute on function public.handoff_create(uuid, text, jsonb, text) from public, anon, authenticated;
revoke execute on function public.handoff_fetch(uuid, text) from public, anon, authenticated;
revoke execute on function public.handoff_put(uuid, text, text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.handoff_finish(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.handoff_note(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.handoff_captcha(uuid, text, text, text, text, text, boolean) from public, anon, authenticated;
revoke execute on function public.handoff_captcha_take(uuid, text) from public, anon, authenticated;
revoke execute on function public.handoff_captcha_answer(uuid, text) from public, anon, authenticated;
