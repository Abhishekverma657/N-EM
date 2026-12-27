import { NextRequest, NextResponse } from 'next/server';
import { getPresignedFileUrl, isS3Configured } from '@/lib/s3';
import { getSession } from '@/lib/auth';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';

export async function GET(req: NextRequest) {
  if (!isS3Configured()) {
    return NextResponse.json({ error: 'AWS S3 is not configured.' }, { status: 503 });
  }

  const key = new URL(req.url).searchParams.get('key');
  if (!key) {
    return NextResponse.json({ error: 'Missing file key.' }, { status: 400 });
  }

  const session = await getSession();
  if (!session) {
    // Allow unauthenticated download only if this key is an official public Work Order / BOQ attachment
    let isPublicTenderDoc = false;
    if (isMongoConfigured()) {
      await connectDB();
      const encoded = encodeURIComponent(key);
      const exists = await Bid.exists({
        $or: [
          { tenderDocumentUrl: `/api/files?key=${encoded}` },
          { tenderDocumentUrl: `/api/files?key=${key}` },
          { tenderImages: `/api/files?key=${encoded}` },
          { tenderImages: `/api/files?key=${key}` },
        ],
      });
      isPublicTenderDoc = Boolean(exists);
    }
    if (!isPublicTenderDoc) {
      return NextResponse.json(
        { error: 'Authentication required to access documents.' },
        { status: 401 }
      );
    }
  }

  try {
    const signedUrl = await getPresignedFileUrl(key);
    return NextResponse.redirect(signedUrl);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not generate download URL' },
      { status: 500 }
    );
  }
}
