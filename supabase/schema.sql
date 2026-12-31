-- Neha Lehenga Collection Phase 3 schema.
-- Run in the Supabase SQL editor. The browser client never receives a service key.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;
grant select on table public.admin_users to authenticated;
drop policy if exists "admins can read their own authorization row" on public.admin_users;
create policy "admins can read their own authorization row"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));
-- No client insert/update/delete policy exists. Add the owner using the SQL editor.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  category text not null check (category in ('Bridal Lehenga', 'Engagement Lehenga', 'Reception Lehenga', 'Party Wear Lehenga')),
  rental_price numeric(10, 2) not null check (rental_price >= 0),
  size text not null check (length(trim(size)) > 0),
  color text not null check (length(trim(color)) > 0),
  fabric text not null check (length(trim(fabric)) > 0),
  description text not null check (length(trim(description)) > 0),
  images text[] not null default '{}',
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_images_max_five check (cardinality(images) <= 5),
  constraint products_images_paths_not_empty check (array_position(images, '') is null and array_position(images, null) is null)
);

create index if not exists products_active_category_idx on public.products (category) where is_active;
create index if not exists products_active_featured_idx on public.products (is_featured) where is_active;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();

alter table public.products enable row level security;
revoke all on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update on table public.products to authenticated;

drop policy if exists "public reads active products" on public.products;
create policy "public reads active products"
  on public.products for select to anon, authenticated
  using (is_active = true);
drop policy if exists "admins read all products" on public.products;
create policy "admins read all products"
  on public.products for select to authenticated
  using ((select public.is_admin()));
drop policy if exists "admins insert products" on public.products;
create policy "admins insert products"
  on public.products for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists "admins update products" on public.products;
create policy "admins update products"
  on public.products for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
-- Archiving/restoring is an admin-authorized update to is_active. There is no delete policy.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- alter table storage.objects enable row level security;
drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');
drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "admins update product images" on storage.objects;
create policy "admins update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
