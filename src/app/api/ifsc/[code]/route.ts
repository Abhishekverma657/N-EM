import { NextRequest, NextResponse } from 'next/server';

const IFSC_FORMAT = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const ifsc = String(code || '').toUpperCase().trim();

  if (!IFSC_FORMAT.test(ifsc)) {
    return NextResponse.json(
      { error: 'Invalid IFSC format. Must be 11 characters (e.g. SBIN0001234).' },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(`https://ifsc.razorpay.com/${encodeURIComponent(ifsc)}`, {
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'IFSC code not found. Please check and enter a valid bank IFSC.' },
        { status: 404 }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      valid: true,
      ifsc: data.IFSC || ifsc,
      bank: data.BANK || '',
      branch: data.BRANCH || '',
      address: data.ADDRESS || '',
      city: data.CITY || '',
      district: data.DISTRICT || '',
      state: data.STATE || '',
      micr: data.MICR || '',
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to verify IFSC right now. Please try again.' },
      { status: 502 }
    );
  }
}
