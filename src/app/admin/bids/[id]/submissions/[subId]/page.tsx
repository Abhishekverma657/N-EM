'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  IndianRupee,
  Link2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { BidStatusBadge, KycBadge } from '@/components/StatusBadge';
import { DetailShimmer } from '@/components/Shimmer';
import { toast } from '@/components/Toaster';
import { AwardContractModal, ConfirmActionModal, ReasonModal } from '@/components/AdminActionModals';

interface SubmissionRow {
  _id: string;
  vendorId: string;
  vendorName: string;
  vendorCompany: string;
  vendorEmail?: string;
  vendorPhone?: string;
  vendorAddress?: string;
  currentVendorVerification: string;
  vendorVerificationAtSubmit?: string;
  vendorPan?: string;
  vendorGstin?: string;
  status: string;
  financialAmount: number | null;
  taxPercent?: number;
  totalAmount: number | null;
  raCurrentAmount?: number;
  raHistory?: { amount: number; timestamp: string }[];
  disqualificationReason?: string;
  offeredBrandModel?: string;
  countryOfOrigin?: string;
  localContentPercent?: number;
  deliveryDays?: number;
  warrantyMonths?: number;
  bidValidityDays?: number;
  emdPaymentMode?: string;
  emdReferenceNo?: string;
  msmeExemptionClaimed?: boolean;
  technicalProposalSummary?: string;
  commercialRemarks?: string;
  technicalCompliance?: { itemName: string; complied: boolean; remarks: string }[];
  documents: { docName: string; fileReference: string }[];
  vendorKycDocs?: { docName: string; fileKey: string; fileUrl: string }[];
  workPortfolioSummary?: string;
  portfolioLinks?: { title: string; url: string }[];
  extraAttachments?: { title: string; fileUrl: string; fileName: string; isImage: boolean }[];
  itemQuotes?: { itemName: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[];
  createdAt?: string;
  updatedAt?: string;
}

interface AdminBidDetail {
  _id: string;
  bidNumber: string;
  title: string;
  status: string;
  department?: string;
  category?: string;
}

function isImageUrl(url: string) {
  return /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
}

export default function AdminSubmissionDetailPage() {
  const params = useParams<{ id: string; subId: string }>();
  const [bid, setBid] = useState<AdminBidDetail | null>(null);
  const [sub, setSub] = useState<SubmissionRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [awardOpen, setAwardOpen] = useState(false);
  const [qualifyOpen, setQualifyOpen] = useState(false);
  const [disqualifyOpen, setDisqualifyOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/bids/${params.id}`);
      const data = await res.json();
      setBid(data.bid || null);
      const found = (data.submissions || []).find((s: SubmissionRow) => s._id === params.subId) || null;
      setSub(found);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, params.subId]);

  async function runBidAction(action: string, extra: Record<string, unknown> = {}) {
    const res = await fetch(`/api/bids/${params.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Action failed');
      return;
    }
    toast.success(`Action ${action.replace(/_/g, ' ')} completed.`);
    loadData();
  }

  async function handleTechDecision(
    decision: 'TECH_QUALIFIED' | 'TECH_DISQUALIFIED',
    reason = ''
  ) {
    if (!sub) return;
    if (decision === 'TECH_DISQUALIFIED' && !reason.trim()) {
      setDisqualifyOpen(true);
      return;
    }
    const res = await fetch(`/api/bids/${params.id}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId: sub._id, decision, reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Evaluation failed');
      return;
    }
    toast.success(decision === 'TECH_QUALIFIED' ? 'Vendor marked Technically Qualified' : 'Vendor Disqualified');
    loadData();
  }

  async function handleQuickVerifyVendor() {
    if (!sub) return;
    const res = await fetch('/api/admin/vendors', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorId: sub.vendorId, verificationStatus: 'VERIFIED' }),
    });
    if (res.ok) {
      toast.success('Vendor KYC Verified! Provisional submission promoted.');
      loadData();
    } else {
      toast.error('Failed to verify vendor KYC');
    }
  }

  if (loading) {
    return <DetailShimmer />;
  }

  if (!bid || !sub) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Link
          href={`/admin/bids/${params.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Participating Vendors
        </Link>
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Submission not found.
        </div>
      </div>
    );
  }

  const taxAmount =
    sub.totalAmount !== null && sub.financialAmount !== null
      ? Math.max(0, sub.totalAmount - sub.financialAmount)
      : null;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/admin/bids/${params.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Participating Vendors
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold text-[#bd171c] bg-red-50 px-2.5 py-1 rounded">
            {bid.bidNumber}
          </span>
          <BidStatusBadge status={bid.status} />
        </div>
      </div>

      {/* Vendor Header Banner */}
      <div className="bg-[#232021] text-white rounded-2xl p-6 shadow-sm flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-extrabold">{sub.vendorCompany}</h1>
            <KycBadge status={sub.currentVendorVerification} />
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-white/15 text-white">
              {sub.status.replace('_', ' ')}
            </span>
          </div>
          <div className="text-xs text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
            <span>Contact: <strong>{sub.vendorName}</strong></span>
            {sub.vendorEmail && <span>Email: <strong>{sub.vendorEmail}</strong></span>}
            {sub.vendorPhone && <span>Phone: <strong>{sub.vendorPhone}</strong></span>}
            <span>PAN: <strong>{sub.vendorPan || '—'}</strong></span>
            <span>GSTIN: <strong>{sub.vendorGstin || '—'}</strong></span>
          </div>
          {sub.vendorAddress && (
            <div className="text-[11px] text-slate-400">Address: {sub.vendorAddress}</div>
          )}
          <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
            <span>Tender: {bid.title}</span>
            <span>Submission ID: {sub._id}</span>
            {sub.createdAt && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#e5b64a]" />
                Submitted: {new Date(sub.createdAt).toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
        <Link
          href={`/admin/vendors/${sub.vendorId}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white shrink-0"
        >
          Full Vendor Profile <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-semibold text-slate-600">
          Admin Evaluation &amp; Award Controls
          {sub.disqualificationReason && (
            <span className="ml-3 text-red-600 font-bold">
              Disqualification Reason: {sub.disqualificationReason}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sub.currentVendorVerification === 'PENDING_VERIFICATION' && (
            <button
              onClick={handleQuickVerifyVendor}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Quick Verify KYC
            </button>
          )}
          {(bid.status === 'TECH_EVALUATION' || bid.status === 'LIVE') &&
            sub.status !== 'AWARDED' && (
              <>
                {sub.status === 'TECH_QUALIFIED' ? (
                  <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Technically Qualified ✓
                  </span>
                ) : sub.status === 'TECH_DISQUALIFIED' ? (
                  <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-red-100 text-red-800 text-xs font-bold">
                    <XCircle className="w-3.5 h-3.5" /> Disqualified
                  </span>
                ) : (
                  <>
                    <button
                      onClick={() => setQualifyOpen(true)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Qualify Technical
                    </button>
                    <button
                      onClick={() => handleTechDecision('TECH_DISQUALIFIED')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Disqualify
                    </button>
                  </>
                )}
              </>
            )}
          {(bid.status === 'FIN_EVALUATION' || bid.status === 'RA_LIVE') &&
            sub.status === 'TECH_QUALIFIED' && (
              <button
                onClick={() => setAwardOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" /> Award Contract
              </button>
            )}
        </div>
      </div>

      {/* STEP 1: Proposal & Commercial Offer */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-[#232021] flex items-center gap-2 border-b border-slate-100 pb-3">
          <ClipboardList className="w-4 h-4 text-[#bd171c]" />
          Step 1 — Technical Proposal &amp; Commercial Offer Details
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
            <div className="text-[11px] text-slate-500">Offered Make / Brand &amp; Model</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {sub.offeredBrandModel || 'Not specified'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Country of Origin / Local Content</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {sub.countryOfOrigin || 'India'} ({sub.localContentPercent ?? 50}%)
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Proposed Delivery / Warranty</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {sub.deliveryDays ?? 30} Days / {sub.warrantyMonths ?? 12} Months
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">Bid Validity Offered</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {sub.bidValidityDays ?? 90} Days
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500">EMD Payment Mode</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {(sub.emdPaymentMode || 'ONLINE_NEFT_RTGS').replace(/_/g, ' ')}
              {sub.msmeExemptionClaimed ? ' (MSME Exempt)' : ''}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
            <div className="text-[11px] text-slate-500">EMD Reference / UTR / BG / Udyam No.</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {sub.emdReferenceNo || 'Not provided'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 mb-1">Technical Proposal &amp; Execution Summary</div>
            <p className="text-slate-800 whitespace-pre-line">
              {sub.technicalProposalSummary || 'No summary provided.'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 mb-1">Commercial / Freight &amp; Installation Remarks</div>
            <p className="text-slate-800">
              {sub.commercialRemarks || 'Standard FOR NIMS Hospital Jaipur terms.'}
            </p>
          </div>
        </div>

        {sub.technicalCompliance && sub.technicalCompliance.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Item Compliance &amp; Additional Criteria Responses
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Item / Criterion</th>
                    <th className="px-4 py-2 font-semibold">Status</th>
                    <th className="px-4 py-2 font-semibold">Vendor Response / Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sub.technicalCompliance.map((tc, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-semibold text-slate-900">{tc.itemName}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${tc.complied ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                          {tc.complied ? 'Complied' : 'Deviation'}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-slate-600">{tc.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* STEP 2: Supporting Documents & KYC Proofs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-[#232021] flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShieldCheck className="w-4 h-4 text-[#bd171c]" />
          Step 2 — Supporting Documents &amp; Eligibility Proofs ({sub.documents.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sub.documents.map((d, i) => {
            const hasUrl = d.fileReference.startsWith('http') || d.fileReference.startsWith('/');
            const img = hasUrl && isImageUrl(d.fileReference);
            return (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                <div className="px-4 py-2.5 flex items-center justify-between border-b border-slate-200 bg-white">
                  <span className="text-xs font-bold text-slate-800">{d.docName}</span>
                  {hasUrl && (
                    <a
                      href={d.fileReference}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-bold text-[#bd171c] hover:underline"
                    >
                      Open Full ↗
                    </a>
                  )}
                </div>
                {hasUrl ? (
                  img ? (
                    <a href={d.fileReference} target="_blank" rel="noreferrer" className="block">
                      <img src={d.fileReference} alt={d.docName} className="w-full h-48 object-cover" />
                    </a>
                  ) : (
                    <iframe
                      src={`${d.fileReference}#toolbar=0&navpanes=0`}
                      title={d.docName}
                      className="w-full h-48 border-0 bg-white"
                    />
                  )
                ) : (
                  <div className="p-4 text-xs text-slate-500">{d.fileReference}</div>
                )}
              </div>
            );
          })}
        </div>

