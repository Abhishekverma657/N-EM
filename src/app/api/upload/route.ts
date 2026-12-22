import { NextRequest, NextResponse } from 'next/server';
import { getPresignedFileUrl, isS3Configured, uploadFileToS3 } from '@/lib/s3';

const ALLOWED_EXTENSIONS = /\.(pdf|png|jpe?g|webp)$/i;

export async function POST(req: NextRequest) {
  if (!isS3Configured()) {
    return NextResponse.json(
      { error: 'AWS S3 is not configured in environment variables.' },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as 'kyc' | 'bids' | 'general') || 'general';

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be under 10 MB.' }, { status: 400 });
    }

    if (!ALLOWED_EXTENSIONS.test(file.name)) {
      return NextResponse.json(
        { error: 'Only PDF, PNG, JPG, and WEBP files are allowed.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { key, s3Url, proxyUrl } = await uploadFileToS3(
      buffer,
      file.name,
      file.type || 'application/pdf',
      folder
    );
    const previewUrl = await getPresignedFileUrl(key);

    return NextResponse.json({
      ok: true,
      key,
      s3Url,
      url: proxyUrl,
      previewUrl,
      fileName: file.name,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'S3 upload failed' },
      { status: 500 }
    );
  }
}
