-- ONLY BOZOR / Supabase PostgreSQL schema
-- Run in Supabase SQL Editor. Enable RLS before exposing tables to the client.

create extension if not exists pgcrypto;

do $$ begin
  create type public.user_role as enum ('customer','merchant','courier','admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum ('placed','accepted','preparing','ready','picked_up','delivered','cancelled');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'name',''), 'customer')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created_only_bo on auth.users;
create trigger on_auth_user_created_only_bo
after insert on auth.users for each row execute procedure public.create_profile_for_new_user();

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  name text not null,
  description text,
  address text,
  latitude double precision,
  longitude double precision,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  description text,
  category text,
  price_uzs bigint not null check (price_uzs >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  shop_id uuid not null references public.shops(id),
  courier_id uuid references public.profiles(id),
  status public.order_status not null default 'placed',
  delivery_address text not null,
  delivery_latitude double precision,
  delivery_longitude double precision,
  subtotal_uzs bigint not null check (subtotal_uzs >= 0),
  delivery_fee_uzs bigint not null default 0 check (delivery_fee_uzs >= 0),
  payment_method text not null default 'cash',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_uzs bigint not null check (unit_price_uzs >= 0)
);

create table if not exists public.shop_layouts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null unique references public.shops(id) on delete cascade,
  layout jsonb not null default '{"objects":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists products_shop_active_idx on public.products(shop_id,is_active);
create index if not exists orders_customer_created_idx on public.orders(customer_id,created_at desc);
create index if not exists orders_courier_status_idx on public.orders(courier_id,status);
create index if not exists orders_status_created_idx on public.orders(status,created_at);

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.shop_layouts enable row level security;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles for select using (id = auth.uid());
drop policy if exists "profiles update own basic fields" on public.profiles;
create policy "profiles update own basic fields" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "active shops public read" on public.shops;
create policy "active shops public read" on public.shops for select using (is_active = true or owner_id = auth.uid());
drop policy if exists "owners manage shops" on public.shops;
create policy "owners manage shops" on public.shops for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "active products public read" on public.products;
create policy "active products public read" on public.products for select using (
  is_active = true or exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
);
drop policy if exists "shop owners manage products" on public.products;
create policy "shop owners manage products" on public.products for all using (
  exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
) with check (
  exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
);

drop policy if exists "customers and assigned couriers read orders" on public.orders;
create policy "customers and assigned couriers read orders" on public.orders for select using (
  customer_id=auth.uid() or courier_id=auth.uid() or exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
);
drop policy if exists "customers create own orders" on public.orders;
create policy "customers create own orders" on public.orders for insert with check (customer_id=auth.uid());
drop policy if exists "assigned courier update order" on public.orders;
create policy "assigned courier update order" on public.orders for update using (courier_id=auth.uid()) with check (courier_id=auth.uid());
drop policy if exists "shop owner update order" on public.orders;
create policy "shop owner update order" on public.orders for update using (
  exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
) with check (
  exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
);

drop policy if exists "order participants read items" on public.order_items;
create policy "order participants read items" on public.order_items for select using (
  exists(select 1 from public.orders o where o.id=order_id and (
    o.customer_id=auth.uid() or o.courier_id=auth.uid() or
    exists(select 1 from public.shops s where s.id=o.shop_id and s.owner_id=auth.uid())
  ))
);
drop policy if exists "customers add own order items" on public.order_items;
create policy "customers add own order items" on public.order_items for insert with check (
  exists(select 1 from public.orders o where o.id=order_id and o.customer_id=auth.uid())
);

drop policy if exists "shop owners manage layout" on public.shop_layouts;
create policy "shop owners manage layout" on public.shop_layouts for all using (
  exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
) with check (
  exists(select 1 from public.shops s where s.id=shop_id and s.owner_id=auth.uid())
);

-- IMPORTANT:
-- 1) Never put a service_role key in the browser or GitHub Pages build.
-- 2) Do not let users change their own profiles.role. Role assignment must be
--    done by a trusted server/admin process after verifying the person's role.
-- 3) Production checkout must calculate prices and delivery fees server-side,
--    validate stock, and assign couriers transactionally.
