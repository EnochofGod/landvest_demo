'use client';

import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  INVESTMENT_TIERS,
  DIVIDEND_TABLE,
  calculateDividend,
  getAvailableTenures,
  getDefaultTenure,
  formatCurrency,
  getMaturityDate,
  formatDate,
} from '@/lib/dividendCalculations';

const errorIcon = (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
  </svg>
);

export function Step3ROIPlan() {
  const { formData, updateFormData, nextStep } = useSubscriptionStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const availableTenures = useMemo(() => getAvailableTenures(formData.property_price || 0), [formData.property_price]);
  const selectedTenure = formData.contract_duration as 6 | 12 | 18 | 24 | undefined;
  const matchedTenure = availableTenures.find((t) => t.months === selectedTenure);
  const validTenure: 6 | 12 | 18 | 24 = matchedTenure ? matchedTenure.months : getDefaultTenure(formData.property_price || 0);

  const calculated = useMemo(() => {
    const principal = formData.property_price || 0;
    if (!principal) return { dividend: 0, totalMaturity: 0, rate: 0 };
    return calculateDividend(principal, validTenure);
  }, [formData.property_price, validTenure]);

  const maturityDate = useMemo(() => {
    if (!formData.created_at) return null;
    return getMaturityDate(formData.created_at, validTenure);
  }, [formData.created_at, validTenure]);

  useEffect(() => {
    if (formData.contract_duration !== validTenure) {
      updateFormData({ contract_duration: validTenure });
    }
    updateFormData({
      roi_percentage: calculated.rate * 100,
      down_payment: 0,
      monthly_payment: 0,
    });
  }, [validTenure, formData.property_price, calculated, updateFormData, formData.contract_duration]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.property_address) newErrors.property_address = 'Property address is required';
    if (!formData.property_price || formData.property_price <= 0) newErrors.property_price = 'Valid investment amount is required';
    if (!validTenure) newErrors.contract_duration = 'Valid tenure is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) nextStep();
  };

  const clearError = (field: string) =>
    setErrors((prev) => {
      const n = { ...prev };
      delete n[field];
      return n;
    });

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="form-field">
        <label htmlFor="property_address" className="block text-sm font-medium text-primary mb-1">
          Property Address <span className="text-error" aria-hidden="true">*</span>
        </label>
        <textarea
          id="property_address"
          value={formData.property_address || ''}
          onChange={(e) => updateFormData({ property_address: e.target.value })}
          onBlur={() => {
            if (!formData.property_address) setErrors((p) => ({ ...p, property_address: 'Property address is required' }));
            else clearError('property_address');
          }}
          rows={3}
          className={`input-field resize-none ${errors.property_address ? 'input-error' : ''}`}
          placeholder="123 Main Street, City, State ZIP"
          aria-invalid={errors.property_address ? 'true' : 'false'}
          aria-describedby={errors.property_address ? 'property_address-error' : undefined}
        />
        {errors.property_address && (
          <motion.p id="property_address-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
            {errorIcon}
            {errors.property_address}
          </motion.p>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="form-field">
          <label htmlFor="property_price" className="block text-sm font-medium text-primary mb-1">
            Investment Amount (₦) <span className="text-error" aria-hidden="true">*</span>
          </label>
          <select
            id="property_price"
            value={formData.property_price || ''}
            onChange={(e) => updateFormData({ property_price: parseInt(e.target.value) || 0 })}
            onBlur={() => {
              if (!formData.property_price || formData.property_price <= 0) setErrors((p) => ({ ...p, property_price: 'Valid investment amount is required' }));
              else clearError('property_price');
            }}
            className={`input-field ${errors.property_price ? 'input-error' : ''}`}
            aria-invalid={errors.property_price ? 'true' : 'false'}
            aria-describedby={errors.property_price ? 'property_price-error' : undefined}
          >
            <option value="">Select investment amount</option>
            {INVESTMENT_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {formatCurrency(tier)}
              </option>
            ))}
          </select>
          {errors.property_price && (
            <motion.p id="property_price-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.property_price}
            </motion.p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="contract_duration" className="block text-sm font-medium text-primary mb-1">
            Tenure / Duration <span className="text-error" aria-hidden="true">*</span>
          </label>
          <select
            id="contract_duration"
            value={validTenure || ''}
            onChange={(e) => updateFormData({ contract_duration: parseInt(e.target.value) || 0 })}
            onBlur={() => {
              if (!formData.contract_duration || formData.contract_duration <= 0) setErrors((p) => ({ ...p, contract_duration: 'Valid tenure is required' }));
              else clearError('contract_duration');
            }}
            className={`input-field ${errors.contract_duration ? 'input-error' : ''}`}
            aria-invalid={errors.contract_duration ? 'true' : 'false'}
            aria-describedby={errors.contract_duration ? 'contract_duration-error' : undefined}
            disabled={availableTenures.length === 0}
          >
            <option value="">Select tenure</option>
            {availableTenures.map((t) => (
              <option key={t.months} value={t.months}>
                {t.label}
              </option>
            ))}
            {availableTenures.length === 0 && (
              <option value="" disabled>
                Select investment amount first
              </option>
            )}
          </select>
          {availableTenures.length > 0 && availableTenures.length < DIVIDEND_TABLE.length && (
            <p className="text-xs text-primary/60 mt-1">
              6-month tenure only available for investments ≤ ₦10,000,000
            </p>
          )}
          {errors.contract_duration && (
            <motion.p id="contract_duration-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.contract_duration}
            </motion.p>
          )}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-gradient-to-br from-accent-light/30 to-white rounded-2xl p-6 border border-accent/20">
        <motion.h3 initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="font-display text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Dividend & Maturity Summary
        </motion.h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Principal Contribution</p>
            <p className="font-display text-2xl font-bold text-primary">{formatCurrency(formData.property_price || 0)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Selected Tenure</p>
            <p className="font-display text-2xl font-bold text-accent">{validTenure} Months</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Dividend Rate</p>
            <p className="font-display text-2xl font-bold text-accent-dark">{(calculated.rate * 100).toFixed(0)}%</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Expected Dividend</p>
            <p className="font-display text-2xl font-bold text-success">{formatCurrency(calculated.dividend)}</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center text-sm">
            <div>
              <p className="text-primary/60">Total Maturity Payout</p>
              <p className="font-display text-xl font-bold text-primary">{formatCurrency(calculated.totalMaturity)}</p>
            </div>
            <div>
              <p className="text-primary/60">Maturity Date</p>
              <p className="font-semibold text-primary">{maturityDate ? formatDate(maturityDate) : '—'}</p>
            </div>
            <div>
              <p className="text-primary/60">Principal</p>
              <p className="font-semibold text-primary">{formatCurrency(formData.property_price || 0)}</p>
            </div>
            <div>
              <p className="text-primary/60">Dividend Return</p>
              <p className="font-semibold text-success">{formatCurrency(calculated.dividend)}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="form-field">
        <label className="block text-sm font-medium text-primary mb-3">Payment Plan <span className="text-error" aria-hidden="true">*</span></label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Payment plan">
          {['monthly', 'quarterly', 'yearly'].map((plan) => (
            <label
              key={plan}
              className={`relative cursor-pointer transition-all duration-200 flex flex-col items-center justify-center min-h-[120px] rounded-xl p-4 text-center border ${
                formData.plan_type === plan ? 'ring-2 ring-accent bg-accent-light/50' : 'bg-white hover:bg-gray-50'
              } border rounded-xl p-4 text-center`}
            >
              <input
                type="radio"
                name="plan_type"
                value={plan}
                checked={formData.plan_type === plan}
                onChange={(e) => updateFormData({ plan_type: e.target.value as 'monthly' | 'quarterly' | 'yearly' })}
                className="sr-only"
                aria-label={`${plan.charAt(0).toUpperCase() + plan.slice(1)} payment plan`}
              />
              <div className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center transition-all ${formData.plan_type === plan ? 'bg-gradient-accent' : 'bg-gray-100'}`}>
                <svg className={`w-6 h-6 ${formData.plan_type === plan ? 'text-primary' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={plan === 'monthly' ? 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' : plan === 'quarterly' ? 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' : 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 004 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'} />
                </svg>
              </div>
              <span className={`font-medium capitalize ${formData.plan_type === plan ? 'text-primary' : 'text-gray-600'}`}>{plan}</span>
            </label>
          ))}
        </div>
      </motion.div>
    </form>
  );
}