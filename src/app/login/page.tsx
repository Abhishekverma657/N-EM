'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { toast } from '@/components/Toaster';

function VendorOtpLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function handleSendOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError('');
    if (phone.length !== 10) {
      setError('Enter a valid 10-digit registered mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send OTP.');
        toast.error(data.error || 'Failed to send OTP.');
        return;
      }
      setStep('OTP');
      setCooldown(30);
      toast.success(data.message || 'OTP sent via SMS!');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) {
      setError('Enter the 6-digit OTP received on your phone.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid OTP.');
        toast.error(data.error || 'Invalid OTP.');
        return;
      }
      toast.success('Login successful! Welcome to NeM.');
      router.push(redirect || '/vendor');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-red-50/40 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Branding Panel */}
        <div className="md:col-span-5 bg-[#232021] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#bd171c]/25 blur-2xl" />
          <div className="relative z-10 space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#e5b64a] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to NeM Portal
            </Link>

            <div className="flex items-center gap-2.5 pt-2">
              <img
                src="/nims-favicon.png"
                alt="NIMS Hospital"
                className="w-10 h-10 rounded-xl object-contain bg-white p-1"
              />
              <div>
                <div className="flex items-baseline tracking-tight leading-none">
                  <span className="text-2xl font-black text-[#bd171c]">N</span>
                  <span className="text-lg font-bold text-white mx-[0.5px]">e</span>
                  <span className="text-2xl font-black text-[#bd171c]">M</span>
                </div>
                <div className="text-[10px] text-[#e5b64a] font-semibold tracking-wider uppercase mt-0.5">
                  NIMS e-Marketplace
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold leading-snug">
                Vendor Portal — Secure Mobile OTP Login
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Sign in instantly using your registered 10-digit mobile number and DLT-verified SMS OTP.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#e5b64a] shrink-0" />
                One-Tap SMS OTP Authentication
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#e5b64a] shrink-0" />
                Bid Even While KYC is Pending
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#e5b64a] shrink-0" />
                Track Work Orders &amp; Live Auctions
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-8 text-[11px] text-slate-400">
            Jaipur-Delhi Highway (NH-11C) • 2,400+ Bed Super Speciality Hospital
          </div>
        </div>

        {/* Right OTP Login Form */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#bd171c] uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" /> Vendor OTP Access
            </div>
            <h1 className="text-2xl font-extrabold text-[#232021]">Vendor Sign In</h1>
            <p className="text-xs text-slate-500 mt-1">
              {step === 'PHONE'
                ? 'Enter your registered 10-digit mobile number to receive a 6-digit OTP'
                : `Enter the 6-digit OTP sent to +91 ${phone}`}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}

          {step === 'PHONE' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registered Mobile Number (10 digits)
                </label>
                <div className="relative flex">
                  <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 text-xs font-bold text-slate-600">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="98XXXXXXXX"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-r-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-[#bd171c] focus:border-transparent focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || phone.length !== 10}
                className="w-full py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'Sending OTP...' : 'Send Login OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    6-Digit SMS OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('PHONE');
                      setOtp('');
                      setError('');
                    }}
                    className="text-[11px] font-bold text-[#bd171c] hover:underline cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold tracking-[0.25em] focus:ring-2 focus:ring-[#bd171c] focus:border-transparent focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'Verifying OTP...' : 'Verify & Sign In'}
              </button>

              <div className="text-center">
                {cooldown > 0 ? (
                  <span className="text-xs text-slate-400">Resend OTP in {cooldown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={loading}
                    className="text-xs font-bold text-[#bd171c] hover:underline cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">
              New Vendor?{' '}
              <Link href="/register" className="text-[#bd171c] font-bold hover:underline">
                Complete Vendor Registration →
              </Link>
            </p>
            <p className="text-[11px] text-slate-400">
              NIMS Procurement Admin?{' '}
              <Link href="/login/admin" className="text-slate-700 font-semibold hover:text-[#bd171c] hover:underline">
                Admin Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading...</div>}>
      <VendorOtpLoginForm />
    </Suspense>
  );
}
