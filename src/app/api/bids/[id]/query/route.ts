import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor login required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const bid = await Bid.findById(id);
    if (!bid) {
      return NextResponse.json({ error: 'Bid not found.' }, { status: 404 });
    }
    const { question } = await req.json();
    if (!question || String(question).trim().length < 5) {
      return NextResponse.json({ error: 'Please enter a valid pre-bid question.' }, { status: 400 });
    }

    bid.queries.push({
      vendorId: session.userId,
      vendorName: session.companyName || session.name,
      question: String(question).trim(),
      createdAt: new Date(),
    });
    await bid.save();
    return NextResponse.json({ bid }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to post query' },
      { status: 500 }
    );
  }
}
