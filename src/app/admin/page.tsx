'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase, Subscription } from '@/lib/supabase';
import { AgreementTemplate } from '@/components/AgreementTemplate';
import { SignaturePad } from '@/components/SignaturePad';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { calculateDividend, formatCurrency as fmtCurrency, formatDate as fmtDate, getMaturityDate } from '@/lib/dividendCalculations';

const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400', label: 'Draft' },
  pending_verification: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending Verification' },
  verified: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Verified' },
  active: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Active' },
  completed: { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500', label: 'Completed' },
};

const tabs = [
  { id: 'verification', label: 'Verification', icon: '✅' },
  { id: 'alerts', label: '24h Alerts', icon: '⚠️' },
  { id: 'override', label: 'ROI Override', icon: '📊' },
] as const;

export default function AdminPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgreement, setSelectedAgreement] = useState<Subscription | null>(null);
  const [adminSignature, setAdminSignature] = useState<string | null>(null);
  const [overrideId, setOverrideId] = useState<string>('');
  const [overrideROI, setOverrideROI] = useState<string>('');
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'verification' | 'alerts' | 'override'>('verification');

  const fetchSubscriptions = async () => {
    try {
      // Prefer the joined query (realtor record), but fall back to a plain
      // select if the realtors relationship is not present in the database.
      let { data, error } = await supabase
        .from('subscriptions')
        .select('*, realtors(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[admin] joined query failed, retrying without realtors join:', error.message);
        const retry = await supabase
          .from('subscriptions')
          .select('*')
          .order('created_at', { ascending: false });
        data = retry.data;
        error = retry.error;
      }

      if (error) throw error;
      setSubscriptions(data || []);
    } catch (err) {
      console.error('Error fetching subscriptions:', err instanceof Error
        ? { name: err.name, message: err.message, stack: err.stack }
        : err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSubscriptions();
  }, []);

  const pendingVerifications = subscriptions.filter(s => s.status === 'pending_verification');
  const alerts = pendingVerifications.map(s => ({
    id: s.id,
    message: `Agreement ${s.id.slice(0, 8)}... requires verification (${s.client_name})`,
    type: 'warning' as const,
    created_at: s.created_at,
  }));

  const handleVerify = async (id: string) => {
    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({ status: 'verified' })
        .eq('id', id);
      if (error) throw error;
      fetchSubscriptions();
    } catch (error) {
      console.error('Error verifying:', error);
    }
  };

  const handleROIOverride = async (id: string) => {
    const newROI = parseFloat(overrideROI);
    if (isNaN(newROI) || newROI <= 0 || newROI > 100) return;

    try {
      const response = await fetch('/api/admin/roi-override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: id,
          newROI,
          reason: 'Admin ROI override',
          adminEmail: 'admin@landvest.ng',
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to override ROI');

      setShowOverrideModal(false);
      setOverrideROI('');
      fetchSubscriptions();
    } catch (error) {
      console.error('Error overriding ROI:', error);
    }
  };

  const handleAdminSign = async (id: string) => {
    if (!adminSignature) return;

    try {
      const subscription = subscriptions.find(s => s.id === id);
      if (!subscription) return;

      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: 'active',
          signed_at: new Date().toISOString(),
        })
        .eq('id', id);
      if (error) throw error;
      setSelectedAgreement(null);
      setAdminSignature(null);
      fetchSubscriptions();
    } catch (error) {
      console.error('Error signing:', error);
    }
  };

  const formatCurrency = fmtCurrency;
  const formatDate = fmtDate;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#260528] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-9 h-9 bg-gradient-primary rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <span className="font-display text-xl font-bold text-white hidden sm:block">Landvest Admin</span>
              </Link>
              <span className="hidden md:block px-3 py-1 bg-white/10 text-white text-sm font-medium rounded-full">
                Dashboard
              </span>
            </div>
            <Link href="/" className="text-white/80 hover:text-[#F96302] font-medium">
              ← Home
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-gray-100 px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap" aria-label="Admin tabs">
            {tabs.map((tab) => {
              const count = tab.id === 'verification' ? pendingVerifications.length : tab.id === 'alerts' ? alerts.length : 0;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-4 text-sm font-medium border-b-2 transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'border-[#F96302] text-[#F96302] bg-white/5'
                      : 'border-transparent text-[#4A5568] hover:text-[#260528] hover:bg-white/5'
                  }`}
                >
                  <span aria-hidden="true">{tab.icon}</span>
                  {tab.label}
                  {count > 0 && (
                    <span className="px-2 py-0.5 text-xs font-semibold bg-error text-white rounded-full animate-pulse">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <StatCard
            title="Total Agreements"
            value={subscriptions.length}
            icon="📄"
            color="primary"
          />
          <StatCard
            title="Pending Verification"
            value={pendingVerifications.length}
            icon="⏳"
            color="warning"
          />
          <StatCard
            title="Verified"
            value={subscriptions.filter(s => s.status === 'verified').length}
            icon="✅"
            color="success"
          />
          <StatCard
            title="Active"
            value={subscriptions.filter(s => s.status === 'active').length}
            icon="🟢"
            color="success"
          />
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'verification' && (
            <motion.div
              key="verification"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-primary">Pending Verification</h2>
                  <p className="text-primary/60">Review and verify submitted agreements</p>
                </div>
              </div>

              {loading ? (
                <div className="card p-12 text-center">
                  <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-primary/60">Loading agreements...</p>
                </div>
              ) : pendingVerifications.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="w-16 h-16 bg-[#F2EBF6] rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-[#F96302]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-primary mb-2">All Caught Up!</h3>
                  <p className="text-primary/60">No pending verifications at this time.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingVerifications.map((sub, index) => (
                    <motion.article
                      key={sub.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="card-hover p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
<h3 className="font-display text-lg font-semibold text-primary">{sub.subscriber_name || sub.client_name || 'Unknown Subscriber'}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig[sub.status].bg} ${statusConfig[sub.status].text}`}>
                            {statusConfig[sub.status].label}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-sm text-primary/70">
                          <p>📍 {sub.subscriber_address || sub.property_address || '—'}</p>
                          <p>💰 {formatCurrency(Number(sub.investment_amount ?? sub.property_price ?? 0))} | Dividend: {(calculateDividend(Number(sub.investment_amount ?? sub.property_price ?? 0), Number(sub.contract_duration ?? 12) as 6 | 12 | 18 | 24).rate * 100).toFixed(0)}%</p>
                          <p>📈 Dividend: {formatCurrency(calculateDividend(Number(sub.investment_amount ?? sub.property_price ?? 0), Number(sub.contract_duration ?? 12) as 6 | 12 | 18 | 24).dividend)}</p>
                          <p>🏁 Maturity: {formatCurrency(calculateDividend(Number(sub.investment_amount ?? sub.property_price ?? 0), Number(sub.contract_duration ?? 12) as 6 | 12 | 18 | 24).totalMaturity)}</p>
                          <p>📅 {formatDate(sub.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => setSelectedAgreement(sub)}
                          className="btn-outline text-sm"
                        >
                          Review
                        </button>
                        <button
                          onClick={() => handleVerify(sub.id)}
                          className="btn-success text-sm"
                        >
                          Verify
                        </button>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'alerts' && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-primary">24-Hour Alerts</h2>
                  <p className="text-primary/60">Agreements requiring urgent attention</p>
                </div>
              </div>

              {alerts.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="w-16 h-16 bg-[#F2EBF6] rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-[#F96302]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-primary mb-2">No Active Alerts</h3>
                  <p className="text-primary/60">All agreements are up to date.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {alerts.map((alert, index) => (
                    <motion.article
                      key={alert.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="card-hover p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 rounded-full text-xs bg-yellow-50 text-yellow-700 font-medium">Warning</span>
                          <span className="text-sm text-primary/50">{formatDate(alert.created_at)}</span>
                        </div>
                        <p className="text-primary/80">{alert.message}</p>
                      </div>
                      <button
                        onClick={() => {
                          const sub = subscriptions.find(s => s.id === alert.id);
                          if (sub) setSelectedAgreement(sub);
                          setActiveTab('verification');
                        }}
                        className="btn-primary whitespace-nowrap"
                      >
                        Review
                      </button>
                    </motion.article>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'override' && (
            <motion.div
              key="override"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-primary">ROI Override</h2>
                  <p className="text-primary/60">Adjust ROI percentage for verified/active agreements</p>
                </div>
              </div>

              {subscriptions.filter(s => s.status === 'verified' || s.status === 'active').length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-primary mb-2">No Overrideable Agreements</h3>
                  <p className="text-primary/60">Agreements must be verified or active to override ROI.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {subscriptions.filter(s => s.status === 'verified' || s.status === 'active').map((sub, index) => (
                    <motion.article
                      key={sub.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="card-hover p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                      <div>
                        <h3 className="font-display text-lg font-semibold text-primary">{sub.client_name}</h3>
                        <p className="text-primary/60 text-sm mt-1">
                          Current Dividend: <span className="font-medium text-accent-dark">{(calculateDividend(Number(sub.investment_amount ?? sub.property_price ?? 0), Number(sub.contract_duration ?? 12) as 6 | 12 | 18 | 24).rate * 100).toFixed(0)}%</span> | {sub.subscriber_address || sub.property_address}
                        </p>
                        <p className="text-primary/60 text-sm mt-1">
                          Dividend: {formatCurrency(calculateDividend(Number(sub.investment_amount ?? sub.property_price ?? 0), Number(sub.contract_duration ?? 12) as 6 | 12 | 18 | 24).dividend)} | Maturity: {formatCurrency(calculateDividend(Number(sub.investment_amount ?? sub.property_price ?? 0), Number(sub.contract_duration ?? 12) as 6 | 12 | 18 | 24).totalMaturity)}
                        </p>
                      </div>
                      <button
onClick={() => {
                          setSelectedAgreement(sub);
                          setOverrideId(sub.id);
                          setOverrideROI(String(sub.applied_roi_percent ?? sub.roi_percentage ?? ''));
                          setShowOverrideModal(true);
                        }}
                        className="btn-accent"
                      >
                        Override ROI
                      </button>
                    </motion.article>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {selectedAgreement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between z-10">
                <h3 className="font-display text-lg font-semibold text-primary">Agreement Review: {selectedAgreement.client_name}</h3>
                <button onClick={() => setSelectedAgreement(null)} className="text-primary/50 hover:text-primary text-2xl leading-none">&times;</button>
              </div>
              <div className="p-6">
                <AgreementTemplate data={selectedAgreement} showSignatures={true} />
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h4 className="font-semibold text-primary mb-4">Admin Signature</h4>
                  <SignaturePad
                    value={adminSignature}
                    onChange={setAdminSignature}
                    height={150}
                  />
                  <div className="flex flex-wrap gap-3 mt-4">
                    <button
                      onClick={() => handleAdminSign(selectedAgreement.id)}
                      disabled={!adminSignature}
                      className="btn-success"
                    >
                      Sign & Activate
                    </button>
                    <button
                      onClick={() => setSelectedAgreement(null)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showOverrideModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:max-w-lg"
            >
              <h3 className="font-display text-lg font-semibold text-primary mb-4">Override ROI</h3>
              <div className="form-field mb-4">
                <label htmlFor="override-roi" className="block text-sm font-medium text-primary mb-1">
                  New ROI Percentage
                </label>
                <input
                  id="override-roi"
                  type="number"
                  value={overrideROI}
                  onChange={(e) => setOverrideROI(e.target.value)}
                  placeholder="New ROI %"
                  min="0.1"
                  max="100"
                  step="0.1"
                  className="input-field"
                />
              </div>
              <div className="flex flex-wrap gap-3 justify-end">
                <button
                  onClick={() => handleROIOverride(overrideId)}
                  className="btn-accent"
                >
                  Apply Override
                </button>
                <button
                  onClick={() => { setShowOverrideModal(false); setOverrideROI(''); }}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: string; color: string }) {
  const colorStyles = {
    primary: 'bg-[#F2EBF6] text-[#260528] border-[#260528]/10',
    success: 'bg-[#FFF3EB] text-[#F96302] border-[#F96302]/20',
    warning: 'bg-[#FFF3EB] text-[#F96302] border-[#F96302]/20',
    error: 'bg-[#FFF3EB] text-[#E05600] border-[#E05600]/20',
  }[color] || 'bg-white text-[#1E2432] border-[#260528]/10';

  return (
    <div className={`card p-6 ${colorStyles} border`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="font-display text-3xl font-bold mt-1">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" aria-hidden="true">
          {icon}
        </div>
      </div>
    </div>
  );
}