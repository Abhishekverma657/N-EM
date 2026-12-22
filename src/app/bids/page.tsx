'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, FileText, Filter, RotateCcw, Search } from 'lucide-react';
import { BidStatusBadge } from '@/components/StatusBadge';
import { CardListShimmer } from '@/components/Shimmer';
import { GEM_BID_TYPES, NIMS_CATEGORIES } from '@/lib/categories';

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
}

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
  const [bids, setBids] = useState<BidItem[]>([]);
  const [mode, setMode] = useState<'live' | 'demo'>('live');
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="bg-[#f4f6f9] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* GeM BidPlus Style Top Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#232021]">Work Order Directory</h1>
            {mode === 'demo' && (
              <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">
                Demo Preview
              </span>
            )}
          </div>

          <form onSubmit={handleSearch} className="flex w-full md:w-auto md:min-w-[460px] shadow-sm">
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value as 'contains' | 'exact')}
              className="px-3 py-2.5 rounded-l-lg border border-r-0 border-slate-300 bg-slate-100 text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="contains">Contains</option>
              <option value="exact">Exact Search</option>
            </select>
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Enter Keyword (Work Order No., MRI, Building...)"
              className="flex-1 px-3.5 py-2.5 border border-slate-300 bg-white text-sm focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
            />
            <button
              type="submit"
              aria-label="Search"
              className="px-4 py-2.5 rounded-r-lg bg-[#bd171c] hover:bg-[#991115] text-white flex items-center justify-center transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Main Two-Column GeM BidPlus Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Filters Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
              <span className="font-bold text-sm text-[#232021] flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-[#bd171c]" />
                Filters
              </span>
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-[#bd171c] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Status Filter */}
            <div className="space-y-1.5 text-xs">
              {[
                { key: 'ALL', label: 'All Bids / RAs' },
                { key: 'ONGOING', label: 'Ongoing Bids/RA' },
                { key: 'BIDRA_STATUS', label: 'Bid/RA Status' },
                { key: 'CANCELLED', label: 'Cancelled Bids/RA' },
              ].map((st) => (
                <label
                  key={st.key}
                  className="flex items-center gap-2 py-0.5 cursor-pointer text-slate-700 font-medium"
                >
                  <input
                    type="checkbox"
                    checked={status === st.key}
                    onChange={() => {
                      setStatus(st.key);
                      if (st.key !== 'BIDRA_STATUS') setSubStatus('ALL');
                    }}
                    className="accent-[#bd171c] rounded"
                  />
                  <span>{st.label}</span>
                </label>
              ))}

              {status === 'BIDRA_STATUS' && (
                <div className="pl-5 pt-1 space-y-1 text-[11px] text-slate-600">
                  {[
                    { key: 'TECH_EVALUATION', label: 'Technical Evaluation' },
                    { key: 'FIN_EVALUATION', label: 'Financial Evaluation / RA' },
                    { key: 'AWARDED', label: 'Bid Awarded' },
                  ].map((sub) => (
                    <label key={sub.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={subStatus === sub.key}
                        onChange={() => setSubStatus(subStatus === sub.key ? 'ALL' : sub.key)}
                        className="accent-[#bd171c]"
                      />
                      <span>{sub.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* By Bid Type (All 9 GeM Types!) */}
            <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
              <div className="font-bold text-[#bd171c] mb-1.5">By Bid Type:</div>
              <label className="flex items-center gap-2 py-0.5 cursor-pointer text-slate-700 font-medium">
                <input
                  type="checkbox"
                  checked={bidType === 'ALL'}
                  onChange={() => setBidType('ALL')}
                  className="accent-[#bd171c]"
                />
                <span>All Bid/RAs</span>
              </label>
              {GEM_BID_TYPES.map((bt) => (
                <label
                  key={bt.key}
                  className="flex items-center gap-2 py-0.5 cursor-pointer text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={bidType === bt.key}
                    onChange={() => setBidType(bidType === bt.key ? 'ALL' : bt.key)}
                    className="accent-[#bd171c]"
                  />
                  <span>{bt.label}</span>
                </label>
              ))}
            </div>

            {/* By Bid Value */}
            <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
              <div className="font-bold text-[#bd171c] mb-1">By Bid Value:</div>
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={highValue === 'HIGH'}
                  onChange={() => setHighValue(highValue === 'HIGH' ? 'ALL' : 'HIGH')}
                  className="accent-[#bd171c]"
                />
                <span>High Value Bids (&ge; ₹2 Cr)</span>
              </label>
            </div>

            {/* By Category */}
            <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
              <div className="font-bold text-[#bd171c] mb-1">By Category:</div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="ALL">All Categories</option>
                {NIMS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* By End Date */}
            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-[#bd171c]">By Bid End Date:</div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">From:</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">To:</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>
            </div>
          </aside>

          {/* Right Listing Column */}
          <div className="lg:col-span-9 space-y-3.5">
            {/* Count + Sort Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="text-xs font-semibold text-slate-600">
                {loading
                  ? 'Searching records...'
                  : `Showing ${bids.length > 0 ? 1 : 0} - ${bids.length} records of ${bids.length} records`}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-600">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                >
                  <option value="endDateAsc">Bid End Date: Oldest First</option>
                  <option value="endDateDesc">Bid End Date: Latest First</option>
                  <option value="newest">Bid Start Date: Latest First</option>
                </select>
              </div>
            </div>

            {loading ? (
              <CardListShimmer count={4} />
            ) : bids.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
                <p className="text-sm text-slate-600">No Bid/RA records found for your filters.</p>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-lg bg-[#bd171c] text-white text-xs font-semibold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {bids.map((bid) => {
                  const totalQty =
                    bid.items?.reduce((acc, i) => acc + Number(i.quantity || 0), 0) || 1;
                  const unitLabel = bid.items?.[0]?.unit || 'Unit';
                  return (
                    <div
                      key={bid._id}
                      className="bg-white rounded-lg border border-slate-200 border-t-[3px] border-t-[#e5b64a] shadow-sm hover:shadow-md transition overflow-hidden"
                    >
                      {/* Card Top Bar */}
                      <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-slate-600">Bid No.:</span>
                          <Link
                            href={`/bids/${bid._id}`}
                            className="font-extrabold text-[#bd171c] hover:underline"
                          >
                            {bid.bidNumber}
                          </Link>
                          <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[10px] font-bold">
                            {bid.bidType}
                          </span>
                          {bid.raEnabled && (
                            <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                              → RA Enabled
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/bids/${bid._id}/document`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c] transition"
                          >
                            <FileText className="w-3 h-3" /> Bid Doc (PDF)
                          </Link>
                          <BidStatusBadge status={bid.status} />
                        </div>
                      </div>

                      {/* Card 3-Column Body (Exact GeM BidPlus Structure) */}
                      <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs">
                        <div className="md:col-span-5 space-y-1">
                          <div>
                            <span className="font-bold text-slate-700">Items: </span>
                            <Link
                              href={`/bids/${bid._id}`}
                              className="font-semibold text-[#bd171c] hover:underline"
                            >
                              {bid.title}
                            </Link>
                          </div>
                          <div className="text-slate-600">
                            <span className="font-bold text-slate-700">Quantity: </span>
                            {totalQty} {unitLabel}
                          </div>
                          <div className="text-slate-500">
                            <span className="font-bold text-slate-700">Category: </span>
                            {bid.category}
                          </div>
                        </div>

                        <div className="md:col-span-4 space-y-1">
                          <div className="font-bold text-slate-700">
                            Department Name And Address:
                          </div>
                          <div className="text-slate-800 font-semibold">{bid.department}</div>
                          <div className="text-slate-500">NIMS Hospital Jaipur (NH-11C)</div>
                        </div>

                        <div className="md:col-span-3 space-y-1 md:text-right">
                          <div>
                            <span className="font-bold text-slate-700">Start Date: </span>
                            <span className="font-semibold text-emerald-700">
                              {new Date(bid.startDate).toLocaleDateString('en-IN')}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-700">End Date: </span>
                            <span className="font-semibold text-amber-700">
                              {new Date(bid.endDate).toLocaleDateString('en-IN')}
                            </span>
                          </div>
                          <div className="text-slate-600">
                            <span className="font-bold text-slate-700">Est. Value: </span>₹
                            {Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="px-4 py-2.5 bg-slate-50/50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] text-slate-500">
                          EMD: <strong>₹{Number(bid.emdAmount || 0).toLocaleString('en-IN')}</strong>
                          {bid.status === 'AWARDED' && bid.awardedVendorName && (
                            <span className="ml-3 text-teal-800 font-semibold">
                              • Awarded to: {bid.awardedVendorName} (₹
                              {Number(bid.awardedAmount || 0).toLocaleString('en-IN')})
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/bids/${bid._id}`}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-semibold transition"
                        >
                          View &amp; Book Bid
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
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
