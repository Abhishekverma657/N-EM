import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';

const ALL_CATEGORIES = [
  {
    name: 'Medical Equipment',
    iconImg: '/images/cat-medical-equipment.svg?v=3',
    desc: 'MRI, CT Scan, ICU Monitors, Ventilators & Diagnostic Systems',
  },
  {
    name: 'Civil & Building Construction',
    iconImg: '/images/cat-civil-construction.png?v=3',
    desc: 'Hospital Blocks, Wards, Modular OT & Structural Civil Works',
  },
  {
    name: 'MEP, HVAC & Electrical Works',
    iconImg: '/images/cat-mep-electrical.png?v=3',
    desc: 'Chillers, Lifts, MGPS, Medical Gas Pipelines & Solar Plants',
  },
  {
    name: 'Surgical Consumables',
    iconImg: '/images/cat-surgical-consumables.svg?v=3',
    desc: 'Sutures, Gloves, Implants, Catheters & Sterile Kits',
  },
  {
    name: 'Pharmaceuticals & Lab',
    iconImg: '/images/cat-pharma-lab.svg?v=4',
    desc: 'Medicines, Diagnostic Reagents, Test Kits & Lab Analyzers',
  },
  {
    name: 'IT & Infrastructure',
    iconImg: '/images/cat-it-infrastructure.png?v=3',
    desc: 'HIS Software, Servers, CCTV, Biometrics & Hospital Networking',
  },
  {
    name: 'Hospital Services',
    iconImg: '/images/cat-hospital-services.png?v=3',
    desc: 'Housekeeping, Security, Patient Care & Skilled Manpower',
  },
  {
    name: 'Biomedical Waste & Laundry',
    iconImg: '/images/cat-bmw-laundry.png?v=3',
    desc: 'BMW Disposal, CSSD Linen & Hospital Laundry Management',
  },
  {
    name: 'Catering & Dietary Services',
    iconImg: '/images/cat-catering-dietary.png?v=3',
    desc: 'Patient Dietary Nutrition & Campus Kitchen Operations',
  },
  {
    name: 'Furniture & Hospital Fixtures',
    iconImg: '/images/cat-furniture-fixtures.png?v=3',
    desc: 'Motorized ICU Beds, Fowler Beds, Trolleys & OT Tables',
  },
];

export default function CategoriesPage() {
  return (
    <div className="bg-[#f8fafc] pb-14">
      {/* Full-Width Illustrated Categories Banner */}
      <section className="relative w-full -mt-px overflow-hidden border-b border-slate-200 bg-[#0d2230]">
        <div className="relative min-h-[240px] sm:min-h-[300px] lg:min-h-[330px] flex items-center justify-center">
          {/* Left & Right Full-Bleed Photos */}
          <div className="absolute inset-0 grid grid-cols-1 lg:grid-cols-2">
            <div className="relative h-full overflow-hidden">
              <img
                src="/images/nims-hero-infra.jpg"
                alt="NIMS Hospital Infrastructure"
                className="w-full h-full object-cover object-center"
              />
              <div className="hidden lg:block absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black/20 to-transparent" />
            </div>
            <div className="hidden lg:block relative h-full overflow-hidden">
              <img
                src="/images/nims-hero-marketplace.jpg"
                alt="NIMS Healthcare Marketplace"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/20 to-transparent" />
            </div>
          </div>
          {/* Soft Dark Overlay to tone down background photos */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d2230]/55 via-[#0d2230]/40 to-[#0d2230]/60" />

          {/* Centered Emblem & Badge on Banner */}
          <div className="relative z-10 flex flex-col items-center text-center px-4 py-6">
            <img
              src="/favicon.png"
              alt="NIMS University Emblem"
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-contain mb-3 drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
            />
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#bd171c] text-white text-xs font-bold uppercase tracking-wider shadow-lg border border-white/25">
              <Layers className="w-3.5 h-3.5" /> NeM Procurement Categories
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#232021]">
              All Tender &amp; Work Order Categories
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Select a category below to browse active tenders and submit bids on NeM
            </p>
          </div>
          <Link
            href="/bids"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#bd171c] hover:underline"
          >
            Browse All Work Orders <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ALL_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/bids?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white hover:bg-slate-50/70 rounded-xl border border-slate-200 hover:border-[#bd171c] p-5 shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-4"
            >

              <div className="w-20 h-20 shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src={cat.iconImg}
                  alt={cat.name}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-sm sm:text-base font-extrabold text-[#232021] group-hover:text-[#bd171c] transition leading-snug">
                  {cat.name}
                </h2>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.desc}</p>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#bd171c] mt-2.5">
                  View Active Tenders{' '}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
