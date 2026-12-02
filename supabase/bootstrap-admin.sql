-- Execute no SQL Editor após a migração e a confirmação do e-mail no Supabase Auth.
do $$
declare
  admin_id uuid;
begin
  select id into strict admin_id
  from auth.users
  where lower(email) = 'iaguinholima672@gmail.com' and email_confirmed_at is not null;
  insert into public.inova_admins (user_id) values (admin_id) on conflict do nothing;
exception
  when no_data_found then raise exception 'Crie e confirme a conta administrativa no Supabase Auth primeiro.';
end;
$$;
