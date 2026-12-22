'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  ExternalLink,
  Gavel,
  IndianRupee,
  Timer,
  UserCog,
} from 'lucide-react';
import { BidStatusBadge, KycBadge } from '@/components/StatusBadge';
import { CardListShimmer, ShimmerBar } from '@/components/Shimmer';

interface VendorUser {
  userId: string;
  name: string;
  email: string;
  companyName?: string;
  verificationStatus: string;
}

interface LiveBidItem {
  _id: string;
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  status: string;
  estimatedValue: number;
  endDate: string;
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
  } | null;
}

export default function VendorDashboardPage() {
  const [user, setUser] = useState<VendorUser | null>(null);
  const [liveBids, setLiveBids] = useState<LiveBidItem[]>([]);
  const [submissions, setSubmissions] = useState<VendorSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => r.json()),
      fetch('/api/bids?status=ONGOING').then((r) => r.json()),
      fetch('/api/vendor/submissions').then((r) => r.json()),
    ])
      .then(([meData, bidsData, subData]) => {
        setUser(meData.user || null);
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

  const awardedSubs = submissions.filter((s) => s.status === 'AWARDED');
  const submittedBidIds = new Set(submissions.map((s) => String(s.bidId)));
  const totalQuotedValue = submissions.reduce((sum, s) => sum + (s.totalAmount || 0), 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-extrabold text-[#232021]">
              {user?.companyName || user?.name || 'Vendor Dashboard'}
            </h1>
            {user && <KycBadge status={user.verificationStatus} />}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            NIMS e-Marketplace Seller Overview • {user?.name} ({user?.email})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/vendor/bids"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold"
          >
            <Gavel className="w-3.5 h-3.5" />
            Browse Work Orders
          </Link>
          <Link
            href="/vendor/profile"
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            My Profile &amp; KYC
          </Link>
        </div>
      </div>

      {/* KYC Pending Banner */}
      {user && user.verificationStatus !== 'VERIFIED' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <div className="font-bold">KYC Status: {user.verificationStatus}</div>
              <p className="mt-0.5">
                You can participate in live bids right now! Upload your PAN, GST &amp; Registration documents in Profile so NIMS Admin can verify your account before Contract Award.
              </p>
            </div>
          </div>
          <Link
            href="/vendor/profile"
            className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
          >
            Complete KYC
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5 text-emerald-600" />
            Live Work Orders
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{liveBids.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Gavel className="w-3.5 h-3.5 text-[#bd171c]" />
            My Participated Bids
          </div>
          <div className="text-2xl font-extrabold text-[#232021] mt-1">{submissions.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#e5b64a]" />
            Assigned Work Orders
          </div>
          <div className="text-2xl font-extrabold text-[#bd171c] mt-1">{awardedSubs.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-slate-600" />
            Total Quoted Value
          </div>
          <div className="text-2xl font-extrabold text-[#232021] mt-1">
            ₹{totalQuotedValue.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/vendor/bids"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#bd171c] transition group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#bd171c] flex items-center justify-center">
              <Gavel className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#bd171c]" />
          </div>
          <div className="text-sm font-bold text-[#232021] mt-3">Work Orders &amp; Reverse Auctions</div>
          <p className="text-xs text-slate-500 mt-1">
            View live work orders, submit your bid/quote, and enter Reverse Auction rooms.
          </p>
        </Link>

        <Link
          href="/bids"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#bd171c] transition group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#232021] flex items-center justify-center">
              <ExternalLink className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#bd171c]" />
          </div>
          <div className="text-sm font-bold text-[#232021] mt-3">Public Work Order Directory</div>
          <p className="text-xs text-slate-500 mt-1">
            Browse all NIMS work orders with category &amp; GeM-style filters.
          </p>
        </Link>

        <Link
          href="/vendor/profile"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#bd171c] transition group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <UserCog className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#bd171c]" />
          </div>
          <div className="text-sm font-bold text-[#232021] mt-3">Company Profile &amp; KYC</div>
          <p className="text-xs text-slate-500 mt-1">
            Manage PAN, GSTIN, bank details, and compliance documents.
          </p>
        </Link>
      </div>

      {/* 2-Column Clean Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#232021]">Recent Live Work Orders</h2>
            <Link href="/vendor/bids" className="text-xs font-bold text-[#bd171c] hover:underline">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {liveBids.slice(0, 3).map((bid) => (
              <div key={bid._id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#bd171c]">{bid.bidNumber}</span>
                    <BidStatusBadge status={bid.status} />
                  </div>
                  <Link
                    href={`/vendor/bids/${bid._id}`}
                    className="block text-xs font-bold text-[#232021] truncate mt-1 hover:text-[#bd171c]"
                  >
                    {bid.title}
                  </Link>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {bid.department} • Est: ₹{bid.estimatedValue.toLocaleString('en-IN')}
                  </div>
                </div>
                {submittedBidIds.has(bid._id) && bid.status !== 'RA_LIVE' ? (
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
                    Submitted ✓
                  </span>
                ) : (
                  <Link
                    href={bid.status === 'RA_LIVE' ? `/vendor/ra/${bid._id}` : `/vendor/bids/${bid._id}/submit`}
                    className="px-3 py-1.5 rounded-lg bg-[#bd171c] text-white text-[11px] font-bold shrink-0 hover:bg-[#991115]"
                  >
                    {bid.status === 'RA_LIVE' ? 'RA Room' : 'Bid'}
                  </Link>
                )}
              </div>
            ))}
            {liveBids.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">No live tenders open right now.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#232021]">My Recent Submissions</h2>
            <Link href="/vendor/bids" className="text-xs font-bold text-[#bd171c] hover:underline">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {submissions.slice(0, 3).map((sub) => (
              <div key={sub._id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#bd171c]">{sub.bidNumber}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {sub.status.replace('_', ' ')}
                    </span>
                  </div>
                  <Link
                    href={`/vendor/bids/${sub.bidId}`}
                    className="block text-xs font-bold text-[#232021] truncate mt-1 hover:text-[#bd171c]"
                  >
                    {sub.bid?.title || 'Tender'}
                  </Link>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Quote: ₹{sub.totalAmount.toLocaleString('en-IN')}
                  </div>
                </div>
                <Link
                  href={`/vendor/bids/${sub.bidId}`}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 shrink-0 hover:bg-slate-50"
                >
                  Details
                </Link>
              </div>
            ))}
            {submissions.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">No bids submitted yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
