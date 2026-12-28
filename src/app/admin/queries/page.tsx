'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Mail,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { TableShimmer } from '@/components/Shimmer';
import { toast } from '@/components/Toaster';

interface ContactQueryRow {
  _id: string;
  ticketNumber: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  category: string;
  bidNumber?: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  adminReply?: string;
  createdAt: string;
}

export default function AdminContactQueriesPage() {
  const [queries, setQueries] = useState<ContactQueryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');

  async function loadQueries() {
    setLoading(true);
    try {
      const res = await fetch('/api/contact');
      const data = await res.json();
      setQueries(data.queries || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueries();
  }, []);

  async function handleUpdate(id: string, status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED') {
    const res = await fetch('/api/contact', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      toast.error('Failed to update inquiry');
      return;
    }
    toast.success(`Status updated to ${status.replace('_', ' ')}`);
    loadQueries();
  }

  const visible = queries.filter((q) => filter === 'ALL' || q.status === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Admin Console
        </Link>
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                filter === st
                  ? 'bg-[#232021] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-[#bd171c]'
              }`}
            >
              {st.replace('_', ' ')} (
              {st === 'ALL' ? queries.length : queries.filter((q) => q.status === st).length})
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <MessageSquare className="w-5 h-5 text-[#bd171c]" />
          <div>
            <h1 className="text-lg font-extrabold text-[#232021]">
              Contact Us Inquiries &amp; Helpdesk Tickets
            </h1>
            <p className="text-xs text-slate-500">
              All queries submitted via the public Contact Us page appear here with phone &amp; email
            </p>
          </div>
        </div>

        {loading ? (
          <TableShimmer />
        ) : visible.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No inquiries found in this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map((q) => (
              <div
                key={q._id}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-extrabold text-[#bd171c] bg-red-50 px-2.5 py-0.5 rounded">
                        {q.ticketNumber}
                      </span>
                      <span className="text-[11px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                        {q.category}
                      </span>
                      {q.bidNumber && (
                        <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                          Bid: {q.bidNumber}
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          q.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : q.status === 'IN_PROGRESS'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {q.status}
                      </span>
                    </div>
                    <h2 className="text-sm font-extrabold text-[#232021] mt-2">{q.subject}</h2>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {new Date(q.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-700 bg-white px-3.5 py-2.5 rounded-lg border border-slate-200">
                  <span className="font-bold">{q.name}</span>
                  {q.companyName && (
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" /> {q.companyName}
                    </span>
                  )}
                  <a
                    href={`tel:${q.phone}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#bd171c] hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" /> {q.phone}
                  </a>
                  <a
                    href={`mailto:${q.email}`}
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" /> {q.email}
                  </a>
                </div>

                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed bg-white p-3.5 rounded-lg border border-slate-200">
                  {q.message}
                </p>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {q.status === 'OPEN' && (
                    <button
                      type="button"
                      onClick={() => handleUpdate(q._id, 'IN_PROGRESS')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-blue-500 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Mark In Progress
                    </button>
                  )}
                  {q.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={() => handleUpdate(q._id, 'RESOLVED')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
