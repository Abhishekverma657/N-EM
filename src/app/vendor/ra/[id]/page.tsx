'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  FileDown,
  IndianRupee,
  Package,
  Timer,
  TrendingDown,
} from 'lucide-react';
import { DetailShimmer } from '@/components/Shimmer';
import { toast } from '@/components/Toaster';

interface RaItem {
  name: string;
  quantity: number;
  unit: string;
  specifications?: string;
}

interface RaState {
  bidNumber: string;
  title: string;
  department?: string;
  category?: string;
  bidType?: string;
  estimatedValue?: number;
  emdAmount?: number;
  startDate?: string;
  endDate?: string;
  items?: RaItem[];
  status: string;
  raEndDate?: string;
  raMinDecrement: number;
  raAutoExtendMinutes: number;
  currentL1: number | null;
  qualifiedCount: number;
  myRank: number | null;
  myCurrentPrice: number | null;
  mySubmissionStatus: string | null;
  myInitialAmount: number | null;
  myHistory: { amount: number; timestamp: string }[];
}

export default function ReverseAuctionRoomPage() {
  const params = useParams<{ id: string }>();
  const [ra, setRa] = useState<RaState | null>(null);
  const [loadError, setLoadError] = useState('');
  const [newPrice, setNewPrice] = useState('');

  async function fetchRa() {
    const res = await fetch(`/api/bids/${params.id}/ra`);
    if (res.ok) {
      const data = await res.json();
      setRa(data);
    } else {
      const data = await res.json().catch(() => ({}));
      setLoadError(data.error || 'Unable to load Reverse Auction details.');
    }
  }

  useEffect(() => {
    fetchRa();
    const interval = setInterval(fetchRa, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function handlePlaceBid(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/bids/${params.id}/ra`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Number(newPrice) }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Failed to place RA bid');
      return;
    }
    setNewPrice('');
    toast.success(
      data.extended
        ? 'Bid accepted! Auction timer auto-extended.'
        : 'Bid accepted! You are now the new L1.'
    );
    fetchRa();
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Link href="/vendor/bids" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]">
          <ArrowLeft className="w-4 h-4" /> Back to Bids &amp; Auctions
        </Link>
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-sm font-semibold">
          {loadError}
        </div>
      </div>
    );
  }

  if (!ra) {
    return <DetailShimmer />;
  }

  const qualificationMessage = !ra.mySubmissionStatus
    ? 'You have not submitted a technical & financial bid for this tender yet. Only technically qualified bidders can participate in the Reverse Auction.'
    : ra.mySubmissionStatus === 'SUBMITTED'
      ? `Your initial quote of ₹${(ra.myInitialAmount || 0).toLocaleString('en-IN')} is submitted and currently under Technical Evaluation by NIMS Admin. Once qualified, you can place lower Reverse Auction quotes here.`
      : ra.mySubmissionStatus === 'TECH_REJECTED'
        ? 'Your technical bid was not qualified during Technical Evaluation, so Reverse Auction bidding is disabled for your account.'
        : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/vendor/bids"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bids &amp; Auctions
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/vendor/bids/${params.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Full Tender Details
          </Link>
          <a
            href={`/bids/${params.id}/document`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c]"
          >
            <FileDown className="w-3.5 h-3.5" /> Bid Document (PDF)
          </a>
        </div>
      </div>

      {/* Header Banner */}
      <div className="bg-[#232021] text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#bd171c]">{ra.bidNumber}</span>
            {ra.category && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/10 text-slate-200">
                {ra.category}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#e5b64a]">
            <Timer className="w-4 h-4" />
            Ends: {ra.raEndDate ? new Date(ra.raEndDate).toLocaleString('en-IN') : ra.endDate ? new Date(ra.endDate).toLocaleString('en-IN') : 'Live'}
          </span>
        </div>
        <h1 className="text-xl font-extrabold">{ra.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-2">
          {ra.department && (
            <span className="inline-flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-[#e5b64a]" />
              {ra.department}
            </span>
          )}
          {typeof ra.estimatedValue === 'number' && (
            <span className="inline-flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5 text-[#e5b64a]" />
              Est. Value: ₹{ra.estimatedValue.toLocaleString('en-IN')}
            </span>
          )}
          <span>
            Min Decrement: ₹{ra.raMinDecrement.toLocaleString('en-IN')} • Auto-Extension: {ra.raAutoExtendMinutes} mins
          </span>
        </div>
      </div>

      {/* Live RA Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Current Lowest Price (L1)</div>
          <div className="text-2xl font-extrabold text-[#bd171c] mt-1">
            {ra.currentL1 ? `₹${ra.currentL1.toLocaleString('en-IN')}` : 'Awaiting Quotes'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Competitor names hidden</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Your Current Rank</div>
          <div className="text-2xl font-extrabold text-[#232021] mt-1">
            {ra.myRank ? `L${ra.myRank}` : 'Not Qualified'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Out of {ra.qualifiedCount} technically qualified bidder{ra.qualifiedCount === 1 ? '' : 's'}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Your Current Quote</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {ra.myCurrentPrice
              ? `₹${ra.myCurrentPrice.toLocaleString('en-IN')}`
              : ra.myInitialAmount
                ? `₹${ra.myInitialAmount.toLocaleString('en-IN')}`
                : 'Not Submitted'}
          </div>
          {ra.mySubmissionStatus && (
            <div className="text-[11px] text-slate-400 mt-1">Status: {ra.mySubmissionStatus.replace('_', ' ')}</div>
          )}
        </div>
      </div>

      {/* Qualification / Action Guidance */}
      {qualificationMessage && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-2">
            <p className="font-medium leading-relaxed">{qualificationMessage}</p>
            {!ra.mySubmissionStatus && (
              <Link
                href={`/vendor/bids/${params.id}/submit`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#bd171c] text-white font-bold hover:bg-[#991115]"
              >
                Participate / Submit Bid Now
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Place Lower Bid Form */}
      {ra.status === 'RA_LIVE' && ra.myRank && (
        <form onSubmit={handlePlaceBid} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-[#bd171c]" />
            Submit Lower Reverse Auction Quote
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="number"
              required
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder={
                ra.currentL1
                  ? `Max allowed: ₹${(ra.currentL1 - ra.raMinDecrement).toLocaleString('en-IN')}`
                  : 'Enter lower price'
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-sm font-bold cursor-pointer"
            >
              Place Lower Bid
            </button>
          </div>
        </form>
      )}

      {/* Tender Items & Specifications */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
            <Package className="w-4 h-4 text-[#bd171c]" />
            Tender Scope &amp; Items
          </h2>
          {typeof ra.emdAmount === 'number' && (
            <span className="text-xs font-semibold text-slate-500">
              EMD Required: ₹{ra.emdAmount.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {ra.items && ra.items.length > 0 ? (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Item / Work Description</th>
                  <th className="px-4 py-2.5 font-semibold">Qty</th>
                  <th className="px-4 py-2.5 font-semibold">Unit</th>
                  <th className="px-4 py-2.5 font-semibold">Specifications</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ra.items.map((item, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-slate-700">{item.quantity}</td>
                    <td className="px-4 py-3 text-slate-700">{item.unit}</td>
                    <td className="px-4 py-3 text-slate-600">{item.specifications || 'As per NIMS standard'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500">No itemized schedule listed.</p>
        )}
      </div>

      {/* Vendor's RA Quote History */}
      {ra.myHistory && ra.myHistory.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#232021] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#bd171c]" />
            Your Reverse Auction Quote History
          </h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {ra.myHistory.map((h, idx) => (
              <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-700">₹{h.amount.toLocaleString('en-IN')}</span>
                <span className="text-slate-500">{new Date(h.timestamp).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
