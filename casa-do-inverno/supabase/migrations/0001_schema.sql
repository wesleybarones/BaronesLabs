-- Casa do Inverno: schema
create extension if not exists pgcrypto;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  category text not null check (category in ('inverno','verao','fantasias')),
  theme text check (theme in ('carnaval','halloween')),
  audience text not null default 'adulto' check (audience in ('infantil','adulto')),
  price numeric(10,2) not null check (price >= 0),
  promo_price numeric(10,2) check (promo_price is null or promo_price >= 0),
  sizes jsonb not null default '[]'::jsonb,
  colors text[] not null default '{}',
  images text[] not null default '{}',
  image_alts text[] not null default '{}',
  featured boolean not null default false,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fantasias_need_theme check (category <> 'fantasias' or theme is not null),
  constraint theme_only_fantasias check (category = 'fantasias' or theme is null)
);
create index products_category_idx on public.products (category) where visible;

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  image text not null,
  title text,
  subtitle text,
  cta_label text,
  cta_href text,
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  text text not null,
  rating int not null default 5 check (rating between 1 and 5),
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.store_settings (
  id int primary key default 1 check (id = 1),
  whatsapp text not null,
  address text not null,
  reference text not null,
  hours text not null,
  special_hours_text text,
  special_hours_until date,
  instagram text not null,
  about_text text not null,
  updated_at timestamptz not null default now()
);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.store_settings
  for each row execute function public.touch_updated_at();
