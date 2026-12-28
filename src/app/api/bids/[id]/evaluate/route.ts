import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Submission from '@/models/Submission';
import User from '@/models/User';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';
import { sendShortlistedEmail } from '@/lib/mailer';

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
    const { submissionId, decision, reason, onTableNotes } = await req.json();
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

    if (decision === 'SHORTLISTED') {
      const existingShortlistedCount = await Submission.countDocuments({
        bidId: id,
        status: 'SHORTLISTED',
        _id: { $ne: sub._id },
      });
      if (existingShortlistedCount >= 3) {
        return NextResponse.json(
          { error: 'Maximum 3 vendors can be shortlisted for On-Table Discussion.' },
          { status: 400 }
        );
      }
      sub.status = 'SHORTLISTED';
      sub.shortlistedRank = existingShortlistedCount + 1;
      sub.shortlistedAt = new Date();
      if (onTableNotes) sub.onTableNotes = String(onTableNotes);
      sub.disqualificationReason = undefined;
      await sub.save();

      const [bid, vendor] = await Promise.all([
        Bid.findById(id).select('bidNumber title').lean(),
        User.findById(sub.vendorId).select('email name companyName').lean(),
      ]);
      if (vendor?.email && bid) {
        void sendShortlistedEmail({
          to: vendor.email,
          name: vendor.name,
          companyName: vendor.companyName || sub.vendorCompany,
          bidNumber: bid.bidNumber,
          bidTitle: bid.title,
          rank: sub.shortlistedRank,
          quotedAmount: sub.raCurrentAmount || sub.totalAmount,
          discussionNote: sub.onTableNotes,
        });
      }
    } else if (decision === 'NOT_FIT') {
      sub.status = 'NOT_FIT';
      sub.shortlistedRank = undefined;
      sub.disqualificationReason = reason || 'Marked Not Fit during On-Table Discussion';
      if (reason) sub.onTableNotes = String(reason);
      await sub.save();
    } else {
      sub.status = decision;
      sub.disqualificationReason = decision === 'TECH_DISQUALIFIED' ? reason : undefined;
      await sub.save();
    }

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
