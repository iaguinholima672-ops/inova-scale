begin;

alter table public.inova_3d_jobs
  add column source text not null default 'meshy' check (source in ('meshy', 'manual'));

drop index public.inova_one_active_job;
create unique index inova_one_active_job on public.inova_3d_jobs (product_id)
where source = 'meshy' and status in ('enviando', 'em_andamento', 'verificar');

create or replace function public.inova_reserve_3d_job(target uuid, product uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare job_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(target::text, 3));
  if (select count(*) from public.inova_3d_jobs
      where store_id = target and source = 'meshy' and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Limite diário de gerações atingido';
  end if;
  insert into public.inova_3d_jobs(store_id, product_id)
  values (target, product) returning id into job_id;
  return job_id;
end;
$$;

create function public.inova_reserve_manual_model(target uuid, product uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare job_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(target::text, 5));
  if (select count(*) from public.inova_3d_jobs
      where store_id = target and source = 'manual' and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Limite diário de envios atingido' using errcode = 'P0001';
  end if;
  insert into public.inova_3d_jobs(store_id, product_id, source)
  values (target, product, 'manual') returning id into job_id;
  return job_id;
end;
$$;

revoke execute on function public.inova_reserve_manual_model(uuid, uuid) from public, anon, authenticated;
grant execute on function public.inova_reserve_manual_model(uuid, uuid) to service_role;

commit;
