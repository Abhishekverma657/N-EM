'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  FileUp,
  IndianRupee,
  Link2,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { DetailShimmer } from '@/components/Shimmer';
import { toast } from '@/components/Toaster';

interface BidItem {
  name: string;
  unit: string;
  quantity: number;
  specs: string;
}

interface BidData {
  _id: string;
  bidNumber: string;
  title: string;
  department?: string;
  category?: string;
  bidType?: string;
  estimatedValue: number;
  emdAmount?: number;
  endDate?: string;
  items: BidItem[];
  requiredDocs: string[];
  customFields?: { label: string; fieldType: 'text' | 'number' | 'yes_no'; required: boolean }[];
}

export default function BidSubmissionForm({
  bidId,
  mode,
}: {
  bidId: string;
  mode: 'website' | 'dashboard';
}) {
  const [bid, setBid] = useState<BidData | null>(null);
  const [compliance, setCompliance] = useState<{ itemName: string; complied: boolean; remarks: string }[]>([]);
  const [itemQuotes, setItemQuotes] = useState<
    { itemName: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[]
  >([]);
  const [docs, setDocs] = useState<{ docName: string; fileReference: string; fileName?: string; isImage?: boolean }[]>([]);
  const [profileKycDocs, setProfileKycDocs] = useState<{ docName: string; fileKey: string; fileUrl: string }[]>([]);
  const [customResponses, setCustomResponses] = useState<Record<string, string>>({});

  // Real-time Bid Proposal & Commercial Details
  const [offeredBrandModel, setOfferedBrandModel] = useState('');
  const [countryOfOrigin, setCountryOfOrigin] = useState('India');
  const [localContentPercent, setLocalContentPercent] = useState('65');
  const [deliveryDays, setDeliveryDays] = useState('30');
  const [warrantyMonths, setWarrantyMonths] = useState('24');
  const [bidValidityDays, setBidValidityDays] = useState('90');
  const [emdPaymentMode, setEmdPaymentMode] = useState('ONLINE_NEFT_RTGS');
  const [emdReferenceNo, setEmdReferenceNo] = useState('');
  const [msmeExemptionClaimed, setMsmeExemptionClaimed] = useState(false);
  const [technicalProposalSummary, setTechnicalProposalSummary] = useState('');
  const [commercialRemarks, setCommercialRemarks] = useState('');
  const [declarationAccepted, setDeclarationAccepted] = useState(true);

  // Portfolio & Showcase
  const [workPortfolioSummary, setWorkPortfolioSummary] = useState('');
  const [portfolioLinks, setPortfolioLinks] = useState<{ title: string; url: string }[]>([]);
  const [extraAttachments, setExtraAttachments] = useState<
    { title: string; fileUrl: string; fileName: string; isImage: boolean }[]
  >([]);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [extraTitle, setExtraTitle] = useState('');
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [financialAmount, setFinancialAmount] = useState('');
  const [taxPercent, setTaxPercent] = useState('18');
  const [submitting, setSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    id: string;
    totalAmount: number;
    provisional: boolean;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/bids/${bidId}`).then((r) => r.json()),
      fetch('/api/vendor/kyc').then((r) => (r.ok ? r.json() : { kycDocuments: [] })).catch(() => ({ kycDocuments: [] })),
    ]).then(([data, kycData]) => {
      if (kycData?.kycDocuments) {
        setProfileKycDocs(kycData.kycDocuments);
      }
      if (data.bid) {
        setBid(data.bid);
        setCompliance(
          data.bid.items.map((it: BidItem) => ({
            itemName: it.name,
            complied: true,
            remarks: 'Complied as per NIMS Specifications',
          }))
        );
        setItemQuotes(
          data.bid.items.map((it: BidItem) => ({
            itemName: it.name,
            unit: it.unit,
            quantity: it.quantity,
            unitRate: 0,
            lineTotal: 0,
          }))
        );
        setDocs(
          (data.bid.requiredDocs || []).map((d: string) => ({
            docName: d,
            fileReference: '',
          }))
        );
      }
    });
  }, [bidId]);

  function getKycHref(kd: { fileKey: string; fileUrl: string }) {
    return kd.fileKey ? `/api/files?key=${encodeURIComponent(kd.fileKey)}` : kd.fileUrl;
  }

  function applyKycDocToSlot(idx: number, kd: { docName: string; fileKey: string; fileUrl: string }) {
    const href = getKycHref(kd);
    const isImage = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(kd.fileKey || kd.fileUrl || '');
    setDocs((prev) => {
      const copy = [...prev];
      copy[idx] = {
        ...copy[idx],
        fileReference: href,
        fileName: `${kd.docName} (from Profile KYC)`,
        isImage,
      };
      return copy;
    });
  }

  function handleAutoFillFromProfile() {
    if (profileKycDocs.length === 0) {
      toast.info('No KYC documents found in your Profile yet.');
      return;
    }
    let matchedCount = 0;
    setDocs((prev) =>
      prev.map((slot) => {
        if (slot.fileReference) return slot;
        const slotTokens = slot.docName.toLowerCase().split(/[\s/&,-]+/).filter((t) => t.length >= 3);
        const match =
          profileKycDocs.find((kd) =>
            slotTokens.some((tok) => kd.docName.toLowerCase().includes(tok))
          ) || profileKycDocs[0];
        if (!match) return slot;
        matchedCount += 1;
        const href = getKycHref(match);
        const isImage = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(match.fileKey || match.fileUrl || '');
        return {
          ...slot,
          fileReference: href,
          fileName: `${match.docName} (from Profile KYC)`,
          isImage,
        };
      })
    );
    toast.success(
      matchedCount > 0
        ? `Attached ${matchedCount} document(s) from your Profile KYC in 1 click!`
        : 'All document slots are already filled.'
    );
  }

  async function handleDocUpload(idx: number, file: File | undefined) {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'bids');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Document upload failed');
        return;
      }
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
      setDocs((prev) => {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          fileReference: data.url,
          fileName: data.fileName || file.name,
          isImage,
        };
        return copy;
      });
      toast.success(`${docs[idx]?.docName || 'Document'} uploaded successfully`);
    } finally {
      setUploadingIdx(null);
    }
  }

  async function handleExtraUpload(file: File | undefined) {
    if (!file) return;
    setUploadingExtra(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'bids');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'File upload failed');
        return;
      }
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name);
      setExtraAttachments((prev) => [
        ...prev,
        {
          title: extraTitle.trim() || file.name,
          fileUrl: data.url,
          fileName: data.fileName || file.name,
          isImage,
        },
      ]);
      setExtraTitle('');
      toast.success('Attachment uploaded');
    } finally {
      setUploadingExtra(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!declarationAccepted) {
      toast.error('Please accept the self-declaration checkbox before sealing your bid.');
      return;
    }
    setSubmitting(true);
    try {
      const finalDocs = docs.map((d) => ({
        docName: d.docName,
        fileReference: d.fileReference || 'Submitted on Profile / Declaration',
      }));
      const customCompliance = Object.entries(customResponses).map(([k, v]) => ({
        itemName: k,
        complied: true,
        remarks: v,
      }));
      const res = await fetch(`/api/bids/${bidId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          technicalCompliance: [...compliance, ...customCompliance],
          documents: finalDocs,
          offeredBrandModel,
          countryOfOrigin,
          localContentPercent: Number(localContentPercent || 0),
          deliveryDays: Number(deliveryDays || 30),
          warrantyMonths: Number(warrantyMonths || 12),
          bidValidityDays: Number(bidValidityDays || 90),
          emdPaymentMode,
          emdReferenceNo,
          msmeExemptionClaimed,
          technicalProposalSummary,
          commercialRemarks,
          workPortfolioSummary,
          portfolioLinks: portfolioLinks.filter((l) => l.title.trim() && l.url.trim()),
          extraAttachments,
          itemQuotes,
          financialAmount: Number(financialAmount),
          taxPercent: Number(taxPercent),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Submission failed');
        return;
      }
      toast.success('Bid booked & sealed successfully!');
      setSubmittedReceipt({
        id: data.submission._id,
        totalAmount: data.submission.totalAmount,
        provisional: Boolean(data.provisional),
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (!bid) {
    return <DetailShimmer />;
  }

  const backHref = mode === 'dashboard' ? '/vendor/bids' : `/bids/${bidId}`;
  const backLabel = mode === 'dashboard' ? 'Back to Bids & Auctions' : 'Back to Tender Details';
  const containerClass =
    mode === 'dashboard'
      ? 'max-w-6xl mx-auto space-y-6'
      : 'max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6';

  if (submittedReceipt) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#232021]">Bid Booked &amp; Sealed Successfully!</h1>
          <p className="text-sm text-slate-600">
            Tender <strong>{bid.bidNumber}</strong> — Total Quoted Value:{' '}
            <strong className="text-[#bd171c]">
              ₹{submittedReceipt.totalAmount.toLocaleString('en-IN')}
            </strong>
          </p>
          <div className="text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-slate-700">
            Receipt ID: <strong>{submittedReceipt.id}</strong>
            {submittedReceipt.provisional && (
              <div className="mt-1 text-amber-700 font-semibold">
                Status: Provisional (KYC verification pending — Admin will verify before Award).
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={backHref}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← {backLabel}
            </Link>
            <Link
              href="/vendor/bids"
              className="px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-sm font-semibold"
            >
              View My Participated Bids
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const base = Number(financialAmount || 0);
  const tax = Number(taxPercent || 0);
  const total = Math.round(base * (1 + tax / 100));
  const uploadedDocsCount = docs.filter((d) => Boolean(d.fileReference)).length;

  return (
    <div className={containerClass}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> {backLabel}
        </Link>
        <div className="flex items-center gap-2">
          <a
            href={`/bids/${bidId}/document`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
          >
            <FileText className="w-3.5 h-3.5 text-[#bd171c]" />
            Bid PDF
          </a>
          {mode === 'dashboard' && (
            <Link
              href={`/vendor/bids/${bidId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Tender Details
            </Link>
          )}
        </div>
      </div>

      {/* Tender Banner */}
      <div className="bg-[#232021] text-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold px-2.5 py-1 rounded bg-[#bd171c]">
              {bid.bidNumber}
            </span>
            {bid.bidType && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/10 text-slate-200">
                {bid.bidType.replace(/_/g, ' ')}
              </span>
            )}
            {bid.category && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/10 text-[#e5b64a]">
                {bid.category}
              </span>
            )}
          </div>
          {bid.endDate && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e5b64a]">
              <Calendar className="w-3.5 h-3.5" />
              Ends: {new Date(bid.endDate).toLocaleDateString('en-IN')}
            </span>
          )}
        </div>
        <h1 className="text-xl font-extrabold leading-snug">{bid.title}</h1>
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300 mt-2.5">
          {bid.department && (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#e5b64a]" />
              {bid.department}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-[#e5b64a]" />
            Est. Budget: ₹{Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
          </span>
          {typeof bid.emdAmount === 'number' && (
            <span>EMD: ₹{bid.emdAmount.toLocaleString('en-IN')}</span>
          )}
        </div>
      </div>

      {/* 2-Column Main Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Real-time Bid Details, Docs, Portfolio & BOQ */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Technical & Commercial Proposal Details */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-[#bd171c] flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#232021]">
                  Step 1 — Technical Proposal &amp; Commercial Offer Details
                </h2>
                <p className="text-[11px] text-slate-500">
                  Provide offered brand/model, delivery timeline, warranty, Make in India &amp; EMD details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offered Make / Brand &amp; Model / Service Scope *
                </label>
                <input
                  required
                  value={offeredBrandModel}
                  onChange={(e) => setOfferedBrandModel(e.target.value)}
                  placeholder="e.g. Hikvision DS-2CD2143G2-I 4MP / Turnkey Civil & MEP Package"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Country of Origin
                </label>
                <input
                  value={countryOfOrigin}
                  onChange={(e) => setCountryOfOrigin(e.target.value)}
                  placeholder="e.g. India"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Local Content / Make in India (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={localContentPercent}
                  onChange={(e) => setLocalContentPercent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proposed Delivery / Completion (Days) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={deliveryDays}
                  onChange={(e) => setDeliveryDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Warranty / DLP Offered (Months)
                </label>
                <input
                  type="number"
                  min={0}
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bid Validity Offered (Days)
                </label>
                <select
                  value={bidValidityDays}
                  onChange={(e) => setBidValidityDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                >
                  <option value="60">60 Days</option>
                  <option value="90">90 Days (Standard)</option>
                  <option value="120">120 Days</option>
                  <option value="180">180 Days</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  EMD Payment / Exemption Mode
                </label>
                <select
                  value={emdPaymentMode}
                  onChange={(e) => {
                    setEmdPaymentMode(e.target.value);
                    setMsmeExemptionClaimed(e.target.value === 'MSME_EXEMPTION');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                >
                  <option value="ONLINE_NEFT_RTGS">Online / NEFT / RTGS</option>
                  <option value="BANK_GUARANTEE">Bank Guarantee (BG / e-PBG)</option>
                  <option value="MSME_EXEMPTION">MSME / Udyam / Startup Exemption</option>
                  <option value="NOT_APPLICABLE">Not Applicable</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  EMD Reference / UTR / BG / Udyam Certificate No.
                </label>
                <input
                  value={emdReferenceNo}
                  onChange={(e) => setEmdReferenceNo(e.target.value)}
                  placeholder="e.g. UTR1234567890 or UDYAM-RJ-17-0012345"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Technical Proposal &amp; Execution Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  value={technicalProposalSummary}
                  onChange={(e) => setTechnicalProposalSummary(e.target.value)}
                  placeholder="Summarize your technical approach, installation plan, manpower/service SLA, and compliance with NIMS Hospital standards..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>
            </div>
          </div>

          {/* 2. Envelope 1: Supporting Documents & Custom Criteria */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#bd171c] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#232021]">
                    Step 2 — Supporting Documents &amp; Eligibility Proofs
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Reuse docs from your Profile KYC in 1 click or upload new PDFs / images
                  </p>
                </div>
              </div>
              {profileKycDocs.length > 0 && docs.length > 0 && (
                <button
                  type="button"
                  onClick={handleAutoFillFromProfile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-bold cursor-pointer transition shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#e5b64a]" />
                  Use All from Profile KYC ({profileKycDocs.length})
                </button>
              )}
            </div>

            {docs.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {docs.map((d, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-bold text-slate-800">{d.docName}</div>
                        {d.fileReference && (
                          <button
                            type="button"
                            onClick={() =>
                              setDocs((prev) => {
                                const copy = [...prev];
                                copy[idx] = { docName: copy[idx].docName, fileReference: '' };
                                return copy;
                              })
                            }
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                            title="Remove file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {d.fileReference ? (
                        <div className="rounded-lg overflow-hidden border border-slate-200 bg-white">
                          <a
                            href={d.fileReference}
                            target="_blank"
                            rel="noreferrer"
                            className="block relative group"
                          >
                            {d.isImage ? (
                              <img
                                src={d.fileReference}
                                alt={d.docName}
                                className="w-full h-36 object-cover group-hover:opacity-90 transition"
                              />
                            ) : (
                              <iframe
                                src={`${d.fileReference}#toolbar=0&navpanes=0`}
                                title={d.docName}
                                className="w-full h-36 border-0 bg-white pointer-events-none"
                              />
                            )}
                          </a>
                          <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] bg-slate-50 border-t border-slate-200">
                            <span className="font-semibold text-emerald-700 truncate">
                              {d.fileName || d.docName}
                            </span>
                            <a
                              href={d.fileReference}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#bd171c] font-bold shrink-0 hover:underline ml-2"
                            >
                              Open Full
                            </a>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 block">
                          Optional if already uploaded in KYC
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {profileKycDocs.length > 0 && (
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            const selected = profileKycDocs[Number(e.target.value)];
                            if (selected) applyKycDocToSlot(idx, selected);
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                        >
                          <option value="" disabled>
                            ⚡ Pick from Profile KYC...
                          </option>
                          {profileKycDocs.map((kd, kIdx) => (
                            <option key={kIdx} value={kIdx}>
                              {kd.docName}
                            </option>
                          ))}
                        </select>
                      )}
                      <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#bd171c] text-xs font-semibold text-slate-700 cursor-pointer transition">
                        {uploadingIdx === idx ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#bd171c]" />
                        ) : (
                          <FileUp className="w-3.5 h-3.5 text-[#bd171c]" />
                        )}
                        {d.fileReference ? 'Replace File' : 'Upload New PDF / Image'}
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          className="hidden"
                          onChange={(e) => handleDocUpload(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {bid.customFields && bid.customFields.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Additional Tender Criteria
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {bid.customFields.map((cf, i) => (
                    <div key={i}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {cf.label} {cf.required && '*'}
                      </label>
                      {cf.fieldType === 'yes_no' ? (
                        <select
                          required={cf.required}
                          value={customResponses[cf.label] || ''}
                          onChange={(e) =>
                            setCustomResponses((p) => ({ ...p, [cf.label]: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      ) : (
                        <input
                          type={cf.fieldType === 'number' ? 'number' : 'text'}
                          required={cf.required}
                          value={customResponses[cf.label] || ''}
                          onChange={(e) =>
                            setCustomResponses((p) => ({ ...p, [cf.label]: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. Work Portfolio, Links & Credentials */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#232021] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#232021]">
                  Step 3 — Work Portfolio, Certificates &amp; Showcase (Optional)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Showcase past projects, ISO/OEM certificates, site photos, or reference links
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Experience &amp; Past Project Summary
              </label>
              <textarea
                rows={2}
                value={workPortfolioSummary}
                onChange={(e) => setWorkPortfolioSummary(e.target.value)}
                placeholder="Briefly describe similar hospital / institutional projects completed..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
              />
            </div>

            {/* Work Photos / Certificates Upload Box */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Work Photos, Brochures &amp; Certificates
                </div>
                <div className="text-[11px] text-slate-500">
                  Upload site photos, completion certificates, or product datasheets (JPG, PNG, PDF)
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={extraTitle}
                  onChange={(e) => setExtraTitle(e.target.value)}
                  placeholder="Title / Caption (e.g. AIIMS Site Photo or ISO Certificate)"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#232021] hover:bg-black text-white text-xs font-semibold cursor-pointer shrink-0 transition">
                  {uploadingExtra ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileUp className="w-3.5 h-3.5" />
                  )}
                  {uploadingExtra ? 'Uploading...' : 'Upload Photo / PDF'}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => handleExtraUpload(e.target.files?.[0])}
                  />
                </label>
              </div>

              {extraAttachments.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                  {extraAttachments.map((att, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
                    >
                      {att.isImage ? (
                        <a href={att.fileUrl} target="_blank" rel="noreferrer" className="block">
                          <img
                            src={att.fileUrl}
                            alt={att.title}
                            className="w-full h-28 object-cover hover:opacity-90 transition"
                          />
                        </a>
                      ) : (
                        <a
                          href={att.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block h-28 bg-white overflow-hidden"
                        >
                          <iframe
                            src={`${att.fileUrl}#toolbar=0&navpanes=0`}
                            title={att.title}
                            className="w-full h-28 border-0 bg-white pointer-events-none"
                          />
                        </a>
                      )}
                      <div className="px-3 py-2 flex items-center justify-between gap-2 border-t border-slate-100">
                        <a
                          href={att.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-slate-800 hover:text-[#bd171c] truncate"
                        >
                          {att.title}
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setExtraAttachments((p) => p.filter((_, i) => i !== idx))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reference Links Box */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#bd171c]" /> Portfolio / Reference Links
                </span>
                <button
                  type="button"
                  onClick={() => setPortfolioLinks((p) => [...p, { title: '', url: '' }])}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#bd171c] hover:border-[#bd171c] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Link
                </button>
              </div>
              {portfolioLinks.map((lnk, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-2 items-center">
                  <input
                    value={lnk.title}
                    onChange={(e) => {
                      const copy = [...portfolioLinks];
                      copy[idx].title = e.target.value;
                      setPortfolioLinks(copy);
                    }}
                    placeholder="Label (e.g. Company Website / Demo Video)"
                    className="w-full sm:w-1/3 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <input
                    value={lnk.url}
                    onChange={(e) => {
                      const copy = [...portfolioLinks];
                      copy[idx].url = e.target.value;
                      setPortfolioLinks(copy);
                    }}
                    placeholder="https://..."
                    className="w-full flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setPortfolioLinks((p) => p.filter((_, i) => i !== idx))}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {portfolioLinks.length === 0 && (
                <p className="text-[11px] text-slate-400">
                  Optional — click &quot;+ Add Link&quot; to attach website, Google Drive, or video links.
                </p>
              )}
            </div>
          </div>

          {/* 4. Envelope 2: Financial BOQ */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#232021] flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[#bd171c]" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#232021]">
                    Step 4 — Sealed Financial Quote (BOQ)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Encrypted until Technical Evaluation &amp; Financial Opening
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2.5 py-1 rounded">
                Sealed &amp; Encrypted
              </span>
            </div>

            {itemQuotes.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Item-wise Rate Breakup (Auto-calculates Base Quote)
                </div>
                <div className="space-y-2">
                  {itemQuotes.map((iq, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="sm:col-span-5 font-semibold text-slate-900">{iq.itemName}</div>
                      <div className="sm:col-span-2 text-slate-600">
                        {iq.quantity} {iq.unit}
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          min={0}
                          placeholder={`Rate / ${iq.unit}`}
                          value={iq.unitRate || ''}
                          onChange={(e) => {
                            const rate = Number(e.target.value || 0);
                            const copy = [...itemQuotes];
                            copy[idx] = {
                              ...copy[idx],
                              unitRate: rate,
                              lineTotal: Math.round(rate * copy[idx].quantity),
                            };
                            setItemQuotes(copy);
                            const sum = copy.reduce((acc, item) => acc + item.lineTotal, 0);
                            if (sum > 0) setFinancialAmount(String(sum));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2 text-right font-bold text-[#bd171c]">
                        ₹{iq.lineTotal.toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Base Quote in ₹ (excl. GST) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={financialAmount}
                  onChange={(e) => setFinancialAmount(e.target.value)}
                  placeholder="e.g. 2850000"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">GST (%)</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Commercial Terms / Freight &amp; Installation Remarks
                </label>
                <input
                  value={commercialRemarks}
                  onChange={(e) => setCommercialRemarks(e.target.value)}
                  placeholder="e.g. FOR NIMS Hospital Jaipur, inclusive of freight, insurance, installation & commissioning"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Sticky Live Summary & Submit */}
        <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-[#232021] border-b border-slate-100 pb-3">
              Bid Submission Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2 text-slate-600">
                <span>Brand / Model</span>
                <strong className="text-slate-900 text-right truncate max-w-[160px]">
                  {offeredBrandModel || '—'}
                </strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery / Warranty</span>
                <strong className="text-slate-900">
                  {deliveryDays || 0}d / {warrantyMonths || 0}m
                </strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Local Content ({countryOfOrigin || 'India'})</span>
                <strong className="text-slate-900">{localContentPercent || 0}%</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>EMD Mode</span>
                <strong className="text-slate-900">{emdPaymentMode.replace(/_/g, ' ')}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Documents Attached</span>
                <strong className="text-slate-900">
                  {uploadedDocsCount} / {docs.length}
                </strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Portfolio Items</span>
                <strong className="text-slate-900">
                  {portfolioLinks.length + extraAttachments.length}
                </strong>
              </div>
              <div className="border-t border-slate-100 pt-2.5 flex justify-between text-slate-600">
                <span>Base Quote (excl. GST)</span>
                <strong className="text-slate-900">₹{base.toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST ({tax}%)</span>
                <strong className="text-slate-900">
                  ₹{Math.max(0, total - base).toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">
                Total Sealed Bid Value (incl. GST)
              </div>
              <div className="text-2xl font-extrabold text-[#bd171c] mt-0.5">
                ₹{total.toLocaleString('en-IN')}
              </div>
            </div>

            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={declarationAccepted}
                onChange={(e) => setDeclarationAccepted(e.target.checked)}
                className="mt-0.5 accent-[#bd171c]"
              />
              <span>
                I declare all technical details, documents &amp; quoted prices are binding for {bidValidityDays} days.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || uploadingIdx !== null || uploadingExtra}
              className="w-full py-3.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-sm transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              {submitting ? 'Booking & Sealing Bid...' : 'Book & Seal Two-Envelope Bid'}
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Your financial quote remains encrypted until NIMS Technical Evaluation completes.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
