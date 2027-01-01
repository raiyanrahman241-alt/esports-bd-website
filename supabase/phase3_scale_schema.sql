-- ============================================================================
-- E-SPORTS BANGLADESH (ESBD) — PHASE 3 POSTGRESQL SCALE SCHEMA
-- Run inside Supabase Dashboard → SQL Editor when migrating off JSON snapshots
-- ============================================================================

create table if not exists public.products (
  id text primary key,
  name text not null,
  title text not null,
  brand text not null default 'ESBD Official',
  category text not null default 'Accessories',
  price numeric(12,2) not null default 0,
  old_price numeric(12,2) not null default 0,
  stock integer not null default 0,
  in_stock boolean not null default true,
  badge text,
  warranty text,
  specs jsonb not null default '[]'::jsonb,
  description text,
  image_url text,
  tournament_approved boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_brand on public.products (brand);

create table if not exists public.product_orders (
  id text primary key,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  brand text,
  quantity integer not null default 1,
  unit_price_bdt numeric(12,2) not null default 0,
  total_bdt numeric(12,2) not null default 0,
  customer_name text not null,
  customer_phone text,
  delivery_address text,
  payment_method text not null default 'cash_on_delivery',
  trx_id text,
  status text not null default 'confirmed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.product_orders (status);
create index if not exists idx_orders_created_at on public.product_orders (created_at desc);

create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  email text not null,
  phone text,
  company text,
  subject text not null default 'Partnership Inquiry',
  message text not null,
  status text not null default 'new',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_status on public.contact_messages (status);
create index if not exists idx_contact_created_at on public.contact_messages (created_at desc);

create table if not exists public.audit_logs (
  id text primary key,
  actor text not null default 'ESBD_Admin',
  action text not null,
  target text,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_created_at on public.audit_logs (created_at desc);

-- Enable Row Level Security (configure service_role / policies before client-side access)
alter table public.products enable row level security;
alter table public.product_orders enable row level security;
alter table public.contact_messages enable row level security;
alter table public.audit_logs enable row level security;

-- Public read access for active shop catalog only
drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);
