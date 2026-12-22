import { NextRequest, NextResponse } from 'next/server';
import { getPresignedFileUrl, isS3Configured } from '@/lib/s3';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required to access documents.' }, { status: 401 });
  }

  if (!isS3Configured()) {
    return NextResponse.json({ error: 'AWS S3 is not configured.' }, { status: 503 });
  }

  const key = new URL(req.url).searchParams.get('key');
  if (!key) {
    return NextResponse.json({ error: 'Missing file key.' }, { status: 400 });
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
