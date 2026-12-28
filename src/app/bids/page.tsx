'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ChevronDown,
  Download,
  Filter,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { BidStatusBadge } from '@/components/StatusBadge';
import { CardListShimmer } from '@/components/Shimmer';
import { GEM_BID_TYPES, NIMS_CATEGORIES } from '@/lib/categories';
import { toast } from '@/components/Toaster';

interface BidItem {
  _id: string;
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  bidType: string;
  evaluationMethod?: string;
  status: string;
  estimatedValue: number;
  emdAmount: number;
  startDate: string;
  endDate: string;
  raEnabled: boolean;
  items?: { name: string; unit: string; quantity: number }[];
  awardedVendorName?: string;
  awardedAmount?: number;
  bidCount?: number;
  lowestBidAmount?: number | null;
  mySubmission?: {
    totalAmount: number;
    financialAmount: number;
    itemQuotes?: { itemName: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[];
    status: string;
    commercialRemarks?: string;
  } | null;
}

const CATEGORY_BADGE_COLORS: Record<string, string> = {
  'Medical Equipment': 'bg-indigo-600 text-white',
  'Civil & Building Construction': 'bg-amber-600 text-white',
  'MEP, HVAC & Electrical Works': 'bg-sky-600 text-white',
  'Surgical Consumables': 'bg-rose-600 text-white',
  'Pharmaceuticals & Lab': 'bg-emerald-600 text-white',
  'IT & Infrastructure': 'bg-violet-600 text-white',
  'Hospital Services': 'bg-teal-600 text-white',
  'Biomedical Waste & Laundry': 'bg-slate-700 text-white',
  'Catering & Dietary Services': 'bg-orange-600 text-white',
  'Furniture & Hospital Fixtures': 'bg-blue-700 text-white',
};

function getCategoryBadgeClass(cat: string) {
  return CATEGORY_BADGE_COLORS[cat] || 'bg-[#bd171c] text-white';
}

const QUICK_TABS = [
  { key: 'ALL', status: 'ALL', subStatus: 'ALL', label: 'All Orders' },
  { key: 'ONGOING', status: 'ONGOING', subStatus: 'ALL', label: 'Live / Ongoing' },
  { key: 'RA_LIVE', status: 'BIDRA_STATUS', subStatus: 'RA_LIVE', label: 'Reverse Auction Live' },
  {
    key: 'TECH_EVALUATION',
    status: 'BIDRA_STATUS',
    subStatus: 'TECH_EVALUATION',
    label: 'Technical Evaluation',
  },
  { key: 'AWARDED', status: 'BIDRA_STATUS', subStatus: 'AWARDED', label: 'Assigned' },
];

function BidsDirectoryContent() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [searchType, setSearchType] = useState<'contains' | 'exact'>('contains');
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [subStatus, setSubStatus] = useState('ALL');
  const [bidType, setBidType] = useState('ALL');
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [highValue, setHighValue] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sort, setSort] = useState('endDateAsc');
  const [showFilters, setShowFilters] = useState(false);
  const [bids, setBids] = useState<BidItem[]>([]);
  const [mode, setMode] = useState<'live' | 'demo'>('live');
  const [loading, setLoading] = useState(true);
  const [quickEditBidId, setQuickEditBidId] = useState<string | null>(null);
  const [quickRateInput, setQuickRateInput] = useState('');
  const [quickSaving, setQuickSaving] = useState(false);

  const activeFilterCount = [
    status !== 'ALL',
    bidType !== 'ALL',
    category !== 'ALL',
    highValue !== 'ALL',
    Boolean(fromDate),
    Boolean(toDate),
  ].filter(Boolean).length;

  async function loadBids() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        searchType,
        status,
        subStatus,
        bidType,
        category,
        highValue,
        fromDate,
        toDate,
        sort,
      });
      const res = await fetch(`/api/bids?${params.toString()}`);
      const data = await res.json();
      setBids(data.bids || []);
      setMode(data.mode || 'live');
    } catch {
      setBids([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setStatus(searchParams.get('status') || 'ALL');
    setCategory(searchParams.get('category') || 'ALL');
  }, [searchParams]);

  useEffect(() => {
    loadBids();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, subStatus, bidType, category, highValue, fromDate, toDate, sort]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    loadBids();
  }

  function resetFilters() {
    setQ('');
    setSearchType('contains');
    setStatus('ALL');
    setSubStatus('ALL');
    setBidType('ALL');
    setCategory('ALL');
    setHighValue('ALL');
    setFromDate('');
    setToDate('');
    setSort('endDateAsc');
  }

  function isTabActive(tab: (typeof QUICK_TABS)[number]) {
    if (tab.key === 'ALL') return status === 'ALL';
    if (tab.key === 'ONGOING') return status === 'ONGOING';
    return status === tab.status && subStatus === tab.subStatus;
  }

  async function handleQuickBidUpdate(bid: BidItem) {
    const rateNum = Number(quickRateInput);
    if (!rateNum || rateNum <= 0) {
      toast.error('Please enter a valid positive rate/amount.');
      return;
    }
    const firstItem = bid.items?.[0];
    const hasSingleItem = bid.items && bid.items.length === 1 && firstItem && firstItem.quantity > 0;
    const financialAmount = hasSingleItem ? Math.round(rateNum * firstItem.quantity) : Math.round(rateNum);
    const updatedItemQuotes = hasSingleItem
      ? [
          {
            itemName: firstItem.name,
            unit: firstItem.unit,
            quantity: firstItem.quantity,
            unitRate: rateNum,
            lineTotal: financialAmount,
          },
        ]
      : bid.mySubmission?.itemQuotes || [];

    setQuickSaving(true);
    try {
      const res = await fetch(`/api/bids/${bid._id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          financialAmount,
          taxPercent: 0,
          itemQuotes: updatedItemQuotes,
          commercialRemarks: bid.mySubmission?.commercialRemarks || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update bid');
        return;
      }
      toast.success(`Bid updated to ₹${financialAmount.toLocaleString('en-IN')}!`);
      setQuickEditBidId(null);
      setQuickRateInput('');
      loadBids();
    } finally {
      setQuickSaving(false);
    }
  }

  return (
    <div className="bg-[#f4f6f9] min-h-screen">
      {/* Top Hero Banner with Background Image */}
      <section className="relative -mt-px overflow-hidden bg-[#0d2230] text-white border-b border-white/10 min-h-[240px] sm:min-h-[300px] lg:min-h-[330px] flex items-center justify-center">
        <img
          src="/images/nims-hero-marketplace.jpg"
          alt="NIMS E-Marketplace Work Order Directory"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d2230]/80 via-[#0d2230]/70 to-[#0d2230]/85" />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-8 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#bd171c] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
            NeM • Live Tenders &amp; Reverse Auctions
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Transparent Hospital Tendering &amp; Bidding
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl mx-auto">
            Two-Envelope Sealed Bids • Live L1 Price Discovery • Direct NIMS Work Orders
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
        {/* Compact Heading + Search + Filter Bar (No Card Box) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#232021]">
                Work Order Directory
              </h1>
              {mode === 'demo' && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  Demo Preview
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Browse live tenders, Reverse Auctions &amp; assigned work orders on NeM
            </p>
          </div>

          {/* Search + Filters Bar */}
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <form
              onSubmit={handleSearch}
              className="flex flex-1 lg:w-[420px] rounded-lg overflow-hidden border border-slate-300 bg-white"
            >
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as 'contains' | 'exact')}
                className="hidden sm:block px-2.5 py-2 bg-slate-50 border-r border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="contains">Contains</option>
                <option value="exact">Exact</option>
              </select>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search Work Order No., MRI, Building..."
                className="min-w-0 flex-1 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#9e221b] hover:bg-[#bd171c] text-white text-xs font-bold transition cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold transition cursor-pointer shrink-0 ${
                showFilters || activeFilterCount > 0
                  ? 'bg-[#0d2230] text-white border-[#0d2230]'
                  : 'bg-white text-slate-800 border-slate-300 hover:border-[#bd171c]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#bd171c] text-white text-[10px] leading-none">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>
        {/* Collapsible Top Filter Bar (Hidden by Default) */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#232021] mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    if (e.target.value !== 'BIDRA_STATUS') setSubStatus('ALL');
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="ALL">All Work Orders / RAs</option>
                  <option value="ONGOING">Ongoing Bids / RA</option>
                  <option value="BIDRA_STATUS">Evaluation / Assigned</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#232021] mb-1">Work Order Type</label>
                <select
                  value={bidType}
                  onChange={(e) => setBidType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="ALL">All Bid / RAs</option>
                  {GEM_BID_TYPES.map((bt) => (
                    <option key={bt.key} value={bt.key}>
                      {bt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#232021] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="ALL">All Categories</option>
                  {NIMS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#232021] mb-1">Value Tier</label>
                <select
                  value={highValue}
                  onChange={(e) => setHighValue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="ALL">All Values</option>
                  <option value="HIGH">High Value (≥ ₹2 Cr)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#232021] mb-1">End Date Range</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    title="From Date"
                    className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-[11px]"
                  />
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    title="To Date"
                    className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-[11px]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Filter className="w-3 h-3 text-[#bd171c]" />
                {activeFilterCount} filter{activeFilterCount === 1 ? '' : 's'} active
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#bd171c] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset All Filters
              </button>
            </div>
          </div>
        )}

        {/* Quick Status Pills + Sort Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {QUICK_TABS.map((tab) => {
              const active = isTabActive(tab);
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setStatus(tab.status);
                    setSubStatus(tab.subStatus);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#0d2230] text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 text-xs shrink-0">
            <span className="text-slate-500 sm:hidden">
              {bids.length} work orders
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="endDateAsc">Bid End Date: Oldest First</option>
                <option value="endDateDesc">Bid End Date: Latest First</option>
                <option value="newest">Bid Start Date: Latest First</option>
              </select>
            </div>
          </div>
        </div>

        <div className="hidden sm:block text-xs text-slate-500">
          {loading
            ? 'Searching records...'
            : `Showing ${bids.length > 0 ? 1 : 0} - ${bids.length} of ${bids.length} work orders`}
        </div>

        {/* 2-Panel Split Work Order Cards (matching Reference Image 1) */}
        {loading ? (
          <CardListShimmer count={4} />
        ) : bids.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-sm">
            <p className="text-sm text-slate-600">No Work Orders found for your selected filters.</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-[#bd171c] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bids.map((bid) => {
              const totalQty =
                bid.items?.reduce((acc, i) => acc + Number(i.quantity || 0), 0) || 1;
              const unitLabel = bid.items?.[0]?.unit || 'Unit';
              const isAssigned = bid.status === 'AWARDED';
              const isCancelled = bid.status === 'CANCELLED';
              const isRa = bid.status === 'RA_LIVE' || bid.raEnabled;
              const isClosedByDate =
                new Date(bid.endDate).getTime() < Date.now() &&
                !isAssigned &&
                !isCancelled &&
                bid.status !== 'RA_LIVE';
              const isUnderEval =
                bid.status === 'TECH_EVALUATION' ||
                bid.status === 'FIN_EVALUATION' ||
                isClosedByDate;

              const leftBorderClass = isAssigned
                ? 'border-l-emerald-600'
                : isCancelled
                ? 'border-l-red-500'
                : isUnderEval
                ? 'border-l-indigo-600'
                : isRa
                ? 'border-l-amber-500'
                : 'border-l-[#bd171c]';

              return (
                <div
                  key={bid._id}
                  className={`bg-white rounded-2xl border border-slate-200 border-l-4 ${leftBorderClass} shadow-sm hover:shadow-md transition overflow-hidden grid grid-cols-1 lg:grid-cols-12`}
                >
                  {/* LEFT DETAILS PANEL */}
                  <div className="lg:col-span-9 p-4 flex flex-col justify-between gap-2.5">
                    <div className="space-y-2.5">
                      {/* Top Left Highlighted Category Badge + Bid No. + Type + Status */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`px-3 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wide shadow-xs ${getCategoryBadgeClass(
                              bid.category
                            )}`}
                          >
                            {bid.category}
                          </span>
                          <Link
                            href={`/bids/${bid._id}`}
                            className="font-bold text-[#0d2230] hover:text-[#bd171c] hover:underline"
                          >
                            {bid.bidNumber}
                          </Link>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">
                            {bid.bidType === 'BID_TO_RA' ? 'BID → RA' : bid.bidType}
                          </span>
                          <BidStatusBadge status={bid.status} />
                        </div>

                        <Link
                          href={`/bids/${bid._id}/document`}
                          className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#bd171c] transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Bid Doc (PDF)
                        </Link>
                      </div>

                      {/* Title */}
                      <Link
                        href={`/bids/${bid._id}`}
                        className="block text-base sm:text-lg font-extrabold text-[#1e293b] hover:text-[#bd171c] transition leading-snug"
                      >
                        {bid.title}
                      </Link>

                      {/* Desktop 4-Column Metadata */}
                      <div className="hidden sm:grid grid-cols-4 gap-4 pt-1 text-xs">
                        <div>
                          <div className="text-[11px] text-slate-400">Quantity</div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {totalQty} {unitLabel}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Category</div>
                          <div className="font-bold text-slate-900 mt-0.5 truncate">
                            {bid.category}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">
                            NIMS Hospital Jaipur (NH-11C)
                          </div>
                          <div className="font-bold text-slate-900 mt-0.5 truncate">
                            {bid.department}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Bid start → end</div>
                          <div className="font-bold mt-0.5 whitespace-nowrap">
                            <span className="text-emerald-700">
                              {new Date(bid.startDate).toLocaleDateString('en-IN')}
                            </span>
                            <span className="text-slate-400 mx-1">→</span>
                            <span className="text-[#bd171c]">
                              {new Date(bid.endDate).toLocaleDateString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Mobile Compact Metadata */}
                      <div className="sm:hidden text-xs text-slate-600 space-y-0.5">
                        <div>
                          {bid.department} • {totalQty} {unitLabel}
                        </div>
                        <div className="text-slate-400">NIMS Hospital Jaipur (NH-11C)</div>
                      </div>
                    </div>

                    {/* Desktop Bottom Status Line */}
                    <div className="hidden sm:block pt-2.5 border-t border-slate-100 text-xs">
                      {isAssigned && bid.awardedVendorName ? (
                        <span className="text-slate-600">
                          Assigned to{' '}
                          <strong className="text-emerald-700">
                            {bid.awardedVendorName} (₹
                            {Number(bid.awardedAmount || bid.estimatedValue || 0).toLocaleString(
                              'en-IN'
                            )}
                            )
                          </strong>
                        </span>
                      ) : isRa ? (
                        <span className="text-slate-500">Reverse Auction enabled for this bid</span>
                      ) : (
                        <span className="text-slate-500">
                          Two-Envelope sealed bid submission open
                        </span>
                      )}
                    </div>
                  </div>

                  {/* RIGHT SUMMARY & CTA PANEL */}
                  <div className="lg:col-span-3 bg-slate-50/90 border-t lg:border-t-0 lg:border-l border-slate-100 p-3.5 sm:p-4 flex flex-col justify-between gap-2">
                    {/* Side-by-side Value Summary */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          Estimated Value
                        </div>
                        <div className="text-sm sm:text-base font-extrabold text-[#0f172a] leading-tight">
                          ₹{Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
                        </div>
                        {totalQty > 0 && Number(bid.estimatedValue || 0) > 0 && (
                          <div className="text-[10px] font-semibold text-slate-500 mt-0.5">
                            ~₹{Math.round(Number(bid.estimatedValue) / totalQty).toLocaleString('en-IN')} / {unitLabel}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          EMD (Security)
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-800 leading-tight mt-0.5">
                          ₹{Number(bid.emdAmount || 0).toLocaleString('en-IN')}
                        </div>
                        {Number(bid.emdAmount || 0) > 0 && Number(bid.estimatedValue || 0) > 0 ? (
                          <div className="text-[10px] font-semibold text-slate-500 mt-0.5">
                            {((Number(bid.emdAmount) / Number(bid.estimatedValue)) * 100)
                              .toFixed(1)
                              .replace(/\.0$/, '')}
                            % refundable
                          </div>
                        ) : (
                          <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                            No EMD
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status-Aware Bid / Assignment Highlight */}
                    {isAssigned ? (
                      <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] space-y-0.5">
                        <div className="text-emerald-800 font-extrabold">
                          Work Order Assigned ✓
                        </div>
                        <div className="text-emerald-700 font-semibold truncate">
                          To: {bid.awardedVendorName || 'Approved Partner'}
                        </div>
                        <div className="text-emerald-700 text-[10px] font-bold">
                          Assigned Value: ₹
                          {Number(
                            bid.awardedAmount || bid.lowestBidAmount || bid.estimatedValue || 0
                          ).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ) : isCancelled ? (
                      <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-[11px] font-bold text-red-700">
                        Work Order Cancelled / Closed
                      </div>
                    ) : isUnderEval ? (
                      <div className="px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] space-y-0.5">
                        <div className="text-indigo-800 font-extrabold">
                          Bidding Closed • Under Evaluation
                        </div>
                        {bid.bidCount && bid.bidCount > 0 && bid.lowestBidAmount ? (
                          <div className="text-indigo-700 font-semibold">
                            Lowest Bid: ₹{Number(bid.lowestBidAmount).toLocaleString('en-IN')} (
                            {bid.bidCount} {bid.bidCount === 1 ? 'bid' : 'bids'})
                          </div>
                        ) : (
                          <div className="text-indigo-600 text-[10px]">
                            {bid.bidCount || 0} bids received
                          </div>
                        )}
                      </div>
                    ) : bid.bidCount && bid.bidCount > 0 && bid.lowestBidAmount ? (
                      <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] flex items-center justify-between gap-1">
                        <span className="text-emerald-700 font-bold">
                          L1: ₹{Number(bid.lowestBidAmount).toLocaleString('en-IN')}
                        </span>
                        <span className="text-emerald-600 text-[10px] font-semibold">
                          {bid.bidCount} {bid.bidCount === 1 ? 'bid' : 'bids'}
                        </span>
                      </div>
                    ) : (
                      <div className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
                        No Bids Yet — Be the First!
                      </div>
                    )}

                    {/* Inline Quick Bid Update for Logged-in Vendor who Already Bid */}
                    {!isAssigned && !isCancelled && !isUnderEval && bid.mySubmission && (
                      <div className="px-2.5 py-1.5 rounded-lg bg-blue-50/90 border border-blue-200 space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-blue-900">
                            Your Bid: ₹{Number(bid.mySubmission.totalAmount).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (quickEditBidId === bid._id) {
                                setQuickEditBidId(null);
                                setQuickRateInput('');
                              } else {
                                setQuickEditBidId(bid._id);
                                const singleQty =
                                  bid.items?.length === 1 ? bid.items[0].quantity : 0;
                                const existingRate =
                                  bid.mySubmission?.itemQuotes?.[0]?.unitRate ||
                                  (singleQty > 0
                                    ? Math.round(
                                        Number(bid.mySubmission?.totalAmount || 0) / singleQty
                                      )
                                    : Number(bid.mySubmission?.totalAmount || 0));
                                setQuickRateInput(existingRate > 0 ? String(existingRate) : '');
                              }
                            }}
                            className="font-extrabold text-[#bd171c] hover:underline cursor-pointer"
                          >
                            {quickEditBidId === bid._id ? 'Cancel' : 'Quick Update'}
                          </button>
                        </div>

                        {quickEditBidId === bid._id && (
                          <div className="space-y-1.5 pt-1 border-t border-blue-200/70">
                            <div className="text-[10px] font-semibold text-blue-800">
                              {bid.items?.length === 1
                                ? `New Rate (${bid.items[0].unit}) × ${bid.items[0].quantity}:`
                                : 'New Total Quote (₹):'}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const cur = Number(quickRateInput || 0);
                                  const step = cur > 10000 ? 500 : cur > 1000 ? 50 : cur > 100 ? 5 : 1;
                                  setQuickRateInput(String(Math.max(1, cur - step)));
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-blue-300 bg-white hover:bg-blue-100 text-slate-800 text-xs font-extrabold cursor-pointer shrink-0"
                                title="Decrease rate"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={quickRateInput}
                                onChange={(e) => setQuickRateInput(e.target.value)}
                                placeholder={bid.items?.length === 1 ? `₹ / ${unitLabel}` : '₹ Total'}
                                className="min-w-0 flex-1 px-2 py-1.5 rounded-lg border border-blue-300 bg-white text-xs font-bold text-center text-slate-900 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const cur = Number(quickRateInput || 0);
                                  const step = cur >= 10000 ? 500 : cur >= 1000 ? 50 : cur >= 100 ? 5 : 1;
                                  setQuickRateInput(String(cur + step));
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-blue-300 bg-white hover:bg-blue-100 text-slate-800 text-xs font-extrabold cursor-pointer shrink-0"
                                title="Increase rate"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                disabled={quickSaving}
                                onClick={() => handleQuickBidUpdate(bid)}
                                className="px-3 py-1.5 rounded-lg bg-[#bd171c] hover:bg-[#991115] text-white text-[11px] font-bold cursor-pointer disabled:opacity-60 shrink-0"
                              >
                                {quickSaving ? '...' : 'Save'}
                              </button>
                            </div>
                            {bid.items?.length === 1 && Number(quickRateInput) > 0 && (
                              <div className="text-[10px] font-bold text-emerald-700">
                                New Total: ₹
                                {(Number(quickRateInput) * bid.items[0].quantity).toLocaleString(
                                  'en-IN'
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Mobile Date Line */}
                    <div className="sm:hidden text-[11px] font-bold">
                      <span className="text-emerald-700">
                        {new Date(bid.startDate).toLocaleDateString('en-IN')}
                      </span>
                      <span className="text-slate-400 mx-1">→</span>
                      <span className="text-[#bd171c]">
                        {new Date(bid.endDate).toLocaleDateString('en-IN')}
                      </span>
                    </div>

                    {/* Mobile Assigned Line */}
                    {isAssigned && bid.awardedVendorName && (
                      <div className="sm:hidden text-xs font-semibold text-emerald-700">
                        {bid.awardedVendorName} (₹
                        {Number(bid.awardedAmount || bid.estimatedValue || 0).toLocaleString(
                          'en-IN'
                        )}
                        )
                      </div>
                    )}

                    {/* CTA Buttons (Mobile shows PDF + Action side-by-side, Desktop full-width Action) */}
                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/bids/${bid._id}/document`}
                        className="sm:hidden inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </Link>
                      <Link
                        href={`/bids/${bid._id}`}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-bold transition shadow-sm ${
                          isAssigned
                            ? 'bg-emerald-700 hover:bg-emerald-800'
                            : isCancelled || isUnderEval
                            ? 'bg-[#0d2230] hover:bg-[#1a3346]'
                            : 'bg-[#9e221b] hover:bg-[#bd171c]'
                        }`}
                      >
                        {isAssigned
                          ? 'View Assigned Order'
                          : isCancelled
                          ? 'View Details'
                          : isUnderEval
                          ? 'View Evaluation'
                          : bid.mySubmission
                          ? 'Edit Full Bid'
                          : 'View & Book Bid'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BidsDirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8">
          <CardListShimmer count={4} />
        </div>
      }
    >
      <BidsDirectoryContent />
    </Suspense>
  );
}
