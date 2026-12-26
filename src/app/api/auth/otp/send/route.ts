import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import OtpToken from '@/models/OtpToken';
import { normalizeIndianPhone, PHONE_REGEX } from '@/lib/validation';
import { sendLoginOtpSms } from '@/lib/sms';

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const { phone } = await req.json();
    const cleanPhone = normalizeIndianPhone(String(phone || ''));

    if (!PHONE_REGEX.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit registered mobile number.' },
        { status: 400 }
      );
    }

    const vendor = await User.findOne({
      role: 'VENDOR',
      phone: { $in: [cleanPhone, `+91${cleanPhone}`, `+91 ${cleanPhone}`, `91${cleanPhone}`, `0${cleanPhone}`] },
    }).lean();

    if (!vendor) {
      return NextResponse.json(
        { error: 'No vendor account found with this mobile number. Please register first.' },
        { status: 404 }
      );
    }

    if (vendor.verificationStatus === 'BLACKLISTED') {
      return NextResponse.json(
        { error: 'This vendor account has been blacklisted by NIMS Admin.' },
        { status: 403 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await OtpToken.deleteMany({ phone: cleanPhone });
    await OtpToken.create({
      phone: cleanPhone,
      userId: String(vendor._id),
      otp,
      expiresAt,
      attempts: 0,
    });

    await sendLoginOtpSms({
      phone: cleanPhone,
      name: vendor.companyName || vendor.name || 'Vendor',
      otp,
      minutes: 5,
    });

    return NextResponse.json({
      ok: true,
      message: `OTP sent to ******${cleanPhone.slice(-4)}. Valid for 5 minutes.`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to send OTP' },
      { status: 500 }
    );
  }
}
