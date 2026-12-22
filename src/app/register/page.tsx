'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileUp,
  Landmark,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { toast } from '@/components/Toaster';
import { validateVendorRegistration } from '@/lib/validation';

interface UploadedDoc {
  docName: string;
  fileKey: string;
  fileUrl: string;
  fileName: string;
  previewUrl: string;
  isImage: boolean;
}

const DEFAULT_KYC_TYPES = [
  'PAN Card (PDF/Image)',
  'GSTIN Registration Certificate',
  'Cancelled Cheque / Bank Proof',
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    pan: '',
    gstin: '',
    phone: '',
    address: '',
    bankAccount: '',
    ifsc: '',
    msmeNumber: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [kycDocs, setKycDocs] = useState<Record<string, UploadedDoc>>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function handleFileUpload(docName: string, file: File | undefined) {
    if (!file) return;
    setError('');
    setUploadingDoc(docName);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'kyc');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || `Failed to upload ${docName}`);
        return;
      }
      setKycDocs((prev) => ({
        ...prev,
        [docName]: {
          docName,
          fileKey: data.key,
          fileUrl: data.s3Url || data.url,
          fileName: data.fileName || file.name,
          previewUrl: data.previewUrl || data.url,
          isImage: file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name),
        },
      }));
    } finally {
      setUploadingDoc(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const errs = validateVendorRegistration(form);
    setFieldErrors(errs);
    const firstMsg = Object.values(errs)[0];
    if (firstMsg) {
      setError(firstMsg);
      toast.error(firstMsg);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          kycDocuments: Object.values(kycDocs).map((d) => ({
            docName: d.docName,
            fileKey: d.fileKey,
            fileUrl: d.fileUrl,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error || 'Registration failed');
        toast.error(data.error || 'Registration failed');
        return;
      }
      toast.success('Vendor account created! Redirecting to your portal...');
      router.push('/vendor');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-red-50/40 flex items-center justify-center p-4 sm:py-10">
      <div className="w-full max-w-6xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding Panel */}
        <div className="lg:col-span-4 bg-[#232021] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#bd171c]/25 blur-2xl" />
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
                <div className="text-xl font-extrabold tracking-tight leading-none">
                  N<span className="text-[#bd171c]">eM</span>
                </div>
                <div className="text-[10px] text-[#e5b64a] font-semibold tracking-wider uppercase mt-0.5">
                  NIMS e-Marketplace
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold leading-snug">
                Vendor Onboarding &amp; Instant Bidding
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Register your firm on NeM to participate in NIMS Hospital Jaipur tenders across
                medical equipment, construction, pharma, and services.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
              <div className="font-bold text-[#e5b64a] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Zero-Wait Provisional Bidding
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Account banne ke turant baad aap live tenders par bid book kar sakte hain — chahe KYC
                verification abhi pending ho.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Encrypted Two-Envelope Submissions
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Secure KYC Document Storage
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Live Reverse Auction Participation
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-8 text-[11px] text-slate-400">
            Already registered?{' '}
            <Link href="/login" className="text-[#e5b64a] font-bold hover:underline">
              Sign In →
            </Link>
          </div>
        </div>

        {/* Right Registration Form */}
        <div className="lg:col-span-8 p-6 sm:p-10">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#bd171c] uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" /> New Vendor Signup
            </div>
            <h1 className="text-2xl font-extrabold text-[#232021]">Create Your Vendor Account</h1>
            <p className="text-xs text-slate-500 mt-1">
              Fill in your business &amp; tax details to start booking bids on NeM
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Account & Company */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#bd171c]" />
                1. Account &amp; Company Details
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Authorized Signatory Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rajesh Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company / Firm Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    placeholder="e.g. MedTech Solutions Pvt Ltd"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Min 6 characters"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Toggle Password"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Tax & Bank */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[#bd171c]" />
                2. Tax, Contact &amp; Bank Details
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PAN Number * <span className="text-[10px] font-normal text-slate-400">(10 chars)</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={form.pan}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                      setForm({ ...form, pan: val });
                      setFieldErrors((p) => ({ ...p, pan: '' }));
                    }}
                    placeholder="AABCM1234D"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm uppercase focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.pan ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  <p className={`text-[10px] mt-1 ${fieldErrors.pan ? 'text-red-600 font-semibold' : 'text-slate-400'}`}>
                    {fieldErrors.pan || 'Format: 5 letters + 4 digits + 1 letter (e.g. AABCM1234D)'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    GSTIN * <span className="text-[10px] font-normal text-slate-400">(15 chars)</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={15}
                    value={form.gstin}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                      setForm({ ...form, gstin: val });
                      setFieldErrors((p) => ({ ...p, gstin: '' }));
                    }}
                    placeholder="08AABCM1234D1Z5"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm uppercase focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.gstin ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  <p className={`text-[10px] mt-1 ${fieldErrors.gstin ? 'text-red-600 font-semibold' : 'text-slate-400'}`}>
                    {fieldErrors.gstin || '15-char GSTIN containing your PAN (e.g. 08AABCM1234D1Z5)'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number <span className="text-[10px] font-normal text-slate-400">(10 digits)</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setForm({ ...form, phone: digits });
                      setFieldErrors((p) => ({ ...p, phone: '' }));
                    }}
                    placeholder="98XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.phone ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    MSME Udyam No. (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={19}
                    value={form.msmeNumber}
                    onChange={(e) => {
                      setForm({ ...form, msmeNumber: e.target.value.toUpperCase() });
                      setFieldErrors((p) => ({ ...p, msmeNumber: '' }));
                    }}
                    placeholder="UDYAM-RJ-17-0012345"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm uppercase focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.msmeNumber ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.msmeNumber && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.msmeNumber}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bank Account No.
                  </label>
                  <input
                    type="text"
                    value={form.bankAccount}
                    onChange={(e) => setForm({ ...form, bankAccount: e.target.value })}
                    placeholder="Enter bank account number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    value={form.ifsc}
                    onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })}
                    placeholder="SBIN0001234"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registered Business Address
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Full office address, city, state & pin code"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: KYC Documents (S3) */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3. KYC Documents Upload (Optional Now — Securely Stored)
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {DEFAULT_KYC_TYPES.map((docName) => {
                  const uploaded = kycDocs[docName];
                  const isUploading = uploadingDoc === docName;
                  return (
                    <div
                      key={docName}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {uploaded?.isImage && (
                          <img
                            src={uploaded.previewUrl}
                            alt={uploaded.fileName}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-white"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-800">{docName}</div>
                          {uploaded ? (
                            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5 truncate">
                              ✓ {uploaded.fileName}
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-400">PDF, PNG or JPG (max 10 MB)</div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {uploaded && (
                          <a
                            href={uploaded.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-semibold transition"
                          >
                            View ↗
                          </a>
                        )}
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0">
                        {isUploading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#bd171c]" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <FileUp className="w-3.5 h-3.5 text-[#bd171c]" />
                            {uploaded ? 'Replace File' : 'Upload File'}
                          </>
                        )}
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => handleFileUpload(docName, e.target.files?.[0])}
                        />
                      </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || uploadingDoc !== null}
              className="w-full py-3.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Creating Account...' : 'Register & Start Bidding on NeM'}
            </button>

            <p className="text-center text-xs text-slate-500 lg:hidden">
              Already registered?{' '}
              <Link href="/login" className="text-[#bd171c] font-bold hover:underline">
                Sign In here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
