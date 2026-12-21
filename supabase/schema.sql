-- RealKing90 Supabase schema
-- Run this in the Supabase SQL editor before enabling production lead storage.

create extension if not exists pgcrypto;

create table if not exists public.listings (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  market text not null check (market in ('Dubai', 'New York', 'Jeddah', 'Riyadh', 'Madrid', 'Catalonia', 'Beijing', 'Munich')),
  price text not null,
  beds integer not null default 0,
  baths integer not null default 0,
  size text not null default '',
  property_type text not null default '',
  description text not null default '',
  image_url text not null default '',
  featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_type text not null check (lead_type in ('buyer', 'seller')),
  name text not null,
  email text not null,
  phone text,
  market text not null,
  budget text,
  property_type text,
  timeline text,
  message text,
  source text not null default 'realking90.com',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists listings_market_idx on public.listings (market);
create index if not exists listings_featured_idx on public.listings (featured desc, created_at desc);
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_email_idx on public.leads (email);

alter table public.listings enable row level security;
alter table public.leads enable row level security;

-- Public users can read active listings.
drop policy if exists "Public can read active listings" on public.listings;
create policy "Public can read active listings"
  on public.listings for select
  using (is_active = true);

-- Leads are written through the Cloudflare Worker with the service role key.
-- Do not add public read policies for leads.
