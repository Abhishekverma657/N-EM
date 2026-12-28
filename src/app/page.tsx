import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Cpu,
  FileText,
  FlaskConical,
  HeartHandshake,
  Lock,
  Sofa,
  Stethoscope,
  Syringe,
  Timer,
  Trash2,
  Utensils,
  Wrench,
} from 'lucide-react';
import { DEMO_BIDS } from '@/lib/demo-data';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import SiteContent from '@/models/SiteContent';
import { DEFAULT_COMPLETED_PROJECTS, DEFAULT_SLIDES } from '@/app/api/cms/route';
import { BidStatusBadge } from '@/components/StatusBadge';
import HeroSlider from '@/components/HeroSlider';
import { CardListShimmer, ShimmerBar } from '@/components/Shimmer';

async function getHeroSlides() {
  await connection();
  if (!isMongoConfigured()) {
    return DEFAULT_SLIDES;
  }
  try {
    await connectDB();
    const cms = await SiteContent.findOne({ key: 'homepage' }).lean();
    const rawSlides = cms?.slides?.length ? cms.slides : DEFAULT_SLIDES;
    return rawSlides.map((s) => ({
      badge: s.badge || '',
      title: s.title || '',
      subtitle: s.subtitle || '',
      imageUrl: s.imageUrl || '',
      ctaLabel: s.ctaLabel || '',
      ctaHref: s.ctaHref || '',
    }));
  } catch {
    return DEFAULT_SLIDES;
  }
}

async function getBidsAndProjects() {
  await connection();
  if (!isMongoConfigured()) {
    return {
      bids: DEMO_BIDS.filter((b) => b.status === 'LIVE' || b.status === 'RA_LIVE').slice(0, 4),
      completedProjects: DEFAULT_COMPLETED_PROJECTS,
      mode: 'demo' as const,
    };
  }
  try {
    await connectDB();
    const [bids, cms] = await Promise.all([
      Bid.find({ status: { $in: ['LIVE', 'RA_LIVE'] } })
        .sort({ endDate: 1 })
        .limit(4)
        .lean(),
      SiteContent.findOne({ key: 'homepage' }).lean(),
    ]);

    const mappedBids =
      bids.length > 0
        ? bids.map((b) => ({
            ...b,
            _id: String(b._id),
            startDate: new Date(b.startDate).toISOString(),
            endDate: new Date(b.endDate).toISOString(),
          }))
        : DEMO_BIDS.filter((b) => b.status === 'LIVE' || b.status === 'RA_LIVE').slice(0, 4);

    return {
      bids: mappedBids,
      completedProjects: cms?.completedProjects?.length
        ? cms.completedProjects
        : DEFAULT_COMPLETED_PROJECTS,
      mode: bids.length > 0 ? ('live' as const) : ('demo' as const),
    };
  } catch {
    return {
      bids: DEMO_BIDS.filter((b) => b.status === 'LIVE' || b.status === 'RA_LIVE').slice(0, 4),
      completedProjects: DEFAULT_COMPLETED_PROJECTS,
      mode: 'demo' as const,
    };
  }
}

async function DynamicHeroSlider() {
  const slides = await getHeroSlides();
  return <HeroSlider slides={slides} />;
}

