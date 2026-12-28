'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { toast } from '@/components/Toaster';

const INQUIRY_CATEGORIES = [
  'Tender / Bidding Query',
  'Vendor Registration & KYC',
  'Document / Eligibility Clarification',
  'Payment & EMD Support',
  'Technical / Portal Issue',
  'General Inquiry',
];

export default function ContactUsPage() {
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(INQUIRY_CATEGORIES[0]);
  const [bidNumber, setBidNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          companyName,
          email,
          phone,
          category,
          bidNumber,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to submit inquiry');
        return;
      }
      setTicketNumber(data.ticketNumber);
      toast.success(`Inquiry submitted! Ticket: ${data.ticketNumber}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Consistent Hero Banner */}
      <section className="relative min-h-[240px] sm:min-h-[270px] flex items-center bg-[#0d2230] text-white overflow-hidden border-b border-white/10">
        <img
          src="/images/nims-hero-campus.svg"
          alt="NIMS University Rajasthan"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d2230] via-[#0d2230]/90 to-[#0d2230]/75" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#e5b64a] text-[11px] font-bold uppercase tracking-wider">
              <MessageSquare className="w-3.5 h-3.5" /> NIMS Procurement Helpdesk
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Contact NIMS Procurement &amp; Tender Cell
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              NIMS University Rajasthan | Dr. B. S. Tomar City, Jaipur-Delhi Highway (NH-11C), Jaipur.
              Reach out for tender clarifications, vendor KYC support, or Work Order inquiries.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 Columns: Contact Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-[#232021]">
                  Central Procurement &amp; E-Marketplace Office
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Official support desk for vendors, contractors, and OEMs on NeM Portal.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-[#bd171c] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Campus &amp; Hospital Address</div>
                    <p className="text-slate-600 mt-0.5 leading-relaxed">
                      NIMS University Rajasthan, Dr. B. S. Tomar City,
                      <br />
                      Jaipur-Delhi Highway (NH-11C), Shobha Nagar,
                      <br />
                      Jaipur – 303121, Rajasthan, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-[#bd171c] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Official Procurement Email</div>
                    <a
                      href="mailto:info@nimshospitals.in"
                      className="text-[#bd171c] font-semibold hover:underline block mt-0.5"
                    >
                      info@nimshospitals.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-[#bd171c] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Procurement Helpdesk</div>
                    <p className="text-slate-600 mt-0.5">
                      Toll-Free / Campus Desk: <strong>1800-120-1020</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-[#bd171c] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Office Working Hours</div>
                    <p className="text-slate-600 mt-0.5">
                      Monday – Saturday: 9:30 AM to 6:00 PM IST
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                <Link
                  href="/bids"
                  className="px-3.5 py-2 rounded-xl bg-[#0d2230] hover:bg-[#bd171c] text-white text-xs font-bold transition"
                >
                  Browse Work Orders
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-[#bd171c] text-slate-700 text-xs font-bold transition"
                >
                  Vendor Registration
                </Link>
                <Link
                  href="/how-it-works"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-[#bd171c] text-slate-700 text-xs font-bold transition"
                >
                  How It Works
                </Link>
              </div>
            </div>

            <div className="bg-[#232021] text-white rounded-2xl p-5 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#e5b64a] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="font-bold">Direct Admin Inbox Delivery</div>
                <p className="text-slate-300 leading-relaxed">
                  Every query submitted here goes directly to the NIMS Admin Console &amp; Official Email
                  with your phone number and ticket ID for fast resolution.
                </p>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm">
              {ticketNumber ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#232021]">
                    Query Sent to NIMS Admin Team!
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Thank you <strong>{name}</strong>. Your inquiry has been logged under Ticket{' '}
                    <strong className="text-[#bd171c]">{ticketNumber}</strong>. Our procurement
                    team will contact you on <strong>{phone}</strong> or <strong>{email}</strong>.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTicketNumber(null);
                        setSubject('');
                        setMessage('');
                        setBidNumber('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                    <Link
                      href="/bids"
                      className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Back to Work Orders
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-base font-extrabold text-[#232021] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#bd171c]" />
                      Send a Message / Query to NIMS Admin
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Please provide accurate phone &amp; email details so our team can respond quickly.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rajesh Sharma"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Company / Firm Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. MedTech Solutions Pvt Ltd"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile Number (10 Digits) *
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        pattern="[0-9]{10}"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98XXXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Inquiry Category *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      >
                        {INQUIRY_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Work Order / Bid No. (Optional)
                      </label>
                      <input
                        type="text"
                        value={bidNumber}
                        onChange={(e) => setBidNumber(e.target.value)}
                        placeholder="e.g. NIMS/2026/WO/101"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Brief summary of your question or requirement"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Detailed Message / Query *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your full query, technical clarification, or support request..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#bd171c]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs sm:text-sm font-bold transition shadow-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {submitting ? 'Sending Inquiry...' : 'Submit Inquiry to NIMS Admin'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
