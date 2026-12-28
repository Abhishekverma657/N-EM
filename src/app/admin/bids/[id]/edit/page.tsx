'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, FileUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { EVALUATION_METHODS, GEM_BID_TYPES, NIMS_CATEGORIES, NIMS_UNITS } from '@/lib/categories';
import { DetailShimmer } from '@/components/Shimmer';

export default function EditBidPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [error, setError] = useState('');

  const [bidNumber, setBidNumber] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(NIMS_CATEGORIES[0]);
  const [department, setDepartment] = useState('');
  const [bidType, setBidType] = useState('PRODUCT');
  const [evaluationMethod, setEvaluationMethod] = useState('L1');
  const [status, setStatus] = useState('LIVE');
  const [endDate, setEndDate] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('0');
  const [reservePrice, setReservePrice] = useState('0');
  const [emdAmount, setEmdAmount] = useState('0');
  const [bidValidityDays, setBidValidityDays] = useState('90');
  const [warrantyMonths, setWarrantyMonths] = useState('12');
  const [minTurnoverLakhs, setMinTurnoverLakhs] = useState('0');
  const [minExperienceYears, setMinExperienceYears] = useState('0');
  const [allowMsmeExemption, setAllowMsmeExemption] = useState(true);
  const [paymentTerms, setPaymentTerms] = useState('');
  const [termsAndConditions, setTermsAndConditions] = useState('');
  const [tenderDocumentUrl, setTenderDocumentUrl] = useState('');
  const [tenderImages, setTenderImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [items, setItems] = useState<{ name: string; unit: string; quantity: number; specs: string }[]>([]);
  const [consignees, setConsignees] = useState<
    { location: string; address: string; quantity: number; deliveryDays: number }[]
  >([]);
  const [requiredDocs, setRequiredDocs] = useState<string[]>([]);
  const [newDoc, setNewDoc] = useState('');

  useEffect(() => {
    fetch(`/api/bids/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.bid) {
          const b = d.bid;
          setBidNumber(b.bidNumber || '');
          setTitle(b.title || '');
          setCategory(b.category || NIMS_CATEGORIES[0]);
          setDepartment(b.department || '');
          setBidType(b.bidType || 'PRODUCT');
          setEvaluationMethod(b.evaluationMethod || 'L1');
          setStatus(b.status || 'LIVE');
          if (b.endDate) {
            const dt = new Date(b.endDate);
            const iso = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16);
            setEndDate(iso);
          }
          setEstimatedValue(String(b.estimatedValue || 0));
          setReservePrice(String(b.reservePrice || 0));
          setEmdAmount(String(b.emdAmount || 0));
          setBidValidityDays(String(b.bidValidityDays || 90));
          setWarrantyMonths(String(b.warrantyMonths || 12));
          setMinTurnoverLakhs(String(b.minTurnoverLakhs || 0));
          setMinExperienceYears(String(b.minExperienceYears || 0));
          setAllowMsmeExemption(b.allowMsmeExemption !== false);
          setPaymentTerms(b.paymentTerms || '');
          setTermsAndConditions(b.termsAndConditions || '');
          setTenderDocumentUrl(b.tenderDocumentUrl || '');
          setTenderImages(Array.isArray(b.tenderImages) ? b.tenderImages : []);
          setItems(b.items?.length ? b.items : [{ name: '', unit: 'Nos', quantity: 1, specs: '' }]);
          setConsignees(
            b.consignees?.length
              ? b.consignees
              : [{ location: '', address: '', quantity: 1, deliveryDays: 30 }]
          );
          setRequiredDocs(b.requiredDocs || []);
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handlePdfUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'bids');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) setTenderDocumentUrl(data.url);
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleImagesUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', 'bids');
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (res.ok && data.url) uploaded.push(data.url);
      }
      if (uploaded.length > 0) setTenderImages((prev) => [...prev, ...uploaded]);
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/bids/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'FULL_EDIT',
          title,
          category,
          department,
          bidType,
          evaluationMethod,
          status,
          endDate,
          estimatedValue: Number(estimatedValue || 0),
          reservePrice: Number(reservePrice || 0),
          emdAmount: Number(emdAmount || 0),
          bidValidityDays: Number(bidValidityDays || 90),
          warrantyMonths: Number(warrantyMonths || 12),
          minTurnoverLakhs: Number(minTurnoverLakhs || 0),
          minExperienceYears: Number(minExperienceYears || 0),
          allowMsmeExemption,
          paymentTerms,
          termsAndConditions,
          tenderDocumentUrl,
          tenderImages,
          raEnabled: bidType === 'BID_TO_RA',
          items,
          consignees,
          requiredDocs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save changes');
        return;
      }
      router.push(`/admin/bids/${params.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <DetailShimmer />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href={`/admin/bids/${params.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Bid Console
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold text-[#bd171c] bg-red-50 px-2.5 py-1 rounded">
            {bidNumber}
          </span>
          <h1 className="text-2xl font-extrabold text-[#232021] mt-2">Edit Tender Details</h1>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#232021]">1. Basic Info, Pricing &amp; Status</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bid Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bid Type</label>
              <select
                value={bidType}
                onChange={(e) => setBidType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {GEM_BID_TYPES.map((bt) => (
                  <option key={bt.key} value={bt.key}>
                    {bt.label}
                  </option>
                ))}
                <option value="NORMAL">Normal (2-Envelope)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {NIMS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Evaluation Method</label>
              <select
                value={evaluationMethod}
                onChange={(e) => setEvaluationMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {EVALUATION_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="LIVE">LIVE</option>
                <option value="TECH_EVALUATION">TECH_EVALUATION</option>
                <option value="FIN_EVALUATION">FIN_EVALUATION</option>
                <option value="RA_LIVE">RA_LIVE</option>
                <option value="AWARDED">AWARDED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Date &amp; Time</label>
              <input
                type="datetime-local"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              {Number(estimatedValue) > 0 &&
                items.reduce((a, i) => a + Number(i.quantity || 0), 0) > 0 && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    Basis: ≈ ₹
                    {Math.round(
                      Number(estimatedValue) /
                        items.reduce((a, i) => a + Number(i.quantity || 0), 0)
                    ).toLocaleString('en-IN')}{' '}
                    per {items[0]?.unit || 'Unit'}
                  </p>
                )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Earnest Money Deposit (EMD — Refundable Security in ₹)
              </label>
              <input
                type="number"
                value={emdAmount}
                onChange={(e) => setEmdAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              {Number(estimatedValue) > 0 && (
                <p className="text-[11px] text-slate-500 mt-1">
                  {((Number(emdAmount || 0) / Number(estimatedValue)) * 100)
                    .toFixed(1)
                    .replace(/\.0$/, '')}
                  % of Est. Budget (Refundable Security Deposit)
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#232021]">2. Items &amp; Specifications</h2>
            <button
              type="button"
              onClick={() => setItems([...items, { name: '', unit: 'Nos', quantity: 1, specs: '' }])}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#bd171c] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Item
            </button>
          </div>
          {items.map((it, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={it.name}
                onChange={(e) => {
                  const c = [...items];
                  c[idx].name = e.target.value;
                  setItems(c);
                }}
                placeholder="Item Name"
                className="sm:col-span-5 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                type="number"
                value={it.quantity}
                onChange={(e) => {
                  const c = [...items];
                  c[idx].quantity = Number(e.target.value);
                  setItems(c);
                }}
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <div className="sm:col-span-4 space-y-1.5">
                <select
                  value={
                    NIMS_UNITS.includes(it.unit as (typeof NIMS_UNITS)[number])
                      ? it.unit
                      : 'CUSTOM_UNIT'
                  }
                  onChange={(e) => {
                    const c = [...items];
                    c[idx].unit = e.target.value === 'CUSTOM_UNIT' ? '' : e.target.value;
                    setItems(c);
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
                {!NIMS_UNITS.includes(it.unit as (typeof NIMS_UNITS)[number]) && (
                  <input
                    type="text"
                    required
                    placeholder="Custom Unit (e.g. Per 500 Pcs / Acre)"
                    value={it.unit}
                    onChange={(e) => {
                      const c = [...items];
                      c[idx].unit = e.target.value;
                      setItems(c);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                )}
              </div>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 text-red-600 p-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <input
                type="text"
                value={it.specs}
                onChange={(e) => {
                  const c = [...items];
                  c[idx].specs = e.target.value;
                  setItems(c);
                }}
                placeholder="Specifications"
                className="sm:col-span-12 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
            </div>
          ))}
        </div>

        {/* Consignees */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#232021]">
              3. Delivery / Work Locations (Consignees)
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

        {/* Terms & Docs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#232021]">4. Required Docs, Tender PDF &amp; Terms</h2>
          <div className="flex flex-wrap gap-2">
            {requiredDocs.map((d, idx) => (
              <span key={idx} className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold">
                {d}{' '}
                <button
                  type="button"
                  onClick={() => setRequiredDocs(requiredDocs.filter((_, i) => i !== idx))}
                  className="text-red-600 ml-1 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newDoc}
              onChange={(e) => setNewDoc(e.target.value)}
              placeholder="Add required document..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (newDoc.trim()) {
                  setRequiredDocs([...requiredDocs, newDoc.trim()]);
                  setNewDoc('');
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#232021] text-white text-xs font-semibold cursor-pointer"
            >
              + Add
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 pt-2">
            <span className="text-xs font-semibold text-slate-700">
              {tenderDocumentUrl ? '✓ Tender PDF Attached' : 'No Tender PDF attached'}
            </span>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer hover:bg-slate-50">
              {uploadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5 text-[#bd171c]" />}
              Upload / Replace PDF
              <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => handlePdfUpload(e.target.files?.[0])} />
            </label>
          </div>

          {/* Tender Photos */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Tender Photos ({tenderImages.length})
              </span>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0d2230] text-white text-xs font-semibold cursor-pointer hover:bg-[#bd171c] transition">
                {uploadingImages ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Add Photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handleImagesUpload(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {tenderImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {tenderImages.map((imgUrl, idx) => (
                  <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]">
                    <img src={imgUrl} alt={`Tender Photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setTenderImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-red-600 text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <textarea
            rows={3}
            value={termsAndConditions}
            onChange={(e) => setTermsAndConditions(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving || uploadingPdf}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving Changes...' : 'Save Updated Tender'}
        </button>
      </form>
    </div>
  );
}
