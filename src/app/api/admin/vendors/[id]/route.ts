import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import Submission from '@/models/Submission';
import Bid from '@/models/Bid';
import { getSession } from '@/lib/auth';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const vendor = await User.findOne({ _id: id, role: 'VENDOR' })
      .select('-passwordHash')
      .lean();
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found.' }, { status: 404 });
    }

    const submissions = await Submission.find({ vendorId: id }).sort({ createdAt: -1 }).lean();
    const bidIds = submissions.map((s) => s.bidId);
    const bids = await Bid.find({ _id: { $in: bidIds } })
      .select('_id title bidNumber status endDate')
      .lean();
    const bidMap = new Map(bids.map((b) => [String(b._id), b]));

    const enrichedSubmissions = submissions.map((s) => ({
      ...s,
      bid: bidMap.get(s.bidId) || null,
    }));

    return NextResponse.json({ vendor, submissions: enrichedSubmissions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load vendor profile' },
      { status: 500 }
    );
  }
}
