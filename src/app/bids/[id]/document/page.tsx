'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { DetailShimmer } from '@/components/Shimmer';
import PointList from '@/components/PointList';

interface BidDocumentData {
  _id: string;
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  bidType: string;
  evaluationMethod?: string;
  techWeightage?: number;
  finWeightage?: number;
  status: string;
  estimatedValue: number;
  reservePrice?: number;
  emdAmount: number;
  startDate: string;
  endDate: string;
  raEnabled: boolean;
  raMinDecrement: number;
  raAutoExtendMinutes: number;
  minTurnoverLakhs?: number;
  minExperienceYears?: number;
  bidValidityDays?: number;
  warrantyMonths?: number;
  allowMsmeExemption?: boolean;
  paymentTerms?: string;
  items: { name: string; unit: string; quantity: number; specs: string }[];
  consignees: { location: string; address: string; quantity: number; deliveryDays: number }[];
  requiredDocs: string[];
  customFields?: { label: string; fieldType: string; required: boolean }[];
  termsAndConditions: string;
  corrigendums?: { title: string; description: string; createdAt: string }[];
}

export default function BidDocumentPage() {
  const params = useParams<{ id: string }>();
  const [bid, setBid] = useState<BidDocumentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/bids/${params.id}`)
      .then((r) => r.json())
      .then((d) => setBid(d.bid || null))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <DetailShimmer />;

  if (!bid) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-sm text-slate-600 mb-3">Bid Document not found.</p>
        <Link href="/bids" className="text-sm font-semibold text-[#bd171c] hover:underline">
          ← Back to Bid Listing
        </Link>
      </div>
    );
  }

  const totalQty = bid.items?.reduce((acc, i) => acc + Number(i.quantity || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      {/* Top Action Bar (Hidden on Print/PDF) */}
      <div className="max-w-4xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/bids/${bid._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bid Details
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-sm font-bold shadow-sm cursor-pointer transition"
        >
          <Printer className="w-4 h-4" />
          Download / Print Bid Document (PDF)
        </button>
      </div>

      {/* GeM-Style Official A4 Document Sheet */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-300 shadow-md p-8 sm:p-10 text-slate-900 print:border-0 print:shadow-none print:p-4">
        {/* Document Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b-2 border-slate-800">
          <div className="flex items-center gap-3">
            <img
              src="/nims-favicon.png"
              alt="NIMS Hospital"
              className="w-12 h-12 object-contain"
            />
            <div>
              <div className="text-2xl font-extrabold tracking-tight text-[#232021]">
                N<span className="text-[#bd171c]">eM</span>
              </div>
              <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                NIMS e-Marketplace • Jaipur
              </div>
            </div>
          </div>
          <div className="text-right text-xs space-y-1">
            <div>
              <span className="font-semibold">बिड संख्या / Bid Number: </span>
              <span className="font-extrabold text-[#bd171c]">{bid.bidNumber}</span>
            </div>
            <div>
              <span className="font-semibold">दिनांक / Dated: </span>
              <span>{new Date(bid.startDate).toLocaleDateString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="text-center py-3 font-extrabold text-base tracking-wide text-[#232021]">
          बिड दस्तावेज़ / Bid Document
        </div>

        {/* Section 1: Bid Details Table (GeM Format) */}
        <table className="w-full border-collapse border border-slate-800 text-xs mb-6">
          <thead>
            <tr className="bg-slate-100">
              <th colSpan={2} className="border border-slate-800 py-2 px-3 text-center font-bold">
                बिड विवरण / Bid Details
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold w-1/2">
                बिड बंद होने की तारीख/समय / Bid End Date/Time
              </td>
              <td className="border border-slate-800 p-2 font-bold">
                {new Date(bid.endDate).toLocaleString('en-IN')}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                बिड पेशकश वैधता / Bid Offer Validity (From End Date)
              </td>
              <td className="border border-slate-800 p-2">{bid.bidValidityDays || 90} (Days)</td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                संगठन का नाम / Organisation Name
              </td>
              <td className="border border-slate-800 p-2 font-semibold">
                NIMS Hospital Jaipur (2,400+ Bed Super Speciality Hospital)
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                विभाग का नाम / Department Name
              </td>
              <td className="border border-slate-800 p-2">{bid.department}</td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                कार्य / वस्तु श्रेणी / Work / Item Category
              </td>
              <td className="border border-slate-800 p-2">{bid.category}</td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                बिड का प्रकार / Type of Bid
              </td>
              <td className="border border-slate-800 p-2">{bid.bidType}</td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                मूल्यांकन पद्धति / Evaluation Method
              </td>
              <td className="border border-slate-800 p-2">
                {bid.evaluationMethod || 'L1'}
                {bid.evaluationMethod === 'QCBS' &&
                  ` (Tech: ${bid.techWeightage || 70}% / Fin: ${bid.finWeightage || 30}%)`}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                कुल मात्रा / Total Quantity
              </td>
              <td className="border border-slate-800 p-2 font-bold">{totalQty}</td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                अनुमानित बजट / Estimated Bid Value
              </td>
              <td className="border border-slate-800 p-2 font-bold">
                ₹{Number(bid.estimatedValue || 0).toLocaleString('en-IN')}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                ईएमडी राशि / EMD Amount
              </td>
              <td className="border border-slate-800 p-2 font-bold">
                ₹{Number(bid.emdAmount || 0).toLocaleString('en-IN')}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                न्यूनतम औसत वार्षिक टर्नओवर / Minimum Average Annual Turnover
              </td>
              <td className="border border-slate-800 p-2">
                {bid.minTurnoverLakhs ? `₹${bid.minTurnoverLakhs} Lakh(s)` : 'Not Applicable'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                विगत अनुभव के वर्ष / Years of Past Experience Required
              </td>
              <td className="border border-slate-800 p-2">
                {bid.minExperienceYears ? `${bid.minExperienceYears} Year(s)` : 'Not Applicable'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                एमएसएमई छूट / MSE Relaxation for Experience &amp; Turnover
              </td>
              <td className="border border-slate-800 p-2">
                {bid.allowMsmeExemption !== false ? 'Yes' : 'No'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                रिवर्स नीलामी सक्रिय / Bid to RA Enabled
              </td>
              <td className="border border-slate-800 p-2">
                {bid.raEnabled
                  ? `Yes (Min Decrement: ₹${Number(bid.raMinDecrement || 0).toLocaleString('en-IN')}, Auto-Extend: ${bid.raAutoExtendMinutes || 15} mins)`
                  : 'No'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                विक्रेता से मांगे गए दस्तावेज़ / Document Required from Seller
              </td>
              <td className="border border-slate-800 p-2">
                {bid.requiredDocs?.join(', ') || 'PAN, GSTIN, Experience Certificate'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                वारंटी / डीएलपी / Warranty / DLP Period
              </td>
              <td className="border border-slate-800 p-2">{bid.warrantyMonths || 12} Months</td>
            </tr>
            <tr>
              <td className="border border-slate-800 p-2 font-semibold">
                भुगतान शर्तें / Payment Timelines
              </td>
              <td className="border border-slate-800 p-2">
                {bid.paymentTerms || 'Within 30 days of CRAC and inspection.'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Section 2: Items & Technical Specifications */}
        <div className="mb-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#232021] mb-2">
            तकनीकी विशिष्टियाँ / Technical Specifications &amp; BOQ Schedule
          </h2>
          <table className="w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-800 p-2 text-left">S.No.</th>
                <th className="border border-slate-800 p-2 text-left">Item / Work Description</th>
                <th className="border border-slate-800 p-2 text-left">Qty</th>
                <th className="border border-slate-800 p-2 text-left">Unit</th>
                <th className="border border-slate-800 p-2 text-left">Specifications</th>
              </tr>
            </thead>
            <tbody>
              {bid.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-slate-800 p-2 align-top">{idx + 1}</td>
                  <td className="border border-slate-800 p-2 font-semibold align-top">{item.name}</td>
                  <td className="border border-slate-800 p-2 align-top">{item.quantity}</td>
                  <td className="border border-slate-800 p-2 align-top">{item.unit}</td>
                  <td className="border border-slate-800 p-2 align-top">
                    <PointList text={item.specs || 'As per NIMS standard'} className="text-xs text-slate-800" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 3: Consignees */}
        <div className="mb-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#232021] mb-2">
            परेषिती तथा मात्रा / Consignees / Reporting Officer &amp; Delivery
          </h2>
          <table className="w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-800 p-2 text-left">S.No.</th>
                <th className="border border-slate-800 p-2 text-left">Consignee Location</th>
                <th className="border border-slate-800 p-2 text-left">Address</th>
                <th className="border border-slate-800 p-2 text-left">Quantity</th>
                <th className="border border-slate-800 p-2 text-left">Delivery Days</th>
              </tr>
            </thead>
            <tbody>
              {bid.consignees.map((c, idx) => (
                <tr key={idx}>
                  <td className="border border-slate-800 p-2">{idx + 1}</td>
                  <td className="border border-slate-800 p-2 font-semibold">{c.location}</td>
                  <td className="border border-slate-800 p-2">{c.address}</td>
                  <td className="border border-slate-800 p-2">{c.quantity}</td>
                  <td className="border border-slate-800 p-2">{c.deliveryDays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 4: Buyer Added ATC / Terms & Conditions */}
        <div className="border border-slate-800 p-4 text-xs space-y-2 mb-6">
          <h2 className="font-extrabold text-[#232021]">
            क्रेता द्वारा जोड़ी गई बिड की विशेष शर्तें / Buyer Added Bid Specific Terms &amp; Conditions
          </h2>
          <PointList text={bid.termsAndConditions} className="text-xs text-slate-700" />
          {bid.corrigendums && bid.corrigendums.length > 0 && (
            <div className="pt-2 border-t border-slate-200 space-y-1">
              <div className="font-bold">Corrigendums / Amendments:</div>
              {bid.corrigendums.map((cor, i) => (
                <div key={i}>
                  • <strong>{cor.title}:</strong> {cor.description}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-center font-bold text-xs text-slate-600 pt-2 border-t border-slate-300">
          --- धन्यवाद / Thank You ---
        </div>
      </div>
    </div>
  );
}
