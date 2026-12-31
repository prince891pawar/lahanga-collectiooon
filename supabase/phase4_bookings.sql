-- Phase 4: private booking and payment records. Apply after schema.sql.
create extension if not exists btree_gist with schema extensions;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  product_id uuid not null references public.products(id) on delete restrict,
  customer_name text not null check (length(trim(customer_name)) > 0),
  customer_phone text not null check (length(trim(customer_phone)) > 0),
  pickup_date date not null,
  return_date date not null,
  rental_amount numeric(10,2) not null check (rental_amount >= 0),
  status text not null default 'confirmed' check (status in ('confirmed','picked_up','returned','cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_valid_dates check (return_date >= pickup_date),
  constraint bookings_no_active_overlap exclude using gist
    (product_id with =,
     (case when status='picked_up' then daterange(pickup_date, null, '[)')
           else daterange(pickup_date, return_date, '[]') end) with &&)
    where (status in ('confirmed','picked_up'))
);
create index if not exists bookings_pickup_date_idx on public.bookings(pickup_date);
create index if not exists bookings_return_date_idx on public.bookings(return_date);
create index if not exists bookings_status_idx on public.bookings(status);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  amount numeric(10,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('Cash','UPI')),
  payment_date date not null default (now() at time zone 'Asia/Kolkata')::date,
  reference_number text,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists payments_booking_id_idx on public.payments(booking_id);

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings
for each row execute function public.set_updated_at();

alter table public.bookings enable row level security;
alter table public.payments enable row level security;
revoke all on public.bookings, public.payments from anon, authenticated;
grant select on public.bookings, public.payments to authenticated;
drop policy if exists "admins read bookings" on public.bookings;
create policy "admins read bookings" on public.bookings for select to authenticated
  using ((select public.is_admin()));
drop policy if exists "admins read payments" on public.payments;
create policy "admins read payments" on public.payments for select to authenticated
  using ((select public.is_admin()));
-- Writes are exposed only through the guarded transactional functions below.

create or replace function public.create_booking(
  p_product_id uuid, p_customer_name text, p_customer_phone text,
  p_pickup_date date, p_return_date date, p_rental_amount numeric, p_notes text default null
) returns public.bookings
language plpgsql security definer set search_path = public, extensions
as $$
declare result public.bookings;
begin
  if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
  if p_return_date < p_pickup_date then raise exception 'Return date must be on or after pickup date'; end if;
  if p_rental_amount < 0 then raise exception 'Rental amount cannot be negative'; end if;
  if not exists (select 1 from public.products where id=p_product_id and is_active and is_available) then
    raise exception 'Select an active lehenga that is not manually marked unavailable';
  end if;
  if exists (select 1 from public.bookings where product_id=p_product_id and status='picked_up' and return_date < (now() at time zone 'Asia/Kolkata')::date) then
    raise exception 'This lehenga has an overdue picked-up booking. Mark it returned or resolve it before making another booking.';
  end if;
  insert into public.bookings(booking_number,product_id,customer_name,customer_phone,pickup_date,return_date,rental_amount,notes)
  values ('LC-' || to_char(clock_timestamp() at time zone 'Asia/Kolkata','YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),
          p_product_id,trim(p_customer_name),trim(p_customer_phone),p_pickup_date,p_return_date,p_rental_amount,nullif(trim(p_notes),''))
  returning * into result;
  return result;
end;
$$;

create or replace function public.record_booking_payment(
  p_booking_id uuid, p_amount numeric, p_payment_method text, p_payment_date date default (now() at time zone 'Asia/Kolkata')::date,
  p_reference_number text default null, p_notes text default null
) returns public.payments
language plpgsql security definer set search_path = public
as $$
declare b public.bookings; paid numeric; result public.payments;
begin
  if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
  select * into b from public.bookings where id=p_booking_id for update;
  if not found then raise exception 'Booking not found'; end if;
  if b.status='cancelled' then raise exception 'Cannot record payment for a cancelled booking'; end if;
  select coalesce(sum(amount),0) into paid from public.payments where booking_id=p_booking_id;
  if p_amount <= 0 or paid + p_amount > b.rental_amount then raise exception 'Payment must be positive and cannot exceed the pending amount'; end if;
  if p_payment_method not in ('Cash','UPI') then raise exception 'Payment method must be Cash or UPI'; end if;
  insert into public.payments(booking_id,amount,payment_method,payment_date,reference_number,notes)
  values(p_booking_id,p_amount,p_payment_method,p_payment_date,nullif(trim(p_reference_number),''),nullif(trim(p_notes),'')) returning * into result;
  return result;
end;
$$;

create or replace function public.update_booking_status(p_booking_id uuid,p_status text)
returns public.bookings language plpgsql security definer set search_path = public
as $$
declare b public.bookings;
begin
  if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
  select * into b from public.bookings where id=p_booking_id for update;
  if not found then raise exception 'Booking not found'; end if;
  if not ((b.status='confirmed' and p_status in ('picked_up','cancelled')) or
          (b.status='picked_up' and p_status in ('returned','cancelled')) or b.status=p_status) then
    raise exception 'Invalid booking status transition';
  end if;
  update public.bookings set status=p_status where id=p_booking_id returning * into b;
  return b;
end;
$$;

revoke all on function public.create_booking(uuid,text,text,date,date,numeric,text) from public, anon, authenticated;
revoke all on function public.record_booking_payment(uuid,numeric,text,date,text,text) from public, anon, authenticated;
revoke all on function public.update_booking_status(uuid,text) from public, anon, authenticated;
grant execute on function public.create_booking(uuid,text,text,date,date,numeric,text) to authenticated;
grant execute on function public.record_booking_payment(uuid,numeric,text,date,text,text) to authenticated;
grant execute on function public.update_booking_status(uuid,text) to authenticated;

-- Expose only a boolean rental state for the public catalog. Customer/payment
-- records remain behind their own RLS policies and are never joined publicly.
create or replace function public.product_currently_rented(p_product_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.bookings b
    where b.product_id=p_product_id and b.status='picked_up'
  );
$$;
revoke all on function public.product_currently_rented(uuid) from public;
grant execute on function public.product_currently_rented(uuid) to anon, authenticated;

create or replace view public.public_products with (security_invoker=true) as
select p.*, public.product_currently_rented(p.id) as currently_rented
from public.products p where p.is_active=true;
grant select on public.public_products to anon, authenticated;
