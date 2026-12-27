'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  HelpCircle,
  Landmark,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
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

const INSTRUCTIONS = [
  {
    title: 'Name Of The Applicant / आवेदक का नाम:',
    desc: 'Enter full name of the authorized signatory / proprietor as per PAN card. (पैन कार्ड के अनुसार आवेदक का पूरा नाम दर्ज करें।)',
  },
  {
    title: 'Mobile Number / मोबाइल नंबर:',
    desc: 'Enter active 10-digit mobile number for OTP login & tender SMS alerts. (ओटीपी लॉगिन और टेंडर अलर्ट के लिए 10 अंकों का मोबाइल नंबर दर्ज करें।)',
  },
  {
    title: 'Email Id Of Applicant / ईमेल आईडी:',
    desc: 'Enter valid business email ID for bid confirmation, shortlist & work order emails. (पुष्टिकरण और वर्क ऑर्डर ईमेल के लिए वैध ईमेल दर्ज करें।)',
  },
  {
    title: 'Business Name & Type / व्यवसाय और संगठन का प्रकार:',
    desc: 'Enter firm/company name as per GST/MSME certificate and select entity type. (जीएसटी/एमएसएमई प्रमाणपत्र के अनुसार व्यवसाय का नाम और प्रकार चुनें।)',
  },
  {
    title: 'GST & PAN Details / जीएसटी और पैन विवरण:',
    desc: 'Provide 10-character PAN and 15-character GSTIN (if registered). (10-अंकीय पैन और 15-अंकीय जीएसटी नंबर दर्ज करें।)',
  },
  {
    title: 'Office Address, Pincode, State & District:',
    desc: 'Enter complete registered business office address with pincode, state and district. (पिन कोड, राज्य और जिले के साथ पूरा कार्यालय पता दर्ज करें।)',
  },
  {
    title: 'Bank & IFSC Verification / बैंक विवरण:',
    desc: 'Enter IFSC code to auto-fetch bank & branch for EMD refunds and PO payments. (ईएमडी रिफंड और भुगतान के लिए बैंक और आईएफएससी कोड दर्ज करें।)',
  },
];

