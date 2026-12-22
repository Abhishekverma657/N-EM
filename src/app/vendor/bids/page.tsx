'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  ExternalLink,
  FileText,
  Gavel,
  Search,
  Timer,
} from 'lucide-react';
import { BidStatusBadge } from '@/components/StatusBadge';
import { CardListShimmer, ShimmerBar } from '@/components/Shimmer';

interface LiveBidItem {
  _id: string;
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  bidType: string;
  status: string;
  estimatedValue: number;
  emdAmount: number;
  endDate: string;
  raEnabled: boolean;
}

interface VendorSubmission {
  _id: string;
  bidId: string;
  bidNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  bid?: {
    _id: string;
    title: string;
    status: string;
    endDate: string;
    bidType: string;
  } | null;
}

export default function VendorBidsPage() {
  const [liveBids, setLiveBids] = useState<LiveBidItem[]>([]);
  const [submissions, setSubmissions] = useState<VendorSubmission[]>([]);
  const [activeTab, setActiveTab] = useState<'LIVE_BIDS' | 'MY_BIDS' | 'AWARDED'>('LIVE_BIDS');
  const [searchQ, setSearchQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/bids?status=ONGOING').then((r) => r.json()),
      fetch('/api/vendor/submissions').then((r) => r.json()),
    ])
      .then(([bidsData, subData]) => {
        setLiveBids(bidsData.bids || []);
        setSubmissions(subData.submissions || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <ShimmerBar className="h-7 w-64" />
          <ShimmerBar className="h-4 w-48" />
        </div>
        <CardListShimmer count={3} />
      </div>
    );
  }

  const submittedBidIds = new Set(submissions.map((s) => String(s.bidId)));
  const awardedSubs = submissions.filter((s) => s.status === 'AWARDED');
  const filteredLiveBids = liveBids.filter(
    (b) =>
      !searchQ.trim() ||
      b.title.toLowerCase().includes(searchQ.toLowerCase()) ||
      b.bidNumber.toLowerCase().includes(searchQ.toLowerCase()) ||
      b.department.toLowerCase().includes(searchQ.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#232021]">Work Orders &amp; Reverse Auctions</h1>
          <p className="text-xs text-slate-500 mt-1">
            View open NIMS work orders, submit your bid/quote, and enter live Reverse Auction rooms
          </p>
        </div>
        <Link
          href="/bids"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Public Work Order Directory
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 pt-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('LIVE_BIDS')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
                activeTab === 'LIVE_BIDS'
                  ? 'border-[#bd171c] text-[#bd171c]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Live Work Orders ({liveBids.length})
            </button>
            <button
              onClick={() => setActiveTab('MY_BIDS')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
                activeTab === 'MY_BIDS'
                  ? 'border-[#bd171c] text-[#bd171c]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              My Participated Bids ({submissions.length})
            </button>
            <button
              onClick={() => setActiveTab('AWARDED')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
                activeTab === 'AWARDED'
                  ? 'border-[#bd171c] text-[#bd171c]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Assigned ({awardedSubs.length})
            </button>
          </div>

          {activeTab === 'LIVE_BIDS' && (
            <div className="relative pb-3 sm:pb-2 w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search work orders..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
              />
            </div>
          )}
        </div>

        {/* Tab 1: Live Bids */}
        {activeTab === 'LIVE_BIDS' && (
          <div className="p-6 space-y-4">
            {filteredLiveBids.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No matching live bids available right now.
              </div>
            ) : (
              filteredLiveBids.map((bid) => {
                const alreadySubmitted = submittedBidIds.has(bid._id);
                return (
                  <div
                    key={bid._id}
                    className="rounded-xl border border-slate-200 p-4 hover:border-[#bd171c]/50 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-extrabold text-[#bd171c] bg-red-50 px-2 py-0.5 rounded">
                          {bid.bidNumber}
                        </span>
                        <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {bid.bidType.replace(/_/g, ' ')}
                        </span>
                        <BidStatusBadge status={bid.status} />
                        {alreadySubmitted && (
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            Submitted ✓
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/vendor/bids/${bid._id}`}
                        className="block text-sm font-bold text-[#232021] hover:text-[#bd171c]"
                      >
                        {bid.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span>Dept: {bid.department}</span>
                        <span>Category: {bid.category}</span>
                        <span>Est: ₹{bid.estimatedValue.toLocaleString('en-IN')}</span>
                        <span className="inline-flex items-center gap-1 text-red-700 font-semibold">
                          <Calendar className="w-3.5 h-3.5" />
                          End: {new Date(bid.endDate).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={`/bids/${bid._id}/document`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#bd171c]" />
                        Work Order PDF
                      </a>
                      <Link
                        href={`/vendor/bids/${bid._id}`}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Details
                      </Link>
                      {bid.status === 'RA_LIVE' ? (
                        <Link
                          href={`/vendor/ra/${bid._id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#e5b64a] text-[#232021] text-xs font-bold hover:bg-[#d8a73a]"
                        >
                          <Timer className="w-3.5 h-3.5" />
                          Enter RA Room
                        </Link>
                      ) : !alreadySubmitted ? (
                        <Link
                          href={`/vendor/bids/${bid._id}/submit`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold"
                        >
                          Participate / Bid Now
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                          Bid Submitted ✓
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: My Participated Bids */}
        {activeTab === 'MY_BIDS' && (
          <div className="divide-y divide-slate-100">
            {submissions.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Gavel className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm text-slate-500">You have not participated in any bids yet.</p>
                <button
                  onClick={() => setActiveTab('LIVE_BIDS')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#bd171c] text-white text-xs font-bold cursor-pointer"
                >
                  View Live Bids
                </button>
              </div>
            ) : (
              submissions.map((sub) => (
                <div
                  key={sub._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-[#bd171c]">{sub.bidNumber}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {sub.status.replace('_', ' ')}
                      </span>
                      {sub.bid?.status && <BidStatusBadge status={sub.bid.status} />}
                    </div>
                    <Link
                      href={`/vendor/bids/${sub.bidId}`}
                      className="text-sm font-bold text-[#232021] hover:text-[#bd171c]"
                    >
                      {sub.bid?.title || 'Tender'}
                    </Link>
                    <div className="text-xs text-slate-500 mt-1">
                      Your Quoted Value:{' '}
                      <strong className="text-slate-900">
                        ₹{sub.totalAmount.toLocaleString('en-IN')}
                      </strong>{' '}
                      • Submitted on {new Date(sub.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {sub.bid?.status === 'RA_LIVE' && (
                      <Link
                        href={`/vendor/ra/${sub.bidId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#e5b64a] text-[#232021] text-xs font-bold hover:bg-[#d8a73a]"
                      >
                        <Timer className="w-3.5 h-3.5" />
                        Enter Live RA Room
                      </Link>
                    )}
                    <a
                      href={`/bids/${sub.bidId}/document`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Work Order PDF
                    </a>
                    <Link
                      href={`/vendor/bids/${sub.bidId}`}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      View Work Order
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Awarded */}
        {activeTab === 'AWARDED' && (
          <div className="divide-y divide-slate-100">
            {awardedSubs.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <Award className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm text-slate-500">No work orders assigned yet.</p>
              </div>
            ) : (
              awardedSubs.map((sub) => (
                <div key={sub._id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-[#bd171c]">{sub.bidNumber}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Work Order Assigned (L1)
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#232021]">{sub.bid?.title}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      Final Contract Value: ₹{sub.totalAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`/bids/${sub.bidId}/contract`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Download Contract (PDF)
                    </a>
                    <Link
                      href={`/vendor/bids/${sub.bidId}`}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      View Tender
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
