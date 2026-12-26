'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck,
  FileText,
  Gavel,
  IndianRupee,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { BidStatusBadge } from '@/components/StatusBadge';
import { DetailShimmer } from '@/components/Shimmer';
import PointList from '@/components/PointList';

interface BidDetail {
  _id: string;
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  bidType: string;
  status: string;
  estimatedValue: number;
  emdAmount: number;
  startDate: string;
  endDate: string;
  raEnabled: boolean;
  raMinDecrement: number;
  raAutoExtendMinutes: number;
  items: { name: string; unit: string; quantity: number; specs: string }[];
  consignees: { location: string; address: string; quantity: number; deliveryDays: number }[];
  requiredDocs: string[];
  tenderDocumentUrl?: string;
  evaluationMethod?: string;
  minTurnoverLakhs?: number;
  minExperienceYears?: number;
  bidValidityDays?: number;
  warrantyMonths?: number;
  allowMsmeExemption?: boolean;
  paymentTerms?: string;
  termsAndConditions: string;
  corrigendums: { title: string; description: string; createdAt: string }[];
  queries: { _id: string; vendorName: string; question: string; reply?: string; createdAt: string }[];
  awardedVendorName?: string;
  awardedAmount?: number;
  cancellationReason?: string;
}

interface CurrentUser {
  userId: string;
  role: 'ADMIN' | 'VENDOR';
  verificationStatus: string;
}

const LIFECYCLE_STAGES = [
  { key: 'LIVE', label: '1. Tender Published (Live)' },
  { key: 'TECH_EVALUATION', label: '2. Technical Evaluation' },
  { key: 'FIN_EVALUATION', label: '3. Financial / Reverse Auction' },
  { key: 'AWARDED', label: '4. Contract Awarded' },
];

