-- Financial Life Tracker initial schema
-- Run this in Supabase SQL editor or as migration.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  amount numeric(14,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  investment_name text not null,
  investment_type text not null,
  invested_amount numeric(14,2) not null default 0,
  current_value numeric(14,2) not null default 0,
  monthly_sip_amount numeric(14,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stock_holdings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ticker text not null,
  company_name text not null,
  quantity numeric(14,4) not null,
  buy_price numeric(14,2) not null,
  buy_date date not null,
  current_price numeric(14,2) not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  loan_name text not null,
  lender text not null,
  original_amount numeric(14,2) not null,
  interest_rate numeric(5,2) not null,
  emi numeric(14,2) not null,
  tenure_months int not null,
  start_date date not null,
  remaining_balance numeric(14,2) not null,
  due_date date not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.borrow_lend_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  person_name text not null,
  amount numeric(14,2) not null,
  type text not null check (type in ('Borrow', 'Lend')),
  transaction_date date not null,
  due_date date not null,
  payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Paid', 'Overdue')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.insurance_policies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  policy_name text not null,
  policy_type text not null,
  provider text not null,
  premium_amount numeric(14,2) not null,
  coverage_amount numeric(14,2) not null,
  payment_frequency text not null,
  amount_paid numeric(14,2) not null default 0,
  start_date date not null,
  renewal_date date not null,
  status text not null default 'Active' check (status in ('Active', 'Lapsed', 'Pending')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (category in ('SIP', 'EMI', 'Insurance', 'Borrow/Lend')),
  due_date date not null,
  amount numeric(14,2),
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.uploaded_statement_imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  statement_type text not null,
  extraction_status text not null default 'pending' check (extraction_status in ('pending', 'processed', 'failed')),
  extracted_preview jsonb,
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.assets enable row level security;
alter table public.investments enable row level security;
alter table public.stock_holdings enable row level security;
alter table public.loans enable row level security;
alter table public.borrow_lend_entries enable row level security;
alter table public.insurance_policies enable row level security;
alter table public.reminders enable row level security;
alter table public.uploaded_statement_imports enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

create policy "assets_owner_all" on public.assets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "investments_owner_all" on public.investments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "stock_holdings_owner_all" on public.stock_holdings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "loans_owner_all" on public.loans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "borrow_lend_owner_all" on public.borrow_lend_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "insurance_owner_all" on public.insurance_policies for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "reminders_owner_all" on public.reminders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "imports_owner_all" on public.uploaded_statement_imports for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
