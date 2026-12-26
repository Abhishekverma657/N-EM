import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import Submission from '@/models/Submission';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';
import { sendKycVerifiedEmail } from '@/lib/mailer';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ vendors: [], mode: 'demo' });
  }

  try {
    await connectDB();
    const vendors = await User.find({ role: 'VENDOR' })
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ vendors, mode: 'live' });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load vendors' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const { vendorId, verificationStatus, verificationNote } = await req.json();
    const vendor = await User.findOne({ _id: vendorId, role: 'VENDOR' });
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found.' }, { status: 404 });
    }

    vendor.verificationStatus = verificationStatus;
    vendor.verificationNote = verificationNote || '';
    await vendor.save();

    // Promote provisional submissions once vendor KYC is verified
    if (verificationStatus === 'VERIFIED') {
      await Submission.updateMany(
        { vendorId: String(vendor._id), status: 'SUBMITTED_PROVISIONAL' },
        { $set: { status: 'SUBMITTED' } }
      );
      void sendKycVerifiedEmail({
        to: vendor.email,
        name: vendor.name,
        companyName: vendor.companyName || vendor.name,
      });
    }

    await AuditLog.create({
      action: 'VENDOR_KYC_UPDATED',
      actorId: session.userId,
      actorName: session.name,
      actorRole: 'ADMIN',
      targetType: 'USER',
      targetId: String(vendor._id),
      details: `Updated ${vendor.companyName || vendor.name} KYC to ${verificationStatus}${verificationNote ? ` (${verificationNote})` : ''}`,
    });

    return NextResponse.json({ vendor });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update vendor' },
      { status: 500 }
    );
  }
}