        {sub.vendorKycDocs && sub.vendorKycDocs.length > 0 && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Vendor Profile KYC Documents
            </div>
            <div className="flex flex-wrap gap-2">
              {sub.vendorKycDocs.map((kd, i) => (
                <a
                  key={i}
                  href={kd.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
                >
                  <FileText className="w-3.5 h-3.5 text-[#bd171c]" />
                  {kd.docName} ↗
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* STEP 3: Work Portfolio, Certificates & Showcase */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-[#232021] flex items-center gap-2 border-b border-slate-100 pb-3">
          <Briefcase className="w-4 h-4 text-[#bd171c]" />
          Step 3 — Work Portfolio, Photos &amp; Reference Links
        </h2>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div className="text-[11px] font-bold text-slate-500 mb-1">Experience &amp; Past Project Summary</div>
          <p className="text-slate-800 whitespace-pre-line">
            {sub.workPortfolioSummary || 'No portfolio summary provided.'}
          </p>
        </div>

        {sub.extraAttachments && sub.extraAttachments.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {sub.extraAttachments.map((att, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                {att.isImage ? (
                  <a href={att.fileUrl} target="_blank" rel="noreferrer" className="block">
                    <img src={att.fileUrl} alt={att.title} className="w-full h-40 object-cover" />
                  </a>
                ) : (
                  <iframe
                    src={`${att.fileUrl}#toolbar=0&navpanes=0`}
                    title={att.title}
                    className="w-full h-40 border-0 bg-white"
                  />
                )}
                <div className="px-3 py-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-800 truncate">{att.title}</span>
                  <a
                    href={att.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#bd171c] font-bold shrink-0 ml-2"
                  >
                    Open ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No work photos or extra certificates uploaded.</p>
        )}

        {sub.portfolioLinks && sub.portfolioLinks.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {sub.portfolioLinks.map((lnk, idx) => (
              <a
                key={idx}
                href={lnk.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-[#bd171c] hover:underline"
              >
                <Link2 className="w-3.5 h-3.5" />
                {lnk.title}
              </a>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No reference links attached.</p>
        )}
      </div>

      {/* STEP 4: Financial Quote & Item Breakup */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-[#232021] flex items-center gap-2 border-b border-slate-100 pb-3">
          <IndianRupee className="w-4 h-4 text-[#bd171c]" />
          Step 4 — Financial Quote &amp; BOQ Breakup
        </h2>
        {sub.totalAmount === null ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2 font-semibold">
            <Lock className="w-4 h-4 text-amber-700" />
            Financial Envelope is Sealed until Financial Evaluation starts.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Base Quote (excl. GST)</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  ₹{(sub.financialAmount || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">GST ({sub.taxPercent ?? 18}%)</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  ₹{(taxAmount || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                <div className="text-[11px] text-[#bd171c] font-semibold">Initial Quoted Total</div>
                <div className="text-lg font-extrabold text-[#bd171c] mt-0.5">
                  ₹{sub.totalAmount.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[11px] text-emerald-700 font-semibold">Current / RA Final Price</div>
                <div className="text-lg font-extrabold text-emerald-700 mt-0.5">
                  ₹{(sub.raCurrentAmount ?? sub.totalAmount).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {sub.itemQuotes && sub.itemQuotes.length > 0 && (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Item</th>
                      <th className="px-4 py-2.5 font-semibold">Qty</th>
                      <th className="px-4 py-2.5 font-semibold">Unit Rate</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sub.itemQuotes.map((iq, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{iq.itemName}</td>
                        <td className="px-4 py-2.5 text-slate-600">{iq.quantity} {iq.unit}</td>
                        <td className="px-4 py-2.5 text-slate-700">₹{iq.unitRate.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-2.5 text-right font-bold text-[#bd171c]">₹{iq.lineTotal.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sub.raHistory && sub.raHistory.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Reverse Auction Quote History
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                  {sub.raHistory.map((h, idx) => (
                    <div key={idx} className="px-4 py-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-700">₹{h.amount.toLocaleString('en-IN')}</span>
                      <span className="text-slate-500">{new Date(h.timestamp).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AwardContractModal
        open={awardOpen}
        vendorCompany={sub.vendorCompany}
        bidNumber={bid.bidNumber}
        quotedAmount={sub.raCurrentAmount ?? sub.totalAmount ?? 0}
        onClose={() => setAwardOpen(false)}
        onConfirm={(finalAmount) => {
          setAwardOpen(false);
          runBidAction('AWARD_BID', {
            submissionId: sub._id,
            customAwardAmount: finalAmount,
          });
        }}
      />

      <ConfirmActionModal
        open={qualifyOpen}
        title="Confirm Technical Qualification"
        description={`Mark "${sub.vendorCompany}" as Technically Qualified? They will be eligible for Financial Opening and Reverse Auction.`}
        confirmLabel="Confirm & Qualify"
        tone="emerald"
        onClose={() => setQualifyOpen(false)}
        onConfirm={() => {
          setQualifyOpen(false);
          handleTechDecision('TECH_QUALIFIED');
        }}
      />

      <ReasonModal
        open={disqualifyOpen}
        title="Technical Disqualification"
        description="Enter a clear, auditable reason for disqualifying this vendor's technical bid."
        confirmLabel="Confirm Disqualification"
        placeholder="e.g. Missing OEM MAF or non-compliant equipment specs..."
        onClose={() => setDisqualifyOpen(false)}
        onConfirm={(reason) => {
          setDisqualifyOpen(false);
          handleTechDecision('TECH_DISQUALIFIED', reason);
        }}
      />
    </div>
  );
}
