'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileText,
  Gavel,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingDown,
  UserPlus,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Vendor Registration & Bank Verification',
    desc: 'Register your firm in 4 simple steps — Personal Info, Company Details, Tax & Live IFSC Bank Verification, and Tender/KYC Document Upload.',
    icon: UserPlus,
    highlight: 'Zero-wait onboarding — bid immediately even while KYC is pending.',
  },
  {
    step: '02',
    title: 'Browse Live Work Orders & Specs',
    desc: 'Explore open NIMS Hospital work orders across Medical Equipment, Civil & Construction, MEP/HVAC, Pharma, and Services. Download official Work Order PDFs.',
    icon: FileText,
    highlight: 'Filter by category, bid type, value, or keyword.',
  },
  {
    step: '03',
    title: 'Submit Sealed Bid (1-Click KYC Reuse)',
    desc: 'Attach your saved Profile KYC documents in 1 click, showcase past work photos/certificates, and submit your encrypted financial quote.',
    icon: Lock,
    highlight: 'Your quoted rate stays sealed & encrypted.',
  },
  {
    step: '04',
    title: 'Technical Review & Qualification',
    desc: 'NIMS Procurement Admin reviews your submitted documents, experience, and compliance, then marks qualified vendors as Technically Qualified.',
    icon: ShieldCheck,
    highlight: 'Transparent qualification with clear evaluation remarks.',
  },
  {
    step: '05',
    title: 'L1 Ranking & Live Reverse Auction',
    desc: 'Qualified bids are ranked from lowest to highest (L1, L2, L3). For RA-enabled work orders, qualified vendors compete live by lowering quotes.',
    icon: TrendingDown,
    highlight: 'Competitor names stay hidden during live Reverse Auction.',
  },
  {
    step: '06',
    title: 'Work Order Assigned & Official PO PDF',
    desc: 'Admin confirms the final approved price and assigns the Work Order. Both Admin and Vendor can immediately download the official Contract / PO PDF.',
    icon: Award,
    highlight: 'Instant digital Work Order & Contract generation.',
  },
];

const CONCEPTS = [
  {
    title: 'What is L1, L2, L3?',
    badge: 'Lowest Price Wins',
    body: 'After technical qualification, financial quotes are ranked from lowest to highest. L1 is the lowest quoted price, L2 is second lowest, and so on. Normally the L1 vendor is assigned the Work Order.',
    icon: Gavel,
  },
  {
    title: 'What is Reverse Auction (RA)?',
    badge: 'Live Price Reduction',
    body: 'Unlike normal auctions where prices go up, in a Reverse Auction technically qualified vendors lower their quoted price in real time to become L1 before the countdown timer ends.',
    icon: Timer,
  },
  {
    title: 'Provisional Bidding (No Waiting)',
    badge: 'Instant Participation',
    body: 'Newly registered vendors do not have to wait for KYC approval to place a bid. Your bid is recorded as Provisional and promoted automatically once NIMS Admin verifies your KYC.',
    icon: Sparkles,
  },
  {
    title: 'EMD & MSME Exemption',
    badge: 'Security & Support',
    body: 'Earnest Money Deposit (EMD) ensures genuine participation and is refundable to non-winning bidders. Registered MSME / Udyam vendors can claim exemption where permitted.',
    icon: FileCheck2,
  },
];

const FAQS = [
  {
    q: 'Can I submit a bid right after registration if my KYC is still pending?',
    a: 'Yes! NeM supports Zero-Wait Provisional Bidding. You can register and submit bids immediately; NIMS Admin will verify your KYC documents before final Work Order assignment.',
  },
  {
    q: 'Do I have to upload PAN, GST, and Bank Proof separately for every bid?',
    a: 'No. Once you upload your documents during Vendor Registration or in My Profile & KYC, you can attach them to any work order in 1 click using "Use All from Profile KYC".',
  },
  {
    q: 'Can other vendors see my quoted price or company name during Reverse Auction?',
    a: 'No. Competitor identities are strictly hidden. Vendors only see the current lowest L1 price and their own rank (e.g. L1, L2).',
  },
  {
    q: 'Where do I download the final Contract / Purchase Order after winning?',
    a: 'Once NIMS Admin assigns the Work Order to you, go to Vendor Portal → Work Orders & Auctions → Assigned tab, and click "Download Contract (PDF)".',
  },
];

export default function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-[#f4f6f9] min-h-screen">
      {/* Hero Banner with NIMS e-Bidding & RA Photo */}
      <section className="relative -mt-px overflow-hidden bg-[#0d2230] text-white border-b-4 border-[#bd171c] min-h-[240px] sm:min-h-[300px] lg:min-h-[330px] flex items-center">
        <img
          src="/images/nims-hero-ra.jpg"
          alt="NIMS e-Marketplace Bidding & Reverse Auction"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d2230]/95 via-[#0d2230]/80 to-[#0d2230]/55" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[#e5b64a] text-xs font-bold border border-white/15">
              <HelpCircle className="w-3.5 h-3.5" />
              NeM • Complete e-Procurement Guide
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              How NIMS e-Marketplace (<span className="text-[#ef4444]">NeM</span>) Works
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              A transparent, GeM-inspired digital tendering &amp; Reverse Auction workflow built for
              NIMS Super Speciality Hospital, Jaipur — from Vendor Registration to Work Order
              Assignment.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs sm:text-sm font-bold transition shadow-sm"
              >
                Vendor Registration <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/bids"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white text-xs sm:text-sm font-semibold transition border border-white/15"
              >
                Browse Live Work Orders
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#e5b64a]">
              Why Vendors Choose NeM
            </div>
            <ul className="space-y-2.5 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Live IFSC Bank &amp; PAN/GST Verification
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                1-Click Profile KYC Document Reuse
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Sealed Quotes &amp; Fair L1 Ranking
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Instant Printable Work Order / PO PDF
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* 6-Step Lifecycle */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#232021]">
              End-to-End 6-Step Procurement Flow
            </h2>
            <p className="text-sm text-slate-600">
              Every work order follows a clear, auditable lifecycle from publication to contract delivery
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-[#bd171c]/40 transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-red-50 text-[#bd171c] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-black text-slate-200">{item.step}</span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#232021]">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.highlight}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Key Concepts Explained */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-[#232021]">
                Key Bidding Concepts Explained Simply
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Everything you need to know before placing your first bid on NeM
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CONCEPTS.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.title}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#232021] text-[#e5b64a] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#232021]">{c.title}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#bd171c]">
                        {c.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{c.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQs */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#232021]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Quick answers for vendors and contractors
            </p>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <span className="text-sm font-bold text-[#232021]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#bd171c]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-[#232021] text-white rounded-3xl p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-xl font-extrabold">Ready to Start Bidding on NeM?</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Complete your Vendor Registration in minutes and participate in live NIMS Hospital work orders.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/bids"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold text-white transition"
            >
              View Work Orders
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-xs sm:text-sm font-bold text-white transition"
            >
              Vendor Registration →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
