begin;

alter table public.inova_3d_jobs
  add constraint inova_3d_jobs_product_key unique (store_id, product_id, id);

alter table public.inova_products
  add column approved_job_id uuid,
  add constraint inova_product_approved_job_fk foreign key (store_id, id, approved_job_id)
    references public.inova_3d_jobs (store_id, product_id, id)
    on delete set null (approved_job_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inova-models', 'inova-models', false, 33554432, array['model/gltf-binary']);

create function public.inova_publish_model(target uuid, job uuid, publish boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  product uuid;
begin
  select product_id into product
  from public.inova_3d_jobs
  where id = job and store_id = target and status = 'concluido';

  if product is null then return false; end if;
  if publish then
    update public.inova_products set approved_job_id = job
      where store_id = target and id = product;
  else
    update public.inova_products set approved_job_id = null
      where store_id = target and id = product and approved_job_id = job;
  end if;
  return found;
end;
$$;

revoke execute on function public.inova_publish_model(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.inova_publish_model(uuid, uuid, boolean) to service_role;

commit;
