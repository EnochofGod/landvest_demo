'use client';

import { Subscription } from '@/lib/supabase';

interface AgreementTemplateProps {
  data: Subscription;
  showSignatures?: boolean;
  className?: string;
  forPrint?: boolean;
}

function SignatureBlock({ label, name, signature, color }: { label: string; name: string; signature?: string; color: string }) {
  const colorClasses: Record<string, string> = {
    primary: 'border-primary/20 bg-primary/5',
    accent: 'border-accent/20 bg-accent-light/20',
    'yellow-500': 'border-yellow-200 bg-yellow-50',
  };
  const cls = colorClasses[color] || 'border-gray-200 bg-gray-50';

  return (
    <div className={`p-5 rounded-xl border ${cls}`}>
      <p className="text-sm text-primary/60 mb-2">{label}</p>
      <div className="border-b-2 border-gray-200 h-20 flex items-end relative mb-2">
        {signature ? (
          <img src={signature} alt={`${name} signature`} className="h-20 max-w-full object-contain" />
        ) : (
          <div className="w-full h-full flex items-end justify-center text-primary/30 italic text-sm">
            <span className="border-b border-dashed border-primary/30 w-3/4">Pending signature</span>
          </div>
        )}
      </div>
      <p className="text-xs text-primary/50 text-center font-medium">{name}</p>
    </div>
  );
}

type AgreementSource = Subscription & {
  email?: string;
  phone?: string;
  date_of_birth?: string | null;
};

