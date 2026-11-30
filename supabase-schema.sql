-- Landvest Co-Ownership Platform Database Schema
-- Run this in Supabase SQL Editor

-- ============================================
-- SUBSCRIPTIONS TABLE
-- ============================================
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  -- Client Information
  client_id uuid references auth.users(id),
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  client_dob date not null,
  is_minor boolean default false,
  guardian_name text,
  guardian_email text,
  guardian_phone text,
  
  -- Realtor Information
  realtor_name text,
  realtor_email text,
  realtor_phone text,
  realtor_license text,
  
  -- Property Information
  property_address text not null,
  property_price numeric not null,
  
  -- Financial Terms
  roi_percentage numeric not null,
  plan_type text check (plan_type in ('monthly', 'quarterly', 'yearly')) default 'monthly',
  down_payment numeric not null,
  monthly_payment numeric not null,
  contract_duration integer not null,
  
  -- Status & Workflow
  status text check (status in ('draft', 'pending_verification', 'verified', 'active', 'completed')) default 'draft',
  
  -- Signatures (base64 PNG data URLs)
  signatures jsonb default '{}'::jsonb,
  
  -- KYC Document
  kyc_document_path text,
  
  -- Execution
  signed_at timestamp with time zone,
  
  -- Lock-in / Exit Terms
  lock_in_period_months integer default 12,
  early_exit_penalty_percentage numeric default 5,
  auto_renewal boolean default false
);

-- ============================================
-- ROI OVERRIDE AUDIT TABLE
-- ============================================
create table if not exists roi_override_audit (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  subscription_id uuid not null references subscriptions(id) on delete cascade,
  admin_user_id uuid references auth.users(id),
  admin_email text not null,
  old_roi_percentage numeric not null,
  new_roi_percentage numeric not null,
  reason text,
  ip_address text,
  user_agent text
);

-- ============================================
-- INDEXES
-- ============================================
create index if not exists idx_subscriptions_status on subscriptions(status);
create index if not exists idx_subscriptions_client_email on subscriptions(client_email);
create index if not exists idx_subscriptions_created_at on subscriptions(created_at desc);
create index if not exists idx_roi_override_audit_subscription on roi_override_audit(subscription_id);
create index if not exists idx_roi_override_audit_created_at on roi_override_audit(created_at desc);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Grant table-level privileges to anon role
grant usage on schema public to anon;
grant select, insert, update on public.subscriptions to anon;
grant select, insert on public.roi_override_audit to anon;

-- ============================================
-- SUBSCRIPTIONS POLICIES
-- ============================================

-- Public read access for agreement preview (by ID)
create policy "Public can view agreement by ID" on subscriptions
  for select using (true);

-- Admin full access (using service role or authenticated admin)
-- For demo: allow all operations for authenticated users
-- In production, restrict to specific admin roles
create policy "Authenticated users can insert subscriptions" on subscriptions
  for insert with check (auth.role() = 'authenticated' or auth.role() = 'anon');

create policy "Authenticated users can update subscriptions" on subscriptions
  for update using (auth.role() = 'authenticated' or auth.role() = 'anon');

create policy "Authenticated users can delete subscriptions" on subscriptions
  for delete using (auth.role() = 'authenticated');

-- Allow anon (public) to insert for the wizard submission
create policy "Public can submit agreements" on subscriptions
  for insert with check (true);

-- Allow anon to update for admin actions (verification, signing, ROI override)
-- In production, use service role key on server-side
create policy "Public can update for admin workflow" on subscriptions
  for update using (true);

-- ============================================
-- ROI OVERRIDE AUDIT POLICIES
-- ============================================

-- Admin can view all audit logs
create policy "Authenticated can view audit logs" on roi_override_audit
  for select using (auth.role() = 'authenticated');

-- Allow insert for audit logging (server-side with service role)
create policy "Service role can insert audit logs" on roi_override_audit
  for insert with check (auth.role() = 'service_role');

-- For demo: allow authenticated to insert audit logs
create policy "Authenticated can insert audit logs" on roi_override_audit
  for insert with check (auth.role() = 'authenticated');

-- ============================================
-- STORAGE BUCKET FOR KYC DOCUMENTS
-- ============================================

-- Run in Supabase Dashboard > Storage or via SQL:
-- insert into storage.buckets (id, name, public) values ('kyc-documents', 'kyc-documents', false);

-- Storage policies for kyc-documents bucket
-- (Run these in Supabase Dashboard > Storage > Policies)

-- Policy: "Authenticated users can upload KYC documents"
-- CREATE POLICY "Authenticated users can upload KYC documents"
-- ON storage.objects FOR INSERT
-- WITH CHECK (bucket_id = 'kyc-documents' AND auth.role() = 'authenticated');

-- Policy: "Authenticated users can view KYC documents"
-- CREATE POLICY "Authenticated users can view KYC documents"
-- ON storage.objects FOR SELECT
-- USING (bucket_id = 'kyc-documents' AND auth.role() = 'authenticated');

-- Policy: "Service role can manage all KYC documents"
-- CREATE POLICY "Service role can manage KYC documents"
-- ON storage.objects FOR ALL
-- USING (bucket_id = 'kyc-documents' AND auth.role() = 'service_role');

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists update_subscriptions_updated_at on subscriptions;
create trigger update_subscriptions_updated_at
  before update on subscriptions
  for each row
  execute function update_updated_at_column();

-- ============================================
-- VERIFICATION: Test the schema
-- ============================================
-- select * from subscriptions limit 1;
-- select * from roi_override_audit limit 1;