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
    return NextResponse.json({ kycDocuments: [] });
  }

  try {
    await connectDB();
    const vendor = await User.findById(session.userId).select('kycDocuments').lean();
    return NextResponse.json({ kycDocuments: vendor?.kycDocuments || [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load KYC documents' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor login required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const { docName, fileKey, fileUrl } = await req.json();
    if (!docName || !fileKey || !fileUrl) {
      return NextResponse.json({ error: 'Document details missing.' }, { status: 400 });
    }

    const vendor = await User.findById(session.userId);
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found.' }, { status: 404 });
    }

    vendor.kycDocuments = vendor.kycDocuments || [];
    vendor.kycDocuments.push({
      docName,
      fileKey,
      fileUrl,
      uploadedAt: new Date(),
    });
    await vendor.save();

    return NextResponse.json({ kycDocuments: vendor.kycDocuments }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save KYC document' },
      { status: 500 }
    );
  }
}
