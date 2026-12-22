import { NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';

export async function GET() {
  const configured = isMongoConfigured();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      connected: false,
      mode: 'demo',
      message: 'MONGODB_URI is using placeholder. Update .env.local with your real MongoDB URI.',
    });
  }

  try {
    await connectDB();
    return NextResponse.json({
      configured: true,
      connected: true,
      mode: 'live',
      message: 'Connected to MongoDB',
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        connected: false,
        mode: 'error',
        message: err instanceof Error ? err.message : 'MongoDB connection failed',
      },
      { status: 500 }
    );
  }
}
