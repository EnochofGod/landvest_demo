'use client';

import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { SignaturePad } from '@/components/SignaturePad';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { calculateDividend, formatCurrency, formatDate, getMaturityDate } from '@/lib/dividendCalculations';

export function Step4ReviewSign() {
  const { formData, nextStep, setSubmitting, setAgreementId } = useSubscriptionStore();
  const [clientSignature, setClientSignature] = useState<string | null>(null);
  const [guardianSignature, setGuardianSignature] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const principal = (formData.property_price ?? 0) as number;
  const tenure = (formData.contract_duration ?? 12) as 6 | 12 | 18 | 24;
  const { dividend, totalMaturity, rate } = calculateDividend(principal, tenure);
  const maturityDate = getMaturityDate(new Date().toISOString(), tenure);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!clientSignature) {
      setSubmitError('Client signature is required');
      return;
    }
    if (formData.is_minor && !guardianSignature) {
      setSubmitError('Guardian signature is required for minors');
      return;
    }
    if (!termsAccepted) {
      setSubmitError('Please accept the terms and conditions');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        signatures: {
          client: clientSignature,
          guardian: guardianSignature,
        },
        status: 'pending_verification',
      };

      console.log('[subscribe] submitting payload:', JSON.stringify(payload));

      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.id) {
        setAgreementId(data.id);
        nextStep();
      } else {
        setSubmitError(data.error || 'Failed to submit agreement');
      }
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const summaryRows = [
    { label: 'Client', value: `${formData.client_name || ''} (${formData.client_email || ''})` },
    ...(formData.is_minor ? [{ label: 'Guardian', value: `${formData.guardian_name || ''} (${formData.guardian_email || ''})` }] : []),
    { label: 'Realtor', value: `${formData.realtor_name || ''} (${formData.realtor_email || ''})` },
    { label: 'Property', value: formData.property_address || '' },
    { label: 'Principal Contribution', value: formatCurrency(principal) },
    { label: 'Dividend Rate', value: `${(rate * 100).toFixed(0)}%` },
    { label: 'Selected Tenure', value: `${formData.contract_duration || 0} Months` },
    { label: 'Expected Dividend Return', value: formatCurrency(dividend) },
    { label: 'Total Maturity Payout', value: formatCurrency(totalMaturity) },
    { label: 'Maturity Date', value: formatDate(maturityDate) },
    { label: 'Payment Plan', value: formData.plan_type || 'N/A' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl mx-auto" noValidate>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-primary/5 to-white rounded-2xl p-6 border border-primary/10 max-h-96 overflow-y-auto"
      >
        <h3 className="font-display text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Agreement Summary
        </h3>
        <dl className="space-y-3 text-sm">
          {summaryRows.map((row, index) => (
            <motion.div
              key={row.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + index * 0.04 }}
              className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 border-b border-gray-100 last:border-0"
            >
              <dt className="text-primary/60">{row.label}</dt>
              <dd className="font-medium text-primary capitalize text-right break-words min-w-0">{row.value}</dd>
            </motion.div>
          ))}
        </dl>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-6">
        <div>
          <h3 className="font-medium text-primary mb-3 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-accent-light flex items-center justify-center">
              <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </span>
            Client Signature <span className="text-error text-sm" aria-hidden="true">*</span>
          </h3>
          <SignaturePad value={clientSignature} onChange={setClientSignature} height={150} />
          {!clientSignature && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-error text-sm mt-2 flex items-center gap-1" role="alert">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              Signature required
            </motion.p>
          )}
        </div>

        {formData.is_minor && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <h3 className="font-medium text-primary mb-3 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-accent-light flex items-center justify-center">
                <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 004 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </span>
              Guardian Signature <span className="text-error text-sm" aria-hidden="true">*</span>
            </h3>
            <SignaturePad value={guardianSignature} onChange={setGuardianSignature} height={150} />
            {!guardianSignature && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-error text-sm mt-2 flex items-center gap-1" role="alert">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                Guardian signature required for minors
              </motion.p>
            )}
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-4 bg-primary/5 rounded-xl border border-primary/10">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              id="terms"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              required
              className="mt-1 w-5 h-5 text-accent border-gray-300 rounded focus:ring-2 focus:ring-accent/50 transition-colors"
              aria-describedby="terms-help"
            />
            <div>
              <p className="font-medium text-primary">I agree to the terms and conditions of this Co-Ownership Agreement</p>
              <p id="terms-help" className="text-primary/60 text-sm mt-0.5">By signing, you confirm all information is accurate and you understand the financial obligations.</p>
            </div>
          </label>
        </motion.div>

        {submitError && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-error/10 border border-error/20 rounded-xl flex items-center gap-3 text-error" role="alert">
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p>{submitError}</p>
          </motion.div>
        )}

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={!clientSignature || !termsAccepted}>
            Complete Subscription
          </button>
        </div>
      </motion.div>
    </form>
  );
}