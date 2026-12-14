-- The Cataloguer: durable marketplace schema and row-level security.
create extension if not exists "pgcrypto";

create type public.listing_status as enum ('draft', 'active', 'sold', 'inactive');
create type public.order_status as enum ('confirmed', 'preparing', 'shipped', 'delivered', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id),
  name text not null check (char_length(name) between 2 and 120),
  brand text not null check (char_length(brand) between 1 and 100),
  category text not null,
  size text not null,
  color text,
  condition text not null,
  description text not null check (char_length(description) >= 20),
  price numeric(10,2) not null check (price > 0),
  status public.listing_status not null default 'draft',
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient text not null,
  line1 text not null,
  line2 text,
  city text not null,
  postal_code text not null,
  country text not null default 'Portugal',
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.profiles(id),
  product_id uuid not null unique references public.products(id),
  amount numeric(10,2) not null check (amount > 0),
  status public.order_status not null default 'confirmed',
  shipping_address jsonb not null,
  payment_method text not null default 'simulation',
  created_at timestamptz not null default now()
);

create index products_status_created_idx on public.products(status, created_at desc);
create index products_seller_idx on public.products(seller_id);
create index orders_buyer_idx on public.orders(buyer_id);
create index orders_seller_idx on public.orders(seller_id);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;

create policy "profiles are publicly readable" on public.profiles for select using (true);
create policy "users insert their profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users update their profile" on public.profiles for update using (auth.uid() = id);

create policy "categories are publicly readable" on public.categories for select using (true);
create policy "active products are public and sellers see theirs" on public.products
  for select using (status = 'active' or seller_id = auth.uid());
create policy "users create their own products" on public.products
  for insert with check (seller_id = auth.uid());
create policy "sellers update their own unsold products" on public.products
  for update using (seller_id = auth.uid() and status <> 'sold')
  with check (seller_id = auth.uid());
create policy "sellers delete their own unsold products" on public.products
  for delete using (seller_id = auth.uid() and status <> 'sold');

create policy "users read their addresses" on public.addresses for select using (user_id = auth.uid());
create policy "users create their addresses" on public.addresses for insert with check (user_id = auth.uid());
create policy "users update their addresses" on public.addresses for update using (user_id = auth.uid());
create policy "users delete their addresses" on public.addresses for delete using (user_id = auth.uid());

create policy "buyers and sellers read their orders" on public.orders
  for select using (buyer_id = auth.uid() or seller_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product images are public" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "users upload product images to their folder" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "users manage their product images" on storage.objects for update
  to authenticated using (
    bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "users delete their product images" on storage.objects for delete
  to authenticated using (
    bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text
  );

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Atomic checkout: one product can only be claimed once.
create or replace function public.purchase_product(
  target_product uuid,
  address_snapshot jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  selected_product public.products;
  created_order uuid;
begin
  select * into selected_product
  from public.products
  where id = target_product
  for update;

  if selected_product.id is null or selected_product.status <> 'active' then
    raise exception 'PRODUCT_UNAVAILABLE';
  end if;
  if selected_product.seller_id = auth.uid() then
    raise exception 'CANNOT_BUY_OWN_PRODUCT';
  end if;

  update public.products set status = 'sold', updated_at = now()
  where id = target_product;

  insert into public.orders (buyer_id, seller_id, product_id, amount, shipping_address)
  values (auth.uid(), selected_product.seller_id, target_product, selected_product.price, address_snapshot)
  returning id into created_order;
  return created_order;
end;
$$;

revoke all on function public.purchase_product(uuid, jsonb) from public;
grant execute on function public.purchase_product(uuid, jsonb) to authenticated;
