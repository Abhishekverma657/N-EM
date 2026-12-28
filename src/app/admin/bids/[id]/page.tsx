'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Eye,
  Filter,
  Lock,
  LockOpen,
  MessageSquare,
  RefreshCw,
  Search,
  Settings,
  Timer,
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
  currentVendorVerification: string;
  vendorPan?: string;
  vendorGstin?: string;
  status: string;
  financialAmount: number | null;
  taxPercent?: number;
  totalAmount: number | null;
  raCurrentAmount?: number;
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
  technicalCompliance: { itemName: string; complied: boolean; remarks: string }[];
  documents: { docName: string; fileReference: string }[];
  vendorKycDocs?: { docName: string; fileKey: string; fileUrl: string }[];
  workPortfolioSummary?: string;
  portfolioLinks?: { title: string; url: string }[];
  extraAttachments?: { title: string; fileUrl: string; fileName: string; isImage: boolean }[];
  itemQuotes?: { itemName: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[];
  createdAt?: string;
}

interface AdminBidDetail {
  _id: string;
  bidNumber: string;
  title: string;
  status: string;
  bidType: string;
  category?: string;
  department?: string;
  estimatedValue: number;
  reservePrice?: number;
  emdAmount: number;
  raEnabled: boolean;
  endDate: string;
  queries: { _id: string; vendorName: string; question: string; reply?: string }[];
}

