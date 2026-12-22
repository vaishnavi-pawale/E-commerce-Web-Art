-- The Orange Boy Memory Shop — Supabase Schema (Free Tier)
-- Run this in Supabase Dashboard → SQL Editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null check (category in ('bookmarks', 'notebooks', 'postcards', 'totebags', 'stickers', 'mail-club')),
  price_inr numeric(10, 2) not null default 0,
  compare_at_inr numeric(10, 2),
  description text default '',
  details text[] default '{}',
  image_url text not null,
  gallery_urls text[] default '{}',
  cloudinary_public_id text,
  in_stock boolean not null default true,
  is_preorder boolean not null default false,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  sales_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- Public read access for products
alter table public.products enable row level security;
drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products for select
  using (true);

-- 2. User profiles (linked to Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  shipping_address jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Persistent Cart Items (synced per authenticated user)
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_slug text not null,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_slug)
);

alter table public.cart_items enable row level security;
drop policy if exists "Users manage own cart" on public.cart_items;
create policy "Users manage own cart"
  on public.cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Orders table (with Razorpay payment tracking)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  currency text not null default 'INR',
  total_amount numeric(10, 2) not null,
  items jsonb not null,
  shipping_address jsonb,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'shipped', 'delivered', 'cancelled')),
  payment_method text default 'razorpay',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  created_at timestamptz not null default now()
);

-- Migration helpers for existing tables
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
alter table public.orders add column if not exists razorpay_signature text;

alter table public.orders enable row level security;
drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);
drop policy if exists "Authenticated or guest insert orders" on public.orders;
create policy "Authenticated or guest insert orders"
  on public.orders for insert
  with check (true);

-- 5. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  with check (true);

-- 6. Mail Club Interest / Subscriptions
create table if not exists public.mail_club_signups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  full_name text,
  tier text not null default 'monthly',
  country text default 'India',
  payment_status text not null default 'pending_payment',
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now()
);

alter table public.mail_club_signups add column if not exists payment_status text not null default 'pending_payment';
alter table public.mail_club_signups add column if not exists razorpay_order_id text;
alter table public.mail_club_signups add column if not exists razorpay_payment_id text;

alter table public.mail_club_signups enable row level security;
drop policy if exists "Anyone can join mail club" on public.mail_club_signups;
create policy "Anyone can join mail club"
  on public.mail_club_signups for insert
  with check (true);
