'use client';

import { useEffect, useState } from 'react';
import { FileUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { TableShimmer } from '@/components/Shimmer';

interface SlideItem {
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
}

interface CompletedProject {
  title: string;
  category: string;
  department: string;
  vendorName: string;
  value: number;
  completedDate: string;
}

export default function AdminCmsPage() {
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [projects, setProjects] = useState<CompletedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/cms')
      .then((r) => r.json())
      .then((d) => {
        setSlides(d.slides || []);
        setProjects(d.completedProjects || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSlideImageUpload(idx: number, file: File | undefined) {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'general');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        const copy = [...slides];
        copy[idx].imageUrl = data.url;
        setSlides(copy);
      }
    } finally {
      setUploadingIdx(null);
    }
  }

  async function handleSave() {
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch('/api/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slides, completedProjects: projects }),
      });
      if (res.ok) {
        setMsg('✓ Homepage Slider & Completed Projects saved! Website updated.');
      } else {
        const d = await res.json();
        setMsg(d.error || 'Failed to save');
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <TableShimmer rows={5} cols={3} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#232021]">
            NeM Homepage Slider &amp; Completed Projects CMS
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage homepage hero slider banners and completed/awarded project showcase from Admin.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Homepage Content
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}

      {/* Slider Manager */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#232021]">1. Homepage Hero Slider ({slides.length})</h2>
          <button
            type="button"
            onClick={() =>
              setSlides([
                ...slides,
                {
                  badge: 'NeM • NIMS e-Marketplace',
                  title: 'New Tender Announcement',
                  subtitle: 'Details about the procurement drive...',
                  imageUrl: '/images/nims-hero-campus.svg',
                  ctaLabel: 'Browse Live Tenders',
                  ctaHref: '/bids',
                },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-[#bd171c] hover:underline cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Slide
          </button>
        </div>

        <div className="space-y-4">
          {slides.map((s, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#bd171c]">Slide #{idx + 1}</span>
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSlides(slides.filter((_, i) => i !== idx))}
                    className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={s.badge}
                  onChange={(e) => {
                    const c = [...slides];
                    c[idx].badge = e.target.value;
                    setSlides(c);
                  }}
                  placeholder="Badge text"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={s.title}
                  onChange={(e) => {
                    const c = [...slides];
                    c[idx].title = e.target.value;
                    setSlides(c);
                  }}
                  placeholder="Headline"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                />
                <input
                  type="text"
                  value={s.subtitle}
                  onChange={(e) => {
                    const c = [...slides];
                    c[idx].subtitle = e.target.value;
                    setSlides(c);
                  }}
                  placeholder="Subtitle"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={s.ctaLabel}
                  onChange={(e) => {
                    const c = [...slides];
                    c[idx].ctaLabel = e.target.value;
                    setSlides(c);
                  }}
                  placeholder="Button Label"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={s.ctaHref}
                  onChange={(e) => {
                    const c = [...slides];
                    c[idx].ctaHref = e.target.value;
                    setSlides(c);
                  }}
                  placeholder="Button Link (e.g. /bids)"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={s.imageUrl}
                    onChange={(e) => {
                      const c = [...slides];
                      c[idx].imageUrl = e.target.value;
                      setSlides(c);
                    }}
                    placeholder="Image URL"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold cursor-pointer hover:bg-slate-100">
                    {uploadingIdx === idx ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#bd171c]" />
                    ) : (
                      <FileUp className="w-3.5 h-3.5 text-[#bd171c]" />
                    )}
                    Upload Slide Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSlideImageUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Completed Projects Manager */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#232021]">
            2. Completed Projects Showcase ({projects.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setProjects([
                ...projects,
                {
                  title: 'New Completed Hospital Project',
                  category: 'Civil & Building Construction',
                  department: 'NIMS Engineering',
                  vendorName: 'Partner Contractor Pvt Ltd',
                  value: 15000000,
                  completedDate: '2026-12-01',
                },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-[#bd171c] hover:underline cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Completed Project
          </button>
        </div>

        <div className="space-y-3">
          {projects.map((p, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={p.title}
                onChange={(e) => {
                  const c = [...projects];
                  c[idx].title = e.target.value;
                  setProjects(c);
                }}
                placeholder="Project Title"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
              />
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
              <input
                type="text"
                value={p.category}
                onChange={(e) => {
                  const c = [...projects];
                  c[idx].category = e.target.value;
                  setProjects(c);
                }}
                placeholder="Category"
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                type="text"
                value={p.vendorName}
                onChange={(e) => {
                  const c = [...projects];
                  c[idx].vendorName = e.target.value;
                  setProjects(c);
                }}
                placeholder="Executed By (Vendor)"
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                type="number"
                value={p.value}
                onChange={(e) => {
                  const c = [...projects];
                  c[idx].value = Number(e.target.value);
                  setProjects(c);
                }}
                placeholder="Project Value (₹)"
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
