import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  if (isMongoConfigured()) {
    try {
      await connectDB();
      const dbUser = await User.findById(session.userId).select('-passwordHash').lean();
      if (dbUser) {
        return NextResponse.json({
          user: {
            userId: String(dbUser._id),
            email: dbUser.email,
            name: dbUser.name,
            role: dbUser.role,
            companyName: dbUser.companyName,
            verificationStatus: dbUser.verificationStatus,
          },
        });
      }
    } catch {
      // Fallback to JWT claims if DB temporarily unreachable
    }
  }

  return NextResponse.json({ user: session });
}
