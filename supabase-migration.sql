-- Landvest: idempotent migration to ensure the subscriptions table exposes every
-- column the wizard captures and the Agreement Review renders.
--
-- Run this once in the Supabase SQL Editor (Dashboard > SQL Editor). Every
-- statement uses IF NOT EXISTS, so it is safe to run repeatedly and safe to run
-- against a database that was created from supabase-schema.sql.

alter table public.subscriptions
  add column if not exists client_name text,
  add column if not exists client_email text,
  add column if not exists client_phone text,
  add column if not exists client_dob date,
  add column if not exists guardian_name text,
  add column if not exists guardian_email text,
  add column if not exists guardian_phone text,
  add column if not exists realtor_name text,
  add column if not exists realtor_email text,
  add column if not exists realtor_phone text,
  add column if not exists realtor_license text,
  add column if not exists property_address text,
  add column if not exists property_price numeric,
  add column if not exists roi_percentage numeric,
  add column if not exists plan_type text,
  add column if not exists down_payment numeric,
  add column if not exists monthly_payment numeric,
  add column if not exists contract_duration integer,
  add column if not exists signatures jsonb default '{}'::jsonb,
  add column if not exists kyc_document_path text,
  add column if not exists signed_at timestamp with time zone,
  add column if not exists lock_in_period_months integer default 12,
  add column if not exists early_exit_penalty_percentage numeric default 5,
  add column if not exists auto_renewal boolean default false;

-- Backfill the canonical columns from the legacy subscriber_* columns so that
-- existing records render correctly in the Agreement Review modal too.
update public.subscriptions set
  client_name = coalesce(client_name, subscriber_name),
  client_email = coalesce(client_email, ''),
  client_phone = coalesce(client_phone, ''),
  property_address = coalesce(property_address, subscriber_address),
  property_price = coalesce(property_price, investment_amount, 0),
  roi_percentage = coalesce(roi_percentage, applied_roi_percent, 0),
  plan_type = coalesce(plan_type, 'monthly'),
  down_payment = coalesce(down_payment, 0),
  monthly_payment = coalesce(monthly_payment, 0),
  contract_duration = coalesce(contract_duration, 0)
where
  client_name is null
  or property_address is null
  or property_price is null
  or roi_percentage is null
  or contract_duration is null;

-- Optional: a realtors table + relationship so `select('*, realtors(*)')` works
-- and realtor details can be joined. Safe to run; ignored if it already exists.
create table if not exists public.realtors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  full_name text,
  email text,
  phone text,
  realtor_code text
);

alter table public.subscriptions
  add column if not exists realtor_id uuid references public.realtors(id);

-- Verification helper (uncomment to inspect a row):
-- select client_name, client_email, realtor_phone, contract_duration, down_payment, monthly_payment
-- from public.subscriptions order by created_at desc limit 5;