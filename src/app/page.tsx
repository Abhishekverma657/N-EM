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
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-[#bd171c] bg-red-50 px-2.5 py-1 rounded-md">
                    {bid.bidNumber}
                  </span>
                  <BidStatusBadge status={bid.status} />
                </div>
                <h3 className="font-bold text-slate-900 text-base leading-snug mb-2">
                  {bid.title}
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400">Department:</span> {bid.department}
                  </div>
                  <div>
                    <span className="text-slate-400">Category:</span> {bid.category}
                  </div>
                  <div>
                    <span className="text-slate-400">Type:</span>{' '}
                    <span className="font-semibold text-slate-800">{bid.bidType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">End Date:</span>{' '}
                    <span className="font-semibold text-slate-800">
                      {new Date(bid.endDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs text-slate-500">
                  Est. Value:{' '}
                  <span className="font-bold text-slate-900">
                    ₹{Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <Link
                  href={`/bids/${bid._id}`}
                  className="px-4 py-2 rounded-lg bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-semibold transition"
                >
                  View &amp; Book Bid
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
  { name: 'Medical Equipment', icon: Stethoscope, desc: 'MRI, CT, ICU Monitors & Diagnostics' },
  { name: 'Civil & Building Construction', icon: Building2, desc: 'Hospital Blocks, Wards & Modular OT' },
  { name: 'MEP, HVAC & Electrical Works', icon: Wrench, desc: 'Chillers, Lifts, MGPS & Solar' },
  { name: 'Surgical Consumables', icon: Syringe, desc: 'Sutures, Gloves, Implants & Kits' },
  { name: 'Pharmaceuticals & Lab', icon: FlaskConical, desc: 'Medicines, Reagents & Analyzers' },
  { name: 'IT & Infrastructure', icon: Cpu, desc: 'HIS Software, CCTV & Networking' },
  { name: 'Hospital Services', icon: HeartHandshake, desc: 'Housekeeping, Security & Manpower' },
  { name: 'Biomedical Waste & Laundry', icon: Trash2, desc: 'BMW Disposal & Linen Management' },
  { name: 'Catering & Dietary Services', icon: Utensils, desc: 'Patient & Campus Kitchen Services' },
  { name: 'Furniture & Hospital Fixtures', icon: Sofa, desc: 'ICU Beds, Trolleys & OT Tables' },
];

export default function HomePage() {
  return (
    <div>
      <Suspense fallback={<HeroShimmerFallback />}>
        <DynamicHeroSlider />
      </Suspense>

      <section className="bg-[#232021] text-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 rounded-xl bg-[#bd171c]/20 text-[#e5b64a]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm">Sealed Two-Envelope</div>
              <div className="text-xs text-slate-400">Financials hidden till Tech Eval</div>
            </div>
          </div>
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 rounded-xl bg-[#bd171c]/20 text-[#e5b64a]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm">Zero-Wait Bidding</div>
              <div className="text-xs text-slate-400">Bid while KYC is Pending</div>
            </div>
          </div>
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 rounded-xl bg-[#bd171c]/20 text-[#e5b64a]">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm">Live Reverse Auction</div>
              <div className="text-xs text-slate-400">Auto-extension anti-sniping</div>
            </div>
          </div>
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 rounded-xl bg-[#bd171c]/20 text-[#e5b64a]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm">All Work Categories</div>
              <div className="text-xs text-slate-400">Sq.Ft, BOQ, Equipment, Services</div>
            </div>
          </div>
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
            href="/bids"
            className="text-sm font-semibold text-[#bd171c] hover:underline inline-flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                href={`/bids?category=${encodeURIComponent(cat.name)}`}
                className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-[#bd171c] hover:shadow-md transition flex flex-col justify-between gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 text-[#bd171c] group-hover:bg-[#bd171c] group-hover:text-white flex items-center justify-center transition">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-[#bd171c] transition leading-snug">
                    {cat.name}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 line-clamp-2">{cat.desc}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <Suspense fallback={<BidsSectionFallback />}>
        <DynamicBidsAndProjects />
      </Suspense>

      <section id="how-it-works" className="bg-white py-14 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src="/images/nims-procurement-flow.svg"
              alt="NeM Two-Envelope and Reverse Auction Workflow"
              className="w-full h-auto rounded-2xl shadow-md border border-slate-200"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#232021]">
              How NeM (NIMS e-Marketplace) Works
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              GeM-inspired transparent procurement tailored for NIMS Hospital Jaipur:
            </p>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#bd171c] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <strong>Instant Vendor Onboarding:</strong> Register with PAN &amp; GSTIN. Even
                  while KYC is <em>Pending Verification</em>, vendors can book bids on the website.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#232021] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <strong>Two-Envelope Sealed Submission:</strong> Technical compliance (Sq.Ft /
                  Qty / BOQ) + Encrypted Financial Quote.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <strong>Admin KYC Check, L1 / QCBS / RA &amp; Award:</strong> Admin verifies KYC,
                  evaluates bids, decides final approved price, and awards the contract.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
