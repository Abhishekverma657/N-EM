'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Layers,
  Loader2,
  MapPin,
  Plus,
  Settings2,
  Sliders,
  Trash2,
} from 'lucide-react';
import { EVALUATION_METHODS, GEM_BID_TYPES, NIMS_CATEGORIES, NIMS_UNITS } from '@/lib/categories';

const BID_TYPES = [
  ...GEM_BID_TYPES.map((g) => ({
    key: g.key,
    title: g.label,
    desc: g.desc,
  })),
  {
    key: 'CUSTOM_TYPE',
    title: '+ Custom Bid Type',
    desc: 'Define any custom tender format',
  },
];

const STEPS = [
  { num: 1, label: 'Tender Type & Info', icon: FileText },
  { num: 2, label: 'Items & Custom Fields', icon: Layers },
  { num: 3, label: 'Eligibility & Terms', icon: Settings2 },
  { num: 4, label: 'Delivery, Docs & Publish', icon: MapPin },
];

export default function CreateBidPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Step 1
  const [title, setTitle] = useState('');
  const [bidNumber, setBidNumber] = useState('');
  const [category, setCategory] = useState<string>(NIMS_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [department, setDepartment] = useState('Radiology & Imaging');
  const [bidType, setBidType] = useState('PRODUCT');
  const [customBidType, setCustomBidType] = useState('');
  const [evaluationMethod, setEvaluationMethod] = useState<'L1' | 'ITEM_L1' | 'QCBS' | 'RATE_CONTRACT'>('L1');
  const [techWeightage, setTechWeightage] = useState('70');
  const [finWeightage, setFinWeightage] = useState('30');
  const [endDate, setEndDate] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [reservePrice, setReservePrice] = useState('');
  const [emdAmount, setEmdAmount] = useState('');
  const [raMinDecrement, setRaMinDecrement] = useState('5000');
  const [raAutoExtendMinutes, setRaAutoExtendMinutes] = useState('15');

  // Step 2
  const [items, setItems] = useState([{ name: '', unit: 'Nos', quantity: 1, specs: '' }]);
  const [customFields, setCustomFields] = useState<
    { label: string; fieldType: 'text' | 'number' | 'yes_no'; required: boolean }[]
  >([]);

  // Step 3
  const [minTurnoverLakhs, setMinTurnoverLakhs] = useState('0');
  const [minExperienceYears, setMinExperienceYears] = useState('0');
  const [bidValidityDays, setBidValidityDays] = useState('90');
  const [warrantyMonths, setWarrantyMonths] = useState('12');
  const [allowMsmeExemption, setAllowMsmeExemption] = useState(true);
  const [paymentTerms, setPaymentTerms] = useState(
    '100% within 30 days after successful delivery, installation & inspection.'
  );
  const [termsAndConditions, setTermsAndConditions] = useState(
    'Standard NIMS Hospital Jaipur Procurement Terms & Conditions apply. Delivery at NH-11C Campus.'
  );

  // Step 4
  const [consignees, setConsignees] = useState([
    {
      location: 'NIMS Central Medical Store',
      address: 'Jaipur-Delhi Highway (NH-11C), Jaipur - 303121',
      quantity: 1,
      deliveryDays: 30,
    },
  ]);
  const [requiredDocs, setRequiredDocs] = useState<string[]>([
    'PAN & GSTIN Certificate',
    'OEM / Authorization Letter',
    'EMD Receipt / MSME Exemption',
  ]);
  const [newDocInput, setNewDocInput] = useState('');
  const [tenderDocumentUrl, setTenderDocumentUrl] = useState('');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [tenderImages, setTenderImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleTenderImagesUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    setError('');
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', 'bids');
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || `Failed to upload ${file.name}`);
          continue;
        }
        if (data.url) uploaded.push(data.url);
      }
      if (uploaded.length > 0) {
        setTenderImages((prev) => [...prev, ...uploaded]);
      }
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleTenderPdfUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPdf(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'bids');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'PDF upload failed');
        return;
      }
      setTenderDocumentUrl(data.url);
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Bid Title is required (Step 1).');
      setStep(1);
      return;
    }
    if (!endDate) {
      setError('Submission End Date & Time is required (Step 1).');
      setStep(1);
      return;
    }
    if (items.some((i) => !i.name.trim())) {
      setError('Please enter a name for all items (Step 2).');
      setStep(2);
      return;
    }

    setSaving(true);
    try {
      const resolvedBidType =
        bidType === 'CUSTOM_TYPE' ? customBidType.trim() || 'CUSTOM' : bidType;
      const resolvedCategory =
        category === 'CUSTOM' ? customCategory.trim() || 'Other Works' : category;

      const res = await fetch('/api/bids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bidNumber: bidNumber.trim() || undefined,
          title: title.trim(),
          category: resolvedCategory,
          department: department.trim(),
          bidType: resolvedBidType,
          evaluationMethod,
          techWeightage: Number(techWeightage || 70),
          finWeightage: Number(finWeightage || 30),
          minTurnoverLakhs: Number(minTurnoverLakhs || 0),
          minExperienceYears: Number(minExperienceYears || 0),
          bidValidityDays: Number(bidValidityDays || 90),
          warrantyMonths: Number(warrantyMonths || 12),
          allowMsmeExemption,
          paymentTerms,
          estimatedValue: Number(estimatedValue || 0),
          reservePrice: Number(reservePrice || 0),
          emdAmount: Number(emdAmount || 0),
          endDate,
          raEnabled: bidType === 'BID_TO_RA',
          raMinDecrement: Number(raMinDecrement || 5000),
          raAutoExtendMinutes: Number(raAutoExtendMinutes || 15),
          items,
          customFields: customFields.filter((f) => f.label.trim()),
          consignees,
          requiredDocs,
          tenderDocumentUrl,
          tenderImages,
          termsAndConditions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to publish tender');
        return;
      }
      router.push(`/admin/bids/${data.bid._id}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Admin Console
        </Link>
        <span className="text-xs font-semibold text-slate-500">
          Step {step} of {STEPS.length}
        </span>
      </div>

      {/* Header + Stepper */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#232021]">
            Create &amp; Publish Customizable Tender
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure any procurement or construction tender — Equipment, Civil Sq.Ft., BOQ, Services, QCBS or Reverse Auction.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.num;
            const completed = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
                  active
                    ? 'bg-[#bd171c] text-white border-[#bd171c] shadow-sm'
                    : completed
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-white/20 text-white'
                      : completed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-500 border border-slate-200'
                  }`}
                >
                  {completed ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase font-bold opacity-80">Step {s.num}</div>
                  <div className="text-xs font-bold truncate">{s.label}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handlePublish} className="space-y-6">
        {/* STEP 1: Bid Type & Basic Info */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Select Bid Format / Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {BID_TYPES.map((bt) => {
                  const selected = bidType === bt.key;
                  return (
                    <button
                      key={bt.key}
                      type="button"
                      onClick={() => setBidType(bt.key)}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        selected
                          ? 'border-[#bd171c] bg-red-50/70 ring-1 ring-[#bd171c]'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-[#232021]">{bt.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{bt.desc}</div>
                    </button>
                  );
                })}
              </div>

              {bidType === 'CUSTOM_TYPE' && (
                <input
                  type="text"
                  required
                  value={customBidType}
                  onChange={(e) => setCustomBidType(e.target.value)}
                  placeholder="Enter custom bid type (e.g. Turnkey EPC, EOI, Empanelment)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#bd171c] text-sm"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tender / Bid Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Construction of New OPD Block (25,000 Sq.Ft) or 128-Slice CT Scanner"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Custom Bid Ref No. (Optional)
                </label>
                <input
                  type="text"
                  value={bidNumber}
                  onChange={(e) => setBidNumber(e.target.value)}
                  placeholder="Auto-generated if left blank"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department *
                </label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work / Procurement Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {NIMS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="CUSTOM">+ Custom Work Category</option>
                </select>
                {category === 'CUSTOM' && (
                  <input
                    type="text"
                    required
                    placeholder="Enter custom category (e.g. Solar Plant, Landscaping)"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="mt-2 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Evaluation Method
                </label>
                <select
                  value={evaluationMethod}
                  onChange={(e) =>
                    setEvaluationMethod(e.target.value as 'L1' | 'ITEM_L1' | 'QCBS' | 'RATE_CONTRACT')
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {EVALUATION_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {evaluationMethod === 'QCBS' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Technical Weightage (%)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={90}
                      value={techWeightage}
                      onChange={(e) => {
                        setTechWeightage(e.target.value);
                        setFinWeightage(String(100 - Number(e.target.value || 0)));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Financial Weightage (%)
                    </label>
                    <input
                      type="number"
                      readOnly
                      value={finWeightage}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Submission End Date &amp; Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estimated Budget (Est. Value in ₹)
                </label>
                <input
                  type="number"
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(e.target.value)}
                  placeholder="1800000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {Number(estimatedValue) > 0 &&
                  items.reduce((a, i) => a + Number(i.quantity || 0), 0) > 0
                    ? `Basis: ≈ ₹${Math.round(
                        Number(estimatedValue) /
                          items.reduce((a, i) => a + Number(i.quantity || 0), 0)
                      ).toLocaleString('en-IN')} per ${items[0]?.unit || 'Unit'} (${items
                        .reduce((a, i) => a + Number(i.quantity || 0), 0)
                        .toLocaleString('en-IN')} total)`
                    : 'Total expected budget (All-Inclusive) for this Work Order.'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Maximum Allowed Ceiling / Reserve Price (₹)
                </label>
                <input
                  type="number"
                  value={reservePrice}
                  onChange={(e) => setReservePrice(e.target.value)}
                  placeholder="Optional max allowed price"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Optional upper limit above which bids are flagged.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Earnest Money Deposit (EMD — Security Deposit in ₹)
                  </label>
                  {Number(estimatedValue) > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEmdAmount(String(Math.round(Number(estimatedValue) * 0.02)))
                      }
                      className="text-[10px] font-bold text-[#bd171c] hover:underline cursor-pointer"
                    >
                      Set 2% (₹{Math.round(Number(estimatedValue) * 0.02).toLocaleString('en-IN')})
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  value={emdAmount}
                  onChange={(e) => setEmdAmount(e.target.value)}
                  placeholder="36000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Refundable security deposit (usually 1%–2% of Est. Budget; enter 0 if not required).
                </p>
              </div>
            </div>

            {(bidType === 'BID_TO_RA' || bidType === 'DIRECT_RA') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Reverse Auction (RA) Minimum Decrement (₹)
                  </label>
                  <input
                    type="number"
                    value={raMinDecrement}
                    onChange={(e) => setRaMinDecrement(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Auto-Extension Window (Mins)
                  </label>
                  <input
                    type="number"
                    value={raAutoExtendMinutes}
                    onChange={(e) => setRaAutoExtendMinutes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Items, Units & Custom Vendor Fields */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#232021]">
                    Items / BOQ Schedule (Any Unit: Sq.Ft, Cum, Qty, Kg, Months)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Vendors will quote per-unit rates for each line item here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setItems([...items, { name: '', unit: 'Nos', quantity: 1, specs: '' }])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-xs font-bold text-[#bd171c] hover:bg-red-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </div>

              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-start"
                >
                  <div className="sm:col-span-5">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">
                      Item / Work Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. RCC Structure / 1.5T MRI / Surgical Gloves"
                      value={item.name}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].name = e.target.value;
                        setItems(copy);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Qty *</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={item.quantity}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].quantity = Number(e.target.value);
                        setItems(copy);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Unit</label>
                    <select
                      value={
                        NIMS_UNITS.includes(item.unit as (typeof NIMS_UNITS)[number])
                          ? item.unit
                          : 'CUSTOM_UNIT'
                      }
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].unit = e.target.value === 'CUSTOM_UNIT' ? '' : e.target.value;
                        setItems(copy);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      {NIMS_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                      <option value="CUSTOM_UNIT">+ Custom Unit</option>
                    </select>
                    {!NIMS_UNITS.includes(item.unit as (typeof NIMS_UNITS)[number]) && (
                      <input
                        type="text"
                        required
                        placeholder="Custom Unit (e.g. Acre)"
                        value={item.unit}
                        onChange={(e) => {
                          const copy = [...items];
                          copy[idx].unit = e.target.value;
                          setItems(copy);
                        }}
                        className="mt-1.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                    )}
                  </div>
                  <div className="sm:col-span-1 flex justify-end pt-5">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="sm:col-span-12">
                    <input
                      type="text"
                      placeholder="Detailed Technical / Construction Specifications"
                      value={item.specs}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx].specs = e.target.value;
                        setItems(copy);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Vendor Questionnaire / Parameters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#bd171c]" />
                    Custom Vendor Form Fields (Optional)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add any extra questions/fields you want Vendors to fill during bid submission (e.g., Make/Brand, Completion Days, AERB License No.).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCustomFields([
                      ...customFields,
                      { label: '', fieldType: 'text', required: true },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-[#232021] hover:bg-slate-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Custom Field
                </button>
              </div>

              {customFields.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No custom fields added. Click &ldquo;Add Custom Field&rdquo; if you need extra inputs from bidders.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {customFields.map((cf, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                    >
                      <input
                        type="text"
                        placeholder="Field Label (e.g. Brand / OEM Model)"
                        value={cf.label}
                        onChange={(e) => {
                          const c = [...customFields];
                          c[idx].label = e.target.value;
                          setCustomFields(c);
                        }}
                        className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                      <select
                        value={cf.fieldType}
                        onChange={(e) => {
                          const c = [...customFields];
                          c[idx].fieldType = e.target.value as 'text' | 'number' | 'yes_no';
                          setCustomFields(c);
                        }}
                        className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="text">Text Input</option>
                        <option value="number">Number Input</option>
                        <option value="yes_no">Yes / No</option>
                      </select>
                      <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={cf.required}
                          onChange={(e) => {
                            const c = [...customFields];
                            c[idx].required = e.target.checked;
                            setCustomFields(c);
                          }}
                        />
                        Required
                      </label>
                      <button
                        type="button"
                        onClick={() => setCustomFields(customFields.filter((_, i) => i !== idx))}
                        className="sm:col-span-1 text-red-600 hover:bg-red-50 p-1.5 rounded-lg justify-self-end cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Eligibility & Commercial Terms */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-[#232021]">
              Eligibility Criteria &amp; Commercial Terms
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Minimum Annual Turnover (₹ Lakhs)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minTurnoverLakhs}
                  onChange={(e) => setMinTurnoverLakhs(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Minimum Past Experience (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minExperienceYears}
                  onChange={(e) => setMinExperienceYears(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bid Offer Validity Period (Days)
                </label>
                <input
                  type="number"
                  min={15}
                  value={bidValidityDays}
                  onChange={(e) => setBidValidityDays(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Warranty / Defect Liability Period (DLP — Months)
                </label>
                <input
                  type="number"
                  min={0}
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allowMsmeExemption}
                onChange={(e) => setAllowMsmeExemption(e.target.checked)}
              />
              Allow MSME (Micro, Small &amp; Medium Enterprises) / Startup EMD &amp; Turnover Exemption
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Terms
              </label>
              <input
                type="text"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                General Terms &amp; Conditions
              </label>
              <textarea
                rows={4}
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 4: Delivery, Docs & Publish */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#232021]">
                  Delivery / Work Locations ({consignees.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setConsignees([
                      ...consignees,
                      {
                        location: '',
                        address: 'NH-11C, Jaipur - 303121',
                        quantity: 1,
                        deliveryDays: 30,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#bd171c] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Consignee
                </button>
              </div>

              {consignees.map((c, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={c.location}
                    onChange={(e) => {
                      const copy = [...consignees];
                      copy[idx].location = e.target.value;
                      setConsignees(copy);
                    }}
                    placeholder="Location / Block Name"
                    className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={c.address}
                    onChange={(e) => {
                      const copy = [...consignees];
                      copy[idx].address = e.target.value;
                      setConsignees(copy);
                    }}
                    placeholder="Address"
                    className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="number"
                    min={1}
                    value={c.quantity}
                    onChange={(e) => {
                      const copy = [...consignees];
                      copy[idx].quantity = Number(e.target.value);
                      setConsignees(copy);
                    }}
                    placeholder="Qty"
                    className="sm:col-span-1 px-2 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="number"
                    min={1}
                    value={c.deliveryDays}
                    onChange={(e) => {
                      const copy = [...consignees];
                      copy[idx].deliveryDays = Number(e.target.value);
                      setConsignees(copy);
                    }}
                    placeholder="Days"
                    className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <div className="sm:col-span-1 flex justify-end">
                    {consignees.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setConsignees(consignees.filter((_, i) => i !== idx))}
                        className="text-red-600 p-1.5 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-[#232021]">
                Required Vendor Documents &amp; Official Tender PDF
              </h2>

              <div className="flex flex-wrap gap-2">
                {requiredDocs.map((doc, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    {doc}
                    <button
                      type="button"
                      onClick={() => setRequiredDocs(requiredDocs.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDocInput}
                  onChange={(e) => setNewDocInput(e.target.value)}
                  placeholder="Add required doc (e.g. PWD Class-A Contractor License)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newDocInput.trim()) {
                      setRequiredDocs([...requiredDocs, newDocInput.trim()]);
                      setNewDocInput('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#232021] text-white text-xs font-semibold cursor-pointer"
                >
                  + Add Doc
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    Attach Official Tender / Drawing / BOQ PDF (Optional)
                  </div>
                  {tenderDocumentUrl && (
                    <a
                      href={tenderDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-emerald-700 font-semibold hover:underline"
                    >
                      ✓ Tender PDF Uploaded (View ↗)
                    </a>
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  {uploadingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#bd171c]" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FileUp className="w-3.5 h-3.5 text-[#bd171c]" />
                      {tenderDocumentUrl ? 'Replace Tender PDF' : 'Upload Tender PDF'}
                    </>
                  )}
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => handleTenderPdfUpload(e.target.files?.[0])}
                  />
                </label>
              </div>

              {/* Multiple Tender / Site Photos Upload */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Attach Tender / Sample / Site Photos (Optional — Multiple Allowed)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Upload any number of photos; they will appear in a gallery grid at the bottom of the Bid Detail page.
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0d2230] hover:bg-[#bd171c] text-white text-xs font-semibold cursor-pointer transition shrink-0">
                    {uploadingImages ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Uploading Photos...
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Add Tender Photos
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleTenderImagesUpload(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {tenderImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {tenderImages.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]"
                      >
                        <img
                          src={imgUrl}
                          alt={`Tender Photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setTenderImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-red-600 text-white shadow hover:bg-red-700 cursor-pointer"
                          title="Remove Photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-sm font-semibold transition cursor-pointer"
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving || uploadingPdf}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Publishing Tender...' : 'Publish Live Tender on NeM'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