async function DynamicBidsAndProjects() {
  const { bids, completedProjects, mode } = await getBidsAndProjects();

  return (
    <>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#232021]">
              Ongoing Work Orders &amp; Active Tenders
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Live procurement opportunities on NeM (NIMS e-Marketplace)
              {mode === 'demo' && (
                <span className="ml-2 inline-block px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800 rounded">
                  Demo Preview
                </span>
              )}
            </p>
          </div>
          <Link
            href="/bids?status=ONGOING"
            className="text-sm font-semibold text-[#bd171c] hover:underline inline-flex items-center gap-1"
          >
            View All Work Orders <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bids.map((bid) => (
            <div
              key={bid._id}
              className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              {/* Card Header */}
              <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Link
                    href={`/bids/${bid._id}`}
                    className="font-bold text-[#bd171c] hover:underline tracking-tight"
                  >
                    {bid.bidNumber}
                  </Link>
                  <span className="text-slate-300">|</span>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">
                    {bid.bidType}
                  </span>
                </div>
                <BidStatusBadge status={bid.status} />
              </div>

              {/* Card Body */}
              <div className="px-5 py-4 space-y-3 flex-1">
                <Link
                  href={`/bids/${bid._id}`}
                  className="block font-bold text-slate-900 hover:text-[#bd171c] transition text-base leading-snug line-clamp-2"
                >
                  {bid.title}
                </Link>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 pt-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium text-slate-700">{bid.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-slate-600">{bid.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Timer className="w-3.5 h-3.5 text-[#bd171c] shrink-0" />
                    <span>
                      Closes:{' '}
                      <strong className="text-slate-800">
                        {new Date(bid.endDate).toLocaleDateString('en-IN')}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-slate-500">NIMS Hospital, Jaipur</span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Estimated Value
                  </span>
                  <span className="font-extrabold text-sm text-slate-900">
                    ₹{Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <Link
                  href={`/bids/${bid._id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0d2230] hover:bg-[#bd171c] text-white text-xs font-semibold transition"
                >
                  View &amp; Book Bid <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="projects" className="bg-slate-100/80 border-y border-slate-200 py-12 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#232021] flex items-center gap-2">
                <Award className="w-6 h-6 text-[#bd171c]" />
                Completed Projects &amp; Assigned Orders
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Successfully delivered infrastructure, medical equipment &amp; hospital works at NIMS
              </p>
            </div>
            <Link
              href="/projects"
              className="text-sm font-semibold text-[#bd171c] hover:underline inline-flex items-center gap-1"
            >
              View All Completed Projects <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {completedProjects.map((proj, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                      COMPLETED
                    </span>
                    <span className="text-[11px] text-slate-400">{proj.category}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug">{proj.title}</h3>
                  <div className="text-xs text-slate-500">{proj.department}</div>
                </div>
                <div className="pt-3 border-t border-slate-100 text-xs space-y-1">
                  <div className="text-slate-600">
                    Executed by: <strong className="text-slate-900">{proj.vendorName}</strong>
                  </div>
                  <div className="text-[#bd171c] font-extrabold">
                    Project Value: ₹{Number(proj.value || 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function HeroShimmerFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-6 space-y-4">
        <ShimmerBar className="h-6 w-48 rounded-full" />
        <ShimmerBar className="h-10 w-full" />
        <ShimmerBar className="h-10 w-4/5" />
        <ShimmerBar className="h-12 w-full rounded-xl" />
      </div>
      <div className="lg:col-span-6">
        <ShimmerBar className="h-[320px] w-full rounded-3xl" />
      </div>
    </div>
  );
}

function BidsSectionFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <ShimmerBar className="h-8 w-64" />
      <CardListShimmer count={2} />
    </div>
  );
}

const CATEGORY_CARDS = [
  {
    name: 'Medical Equipment',
    iconImg: '/images/cat-medical-equipment.svg?v=3',
    desc: 'MRI, CT, ICU Monitors & Diagnostics',
  },
  {
    name: 'Civil & Building Construction',
    iconImg: '/images/cat-civil-construction.png?v=3',
    desc: 'Hospital Blocks, Wards & Modular OT',
  },
  {
    name: 'MEP, HVAC & Electrical Works',
    iconImg: '/images/cat-mep-electrical.png?v=3',
    desc: 'Chillers, Lifts, MGPS & Solar',
  },
  {
    name: 'Pharmaceuticals & Lab',
    iconImg: '/images/cat-pharma-lab.svg?v=4',
    desc: 'Medicines, Reagents & Analyzers',
  },
];

export default function HomePage() {
  return (
    <div>
      <Suspense fallback={<HeroShimmerFallback />}>
        <DynamicHeroSlider />
      </Suspense>

      <section className="bg-gradient-to-r from-[#0d2230] via-[#132e3f] to-[#0d2230] text-white py-4 border-y border-white/10 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <Link
            href="/bids"
            className="flex items-center gap-2.5 sm:gap-3.5 group bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-[#e5b64a]/60 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl transition-all min-w-0"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md ring-1 ring-white/20 shrink-0 bg-[#1a1819]">
              <img
                src="/images/icon-procurement.png"
                alt="Procurement"
                className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform"
              />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs sm:text-[15px] text-white group-hover:text-[#e5b64a] transition truncate">
                Procurement
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">
                Medical, Civil, Pharma &amp; Supplies
              </div>
            </div>
          </Link>

          <Link
            href="/bids?status=ONGOING"
            className="flex items-center gap-2.5 sm:gap-3.5 group bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-[#e5b64a]/60 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl transition-all min-w-0"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md ring-1 ring-white/20 shrink-0 bg-[#1a1819]">
              <img
                src="/images/icon-tendering.png"
                alt="Tendering"
                className="w-full h-full object-cover scale-125 group-hover:scale-[1.3] transition-transform"
              />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs sm:text-[15px] text-white group-hover:text-[#e5b64a] transition truncate">
                Tendering
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">
                Transparent Two-Envelope e-Tenders
              </div>
            </div>
          </Link>

          <Link
            href="/bids"
            className="flex items-center gap-2.5 sm:gap-3.5 group bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-[#e5b64a]/60 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl transition-all min-w-0"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md ring-1 ring-white/20 shrink-0 bg-[#1a1819]">
              <img
                src="/images/icon-bidding.png"
                alt="Bidding"
                className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform"
              />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs sm:text-[15px] text-white group-hover:text-[#e5b64a] transition truncate">
                Bidding
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">
                Zero-Wait Sealed Bid Submission
              </div>
            </div>
          </Link>

          <Link
            href="/bids?type=BID_TO_RA"
            className="flex items-center gap-2.5 sm:gap-3.5 group bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-[#e5b64a]/60 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl transition-all min-w-0"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md ring-1 ring-white/20 shrink-0 bg-[#1a1819]">
              <img
                src="/images/icon-reverse-auction.png"
                alt="Reverse Auction"
                className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform"
              />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs sm:text-[15px] text-white group-hover:text-[#e5b64a] transition truncate">
                Reverse Auction
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">
                Live L1 Price Discovery &amp; Anti-Sniping
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#232021]">
              Browse Tenders by Category
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select a procurement or construction category to view active NIMS tenders
            </p>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-[#bd171c] hover:underline inline-flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              href={`/bids?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white hover:bg-slate-50/70 rounded-xl border border-slate-200 hover:border-[#bd171c] p-4 shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-4"
            >

              <div className="w-20 h-20 shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src={cat.iconImg}
                  alt={cat.name}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[#232021] group-hover:text-[#bd171c] transition leading-snug">
                  {cat.name}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 line-clamp-2">{cat.desc}</div>
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#bd171c] mt-2">
                  View Tenders <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Suspense fallback={<BidsSectionFallback />}>
        <DynamicBidsAndProjects />
      </Suspense>

      <section
        id="how-it-works"
        className="relative w-full overflow-hidden bg-[#0d2230] text-white py-14 sm:py-16 scroll-mt-20 border-y border-white/10"
      >
        <img
          src="/images/nims-hero-ra.jpg"
          alt="How NeM (NIMS e-Marketplace) Works"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d2230]/95 via-[#0d2230]/85 to-[#0d2230]/95" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#e5b64a] text-[11px] font-bold uppercase tracking-wider">
              Transparent Digital Procurement
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              How NeM (NIMS e-Marketplace) Works
            </h2>
            <p className="text-sm text-slate-300">
              GeM-inspired Two-Envelope tendering &amp; Reverse Auction workflow tailored for NIMS Hospital Jaipur
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white/[0.08] backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-3 hover:border-[#e5b64a]/50 transition">
              <div className="flex items-center justify-between">
                <img
                  src="/images/icon-procurement.png"
                  alt="Vendor Registration"
                  className="w-12 h-12 rounded-xl object-cover shadow-md border border-white/15"
                />
                <span className="w-8 h-8 rounded-full bg-[#bd171c] text-white text-xs font-extrabold flex items-center justify-center">
                  1
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Vendor Registration</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Register with PAN, GSTIN &amp; IFSC bank details. Even while KYC is{' '}
                <em className="text-[#e5b64a]">Pending Verification</em>, vendors can book bids directly.
              </p>
            </div>

            <div className="bg-white/[0.08] backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-3 hover:border-[#e5b64a]/50 transition">
              <div className="flex items-center justify-between">
                <img
                  src="/images/icon-bidding.png"
                  alt="Two-Envelope Sealed Submission"
                  className="w-12 h-12 rounded-xl object-cover shadow-md border border-white/15"
                />
                <span className="w-8 h-8 rounded-full bg-[#0d2230] border border-white/30 text-white text-xs font-extrabold flex items-center justify-center">
                  2
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Two-Envelope Sealed Bid</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Submit technical compliance, work photos &amp; BOQ documents alongside an encrypted
                financial quote (Sq.Ft / Qty / Unit rates).
              </p>
            </div>

            <div className="bg-white/[0.08] backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-3 hover:border-[#e5b64a]/50 transition">
              <div className="flex items-center justify-between">
                <img
                  src="/images/icon-reverse-auction.png"
                  alt="Evaluation, Reverse Auction & Work Order"
                  className="w-12 h-12 rounded-xl object-cover shadow-md border border-white/15"
                />
                <span className="w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center">
                  3
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Evaluation, L1 / RA &amp; Work Order</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Admin verifies KYC, shortlists top 3, conducts Reverse Auction or table discussion, and
                issues the official Work Order PDF.
              </p>
            </div>
          </div>

          <div className="text-center pt-1">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs sm:text-sm font-bold transition shadow-md"
            >
              View Complete Step-by-Step Guide <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Participating Institutions & Hospitals Marquee (Homepage Only) */}
      <section className="bg-white py-10 border-t border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center mb-7">
          <span className="inline-block px-3 py-1 rounded-full bg-red-50 border border-red-100 text-[#bd171c] text-[11px] font-bold uppercase tracking-wider mb-2">
            Participating Campuses &amp; Hospitals
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#232021]">
            Our Participating Hospitals &amp; Medical Institutions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Healthcare &amp; medical campuses procuring transparently through NeM
          </p>
        </div>

        <div className="relative w-full overflow-hidden py-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-white to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-white to-transparent z-10" />

          <div className="animate-marquee">
            {[0, 1].map((trackIdx) => (
              <div key={trackIdx} className="flex shrink-0 items-center gap-16 pr-16">
                {[
                  { src: '/images/partners/partner-1.jpg', alt: 'Dr B.S. Tomar Institute of Medical Sciences & Research' },
                  { src: '/images/partners/partner-3.jpg', alt: 'NIMS Hospital — A Unit of NIMS University' },
                  { src: '/images/partners/partner-5.png', alt: 'Balvir Singh Tomar Institute of Medical Sciences, Research & Hospital' },
                  { src: '/images/partners/partner-4.png', alt: 'Dr B.S. Tomar Institute — Jagatpura, Jaipur' },
                  { src: '/images/partners/partner-2.png', alt: 'BST Institute Emblem' },
                  { src: '/images/partners/partner-6.avif', alt: 'NIMS Group Institution' },
                  { src: '/images/partners/partner-1.jpg', alt: 'Dr B.S. Tomar Institute of Medical Sciences & Research' },
                  { src: '/images/partners/partner-3.jpg', alt: 'NIMS Hospital — A Unit of NIMS University' },
                  { src: '/images/partners/partner-5.png', alt: 'Balvir Singh Tomar Institute of Medical Sciences, Research & Hospital' },
                  { src: '/images/partners/partner-4.png', alt: 'Dr B.S. Tomar Institute — Jagatpura, Jaipur' },
                  { src: '/images/partners/partner-2.png', alt: 'BST Institute Emblem' },
                  { src: '/images/partners/partner-6.avif', alt: 'NIMS Group Institution' },
                ].map((item, idx) => (
                  <img
                    key={`${trackIdx}-${idx}`}
                    src={item.src}
                    alt={item.alt}
                    className="h-12 sm:h-14 w-auto max-w-[240px] object-contain shrink-0 select-none"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
