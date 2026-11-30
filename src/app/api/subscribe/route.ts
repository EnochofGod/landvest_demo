import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

type Json = Record<string, unknown>;

// Return the first present (non-null, non-empty) value among the given keys.
// This lets the API accept both camelCase and snake_case payloads.
function pick(body: Json, keys: string[]): unknown {
  for (const key of keys) {
    const value = body[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function toStr(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  return s === '' ? null : s;
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    let body: Json;
    let kycFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      body = {};
      for (const [key, value] of formData.entries()) {
        if (value instanceof File && value.size > 0) {
          kycFile = value;
        } else {
          try {
            body[key] = JSON.parse(value as string);
          } catch {
            body[key] = value;
          }
        }
      }
    } else {
      body = (await req.json()) as Json;
    }

    // ---- Normalize every field from camelCase OR snake_case ----
    const signatures = (pick(body, ['signatures']) as Record<string, string | undefined>) || {};
    const clientSignature =
      (pick(body, ['signature_data_url', 'signatureDataUrl']) as string | undefined) ??
      signatures.client;

    const normalized = {
      client_name: toStr(pick(body, ['client_name', 'clientName', 'full_name', 'fullName', 'subscriber_name', 'subscriberName'])),
      client_email: toStr(pick(body, ['client_email', 'clientEmail', 'email'])),
      client_phone: toStr(pick(body, ['client_phone', 'clientPhone', 'phone'])),
      client_dob: toStr(pick(body, ['client_dob', 'clientDob', 'date_of_birth', 'dateOfBirth', 'dob'])),
      is_minor: Boolean(pick(body, ['is_minor', 'isMinor']) ?? false),
      guardian_name: toStr(pick(body, ['guardian_name', 'guardianName'])),
      guardian_email: toStr(pick(body, ['guardian_email', 'guardianEmail'])),
      guardian_phone: toStr(pick(body, ['guardian_phone', 'guardianPhone'])),
      realtor_name: toStr(pick(body, ['realtor_name', 'realtorName'])),
      realtor_email: toStr(pick(body, ['realtor_email', 'realtorEmail'])),
      realtor_phone: toStr(pick(body, ['realtor_phone', 'realtorPhone'])),
      realtor_license: toStr(
        pick(body, ['realtor_license', 'realtorLicense', 'license_number', 'licenseNumber', 'license'])
      ),
      property_address: toStr(
        pick(body, ['property_address', 'propertyAddress', 'subscriber_address', 'subscriberAddress'])
      ),
      property_price: toNumber(pick(body, ['property_price', 'propertyPrice', 'investment_amount', 'investmentAmount', 'price'])),
      roi_percentage: toNumber(
        pick(body, ['roi_percentage', 'roiPercentage', 'applied_roi_percent', 'appliedRoiPercent', 'roi'])
      ),
      plan_type: toStr(pick(body, ['plan_type', 'planType'])) || 'monthly',
      down_payment: toNumber(pick(body, ['down_payment', 'downPayment'])),
      monthly_payment: toNumber(pick(body, ['monthly_payment', 'monthlyPayment'])),
      contract_duration: toNumber(pick(body, ['contract_duration', 'contractDuration', 'duration'])),
      status: (toStr(pick(body, ['status'])) || 'pending_verification'),
      created_at: new Date().toISOString(),
    };

    // eslint-disable-next-line no-console
    console.log('[api/subscribe] normalized payload:', JSON.stringify(normalized));

    if (!normalized.client_name) {
      console.error('[api/subscribe] missing client name — refusing insert');
      return NextResponse.json({ error: 'Client name is required' }, { status: 400 });
    }
    if (!normalized.property_address) {
      console.error('[api/subscribe] missing property address — refusing insert');
      return NextResponse.json({ error: 'Property address is required' }, { status: 400 });
    }

    let kycPath: string | null = null;
    if (kycFile) {
      const fileExt = kycFile.name.split('.').pop() || 'pdf';
      const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('kyc-documents')
        .upload(fileName, kycFile, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        console.error('[api/subscribe] KYC upload error:', uploadError);
        return NextResponse.json({ error: 'KYC document upload failed' }, { status: 500 });
      }
      kycPath = uploadData.path;
    }

    // Canonical schema payload (supabase-schema.sql / DOCUMENTATION.md).
    const documentedPayload: Json = {
      client_name: normalized.client_name,
      client_email: normalized.client_email,
      client_phone: normalized.client_phone,
      client_dob: normalized.client_dob,
      is_minor: normalized.is_minor,
      guardian_name: normalized.guardian_name,
      guardian_email: normalized.guardian_email,
      guardian_phone: normalized.guardian_phone,
      realtor_name: normalized.realtor_name,
      realtor_email: normalized.realtor_email,
      realtor_phone: normalized.realtor_phone,
      realtor_license: normalized.realtor_license,
      property_address: normalized.property_address,
      property_price: normalized.property_price,
      roi_percentage: normalized.roi_percentage,
      plan_type: normalized.plan_type,
      down_payment: normalized.down_payment,
      monthly_payment: normalized.monthly_payment,
      contract_duration: normalized.contract_duration,
      status: normalized.status,
      signatures: { ...signatures, client: clientSignature ?? signatures.client },
      kyc_document_path: kycPath,
      created_at: normalized.created_at,
    };

    // Legacy payload for older deployments that only expose subscriber_* columns.
    const legacyPayload: Json = {
      subscriber_name: normalized.client_name,
      subscriber_address: normalized.property_address,
      is_minor: normalized.is_minor,
      realtor_id: toStr(pick(body, ['realtor_id', 'realtorId'])),
      product_id: toStr(pick(body, ['product_id', 'productId'])),
      investment_amount: normalized.property_price,
      allocated_sqm: toNumber(pick(body, ['allocated_sqm', 'allocatedSqm'])),
      applied_roi_percent: normalized.roi_percentage,
      payment_status: 'pending',
      signature_data_url: clientSignature ?? null,
      status: normalized.status,
      created_at: normalized.created_at,
      id_doc_path: kycPath || 'kyc-documents/none',
      kyc_document_path: kycPath,
    };

    // Attempt the most complete payload first, then fall back. Every failure is
    // logged with the precise database error so missing columns are never silent.
    const attempts: { label: string; payload: Json }[] = [
      { label: 'combined', payload: { ...legacyPayload, ...documentedPayload } },
      { label: 'documented', payload: documentedPayload },
      { label: 'legacy', payload: legacyPayload },
    ];

    let inserted: { id: string } | null = null;
    let lastError: unknown = null;

    for (const attempt of attempts) {
      const { data, error } = await supabase
        .from('subscriptions')
        .insert(attempt.payload)
        .select('id')
        .single();

      if (!error && data) {
        inserted = data;
        if (attempt.label !== 'combined') {
          console.warn(
            `[api/subscribe] insert succeeded with "${attempt.label}" payload. ` +
              'The "combined"/"documented" payload was rejected — run supabase-migration.sql ' +
              'to add the missing columns so all fields persist.'
          );
        }
        break;
      }

      lastError = error;
      const e = error as { message?: string; code?: string; details?: string; hint?: string } | null;
      console.error(
        `[api/subscribe] insert attempt "${attempt.label}" failed:`,
        JSON.stringify({ message: e?.message, code: e?.code, details: e?.details, hint: e?.hint })
      );
    }

    if (!inserted) {
      console.error('[api/subscribe] all insert attempts failed:', lastError);
      return NextResponse.json(
        { error: 'Failed to create agreement', detail: (lastError as { message?: string })?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: inserted.id }, { status: 201 });
  } catch (err) {
    console.error('[api/subscribe] unhandled error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}