export default function AdminBidEvaluationPage() {
  const params = useParams<{ id: string }>();
  const [bid, setBid] = useState<AdminBidDetail | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [activeTab, setActiveTab] = useState<'VENDORS' | 'PRICING' | 'CORRIGENDUM' | 'QUERIES'>('VENDORS');
  const [vendorSearch, setVendorSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priceSort, setPriceSort] = useState<'LOW_HIGH' | 'HIGH_LOW' | 'LATEST'>('LOW_HIGH');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [awardTarget, setAwardTarget] = useState<SubmissionRow | null>(null);
  const [qualifyTarget, setQualifyTarget] = useState<SubmissionRow | null>(null);
  const [disqualifyTargetId, setDisqualifyTargetId] = useState<string | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [stageConfirm, setStageConfirm] = useState<null | {
    action: string;
    title: string;
    description: string;
    confirmLabel: string;
    tone: 'primary' | 'emerald' | 'amber';
    extra?: Record<string, unknown>;
  }>(null);

  const [editEstValue, setEditEstValue] = useState('');
  const [editReservePrice, setEditReservePrice] = useState('');
  const [editEmd, setEditEmd] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [corTitle, setCorTitle] = useState('');
  const [corDesc, setCorDesc] = useState('');
  const [corDate, setCorDate] = useState('');
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  async function loadAll() {
    const res = await fetch(`/api/bids/${params.id}`);
    const data = await res.json();
    setBid(data.bid || null);
    const subs: SubmissionRow[] = data.submissions || [];
    setSubmissions(subs);
    if (data.bid) {
      setEditEstValue(String(data.bid.estimatedValue || 0));
      setEditReservePrice(String(data.bid.reservePrice || 0));
      setEditEmd(String(data.bid.emdAmount || 0));
      setEditStatus(data.bid.status);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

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
    loadAll();
  }

  async function handleTechDecision(
    submissionId: string,
    decision: 'TECH_QUALIFIED' | 'TECH_DISQUALIFIED' | 'SHORTLISTED' | 'NOT_FIT',
    reason = ''
  ) {
    if (decision === 'TECH_DISQUALIFIED' && !reason.trim()) {
      setDisqualifyTargetId(submissionId);
      return;
    }
    const res = await fetch(`/api/bids/${params.id}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId, decision, reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Evaluation failed');
      return;
    }
    const msgMap: Record<string, string> = {
      TECH_QUALIFIED: 'Vendor marked Technically Qualified',
      TECH_DISQUALIFIED: 'Vendor Disqualified',
      SHORTLISTED: 'Vendor Shortlisted for On-Table Discussion',
      NOT_FIT: 'Vendor marked Not Fit / Skipped — proceed to next vendor or re-enable bidding',
    };
    toast.success(msgMap[decision] || 'Evaluation updated');
    loadAll();
  }

  async function handleQuickVerifyVendor(vendorId: string) {
    const res = await fetch('/api/admin/vendors', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorId, verificationStatus: 'VERIFIED' }),
    });
    if (res.ok) {
      toast.success('Vendor KYC Verified! Provisional submissions promoted.');
      loadAll();
    } else {
      toast.error('Failed to verify vendor KYC');
    }
  }

  if (!bid) {
    return <DetailShimmer />;
  }

  const l1Order = [...submissions]
    .filter((s) => (s.raCurrentAmount ?? s.totalAmount) !== null)
    .sort((a, b) => {
      const pa = a.raCurrentAmount ?? a.totalAmount ?? Number.MAX_SAFE_INTEGER;
      const pb = b.raCurrentAmount ?? b.totalAmount ?? Number.MAX_SAFE_INTEGER;
      return pa - pb;
    });
  const rankMap = new Map(l1Order.map((s, i) => [s._id, i + 1]));

  const filteredSubs = submissions
    .filter((s) => {
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const q = vendorSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.vendorCompany.toLowerCase().includes(q) ||
        s.vendorName.toLowerCase().includes(q) ||
        (s.vendorPan || '').toLowerCase().includes(q) ||
        (s.vendorGstin || '').toLowerCase().includes(q) ||
        (s.offeredBrandModel || '').toLowerCase().includes(q);
      const effectivePrice = s.raCurrentAmount ?? s.totalAmount;
      const minVal = minPrice.trim() ? Number(minPrice) : null;
      const maxVal = maxPrice.trim() ? Number(maxPrice) : null;
      const matchesMin = minVal === null || (effectivePrice !== null && effectivePrice >= minVal);
      const matchesMax = maxVal === null || (effectivePrice !== null && effectivePrice <= maxVal);
      return matchesStatus && matchesQuery && matchesMin && matchesMax;
    })
    .sort((a, b) => {
      if (priceSort === 'LATEST') {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
      const pa = a.raCurrentAmount ?? a.totalAmount ?? Number.MAX_SAFE_INTEGER;
      const pb = b.raCurrentAmount ?? b.totalAmount ?? Number.MAX_SAFE_INTEGER;
      return priceSort === 'HIGH_LOW' ? pb - pa : pa - pb;
    });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Admin Console
      </Link>

      {/* Header + Stage Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-[#bd171c] bg-red-50 px-2.5 py-1 rounded">
              {bid.bidNumber}
            </span>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
              {bid.bidType?.replace(/_/g, ' ')}
            </span>
            <BidStatusBadge status={bid.status} />
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/bids/${bid._id}/edit`}
              className="px-3 py-1.5 rounded-lg bg-[#232021] text-white text-xs font-semibold hover:bg-[#bd171c] transition"
            >
              Edit Work Order
            </Link>
            <a
              href={`/bids/${bid._id}/document`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Work Order PDF ↗
            </a>
            {bid.status === 'AWARDED' && (
              <a
                href={`/bids/${bid._id}/contract`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                Contract / PO PDF ↗
              </a>
            )}
          </div>
        </div>

        <h1 className="text-xl font-extrabold text-[#232021]">{bid.title}</h1>

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100">
          {bid.status === 'LIVE' && (
            <button
              onClick={() =>
                setStageConfirm({
                  action: 'START_TECH_EVAL',
                  title: 'Close New Bids & Start Review',
                  description:
                    'New vendor submissions will be closed so no more bids can be placed. You can then review and qualify participating vendors.',
                  confirmLabel: 'Close New Bids',
                  tone: 'primary',
                })
              }
              className="px-4 py-2 rounded-xl bg-[#232021] hover:bg-black text-white text-xs font-bold cursor-pointer"
            >
              Close New Bids &amp; Start Review
            </button>
          )}
          {bid.status === 'TECH_EVALUATION' && (
            <>
              <button
                onClick={() =>
                  setStageConfirm({
                    action: 'OPEN_FINANCIAL',
                    title: 'Move to Final Selection (L1/L2)',
                    description:
                      'Finalize technical shortlisting and move to L1/L2 Financial Selection so you can award the contract.',
                    confirmLabel: 'Move to Final Selection',
                    tone: 'emerald',
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <LockOpen className="w-3.5 h-3.5" />
                Move to Final Selection (L1/L2)
              </button>
              {bid.raEnabled && (
                <button
                  onClick={() =>
                    setStageConfirm({
                      action: 'START_RA',
                      title: 'Start Live Reverse Auction (2 Hours)',
                      description:
                        'This will open the live Reverse Auction room for all Technically Qualified vendors for 2 hours, allowing them to compete by lowering their quotes.',
                      confirmLabel: 'Start Reverse Auction',
                      tone: 'amber',
                      extra: { durationHours: 2 },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#232021] text-xs font-bold cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5" />
                  Start Reverse Auction (2h)
                </button>
              )}
            </>
          )}
          {bid.status !== 'AWARDED' && bid.status !== 'CANCELLED' && submissions.length > 0 && (
            <button
              onClick={() =>
                setStageConfirm({
                  action: 'SHORTLIST_TOP_3',
                  title: 'Shortlist Top 3 Vendors for On-Table Discussion',
                  description:
                    'Automatically shortlists the lowest 3 eligible bids (L1, L2, L3), notifies them via email, and prepares them for On-Table Discussion & Final Work Order Approval.',
                  confirmLabel: 'Shortlist Top 3 & Notify',
                  tone: 'amber',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#232021] text-xs font-bold cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              Shortlist Top 3 (On-Table Discussion)
            </button>
          )}
          {bid.status !== 'LIVE' && bid.status !== 'AWARDED' && (
            <button
              onClick={() =>
                setStageConfirm({
                  action: 'REOPEN_BIDDING',
                  title: 'Re-Enable / Re-Open Bidding',
                  description:
                    'If shortlisted vendors are not a fit on the table, re-enable bidding so vendors can submit new or revised quotes. Past expired deadlines will automatically be extended by 7 days.',
                  confirmLabel: 'Re-Enable Bidding',
                  tone: 'emerald',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-Enable Bidding
            </button>
          )}
          {bid.status !== 'AWARDED' && bid.status !== 'CANCELLED' && (
            <button
              onClick={() => setCancelModalOpen(true)}
              className="px-4 py-2 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
            >
              Cancel Work Order
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-6 pt-3 border-b border-slate-200 flex flex-wrap items-center gap-1">
          <button
            onClick={() => setActiveTab('VENDORS')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'VENDORS'
                ? 'border-[#bd171c] text-[#bd171c]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Participating Vendors ({submissions.length})
          </button>
          <button
            onClick={() => setActiveTab('PRICING')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'PRICING'
                ? 'border-[#bd171c] text-[#bd171c]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Pricing &amp; Status Control
          </button>
          <button
            onClick={() => setActiveTab('CORRIGENDUM')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'CORRIGENDUM'
                ? 'border-[#bd171c] text-[#bd171c]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Corrigendum &amp; Date Extension
          </button>
          <button
            onClick={() => setActiveTab('QUERIES')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'QUERIES'
                ? 'border-[#bd171c] text-[#bd171c]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Pre-Bid Queries ({bid.queries?.length || 0})
          </button>
        </div>

        {/* TAB 1: Participating Vendors with Search, Status Filter & Full Inspector */}
        {activeTab === 'VENDORS' && (
          <div className="p-6 space-y-5">
            {/* Search & Filter Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-500 mr-1 inline-flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Filter:
                </span>
                {[
                  { key: 'ALL', label: `All (${submissions.length})` },
                  { key: 'SHORTLISTED', label: `Shortlisted (${submissions.filter((s) => s.status === 'SHORTLISTED').length})` },
                  { key: 'SUBMITTED', label: 'Submitted' },
                  { key: 'SUBMITTED_PROVISIONAL', label: 'Provisional' },
                  { key: 'TECH_QUALIFIED', label: 'Tech Qualified' },
                  { key: 'TECH_DISQUALIFIED', label: 'Disqualified' },
                  { key: 'AWARDED', label: 'Assigned' },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setStatusFilter(f.key)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      statusFilter === f.key
                        ? 'bg-[#232021] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={vendorSearch}
                  onChange={(e) => setVendorSearch(e.target.value)}
                  placeholder="Search company, PAN, GSTIN, brand..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
              </div>
            </div>

            {/* Price Sort & Price Range Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">Price Range (₹):</span>
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min ₹"
                  className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
                <span className="text-slate-400">to</span>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max ₹"
                  className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                />
                {(minPrice || maxPrice || vendorSearch || statusFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                      setVendorSearch('');
                      setStatusFilter('ALL');
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-[#bd171c] hover:bg-red-50 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">Sort by:</span>
                <select
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value as 'LOW_HIGH' | 'HIGH_LOW' | 'LATEST')}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                >
                  <option value="LOW_HIGH">Price: Low to High (L1 First)</option>
                  <option value="HIGH_LOW">Price: High to Low</option>
                  <option value="LATEST">Latest Submitted</option>
                </select>
              </div>
            </div>

            {filteredSubs.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No participating vendors match the selected filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSubs.map((sub) => {
                  const canSeePrice = sub.totalAmount !== null;
                  const trueRank = rankMap.get(sub._id);
                  const docsCount = sub.documents?.filter((d) => d.fileReference.startsWith('http') || d.fileReference.startsWith('/')).length || 0;
                  const portfolioCount = (sub.extraAttachments?.length || 0) + (sub.portfolioLinks?.length || 0);

                  return (
                    <div
                      key={sub._id}
                      className="rounded-xl border border-slate-200 p-4 hover:border-[#bd171c]/50 transition bg-slate-50/40 space-y-3"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {canSeePrice && sub.status === 'TECH_QUALIFIED' && trueRank && (
                              <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-[#e5b64a] text-[#232021]">
                                L{trueRank}
                              </span>
                            )}
                            <span className="text-sm font-extrabold text-[#232021]">
                              {sub.vendorCompany}
                            </span>
                            <KycBadge status={sub.currentVendorVerification} />
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                              {sub.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                            <span>Contact: {sub.vendorName}</span>
                            <span>PAN: {sub.vendorPan || '—'}</span>
                            <span>GSTIN: {sub.vendorGstin || '—'}</span>
                            {sub.offeredBrandModel && (
                              <span className="text-slate-700 font-semibold">
                                Brand/Model: {sub.offeredBrandModel}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div className="text-right">
                            <div className="text-[11px] text-slate-500">Financial Quote</div>
                            {canSeePrice ? (
                              <div className="text-base font-extrabold text-[#bd171c]">
                                ₹{(sub.raCurrentAmount ?? sub.totalAmount ?? 0).toLocaleString('en-IN')}
                              </div>
                            ) : (
                              <div className="text-xs font-bold text-slate-700 flex items-center gap-1 justify-end">
                                <Lock className="w-3.5 h-3.5 text-[#bd171c]" />
                                Sealed
                              </div>
                            )}
                          </div>

                          <Link
                            href={`/admin/bids/${bid._id}/submissions/${sub._id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-bold transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View Full Submission
                          </Link>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-[11px]">
                        <div className="flex flex-wrap items-center gap-3 text-slate-600">
                          <span>Docs Uploaded: <strong>{docsCount}</strong></span>
                          <span>Portfolio Items: <strong>{portfolioCount}</strong></span>
                          {sub.deliveryDays && <span>Delivery: <strong>{sub.deliveryDays} Days</strong></span>}
                          {sub.warrantyMonths !== undefined && <span>Warranty: <strong>{sub.warrantyMonths} Months</strong></span>}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {sub.currentVendorVerification === 'PENDING_VERIFICATION' && (
                            <button
                              onClick={() => handleQuickVerifyVendor(sub.vendorId)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                            >
                              Quick Verify KYC
                            </button>
                          )}
                          {(bid.status === 'TECH_EVALUATION' || bid.status === 'LIVE' || bid.status === 'FIN_EVALUATION' || bid.status === 'RA_LIVE') &&
                            sub.status !== 'AWARDED' && (
                              <>
                                {sub.status === 'SHORTLISTED' ? (
                                  <>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold">
                                      <Award className="w-3 h-3" /> Shortlisted (On-Table) ✓
                                    </span>
                                    <button
                                      onClick={() => handleTechDecision(sub._id, 'NOT_FIT')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 font-bold hover:bg-red-50 hover:text-red-700 hover:border-red-300 cursor-pointer"
                                    >
                                      <XCircle className="w-3 h-3" /> Not Fit / Skip
                                    </button>
                                  </>
                                ) : sub.status === 'NOT_FIT' ? (
                                  <>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold">
                                      Not Fit (Skipped)
                                    </span>
                                    <button
                                      onClick={() => handleTechDecision(sub._id, 'SHORTLISTED')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 font-bold hover:bg-amber-100 cursor-pointer"
                                    >
                                      Re-Shortlist
                                    </button>
                                  </>
                                ) : sub.status === 'TECH_QUALIFIED' ? (
                                  <>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">
                                      <CheckCircle2 className="w-3 h-3" /> Qualified ✓
                                    </span>
                                    <button
                                      onClick={() => handleTechDecision(sub._id, 'SHORTLISTED')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 font-bold hover:bg-amber-100 cursor-pointer"
                                    >
                                      Shortlist (On-Table)
                                    </button>
                                  </>
                                ) : sub.status === 'TECH_DISQUALIFIED' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-100 text-red-800 font-bold">
                                    <XCircle className="w-3 h-3" /> Disqualified
                                  </span>
                                ) : (
                                  <>
                                    <button
                                      onClick={() => setQualifyTarget(sub)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold hover:bg-emerald-100 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3 h-3" /> Qualify
                                    </button>
                                    <button
                                      onClick={() => handleTechDecision(sub._id, 'SHORTLISTED')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 font-bold hover:bg-amber-100 cursor-pointer"
                                    >
                                      Shortlist (On-Table)
                                    </button>
                                    <button
                                      onClick={() => handleTechDecision(sub._id, 'TECH_DISQUALIFIED')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 font-bold hover:bg-red-100 cursor-pointer"
                                    >
                                      <XCircle className="w-3 h-3" /> Disqualify
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          {bid.status !== 'AWARDED' &&
                            bid.status !== 'CANCELLED' &&
                            sub.status !== 'TECH_DISQUALIFIED' &&
                            sub.status !== 'NOT_FIT' &&
                            sub.status !== 'AWARDED' && (
                              <button
                                onClick={() => setAwardTarget(sub)}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#bd171c] hover:bg-[#991115] text-white font-bold cursor-pointer"
                              >
                                <Award className="w-3 h-3" /> Assign Work Order
                              </button>
                            )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Pricing & Status Control */}
        {activeTab === 'PRICING' && (
          <div className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[#232021]">
              Admin Pricing, Ceiling &amp; Status Control
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Estimated Budget (₹)
                </label>
                <input
                  type="number"
                  value={editEstValue}
                  onChange={(e) => setEditEstValue(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Admin Ceiling / Reserve Price (₹)
                </label>
                <input
                  type="number"
                  value={editReservePrice}
                  onChange={(e) => setEditReservePrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  EMD Amount (₹)
                </label>
                <input
                  type="number"
                  value={editEmd}
                  onChange={(e) => setEditEmd(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Work Order Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="LIVE">LIVE</option>
                  <option value="TECH_EVALUATION">TECH_EVALUATION</option>
                  <option value="FIN_EVALUATION">FIN_EVALUATION</option>
                  <option value="RA_LIVE">RA_LIVE</option>
                  <option value="AWARDED">AWARDED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>
            <button
              onClick={() =>
                runBidAction('UPDATE_ADMIN_CONTROLS', {
                  estimatedValue: Number(editEstValue),
                  reservePrice: Number(editReservePrice),
                  emdAmount: Number(editEmd),
                  status: editStatus,
                })
              }
              className="px-5 py-2.5 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-bold cursor-pointer transition"
            >
              Save Pricing &amp; Status
            </button>
          </div>
        )}

        {/* TAB 3: Corrigendum */}
        {activeTab === 'CORRIGENDUM' && (
          <div className="p-6 max-w-2xl space-y-4">
            <h2 className="text-base font-bold text-[#232021]">Publish Corrigendum / Extend Date</h2>
            <input
              type="text"
              placeholder="Corrigendum Title"
              value={corTitle}
              onChange={(e) => setCorTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
            <textarea
              rows={3}
              placeholder="Amendment details..."
              value={corDesc}
              onChange={(e) => setCorDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                New Submission End Date (Optional)
              </label>
              <input
                type="datetime-local"
                value={corDate}
                onChange={(e) => setCorDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <button
              onClick={() => {
                runBidAction('ADD_CORRIGENDUM', {
                  title: corTitle,
                  description: corDesc,
                  newEndDate: corDate || undefined,
                });
                setCorTitle('');
                setCorDesc('');
                setCorDate('');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#232021] text-white text-xs font-bold hover:bg-[#bd171c] cursor-pointer"
            >
              Publish Corrigendum
            </button>
          </div>
        )}

        {/* TAB 4: Pre-Bid Queries */}
        {activeTab === 'QUERIES' && (
          <div className="p-6 space-y-3">
            <h2 className="text-base font-bold text-[#232021]">
              Pre-Bid Queries ({bid.queries?.length || 0})
            </h2>
            {bid.queries?.length === 0 ? (
              <p className="text-xs text-slate-500">No vendor queries yet.</p>
            ) : (
              <div className="space-y-3">
                {bid.queries.map((q) => (
                  <div key={q._id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div>
                      <strong>{q.vendorName}:</strong> {q.question}
                    </div>
                    {q.reply ? (
                      <div className="text-emerald-700 font-semibold">Reply: {q.reply}</div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Type reply..."
                          value={replyMap[q._id] || ''}
                          onChange={(e) => setReplyMap({ ...replyMap, [q._id]: e.target.value })}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                        />
                        <button
                          onClick={() =>
                            runBidAction('REPLY_QUERY', {
                              queryId: q._id,
                              reply: replyMap[q._id],
                            })
                          }
                          className="px-4 py-1.5 rounded-lg bg-[#bd171c] text-white font-bold cursor-pointer"
                        >
                          Reply
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <AwardContractModal
        open={Boolean(awardTarget)}
        vendorCompany={awardTarget?.vendorCompany || ''}
        bidNumber={bid.bidNumber}
        quotedAmount={awardTarget?.raCurrentAmount ?? awardTarget?.totalAmount ?? 0}
        onClose={() => setAwardTarget(null)}
        onConfirm={(finalAmount, onTableNotes) => {
          if (!awardTarget) return;
          const targetId = awardTarget._id;
          setAwardTarget(null);
          runBidAction('AWARD_BID', {
            submissionId: targetId,
            customAwardAmount: finalAmount,
            onTableNotes,
          });
        }}
      />

      <ConfirmActionModal
        open={Boolean(qualifyTarget)}
        title="Confirm Technical Qualification"
        description={`Mark "${qualifyTarget?.vendorCompany || ''}" as Technically Qualified? Qualified vendors can proceed to Financial Opening and Reverse Auction.`}
        confirmLabel="Confirm & Qualify"
        tone="emerald"
        onClose={() => setQualifyTarget(null)}
        onConfirm={() => {
          if (!qualifyTarget) return;
          const id = qualifyTarget._id;
          setQualifyTarget(null);
          handleTechDecision(id, 'TECH_QUALIFIED');
        }}
      />

      <ConfirmActionModal
        open={Boolean(stageConfirm)}
        title={stageConfirm?.title || ''}
        description={stageConfirm?.description || ''}
        confirmLabel={stageConfirm?.confirmLabel || 'Confirm'}
        tone={stageConfirm?.tone || 'primary'}
        onClose={() => setStageConfirm(null)}
        onConfirm={() => {
          if (!stageConfirm) return;
          const { action, extra } = stageConfirm;
          setStageConfirm(null);
          runBidAction(action, extra || {});
        }}
      />

      <ReasonModal
        open={Boolean(disqualifyTargetId)}
        title="Technical Disqualification"
        description="Enter a clear, auditable reason for disqualifying this vendor's technical bid."
        confirmLabel="Confirm Disqualification"
        placeholder="e.g. Missing OEM MAF or non-compliant equipment specs..."
        onClose={() => setDisqualifyTargetId(null)}
        onConfirm={(reason) => {
          if (!disqualifyTargetId) return;
          const id = disqualifyTargetId;
          setDisqualifyTargetId(null);
          handleTechDecision(id, 'TECH_DISQUALIFIED', reason);
        }}
      />

      <ConfirmActionModal
        open={Boolean(qualifyTarget)}
        title="Confirm Technical Qualification"
        description={`Mark "${qualifyTarget?.vendorCompany || ''}" as Technically Qualified? Qualified vendors can proceed to Financial Opening and Reverse Auction.`}
        confirmLabel="Confirm & Qualify"
        tone="emerald"
        onClose={() => setQualifyTarget(null)}
        onConfirm={() => {
          if (!qualifyTarget) return;
          const id = qualifyTarget._id;
          setQualifyTarget(null);
          handleTechDecision(id, 'TECH_QUALIFIED');
        }}
      />

      <ConfirmActionModal
        open={Boolean(stageConfirm)}
        title={stageConfirm?.title || ''}
        description={stageConfirm?.description || ''}
        confirmLabel={stageConfirm?.confirmLabel || 'Confirm'}
        tone={stageConfirm?.tone || 'primary'}
        onClose={() => setStageConfirm(null)}
        onConfirm={() => {
          if (!stageConfirm) return;
          const { action, extra } = stageConfirm;
          setStageConfirm(null);
          runBidAction(action, extra || {});
        }}
      />

      <ReasonModal
        open={cancelModalOpen}
        title="Cancel Tender / Bid"
        description="Cancelling a tender is permanent and logged in the NIMS Audit Trail."
        confirmLabel="Confirm Cancellation"
        placeholder="Enter mandatory reason for cancelling this tender..."
        onClose={() => setCancelModalOpen(false)}
        onConfirm={(reason) => {
          setCancelModalOpen(false);
          runBidAction('CANCEL_BID', { reason });
        }}
      />
    </div>
  );
}
