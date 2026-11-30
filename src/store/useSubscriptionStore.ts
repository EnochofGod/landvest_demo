import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Subscription } from '@/lib/supabase';

type WizardStep = 1 | 2 | 3 | 4;

type FormData = Partial<Subscription>;

interface SubscriptionState {
  currentStep: WizardStep;
  formData: FormData;
  agreementId: string | null;
  isSubmitting: boolean;
  error: string | null;

  setStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (data: Partial<FormData>) => void;
  resetForm: () => void;
  setAgreementId: (id: string) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setError: (error: string | null) => void;
  getFormData: () => FormData;
}

const initialFormData: FormData = {
  client_name: '',
  client_email: '',
  client_phone: '',
  client_dob: '',
  is_minor: false,
  guardian_name: '',
  guardian_email: '',
  guardian_phone: '',
  realtor_name: '',
  realtor_email: '',
  realtor_phone: '',
  realtor_license: '',
  property_address: '',
  property_price: 0,
  roi_percentage: 0,
  plan_type: 'monthly',
  down_payment: 0,
  monthly_payment: 0,
  contract_duration: 0,
};

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      currentStep: 1,
      formData: initialFormData,
      agreementId: null,
      isSubmitting: false,
      error: null,

      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((state) => ({ currentStep: (Math.min(state.currentStep + 1, 4) as WizardStep) })),
      prevStep: () => set((state) => ({ currentStep: (Math.max(state.currentStep - 1, 1) as WizardStep) })),

      updateFormData: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data },
        })),

      resetForm: () =>
        set({
          currentStep: 1,
          formData: initialFormData,
          agreementId: null,
          isSubmitting: false,
          error: null,
        }),

      setAgreementId: (id) => set({ agreementId: id }),
      setSubmitting: (isSubmitting) => set({ isSubmitting }),
      setError: (error) => set({ error }),

      getFormData: () => get().formData,
    }),
    {
      name: 'subscription-wizard',
      partialize: (state) => ({
        currentStep: state.currentStep,
        formData: state.formData,
        agreementId: state.agreementId,
      }),
    }
  )
);