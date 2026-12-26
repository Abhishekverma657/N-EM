import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import OtpToken from '@/models/OtpToken';
import { COOKIE_NAME, signSessionToken } from '@/lib/auth';
import { normalizeIndianPhone, PHONE_REGEX } from '@/lib/validation';

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const { phone, otp } = await req.json();
    const cleanPhone = normalizeIndianPhone(String(phone || ''));
    const cleanOtp = String(otp || '').trim();

    if (!PHONE_REGEX.test(cleanPhone) || !/^\d{6}$/.test(cleanOtp)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number and 6-digit OTP.' },
        { status: 400 }
      );
    }

    const tokenDoc = await OtpToken.findOne({ phone: cleanPhone }).sort({ createdAt: -1 });
    if (!tokenDoc) {
      return NextResponse.json(
        { error: 'OTP expired or not requested. Please request a new OTP.' },
        { status: 400 }
      );
    }

    if (new Date() > new Date(tokenDoc.expiresAt)) {
      await OtpToken.deleteMany({ phone: cleanPhone });
      return NextResponse.json({ error: 'OTP has expired. Please request a new one.' }, { status: 400 });
    }

    if (tokenDoc.attempts >= 5) {
      await OtpToken.deleteMany({ phone: cleanPhone });
      return NextResponse.json(
        { error: 'Too many invalid attempts. Please request a new OTP.' },
        { status: 429 }
      );
    }

    if (tokenDoc.otp !== cleanOtp) {
      tokenDoc.attempts += 1;
      await tokenDoc.save();
      return NextResponse.json({ error: 'Incorrect OTP. Please try again.' }, { status: 401 });
    }

    const user = await User.findById(tokenDoc.userId);
    if (!user || user.role !== 'VENDOR') {
      return NextResponse.json({ error: 'Vendor account not found.' }, { status: 404 });
    }

    await OtpToken.deleteMany({ phone: cleanPhone });

    const sessionUser = {
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      companyName: user.companyName,
      verificationStatus: user.verificationStatus,
    };

    const jwt = await signSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(COOKIE_NAME, jwt, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'OTP verification failed' },
      { status: 500 }
    );
  }
}
