import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import SiteContent from '@/models/SiteContent';
import { getSession } from '@/lib/auth';

export const DEFAULT_SLIDES = [
  {
    badge: 'NeM • NIMS e-Marketplace',
    title: 'Transparent Digital Bidding & Reverse Auction Portal',
    subtitle:
      'Procure medical equipment, civil building construction, MEP/HVAC, pharma & hospital services for NIMS 2,400+ Bed Super Speciality Hospital.',
    imageUrl: '/images/nims-hero-campus.svg',
    ctaLabel: 'Browse Live Tenders',
    ctaHref: '/bids?status=ONGOING',
  },
  {
    badge: 'Zero-Wait Vendor Onboarding',
    title: 'Register & Book Bids Even While KYC is Pending',
    subtitle:
      'Submit sealed Two-Envelope bids (Technical + Financial) directly from the website with secure document storage.',
    imageUrl: '/images/nims-procurement-flow.svg',
    ctaLabel: 'Vendor Quick Signup',
    ctaHref: '/register',
  },
  {
    badge: 'Civil, Equipment & Services',
    title: 'End-to-End Hospital Infrastructure & Medical Tendering',
    subtitle:
      'Support for Sq. Ft. construction tenders, BOQ item-wise rates, QCBS evaluation, and live Reverse Auctions.',
    imageUrl: '/images/nims-hero-campus.svg',
    ctaLabel: 'View Awarded Projects',
    ctaHref: '/bids?status=AWARDED',
  },
];

export const DEFAULT_COMPLETED_PROJECTS = [
  {
    title: 'Modular Operation Theatre Complex (12 OTs) Turnkey Construction',
    category: 'Civil & Building Construction',
    department: 'Surgical Block - Phase II',
    vendorName: 'Apex Healthcare Infra Pvt Ltd',
    value: 48500000,
    completedDate: '2026-10-15',
  },
  {
    title: 'Automated 5-Part Hematology & Biochemistry Lab Suite',
    category: 'Pharmaceuticals & Lab',
    department: 'Central Pathology Lab',
    vendorName: 'Apex Diagnostics & Instruments Pvt Ltd',
    value: 2480000,
    completedDate: '2026-11-20',
  },
  {
    title: 'Central HVAC Chiller Plant (1200 TR) & Medical Gas Pipeline',
    category: 'MEP, HVAC & Electrical Works',
    department: 'Engineering & Maintenance',
    vendorName: 'Thermax MedSystems India',
    value: 31200000,
    completedDate: '2026-09-05',
  },
];

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({
      slides: DEFAULT_SLIDES,
      completedProjects: DEFAULT_COMPLETED_PROJECTS,
      mode: 'demo',
    });
  }

  try {
    await connectDB();
    const doc = await SiteContent.findOne({ key: 'homepage' }).lean();
    return NextResponse.json({
      slides: doc?.slides?.length ? doc.slides : DEFAULT_SLIDES,
      completedProjects: doc?.completedProjects?.length
        ? doc.completedProjects
        : DEFAULT_COMPLETED_PROJECTS,
      mode: 'live',
    });
  } catch {
    return NextResponse.json({
      slides: DEFAULT_SLIDES,
      completedProjects: DEFAULT_COMPLETED_PROJECTS,
      mode: 'demo',
    });
  }
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const { slides, completedProjects } = await req.json();
    const updated = await SiteContent.findOneAndUpdate(
      { key: 'homepage' },
      {
        $set: {
          slides: Array.isArray(slides) ? slides : DEFAULT_SLIDES,
          completedProjects: Array.isArray(completedProjects)
            ? completedProjects
            : DEFAULT_COMPLETED_PROJECTS,
        },
      },
      { upsert: true, new: true }
    );
    return NextResponse.json({ content: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update homepage content' },
      { status: 500 }
    );
  }
}
