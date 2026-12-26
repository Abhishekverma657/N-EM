import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import AuditLog from '@/models/AuditLog';
import { COOKIE_NAME, signSessionToken } from '@/lib/auth';
import { normalizeIndianPhone, validateVendorRegistration } from '@/lib/validation';
import { sendRegistrationEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MongoDB is not configured yet. Please set MONGODB_URI in .env.local.' },
      { status: 503 }
    );
  }

  try {
    await connectDB();
    const body = await req.json();
    const {
      name,
      email,
      password,
      companyName,
      pan,
      gstin,
      phone,
      address,
      accountHolderName,
      bankAccount,
      confirmBankAccount,
      ifsc,
      bankName,
      bankBranch,
      msmeNumber,
      kycDocuments,
    } = body;

    if (!name || !email || !password || !companyName || !pan || !gstin) {
      return NextResponse.json(
        { error: 'Name, email, password, company name, PAN, and GSTIN are required.' },
        { status: 400 }
      );
    }

    const validationErrors = validateVendorRegistration({
      name: String(name),
      email: String(email),
      password: String(password),
      companyName: String(companyName),
      pan: String(pan),
      gstin: String(gstin),
      phone: phone ? String(phone) : '',
      accountHolderName: accountHolderName ? String(accountHolderName) : '',
      bankAccount: bankAccount ? String(bankAccount) : '',
      confirmBankAccount: confirmBankAccount !== undefined ? String(confirmBankAccount) : undefined,
      ifsc: ifsc ? String(ifsc) : '',
      msmeNumber: msmeNumber ? String(msmeNumber) : '',
    });
    const firstError = Object.values(validationErrors)[0];
    if (firstError) {
      return NextResponse.json({ error: firstError, fieldErrors: validationErrors }, { status: 400 });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      role: 'VENDOR',
      companyName: String(companyName).trim(),
      pan: String(pan).toUpperCase().trim(),
      gstin: String(gstin).toUpperCase().trim(),
      phone: phone ? normalizeIndianPhone(String(phone)) : '',
      address: address ? String(address).trim() : '',
      accountHolderName: accountHolderName ? String(accountHolderName).trim() : '',
      bankAccount: bankAccount ? String(bankAccount).replace(/\D/g, '') : '',
      ifsc: ifsc ? String(ifsc).toUpperCase().trim() : '',
      bankName: bankName ? String(bankName).trim() : '',
      bankBranch: bankBranch ? String(bankBranch).trim() : '',
      msmeNumber: msmeNumber ? String(msmeNumber).toUpperCase().trim() : '',
      kycDocuments: Array.isArray(kycDocuments) ? kycDocuments : [],
      verificationStatus: 'PENDING_VERIFICATION',
    });

    await AuditLog.create({
      action: 'VENDOR_REGISTERED',
      actorId: String(user._id),
      actorName: user.companyName || user.name,
      actorRole: 'VENDOR',
      targetType: 'USER',
      targetId: String(user._id),
      details: `Vendor registered with PENDING_VERIFICATION status (provisional bidding enabled).`,
    });

    void sendRegistrationEmail({
      to: user.email,
      name: user.name,
      companyName: user.companyName || user.name,
      pan: user.pan || '',
      gstin: user.gstin || '',
    });

    const sessionUser = {
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      companyName: user.companyName,
      verificationStatus: user.verificationStatus,
    };

    const token = await signSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser }, { status: 201 });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Registration failed' },
      { status: 500 }
    );
  }
}
