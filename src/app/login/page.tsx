'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
        return;
      }
      if (redirect) {
        router.push(redirect);
      } else if (data.user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/vendor');
      }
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
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#bd171c] text-white font-extrabold text-xl">
                +
              </span>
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
                NIMS Hospital Jaipur e-Procurement &amp; Bidding
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Single secure sign-in for NIMS Procurement Admin and Registered Vendors.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#e5b64a] shrink-0" />
                Sealed Two-Envelope Tendering
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#e5b64a] shrink-0" />
                Bid Even While KYC is Pending
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#e5b64a] shrink-0" />
                Live Reverse Auction &amp; Audit Trail
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-8 text-[11px] text-slate-400">
            Jaipur-Delhi Highway (NH-11C) • 2,400+ Bed Super Speciality Hospital
          </div>
        </div>

        {/* Right Login Form */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#bd171c] uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" /> Secure Access
            </div>
            <h1 className="text-2xl font-extrabold text-[#232021]">Sign In to NeM</h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered email and password to continue
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:border-transparent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:border-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle Password Visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">
              New Vendor?{' '}
              <Link href="/register" className="text-[#bd171c] font-bold hover:underline">
                Quick Register &amp; Bid Immediately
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
      <LoginForm />
    </Suspense>
  );
}
