'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Loader2 } from 'lucide-react';
import { KycBadge } from '@/components/StatusBadge';
import { TableShimmer } from '@/components/Shimmer';

interface VendorRow {
  _id: string;
  name: string;
  email: string;
  companyName?: string;
  pan?: string;
  gstin?: string;
  phone?: string;
  verificationStatus: string;
  kycDocuments?: { docName: string }[];
  createdAt: string;
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadVendors() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/vendors');
      const data = await res.json();
      setVendors(data.vendors || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVendors();
  }, []);

  async function quickVerify(vendorId: string) {
    setUpdatingId(vendorId);
    try {
      await fetch('/api/admin/vendors', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorId, verificationStatus: 'VERIFIED' }),
      });
      await loadVendors();
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]">
        <ArrowLeft className="w-4 h-4" /> Back to Admin Console
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-[#232021]">Vendor Directory &amp; KYC Verification</h1>
        <p className="text-xs text-slate-500 mt-1">
          Click &ldquo;View Full Profile&rdquo; to inspect complete company details, bank info, uploaded KYC documents, and bid history.
        </p>

        {loading ? (
          <div className="mt-5">
            <TableShimmer rows={5} cols={4} />
          </div>
        ) : vendors.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No registered vendors found.</p>
        ) : (
          <div className="overflow-x-auto mt-5">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 px-3">Company / Signatory</th>
                  <th className="py-3 px-3">PAN &amp; GSTIN</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{v.companyName || v.name}</div>
                      <div className="text-xs text-slate-500">
                        {v.name} • {v.email} {v.phone ? `• ${v.phone}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <div>PAN: {v.pan || '—'}</div>
                      <div>GST: {v.gstin || '—'}</div>
                    </td>
                    <td className="py-3 px-3 space-y-1">
                      <KycBadge status={v.verificationStatus} />
                      <div className="text-[11px] text-slate-500 font-medium">
                        {v.kycDocuments?.length || 0} KYC Doc(s) Uploaded
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/admin/vendors/${v._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-semibold transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Full Profile
                      </Link>
                      {v.verificationStatus !== 'VERIFIED' && (
                        <button
                          onClick={() => quickVerify(v._id)}
                          disabled={updatingId === v._id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {updatingId === v._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          Quick Verify
                        </button>
                      )}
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
