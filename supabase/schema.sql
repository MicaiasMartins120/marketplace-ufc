-- ============================================================
-- Marketplace Universitário UFC — Supabase Schema
-- ============================================================
-- Run this in your Supabase SQL Editor (Settings → SQL Editor)
-- ============================================================

-- ─── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Enums ────────────────────────────────────────────────────────────────────
create type product_status   as enum ('ACTIVE', 'SOLD', 'INACTIVE', 'BANNED');
create type product_condition as enum ('NOVO', 'SEMI_NOVO', 'BOM', 'REGULAR', 'RUIM');
create type report_reason    as enum ('FRAUDE', 'SPAM', 'CONTEUDO_IMPROPRIO', 'PRODUTO_INEXISTENTE');
create type campus_enum      as enum ('PICI', 'BENFICA', 'PORANGABUÇU', 'RUSSAS', 'QUIXADÁ', 'SOBRAL', 'CRATEÚS', 'OUTRO');

-- ─── users ────────────────────────────────────────────────────────────────────
create table public.users (
  id           uuid primary key references auth.users(id) on delete cascade,
  name         text        not null,
  email        text        not null unique,
  whatsapp     text        not null,
  avatar_url   text,
  course       text,
  campus       campus_enum,
  bio          text,
  is_admin     boolean     not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ─── categories ───────────────────────────────────────────────────────────────
create table public.categories (
  id   uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique
);

insert into public.categories (name, slug) values
  ('Livros',              'livros'),
  ('Eletrônicos',         'eletronicos'),
  ('Materiais Acadêmicos','materiais'),
  ('Serviços',            'servicos'),
  ('Móveis',              'moveis'),
  ('Vestuário',           'vestuario'),
  ('Outros',              'outros');

-- ─── products ─────────────────────────────────────────────────────────────────
create table public.products (
  id               uuid primary key default uuid_generate_v4(),
  seller_id        uuid not null references public.users(id) on delete cascade,
  title            text not null,
  description      text not null,
  category_id      uuid not null references public.categories(id),
  price            numeric(10,2),
  condition        product_condition not null,
  whatsapp_contact text not null,
  exchange_allowed boolean not null default false,
  campus           campus_enum,
  status           product_status not null default 'ACTIVE',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index idx_products_seller    on public.products(seller_id);
create index idx_products_category  on public.products(category_id);
create index idx_products_status    on public.products(status);
create index idx_products_campus    on public.products(campus);
create index idx_products_created   on public.products(created_at desc);

-- Full-text search index
create index idx_products_fts on public.products
  using gin(to_tsvector('portuguese', title || ' ' || description));

-- ─── product_images ───────────────────────────────────────────────────────────
create table public.product_images (
  id         uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  url        text not null,
  "order"    int  not null default 0,
  created_at timestamptz not null default now()
);

create index idx_product_images_product on public.product_images(product_id);

-- ─── favorites ────────────────────────────────────────────────────────────────
create table public.favorites (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

create index idx_favorites_user    on public.favorites(user_id);
create index idx_favorites_product on public.favorites(product_id);

-- ─── reports ──────────────────────────────────────────────────────────────────
create table public.reports (
  id          uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references public.users(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  reason      report_reason not null,
  description text,
  created_at  timestamptz not null default now(),
  unique(reporter_id, product_id)
);

create index idx_reports_product  on public.reports(product_id);
create index idx_reports_reporter on public.reports(reporter_id);

-- ─── updated_at trigger ───────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create or replace function public.prevent_is_admin_change()
returns trigger language plpgsql as $$
begin
  if new.is_admin is distinct from old.is_admin and auth.role() <> 'service_role' then
    raise exception 'is_admin cannot be modified';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_users_prevent_is_admin_change on public.users;
create trigger trg_users_prevent_is_admin_change
  before update on public.users
  for each row execute function public.prevent_is_admin_change();

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table public.users          enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.categories     enable row level security;
alter table public.favorites      enable row level security;
alter table public.reports        enable row level security;

-- users
create policy "Public profiles are viewable by everyone"
  on public.users for select using (true);

create policy "Users can update own profile"
  on public.users for update using (auth.uid() = id);

create policy "Users can delete own profile"
  on public.users for delete using (auth.uid() = id);

-- products
create policy "Active products are viewable by everyone"
  on public.products for select using (status != 'BANNED');

create policy "Authenticated users can create products"
  on public.products for insert with check (auth.uid() = seller_id);

create policy "Sellers can update own products"
  on public.products for update using (auth.uid() = seller_id);

create policy "Sellers can delete own products"
  on public.products for delete using (auth.uid() = seller_id);

-- product_images
create policy "Product images are viewable by everyone"
  on public.product_images for select using (true);

create policy "Sellers can manage own product images"
  on public.product_images for insert
  with check (
    auth.uid() = (
      select seller_id from public.products where id = product_id
    )
  );

create policy "Sellers can delete own product images"
  on public.product_images for delete
  using (
    auth.uid() = (
      select seller_id from public.products where id = product_id
    )
  );

-- categories
create policy "Categories are viewable by everyone"
  on public.categories for select using (true);

-- favorites
create policy "Users can view own favorites"
  on public.favorites for select using (auth.uid() = user_id);

create policy "Users can add favorites"
  on public.favorites for insert with check (auth.uid() = user_id);

create policy "Users can remove own favorites"
  on public.favorites for delete using (auth.uid() = user_id);

-- reports
create policy "Users can view own reports"
  on public.reports for select using (auth.uid() = reporter_id);

create policy "Authenticated users can create reports"
  on public.reports for insert with check (auth.uid() = reporter_id);

-- ─── Storage buckets ──────────────────────────────────────────────────────────
-- Run separately in Supabase Storage UI or via the API:
--
-- Bucket: "products"  (public)
-- Bucket: "avatars"   (public)
--
-- Storage policies:
insert into storage.buckets (id, name, public) values
  ('products', 'products', true),
  ('avatars',  'avatars',  true)
on conflict (id) do nothing;

drop policy if exists "Product images publicly readable" on storage.objects;
create policy "Product images publicly readable"
  on storage.objects for select
  using (bucket_id = 'products');

drop policy if exists "Authenticated users can upload product images" on storage.objects;
create policy "Authenticated users can upload product images"
  on storage.objects for insert
  with check (
    bucket_id = 'products'
    and auth.role() = 'authenticated'
    and auth.uid()::text = (storage.foldername(name))[1]
    and exists (
      select 1
      from public.products
      where id::text = (storage.foldername(name))[2]
        and seller_id = auth.uid()
    )
  );

drop policy if exists "Owners can delete product images" on storage.objects;
create policy "Owners can delete product images"
  on storage.objects for delete
  using (
    bucket_id = 'products'
    and auth.uid()::text = (storage.foldername(name))[1]
    and exists (
      select 1
      from public.products
      where id::text = (storage.foldername(name))[2]
        and seller_id = auth.uid()
    )
  );

drop policy if exists "Avatars publicly readable" on storage.objects;
create policy "Avatars publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload own avatar" on storage.objects;
create policy "Users can upload own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can update own avatar" on storage.objects;
create policy "Users can update own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
