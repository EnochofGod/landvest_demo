import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { subscriptionId, newROI, reason, adminEmail } = body;

    if (!subscriptionId || !newROI || !adminEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const roiValue = Number(newROI);
    if (isNaN(roiValue) || roiValue <= 0 || roiValue > 100) {
      return NextResponse.json({ error: 'Invalid ROI percentage' }, { status: 400 });
    }

    // Get current subscription to capture old ROI
const { data: subscription, error: fetchError } = await supabase
    .from('subscriptions')
    .select('applied_roi_percent')
    .eq('id', subscriptionId)
    .single();

    if (fetchError || !subscription) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
    }

    const oldROI = subscription.applied_roi_percent;

    if (oldROI === roiValue) {
      return NextResponse.json({ message: 'ROI unchanged', id: subscriptionId }, { status: 200 });
    }

    // Update subscription with new ROI
const { data, error: updateError } = await supabase
    .from('subscriptions')
    .update({ applied_roi_percent: roiValue })
    .eq('id', subscriptionId)
    .select('id')
    .single();

    if (updateError) {
      console.error('ROI update error:', updateError);
      return NextResponse.json({ error: 'Failed to update ROI' }, { status: 500 });
    }

    // Log audit trail
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';

    const { error: auditError } = await supabase
      .from('roi_override_audit')
      .insert({
        subscription_id: subscriptionId,
        admin_email: adminEmail,
        old_roi_percentage: oldROI,
        new_roi_percentage: roiValue,
        reason: reason || 'ROI override by admin',
        ip_address: clientIp,
        user_agent: userAgent,
      });

    if (auditError) {
      console.error('Audit log error:', auditError);
      // Don't fail the request if audit logging fails
    }

    return NextResponse.json({ id: data.id, oldROI, newROI: roiValue }, { status: 200 });
  } catch (err) {
    console.error('ROI override API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const subscriptionId = searchParams.get('subscriptionId');

    if (!subscriptionId) {
      return NextResponse.json({ error: 'subscriptionId required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('roi_override_audit')
      .select('*')
      .eq('subscription_id', subscriptionId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Audit fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch audit logs' }, { status: 500 });
    }

    return NextResponse.json({ audits: data }, { status: 200 });
  } catch (err) {
    console.error('Audit fetch error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}