import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import { COOKIE_NAME, signSessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MongoDB is not configured yet. Please set MONGODB_URI in .env.local.' },
      { status: 503 }
    );
  }

  try {
    await connectDB();
    const { email, password, adminOnly } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    if (adminOnly && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin privileges required. Vendors must log in using Mobile OTP.' },
        { status: 403 }
      );
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.verificationStatus === 'BLACKLISTED') {
      return NextResponse.json(
        { error: 'This vendor account has been blacklisted by NIMS Administration.' },
        { status: 403 }
      );
    }

    const sessionUser = {
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      companyName: user.companyName,
      verificationStatus: user.verificationStatus,
    };

    const token = await signSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Login failed' },
      { status: 500 }
    );
  }
}
