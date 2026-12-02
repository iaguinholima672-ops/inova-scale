begin;

create table public.inova_stores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  name text not null check (char_length(name) between 1 and 100),
  subtitle text not null default '',
  location text not null default '',
  hours text not null default '',
  active boolean not null default true
);

create table public.inova_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.inova_members (
  store_id uuid references public.inova_stores(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  primary key (store_id, user_id)
);

create table public.inova_products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.inova_stores(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text not null default '',
  category text not null check (char_length(category) between 1 and 80),
  price_cents integer not null check (price_cents between 1 and 10000000),
  image_path text,
  available boolean not null default true,
  unique (store_id, id)
);

create table public.inova_orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.inova_stores(id),
  request_id uuid not null,
  customer text not null check (char_length(customer) between 2 and 100),
  status text not null default 'recebido' check (status in ('recebido','preparando','concluido','cancelado')),
  total_cents bigint not null check (total_cents > 0),
  items jsonb not null,
  created_at timestamptz not null default now(),
  unique (store_id, request_id)
);

create table public.inova_3d_jobs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  product_id uuid not null,
  provider_id text,
  status text not null default 'enviando' check (status in ('enviando','em_andamento','concluido','falhou','verificar')),
  model_url text,
  created_at timestamptz not null default now(),
  foreign key (store_id, product_id) references public.inova_products(store_id, id) on delete cascade
);

create unique index inova_one_active_job on public.inova_3d_jobs (product_id)
where status in ('enviando', 'em_andamento', 'verificar');

create index inova_members_user on public.inova_members (user_id);
create index inova_orders_store on public.inova_orders (store_id, created_at desc);
create index inova_jobs_store on public.inova_3d_jobs (store_id, created_at desc);

alter table public.inova_admins enable row level security;
alter table public.inova_stores enable row level security;
alter table public.inova_members enable row level security;
alter table public.inova_products enable row level security;
alter table public.inova_orders enable row level security;
alter table public.inova_3d_jobs enable row level security;

