'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TableShimmer } from '@/components/Shimmer';

interface AuditRow {
  _id: string;
  action: string;
  actorName: string;
  actorRole: string;
  targetType: string;
  details: string;
  createdAt: string;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/audit-logs')
      .then((r) => r.json())
      .then((d) => setLogs(d.logs || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]">
        <ArrowLeft className="w-4 h-4" /> Back to Admin Console
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-[#232021] mb-4">Immutable Procurement Audit Logs</h1>
        {loading ? (
          <TableShimmer rows={6} cols={4} />
        ) : logs.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No audit logs recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 uppercase text-slate-500">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Actor</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l._id}>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-500">
                      {new Date(l.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#bd171c]">{l.action}</td>
                    <td className="py-2.5 px-3">
                      {l.actorName} ({l.actorRole})
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{l.details}</td>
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
