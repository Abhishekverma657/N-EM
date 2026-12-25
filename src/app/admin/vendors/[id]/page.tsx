'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Landmark,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { BidStatusBadge, KycBadge } from '@/components/StatusBadge';
import { DetailShimmer } from '@/components/Shimmer';
import { toast } from '@/components/Toaster';

interface VendorProfile {
  _id: string;
  name: string;
  email: string;
  companyName?: string;
  pan?: string;
  gstin?: string;
  phone?: string;
  address?: string;
  bankAccount?: string;
  accountHolderName?: string;
  ifsc?: string;
  bankName?: string;
  bankBranch?: string;
  msmeNumber?: string;
  verificationStatus: string;
  verificationNote?: string;
  kycDocuments?: {
    docName: string;
    fileKey: string;
    fileUrl: string;
    uploadedAt: string;
  }[];
  createdAt: string;
}

interface VendorBidSub {
  _id: string;
  bidId: string;
  bidNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  documents?: { docName: string; fileReference: string }[];
  extraAttachments?: { title: string; fileUrl: string; fileName: string; isImage: boolean }[];
  bid?: {
    _id: string;
    title: string;
    status: string;
  } | null;
}

function isImageUrl(url: string) {
  return /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
}

export default function AdminVendorProfilePage() {
  const params = useParams<{ id: string }>();
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [submissions, setSubmissions] = useState<VendorBidSub[]>([]);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/vendors/${params.id}`);
      const data = await res.json();
      setVendor(data.vendor || null);
      setSubmissions(data.submissions || []);
      setNote(data.vendor?.verificationNote || '');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function handleStatusChange(verificationStatus: string) {
    setSaving(verificationStatus);
    try {
      const res = await fetch('/api/admin/vendors', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: params.id,
          verificationStatus,
          verificationNote: note,
        }),
      });
      if (res.ok) {
        toast.success(`Vendor status updated to ${verificationStatus.replace('_', ' ')}.`);
        await loadProfile();
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to update vendor status');
      }
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return <DetailShimmer />;
  }

  if (!vendor) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Link
          href="/admin/vendors"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Vendors Directory
        </Link>
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Vendor profile not found.
        </div>
      </div>
    );
  }

  // Collect documents uploaded across bid submissions as well
  const bidUploadedDocs: { title: string; bidNumber: string; url: string; isImg: boolean }[] = [];
  submissions.forEach((sub) => {
    (sub.documents || []).forEach((d) => {
      if (d.fileReference && (d.fileReference.startsWith('http') || d.fileReference.startsWith('/'))) {
        bidUploadedDocs.push({
          title: d.docName,
          bidNumber: sub.bidNumber,
          url: d.fileReference,
          isImg: isImageUrl(d.fileReference),
        });
      }
    });
    (sub.extraAttachments || []).forEach((att) => {
      if (att.fileUrl) {
        bidUploadedDocs.push({
          title: att.title || att.fileName,
          bidNumber: sub.bidNumber,
          url: att.fileUrl,
          isImg: att.isImage || isImageUrl(att.fileUrl),
        });
      }
    });
  });

  const isVerified = vendor.verificationStatus === 'VERIFIED';
  const isRejected = vendor.verificationStatus === 'REJECTED';
  const isBlacklisted = vendor.verificationStatus === 'BLACKLISTED';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        href="/admin/vendors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Vendors Directory
      </Link>

      {/* Dark Vendor Header Banner */}
      <div className="bg-[#232021] text-white rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-extrabold">{vendor.companyName || vendor.name}</h1>
            <KycBadge status={vendor.verificationStatus} />
          </div>
          <p className="text-xs text-slate-300">
            Registered on {new Date(vendor.createdAt).toLocaleDateString('en-IN')} • Signatory: {vendor.name}
          </p>
        </div>
        {isVerified && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            KYC Verified Seller
          </div>
        )}
      </div>

      {/* Company & Bank Info + Verification Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <div className="text-slate-500">Business Email</div>
            <div className="font-bold text-slate-900 mt-0.5">{vendor.email}</div>
          </div>
          <div>
            <div className="text-slate-500">Phone Number</div>
            <div className="font-bold text-slate-900 mt-0.5">{vendor.phone || 'Not provided'}</div>
          </div>
          <div>
            <div className="text-slate-500">MSME Udyam Number</div>
            <div className="font-bold text-slate-900 mt-0.5">{vendor.msmeNumber || 'Not provided'}</div>
          </div>
          <div>
            <div className="text-slate-500">PAN Number</div>
            <div className="font-bold text-slate-900 mt-0.5">{vendor.pan || 'Not provided'}</div>
          </div>
          <div>
            <div className="text-slate-500">GSTIN</div>
            <div className="font-bold text-slate-900 mt-0.5">{vendor.gstin || 'Not provided'}</div>
          </div>
          <div>
            <div className="text-slate-500 flex items-center gap-1">
              <Landmark className="w-3.5 h-3.5 text-[#bd171c]" /> Bank Account / IFSC
            </div>
            <div className="font-bold text-slate-900 mt-0.5">
              {vendor.bankAccount ? `${vendor.bankAccount} (${vendor.ifsc || '-'})` : 'Not provided'}
            </div>
            {(vendor.accountHolderName || vendor.bankName) && (
              <div className="text-[11px] text-slate-600 mt-0.5">
                {vendor.accountHolderName ? `Holder: ${vendor.accountHolderName}` : ''}
                {vendor.bankName ? ` • ${vendor.bankName}${vendor.bankBranch ? ` (${vendor.bankBranch})` : ''}` : ''}
              </div>
            )}
          </div>
          <div className="md:col-span-3">
            <div className="text-slate-500 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-[#bd171c]" /> Registered Address
            </div>
            <div className="font-semibold text-slate-800 mt-0.5">{vendor.address || 'Not provided'}</div>
          </div>
        </div>

        {/* Smart Admin Verification Controls */}
        <div className="pt-2 space-y-3">
          <label className="block text-xs font-bold text-slate-700">
            Admin Verification / Rejection Remarks
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional remarks (e.g. PAN/GST verified, or reason for rejection)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            {!isVerified && (
              <button
                onClick={() => handleStatusChange('VERIFIED')}
                disabled={saving !== null}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving === 'VERIFIED' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {isRejected || isBlacklisted ? 'Re-Approve & Verify KYC' : 'Approve & Verify KYC'}
              </button>
            )}
            {!isRejected && (
              <button
                onClick={() => handleStatusChange('REJECTED')}
                disabled={saving !== null}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving === 'REJECTED' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
                {isVerified ? 'Revoke / Reject KYC' : 'Reject KYC'}
              </button>
            )}
            {!isBlacklisted && (
              <button
                onClick={() => handleStatusChange('BLACKLISTED')}
                disabled={saving !== null}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving === 'BLACKLISTED' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Ban className="w-4 h-4" />
                )}
                Blacklist Vendor
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Uploaded Profile KYC Documents with Live Previews */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#bd171c]" />
          Profile KYC Documents ({vendor.kycDocuments?.length || 0})
        </h2>
        {!vendor.kycDocuments || vendor.kycDocuments.length === 0 ? (
          <p className="text-xs text-slate-500">
            No documents uploaded directly on Vendor Profile yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {vendor.kycDocuments.map((doc, idx) => {
              const viewHref = doc.fileKey
                ? `/api/files?key=${encodeURIComponent(doc.fileKey)}`
                : doc.fileUrl;
              const isImg = isImageUrl(doc.fileKey || doc.fileUrl || '');
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{doc.docName}</div>
                      <div className="text-[10px] text-slate-400">
                        Uploaded {new Date(doc.uploadedAt).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                    <a
                      href={viewHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#bd171c] hover:underline shrink-0"
                    >
                      Open Full <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {isImg ? (
                    <a href={viewHref} target="_blank" rel="noreferrer" className="block">
                      <img src={viewHref} alt={doc.docName} className="w-full h-44 object-cover" />
                    </a>
                  ) : (
                    <iframe
                      src={`${viewHref}#toolbar=0&navpanes=0`}
                      title={doc.docName}
                      className="w-full h-44 border-0 bg-white"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Documents Uploaded via Bid Submissions */}
      {bidUploadedDocs.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#232021] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#bd171c]" />
            Documents Submitted in Bids ({bidUploadedDocs.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {bidUploadedDocs.map((doc, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{doc.title}</div>
                    <div className="text-[10px] font-semibold text-[#bd171c]">{doc.bidNumber}</div>
                  </div>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#bd171c] hover:underline shrink-0"
                  >
                    Open Full <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                {doc.isImg ? (
                  <a href={doc.url} target="_blank" rel="noreferrer" className="block">
                    <img src={doc.url} alt={doc.title} className="w-full h-44 object-cover" />
                  </a>
                ) : (
                  <iframe
                    src={`${doc.url}#toolbar=0&navpanes=0`}
                    title={doc.title}
                    className="w-full h-44 border-0 bg-white"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vendor Bid Participation History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-[#232021]">
          Bid Participation History ({submissions.length})
        </h2>
        {submissions.length === 0 ? (
          <p className="text-xs text-slate-500">This vendor has not participated in any bids yet.</p>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div
                key={sub._id}
                className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#bd171c] bg-red-50 px-2 py-0.5 rounded">
                      {sub.bidNumber}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {sub.status.replace('_', ' ')}
                    </span>
                    {sub.bid && <BidStatusBadge status={sub.bid.status} />}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-1">
                    {sub.bid?.title || sub.bidNumber}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/admin/bids/${sub.bidId}/submissions/${sub._id}`}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 hover:border-[#bd171c] hover:text-[#bd171c] text-xs font-semibold transition"
                  >
                    View Submission
                  </Link>
                  <Link
                    href={`/admin/bids/${sub.bidId}`}
                    className="px-3.5 py-2 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-semibold transition"
                  >
                    Open Bid Console
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