create function public.inova_is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.inova_admins where user_id = auth.uid()); $$;
create function public.inova_can_manage(target uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select public.inova_is_admin() or exists
  (select 1 from public.inova_members where store_id = target and user_id = auth.uid()); $$;

revoke execute on function public.inova_is_admin(), public.inova_can_manage(uuid) from public, anon;
grant execute on function public.inova_is_admin() to authenticated;
-- Anonymous catalog policies also evaluate this helper. Without a user it returns false.
grant execute on function public.inova_can_manage(uuid) to anon, authenticated;

revoke all on public.inova_admins, public.inova_stores, public.inova_members, public.inova_products, public.inova_orders, public.inova_3d_jobs from anon, authenticated;
grant select on public.inova_stores, public.inova_products to anon, authenticated;
grant insert, update on public.inova_stores to authenticated;
grant select, insert, delete on public.inova_members to authenticated;
grant insert on public.inova_products to authenticated;
grant update (name, description, category, price_cents, image_path, available) on public.inova_products to authenticated;
grant select on public.inova_orders to authenticated;
grant update (status) on public.inova_orders to authenticated;
grant select on public.inova_3d_jobs to authenticated;
grant select, insert, update on public.inova_3d_jobs to service_role;

create policy inova_stores_read on public.inova_stores for select using (active or public.inova_can_manage(id));
create policy inova_stores_create on public.inova_stores for insert to authenticated with check (public.inova_is_admin());
create function public.inova_assign_owner(target uuid, owner_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare owner_id uuid;
begin
  if not public.inova_is_admin() then raise exception 'Acesso negado'; end if;
  select id into strict owner_id from auth.users where lower(email) = lower(trim(owner_email)) and email_confirmed_at is not null;
  insert into public.inova_members (store_id, user_id) values (target, owner_id) on conflict do nothing;
end;
$$;
revoke execute on function public.inova_assign_owner(uuid, text) from public, anon;
grant execute on function public.inova_assign_owner(uuid, text) to authenticated;

create policy inova_stores_edit on public.inova_stores for update to authenticated using (public.inova_is_admin()) with check (public.inova_is_admin());
create policy inova_members_read on public.inova_members for select to authenticated using (user_id = auth.uid() or public.inova_is_admin());
create policy inova_members_add on public.inova_members for insert to authenticated with check (public.inova_is_admin());
create policy inova_members_remove on public.inova_members for delete to authenticated using (public.inova_is_admin());
create policy inova_products_read on public.inova_products for select using (
  (available and exists (select 1 from public.inova_stores s where s.id = store_id and s.active)) or public.inova_can_manage(store_id)
);
create policy inova_products_create on public.inova_products for insert to authenticated with check (public.inova_can_manage(store_id));
create policy inova_products_edit on public.inova_products for update to authenticated using (public.inova_can_manage(store_id)) with check (public.inova_can_manage(store_id));
create policy inova_orders_read on public.inova_orders for select to authenticated using (public.inova_can_manage(store_id));
create policy inova_orders_edit on public.inova_orders for update to authenticated using (public.inova_can_manage(store_id)) with check (public.inova_can_manage(store_id));
create policy inova_jobs_read on public.inova_3d_jobs for select to authenticated using (public.inova_can_manage(store_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inova-photos', 'inova-photos', true, 4194304, array['image/jpeg','image/png','image/webp']);

create policy inova_photos_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'inova-photos' and exists (
    select 1 from public.inova_stores s
    where s.id::text = (storage.foldername(name))[1] and public.inova_can_manage(s.id)
  )
);

create function public.inova_reserve_3d_job(target uuid, product uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare job_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(target::text, 3));
  if (select count(*) from public.inova_3d_jobs
      where store_id = target and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Limite diário de gerações atingido';
  end if;
  insert into public.inova_3d_jobs(store_id, product_id)
  values (target, product) returning id into job_id;
  return job_id;
end;
$$;
revoke execute on function public.inova_reserve_3d_job(uuid, uuid) from public, anon, authenticated;
grant execute on function public.inova_reserve_3d_job(uuid, uuid) to service_role;

create function public.inova_place_order(store_slug text, request_key uuid, customer_name text, cart jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  order_id uuid;
  order_items jsonb;
  item_count integer;
  total bigint;
begin
  if jsonb_typeof(cart) is distinct from 'array' then raise exception 'Sacola inválida'; end if;
  if jsonb_array_length(cart) not between 1 and 30 or char_length(trim(customer_name)) not between 2 and 100 then
    raise exception 'Pedido inválido';
  end if;
  select id into target from public.inova_stores where slug = store_slug and active for share;
  if target is null then raise exception 'Loja indisponível'; end if;
  perform pg_advisory_xact_lock(hashtextextended(target::text, 2));
  select id into order_id from public.inova_orders where store_id = target and request_id = request_key;
  if found then return order_id; end if;
  if (select count(*) from public.inova_orders
      where store_id = target and created_at > now() - interval '1 minute') >= 60 then
    raise exception 'Limite de pedidos atingido. Tente novamente em instantes.';
  end if;

  -- Keep prices and availability stable through the insert.
  perform p.id from public.inova_products p
    join jsonb_to_recordset(cart) as c(id uuid, quantity integer) on p.id = c.id
    where p.store_id = target order by p.id for share of p;

  select count(*), sum(p.price_cents::bigint * c.quantity),
    jsonb_agg(jsonb_build_object('name', p.name, 'quantity', c.quantity, 'price_cents', p.price_cents))
    into item_count, total, order_items
  from jsonb_to_recordset(cart) as c(id uuid, quantity integer)
  join public.inova_products p on p.id = c.id and p.store_id = target and p.available
  where c.quantity between 1 and 50;
  if item_count <> jsonb_array_length(cart) or
    item_count <> (select count(distinct x->>'id') from jsonb_array_elements(cart) x) then
    raise exception 'Revise os itens ou quantidades da sacola';
  end if;

  insert into public.inova_orders (store_id, request_id, customer, total_cents, items)
  values (target, request_key, trim(customer_name), total, order_items)
  on conflict (store_id, request_id) do nothing returning id into order_id;
  if order_id is null then
    select id into order_id from public.inova_orders where store_id = target and request_id = request_key;
  end if;
  return order_id;
end;
$$;

revoke execute on function public.inova_place_order(text, uuid, text, jsonb) from public;
grant execute on function public.inova_place_order(text, uuid, text, jsonb) to anon, authenticated;
commit;
