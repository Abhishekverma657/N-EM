import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const region = process.env.AWS_REGION || 'ap-south-1';
const bucket = process.env.AWS_S3_BUCKET || '';
const baseFolder = process.env.AWS_S3_FOLDER || 'nims-e-bid';

export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_S3_BUCKET
  );
}

function getS3Client(): S3Client {
  return new S3Client({
    region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
  });
}

export async function uploadFileToS3(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  subfolder: 'kyc' | 'bids' | 'general' = 'general'
): Promise<{ key: string; s3Url: string; proxyUrl: string }> {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `${baseFolder}/${subfolder}/${Date.now()}-${safeName}`;

  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType || 'application/octet-stream',
    })
  );

  return {
    key,
    s3Url: `https://${bucket}.s3.${region}.amazonaws.com/${key}`,
    proxyUrl: `/api/files?key=${encodeURIComponent(key)}`,
  };
}

export async function getPresignedFileUrl(key: string): Promise<string> {
  const client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });
  return getSignedUrl(client, command, { expiresIn: 3600 });
}
