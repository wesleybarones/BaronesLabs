-- Casa do Inverno: RLS e storage
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.products enable row level security;
alter table public.banners enable row level security;
alter table public.testimonials enable row level security;
alter table public.store_settings enable row level security;
alter table public.admins enable row level security;

create policy "public reads visible products" on public.products
  for select using (visible or (select public.is_admin()));
create policy "admins write products" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public reads active banners" on public.banners
  for select using (active or (select public.is_admin()));
create policy "admins write banners" on public.banners
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public reads active testimonials" on public.testimonials
  for select using (active or (select public.is_admin()));
create policy "admins write testimonials" on public.testimonials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public reads settings" on public.store_settings for select using (true);
create policy "admins update settings" on public.store_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

create policy "admins upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admins update images" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admins delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
