export function BidStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    LIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    RA_LIVE: 'bg-amber-100 text-amber-800 border-amber-200',
    TECH_EVALUATION: 'bg-blue-100 text-blue-800 border-blue-200',
    FIN_EVALUATION: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    AWARDED: 'bg-teal-100 text-teal-800 border-teal-200',
    CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const labels: Record<string, string> = {
    LIVE: 'Live / Ongoing',
    RA_LIVE: 'Reverse Auction Live',
    TECH_EVALUATION: 'Technical Evaluation',
    FIN_EVALUATION: 'Financial Evaluation',
    AWARDED: 'Work Order Assigned',
    CANCELLED: 'Cancelled',
    DRAFT: 'Draft',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

export function KycBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VERIFIED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    PENDING_VERIFICATION: 'bg-amber-100 text-amber-800 border-amber-200',
    REJECTED: 'bg-red-100 text-red-800 border-red-200',
    BLACKLISTED: 'bg-slate-900 text-white border-slate-900',
  };
  const labels: Record<string, string> = {
    VERIFIED: 'KYC Verified',
    PENDING_VERIFICATION: 'KYC Pending (Can Bid)',
    REJECTED: 'KYC Rejected',
    BLACKLISTED: 'Blacklisted',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}
