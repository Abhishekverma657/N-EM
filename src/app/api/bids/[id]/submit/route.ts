import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Submission from '@/models/Submission';
import User from '@/models/User';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';
import { sendBidSubmittedEmail } from '@/lib/mailer';

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session || session.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Vendor login required to submit a bid.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const vendor = await User.findById(session.userId);
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor account not found.' }, { status: 404 });
    }
    if (vendor.verificationStatus === 'REJECTED' || vendor.verificationStatus === 'BLACKLISTED') {
      return NextResponse.json(
        { error: `Cannot submit bid: account status is ${vendor.verificationStatus}.` },
        { status: 403 }
      );
    }

    const bid = await Bid.findById(id);
    if (!bid) {
      return NextResponse.json({ error: 'Bid not found.' }, { status: 404 });
    }
    if (bid.status !== 'LIVE' && bid.status !== 'RA_LIVE') {
      return NextResponse.json(
        { error: `Bid is not accepting submissions (current status: ${bid.status}).` },
        { status: 400 }
      );
    }
    if (new Date() > new Date(bid.endDate)) {
      return NextResponse.json({ error: 'Bid submission deadline has passed.' }, { status: 400 });
    }

    const body = await req.json();
    const financialAmount = Number(body.financialAmount);
    const taxPercent = Number(body.taxPercent ?? 0);
    if (!financialAmount || financialAmount <= 0) {
      return NextResponse.json({ error: 'Valid financial bid amount is required.' }, { status: 400 });
    }
    const totalAmount = Math.round(financialAmount * (1 + taxPercent / 100));

    // Pending verification vendors ARE allowed to submit provisionally!
    const isPending = vendor.verificationStatus === 'PENDING_VERIFICATION';
    const submissionStatus = isPending ? 'SUBMITTED_PROVISIONAL' : 'SUBMITTED';

    const existing = await Submission.findOne({ bidId: id, vendorId: String(vendor._id) });
    let submission;
    if (existing) {
      existing.technicalCompliance = body.technicalCompliance || existing.technicalCompliance;
      existing.documents = body.documents || existing.documents;
      existing.workPortfolioSummary = body.workPortfolioSummary || '';
      existing.offeredBrandModel = body.offeredBrandModel || '';
      existing.countryOfOrigin = body.countryOfOrigin || 'India';
      existing.localContentPercent = Number(body.localContentPercent ?? 50);
      existing.deliveryDays = Number(body.deliveryDays ?? 30);
      existing.warrantyMonths = Number(body.warrantyMonths ?? 12);
      existing.bidValidityDays = Number(body.bidValidityDays ?? 90);
      existing.emdPaymentMode = body.emdPaymentMode || 'ONLINE_NEFT_RTGS';
      existing.emdReferenceNo = body.emdReferenceNo || '';
      existing.msmeExemptionClaimed = Boolean(body.msmeExemptionClaimed);
      existing.technicalProposalSummary = body.technicalProposalSummary || '';
      existing.commercialRemarks = body.commercialRemarks || '';
      existing.hsnSacCode = body.hsnSacCode || '';
      existing.discountPercent = Number(body.discountPercent ?? 0);
      existing.freightCharges = Number(body.freightCharges ?? 0);
      existing.portfolioLinks = Array.isArray(body.portfolioLinks) ? body.portfolioLinks : [];
      existing.extraAttachments = Array.isArray(body.extraAttachments) ? body.extraAttachments : [];
      existing.itemQuotes = body.itemQuotes || existing.itemQuotes;
      existing.financialAmount = financialAmount;
      existing.taxPercent = taxPercent;
      existing.totalAmount = totalAmount;
      if (bid.status === 'RA_LIVE' || existing.raCurrentAmount) {
        existing.raCurrentAmount = totalAmount;
        existing.raHistory = existing.raHistory || [];
        existing.raHistory.push({ amount: totalAmount, timestamp: new Date() });
      }
      existing.vendorVerificationAtSubmit = isPending ? 'PENDING_VERIFICATION' : 'VERIFIED';
      existing.status = submissionStatus;
      submission = await existing.save();
    } else {
      submission = await Submission.create({
        bidId: id,
        bidNumber: bid.bidNumber,
        vendorId: String(vendor._id),
        vendorName: vendor.name,
        vendorCompany: vendor.companyName || vendor.name,
        vendorVerificationAtSubmit: isPending ? 'PENDING_VERIFICATION' : 'VERIFIED',
        technicalCompliance: body.technicalCompliance || [],
        documents: body.documents || [],
        workPortfolioSummary: body.workPortfolioSummary || '',
        offeredBrandModel: body.offeredBrandModel || '',
        countryOfOrigin: body.countryOfOrigin || 'India',
        localContentPercent: Number(body.localContentPercent ?? 50),
        deliveryDays: Number(body.deliveryDays ?? 30),
        warrantyMonths: Number(body.warrantyMonths ?? 12),
        bidValidityDays: Number(body.bidValidityDays ?? 90),
        emdPaymentMode: body.emdPaymentMode || 'ONLINE_NEFT_RTGS',
        emdReferenceNo: body.emdReferenceNo || '',
        msmeExemptionClaimed: Boolean(body.msmeExemptionClaimed),
        technicalProposalSummary: body.technicalProposalSummary || '',
        commercialRemarks: body.commercialRemarks || '',
        hsnSacCode: body.hsnSacCode || '',
        discountPercent: Number(body.discountPercent ?? 0),
        freightCharges: Number(body.freightCharges ?? 0),
        portfolioLinks: Array.isArray(body.portfolioLinks) ? body.portfolioLinks : [],
        extraAttachments: Array.isArray(body.extraAttachments) ? body.extraAttachments : [],
        itemQuotes: body.itemQuotes || [],
        financialAmount,
        taxPercent,
        totalAmount,
        status: submissionStatus,
      });
    }

    await AuditLog.create({
      action: existing ? 'BID_RESUBMITTED' : 'BID_SUBMITTED',
      actorId: String(vendor._id),
      actorName: vendor.companyName || vendor.name,
      actorRole: 'VENDOR',
      targetType: 'SUBMISSION',
      targetId: String(submission._id),
      details: `Submitted bid for ${bid.bidNumber} (KYC at submit: ${vendor.verificationStatus})`,
    });

    if (vendor.email) {
      void sendBidSubmittedEmail({
        to: vendor.email,
        name: vendor.name,
        companyName: vendor.companyName || vendor.name,
        bidNumber: bid.bidNumber,
        bidTitle: bid.title,
        totalAmount: submission.totalAmount,
        receiptId: String(submission._id),
        provisional: isPending,
      });
    }

    return NextResponse.json({ submission, provisional: isPending }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Bid submission failed' },
      { status: 500 }
    );
  }
}
