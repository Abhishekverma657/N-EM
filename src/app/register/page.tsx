'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Landmark,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  User,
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

interface IfscInfo {
  valid: boolean;
  ifsc: string;
  bank: string;
  branch: string;
  city: string;
  state: string;
}

const TENDER_KYC_DOCS = [
  {
    name: 'PAN Card (PDF/Image)',
    hint: 'Company or Proprietor PAN card (Optional)',
  },
  {
    name: 'GSTIN Registration Certificate',
    hint: 'Valid GST certificate - Form GST REG-06 (Optional)',
  },
  {
    name: 'Cancelled Cheque / Bank Proof',
    hint: 'For NEFT/RTGS & EMD refund verification (Optional)',
  },
  {
    name: 'Company Registration / Incorporation Certificate',
    hint: 'MOA/AOA, Partnership Deed, or Shop Act License',
  },
  {
    name: 'MSME / Udyam Certificate',
    hint: 'Optional — upload if claiming MSME EMD exemption',
  },
  {
    name: 'ISO / Quality / OEM Authorization (MAF)',
    hint: 'ISO 9001/13485 or Manufacturer Authorization',
  },
  {
    name: 'Past Work Orders / Experience Proof',
    hint: 'Hospital or institutional supply/work completion proof',
  },
  {
    name: 'ITR / Audited Turnover Proof',
    hint: 'Last 1–3 years ITR or CA Turnover Certificate',
  },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  companyName: '',
  pan: '',
  gstin: '',
  phone: '',
  address: '',
  accountHolderName: '',
  bankAccount: '',
  confirmBankAccount: '',
  ifsc: '',
  bankName: '',
  bankBranch: '',
  msmeNumber: '',
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [ifscInfo, setIfscInfo] = useState<IfscInfo | null>(null);
  const [ifscLoading, setIfscLoading] = useState(false);
  const [ifscError, setIfscError] = useState('');

  const [docSlots, setDocSlots] = useState(TENDER_KYC_DOCS);
  const [customDocTitle, setCustomDocTitle] = useState('');
  const [kycDocs, setKycDocs] = useState<Record<string, UploadedDoc>>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function resetRegistrationForm() {
    setForm(INITIAL_FORM);
    setIfscInfo(null);
    setIfscError('');
    setDocSlots(TENDER_KYC_DOCS);
    setCustomDocTitle('');
    setKycDocs({});
    setFieldErrors({});
    setError('');
  }

  useEffect(() => {
    resetRegistrationForm();
  }, []);

  async function verifyIfsc(codeInput?: string) {
    const code = (codeInput ?? form.ifsc).toUpperCase().trim();
    if (!code || code.length !== 11) {
      setIfscInfo(null);
      setIfscError('Enter an 11-character IFSC code to verify bank branch.');
      return;
    }
    setIfscLoading(true);
    setIfscError('');
    setIfscInfo(null);
    try {
      const res = await fetch(`/api/ifsc/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) {
        setIfscError(data.error || 'Invalid IFSC code.');
        return;
      }
      setIfscInfo(data);
      setForm((prev) => ({
        ...prev,
        bankName: data.bank || '',
        bankBranch: [data.branch, data.city, data.state].filter(Boolean).join(', '),
      }));
      toast.success(`Bank Verified: ${data.bank} (${data.branch})`);
    } catch {
      setIfscError('Unable to reach IFSC verification service.');
    } finally {
      setIfscLoading(false);
    }
  }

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
        toast.error(data.error || `Failed to upload ${docName}`);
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
      toast.success(`${docName} uploaded!`);
    } finally {
      setUploadingDoc(null);
    }
  }

  function handleAddCustomDocSlot() {
    const title = customDocTitle.trim();
    if (!title) return;
    if (docSlots.some((d) => d.name.toLowerCase() === title.toLowerCase())) {
      toast.info('Document slot already exists.');
      return;
    }
    setDocSlots((prev) => [
      ...prev,
      { name: title, hint: 'Additional tender supporting document (Optional)' },
    ]);
    setCustomDocTitle('');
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
      toast.success('Vendor registration completed! Redirecting to your portal...');
      resetRegistrationForm();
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
              <h2 className="text-2xl font-extrabold leading-snug">
                Vendor Registration &amp; Onboarding
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Register your firm on NeM to participate in NIMS Hospital Jaipur work orders across
                medical equipment, construction, pharma, and services.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#e5b64a]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Zero-Wait Provisional Bidding
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Registration complete hone ke turant baad aap live work orders par bid book kar sakte
                hain — chahe KYC verification abhi pending ho.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                1. Personal &amp; Signatory Info
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                2. Company &amp; MSME Details
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                3. Tax &amp; Instant IFSC Bank Verification
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                4. All Tender &amp; KYC Documents (1-Click Reuse)
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-8 text-[11px] text-slate-400">
            Already registered?{' '}
            <Link href="/login" className="text-[#e5b64a] font-bold hover:underline">
              Sign in here →
            </Link>
          </div>
        </div>

        {/* Right Registration Form */}
        <div className="lg:col-span-8 p-6 sm:p-10 max-h-[92vh] overflow-y-auto">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#bd171c] uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" /> New Vendor Registration
            </div>
            <h1 className="text-2xl font-extrabold text-[#232021]">Register Your Vendor Account</h1>
            <p className="text-xs text-slate-500 mt-1">
              Complete Personal Info, Company Details, Tax &amp; Bank Verification, and Tender Documents
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-7">
            {/* STEP 1: Personal Info */}
            <div className="space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#bd171c]" />
                1. Personal &amp; Signatory Info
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
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      setFieldErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="Full Name"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.name ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.name}</p>
                  )}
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
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      setFieldErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="you@company.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.email ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.email}</p>
                  )}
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

            {/* STEP 2: Company Info */}
            <div className="space-y-3.5 pt-4 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#bd171c]" />
                2. Company / Firm Info
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company / Firm Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.companyName}
                    onChange={(e) => {
                      setForm({ ...form, companyName: e.target.value });
                      setFieldErrors((p) => ({ ...p, companyName: '' }));
                    }}
                    placeholder="ABC MedTech Pvt Ltd"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.companyName ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.companyName && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.companyName}</p>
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

            {/* STEP 3: Tax & Bank Details + Free IFSC Verification */}
            <div className="space-y-3.5 pt-4 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[#bd171c]" />
                3. Tax &amp; Bank Details (Live IFSC Verification)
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

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Account Holder Name <span className="text-[10px] font-normal text-slate-400">(As per Bank Passbook / Cancelled Cheque)</span>
                  </label>
                  <input
                    type="text"
                    value={form.accountHolderName}
                    onChange={(e) => {
                      setForm({ ...form, accountHolderName: e.target.value });
                      setFieldErrors((p) => ({ ...p, accountHolderName: '' }));
                    }}
                    placeholder="e.g. ABC MedTech Pvt Ltd or Rajesh Sharma"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.accountHolderName ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.accountHolderName && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.accountHolderName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bank Account No. <span className="text-[10px] font-normal text-slate-400">(9–18 digits)</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={18}
                    value={form.bankAccount}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 18);
                      setForm({ ...form, bankAccount: digits });
                      setFieldErrors((p) => ({ ...p, bankAccount: '', confirmBankAccount: '' }));
                    }}
                    placeholder="Enter 9–18 digit account no."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.bankAccount ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  <p className={`text-[10px] mt-1 ${fieldErrors.bankAccount ? 'text-red-600 font-semibold' : 'text-slate-400'}`}>
                    {fieldErrors.bankAccount || 'Digits only (9 to 18 digits)'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Account No.
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={18}
                    onPaste={(e) => e.preventDefault()}
                    value={form.confirmBankAccount}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 18);
                      setForm({ ...form, confirmBankAccount: digits });
                      setFieldErrors((p) => ({ ...p, confirmBankAccount: '' }));
                    }}
                    placeholder="Re-enter bank account no."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                      fieldErrors.confirmBankAccount ||
                      (form.confirmBankAccount && form.confirmBankAccount !== form.bankAccount)
                        ? 'border-red-500 bg-red-50/40'
                        : form.confirmBankAccount && form.confirmBankAccount === form.bankAccount
                          ? 'border-emerald-500 bg-emerald-50/30'
                          : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.confirmBankAccount ? (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.confirmBankAccount}</p>
                  ) : form.confirmBankAccount && form.confirmBankAccount !== form.bankAccount ? (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">Account numbers do not match</p>
                  ) : form.confirmBankAccount && form.confirmBankAccount === form.bankAccount ? (
                    <p className="text-[10px] mt-1 text-emerald-600 font-semibold">Account numbers matched ✓</p>
                  ) : (
                    <p className="text-[10px] mt-1 text-slate-400">Re-type account number to confirm</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    IFSC Code (Auto-Fetch Bank &amp; Branch)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={11}
                      value={form.ifsc}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                        setForm((prev) => ({
                          ...prev,
                          ifsc: val,
                          bankName: val.length === 11 ? prev.bankName : '',
                          bankBranch: val.length === 11 ? prev.bankBranch : '',
                        }));
                        setFieldErrors((p) => ({ ...p, ifsc: '' }));
                        setIfscError('');
                        if (val.length === 11) {
                          verifyIfsc(val);
                        } else {
                          setIfscInfo(null);
                        }
                      }}
                      placeholder="SBIN0001234"
                      className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm uppercase focus:ring-2 focus:ring-[#bd171c] focus:outline-none ${
                        fieldErrors.ifsc ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => verifyIfsc()}
                      disabled={ifscLoading || form.ifsc.length !== 11}
                      className="px-4 py-2.5 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-bold disabled:opacity-50 cursor-pointer shrink-0 transition"
                    >
                      {ifscLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify IFSC'}
                    </button>
                  </div>
                  {(fieldErrors.ifsc || ifscError) && (
                    <p className="text-[10px] mt-1 text-red-600 font-semibold">{fieldErrors.ifsc || ifscError}</p>
                  )}
                  {ifscInfo && (
                    <div className="mt-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-[10px] uppercase font-bold text-emerald-700">Bank Name</div>
                          <div className="font-extrabold">{ifscInfo.bank}</div>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-emerald-700">Branch &amp; Location</div>
                        <div className="font-bold">
                          {ifscInfo.branch} ({ifscInfo.city}, {ifscInfo.state})
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* STEP 4: All Tender & KYC Documents */}
            <div className="space-y-3.5 pt-4 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    4. Tender &amp; KYC Documents Upload
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Upload your KYC &amp; tender documents once here — reuse them in 1 click on every work order!
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  {Object.keys(kycDocs).length} / {docSlots.length} Uploaded
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {docSlots.map((slot) => {
                  const uploaded = kycDocs[slot.name];
                  const isUploading = uploadingDoc === slot.name;
                  return (
                    <div
                      key={slot.name}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <span className="truncate">{slot.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">{slot.hint}</div>
                        </div>
                        {uploaded && (
                          <button
                            type="button"
                            onClick={() =>
                              setKycDocs((prev) => {
                                const copy = { ...prev };
                                delete copy[slot.name];
                                return copy;
                              })
                            }
                            className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {uploaded && (
                        <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-emerald-200">
                          {uploaded.isImage ? (
                            <img
                              src={uploaded.previewUrl}
                              alt={slot.name}
                              className="w-10 h-10 rounded object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-red-50 text-[#bd171c] flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-emerald-700 truncate">
                              {uploaded.fileName}
                            </div>
                            <a
                              href={uploaded.previewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] font-semibold text-[#bd171c] hover:underline"
                            >
                              Preview File ↗
                            </a>
                          </div>
                        </div>
                      )}

                      <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#bd171c] text-xs font-semibold text-slate-700 cursor-pointer transition">
                        {isUploading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#bd171c]" />
                        ) : (
                          <FileUp className="w-3.5 h-3.5 text-[#bd171c]" />
                        )}
                        {isUploading ? 'Uploading...' : uploaded ? 'Replace File' : 'Upload PDF / Image'}
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          className="hidden"
                          onChange={(e) => handleFileUpload(slot.name, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>

              {/* Add Extra Custom Document Slot */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  value={customDocTitle}
                  onChange={(e) => setCustomDocTitle(e.target.value)}
                  placeholder="Need another document? Type document name (e.g. Drug License / AERB)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomDocSlot}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#bd171c] text-white text-xs font-bold cursor-pointer shrink-0 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Document Slot
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || uploadingDoc !== null}
              className="w-full py-3.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Creating Vendor Account...' : 'Complete Vendor Registration & Start Bidding'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
