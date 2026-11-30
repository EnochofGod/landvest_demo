'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams } from 'next/navigation';
import { supabase, Subscription } from '@/lib/supabase';
import { AgreementTemplate } from '@/components/AgreementTemplate';
import { generateAgreementPDF, generateScheduleA } from '@/lib/pdfGenerator';
import { saveAs } from 'file-saver';
import { motion } from 'framer-motion';
import Link from 'next/link';

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Draft' },
  pending_verification: { bg: 'bg-yellow-50', text: 'text-yellow-700', label: 'Pending Verification' },
  verified: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Verified' },
  active: { bg: 'bg-green-50', text: 'text-green-700', label: 'Active' },
  completed: { bg: 'bg-purple-50', text: 'text-purple-700', label: 'Completed' },
};

function AgreementPageContent() {
  const params = useParams();
  const id = params.id as string;
  const [agreement, setAgreement] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  const fetchAgreement = async () => {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      if (!data) throw new Error('Agreement not found');
      setAgreement(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agreement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAgreement();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDownloadPDF = async (type: 'agreement' | 'scheduleA') => {
    if (!agreement) return;
    setGeneratingPDF(true);
    try {
      let blob: Blob;
      if (type === 'agreement') {
        blob = await generateAgreementPDF(agreement);
      } else {
        blob = await generateScheduleA(agreement);
      }
      saveAs(blob, `${type}-${agreement.id.slice(0, 8)}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-primary/60">Loading agreement...</p>
        </motion.div>
      </div>
    );
  }

  if (error || !agreement) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md mx-auto"
        >
          <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-bold text-primary mb-4">Agreement Not Found</h1>
          <p className="text-primary/60 mb-6">{error || 'The requested agreement could not be found.'}</p>
          <Link href="/subscribe" className="btn-accent inline-block">
            Create New Agreement
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3 sm:py-0 sm:h-16">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <Link href="/" className="text-primary/60 hover:text-accent transition-colors shrink-0" aria-label="Back to home">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-bold text-primary truncate">Agreement Preview</h1>
                <p className="text-xs sm:text-sm text-primary/50 truncate">ID: {agreement.id.slice(0, 8).toUpperCase()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${statusConfig[agreement.status].bg} ${statusConfig[agreement.status].text}`}>
                {statusConfig[agreement.status].label}
              </span>
              <button
                onClick={handlePrint}
                className="btn-outline text-sm hidden sm:flex"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadPDF('agreement')}
                  disabled={generatingPDF}
                  className="btn-primary text-sm flex items-center gap-2"
                >
                  <span className="hidden sm:inline">Agreement</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                <button
                  onClick={() => handleDownloadPDF('scheduleA')}
                  disabled={generatingPDF}
                  className="btn-success text-sm flex items-center gap-2"
                >
                  <span className="hidden sm:inline">Schedule A</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Agreement Document */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white shadow-2xl rounded-2xl overflow-hidden"
        >
          <AgreementTemplate data={agreement} showSignatures={true} forPrint={false} />
        </motion.div>
      </main>

      <style jsx>{`
        @media print {
          header { display: none !important; }
          main { padding: 0 !important; }
          .bg-white { box-shadow: none !important; border: none !important; border-radius: 0 !important; }
        }
      `}</style>
    </div>
  );
}

export default function AgreementPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-primary/60">Loading agreement...</p>
          </div>
        </div>
      }
    >
      <AgreementPageContent />
    </Suspense>
  );
}