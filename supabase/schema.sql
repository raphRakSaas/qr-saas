-- ============================================================
-- QR-SaaS — Schéma Supabase (NOUVELLES tables uniquement)
-- S'intègre avec les tables existantes :
--   • auth.users  (+ triggers sync_public_profile existants)
--   • public.public_profile
--   • public.organizations
-- ============================================================

-- ── Extensions ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Enum : type d'activité (scalable au-delà de la restauration) ──
create type public.business_type as enum ('restaurant', 'shop', 'service', 'other');

-- ════════════════════════════════════════════════════════════
-- 1. BUSINESSES  (restaurants, boutiques, services…)
--    Rattaché à une organization (qui elle-même a un owner_id → public_profile)
-- ════════════════════════════════════════════════════════════
create table public.businesses (
  id                       uuid primary key default uuid_generate_v4(),
  organization_id          uuid not null references public.organizations(id) on delete cascade,
  type                     public.business_type not null default 'restaurant',
  name                     text not null,
  slug                     text not null unique,
  logo                     text,
  phone                    text,
  whatsapp_number          text,
  address                  text,
  hours_summary            text,
  is_open                  boolean not null default true,
  response_time_minutes    integer not null default 5,
  theme_accent_color       text,
  theme_accent_color_hover text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create index idx_businesses_slug on public.businesses(slug);
create index idx_businesses_org  on public.businesses(organization_id);

-- ════════════════════════════════════════════════════════════
-- 2. BUSINESS_SCHEDULES  (horaires hebdomadaires)
-- ════════════════════════════════════════════════════════════
create table public.business_schedules (
  id           uuid primary key default uuid_generate_v4(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  day_of_week  text not null,
  hours        text,
  sort_order   integer not null default 0,
  unique(business_id, day_of_week)
);

create index idx_schedules_business on public.business_schedules(business_id);

-- ════════════════════════════════════════════════════════════
-- 3. CATEGORIES
-- ════════════════════════════════════════════════════════════
create table public.categories (
  id          uuid primary key default uuid_generate_v4(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  label       text not null,
  image       text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create index idx_categories_business on public.categories(business_id);

-- ════════════════════════════════════════════════════════════
-- 4. PRODUCTS
-- ════════════════════════════════════════════════════════════
create table public.products (
  id              uuid primary key default uuid_generate_v4(),
  category_id     uuid not null references public.categories(id) on delete cascade,
  business_id     uuid not null references public.businesses(id) on delete cascade,
  name            text not null,
  description     text,
  price           numeric(10,2) not null default 0,
  is_unavailable  boolean not null default false,
  is_featured     boolean not null default false,
  is_promoted     boolean not null default false,
  is_popular      boolean not null default false,
  promotion_price numeric(10,2),
  images          text[] not null default '{}',
  ingredients     text[] not null default '{}',
  allergens       text[] not null default '{}',
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_products_business on public.products(business_id);
create index idx_products_category on public.products(category_id);


-- ════════════════════════════════════════════════════════════
-- TRIGGERS  (updated_at automatique sur les nouvelles tables)
-- ════════════════════════════════════════════════════════════

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at before update on public.businesses
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.products
  for each row execute function public.handle_updated_at();


-- ════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY  (RLS)
-- ════════════════════════════════════════════════════════════

alter table public.businesses         enable row level security;
alter table public.business_schedules enable row level security;
alter table public.categories         enable row level security;
alter table public.products           enable row level security;

-- ── businesses (lecture publique, écriture via organization owner) ──

create policy "Lecture publique des businesses"
  on public.businesses for select
  to anon, authenticated
  using (true);

create policy "Insertion par le propriétaire de l'organisation"
  on public.businesses for insert
  to authenticated
  with check (
    exists (
      select 1 from public.organizations
      where id = businesses.organization_id
        and owner_id = auth.uid()
    )
  );

create policy "Mise à jour par le propriétaire de l'organisation"
  on public.businesses for update
  to authenticated
  using (
    exists (
      select 1 from public.organizations
      where id = businesses.organization_id
        and owner_id = auth.uid()
    )
  );

create policy "Suppression par le propriétaire de l'organisation"
  on public.businesses for delete
  to authenticated
  using (
    exists (
      select 1 from public.organizations
      where id = businesses.organization_id
        and owner_id = auth.uid()
    )
  );

-- ── business_schedules (lecture publique, écriture owner via org) ──

create policy "Lecture publique des horaires"
  on public.business_schedules for select
  to anon, authenticated
  using (true);

create policy "Insertion horaires par le propriétaire"
  on public.business_schedules for insert
  to authenticated
  with check (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = business_schedules.business_id
        and o.owner_id = auth.uid()
    )
  );

create policy "Mise à jour horaires par le propriétaire"
  on public.business_schedules for update
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = business_schedules.business_id
        and o.owner_id = auth.uid()
    )
  );

create policy "Suppression horaires par le propriétaire"
  on public.business_schedules for delete
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = business_schedules.business_id
        and o.owner_id = auth.uid()
    )
  );

-- ── categories (lecture publique, écriture owner via org) ──

create policy "Lecture publique des catégories"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "Insertion catégorie par le propriétaire"
  on public.categories for insert
  to authenticated
  with check (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = categories.business_id
        and o.owner_id = auth.uid()
    )
  );

create policy "Mise à jour catégorie par le propriétaire"
  on public.categories for update
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = categories.business_id
        and o.owner_id = auth.uid()
    )
  );

create policy "Suppression catégorie par le propriétaire"
  on public.categories for delete
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = categories.business_id
        and o.owner_id = auth.uid()
    )
  );

-- ── products (lecture publique, écriture owner via org) ──

create policy "Lecture publique des produits"
  on public.products for select
  to anon, authenticated
  using (true);

create policy "Insertion produit par le propriétaire"
  on public.products for insert
  to authenticated
  with check (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = products.business_id
        and o.owner_id = auth.uid()
    )
  );

create policy "Mise à jour produit par le propriétaire"
  on public.products for update
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = products.business_id
        and o.owner_id = auth.uid()
    )
  );

create policy "Suppression produit par le propriétaire"
  on public.products for delete
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      join public.organizations o on o.id = b.organization_id
      where b.id = products.business_id
        and o.owner_id = auth.uid()
    )
  );
