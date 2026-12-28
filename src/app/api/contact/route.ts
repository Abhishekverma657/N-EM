import { NextRequest, NextResponse } from 'next/server';
import { connectDB, isMongoConfigured } from '@/lib/mongodb';
import ContactQuery from '@/models/ContactQuery';
import { getSession } from '@/lib/auth';
import { sendMail } from '@/lib/mailer';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ queries: [] });
  }

  try {
    await connectDB();
    const queries = await ContactQuery.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ queries });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load inquiries' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const companyName = String(body.companyName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const category = String(body.category || 'Tender / Bidding Query').trim();
    const bidNumber = String(body.bidNumber || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !phone || !subject || !message) {
      return NextResponse.json(
        { error: 'Name, Email, Mobile Number, Subject and Message are required.' },
        { status: 400 }
      );
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    const ticketNumber = `NIMS-QRY-${Date.now().toString().slice(-6)}`;

    if (isMongoConfigured()) {
      await connectDB();
      await ContactQuery.create({
        ticketNumber,
        name,
        companyName,
        email,
        phone,
        category,
        bidNumber,
        subject,
        message,
        status: 'OPEN',
      });
    }

    const adminTo = process.env.MAIL_FROM || 'info@nimshospitals.in';
    void sendMail({
      to: adminTo,
      subject: `[NeM Contact Inquiry] ${ticketNumber}: ${subject}`,
      title: `New Contact Inquiry (${ticketNumber})`,
      bodyHtml: `
        <p>A new inquiry has been submitted on the <strong>NeM — NIMS E-Marketplace</strong> Contact Us page:</p>
        <table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px;">
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Ticket No.</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${ticketNumber}</td></tr>
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Name</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${name}</td></tr>
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Company / Firm</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${companyName || '—'}</td></tr>
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Mobile Number</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${phone}</td></tr>
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Email</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${email}</td></tr>
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Category</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${category}</td></tr>
          <tr><td style="padding:6px 10px; border:1px solid #e2e8f0; font-weight:700;">Work Order / Bid No.</td><td style="padding:6px 10px; border:1px solid #e2e8f0;">${bidNumber || '—'}</td></tr>
        </table>
        <div style="background:#f8fafc; padding:12px; border-radius:8px; border:1px solid #e2e8f0; margin-top:10px;">
          <strong>Subject:</strong> ${subject}<br/><br/>
          <strong>Message:</strong><br/>${message.replace(/\n/g, '<br/>')}
        </div>
      `,
    });

    void sendMail({
      to: email,
      subject: `We received your inquiry (${ticketNumber}) — NIMS E-Marketplace`,
      title: `Inquiry Received — ${ticketNumber}`,
      bodyHtml: `
        <p>Dear <strong>${name}</strong>,</p>
        <p>Thank you for contacting <strong>NIMS University Rajasthan Procurement &amp; E-Marketplace Helpdesk</strong>.</p>
        <p>Your inquiry regarding <strong>${subject}</strong> has been logged under Ticket <strong>${ticketNumber}</strong>. Our procurement admin team will reach out to you shortly on <strong>${phone}</strong> or <strong>${email}</strong>.</p>
      `,
    });

    return NextResponse.json({ ok: true, ticketNumber }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit inquiry' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MongoDB not configured.' }, { status: 503 });
  }

  try {
    await connectDB();
    const { id, status } = await req.json();
    const query = await ContactQuery.findById(id);
    if (!query) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }

    if (status) query.status = status;
    await query.save();

    return NextResponse.json({ query });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update inquiry' },
      { status: 500 }
    );
  }
}
