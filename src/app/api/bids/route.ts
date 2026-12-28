import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import Bid from '@/models/Bid';
import Submission from '@/models/Submission';
import AuditLog from '@/models/AuditLog';
import { getSession } from '@/lib/auth';
import { DEMO_BIDS } from '@/lib/demo-data';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const searchType = searchParams.get('searchType') || 'contains';
  const status = searchParams.get('status') || 'ALL';
  const subStatus = searchParams.get('subStatus') || 'ALL';
  const bidType = searchParams.get('bidType') || 'ALL';
  const category = searchParams.get('category') || 'ALL';
  const highValue = searchParams.get('highValue') || 'ALL';
  const fromDate = searchParams.get('fromDate') || '';
  const toDate = searchParams.get('toDate') || '';
  const sort = searchParams.get('sort') || 'endDateAsc';

  if (!isMongoConfigured()) {
    let filtered = [...DEMO_BIDS];
    if (q) {
      filtered = filtered.filter((b) => {
        const fields = [b.title, b.bidNumber, b.department, b.category];
        if (searchType === 'exact') {
          return fields.some((f) => f.toLowerCase() === q);
        }
        return fields.some((f) => f.toLowerCase().includes(q));
      });
    }
    if (status && status !== 'ALL') {
      if (status === 'ONGOING') {
        filtered = filtered.filter((b) => b.status === 'LIVE' || b.status === 'RA_LIVE');
      } else if (status === 'BIDRA_STATUS') {
        if (subStatus === 'TECH_EVALUATION') {
          filtered = filtered.filter((b) => b.status === 'TECH_EVALUATION');
        } else if (subStatus === 'FIN_EVALUATION') {
          filtered = filtered.filter((b) => b.status === 'FIN_EVALUATION' || b.status === 'RA_LIVE');
        } else if (subStatus === 'AWARDED') {
          filtered = filtered.filter((b) => b.status === 'AWARDED');
        } else {
          filtered = filtered.filter((b) =>
            ['TECH_EVALUATION', 'FIN_EVALUATION', 'RA_LIVE', 'AWARDED'].includes(b.status)
          );
        }
      } else if (status === 'EVALUATION') {
        filtered = filtered.filter(
          (b) => b.status === 'TECH_EVALUATION' || b.status === 'FIN_EVALUATION' || b.status === 'RA_LIVE'
        );
      } else {
        filtered = filtered.filter((b) => b.status === status);
      }
    }
    if (bidType && bidType !== 'ALL') {
      filtered = filtered.filter((b) =>
        bidType === 'PRODUCT' ? b.bidType === 'NORMAL' || b.bidType === 'PRODUCT' : b.bidType === bidType
      );
    }
    if (category && category !== 'ALL') {
      filtered = filtered.filter((b) => b.category === category);
    }
    if (highValue === 'HIGH') {
      filtered = filtered.filter((b) => Number(b.estimatedValue || 0) >= 20000000);
    }
    if (fromDate) {
      const fromMs = new Date(fromDate).getTime();
      filtered = filtered.filter((b) => new Date(b.endDate).getTime() >= fromMs);
    }
    if (toDate) {
      const toMs = new Date(toDate).getTime() + 86400000;
      filtered = filtered.filter((b) => new Date(b.endDate).getTime() <= toMs);
    }
    filtered.sort((a, b) => {
      if (sort === 'endDateDesc') return new Date(b.endDate).getTime() - new Date(a.endDate).getTime();
      if (sort === 'newest') return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
    });
    return NextResponse.json({ bids: filtered, mode: 'demo' });
  }

  try {
    await connectDB();
    const query: Record<string, unknown> = {};

    if (q) {
      if (searchType === 'exact') {
        query.$or = [
          { title: q },
          { bidNumber: q.toUpperCase() },
          { department: q },
        ];
      } else {
        query.$or = [
          { title: { $regex: q, $options: 'i' } },
          { bidNumber: { $regex: q, $options: 'i' } },
          { department: { $regex: q, $options: 'i' } },
          { category: { $regex: q, $options: 'i' } },
        ];
      }
    }

    if (status && status !== 'ALL') {
      if (status === 'ONGOING') {
        query.status = { $in: ['LIVE', 'RA_LIVE'] };
      } else if (status === 'BIDRA_STATUS') {
        if (subStatus === 'TECH_EVALUATION') {
          query.status = 'TECH_EVALUATION';
        } else if (subStatus === 'FIN_EVALUATION') {
          query.status = { $in: ['FIN_EVALUATION', 'RA_LIVE'] };
        } else if (subStatus === 'AWARDED') {
          query.status = 'AWARDED';
        } else {
          query.status = { $in: ['TECH_EVALUATION', 'FIN_EVALUATION', 'RA_LIVE', 'AWARDED'] };
        }
      } else if (status === 'EVALUATION') {
        query.status = { $in: ['TECH_EVALUATION', 'FIN_EVALUATION', 'RA_LIVE'] };
      } else {
        query.status = status;
      }
    }

    if (bidType && bidType !== 'ALL') {
      query.bidType = bidType === 'PRODUCT' ? { $in: ['PRODUCT', 'NORMAL'] } : bidType;
    }

    if (category && category !== 'ALL') {
      query.category = category;
    }

    if (highValue === 'HIGH') {
      query.estimatedValue = { $gte: 20000000 };
    }

    if (fromDate || toDate) {
      const dateFilter: Record<string, Date> = {};
      if (fromDate) dateFilter.$gte = new Date(fromDate);
      if (toDate) dateFilter.$lte = new Date(new Date(toDate).getTime() + 86400000);
      query.endDate = dateFilter;
    }

    const sortObj: Record<string, 1 | -1> =
      sort === 'endDateDesc'
        ? { endDate: -1 }
        : sort === 'newest'
        ? { createdAt: -1 }
        : { endDate: 1 };

    const bids = await Bid.find(query).sort(sortObj).lean();
    const bidIds = bids.map((b) => String(b._id));
    const session = await getSession();

    const [stats, mySubs] = await Promise.all([
      bidIds.length
        ? Submission.aggregate([
            { $match: { bidId: { $in: bidIds }, status: { $nin: ['TECH_DISQUALIFIED', 'NOT_FIT'] } } },
            {
              $group: {
                _id: '$bidId',
                bidCount: { $sum: 1 },
                lowestBidAmount: {
                  $min: {
                    $cond: [
                      { $gt: ['$raCurrentAmount', 0] },
                      '$raCurrentAmount',
                      '$totalAmount',
                    ],
                  },
                },
              },
            },
          ])
        : Promise.resolve([]),
      session?.role === 'VENDOR' && bidIds.length
        ? Submission.find({ bidId: { $in: bidIds }, vendorId: session.userId })
            .select('bidId totalAmount financialAmount itemQuotes status commercialRemarks')
            .lean()
        : Promise.resolve([]),
    ]);

    const statsMap = new Map<string, { bidCount: number; lowestBidAmount: number }>(
      stats.map((s) => [String(s._id), { bidCount: s.bidCount, lowestBidAmount: s.lowestBidAmount }])
    );
    const mySubMap = new Map(
      mySubs.map((ms) => [
        String(ms.bidId),
        {
          totalAmount: ms.raCurrentAmount ?? ms.totalAmount,
          financialAmount: ms.financialAmount,
          itemQuotes: ms.itemQuotes || [],
          status: ms.status,
          commercialRemarks: ms.commercialRemarks || '',
        },
      ])
    );

    const enrichedBids = bids.map((b) => {
      const st = statsMap.get(String(b._id));
      return {
        ...b,
        bidCount: st?.bidCount || 0,
        lowestBidAmount: st?.lowestBidAmount || null,
        mySubmission: mySubMap.get(String(b._id)) || null,
      };
    });

    return NextResponse.json({ bids: enrichedBids, mode: 'live' });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch bids' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MongoDB is not configured yet. Please set MONGODB_URI in .env.local.' },
      { status: 503 }
    );
  }

  try {
    await connectDB();
    const body = await req.json();

    const count = await Bid.countDocuments();
    const autoBidNumber =
      body.bidNumber?.trim() ||
      `NIMS/${new Date().getFullYear()}/BID/${String(count + 1).padStart(3, '0')}`;

    const bid = await Bid.create({
      bidNumber: autoBidNumber,
      title: body.title,
      category: body.category || 'Medical Equipment',
      department: body.department || 'Central Procurement',
      bidType: body.bidType || 'NORMAL',
      evaluationMethod: body.evaluationMethod || 'L1',
      techWeightage: Number(body.techWeightage ?? 70),
      finWeightage: Number(body.finWeightage ?? 30),
      minTurnoverLakhs: Number(body.minTurnoverLakhs || 0),
      minExperienceYears: Number(body.minExperienceYears || 0),
      bidValidityDays: Number(body.bidValidityDays || 90),
      warrantyMonths: Number(body.warrantyMonths || 12),
      paymentTerms:
        body.paymentTerms ||
        '100% within 30 days after successful delivery, installation & inspection.',
      allowMsmeExemption: body.allowMsmeExemption !== false,
      status: body.status || 'LIVE',
      estimatedValue: Number(body.estimatedValue || 0),
      reservePrice: Number(body.reservePrice || 0),
      emdAmount: Number(body.emdAmount || 0),
      startDate: body.startDate ? new Date(body.startDate) : new Date(),
      endDate: new Date(body.endDate),
      raEnabled: body.bidType === 'BID_TO_RA' || Boolean(body.raEnabled),
      raMinDecrement: Number(body.raMinDecrement || 1000),
      raAutoExtendMinutes: Number(body.raAutoExtendMinutes || 15),
      items: body.items || [],
      consignees: body.consignees || [],
      requiredDocs: body.requiredDocs || ['PAN & GSTIN Certificate', 'OEM / Authorization Letter'],
      tenderDocumentUrl: body.tenderDocumentUrl || '',
      tenderImages: Array.isArray(body.tenderImages) ? body.tenderImages : [],
      customFields: Array.isArray(body.customFields) ? body.customFields : [],
      termsAndConditions:
        body.termsAndConditions ||
        'Standard NIMS Hospital Jaipur Procurement Terms & Conditions apply.',
      createdBy: session.userId,
    });

    await AuditLog.create({
      action: 'BID_CREATED',
      actorId: session.userId,
      actorName: session.name,
      actorRole: 'ADMIN',
      targetType: 'BID',
      targetId: String(bid._id),
      details: `Created ${bid.bidNumber}: ${bid.title} (${bid.bidType})`,
    });

    return NextResponse.json({ bid }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create bid' },
      { status: 500 }
    );
  }
}
