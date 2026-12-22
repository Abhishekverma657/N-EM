import { NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Submission from '@/models/Submission';
import Bid from '@/models/Bid';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor login required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ submissions: [], mode: 'demo' });
  }

  try {
    await connectDB();
    const submissions = await Submission.find({ vendorId: session.userId })
      .sort({ createdAt: -1 })
      .lean();
    const bidIds = submissions.map((s) => s.bidId);
    const bids = await Bid.find({ _id: { $in: bidIds } })
      .select('_id title bidNumber status endDate bidType raEnabled')
      .lean();
    const bidMap = new Map(bids.map((b) => [String(b._id), b]));

    const enriched = submissions.map((s) => ({
      ...s,
      bid: bidMap.get(s.bidId) || null,
    }));
    return NextResponse.json({ submissions: enriched, mode: 'live' });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load submissions' },
      { status: 500 }
    );
  }
}
