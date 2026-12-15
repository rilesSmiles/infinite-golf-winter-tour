revoke execute on function public.guard_member_status() from public, anon, authenticated;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;
-- board_rounds() stays public on purpose: it returns only display names and scores for the public boards.
