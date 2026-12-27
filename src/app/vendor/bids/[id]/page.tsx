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
  FileText,
  Gavel,
  IndianRupee,
  MapPin,
  MessageSquare,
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
  tenderImages?: string[];
  evaluationMethod?: string;
  bidValidityDays?: number;
  warrantyMonths?: number;
  paymentTerms?: string;
  termsAndConditions: string;
  queries: { _id: string; vendorName: string; question: string; reply?: string; createdAt: string }[];
  awardedVendorName?: string;
  awardedAmount?: number;
}

export default function VendorBidDetailPage() {
  const params = useParams<{ id: string }>();
  const [bid, setBid] = useState<BidDetail | null>(null);
  const [mySubmission, setMySubmission] = useState<{ status: string; totalAmount: number } | null>(null);
  const [submissionsCount, setSubmissionsCount] = useState(0);
  const [question, setQuestion] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/bids/${params.id}`);
      const data = await res.json();
      setBid(data.bid || null);
      setMySubmission(data.mySubmission || null);
      setSubmissionsCount(data.submissionsCount || 0);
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
    if (!question.trim()) return;
    const res = await fetch(`/api/bids/${params.id}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    if (res.ok) {
      setQuestion('');
      setMsg('Clarification submitted to NIMS Admin.');
      loadData();
    }
  }

  if (loading) {
    return <DetailShimmer />;
  }

  if (!bid) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Link href="/vendor/bids" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]">
          <ArrowLeft className="w-4 h-4" /> Back to Bids &amp; Auctions
        </Link>
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Tender not found.
        </div>
      </div>
    );
  }

  const isLive = bid.status === 'LIVE';
  const isRaLive = bid.status === 'RA_LIVE';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/vendor/bids"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bids &amp; Auctions
        </Link>
        <a
          href={`/bids/${bid._id}/document`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
        >
          <FileText className="w-3.5 h-3.5 text-[#bd171c]" />
          Open Bid PDF
        </a>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-[#bd171c] bg-red-50 px-2.5 py-1 rounded">
              {bid.bidNumber}
            </span>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
              {bid.bidType.replace(/_/g, ' ')}
            </span>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
              {bid.category}
            </span>
          </div>
          <BidStatusBadge status={bid.status} />
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-[#232021]">{bid.title}</h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-[#bd171c]" /> Department
            </div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">{bid.department}</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5 text-[#bd171c]" /> Estimated Value
            </div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              ₹{bid.estimatedValue.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div className="text-[11px] text-slate-500">EMD Amount</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              ₹{bid.emdAmount.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#bd171c]" /> Submission End
            </div>
            <div className="text-xs font-bold text-red-700 mt-0.5">
              {new Date(bid.endDate).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="text-xs text-slate-600">
            Total Bids Received: <strong>{submissionsCount}</strong>
            {mySubmission && (
              <span className="ml-3 inline-flex items-center gap-1 text-emerald-700 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Your Quote: ₹{mySubmission.totalAmount.toLocaleString('en-IN')} ({mySubmission.status.replace('_', ' ')})
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isLive && !mySubmission && (
              <Link
                href={`/vendor/bids/${bid._id}/submit`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold"
              >
                <Gavel className="w-4 h-4" />
                Participate / Submit Bid
              </Link>
            )}
            {isLive && mySubmission && (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                Sealed Bid Submitted
              </span>
            )}
            {isRaLive && (
              <Link
                href={`/vendor/ra/${bid._id}`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#e5b64a] hover:bg-[#d8a73a] text-[#232021] text-xs font-bold"
              >
                <Timer className="w-4 h-4" />
                Enter Live RA Room
              </Link>
            )}
          </div>
        </div>

        {bid.status === 'AWARDED' && bid.awardedVendorName && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2.5 text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Work Order Assigned to <strong>{bid.awardedVendorName}</strong> at{' '}
                <strong>₹{(bid.awardedAmount || 0).toLocaleString('en-IN')}</strong>
              </span>
            </div>
            <a
              href={`/bids/${bid._id}/contract`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
            >
              <FileText className="w-3.5 h-3.5" />
              Download Contract (PDF)
            </a>
          </div>
        )}
      </div>

      {/* Items & Specs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-[#232021]">Items &amp; Technical Specifications</h2>
        <div className="space-y-3">
          {bid.items.map((it, i) => (
            <div key={i} className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                <span className="font-bold text-xs sm:text-sm text-slate-900">
                  {i + 1}. {it.name}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#bd171c]">
                  Qty: {it.quantity} {it.unit}
                </span>
              </div>
              <div className="p-4 bg-white">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Technical Specifications
                </div>
                <PointList text={it.specs} columns={2} className="text-xs text-slate-600" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Consignee & Delivery */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-[#232021] flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#bd171c]" /> Consignee &amp; Delivery
        </h2>
        <div
          className={`grid gap-3 ${
            bid.consignees.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {bid.consignees.map((c, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <div className="font-bold text-slate-900">{c.location}</div>
                <div className="text-slate-600 mt-0.5">{c.address}</div>
              </div>
              <div className="text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                Qty: <strong>{c.quantity}</strong> • Delivery within{' '}
                <strong>{c.deliveryDays} days</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Required Documents & Terms */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-[#232021] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#bd171c]" /> Required Documents &amp; Terms
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-slate-700">
          {bid.requiredDocs.map((d, i) => (
            <li
              key={i}
              className="flex items-start gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#bd171c] mt-1.5 shrink-0" />
              <span>{d}</span>
            </li>
          ))}
        </ul>
        <div className="pt-3 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-900 mb-2">Terms &amp; Conditions:</div>
          <PointList text={bid.termsAndConditions} columns={2} className="text-xs text-slate-600" />
        </div>
      </div>

      {/* Pre-Bid Clarifications */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-[#232021] flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-[#bd171c]" /> Pre-Bid Queries &amp; Clarifications
        </h2>
        {msg && <div className="p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 font-semibold">{msg}</div>}
        <form onSubmit={handleAskQuery} className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a technical or commercial question to NIMS Admin..."
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#232021] text-white text-xs font-bold hover:bg-black cursor-pointer"
          >
            Submit Query
          </button>
        </form>
        {bid.queries && bid.queries.length > 0 && (
          <div className="space-y-2">
            {bid.queries.map((q) => (
              <div key={q._id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-900">Q ({q.vendorName}): {q.question}</div>
                {q.reply && <div className="text-emerald-800 font-medium">Admin Reply: {q.reply}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tender Photos Gallery (Bottom) */}
      {bid.tenderImages && bid.tenderImages.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm sm:text-base font-bold text-[#232021]">
            Tender Photos
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {bid.tenderImages.map((imgUrl, idx) => (
              <a
                key={idx}
                href={imgUrl}
                target="_blank"
                rel="noreferrer"
                className="group block rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3] hover:border-[#bd171c] hover:shadow-md transition"
              >
                <img
                  src={imgUrl}
                  alt={`Tender Photo ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
