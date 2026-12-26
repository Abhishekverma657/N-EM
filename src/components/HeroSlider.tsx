'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, ShieldCheck } from 'lucide-react';

export interface SlideItem {
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
}

export default function HeroSlider({ slides }: { slides: SlideItem[] }) {
  const [index, setIndex] = useState(0);

  function goTo(nextIndex: number) {
    setIndex(nextIndex);
  }

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index] || slides[0];
  if (!current) return null;

  const isRegCta =
    current.ctaHref === '/register' || /sign\s*up/i.test(current.ctaLabel || '');
  const buttonLabel = isRegCta
    ? 'Vendor Registration'
    : current.ctaLabel || 'Explore Work Orders';
  const buttonHref = isRegCta ? '/register' : current.ctaHref || '/bids';

  return (
    <section className="bg-gradient-to-br from-white via-[#fff8f8] to-[#f1f5f9] border-b border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div key={index} className="space-y-4 animate-hero-fade">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#bd171c] text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              {current.badge}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#232021] leading-tight">
              {current.title}
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {current.subtitle}
            </p>
          </div>

          {/* Quick Search Bar */}
          <form action="/bids" method="GET" className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                placeholder="Search Work Order No., MRI, Building Construction, Surgical..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#bd171c] shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white font-semibold text-sm transition shadow-sm cursor-pointer"
            >
              Search NeM
            </button>
          </form>

          <div className="pt-1">
            <Link
              href={buttonHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-sm font-semibold transition shadow-sm"
            >
              {buttonLabel}
            </Link>
          </div>
        </div>

        {/* Slide Image & Controls */}
        <div className="lg:col-span-6 relative">
          <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white p-2">
            <div className="relative w-full aspect-[3/2] max-h-[480px] rounded-2xl overflow-hidden bg-slate-100">
              {slides.map((s, i) => (
                <img
                  key={i}
                  src={s.imageUrl || '/images/nims-hero-ra.jpg'}
                  alt={s.title}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
                    i === index ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                />
              ))}
            </div>
          </div>

          {slides.length > 1 && (
            <div className="flex items-center justify-between mt-4 px-2">
              <div className="flex items-center gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      i === index ? 'w-8 bg-[#bd171c]' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goTo((index - 1 + slides.length) % slides.length)}
                  className="p-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm cursor-pointer"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goTo((index + 1) % slides.length)}
                  className="p-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm cursor-pointer"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
