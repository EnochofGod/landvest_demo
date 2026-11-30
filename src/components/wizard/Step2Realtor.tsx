'use client';

import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { useState } from 'react';
import { motion } from 'framer-motion';

const errorIcon = (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
  </svg>
);

export function Step2Realtor() {
  const { formData, updateFormData, nextStep } = useSubscriptionStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.realtor_name) newErrors.realtor_name = 'Realtor name is required';
    if (!formData.realtor_email) newErrors.realtor_email = 'Realtor email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.realtor_email)) newErrors.realtor_email = 'Invalid email format';
    if (!formData.realtor_phone) newErrors.realtor_phone = 'Realtor phone is required';
    if (!formData.realtor_license) newErrors.realtor_license = 'License number is required';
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

  const fields = [
    { id: 'realtor_name', label: 'Realtor Name', type: 'text', placeholder: 'Sarah Johnson', autoComplete: 'name', delay: 0.1 },
    { id: 'realtor_email', label: 'Realtor Email', type: 'email', placeholder: 'sarah@realty.com', autoComplete: 'email', delay: 0.15 },
    { id: 'realtor_phone', label: 'Realtor Phone', type: 'tel', placeholder: '+234 800 111 2222', autoComplete: 'tel', delay: 0.2 },
    { id: 'realtor_license', label: 'License Number', type: 'text', placeholder: 'RE-123456', autoComplete: 'off', delay: 0.25 },
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map((field) => (
          <div key={field.id} className="form-field">
            <label htmlFor={field.id} className="block text-sm font-medium text-primary mb-1">
              {field.label} <span className="text-error" aria-hidden="true">*</span>
            </label>
            <input
              id={field.id}
              type={field.type}
              value={(formData as Record<string, unknown>)[field.id] as string || ''}
              onChange={(e) => updateFormData({ [field.id]: e.target.value })}
              onBlur={() => {
                const value = (formData as Record<string, unknown>)[field.id] as string;
                if (!value) setErrors((p) => ({ ...p, [field.id]: `${field.label} is required` }));
                else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) setErrors((p) => ({ ...p, [field.id]: 'Invalid email format' }));
                else clearError(field.id);
              }}
              className={`input-field ${errors[field.id] ? 'input-error' : ''}`}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              aria-invalid={errors[field.id] ? 'true' : 'false'}
              aria-describedby={errors[field.id] ? `${field.id}-error` : undefined}
            />
            {errors[field.id] && (
              <motion.p id={`${field.id}-error`} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
                {errorIcon}
                {errors[field.id]}
              </motion.p>
            )}
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="p-4 bg-primary/5 rounded-xl border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h4 className="font-medium text-primary">Verified Realtors Only</h4>
            <p className="text-primary/70 text-sm mt-1">We only work with licensed real estate professionals to ensure your investment is secure.</p>
          </div>
        </div>
      </motion.div>
    </form>
  );
}