export default function BidDetailPage() {
  const params = useParams<{ id: string }>();
  const [bid, setBid] = useState<BidDetail | null>(null);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [mySubmission, setMySubmission] = useState<{ status: string; totalAmount: number } | null>(null);
  const [submissionsCount, setSubmissionsCount] = useState(0);
  const [question, setQuestion] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const [bidRes, meRes] = await Promise.all([
        fetch(`/api/bids/${params.id}`),
        fetch('/api/auth/me'),
      ]);
      const bidData = await bidRes.json();
      const meData = await meRes.json();
      setBid(bidData.bid || null);
      setMySubmission(bidData.mySubmission || null);
      setSubmissionsCount(bidData.submissionsCount || 0);
      setUser(meData.user || null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function handleAskQuery(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const res = await fetch(`/api/bids/${params.id}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || 'Failed to submit query');
      return;
    }
    setQuestion('');
    setMsg('Pre-bid query submitted.');
    loadData();
  }

  if (loading) {
    return <DetailShimmer />;
  }

  if (!bid) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-600 mb-4">Bid not found.</p>
        <Link href="/bids" className="text-[#bd171c] font-semibold hover:underline">
          ← Back to All Bids
        </Link>
      </div>
    );
  }

  const stageOrder = ['LIVE', 'TECH_EVALUATION', 'FIN_EVALUATION', 'RA_LIVE', 'AWARDED'];
  const currentStageIdx = stageOrder.indexOf(bid.status);

  return (
    <div className="bg-[#f4f6f9] min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/bids"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Bid Listing
          </Link>
          <span className="text-xs text-slate-500">
            NeM • NIMS Hospital Jaipur Procurement
          </span>
        </div>

        {/* 2-Column Responsive GeM-Style Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Content (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Hero Summary Card */}
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#bd171c] p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-red-50 text-[#bd171c] text-xs font-extrabold">
                    {bid.bidNumber}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                    {bid.bidType}
                  </span>
                  {bid.evaluationMethod && (
                    <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-800 text-xs font-semibold">
                      {bid.evaluationMethod}
                    </span>
                  )}
                </div>
                <BidStatusBadge status={bid.status} />
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-[#232021] leading-snug">
                {bid.title}
              </h1>

              {/* Key Tender Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <div className="text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" /> Department
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">{bid.department}</div>
                </div>
                <div>
                  <div className="text-slate-400">Category</div>
                  <div className="font-bold text-slate-900 mt-0.5">{bid.category}</div>
                </div>
                <div>
                  <div className="text-slate-400 flex items-center gap-1">
                    <IndianRupee className="w-3.5 h-3.5" /> Estimated Value
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    ₹{Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">EMD Amount</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    ₹{Number(bid.emdAmount || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Start Date
                  </div>
                  <div className="font-bold text-emerald-700 mt-0.5">
                    {new Date(bid.startDate).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> End Date &amp; Time
                  </div>
                  <div className="font-bold text-[#bd171c] mt-0.5">
                    {new Date(bid.endDate).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {user?.role === 'VENDOR' &&
                user.verificationStatus === 'PENDING_VERIFICATION' &&
                bid.status === 'LIVE' && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>
                      Your Vendor KYC is <strong>Pending Verification</strong>, but NIMS allows{' '}
                      <strong>Provisional Bidding</strong>. You can book your bid now; Admin will
                      verify your KYC before final award.
                    </span>
                  </div>
                )}

              {mySubmission && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Your Bid Status:</strong> {mySubmission.status}
                  </span>
                  <span>
                    <strong>Quoted Total (incl. GST):</strong> ₹
                    {Number(mySubmission.totalAmount).toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {bid.status === 'AWARDED' && bid.awardedVendorName && (
                <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-xs sm:text-sm text-teal-900 flex items-center gap-2.5">
                  <Award className="w-5 h-5 text-teal-700 shrink-0" />
                  <div>
                    <strong>Contract Awarded To:</strong> {bid.awardedVendorName} at{' '}
                    <strong>₹{Number(bid.awardedAmount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              )}

              {bid.status === 'CANCELLED' && bid.cancellationReason && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
                  <strong>Cancellation Reason:</strong> {bid.cancellationReason}
                </div>
              )}
            </div>

            {/* Items & Specifications */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base sm:text-lg font-bold text-[#232021] mb-4">
                Items &amp; Technical Specifications
              </h2>
              <div className="space-y-4">
                {bid.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-100/80 border-b border-slate-200">
                      <div className="font-bold text-sm text-slate-900">
                        {idx + 1}. {item.name}
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#bd171c]">
                        Qty: {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div className="p-4 bg-white">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Technical Specifications
                      </div>
                      <PointList
                        text={item.specs}
                        columns={2}
                        className="text-xs text-slate-600"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Consignee & Delivery Schedule */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#232021] mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#bd171c]" />
                Consignee &amp; Delivery Schedule
              </h2>
              <div
                className={`grid gap-3 text-xs sm:text-sm ${
                  bid.consignees.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {bid.consignees.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{c.location}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{c.address}</div>
                    </div>
                    <div className="text-xs text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                      Qty: <strong>{c.quantity}</strong> • Delivery within{' '}
                      <strong>{c.deliveryDays} days</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Required Documents */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-[#bd171c]" />
                  Required Documents
                </h2>
                {bid.tenderDocumentUrl && (
                  <a
                    href={bid.tenderDocumentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#232021] text-white text-xs font-bold hover:bg-[#bd171c] transition"
                  >
                    Download Attached BOQ / Drawing ↗
                  </a>
                )}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs text-slate-700">
                {bid.requiredDocs.map((doc, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#bd171c] mt-1.5 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Payment & General Terms */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
              <h2 className="text-base font-bold text-[#232021]">
                Payment &amp; General Terms
              </h2>
              {bid.paymentTerms && (
                <div className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <strong className="text-slate-900">Payment Terms:</strong> {bid.paymentTerms}
                </div>
              )}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-900">Terms &amp; Conditions:</div>
                <PointList
                  text={bid.termsAndConditions}
                  columns={2}
                  className="text-xs text-slate-600"
                />
              </div>
            </div>

            {/* Corrigendums */}
            {bid.corrigendums?.length > 0 && (
              <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-sm">
                <h2 className="text-base font-bold text-amber-900 mb-3">
                  Corrigendums / Amendments
                </h2>
                <div className="space-y-2.5">
                  {bid.corrigendums.map((c, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-amber-50 text-xs text-amber-950">
                      <div className="font-bold">{c.title}</div>
                      <div className="mt-1">{c.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pre-Bid Queries */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#bd171c]" />
                Pre-Bid Representations &amp; Clarifications
              </h2>
              {bid.queries?.length === 0 ? (
                <p className="text-xs text-slate-500">No pre-bid queries submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {bid.queries.map((q) => (
                    <div
                      key={q._id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5"
                    >
                      <div className="font-semibold text-slate-900">
                        {q.vendorName}:{' '}
                        <span className="font-normal text-slate-700">{q.question}</span>
                      </div>
                      {q.reply ? (
                        <div className="text-emerald-800 bg-emerald-50 p-2 rounded-lg">
                          <strong>NIMS Admin Reply:</strong> {q.reply}
                        </div>
                      ) : (
                        <div className="text-slate-400 italic">Awaiting Admin reply</div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {user?.role === 'VENDOR' && bid.status === 'LIVE' && (
                <form onSubmit={handleAskQuery} className="pt-2 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a pre-bid clarification question..."
                    required
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#232021] text-white text-xs font-semibold hover:bg-[#bd171c] transition cursor-pointer"
                  >
                    Submit Query
                  </button>
                </form>
              )}
              {msg && <p className="text-xs font-semibold text-[#bd171c]">{msg}</p>}
            </div>
          </div>

          {/* Right Sticky Action & Lifecycle Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {/* Primary Actions Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100">
                <span className="text-slate-500">Total Bids Received</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-extrabold text-slate-900">
                  {submissionsCount}
                </span>
              </div>

              <div className="space-y-2.5">
                {bid.status === 'LIVE' && (!user || user.role === 'VENDOR') && (
                  <Link
                    href={user ? `/bids/${bid._id}/submit` : `/login?redirect=/bids/${bid._id}/submit`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-sm font-bold transition shadow-sm"
                  >
                    <Gavel className="w-4 h-4" />
                    {mySubmission ? 'Update Booked Bid' : 'Book / Submit Bid'}
                  </Link>
                )}

                {bid.status === 'RA_LIVE' && user?.role === 'VENDOR' && (
                  <Link
                    href={`/vendor/ra/${bid._id}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#232021] text-sm font-bold transition"
                  >
                    <Timer className="w-4 h-4" />
                    Enter Live Reverse Auction
                  </Link>
                )}

                {user?.role === 'ADMIN' && (
                  <Link
                    href={`/admin/bids/${bid._id}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-sm font-bold transition"
                  >
                    Manage / Evaluate in Admin
                  </Link>
                )}

                <Link
                  href={`/bids/${bid._id}/document`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#bd171c] hover:text-[#bd171c] text-slate-800 text-xs sm:text-sm font-semibold transition"
                >
                  <FileText className="w-4 h-4" />
                  Download Bid Document (PDF)
                </Link>
              </div>
            </div>

            {/* Eligibility & Commercial Snapshot */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#bd171c]" />
                Eligibility &amp; Bid Rules
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Min Turnover</span>
                  <span className="font-bold text-slate-900">
                    {bid.minTurnoverLakhs ? `₹${bid.minTurnoverLakhs} Lakhs` : 'No Minimum'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Past Experience</span>
                  <span className="font-bold text-slate-900">
                    {bid.minExperienceYears ? `${bid.minExperienceYears} Year(s)` : 'Not Required'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">MSE Relaxation</span>
                  <span className="font-bold text-slate-900">
                    {bid.allowMsmeExemption !== false ? 'Allowed' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Bid Validity</span>
                  <span className="font-bold text-slate-900">{bid.bidValidityDays || 90} Days</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">Warranty / DLP</span>
                  <span className="font-bold text-slate-900">{bid.warrantyMonths || 12} Months</span>
                </div>
              </div>
            </div>

            {/* Bid Lifecycle Stepper */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tender Progress
              </div>
              <div className="space-y-2.5">
                {LIFECYCLE_STAGES.map((st, idx) => {
                  const done = currentStageIdx >= idx && bid.status !== 'CANCELLED';
                  return (
                    <div key={st.key} className="flex items-center gap-2.5 text-xs">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          done ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                      />
                      <span className={done ? 'font-bold text-slate-900' : 'text-slate-400'}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
