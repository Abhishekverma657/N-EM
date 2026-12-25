import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor login required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const vendor = await User.findById(session.userId).select('-passwordHash').lean();
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found.' }, { status: 404 });
    }
    return NextResponse.json({ vendor });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load profile' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor login required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const vendor = await User.findById(session.userId);
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found.' }, { status: 404 });
    }

    if (body.name) vendor.name = String(body.name).trim();
    if (body.companyName) vendor.companyName = String(body.companyName).trim();
    if (body.phone !== undefined) vendor.phone = String(body.phone).trim();
    if (body.pan) vendor.pan = String(body.pan).toUpperCase().trim();
    if (body.gstin) vendor.gstin = String(body.gstin).toUpperCase().trim();
    if (body.address !== undefined) vendor.address = String(body.address).trim();
    if (body.accountHolderName !== undefined) vendor.accountHolderName = String(body.accountHolderName).trim();
    if (body.bankAccount !== undefined) vendor.bankAccount = String(body.bankAccount).replace(/\D/g, '');
    if (body.ifsc !== undefined) vendor.ifsc = String(body.ifsc).toUpperCase().trim();
    if (body.bankName !== undefined) vendor.bankName = String(body.bankName).trim();
    if (body.bankBranch !== undefined) vendor.bankBranch = String(body.bankBranch).trim();
    if (body.msmeNumber !== undefined) vendor.msmeNumber = String(body.msmeNumber).trim();

    await vendor.save();
    const safeVendor = vendor.toObject();
    delete (safeVendor as { passwordHash?: string }).passwordHash;
    return NextResponse.json({ vendor: safeVendor });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update profile' },
      { status: 500 }
    );
  }
}
