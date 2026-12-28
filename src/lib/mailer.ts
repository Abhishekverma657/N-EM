import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';

function getTransporter() {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT || 587);
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASSWORD;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function wrapEmailHtml(title: string, bodyHtml: string) {
  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f4f6f9; padding:24px;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0;">
      <div style="background:#0d2230; padding:18px 24px; border-bottom:4px solid #bd171c;">
        <img src="cid:nem-logo" alt="NeM PORTAL — NIMS E-Marketplace" style="height:46px; width:auto; display:block; border:0;" />
        <div style="font-size:11px; color:#cbd5e1; margin-top:6px;">NIMS University Rajasthan • Dr. B. S. Tomar City, Jaipur-Delhi Highway (NH-11C), Jaipur</div>
      </div>
      <div style="padding:24px; color:#1e293b; font-size:14px; line-height:1.6;">
        <h2 style="margin:0 0 12px 0; font-size:18px; color:#232021;">${title}</h2>
        ${bodyHtml}
      </div>
      <div style="background:#f8fafc; padding:14px 24px; border-top:1px solid #e2e8f0; font-size:11px; color:#64748b; text-align:center;">
        Official Notification from NeM PORTAL (NIMS E-Marketplace) • NIMS University Rajasthan, Jaipur
      </div>
    </div>
  </div>`;
}

export async function sendMail({
  to,
  subject,
  title,
  bodyHtml,
}: {
  to: string;
  subject: string;
  title: string;
  bodyHtml: string;
}) {
  try {
    const transporter = getTransporter();
    if (!transporter || !to) return false;
    const from = process.env.MAIL_FROM || 'info@nimshospitals.in';
    const logoPath = path.join(process.cwd(), 'public', 'images', 'nem-logo-dark.png');
    const attachments = fs.existsSync(logoPath)
      ? [{ filename: 'nem-logo-dark.png', path: logoPath, cid: 'nem-logo' }]
      : [];
    await transporter.sendMail({
      from: `"NeM PORTAL — NIMS E-Marketplace" <${from}>`,
      to,
      subject,
      html: wrapEmailHtml(title, bodyHtml),
      attachments,
    });
    return true;
  } catch (err) {
    console.error('Email send error:', err instanceof Error ? err.message : err);
    return false;
  }
}

export async function sendRegistrationEmail({
  to,
  name,
  companyName,
  pan,
  gstin,
}: {
  to: string;
  name: string;
  companyName: string;
  pan: string;
  gstin: string;
}) {
  return sendMail({
    to,
    subject: 'Welcome to NeM — Vendor Registration Successful',
    title: 'Vendor Registration Successful!',
    bodyHtml: `
      <p>Dear <strong>${name}</strong>,</p>
      <p>Your firm <strong>${companyName}</strong> has been successfully registered on <strong>NeM (NIMS e-Marketplace)</strong>.</p>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 16px; margin:16px 0; font-size:13px;">
        <div><strong>PAN:</strong> ${pan}</div>
        <div><strong>GSTIN:</strong> ${gstin}</div>
        <div><strong>KYC Status:</strong> Pending Verification (Provisional Bidding Enabled)</div>
      </div>
      <p>You can immediately browse live Work Orders and submit sealed bids on NeM. Our procurement team will verify your KYC documents shortly.</p>
    `,
  });
}

export async function sendKycVerifiedEmail({
  to,
  name,
  companyName,
}: {
  to: string;
  name: string;
  companyName: string;
}) {
  return sendMail({
    to,
    subject: 'NeM KYC Verified — Your Vendor Account is Approved',
    title: 'KYC Verification Approved!',
    bodyHtml: `
      <p>Dear <strong>${name}</strong>,</p>
      <p>Congratulations! Your vendor profile and KYC documents for <strong>${companyName}</strong> have been verified and approved by NIMS Hospital Jaipur Procurement Admin.</p>
      <p>All your provisional bids have been promoted to verified submissions, and you are eligible for Top-3 shortlisting and final Work Order assignment.</p>
    `,
  });
}

export async function sendBidSubmittedEmail({
  to,
  name,
  companyName,
  bidNumber,
  bidTitle,
  totalAmount,
  receiptId,
  provisional,
}: {
  to: string;
  name: string;
  companyName: string;
  bidNumber: string;
  bidTitle: string;
  totalAmount: number;
  receiptId: string;
  provisional: boolean;
}) {
  return sendMail({
    to,
    subject: `Bid Received: ${bidNumber} — NeM NIMS Hospital`,
    title: 'Bid Booked & Sealed Successfully',
    bodyHtml: `
      <p>Dear <strong>${name}</strong> (${companyName}),</p>
      <p>Your sealed bid for the following Work Order has been recorded on NeM:</p>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 16px; margin:16px 0; font-size:13px;">
        <div><strong>Work Order No:</strong> ${bidNumber}</div>
        <div><strong>Title:</strong> ${bidTitle}</div>
        <div><strong>Total Sealed Quote (incl. GST):</strong> ₹${totalAmount.toLocaleString('en-IN')}</div>
        <div><strong>Receipt ID:</strong> ${receiptId}</div>
        <div><strong>Status:</strong> ${provisional ? 'Provisional (KYC Pending)' : 'Submitted'}</div>
      </div>
      <p>You will receive an email update if your firm is shortlisted in the Top 3 for On-Table Discussion.</p>
    `,
  });
}

export async function sendShortlistedEmail({
  to,
  name,
  companyName,
  bidNumber,
  bidTitle,
  rank,
  quotedAmount,
  discussionNote,
}: {
  to: string;
  name: string;
  companyName: string;
  bidNumber: string;
  bidTitle: string;
  rank?: number;
  quotedAmount: number;
  discussionNote?: string;
}) {
  return sendMail({
    to,
    subject: `Shortlisted for On-Table Discussion: ${bidNumber} — NeM`,
    title: 'Congratulations! You Are Shortlisted (Top 3)',
    bodyHtml: `
      <p>Dear <strong>${name}</strong> (${companyName}),</p>
      <p>Your firm has been <strong>shortlisted in the Top 3</strong> for <strong>On-Table Discussion &amp; Final Approval</strong> for the following NIMS Hospital Work Order:</p>
      <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:12px 16px; margin:16px 0; font-size:13px;">
        <div><strong>Work Order No:</strong> ${bidNumber}</div>
        <div><strong>Title:</strong> ${bidTitle}</div>
        ${rank ? `<div><strong>Shortlist Rank:</strong> L${rank}</div>` : ''}
        <div><strong>Your Quoted Value:</strong> ₹${quotedAmount.toLocaleString('en-IN')}</div>
        ${discussionNote ? `<div style="margin-top:6px;"><strong>Discussion Note:</strong> ${discussionNote}</div>` : ''}
      </div>
      <p>Our Procurement Committee will conduct the On-Table Discussion shortly before assigning the final Work Order.</p>
    `,
  });
}

export async function sendWorkOrderAssignedEmail({
  to,
  name,
  companyName,
  bidNumber,
  bidTitle,
  finalAmount,
  discussionNote,
}: {
  to: string;
  name: string;
  companyName: string;
  bidNumber: string;
  bidTitle: string;
  finalAmount: number;
  discussionNote?: string;
}) {
  return sendMail({
    to,
    subject: `Work Order Assigned: ${bidNumber} — NeM NIMS Hospital`,
    title: 'Work Order Assigned to Your Firm!',
    bodyHtml: `
      <p>Dear <strong>${name}</strong> (${companyName}),</p>
      <p>Following the On-Table Discussion, NIMS Hospital Jaipur has officially <strong>assigned the Work Order</strong> to your firm:</p>
      <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:10px; padding:12px 16px; margin:16px 0; font-size:13px;">
        <div><strong>Work Order No:</strong> ${bidNumber}</div>
        <div><strong>Title:</strong> ${bidTitle}</div>
        <div><strong>Final Approved Value:</strong> ₹${finalAmount.toLocaleString('en-IN')}</div>
        ${discussionNote ? `<div style="margin-top:6px;"><strong>On-Table Approval Remarks:</strong> ${discussionNote}</div>` : ''}
      </div>
      <p>Please log in to your Vendor Portal under <strong>Work Orders &amp; Auctions → Assigned</strong> to download your official Contract / Purchase Order (PO) PDF.</p>
    `,
  });
}
