-- Players can delete their own account from the app (Account page > Delete your account).

-- Keep the staff audit trail when a player or round is deleted.
alter table public.audit_log drop constraint if exists audit_log_round_id_fkey;
alter table public.audit_log add constraint audit_log_round_id_fkey
  foreign key (round_id) references public.rounds (id) on delete set null;
alter table public.audit_log drop constraint if exists audit_log_player_id_fkey;
alter table public.audit_log add constraint audit_log_player_id_fkey
  foreign key (player_id) references public.players (id) on delete set null;

-- A round that replaced a deleted round keeps standing on its own.
alter table public.rounds drop constraint if exists rounds_replaces_round_fkey;
alter table public.rounds add constraint rounds_replaces_round_fkey
  foreign key (replaces_round) references public.rounds (id) on delete set null;

-- Players can remove their own scorecard photos (the app does this before deleting the account).
create policy "delete own scorecards" on storage.objects for delete to authenticated
  using (bucket_id = 'scorecards' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Deletes the caller's login; players and rounds cascade from auth.users.
create function public.delete_my_account() returns void
  language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