export function AgreementTemplate({ data: rawData, showSignatures = true, className = '', forPrint = false }: AgreementTemplateProps) {
  const src: AgreementSource = rawData;
  const realtor = src.realtors || {};

  const propertyPrice = Number(src.investment_amount ?? src.property_price ?? 0) || 0;
  const roiPercentage = Number(src.applied_roi_percent ?? src.roi_percentage ?? 0) || 0;
  const contractDuration = Number(src.contract_duration ?? 0) || 0;

  let downPayment = Number(src.down_payment ?? 0) || 0;
  let monthlyPayment = Number(src.monthly_payment ?? 0) || 0;

  // Derive the financial terms from price, ROI and duration when they were not
  // persisted with the subscription (e.g. legacy records).
  if ((!downPayment || !monthlyPayment) && propertyPrice > 0 && contractDuration > 0) {
    const totalROI = propertyPrice * (roiPercentage / 100) * (contractDuration / 12);
    const totalAmount = propertyPrice + totalROI;
    downPayment = Math.round(totalAmount * 0.2);
    monthlyPayment = Math.round((totalAmount - downPayment) / contractDuration);
  }

  const data = {
    ...src,
    client_name: src.subscriber_name || src.client_name || 'N/A',
    client_email: src.client_email || src.email || 'N/A',
    client_phone: src.client_phone || src.phone || 'N/A',
    client_dob: src.client_dob || src.date_of_birth || null,
    property_address: src.subscriber_address || src.property_address || 'N/A',
    property_price: propertyPrice,
    roi_percentage: roiPercentage,
    plan_type: src.plan_type || 'monthly',
    contract_duration: contractDuration,
    down_payment: downPayment,
    monthly_payment: monthlyPayment,
    realtor_name: realtor.full_name || realtor.name || src.realtor_name || 'N/A',
    realtor_email: realtor.email || src.realtor_email || 'N/A',
    realtor_phone: realtor.phone || realtor.phone_number || src.realtor_phone || 'N/A',
    realtor_license: realtor.realtor_code || realtor.license_number || realtor.license || src.realtor_license || 'N/A',
    signatures: {
      ...(src.signatures || {}),
      client: src.signatures?.client || src.signature_data_url || undefined,
    },
  };
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(value);
  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  const totalContractValue = data.down_payment + data.monthly_payment * data.contract_duration;

  const baseStyles = forPrint ? 'max-w-4xl mx-auto p-8 bg-white' : `w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 bg-white ${className}`;

  return (
    <div className={baseStyles} style={{ fontFamily: 'Georgia, serif', lineHeight: '1.7' }}>
      <div className="mb-10 pb-8 border-b-2 border-primary">
        <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
          <img
            src="/landvest-logo.jpg"
            alt="Landvest Intercontinental logo"
            className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl object-contain shrink-0"
          />
          <div className="text-center">
            <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-primary">Landvest Intercontinental</h1>
            <p className="text-accent-dark text-xs sm:text-sm font-medium">Building Wealth Through Real Estate</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary via-primary-light to-primary rounded-xl p-4 sm:p-6 text-center text-white">
          <h2 className="font-display text-lg sm:text-2xl font-bold tracking-tight mb-2">CO-OWNERSHIP AGREEMENT</h2>
          <h3 className="text-base sm:text-lg font-medium opacity-90 mb-2">Schedule A - Property Co-Ownership Terms</h3>
          <div className="flex items-center justify-center gap-6 mt-4 text-sm opacity-80 flex-wrap">
            <span>Agreement ID: <span className="font-mono font-semibold">{data.id.slice(0, 8).toUpperCase()}</span></span>
            <span>Date: {formatDate(data.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-10">
        <section className="border-b border-gray-200 pb-8">
          <h3 className="font-display text-lg sm:text-xl font-bold text-primary mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-accent-light rounded-lg flex items-center justify-center text-accent-dark font-bold">1</span>
            PARTIES TO THE AGREEMENT
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-primary/5 rounded-xl border border-primary/10">
              <h4 className="font-semibold text-primary mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Client (Co-Owner)
              </h4>
              <dl className="space-y-3 text-sm">
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Full Name</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.client_name}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Email</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.client_email}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Phone</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.client_phone}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Date of Birth</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{formatDate(data.client_dob)}</dd>
                </div>
                {data.is_minor && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="font-semibold text-yellow-800 flex items-center gap-2 mb-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      MINOR - Guardian Required
                    </p>
                    <dl className="space-y-1 text-sm text-yellow-700">
                      <div className="flex flex-wrap justify-between gap-x-4">
                        <dt>Guardian Name</dt>
                        <dd className="font-medium">{data.guardian_name}</dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-x-4">
                        <dt>Guardian Email</dt>
                        <dd className="font-medium">{data.guardian_email}</dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-x-4">
                        <dt>Guardian Phone</dt>
                        <dd className="font-medium">{data.guardian_phone}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </dl>
            </div>

            <div className="p-6 bg-accent-light/20 rounded-xl border border-accent/20">
              <h4 className="font-semibold text-primary mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                Realtor (Intermediary)
              </h4>
              <dl className="space-y-3 text-sm">
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Full Name</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.realtor_name}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Email</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.realtor_email}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-primary/10">
                  <dt className="text-primary/60">Phone</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.realtor_phone}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 py-2">
                  <dt className="text-primary/60">License Number</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{data.realtor_license}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="border-b border-gray-200 pb-8">
          <h3 className="font-display text-lg sm:text-xl font-bold text-primary mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-accent-light rounded-lg flex items-center justify-center text-accent-dark font-bold">2</span>
            PROPERTY DESCRIPTION
          </h3>

          <div className="bg-gradient-to-br from-primary/5 to-accent-light/20 rounded-xl p-6 border border-primary/10">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <svg className="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l5.5-5.5a2 2 0 012.828 0L19 10m-14 2v7a2 2 0 002 2h10a2 2 0 002-2v-7m-9 4h4" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-display text-xl font-semibold text-primary mb-2">{data.property_address}</p>
                <div className="flex items-center gap-4">
                  <div className="px-4 py-2 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-primary/60">Purchase Price</p>
                    <p className="font-display text-xl font-bold text-primary">{formatCurrency(data.property_price)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-gray-200 pb-8">
          <h3 className="font-display text-lg sm:text-xl font-bold text-primary mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-accent-light rounded-lg flex items-center justify-center text-accent-dark font-bold">3</span>
            FINANCIAL TERMS
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-5 bg-primary/5 rounded-xl border border-primary/10 text-center">
              <p className="text-sm text-primary/60 mb-1">ROI Percentage</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-accent-dark">{data.roi_percentage}%</p>
            </div>
            <div className="p-5 bg-accent-light/20 rounded-xl border border-accent/20 text-center">
              <p className="text-sm text-primary/60 mb-1">Payment Plan</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-accent-dark capitalize">{data.plan_type}</p>
            </div>
            <div className="p-5 bg-primary/5 rounded-xl border border-primary/10 text-center">
              <p className="text-sm text-primary/60 mb-1">Contract Duration</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-primary">{data.contract_duration ? `${data.contract_duration} months` : 'N/A'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="p-5 bg-white rounded-xl border border-gray-200 text-center shadow-sm">
              <p className="text-sm text-primary/60 mb-1">Down Payment (20%)</p>
              <p className="font-display text-2xl font-bold text-primary">{formatCurrency(data.down_payment)}</p>
            </div>
            <div className="p-5 bg-white rounded-xl border border-gray-200 text-center shadow-sm">
              <p className="text-sm text-primary/60 mb-1">Monthly Payment</p>
              <p className="font-display text-2xl font-bold text-success">{formatCurrency(data.monthly_payment)}</p>
            </div>
          </div>

          <div className="p-5 bg-gradient-to-r from-primary via-primary-light to-primary rounded-xl text-center text-white mb-6">
            <p className="text-sm opacity-80 mb-1">Total Contract Value</p>
            <p className="font-display text-2xl sm:text-3xl font-bold">{formatCurrency(totalContractValue)}</p>
          </div>

          {/* Lock-in & Exit Terms */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
            <h4 className="font-semibold text-red-800 flex items-center gap-2 mb-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              LOCK-IN PERIOD & EARLY EXIT TERMS
            </h4>
            <dl className="space-y-2 text-sm text-red-700">
              <div className="flex flex-wrap justify-between gap-x-4 py-1 border-b border-red-100">
                <dt>Lock-in Period</dt>
                <dd className="font-medium">{data.lock_in_period_months} months from execution date</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 py-1 border-b border-red-100">
                <dt>Early Exit Penalty</dt>
                <dd className="font-medium">{data.early_exit_penalty_percentage}% of total equity value</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 py-1">
                <dt>Auto-Renewal</dt>
                <dd className="font-medium">{data.auto_renewal ? 'Enabled' : 'Disabled'}</dd>
              </div>
            </dl>
            <p className="text-xs text-red-600 mt-3 italic">
              Early exit before lock-in period requires written notice 60 days in advance and payment of the early exit penalty.
              The penalty is calculated on the Client&apos;s equity share at the time of exit.
            </p>
          </div>
        </section>

        <section className="border-b border-gray-200 pb-8">
          <h3 className="font-display text-lg sm:text-xl font-bold text-primary mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-accent-light rounded-lg flex items-center justify-center text-accent-dark font-bold">4</span>
            PAYMENT SCHEDULE
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-primary/80 border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-primary/5">
                <tr>
                  <th className="p-3 text-left font-semibold text-primary border-b border-gray-200">Payment #</th>
                  <th className="p-3 text-left font-semibold text-primary border-b border-gray-200">Due Date</th>
                  <th className="p-3 text-left font-semibold text-primary border-b border-gray-200">Amount</th>
                  <th className="p-3 text-left font-semibold text-primary border-b border-gray-200">Type</th>
                  <th className="p-3 text-left font-semibold text-primary border-b border-gray-200">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-medium">1</td>
                  <td className="p-3">{formatDate(data.created_at)}</td>
                  <td className="p-3 font-medium">{formatCurrency(data.down_payment)}</td>
                  <td className="p-3"><span className="px-2 py-1 bg-accent-light text-accent-dark text-xs rounded-full">Down Payment</span></td>
                  <td className="p-3"><span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Due on Signing</span></td>
                </tr>
                {Array.from({ length: Math.min(data.contract_duration, 12) }, (_, i) => (
                  <tr key={i + 1} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-3 font-medium">{i + 2}</td>
                    <td className="p-3">
                      {(() => {
                        const d = new Date(data.created_at);
                        d.setMonth(d.getMonth() + i + 1);
                        return formatDate(d.toISOString());
                      })()}
                    </td>
                    <td className="p-3 font-medium">{formatCurrency(data.monthly_payment)}</td>
                    <td className="p-3"><span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Monthly Installment</span></td>
                    <td className="p-3"><span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">Pending</span></td>
                  </tr>
                ))}
                {data.contract_duration > 12 && (
                  <tr className="bg-gray-50">
                    <td className="p-3 text-center italic text-primary/60" colSpan={5}>
                      ... and {data.contract_duration - 12} more monthly payments of {formatCurrency(data.monthly_payment)} each
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/10">
            <p className="text-sm text-primary/70">
              <strong>Payment Frequency:</strong> {data.plan_type ? data.plan_type.charAt(0).toUpperCase() + data.plan_type.slice(1) : 'N/A'} |
              <strong>Total Installments:</strong> {data.contract_duration || 'N/A'} |
              <strong>Late Payment Fee:</strong> 2% per month on overdue amount |
              <strong>Grace Period:</strong> 10 calendar days
            </p>
          </div>
        </section>

        <section className="border-b border-gray-200 pb-8">
          <h3 className="font-display text-lg sm:text-xl font-bold text-primary mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-accent-light rounded-lg flex items-center justify-center text-accent-dark font-bold">5</span>
            TERMS AND CONDITIONS
          </h3>

          <ol className="space-y-4 text-sm text-primary/80">
            <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
              <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">1</span>
              <span><strong>Formation of Agreement:</strong> This Co-Ownership Agreement (&quot;Agreement&quot;) is entered into between the Client and Landvest Intercontinental for the co-ownership of the property described in Section 2. The Client acquires a beneficial equity interest in the property proportional to their capital contribution.</span>
            </li>
            <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
              <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">2</span>
              <span><strong>Payment Obligations:</strong> The Client agrees to make the down payment of {formatCurrency(data.down_payment)} upon execution and subsequent {data.plan_type} payments of {formatCurrency(data.monthly_payment)} for {data.contract_duration} months as outlined in Section 4. Time is of the essence for all payments.</span>
            </li>
            <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
              <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">3</span>
              <span><strong>ROI Calculation:</strong> The ROI percentage of {data.roi_percentage}% is applied to the Client&apos;s equity share and is calculated annually on the property&apos;s appraised value. ROI distributions are made annually within 30 days of the anniversary date, subject to property performance.</span>
            </li>
            <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
              <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">4</span>
              <span><strong>Realtor Role:</strong> The Realtor acts as the intermediary and facilitates the transaction between all parties. The Realtor&apos;s license ({data.realtor_license}) is verified and current as of the Agreement date.</span>
            </li>
            {data.is_minor && (
              <>
                <li className="p-4 bg-yellow-50 rounded-xl border border-yellow-200 flex gap-3">
                  <span className="w-7 h-7 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">5</span>
                  <span><strong>Minor Client - Guardian Responsibility:</strong> Since the Client is a minor (under 18 years), the Guardian named in Section 1 assumes full legal responsibility for all financial obligations, representations, and warranties under this Agreement. The Guardian&apos;s signature binds both the Guardian and the minor Client jointly and severally.</span>
                </li>
                <li className="p-4 bg-yellow-50 rounded-xl border border-yellow-200 flex gap-3">
                  <span className="w-7 h-7 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">6</span>
                  <span><strong>Guardian Indemnification:</strong> The Guardian agrees to indemnify and hold harmless Landvest Intercontinental, the Realtor, and their respective officers from any claims arising from the minor&apos;s participation in this co-ownership arrangement.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">7</span>
                  <span><strong>Governing Law:</strong> This Agreement is governed by the laws of the Federal Republic of Nigeria where the property is located. All amounts are denominated in Nigerian Naira (NGN).</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">8</span>
                  <span><strong>Dispute Resolution:</strong> Any disputes shall be resolved through binding arbitration in accordance with the Arbitration and Conciliation Act of Nigeria. The arbitration seat shall be Lagos, Nigeria.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">9</span>
                  <span><strong>Entire Agreement:</strong> This Agreement constitutes the entire understanding between the parties and supersedes all prior agreements, whether oral or written.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">10</span>
                  <span><strong>Amendments:</strong> No amendment to this Agreement shall be effective unless in writing and signed by all parties, including the Guardian where the Client is a minor.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">11</span>
                  <span><strong>Lock-in Period:</strong> The Client&apos;s equity interest is subject to a lock-in period of {data.lock_in_period_months} months from the execution date ({formatDate(data.created_at)}). During this period, the Client may not transfer, assign, or encumber their interest without Landvest&apos;s prior written consent.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">12</span>
                  <span><strong>Early Exit:</strong> After the lock-in period, the Client may exit by providing 60 days&apos; written notice. An early exit penalty of {data.early_exit_penalty_percentage}% of the Client&apos;s equity value at the time of exit applies. Landvest has the right of first refusal to purchase the Client&apos;s interest at fair market value minus the penalty.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">13</span>
                  <span><strong>Default & Remedies:</strong> Failure to make any payment within the 10-day grace period constitutes an event of default. Landvest may: (a) charge a 2% monthly late fee; (b) suspend ROI distributions; (c) after 60 days of default, initiate forced sale of the Client&apos;s interest with proceeds applied to arrears.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">14</span>
                  <span><strong>Force Majeure:</strong> Neither party is liable for delays caused by events beyond reasonable control (natural disasters, government actions, pandemics). Affected obligations are suspended during the force majeure event.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">15</span>
                  <span><strong>Confidentiality:</strong> All parties agree to keep the terms of this Agreement, financial details, and property information confidential, except as required by law or regulatory authority.</span>
                </li>
              </>
            )}
            {!data.is_minor && (
              <>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">5</span>
                  <span><strong>Governing Law:</strong> This Agreement is governed by the laws of the Federal Republic of Nigeria where the property is located. All amounts are denominated in Nigerian Naira (NGN).</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">6</span>
                  <span><strong>Dispute Resolution:</strong> Any disputes shall be resolved through binding arbitration in accordance with the Arbitration and Conciliation Act of Nigeria. The arbitration seat shall be Lagos, Nigeria.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">7</span>
                  <span><strong>Entire Agreement:</strong> This Agreement constitutes the entire understanding between the parties and supersedes all prior agreements, whether oral or written.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">8</span>
                  <span><strong>Amendments:</strong> No amendment to this Agreement shall be effective unless in writing and signed by all parties.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">9</span>
                  <span><strong>Lock-in Period:</strong> The Client&apos;s equity interest is subject to a lock-in period of {data.lock_in_period_months} months from the execution date ({formatDate(data.created_at)}). During this period, the Client may not transfer, assign, or encumber their interest without Landvest&apos;s prior written consent.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">10</span>
                  <span><strong>Early Exit:</strong> After the lock-in period, the Client may exit by providing 60 days&apos; written notice. An early exit penalty of {data.early_exit_penalty_percentage}% of the Client&apos;s equity value at the time of exit applies. Landvest has the right of first refusal to purchase the Client&apos;s interest at fair market value minus the penalty.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">11</span>
                  <span><strong>Default & Remedies:</strong> Failure to make any payment within the 10-day grace period constitutes an event of default. Landvest may: (a) charge a 2% monthly late fee; (b) suspend ROI distributions; (c) after 60 days of default, initiate forced sale of the Client&apos;s interest with proceeds applied to arrears.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">12</span>
                  <span><strong>Force Majeure:</strong> Neither party is liable for delays caused by events beyond reasonable control (natural disasters, government actions, pandemics). Affected obligations are suspended during the force majeure event.</span>
                </li>
                <li className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
                  <span className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">13</span>
                  <span><strong>Confidentiality:</strong> All parties agree to keep the terms of this Agreement, financial details, and property information confidential, except as required by law or regulatory authority.</span>
                </li>
              </>
            )}
          </ol>
        </section>

        {showSignatures && (
          <section>
            <h3 className="font-display text-lg sm:text-xl font-bold text-primary mb-8 flex items-center gap-3">
              <span className="w-8 h-8 bg-accent-light rounded-lg flex items-center justify-center text-accent-dark font-bold">6</span>
              SIGNATURES
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <SignatureBlock label="Client (Co-Owner)" name={data.subscriber_name || data.client_name || ''} signature={data.signatures?.client} color="primary" />
              {data.is_minor && <SignatureBlock label="Guardian" name={data.guardian_name || ''} signature={data.signatures?.guardian} color="yellow-500" />}
              <SignatureBlock label="Realtor (Intermediary)" name={data.realtor_name || ''} signature={data.signatures?.realtor} color="accent" />
              <SignatureBlock label="Landvest Administrator" name="Landvest Administrator" signature={data.signatures?.admin} color="primary" />
            </div>

            {data.signed_at && (
              <div className="text-center pt-6 border-t border-gray-200">
                <p className="text-primary/60">
                  Fully executed on: <span className="font-semibold text-primary">{formatDate(data.signed_at)}</span>
                </p>
              </div>
            )}
          </section>
        )}

        <div className="mt-12 pt-6 border-t-2 border-gray-200 text-center text-sm text-primary/50">
          <p className="font-medium text-primary text-right break-words min-w-0">Landvest Intercontinental</p>
          <p>Building Wealth Through Verified Real Estate Investments</p>
          <p className="mt-2">4, Oko Ado Vintage Treasure Estate, By Jonaith Hotel, Sangotedo Lagos</p>
          <p>info@landvest.ng | +234 908 424 4204</p>
          <p className="mt-4">This document is legally binding when signed by all required parties.</p>
          <p className="mt-2">Confidential - For authorized parties only</p>
        </div>
      </div>
    </div>
  );
}