-- Phase 4.5: owner-managed homepage hero image setting.
-- Run manually in the Supabase SQL editor after reviewing. This migration is not run by the app.

create table if not exists public.site_settings (
  setting_key text primary key,
  setting_value text not null,
  updated_at timestamptz not null default now(),
  constraint site_settings_homepage_hero_key check (setting_key = 'homepage_hero_image'),
  constraint site_settings_hero_path check (setting_value like 'site/homepage-hero-%')
);

alter table public.site_settings enable row level security;
revoke all on table public.site_settings from anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant insert, update on table public.site_settings to authenticated;

drop policy if exists "public reads homepage hero setting" on public.site_settings;
create policy "public reads homepage hero setting"
  on public.site_settings for select to anon, authenticated
  using (setting_key = 'homepage_hero_image');

drop policy if exists "admins insert homepage hero setting" on public.site_settings;
create policy "admins insert homepage hero setting"
  on public.site_settings for insert to authenticated
  with check (setting_key = 'homepage_hero_image' and (select public.is_admin()));

drop policy if exists "admins update homepage hero setting" on public.site_settings;
create policy "admins update homepage hero setting"
  on public.site_settings for update to authenticated
  using (setting_key = 'homepage_hero_image' and (select public.is_admin()))
  with check (setting_key = 'homepage_hero_image' and (select public.is_admin()));

create or replace function public.set_site_settings_updated_at()
returns trigger language plpgsql set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at before update on public.site_settings
for each row execute function public.set_site_settings_updated_at();

notify pgrst, 'reload schema';
