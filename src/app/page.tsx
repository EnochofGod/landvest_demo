'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const [role, setRole] = useState<'client' | 'admin'>('client');

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-[rgba(38,5,40,0.08)] bg-[#260528] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            <div className="flex items-center gap-4">
              <Image src="/landvest-logo.png" alt="Landvest" width={1200} height={600} className="h-12 sm:h-24 w-auto" priority />
              {/* <nav className="hidden md:flex items-center gap-6">
                <Link href="/subscribe" className="text-white hover:text-[#F96302] font-medium">Subscribe</Link>
                <Link href="/admin" className="text-white hover:text-[#F96302] font-medium">Admin</Link>
              </nav> */}
            </div>
            <div className="flex items-center bg-white/10 rounded-full p-1">
              <button
                onClick={() => setRole('client')}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${role === 'client' ? 'bg-[#F96302] text-white' : 'text-white/70 hover:text-white'}`}
              >
                Client Mode
              </button>
              <button
                onClick={() => setRole('admin')}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${role === 'admin' ? 'bg-[#F96302] text-white' : 'text-white/70 hover:text-white'}`}
              >
                Admin Mode
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          <div className="text-center mb-16 flex flex-col gap-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#1E2432] leading-tight">
              Co-Ownership Made Simple
            </h1>
            <p className="text-lg sm:text-xl text-[#4A5568] max-w-2xl mx-auto">
              Landvest enables seamless property co-ownership with transparent ROI tracking,
              automated payment schedules, and legally binding digital agreements.
            </p>
            {role === 'client' ? (
              <div className="max-w-2xl mx-auto text-center flex flex-col gap-4">
                <Link
                  href="/subscribe"
                  className="inline-block w-full px-8 py-4 bg-[#F96302] text-white rounded-xl text-lg font-semibold hover:bg-[#E05600] transition-colors shadow-lg hover:shadow-xl"
                >
                  Start Co-Ownership Wizard →
                </Link>
                <p className="text-[#4A5568]">4-step guided process: Client → Realtor → ROI/Plan → Sign</p>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto text-center flex flex-col gap-4">
                <Link
                  href="/admin"
                  className="inline-block w-full px-8 py-4 bg-[#260528] text-white rounded-xl text-lg font-semibold hover:bg-[#360939] transition-colors shadow-lg hover:shadow-xl"
                >
                  Open Admin Dashboard →
                </Link>
                <p className="text-[#4A5568]">Verify agreements, manage 24h alerts, override ROI</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
            <div className="relative overflow-hidden rounded-2xl shadow-lg group">
              <Image src="/boardroom.png" alt="Landvest boardroom" width={768} height={776} className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <p className="font-semibold text-lg">Boardroom Decisions</p>
                <p className="text-sm opacity-90">Transparent governance for co-owners</p>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl shadow-lg group">
              <Image src="/property.jpg" alt="Landvest property" width={768} height={473} className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <p className="font-semibold text-lg">Premium Properties</p>
                <p className="text-sm opacity-90">Verified real estate opportunities</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
              <div className="w-12 h-12 bg-[#FFF3EB] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-[#F96302]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[#1E2432] mb-2">Digital Agreements</h3>
              <p className="text-[#4A5568]">Legally binding co-ownership contracts with e-signatures and PDF generation.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
              <div className="w-12 h-12 bg-[#F2EBF6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-[#F96302]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[#1E2432] mb-2">ROI Tracking</h3>
              <p className="text-[#4A5568]">Transparent return on investment calculations with real-time payment schedules.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
              <div className="w-12 h-12 bg-[#F2EBF6] rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-[#F96302]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[#1E2432] mb-2">Admin Controls</h3>
              <p className="text-[#4A5568]">Verification workflow, 24-hour alerts, and ROI override capabilities.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[rgba(38,5,40,0.08)] bg-[#260528] py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <p>Landvest Co-Ownership Platform &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
}
