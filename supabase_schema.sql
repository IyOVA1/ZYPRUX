-- ZYPRUX Interactive — Supabase Database Schema (MVP)
-- Run this once in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Member Profiles (linked to auth.users)
create table if not exists public.member_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null default '',
  role text not null default 'member' check (role in ('admin', 'member')),
  is_active boolean not null default true,
  can_manage_projects boolean not null default true,
  can_manage_categories boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Categories (dynamic, lockable)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  layout_type text not null default 'product'
    check (layout_type in ('image', 'product', 'screenshot', 'showcase', 'compact')),
  is_locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Projects (dual status systems)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text not null default '',
  full_description text not null default '',
  category_id uuid references public.categories(id) on delete restrict,
  cover_image text not null default '',
  screenshots jsonb not null default '[]'::jsonb,
  external_url text not null default '',
  dev_status text not null default 'In Development'
    check (dev_status in ('In Development', 'Experimental', 'Prototype', 'Released', 'Discontinued')),
  pub_status text not null default 'Draft'
    check (pub_status in ('Draft', 'Published', 'Archived')),
  is_featured boolean not null default false,
  created_by uuid references public.member_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Site Settings (single row id = 1, empty defaults)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  site_title text not null default 'ZYPRUX Interactive',
  tagline text not null default 'Ideas engineered into experiences.',
  intro_text text not null default '',
  about_text text not null default '',
  footer_text text not null default '© ZYPRUX Interactive. All rights reserved.',
  logo_url text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- 5. Configurable External Links (Social, Join Us, Support Us, etc.)
create table if not exists public.site_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  link_type text not null default 'social'
    check (link_type in ('social', 'join', 'support', 'other')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 6. Activity Logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.member_profiles(id) on delete set null,
  actor_email text not null default '',
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

-- Prevent deleting locked categories
create or replace function public.prevent_locked_category_delete()
returns trigger language plpgsql as $$
begin
  if old.is_locked then
    raise exception 'Locked categories cannot be deleted. Unlock it first.';
  end if;
  return old;
end;
$$;

drop trigger if exists trg_prevent_locked_category_delete on public.categories;
create trigger trg_prevent_locked_category_delete
before delete on public.categories
for each row execute function public.prevent_locked_category_delete();

-- Helper functions for RLS
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.member_profiles
    where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

create or replace function public.is_active_member()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.member_profiles
    where id = auth.uid() and is_active = true
  );
$$;

-- Safe public check: has the first admin been created yet?
create or replace function public.is_initialized()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.member_profiles);
$$;

-- One-time admin bootstrap RPC (permanently locks after 1st account exists)
create or replace function public.bootstrap_first_admin(p_display_name text default 'Founder')
returns json language plpgsql security definer as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
begin
  if v_uid is null then
    raise exception 'Not authenticated.';
  end if;
  if exists (select 1 from public.member_profiles) then
    raise exception 'Initialization already completed. Contact an administrator.';
  end if;
  select email into v_email from auth.users where id = v_uid;
  insert into public.member_profiles (id, email, display_name, role, is_active, can_manage_projects, can_manage_categories)
  values (v_uid, v_email, coalesce(nullif(trim(p_display_name), ''), 'Founder'), 'admin', true, true, true);
  insert into public.activity_logs (actor_id, actor_email, action, details)
  values (v_uid, v_email, 'system.initialized', 'First administrator account established.');
  return json_build_object('ok', true);
end;
$$;

grant execute on function public.is_initialized() to anon, authenticated;
grant execute on function public.bootstrap_first_admin(text) to authenticated;

-- Enable Row Level Security (RLS) on all tables
alter table public.member_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.site_settings enable row level security;
alter table public.site_links enable row level security;
alter table public.activity_logs enable row level security;

-- RLS Policies: Public Read where intended
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read published projects" on public.projects for select
  using (pub_status = 'Published' or public.is_active_member());
create policy "Public read settings" on public.site_settings for select using (true);
create policy "Public read links" on public.site_links for select using (true);

-- Member Profiles policies
create policy "Members read own or admin reads all" on public.member_profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "Admin manages members" on public.member_profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- Categories policies
create policy "Authorized manage categories" on public.categories for insert
  with check (
    public.is_admin() or exists (
      select 1 from public.member_profiles
      where id = auth.uid() and is_active = true and can_manage_categories = true
    )
  );
create policy "Authorized update categories" on public.categories for update
  using (
    public.is_admin() or exists (
      select 1 from public.member_profiles
      where id = auth.uid() and is_active = true and can_manage_categories = true
    )
  );
create policy "Authorized delete categories" on public.categories for delete
  using (
    public.is_admin() or exists (
      select 1 from public.member_profiles
      where id = auth.uid() and is_active = true and can_manage_categories = true
    )
  );

-- Projects policies
create policy "Authorized manage projects" on public.projects for all
  using (
    public.is_admin() or exists (
      select 1 from public.member_profiles
      where id = auth.uid() and is_active = true and can_manage_projects = true
    )
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.member_profiles
      where id = auth.uid() and is_active = true and can_manage_projects = true
    )
  );

-- Site Settings & Links (Admin only write)
create policy "Admin update settings" on public.site_settings for update
  using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage links" on public.site_links for all
  using (public.is_admin()) with check (public.is_admin());

-- Activity Logs
create policy "Members read activity" on public.activity_logs for select
  using (public.is_active_member());
create policy "Members insert activity" on public.activity_logs for insert
  with check (public.is_active_member());

-- Storage Bucket for project images
insert into storage.buckets (id, name, public)
values ('project-media', 'project-media', true)
on conflict (id) do nothing;

create policy "Public read project media" on storage.objects for select
  using (bucket_id = 'project-media');
create policy "Members upload project media" on storage.objects for insert
  with check (bucket_id = 'project-media' and public.is_active_member());
create policy "Members delete project media" on storage.objects for delete
  using (bucket_id = 'project-media' and public.is_active_member());
