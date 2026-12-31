-- Phase 5.1: reject past booking pickup dates and future payment dates.
-- Review and run manually in Supabase SQL Editor after phase4_bookings.sql.
-- This replaces only the existing guarded RPCs; it does not edit existing rows.

create or replace function public.create_booking(
  p_product_id uuid, p_customer_name text, p_customer_phone text,
  p_pickup_date date, p_return_date date, p_rental_amount numeric, p_notes text default null
) returns public.bookings
language plpgsql security definer set search_path = pg_catalog
as $$
declare result public.bookings;
begin
  if public.is_admin() is not true then raise exception 'Admin access required' using errcode='42501'; end if;
  if p_customer_name is null or pg_catalog.length(pg_catalog.btrim(p_customer_name)) = 0 then
    raise exception 'Customer name is required';
  end if;
  if p_customer_phone is null or pg_catalog.length(pg_catalog.btrim(p_customer_phone)) = 0 then
    raise exception 'Customer phone is required';
  end if;
  if p_pickup_date is null or p_return_date is null then raise exception 'Pickup and return dates are required'; end if;
  if p_pickup_date < (now() at time zone 'Asia/Kolkata')::date then raise exception 'Pickup date cannot be in the past'; end if;
  if p_return_date < p_pickup_date then raise exception 'Return date must be on or after pickup date'; end if;
  if p_rental_amount is null or p_rental_amount < 0 then raise exception 'Rental amount must be zero or greater'; end if;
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
language plpgsql security definer set search_path = pg_catalog
as $$
declare b public.bookings; paid numeric; result public.payments;
begin
  if public.is_admin() is not true then raise exception 'Admin access required' using errcode='42501'; end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Payment amount must be greater than zero';
  end if;
  if p_payment_method is null or p_payment_method not in ('Cash','UPI') then
    raise exception 'Payment method must be Cash or UPI';
  end if;
  if p_payment_date is null or p_payment_date > (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'Payment date cannot be in the future';
  end if;
  select * into b from public.bookings where id=p_booking_id for update;
  if not found then raise exception 'Booking not found'; end if;
  if b.status='cancelled' then raise exception 'Cannot record payment for a cancelled booking'; end if;
  select coalesce(sum(amount),0) into paid from public.payments where booking_id=p_booking_id;
  if paid + p_amount > b.rental_amount then raise exception 'Payment cannot exceed the pending amount'; end if;
  insert into public.payments(booking_id,amount,payment_method,payment_date,reference_number,notes)
  values(p_booking_id,p_amount,p_payment_method,p_payment_date,nullif(trim(p_reference_number),''),nullif(trim(p_notes),'')) returning * into result;
  return result;
end;
$$;

revoke all on function public.create_booking(uuid,text,text,date,date,numeric,text) from public, anon, authenticated;
revoke all on function public.record_booking_payment(uuid,numeric,text,date,text,text) from public, anon, authenticated;
grant execute on function public.create_booking(uuid,text,text,date,date,numeric,text) to authenticated;
grant execute on function public.record_booking_payment(uuid,numeric,text,date,text,text) to authenticated;