const BENEFITS = [
  {
    q: 'Direct NIMS Hospital Work Orders',
    a: 'Participate directly in 2,400+ bed hospital medical, civil, MEP, pharma & service tenders.',
  },
  {
    q: 'Zero-Wait Bidding Access',
    a: 'Register now and start booking Two-Envelope bids immediately even while KYC is under review.',
  },
  {
    q: 'Transparent Evaluation & Live RA',
    a: 'Track technical qualification, financial opening, L1 ranking, and Reverse Auctions online.',
  },
  {
    q: 'Paperless KYC & Document Vault',
    a: 'Upload PAN, GST, MSME & ISO certificates once and auto-attach them to every bid.',
  },
  {
    q: 'Instant Email & SMS Notifications',
    a: 'Receive automatic ZeptoMail emails and SMS alerts on registration, KYC, bid submission & shortlist.',
  },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  companyName: '',
  organisationType: 'Proprietorship',
  businessDealsIn: 'Products & Services',
  pan: '',
  gstin: '',
  phone: '',
  address: '',
  pincode: '',
  state: '',
  district: '',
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
  const [acceptedPolicy, setAcceptedPolicy] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
    if (!acceptedPolicy) {
      toast.error('Please accept the Terms & Conditions and Vendor Policy.');
      return;
    }
    const errs = validateVendorRegistration(form);
    setFieldErrors(errs);
    const firstMsg = Object.values(errs)[0];
    if (firstMsg) {
      setError(firstMsg);
      toast.error(firstMsg);
      return;
    }

    const fullAddress = [
      form.address.trim(),
      form.district.trim(),
      form.state.trim(),
      form.pincode.trim() ? `PIN: ${form.pincode.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          address: fullAddress,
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
    <div className="bg-[#f4f6f9] pt-6 sm:pt-8 pb-16 overflow-x-hidden">
      {/* Page Title Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-6 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#bd171c] text-[11px] font-bold uppercase tracking-wider mb-2">
          NIMS E-Marketplace (NeM) • Vendor Onboarding
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#232021]">
          NeM Vendor Registration (Supplier / Contractor Account)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          एनईएम विक्रेता एवं ठेकेदार खाता पंजीकरण — NIMS Hospital, Jaipur
        </p>
      </div>

      {/* Main 2-Column Reference Layout */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
        {/* LEFT COLUMN: Information Collection Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-[#0d2230] text-white px-5 py-4 border-b-4 border-[#bd171c]">
            <h2 className="text-base font-bold">
              NeM Registration – Information Collection Form
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              एनईएम पंजीकरण – जानकारी संग्रह फ़ॉर्म
            </p>
          </div>

          <form onSubmit={handleSubmit} autoComplete="off" className="p-5 sm:p-6 space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            {/* Applicant Personal & Login Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  NAME OF THE APPLICANT <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    आवेदक का नाम
                  </span>
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name of Applicant..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                {fieldErrors.name && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  MOBILE NUMBER OF APPLICANT <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    आवेदक का मोबाइल नंबर
                  </span>
                </label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  placeholder="10-digit Mobile Number"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                {fieldErrors.phone && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  EMAIL ID OF APPLICANT <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    आवेदक की ईमेल आईडी
                  </span>
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="business@company.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                {fieldErrors.email && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  PORTAL PASSWORD <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    खाते का पासवर्ड (कम से कम 6 अक्षर)
                  </span>
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.password}</p>
                )}
              </div>
            </div>

            {/* Business Details */}
            <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  BUSINESS NAME <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    व्यवसाय / कंपनी का नाम
                  </span>
                </label>
                <input
                  required
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="Registered Firm / Company Name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                {fieldErrors.companyName && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.companyName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  TYPE OF ORGANISATION <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    संगठन का प्रकार
                  </span>
                </label>
                <select
                  value={form.organisationType}
                  onChange={(e) => setForm({ ...form, organisationType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                >
                  <option value="Proprietorship">Proprietorship Firm</option>
                  <option value="Partnership">Partnership Firm</option>
                  <option value="Private Limited">Private Limited Company</option>
                  <option value="Public Limited">Public Limited Company</option>
                  <option value="LLP">Limited Liability Partnership (LLP)</option>
                  <option value="Society / Trust">Society / Trust / PSU</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  BUSINESS DEALS IN <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    कंपनी प्रोडक्ट या सर्विसेज में डील करती है
                  </span>
                </label>
                <select
                  value={form.businessDealsIn}
                  onChange={(e) => setForm({ ...form, businessDealsIn: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                >
                  <option value="Products & Services">Both Products &amp; Services</option>
                  <option value="Products">Medical / Equipment / Products</option>
                  <option value="Services">Hospital / AMC / Manpower Services</option>
                  <option value="Civil & Infrastructure">Civil, Building &amp; MEP Works</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  PAN NUMBER <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    10-अंकीय पैन नंबर
                  </span>
                </label>
                <input
                  required
                  type="text"
                  maxLength={10}
                  value={form.pan}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pan: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
                    })
                  }
                  placeholder="ABCDE1234F"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                {fieldErrors.pan && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.pan}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  GST No. (if any) <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    जीएसटी नंबर (15 अंक)
                  </span>
                </label>
                <input
                  required
                  type="text"
                  maxLength={15}
                  value={form.gstin}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      gstin: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15),
                    })
                  }
                  placeholder="08ABCDE1234F1Z5"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                {fieldErrors.gstin && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.gstin}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  MSME / UDYAM NUMBER (Optional)
                  <span className="block text-[11px] font-normal text-slate-500">
                    एमएसएमई / उद्यम नंबर (यदि हो)
                  </span>
                </label>
                <input
                  type="text"
                  value={form.msmeNumber}
                  onChange={(e) => setForm({ ...form, msmeNumber: e.target.value.toUpperCase() })}
                  placeholder="UDYAM-RJ-00-0000000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
              </div>
            </div>

            {/* Office Address, Pincode, State, District */}
            <div className="pt-3 border-t border-slate-200 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  BUSINESS OFFICE ADDRESS <span className="text-[#bd171c]">*</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    व्यापार कार्यालय का पूरा पता
                  </span>
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Plot No., Street, Industrial Area / Landmark"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    PINCODE / पिन कोड
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) =>
                      setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                    }
                    placeholder="302001"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    STATE / राज्य
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="Rajasthan"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    DISTRICT / जिला
                  </label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    placeholder="Jaipur"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                  />
                </div>
              </div>
            </div>

            {/* Bank Account & IFSC Verification */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-[#bd171c]" />
                  Bank Details for EMD Refund &amp; Payments (Optional)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.accountHolderName}
                  onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })}
                  placeholder="Account Holder Name"
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                <div className="flex gap-2 min-w-0">
                  <input
                    type="text"
                    maxLength={11}
                    value={form.ifsc}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        ifsc: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11),
                      })
                    }
                    placeholder="IFSC Code (e.g. SBIN0001234)"
                    className="min-w-0 flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                  />
                  <button
                    type="button"
                    onClick={() => verifyIfsc()}
                    disabled={ifscLoading}
                    className="px-3.5 py-2.5 rounded-lg bg-[#0d2230] text-white text-xs font-bold hover:bg-[#bd171c] transition cursor-pointer shrink-0"
                  >
                    {ifscLoading ? '...' : 'Verify'}
                  </button>
                </div>
                <input
                  type="text"
                  value={form.bankAccount}
                  onChange={(e) =>
                    setForm({ ...form, bankAccount: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="Bank Account Number"
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
                <input
                  type="text"
                  value={form.confirmBankAccount}
                  onChange={(e) =>
                    setForm({ ...form, confirmBankAccount: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="Confirm Account Number"
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c]"
                />
              </div>

              {ifscError && <p className="text-[11px] text-red-600">{ifscError}</p>}
              {ifscInfo && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                  ✓ {ifscInfo.bank} — {ifscInfo.branch}, {ifscInfo.city} ({ifscInfo.state})
                </div>
              )}
              {fieldErrors.confirmBankAccount && (
                <p className="text-[11px] text-red-600">{fieldErrors.confirmBankAccount}</p>
              )}
            </div>

            {/* Optional KYC Documents */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#bd171c]" />
                  Supporting KYC Documents (Optional — Upload Now or Later)
                </h3>
                <span className="text-[11px] font-semibold text-slate-500">
                  {Object.keys(kycDocs).length} uploaded
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {docSlots.map((slot) => {
                  const uploaded = kycDocs[slot.name];
                  const isUploading = uploadingDoc === slot.name;
                  return (
                    <div
                      key={slot.name}
                      className={`p-3 rounded-xl border text-xs space-y-2 ${
                        uploaded
                          ? 'border-emerald-300 bg-emerald-50/40'
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1">
                            {uploaded && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                            {slot.name}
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
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {uploaded && (
                        <div className="flex items-center gap-2 p-1.5 rounded bg-white border border-emerald-200">
                          <FileText className="w-4 h-4 text-[#bd171c] shrink-0" />
                          <span className="text-[11px] font-semibold text-emerald-700 truncate flex-1">
                            {uploaded.fileName}
                          </span>
                          <a
                            href={uploaded.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-bold text-[#bd171c] hover:underline"
                          >
                            Preview ↗
                          </a>
                        </div>
                      )}

                      <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#bd171c] text-[11px] font-semibold text-slate-700 cursor-pointer transition">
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

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customDocTitle}
                  onChange={(e) => setCustomDocTitle(e.target.value)}
                  placeholder="Add custom document (e.g. Drug License / AERB Certificate)"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomDocSlot}
                  className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-[#0d2230] hover:bg-[#bd171c] text-white text-xs font-bold cursor-pointer shrink-0 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slot
                </button>
              </div>
            </div>

            {/* Policy Acceptance & Submit */}
            <div className="pt-2 space-y-4">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPolicy}
                  onChange={(e) => setAcceptedPolicy(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#bd171c]"
                />
                <span>
                  I confirm that all details submitted above are accurate and I accept NIMS
                  E-Marketplace (NeM) Vendor Terms, Confidentiality &amp; Tender Compliance Policy.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading || uploadingDoc !== null}
                className="w-full py-3.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-md cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading
                  ? 'Creating Vendor Account...'
                  : 'Submit Application & Open Vendor Portal'}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Instructions to Fill + Benefits (matching reference site) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-[#0d2230] text-white px-5 py-4 border-b-4 border-[#e5b64a]">
              <h2 className="text-base font-bold">INSTRUCTIONS TO FILL</h2>
              <p className="text-xs text-slate-300 mt-0.5">फॉर्म भरने के निर्देश</p>
            </div>
            <div className="p-5 space-y-4 divide-y divide-slate-100">
              {INSTRUCTIONS.map((item, idx) => (
                <div key={idx} className={idx > 0 ? 'pt-3.5' : ''}>
                  <h3 className="text-xs font-extrabold text-[#232021]">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#e5b64a]" />
              <h2 className="text-sm font-bold">Benefits of NeM Registration</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {BENEFITS.map((b, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} className="p-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="w-full flex items-center justify-between text-left text-xs font-bold text-[#232021] cursor-pointer"
                    >
                      <span>{b.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#bd171c] transition-transform ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && <p className="text-xs text-slate-600 mt-2 leading-relaxed">{b.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
