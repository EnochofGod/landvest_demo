import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'public-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Subscription = {
  id: string;
  created_at: string;
  subscriber_name: string;
  subscriber_address: string;
  is_minor: boolean;
  minor_name?: string | null;
  id_doc_path?: string | null;
  realtor_id?: string | null;
  product_id?: string | null;
  investment_amount: number | string;
  allocated_sqm?: number | string | null;
  applied_roi_percent: number | string;
  payment_status?: string;
  signature_data_url?: string | null;
  kyc_document_path?: string | null;
  status: 'pending_verification' | 'verified' | 'active' | 'completed' | string;
  // legacy/optional fields
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  client_dob?: string | null;
  guardian_name?: string | null;
  guardian_email?: string | null;
  guardian_phone?: string | null;
  realtor_name?: string | null;
  realtor_email?: string | null;
  realtor_phone?: string | null;
  realtor_license?: string | null;
  property_address?: string;
  property_price?: number;
  roi_percentage?: number;
  plan_type?: string;
  down_payment?: number;
  monthly_payment?: number;
  contract_duration?: number;
  lock_in_period_months?: number;
  early_exit_penalty_percentage?: number;
  auto_renewal?: boolean;
  signatures?: { client?: string; guardian?: string; realtor?: string; admin?: string };
  signed_at?: string;
  realtors?: {
    id?: string;
    full_name?: string;
    name?: string;
    email?: string;
    phone?: string;
    phone_number?: string;
    realtor_code?: string;
    license_number?: string;
    license?: string;
  } | null;
};

export type ROIOverrideAudit = {
  id: string;
  created_at: string;
  subscription_id: string;
  admin_user_id?: string;
  admin_email: string;
  old_roi_percentage: number;
  new_roi_percentage: number;
  reason?: string;
  ip_address?: string;
  user_agent?: string;
};