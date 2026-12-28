import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Submission from '@/models/Submission';
import User from '@/models/User';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';
import { DEMO_BIDS } from '@/lib/demo-data';
import { sendShortlistedEmail, sendWorkOrderAssignedEmail } from '@/lib/mailer';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();

  if (!isMongoConfigured()) {
    const demoBid = DEMO_BIDS.find((b) => b._id === id || b.bidNumber === id);
    if (!demoBid) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }
    return NextResponse.json({
      bid: demoBid,
      submissionsCount: 3,
      lowestBidAmount: demoBid.estimatedValue ? Math.round(demoBid.estimatedValue * 0.92) : null,
      mySubmission: null,
      submissions: [],
      mode: 'demo',
    });
  }

  try {
    await connectDB();
    const bid = await Bid.findById(id).lean();
    if (!bid) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }

    const submissionsCount = await Submission.countDocuments({ bidId: id });
    const activePriceSubs = await Submission.find({
      bidId: id,
      status: { $nin: ['TECH_DISQUALIFIED', 'NOT_FIT'] },
    })
      .select('totalAmount raCurrentAmount')
      .lean();
    let lowestBidAmount: number | null = null;
    for (const ps of activePriceSubs) {
      const amt = ps.raCurrentAmount ?? ps.totalAmount;
      if (typeof amt === 'number' && amt > 0) {
        if (lowestBidAmount === null || amt < lowestBidAmount) {
          lowestBidAmount = amt;
        }
      }
    }

    let mySubmission = null;
    let submissions: unknown[] = [];

    if (session?.role === 'VENDOR') {
      mySubmission = await Submission.findOne({ bidId: id, vendorId: session.userId }).lean();
    }

    if (session?.role === 'ADMIN') {
      const rawSubs = await Submission.find({ bidId: id }).sort({ createdAt: 1 }).lean();
      const vendorIds = rawSubs.map((s) => s.vendorId);
      const vendors = await User.find({ _id: { $in: vendorIds } })
        .select('_id email phone address verificationStatus pan gstin kycDocuments')
        .lean();
      const vendorMap = new Map(vendors.map((v) => [String(v._id), v]));

      submissions = rawSubs.map((s) => {
        const vendorInfo = vendorMap.get(s.vendorId);
        return {
          ...s,
          currentVendorVerification: vendorInfo?.verificationStatus || s.vendorVerificationAtSubmit,
          vendorEmail: vendorInfo?.email,
          vendorPhone: vendorInfo?.phone,
          vendorAddress: vendorInfo?.address,
          vendorPan: vendorInfo?.pan,
          vendorGstin: vendorInfo?.gstin,
          vendorKycDocs: vendorInfo?.kycDocuments || [],
          financialAmount: s.financialAmount,
          totalAmount: s.totalAmount,
        };
      });
    }

    let awardedContract = null;
    if (bid.status === 'AWARDED') {
      const wonSub = await Submission.findOne({ bidId: id, status: 'AWARDED' }).lean();
      if (wonSub) {
        const wonVendor = await User.findById(wonSub.vendorId)
          .select('name companyName email phone address pan gstin msmeNumber')
          .lean();
        awardedContract = {
          submissionId: String(wonSub._id),
          contractNo: `NeM/PO/${bid.bidNumber}`,
          awardedAt: wonSub.updatedAt || bid.updatedAt,
          finalAmount: bid.awardedAmount || wonSub.raCurrentAmount || wonSub.totalAmount,
          financialAmount: wonSub.financialAmount,
          taxPercent: wonSub.taxPercent,
          offeredBrandModel: wonSub.offeredBrandModel,
          deliveryDays: wonSub.deliveryDays,
          warrantyMonths: wonSub.warrantyMonths,
          commercialRemarks: wonSub.commercialRemarks,
          itemQuotes: wonSub.itemQuotes || [],
          vendor: wonVendor || {
            name: wonSub.vendorName,
            companyName: wonSub.vendorCompany,
          },
        };
      }
    }

    return NextResponse.json({
      bid,
      submissionsCount,
      lowestBidAmount,
      mySubmission,
      submissions,
      awardedContract,
      mode: 'live',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch bid' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const bid = await Bid.findById(id);
    if (!bid) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'ADD_CORRIGENDUM') {
      const prevEnd = bid.endDate;
      const newEnd = body.newEndDate ? new Date(body.newEndDate) : undefined;
      bid.corrigendums.push({
        title: body.title,
        description: body.description,
        previousEndDate: prevEnd,
        newEndDate: newEnd,
        createdAt: new Date(),
      });
      if (newEnd) {
        bid.endDate = newEnd;
      }
      await bid.save();
      await AuditLog.create({
        action: 'CORRIGENDUM_PUBLISHED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Published corrigendum: ${body.title}`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'REPLY_QUERY') {
      const q = bid.queries.find((item) => String(item._id) === String(body.queryId));
      if (!q) {
        return NextResponse.json({ error: 'Query not found' }, { status: 404 });
      }
      q.reply = body.reply;
      q.repliedAt = new Date();
      await bid.save();
      return NextResponse.json({ bid });
    }

    if (action === 'START_TECH_EVAL') {
      bid.status = 'TECH_EVALUATION';
      await bid.save();
      await AuditLog.create({
        action: 'TECH_EVAL_STARTED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Opened Technical Envelopes for ${bid.bidNumber}`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'OPEN_FINANCIAL') {
      const qualifiedCount = await Submission.countDocuments({
        bidId: id,
        status: 'TECH_QUALIFIED',
      });
      if (qualifiedCount === 0) {
        return NextResponse.json(
          { error: 'At least 1 Technically Qualified vendor is required to open Financial Bids.' },
          { status: 400 }
        );
      }
      bid.status = 'FIN_EVALUATION';
      await bid.save();
      await AuditLog.create({
        action: 'FINANCIAL_OPENED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Opened Financial Envelopes for ${bid.bidNumber} (${qualifiedCount} qualified vendors)`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'START_RA') {
      const qualifiedSubs = await Submission.find({
        bidId: id,
        status: { $in: ['TECH_QUALIFIED', 'SHORTLISTED'] },
      });
      if (qualifiedSubs.length < 2) {
        return NextResponse.json(
          { error: 'Reverse Auction requires at least 2 Technically Qualified vendors.' },
          { status: 400 }
        );
      }
      const durationHours = Number(body.durationHours || 2);
      const now = new Date();
      bid.status = 'RA_LIVE';
      bid.raEnabled = true;
      bid.raStartDate = now;
      bid.raEndDate = new Date(now.getTime() + durationHours * 60 * 60 * 1000);
      await bid.save();

      for (const sub of qualifiedSubs) {
        if (!sub.raCurrentAmount) {
          sub.raCurrentAmount = sub.totalAmount;
          sub.raHistory.push({ amount: sub.totalAmount, timestamp: now });
          await sub.save();
        }
      }

      await AuditLog.create({
        action: 'RA_STARTED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'RA',
        targetId: id,
        details: `Started Reverse Auction for ${bid.bidNumber} (${durationHours}h window)`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'SHORTLIST_TOP_3') {
      const candidates = await Submission.find({
        bidId: id,
        status: { $in: ['SUBMITTED', 'SUBMITTED_PROVISIONAL', 'TECH_QUALIFIED', 'SHORTLISTED'] },
      }).lean();

      if (candidates.length === 0) {
        return NextResponse.json(
          { error: 'No eligible vendor submissions found to shortlist.' },
          { status: 400 }
        );
      }

      const sorted = [...candidates].sort((a, b) => {
        const pa = a.raCurrentAmount ?? a.totalAmount ?? Number.MAX_SAFE_INTEGER;
        const pb = b.raCurrentAmount ?? b.totalAmount ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
      const top3 = sorted.slice(0, 3);
      const discussionNote = body.discussionNote ? String(body.discussionNote) : '';
      const now = new Date();

      const vendorIds = top3.map((s) => s.vendorId);
      const vendors = await User.find({ _id: { $in: vendorIds } })
        .select('_id email name companyName')
        .lean();
      const vendorMap = new Map(vendors.map((v) => [String(v._id), v]));

      for (let i = 0; i < top3.length; i++) {
        const s = top3[i];
        await Submission.updateOne(
          { _id: s._id },
          {
            $set: {
              status: 'SHORTLISTED',
              shortlistedRank: i + 1,
              shortlistedAt: now,
              ...(discussionNote ? { onTableNotes: discussionNote } : {}),
            },
          }
        );
        const v = vendorMap.get(s.vendorId);
        if (v?.email) {
          void sendShortlistedEmail({
            to: v.email,
            name: v.name,
            companyName: v.companyName || s.vendorCompany,
            bidNumber: bid.bidNumber,
            bidTitle: bid.title,
            rank: i + 1,
            quotedAmount: s.raCurrentAmount || s.totalAmount,
            discussionNote,
          });
        }
      }

      if (bid.status === 'LIVE' || bid.status === 'TECH_EVALUATION') {
        bid.status = 'FIN_EVALUATION';
        await bid.save();
      }

      await AuditLog.create({
        action: 'TOP_3_SHORTLISTED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Shortlisted Top ${top3.length} vendors for On-Table Discussion on ${bid.bidNumber}`,
      });
      return NextResponse.json({ bid, shortlistedCount: top3.length });
    }

    if (action === 'AWARD_BID') {
      const sub = await Submission.findById(body.submissionId);
      if (!sub || sub.bidId !== id) {
        return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
      }
      const vendor = await User.findById(sub.vendorId);
      if (!vendor || vendor.verificationStatus !== 'VERIFIED') {
        return NextResponse.json(
          {
            error:
              'Vendor KYC must be VERIFIED before assigning the Work Order. Please verify this vendor first.',
          },
          { status: 400 }
        );
      }

      const finalAmount = body.customAwardAmount
        ? Number(body.customAwardAmount)
        : sub.raCurrentAmount || sub.totalAmount;
      sub.status = 'AWARDED';
      if (body.onTableNotes) sub.onTableNotes = String(body.onTableNotes);
      await sub.save();

      bid.status = 'AWARDED';
      bid.awardedSubmissionId = String(sub._id);
      bid.awardedVendorId = String(vendor._id);
      bid.awardedVendorName = vendor.companyName || vendor.name;
      bid.awardedAmount = finalAmount;
      bid.awardedAt = new Date();
      await bid.save();

      await AuditLog.create({
        action: 'BID_AWARDED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Assigned Work Order ${bid.bidNumber} to ${bid.awardedVendorName} for ₹${finalAmount}`,
      });

      if (vendor.email) {
        void sendWorkOrderAssignedEmail({
          to: vendor.email,
          name: vendor.name,
          companyName: vendor.companyName || vendor.name,
          bidNumber: bid.bidNumber,
          bidTitle: bid.title,
          finalAmount,
          discussionNote: sub.onTableNotes,
        });
      }

      return NextResponse.json({ bid });
    }

    if (action === 'UPDATE_PRICING_AND_STATUS') {
      if (body.estimatedValue !== undefined) bid.estimatedValue = Number(body.estimatedValue);
      if (body.reservePrice !== undefined) bid.reservePrice = Number(body.reservePrice);
      if (body.emdAmount !== undefined) bid.emdAmount = Number(body.emdAmount);
      if (body.status) bid.status = body.status;
      if (body.endDate) bid.endDate = new Date(body.endDate);
      await bid.save();
      await AuditLog.create({
        action: 'BID_ADMIN_UPDATED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Updated ${bid.bidNumber} — Status: ${bid.status}, Est: ₹${bid.estimatedValue}, Reserve: ₹${bid.reservePrice || 0}`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'FULL_EDIT') {
      const fields = [
        'title',
        'category',
        'department',
        'bidType',
        'evaluationMethod',
        'techWeightage',
        'finWeightage',
        'minTurnoverLakhs',
        'minExperienceYears',
        'bidValidityDays',
        'warrantyMonths',
        'allowMsmeExemption',
        'paymentTerms',
        'estimatedValue',
        'reservePrice',
        'emdAmount',
        'raEnabled',
        'raMinDecrement',
        'raAutoExtendMinutes',
        'items',
        'consignees',
        'requiredDocs',
        'customFields',
        'tenderDocumentUrl',
        'tenderImages',
        'termsAndConditions',
        'status',
      ] as const;

      for (const f of fields) {
        if (body[f] !== undefined) {
          (bid as unknown as Record<string, unknown>)[f] = body[f];
        }
      }
      if (Array.isArray(body.tenderImages)) {
        bid.tenderImages = body.tenderImages;
        bid.markModified('tenderImages');
      }
      if (body.endDate) bid.endDate = new Date(body.endDate);
      await bid.save();

      await AuditLog.create({
        action: 'BID_EDITED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Edited full details of ${bid.bidNumber}: ${bid.title}`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'REOPEN_BIDDING') {
      if (bid.status === 'AWARDED') {
        return NextResponse.json(
          { error: 'Cannot re-open an already awarded Work Order.' },
          { status: 400 }
        );
      }
      bid.status = 'LIVE';
      if (body.endDate) {
        bid.endDate = new Date(body.endDate);
      } else if (new Date(bid.endDate) <= new Date()) {
        // Extend deadline by 7 days automatically if previous deadline had passed
        bid.endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      }
      await bid.save();
      await AuditLog.create({
        action: 'BID_REOPENED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Re-enabled / Re-opened bidding for ${bid.bidNumber} (End Date: ${bid.endDate.toISOString()})`,
      });
      return NextResponse.json({ bid });
    }

    if (action === 'CANCEL_BID') {
      if (!body.reason) {
        return NextResponse.json({ error: 'Cancellation reason is mandatory.' }, { status: 400 });
      }
      bid.status = 'CANCELLED';
      bid.cancellationReason = body.reason;
      await bid.save();
      await AuditLog.create({
        action: 'BID_CANCELLED',
        actorId: session.userId,
        actorName: session.name,
        actorRole: 'ADMIN',
        targetType: 'BID',
        targetId: id,
        details: `Cancelled ${bid.bidNumber}: ${body.reason}`,
      });
      return NextResponse.json({ bid });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Update failed' },
      { status: 500 }
    );
  }
}
