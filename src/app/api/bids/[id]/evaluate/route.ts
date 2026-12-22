import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Submission from '@/models/Submission';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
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
    const { submissionId, decision, reason } = await req.json();
    const sub = await Submission.findById(submissionId);
    if (!sub || sub.bidId !== id) {
      return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
    }

    if (decision === 'TECH_DISQUALIFIED' && !reason) {
      return NextResponse.json(
        { error: 'Disqualification reason is mandatory for audit transparency.' },
        { status: 400 }
      );
    }

    sub.status = decision;
    sub.disqualificationReason = decision === 'TECH_DISQUALIFIED' ? reason : undefined;
    await sub.save();

    await AuditLog.create({
      action: 'TECH_EVALUATION_DECISION',
      actorId: session.userId,
      actorName: session.name,
      actorRole: 'ADMIN',
      targetType: 'SUBMISSION',
      targetId: String(sub._id),
      details: `Marked ${sub.vendorCompany} as ${decision}${reason ? ` (Reason: ${reason})` : ''}`,
    });

    return NextResponse.json({ submission: sub });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Evaluation failed' },
      { status: 500 }
    );
  }
}
