'use client';

import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const errorIcon = (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
  </svg>
);

export function Step1Client() {
  const { formData, updateFormData, nextStep } = useSubscriptionStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [today, setToday] = useState<string>('');
  useEffect(() => {
    setToday(new Date().toISOString().split('T')[0]);
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.client_name) newErrors.client_name = 'Full name is required';
    if (!formData.client_email) newErrors.client_email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.client_email)) newErrors.client_email = 'Invalid email format';
    if (!formData.client_phone) newErrors.client_phone = 'Phone is required';
    if (!formData.client_dob) newErrors.client_dob = 'Date of birth is required';
    if (formData.is_minor) {
      if (!formData.guardian_name) newErrors.guardian_name = 'Guardian name is required';
      if (!formData.guardian_email) newErrors.guardian_email = 'Guardian email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.guardian_email || '')) newErrors.guardian_email = 'Invalid email format';
      if (!formData.guardian_phone) newErrors.guardian_phone = 'Guardian phone is required';
    }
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="form-field">
          <label htmlFor="client_name" className="block text-sm font-medium text-primary mb-1">
            Full Name <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="client_name"
            type="text"
            value={formData.client_name || ''}
            onChange={(e) => updateFormData({ client_name: e.target.value })}
            onBlur={() => {
              if (!formData.client_name) setErrors((p) => ({ ...p, client_name: 'Full name is required' }));
              else clearError('client_name');
            }}
            className={`input-field ${errors.client_name ? 'input-error' : ''}`}
            placeholder="John Doe"
            autoComplete="name"
            aria-invalid={errors.client_name ? 'true' : 'false'}
            aria-describedby={errors.client_name ? 'client_name-error' : undefined}
          />
          {errors.client_name && (
            <motion.p id="client_name-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.client_name}
            </motion.p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="form-field">
          <label htmlFor="client_email" className="block text-sm font-medium text-primary mb-1">
            Email <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="client_email"
            type="email"
            value={formData.client_email || ''}
            onChange={(e) => updateFormData({ client_email: e.target.value })}
            onBlur={() => {
              if (!formData.client_email) setErrors((p) => ({ ...p, client_email: 'Email is required' }));
              else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.client_email)) setErrors((p) => ({ ...p, client_email: 'Invalid email format' }));
              else clearError('client_email');
            }}
            className={`input-field ${errors.client_email ? 'input-error' : ''}`}
            placeholder="john@example.com"
            autoComplete="email"
            aria-invalid={errors.client_email ? 'true' : 'false'}
            aria-describedby={errors.client_email ? 'client_email-error' : undefined}
          />
          {errors.client_email && (
            <motion.p id="client_email-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.client_email}
            </motion.p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="form-field">
          <label htmlFor="client_phone" className="block text-sm font-medium text-primary mb-1">
            Phone <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="client_phone"
            type="tel"
            value={formData.client_phone || ''}
            onChange={(e) => updateFormData({ client_phone: e.target.value })}
            onBlur={() => {
              if (!formData.client_phone) setErrors((p) => ({ ...p, client_phone: 'Phone is required' }));
              else clearError('client_phone');
            }}
            className={`input-field ${errors.client_phone ? 'input-error' : ''}`}
            placeholder="+234 800 123 4567"
            autoComplete="tel"
            aria-invalid={errors.client_phone ? 'true' : 'false'}
            aria-describedby={errors.client_phone ? 'client_phone-error' : undefined}
          />
          {errors.client_phone && (
            <motion.p id="client_phone-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.client_phone}
            </motion.p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="form-field">
          <label htmlFor="client_dob" className="block text-sm font-medium text-primary mb-1">
            Date of Birth <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="client_dob"
            type="date"
            value={formData.client_dob || ''}
            onChange={(e) => updateFormData({ client_dob: e.target.value })}
            onBlur={() => {
              if (!formData.client_dob) setErrors((p) => ({ ...p, client_dob: 'Date of birth is required' }));
              else clearError('client_dob');
            }}
            className={`input-field ${errors.client_dob ? 'input-error' : ''}`}
            max={today || undefined}
            aria-invalid={errors.client_dob ? 'true' : 'false'}
            aria-describedby={errors.client_dob ? 'client_dob-error' : undefined}
          />
          {errors.client_dob && (
            <motion.p id="client_dob-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
              {errorIcon}
              {errors.client_dob}
            </motion.p>
          )}
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-4 bg-accent-light/50 rounded-xl border border-accent/20">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="is_minor"
            checked={formData.is_minor || false}
            onChange={(e) => updateFormData({ is_minor: e.target.checked })}
            className="mt-1 w-5 h-5 text-accent border-gray-300 rounded focus:ring-2 focus:ring-accent/50 transition-colors"
            aria-describedby="minor-help"
          />
          <div>
            <label htmlFor="is_minor" className="text-primary font-medium">
              Client is a minor (under 18)
            </label>
            <p id="minor-help" className="text-primary/60 text-sm mt-0.5">Guardian information will be required</p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {formData.is_minor && (
          <motion.div
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 pt-4 border-t border-gray-100 overflow-hidden"
          >
            <motion.h3 initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="font-display text-lg font-semibold text-primary flex items-center gap-2">
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 004 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Guardian Information
            </motion.h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="form-field">
                <label htmlFor="guardian_name" className="block text-sm font-medium text-primary mb-1">
                  Guardian Name <span className="text-error" aria-hidden="true">*</span>
                </label>
                <input
                  id="guardian_name"
                  type="text"
                  value={formData.guardian_name || ''}
                  onChange={(e) => updateFormData({ guardian_name: e.target.value })}
                  onBlur={() => {
                    if (!formData.guardian_name) setErrors((p) => ({ ...p, guardian_name: 'Guardian name is required' }));
                    else clearError('guardian_name');
                  }}
                  className={`input-field ${errors.guardian_name ? 'input-error' : ''}`}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  aria-invalid={errors.guardian_name ? 'true' : 'false'}
                  aria-describedby={errors.guardian_name ? 'guardian_name-error' : undefined}
                />
                {errors.guardian_name && (
                  <motion.p id="guardian_name-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
                    {errorIcon}
                    {errors.guardian_name}
                  </motion.p>
                )}
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="form-field">
                <label htmlFor="guardian_email" className="block text-sm font-medium text-primary mb-1">
                  Guardian Email <span className="text-error" aria-hidden="true">*</span>
                </label>
                <input
                  id="guardian_email"
                  type="email"
                  value={formData.guardian_email || ''}
                  onChange={(e) => updateFormData({ guardian_email: e.target.value })}
                  onBlur={() => {
                    if (!formData.guardian_email) setErrors((p) => ({ ...p, guardian_email: 'Guardian email is required' }));
                    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.guardian_email)) setErrors((p) => ({ ...p, guardian_email: 'Invalid email format' }));
                    else clearError('guardian_email');
                  }}
                  className={`input-field ${errors.guardian_email ? 'input-error' : ''}`}
                  placeholder="jane@example.com"
                  autoComplete="email"
                  aria-invalid={errors.guardian_email ? 'true' : 'false'}
                  aria-describedby={errors.guardian_email ? 'guardian_email-error' : undefined}
                />
                {errors.guardian_email && (
                  <motion.p id="guardian_email-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
                    {errorIcon}
                    {errors.guardian_email}
                  </motion.p>
                )}
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="form-field">
                <label htmlFor="guardian_phone" className="block text-sm font-medium text-primary mb-1">
                  Guardian Phone <span className="text-error" aria-hidden="true">*</span>
                </label>
                <input
                  id="guardian_phone"
                  type="tel"
                  value={formData.guardian_phone || ''}
                  onChange={(e) => updateFormData({ guardian_phone: e.target.value })}
                  onBlur={() => {
                    if (!formData.guardian_phone) setErrors((p) => ({ ...p, guardian_phone: 'Guardian phone is required' }));
                    else clearError('guardian_phone');
                  }}
                  className={`input-field ${errors.guardian_phone ? 'input-error' : ''}`}
                  placeholder="+234 800 987 6543"
                  autoComplete="tel"
                  aria-invalid={errors.guardian_phone ? 'true' : 'false'}
                  aria-describedby={errors.guardian_phone ? 'guardian_phone-error' : undefined}
                />
                {errors.guardian_phone && (
                  <motion.p id="guardian_phone-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-error text-sm mt-1.5 flex items-center gap-1" role="alert">
                    {errorIcon}
                    {errors.guardian_phone}
                  </motion.p>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}