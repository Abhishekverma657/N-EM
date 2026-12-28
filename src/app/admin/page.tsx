'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MessageSquare, PlusCircle, ShieldCheck, Users } from 'lucide-react';
import { BidStatusBadge } from '@/components/StatusBadge';
import { TableShimmer } from '@/components/Shimmer';

interface AdminBidRow {
  _id: string;
  bidNumber: string;
  title: string;
  department: string;
  bidType: string;
  status: string;
  endDate: string;
  estimatedValue: number;
}

export default function AdminDashboardPage() {
  const [bids, setBids] = useState<AdminBidRow[]>([]);
  const [pendingVendors, setPendingVendors] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/bids?status=ALL').then((r) => r.json()),
      fetch('/api/admin/vendors').then((r) => r.json()),
    ])
      .then(([bData, vData]) => {
        setBids(bData.bids || []);
        const vendors = vData.vendors || [];
        setPendingVendors(
          vendors.filter((v: { verificationStatus: string }) => v.verificationStatus === 'PENDING_VERIFICATION')
            .length
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const liveCount = bids.filter((b) => b.status === 'LIVE' || b.status === 'RA_LIVE').length;
  const awardedCount = bids.filter((b) => b.status === 'AWARDED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-[#232021] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#e5b64a]" />
            NIMS Super Admin Console
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Create work orders, verify vendor KYC, evaluate submitted bids, and award contracts
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/queries"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
          >
            <MessageSquare className="w-4 h-4 text-[#e5b64a]" />
            Contact Queries
          </Link>
          <Link
            href="/admin/vendors"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
          >
            <Users className="w-4 h-4 text-[#e5b64a]" />
            Vendors &amp; KYC ({pendingVendors} Pending)
          </Link>
          <Link
            href="/admin/bids/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold transition"
          >
            <PlusCircle className="w-4 h-4" />
            Create New Work Order
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Total Work Orders</div>
          <div className="text-2xl font-extrabold text-[#232021] mt-1">{bids.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Live Work Orders / RA</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{liveCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Pending Vendor KYCs</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{pendingVendors}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Assigned Work Orders</div>
          <div className="text-2xl font-extrabold text-[#bd171c] mt-1">{awardedCount}</div>
        </div>
      </div>

      {/* Work Orders Management Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#232021] mb-4">All Work Orders</h2>
        {loading ? (
          <TableShimmer rows={5} cols={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 px-3">Work Order No.</th>
                  <th className="py-3 px-3">Title &amp; Dept</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">End Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bids.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-bold text-[#bd171c] whitespace-nowrap">
                      {b.bidNumber}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{b.title}</div>
                      <div className="text-xs text-slate-500">{b.department}</div>
                    </td>
                    <td className="py-3 px-3 text-xs font-medium">{b.bidType}</td>
                    <td className="py-3 px-3 text-xs whitespace-nowrap">
                      {new Date(b.endDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-3">
                      <BidStatusBadge status={b.status} />
                    </td>
                    <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/admin/bids/${b._id}/edit`}
                        className="inline-block px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition"
                      >
                        Edit Work Order
                      </Link>
                      <Link
                        href={`/admin/bids/${b._id}`}
                        className="inline-block px-3.5 py-1.5 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-semibold transition"
                      >
                        Evaluate / Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
