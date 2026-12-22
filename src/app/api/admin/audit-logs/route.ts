import { NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ logs: [], mode: 'demo' });
  }

  try {
    await connectDB();
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ logs, mode: 'live' });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}
