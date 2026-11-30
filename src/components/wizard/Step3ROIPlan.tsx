'use client';

import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const errorIcon = (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
  </svg>
);

export function Step3ROIPlan() {
  const { formData, updateFormData, nextStep } = useSubscriptionStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const calculatedValues = useMemo(() => {
    const price = formData.property_price || 0;
    const roi = (formData.roi_percentage || 0) / 100;
    const duration = formData.contract_duration || 0;

    if (price && roi && duration) {
      const totalROI = price * roi * (duration / 12);
      const totalAmount = price + totalROI;
      const downPayment = totalAmount * 0.2;
      const monthlyPayment = (totalAmount - downPayment) / duration;
      return {
        down_payment: Math.round(downPayment),
        monthly_payment: Math.round(monthlyPayment),
        total_roi: Math.round(totalROI),
        total_amount: Math.round(totalAmount),
      };
    }
    return { down_payment: 0, monthly_payment: 0, total_roi: 0, total_amount: 0 };
  }, [formData.property_price, formData.roi_percentage, formData.contract_duration]);

  useEffect(() => {
    if (calculatedValues.down_payment && calculatedValues.monthly_payment) {
      updateFormData({
        down_payment: calculatedValues.down_payment,
        monthly_payment: calculatedValues.monthly_payment,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatedValues.down_payment, calculatedValues.monthly_payment]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.property_address) newErrors.property_address = 'Property address is required';
    if (!formData.property_price || formData.property_price <= 0) newErrors.property_price = 'Valid property price is required';
    if (!formData.roi_percentage || formData.roi_percentage <= 0) newErrors.roi_percentage = 'Valid ROI percentage is required';
    if (!formData.contract_duration || formData.contract_duration <= 0) newErrors.contract_duration = 'Valid contract duration is required';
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

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(value);

  const plans = [
    { value: 'monthly', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { value: 'quarterly', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { value: 'yearly', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 004 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
  ];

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

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="form-field">
          <label htmlFor="property_price" className="block text-sm font-medium text-primary mb-1">
            Property Price (₦) <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="property_price"
            type="number"
            value={formData.property_price || ''}
            onChange={(e) => updateFormData({ property_price: parseFloat(e.target.value) || 0 })}
            onBlur={() => {
              if (!formData.property_price || formData.property_price <= 0) setErrors((p) => ({ ...p, property_price: 'Valid property price is required' }));
              else clearError('property_price');
            }}
            className={`input-field ${errors.property_price ? 'input-error' : ''}`}
            placeholder="50,000,000"
            min="1"
            aria-invalid={errors.property_price ? 'true' : 'false'}
            aria-describedby={errors.property_price ? 'property_price-error' : undefined}
          />
          {errors.property_price && (
            <motion.p id="property_price-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.property_price}
            </motion.p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="roi_percentage" className="block text-sm font-medium text-primary mb-1">
            ROI Percentage (%) <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="roi_percentage"
            type="number"
            value={formData.roi_percentage || ''}
            onChange={(e) => updateFormData({ roi_percentage: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
            onBlur={() => {
              if (!formData.roi_percentage || formData.roi_percentage <= 0) setErrors((p) => ({ ...p, roi_percentage: 'Valid ROI percentage is required' }));
              else clearError('roi_percentage');
            }}
            onWheel={(e) => (e.target as HTMLInputElement).blur()}
            className={`input-field ${errors.roi_percentage ? 'input-error' : ''}`}
            placeholder="8"
            min="0.1"
            max="100"
            step="any"
            aria-invalid={errors.roi_percentage ? 'true' : 'false'}
            aria-describedby={errors.roi_percentage ? 'roi_percentage-error' : undefined}
          />
          {errors.roi_percentage && (
            <motion.p id="roi_percentage-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.roi_percentage}
            </motion.p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="contract_duration" className="block text-sm font-medium text-primary mb-1">
            Contract Duration (months) <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="contract_duration"
            type="number"
            value={formData.contract_duration || ''}
            onChange={(e) => updateFormData({ contract_duration: parseInt(e.target.value) || 0 })}
            onBlur={() => {
              if (!formData.contract_duration || formData.contract_duration <= 0) setErrors((p) => ({ ...p, contract_duration: 'Valid contract duration is required' }));
              else clearError('contract_duration');
            }}
            className={`input-field ${errors.contract_duration ? 'input-error' : ''}`}
            placeholder="60"
            min="1"
            max="360"
            aria-invalid={errors.contract_duration ? 'true' : 'false'}
            aria-describedby={errors.contract_duration ? 'contract_duration-error' : undefined}
          />
          {errors.contract_duration && (
            <motion.p id="contract_duration-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.contract_duration}
            </motion.p>
          )}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="form-field">
        <label className="block text-sm font-medium text-primary mb-3">Payment Plan <span className="text-error" aria-hidden="true">*</span></label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Payment plan">
          {plans.map((plan) => (
            <label
              key={plan.value}
              className={`relative cursor-pointer transition-all duration-200 flex flex-col items-center justify-center min-h-[120px] rounded-xl p-4 text-center border ${
                formData.plan_type === plan.value ? 'ring-2 ring-accent bg-accent-light/50' : 'bg-white hover:bg-gray-50'
              } border rounded-xl p-4 text-center`}
            >
              <input
                type="radio"
                name="plan_type"
                value={plan.value}
                checked={formData.plan_type === plan.value}
                onChange={(e) => updateFormData({ plan_type: e.target.value as 'monthly' | 'quarterly' | 'yearly' })}
                className="sr-only"
                aria-label={`${plan.value.charAt(0).toUpperCase() + plan.value.slice(1)} payment plan`}
              />
              <div className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center transition-all ${formData.plan_type === plan.value ? 'bg-gradient-accent' : 'bg-gray-100'}`}>
                <svg className={`w-6 h-6 ${formData.plan_type === plan.value ? 'text-primary' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={plan.icon} />
                </svg>
              </div>
              <span className={`font-medium capitalize ${formData.plan_type === plan.value ? 'text-primary' : 'text-gray-600'}`}>{plan.value}</span>
            </label>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-gradient-to-br from-accent-light/30 to-white rounded-2xl p-6 border border-accent/20">
        <motion.h3 initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="font-display text-lg font-semibold text-primary mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Calculated Payment Summary
        </motion.h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Down Payment (20%)</p>
            <p className="font-display text-2xl font-bold text-accent-hover">{formatCurrency(calculatedValues.down_payment)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Monthly Payment</p>
            <p className="font-display text-2xl font-bold text-accent">{formatCurrency(calculatedValues.monthly_payment)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="md:col-span-3 bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-sm text-primary/60 mb-1">Total Contract Value</p>
            <p className="font-display text-2xl font-bold text-primary">
              {formatCurrency(calculatedValues.down_payment + calculatedValues.monthly_payment * (formData.contract_duration || 0))}
            </p>
          </motion.div>
        </div>

        {formData.property_price && formData.roi_percentage && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
              <div>
                <p className="text-primary/60">Property Price</p>
                <p className="font-semibold text-primary">{formatCurrency(formData.property_price)}</p>
              </div>
              <div>
                <p className="text-primary/60">ROI ({formData.roi_percentage}%)</p>
                <p className="font-semibold text-primary">{formatCurrency(calculatedValues.total_roi)}</p>
              </div>
              <div>
                <p className="text-primary/60">Total Amount</p>
                <p className="font-semibold text-primary">{formatCurrency(calculatedValues.total_amount)}</p>
              </div>
              <div>
                <p className="text-primary/60">Duration</p>
                <p className="font-semibold text-primary">{formData.contract_duration} months</p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </form>
  );
}