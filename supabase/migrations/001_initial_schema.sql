-- Project AURELIA: Initial PostgreSQL Schema & Row Level Security Policies
-- Apply via Supabase SQL Editor or `supabase db push`.

create extension if not exists "pgcrypto";

-- 1. Profiles (Customers & Admins)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. 3D Jewellery Models
create table if not exists public.product_models (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  glb_url text not null,
  provenance_note text not null default 'Demonstration GLB asset',
  is_demo_asset boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  slug text unique not null,
  name text not null,
  collection_id uuid references public.collections(id) on delete set null,
  model_id uuid references public.product_models(id) on delete set null,
  short_description text not null,
  description text not null,
  price_inr integer not null check (price_inr >= 0),
  stock_count integer not null default 0 check (stock_count >= 0),
  stock_status text not null default 'made_to_order' check (stock_status in ('in_stock', 'made_to_order', 'limited_edition', 'out_of_stock')),
  is_demo_inventory boolean not null default true,
  is_configurable_ring boolean not null default false,
  available_metals jsonb not null default '["yellow-gold","rose-gold","white-gold","platinum"]'::jsonb,
  available_gemstones jsonb not null default '["diamond"]'::jsonb,
  available_sizes jsonb not null default '["US-6","US-7","US-8"]'::jsonb,
  specifications jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Cart Items (Persistent Authenticated Cart)
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_slug text not null,
  product_name text not null,
  unit_price_inr integer not null check (unit_price_inr >= 0),
  quantity integer not null default 1 check (quantity > 0),
  configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 6. Wishlist Items
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- 7. Orders & Order Items
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  shipping_address jsonb not null,
  total_inr integer not null check (total_inr >= 0),
  payment_provider text not null default 'razorpay',
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'placed' check (order_status in ('placed', 'confirmed', 'crafting', 'shipped', 'delivered', 'cancelled')),
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_sku text,
  product_name text not null,
  unit_price_inr integer not null check (unit_price_inr >= 0),
  quantity integer not null check (quantity > 0),
  configuration jsonb not null default '{}'::jsonb
);

-- 8. Bespoke Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_review', 'resolved')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security across all tables
alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.product_models enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.enquiries enable row level security;

-- RLS Policies: Profiles
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Users update own non-role profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

create policy "Admins manage all profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- RLS Policies: Catalogue (Public Read Active, Admin Write)
create policy "Public read active collections" on public.collections
  for select using (is_active = true or public.is_admin());

create policy "Admins manage collections" on public.collections
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read models" on public.product_models
  for select using (true);

create policy "Admins manage models" on public.product_models
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active products" on public.products
  for select using (is_active = true or public.is_admin());

create policy "Admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- RLS Policies: Cart & Wishlist
create policy "Users manage own cart" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own wishlist" on public.wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- RLS Policies: Orders & Order Items
create policy "Users read own orders" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Authenticated users create own orders" on public.orders
  for insert with check (auth.uid() = user_id);

create policy "Admins manage all orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Users read own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Authenticated users insert own order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

create policy "Admins manage order items" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

-- RLS Policies: Enquiries
create policy "Anyone can submit enquiry" on public.enquiries
  for insert with check (true);

create policy "Users read own enquiries and admins read all" on public.enquiries
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Admins update enquiries" on public.enquiries
  for update using (public.is_admin()) with check (public.is_admin());
