-- Move is_admin para um schema fora da API pública (lint 0028/0029).
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

alter policy "public reads visible products" on public.products using (visible or (select private.is_admin()));
alter policy "admins write products" on public.products using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "public reads active banners" on public.banners using (active or (select private.is_admin()));
alter policy "admins write banners" on public.banners using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "public reads active testimonials" on public.testimonials using (active or (select private.is_admin()));
alter policy "admins write testimonials" on public.testimonials using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "admins update settings" on public.store_settings using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "admins upload images" on storage.objects with check (bucket_id = 'product-images' and (select private.is_admin()));
alter policy "admins update images" on storage.objects using (bucket_id = 'product-images' and (select private.is_admin()));
alter policy "admins delete images" on storage.objects using (bucket_id = 'product-images' and (select private.is_admin()));

drop function public.is_admin();
