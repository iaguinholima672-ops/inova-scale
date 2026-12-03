begin;

create table public.inova_admin_audit (
  id bigint generated always as identity primary key,
  store_id uuid not null,
  store_name text not null,
  actor_id uuid,
  subject_id uuid,
  event text not null check (event in ('store_created','store_updated','store_published','store_unpublished','access_granted','access_revoked')),
  created_at timestamptz not null default now()
);

alter table public.inova_admin_audit enable row level security;
revoke all on public.inova_admin_audit from anon, authenticated;
grant select on public.inova_admin_audit to authenticated;
create policy inova_admin_audit_read on public.inova_admin_audit
  for select to authenticated using ((select public.inova_is_admin()));

create function public.inova_record_store_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  action text;
begin
  if tg_op = 'INSERT' then
    action := 'store_created';
  elsif new is not distinct from old then
    return new;
  elsif not old.active and new.active then
    action := 'store_published';
  elsif old.active and not new.active then
    action := 'store_unpublished';
  else
    action := 'store_updated';
  end if;

  insert into public.inova_admin_audit (store_id, store_name, actor_id, event)
  values (new.id, new.name, auth.uid(), action);
  return new;
end;
$$;

create function public.inova_record_access_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  affected public.inova_members;
  target_name text;
begin
  if tg_op = 'INSERT' then
    affected := new;
  else
    affected := old;
  end if;

  select name into target_name from public.inova_stores where id = affected.store_id;
  insert into public.inova_admin_audit (store_id, store_name, actor_id, subject_id, event)
  values (
    affected.store_id,
    coalesce(target_name, 'Loja removida'),
    auth.uid(),
    affected.user_id,
    case when tg_op = 'INSERT' then 'access_granted' else 'access_revoked' end
  );
  return affected;
end;
$$;

create trigger inova_log_store_activity
  after insert or update on public.inova_stores
  for each row execute function public.inova_record_store_activity();

create trigger inova_log_store_access
  after insert or delete on public.inova_members
  for each row execute function public.inova_record_access_activity();

revoke execute on function public.inova_record_store_activity(), public.inova_record_access_activity()
  from public, anon, authenticated;

create function public.inova_store_access(target uuid)
returns table (user_id uuid, email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.inova_is_admin() then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;

  return query
    select m.user_id, u.email::text
      from public.inova_members m
      join auth.users u on u.id = m.user_id
      where m.store_id = target
      order by u.email nulls last, m.user_id;
end;
$$;

revoke execute on function public.inova_store_access(uuid) from public, anon;
grant execute on function public.inova_store_access(uuid) to authenticated;

commit;
