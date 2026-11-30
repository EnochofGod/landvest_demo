'use client';

import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { Step1Client, Step2Realtor, Step3ROIPlan, Step4ReviewSign } from '@/components/wizard';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const steps = [
  { id: 1, title: 'Client Info', short: 'Client', component: Step1Client, icon: '👤' },
  { id: 2, title: 'Realtor', short: 'Realtor', component: Step2Realtor, icon: '🏢' },
  { id: 3, title: 'ROI & Plan', short: 'ROI', component: Step3ROIPlan, icon: '📊' },
  { id: 4, title: 'Review & Sign', short: 'Sign', component: Step4ReviewSign, icon: '✍️' },
];

const stepDescriptions = {
  1: 'Enter your personal details and guardian information if applicable',
  2: 'Provide your assigned realtor\'s contact and license information',
  3: 'Configure investment terms with real-time payment calculations',
  4: 'Review the complete agreement and provide digital signatures',
};

export default function SubscribePage() {
  const { currentStep, formData, resetForm, agreementId, nextStep, prevStep } = useSubscriptionStore();
  const [copied, setCopied] = useState(false);

  if (agreementId) {
    const shortId = agreementId.slice(0, 8).toUpperCase();
    const formatCurrency = (value: number | undefined) =>
      value
        ? new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(value)
        : '₦0';
    const summaryRows = [
      { label: 'Client Name', value: formData.client_name || '—' },
      { label: 'Property Address', value: formData.property_address || '—' },
      { label: 'Purchase Price', value: formatCurrency(formData.property_price) },
      { label: 'Down Payment', value: formatCurrency(formData.down_payment) },
      { label: 'Monthly Installment', value: formatCurrency(formData.monthly_payment) },
      {
        label: 'Contract Duration',
        value: formData.contract_duration ? `${formData.contract_duration} months` : '—',
      },
    ];

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(agreementId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen bg-background py-12 px-4"
      >
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-20 h-20 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-accent/30"
          >
            <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-display text-3xl font-bold text-primary mb-4"
          >
            Application Successful!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-primary/70 mb-6"
          >
            Your co-ownership agreement has been submitted for verification.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="inline-flex flex-col items-center gap-2 mb-8 p-4 bg-primary/5 rounded-xl border border-primary/10"
          >
            <span className="text-xs uppercase tracking-wide text-primary/50 font-medium">Agreement ID</span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-2xl font-bold text-primary tracking-wider">{shortId}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-outline text-xs px-3 py-1.5"
                aria-label="Copy Agreement ID"
              >
                {copied ? 'Copied!' : 'Copy ID'}
              </button>
            </div>
            <span className="font-mono text-xs text-primary/40 break-all">{agreementId}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8 text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-primary">Application Summary</h2>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
                Pending Admin Verification
              </span>
            </div>
            <dl className="space-y-3 text-sm">
              {summaryRows.map((row) => (
                <div key={row.label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 border-b border-gray-100 last:border-0">
                  <dt className="text-primary/60">{row.label}</dt>
                  <dd className="font-medium text-primary text-right break-words min-w-0">{row.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap"
          >
            <Link
              href={`/agreement/${agreementId}`}
              className="btn-primary text-center"
            >
              View / Print Summary
            </Link>
            <Link
              href="/"
              className="btn-outline text-center"
            >
              Return to Home
            </Link>
            <button
              onClick={resetForm}
              className="btn-accent text-center"
            >
              Start New Application
            </button>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  const currentStepData = steps[currentStep - 1];
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-background"
    >
      {/* Progress Header */}
      <header className="glass border-b sticky top-0 z-60 border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            <Link
              href="/"
              className="text-primary-light hover:text-accent transition-colors text-base font-medium"
            >
              ← Home
            </Link>
            
            <div className="flex-1 max-w-3xl mx-2 sm:mx-8">
              <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>
            
            <span className="text-primary/60 text-xs sm:text-sm font-medium w-16 sm:w-20 text-right shrink-0">
              Step {currentStep} of {steps.length}
            </span>
          </div>
          
          {/* Step Indicators */}
          <div className="px-2 pb-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              {steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col items-center gap-2 relative"
                >
                  <div
                    className={`step-indicator relative z-10 ${
                      currentStep > step.id ? 'step-completed' :
                      currentStep === step.id ? 'step-active' :
                      'step-pending'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step.id
                    )}
                  </div>
                  <span className={`text-xs font-medium ${
                    currentStep >= step.id ? 'text-primary' : 'text-gray-400'
                  }`}>
                    {step.short}
                  </span>
                  
                  {index < steps.length - 1 && (
                    <motion.div
                      className={`step-connector absolute top-5 left-1/2 w-20 -ml-10 ${
                        currentStep > step.id ? 'connector-completed' :
                        currentStep > step.id + 1 ? 'connector-completed' :
                        currentStep === step.id + 1 ? 'connector-active' :
                        'connector-pending'
                      }`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: currentStep > step.id ? 1 : currentStep === step.id + 1 ? 1 : 0 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                      style={{ transformOrigin: 'left center' }}
                    />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="pt-4 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Step Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl" aria-hidden="true">{currentStepData.icon}</span>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary">
                  Step {currentStep} of {steps.length}: {currentStepData.title}
                </h1>
                <p className="text-primary/70">{stepDescriptions[currentStep as keyof typeof stepDescriptions]}</p>
              </div>
            </div>
          </motion.div>

          {/* Form Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="card overflow-hidden"
            >
              <div className="p-6 sm:p-8">
                <currentStepData.component />
              </div>
              
              {/* Navigation Buttons */}
              <div
                className={`px-4 sm:px-6 py-4 bg-gray-50/50 border-t border-gray-100 grid gap-3 sm:flex sm:items-center sm:justify-between ${
                  currentStep > 1 ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {currentStep > 1 && (
                  <button
                    onClick={prevStep}
                    className="btn-ghost w-full sm:w-auto justify-center min-h-[44px] border border-gray-200 bg-white flex items-center gap-1.5"
                    type="button"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Previous
                  </button>
                )}

                {currentStep < steps.length ? (
                  <button
                    onClick={nextStep}
                    className="btn-primary w-full sm:w-auto sm:ml-auto justify-center min-h-[44px] whitespace-nowrap inline-flex items-center gap-1.5"
                    type="button"
                  >
                    Next
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ) : null}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Help Text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-primary/50 text-sm mt-6"
          >
            Need help?{' '}
            <a href="https://wa.me/2347053890857" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-medium">
              Chat with an advisor
            </a>
          </motion.p>
        </div>
      </main>
    </motion.div>
  );
}