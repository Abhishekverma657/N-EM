import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import User from '@/models/User';
import Bid from '@/models/Bid';
import Submission from '@/models/Submission';
import AuditLog from '@/models/AuditLog';
import { DEMO_BIDS } from '@/lib/demo-data';

export async function POST() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MongoDB is not configured yet. Please set MONGODB_URI in .env.local.' },
      { status: 503 }
    );
  }

  try {
    await connectDB();

    const adminEmail = 'admin@nimshospitals.in';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'NIMS Central Procurement Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash('Admin@123', 10),
        role: 'ADMIN',
        companyName: 'NIMS Hospital Jaipur',
        verificationStatus: 'VERIFIED',
      });
    }

    const vendor1Email = 'vendor@medtechindia.in';
    if (!(await User.findOne({ email: vendor1Email }))) {
      await User.create({
        name: 'Rajesh Sharma',
        email: vendor1Email,
        passwordHash: await bcrypt.hash('Vendor@123', 10),
        role: 'VENDOR',
        companyName: 'MedTech Solutions India Pvt Ltd',
        pan: 'AABCM1234D',
        gstin: '08AABCM1234D1Z5',
        phone: '+91 9829011223',
        address: 'MI Road, Jaipur, Rajasthan',
        verificationStatus: 'VERIFIED',
      });
    }

    const vendor2Email = 'pending@surgicare.in';
    if (!(await User.findOne({ email: vendor2Email }))) {
      await User.create({
        name: 'Ankit Verma',
        email: vendor2Email,
        passwordHash: await bcrypt.hash('Vendor@123', 10),
        role: 'VENDOR',
        companyName: 'SurgiCare Equipments LLP',
        pan: 'AAACS9988K',
        gstin: '08AAACS9988K1Z2',
        phone: '+91 9928044556',
        address: 'Sitapura Industrial Area, Jaipur',
        verificationStatus: 'PENDING_VERIFICATION',
      });
    }

    // Clear old bids, submissions, and audit logs for a clean reset while keeping user accounts
    await Promise.all([
      Bid.deleteMany({}),
      Submission.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    let insertedBids = 0;
    for (const demo of DEMO_BIDS) {
      await Bid.create({
        bidNumber: demo.bidNumber,
        title: demo.title,
        category: demo.category,
        department: demo.department,
        bidType: demo.bidType,
        status: demo.status,
        estimatedValue: demo.estimatedValue,
        emdAmount: demo.emdAmount,
        startDate: new Date(demo.startDate),
        endDate: new Date(demo.endDate),
        raEnabled: demo.raEnabled,
        raMinDecrement: demo.raMinDecrement,
        raAutoExtendMinutes: demo.raAutoExtendMinutes,
        items: demo.items,
        consignees: demo.consignees,
        requiredDocs: demo.requiredDocs,
        tenderImages: demo.tenderImages || [],
        warrantyMonths: demo.warrantyMonths ?? 12,
        bidValidityDays: demo.bidValidityDays ?? 90,
        paymentTerms: demo.paymentTerms || '100% within 30 days after inspection and acceptance.',
        termsAndConditions: demo.termsAndConditions,
        corrigendums: demo.corrigendums.map((c) => ({
          ...c,
          createdAt: new Date(c.createdAt),
        })),
        queries: demo.queries.map((q) => ({
          vendorId: 'seed',
          vendorName: q.vendorName,
          question: q.question,
          reply: q.reply,
          createdAt: new Date(q.createdAt),
        })),
        awardedVendorName: demo.awardedVendorName,
        awardedAmount: demo.awardedAmount,
        createdBy: String(admin._id),
      });
      insertedBids++;
    }

    await AuditLog.create({
      action: 'SYSTEM_SEEDED',
      actorId: String(admin._id),
      actorName: admin.name,
      actorRole: 'ADMIN',
      targetType: 'BID',
      targetId: 'SEED',
      details: `Seeded Admin, Sample Vendors, and ${insertedBids} NIMS sample bids.`,
    });

    return NextResponse.json({
      ok: true,
      insertedBids,
      accounts: {
        admin: 'admin@nimshospitals.in / Admin@123',
        verifiedVendor: 'vendor@medtechindia.in / Vendor@123',
        pendingVendor: 'pending@surgicare.in / Vendor@123',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Seed failed' },
      { status: 500 }
    );
  }
}
