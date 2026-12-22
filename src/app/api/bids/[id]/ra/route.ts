import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Submission from '@/models/Submission';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const bid = await Bid.findById(id).lean();
    if (!bid) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }

    const qualified = await Submission.find({
      bidId: id,
      status: { $in: ['TECH_QUALIFIED', 'AWARDED'] },
    })
      .sort({ raCurrentAmount: 1, totalAmount: 1 })
      .lean();

    const prices = qualified.map((s) => s.raCurrentAmount || s.totalAmount);
    const currentL1 = prices.length > 0 ? Math.min(...prices) : null;

    let myRank: number | null = null;
    let myCurrentPrice: number | null = null;
    let myHistory: { amount: number; timestamp: Date }[] = [];
    let mySubmissionStatus: string | null = null;
    let myInitialAmount: number | null = null;

    if (session.role === 'VENDOR') {
      const mySub = await Submission.findOne({ bidId: id, vendorId: session.userId }).lean();
      if (mySub) {
        mySubmissionStatus = mySub.status;
        myInitialAmount = mySub.totalAmount;
      }
      const idx = qualified.findIndex((s) => s.vendorId === session.userId);
      if (idx !== -1) {
        myRank = idx + 1;
        myCurrentPrice = qualified[idx].raCurrentAmount || qualified[idx].totalAmount;
        myHistory = qualified[idx].raHistory || [];
      }
    }

    return NextResponse.json({
      bidNumber: bid.bidNumber,
      title: bid.title,
      department: bid.department,
      category: bid.category,
      bidType: bid.bidType,
      estimatedValue: bid.estimatedValue,
      emdAmount: bid.emdAmount,
      startDate: bid.startDate,
      endDate: bid.endDate,
      items: bid.items || [],
      status: bid.status,
      raStartDate: bid.raStartDate,
      raEndDate: bid.raEndDate,
      raMinDecrement: bid.raMinDecrement,
      raAutoExtendMinutes: bid.raAutoExtendMinutes,
      currentL1,
      qualifiedCount: qualified.length,
      myRank,
      myCurrentPrice,
      mySubmissionStatus,
      myInitialAmount,
      myHistory,
      // Admin sees full anonymous/company breakdown; Vendors only see L1 & their own rank
      leaderboard:
        session.role === 'ADMIN'
          ? qualified.map((s, i) => ({
              rank: `L${i + 1}`,
              vendorCompany: s.vendorCompany,
              currentAmount: s.raCurrentAmount || s.totalAmount,
            }))
          : [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load RA room' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor authentication required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const bid = await Bid.findById(id);
    if (!bid || bid.status !== 'RA_LIVE') {
      return NextResponse.json({ error: 'Reverse Auction is not currently live.' }, { status: 400 });
    }

    const now = new Date();
    if (bid.raEndDate && now > new Date(bid.raEndDate)) {
      return NextResponse.json({ error: 'Reverse Auction window has ended.' }, { status: 400 });
    }

    const sub = await Submission.findOne({
      bidId: id,
      vendorId: session.userId,
      status: 'TECH_QUALIFIED',
    });
    if (!sub) {
      return NextResponse.json(
        { error: 'Only Technically Qualified vendors can participate in this Reverse Auction.' },
        { status: 403 }
      );
    }

    const { amount } = await req.json();
    const newAmount = Number(amount);
    const qualified = await Submission.find({ bidId: id, status: 'TECH_QUALIFIED' }).lean();
    const currentL1 = Math.min(...qualified.map((s) => s.raCurrentAmount || s.totalAmount));

    if (!newAmount || newAmount <= 0) {
      return NextResponse.json({ error: 'Enter a valid bid amount.' }, { status: 400 });
    }

    if (newAmount > currentL1 - bid.raMinDecrement) {
      return NextResponse.json(
        {
          error: `New RA bid must be at least ₹${bid.raMinDecrement.toLocaleString('en-IN')} lower than current L1 (₹${currentL1.toLocaleString('en-IN')}).`,
        },
        { status: 400 }
      );
    }

    sub.raCurrentAmount = newAmount;
    sub.raHistory.push({ amount: newAmount, timestamp: now });
    await sub.save();

    // Auto-extension check
    let extended = false;
    if (bid.raEndDate) {
      const msLeft = new Date(bid.raEndDate).getTime() - now.getTime();
      const extendWindowMs = (bid.raAutoExtendMinutes || 15) * 60 * 1000;
      if (msLeft > 0 && msLeft <= extendWindowMs) {
        bid.raEndDate = new Date(now.getTime() + extendWindowMs);
        await bid.save();
        extended = true;
      }
    }

    await AuditLog.create({
      action: 'RA_BID_PLACED',
      actorId: session.userId,
      actorName: sub.vendorCompany,
      actorRole: 'VENDOR',
      targetType: 'RA',
      targetId: id,
      details: `Placed RA bid of ₹${newAmount} on ${bid.bidNumber}${extended ? ' (Auto-extended timer)' : ''}`,
    });

    return NextResponse.json({ ok: true, newAmount, extended, raEndDate: bid.raEndDate });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to place RA bid' },
      { status: 500 }
    );
  }
}
