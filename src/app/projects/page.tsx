'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileText,
  IndianRupee,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import { CardListShimmer } from '@/components/Shimmer';

interface CompletedProject {
  id: string;
  bidId?: string;
  bidNumber?: string;
  title: string;
  category: string;
  department: string;
  vendorName: string;
  value: number;
  completedDate: string;
  source: 'cms' | 'workorder';
}

export default function CompletedProjectsPage() {
  const [projects, setProjects] = useState<CompletedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    Promise.all([
      fetch('/api/cms')
        .then((r) => r.json())
        .catch(() => ({ completedProjects: [] })),
      fetch('/api/bids?status=AWARDED')
        .then((r) => r.json())
        .catch(() => ({ bids: [] })),
    ])
      .then(([cmsData, bidsData]) => {
        const cmsList: CompletedProject[] = (cmsData.completedProjects || []).map(
          (
            p: {
              title: string;
              category: string;
              department: string;
              vendorName: string;
              value: number;
              completedDate: string;
            },
            idx: number
          ) => ({
            id: `cms-${idx}`,
            title: p.title,
            category: p.category || 'Hospital Infrastructure',
            department: p.department || 'NIMS Hospital Jaipur',
            vendorName: p.vendorName || 'Approved Vendor',
            value: Number(p.value || 0),
            completedDate: p.completedDate || '2026-10-01',
            source: 'cms',
          })
        );

        const awardedBids: CompletedProject[] = (bidsData.bids || []).map(
          (b: {
            _id: string;
            bidNumber: string;
            title: string;
            category: string;
            department: string;
            awardedVendorName?: string;
            awardedAmount?: number;
            estimatedValue: number;
            endDate: string;
          }) => ({
            id: `wo-${b._id}`,
            bidId: b._id,
            bidNumber: b.bidNumber,
            title: b.title,
            category: b.category || 'Procurement',
            department: b.department || 'NIMS Hospital Jaipur',
            vendorName: b.awardedVendorName || 'Assigned L1 Partner',
            value: Number(b.awardedAmount || b.estimatedValue || 0),
            completedDate: b.endDate,
            source: 'workorder',
          })
        );

        const seenTitles = new Set(awardedBids.map((x) => x.title.toLowerCase()));
        const combined = [
          ...awardedBids,
          ...cmsList.filter((c) => !seenTitles.has(c.title.toLowerCase())),
        ];
        setProjects(combined);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk = selectedCategory === 'ALL' || p.category === selectedCategory;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.vendorName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.bidNumber || '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [projects, search, selectedCategory]);

  const totalValue = projects.reduce((sum, p) => sum + (p.value || 0), 0);

  return (
    <div className="bg-[#f4f6f9] min-h-screen">
      {/* Visual Hero Banner with NIMS Infrastructure Photo */}
      <section className="relative -mt-px overflow-hidden bg-[#0d2230] text-white border-b-4 border-[#bd171c] min-h-[240px] sm:min-h-[300px] lg:min-h-[330px] flex items-center">
        <img
          src="/images/nims-hero-infra.jpg"
          alt="NIMS Hospital Infrastructure"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d2230]/95 via-[#0d2230]/80 to-[#0d2230]/55" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[#e5b64a] text-xs font-bold border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              NeM • Completed Orders &amp; Delivered Projects
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Completed Hospital Projects &amp; Assigned Work Orders
            </h1>
            <p className="text-sm text-slate-200 max-w-2xl leading-relaxed">
              Verified record of infrastructure, medical equipment, HVAC/MEP, and hospital service
              work orders successfully delivered at NIMS Super Speciality Hospital, Jaipur.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 border border-white/20 p-4 backdrop-blur-md">
              <div className="text-[11px] text-slate-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Total Completed
              </div>
              <div className="text-2xl font-extrabold text-white mt-1">{projects.length}</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/20 p-4 backdrop-blur-md">
              <div className="text-[11px] text-slate-200 flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-[#e5b64a]" />
                Delivered Value
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-[#e5b64a] mt-1">
                ₹{(totalValue / 10000000).toFixed(2)} Cr
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5 text-[#bd171c]" /> Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#bd171c] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project, vendor, dept..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#bd171c] focus:outline-none"
            />
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <CardListShimmer count={3} />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <Award className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-600">
              No completed projects match your filter.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('ALL');
              }}
              className="px-4 py-2 rounded-xl bg-[#bd171c] text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((proj) => (
              <div
                key={proj.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-600 truncate">
                      {proj.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      Completed
                    </span>
                  </div>

                  <div>
                    {proj.bidNumber && (
                      <div className="text-[11px] font-bold text-[#bd171c] mb-1">
                        {proj.bidNumber}
                      </div>
                    )}
                    <h2 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                      {proj.title}
                    </h2>
                  </div>

                  <div className="space-y-1.5 pt-2.5 border-t border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{proj.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800 truncate">
                        {proj.vendorName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Completed: {new Date(proj.completedDate).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Order Value
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      ₹{proj.value.toLocaleString('en-IN')}
                    </div>
                  </div>

                  {proj.bidId ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={`/bids/${proj.bidId}/contract`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:border-[#bd171c] hover:text-[#bd171c] transition"
                      >
                        <FileText className="w-3 h-3" />
                        PO PDF
                      </a>
                      <Link
                        href={`/bids/${proj.bidId}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0d2230] hover:bg-[#bd171c] text-white text-[11px] font-semibold transition"
                      >
                        Details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      Delivered ✓
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="bg-[#232021] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold">Want to work with NIMS Hospital Jaipur?</h3>
            <p className="text-xs text-slate-300 mt-1">
              Complete your Vendor Registration to participate in live medical &amp; infrastructure work orders.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/bids"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition"
            >
              Browse Work Orders
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-xs font-bold text-white transition"
            >
              Vendor Registration →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
