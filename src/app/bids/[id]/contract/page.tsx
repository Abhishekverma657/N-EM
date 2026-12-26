'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Award, Printer } from 'lucide-react';
import { DetailShimmer } from '@/components/Shimmer';
import PointList from '@/components/PointList';

interface ContractData {
  bid: {
    _id: string;
    bidNumber: string;
    title: string;
    category: string;
    department: string;
    bidType: string;
    status: string;
    paymentTerms?: string;
    warrantyMonths?: number;
    termsAndConditions: string;
    items: { name: string; unit: string; quantity: number; specs: string }[];
    consignees: { location: string; address: string; quantity: number; deliveryDays: number }[];
  };
  awardedContract: {
    submissionId: string;
    contractNo: string;
    awardedAt: string;
    finalAmount: number;
    financialAmount?: number;
    taxPercent?: number;
    offeredBrandModel?: string;
    deliveryDays?: number;
    warrantyMonths?: number;
    commercialRemarks?: string;
    itemQuotes?: { itemName: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[];
    vendor: {
      name: string;
      companyName?: string;
      email?: string;
      phone?: string;
      address?: string;
      pan?: string;
      gstin?: string;
      msmeNumber?: string;
    };
  } | null;
}

export default function ContractDocumentPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ContractData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/bids/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.bid) setData({ bid: d.bid, awardedContract: d.awardedContract || null });
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <DetailShimmer />;

  if (!data || data.bid.status !== 'AWARDED' || !data.awardedContract) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-3">
        <p className="text-sm text-slate-600">
          Contract / Purchase Order is only generated after a tender is officially Awarded.
        </p>
        <Link href={`/bids/${params.id}`} className="text-sm font-semibold text-[#bd171c] hover:underline">
          ← Back to Tender Details
        </Link>
      </div>
    );
  }

  const { bid, awardedContract: c } = data;

  return (
    <div className="bg-slate-100 min-h-screen py-6 print:bg-white print:py-0">
      {/* Top Print Controls */}
      <div className="max-w-4xl mx-auto px-4 mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/bids/${params.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#bd171c]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Tender
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print / Save Contract PDF
        </button>
      </div>

      {/* Official A4 Contract Document */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-300 shadow-md p-8 sm:p-10 space-y-6 print:border-0 print:shadow-none print:p-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-[#232021] pb-4 gap-4">
          <div className="flex items-center gap-3">
            <img src="/nims-favicon.png" alt="NIMS Hospital" className="w-12 h-12 object-contain" />
            <div>
              <div className="text-lg font-extrabold text-[#232021] tracking-tight">
                N<span className="text-[#bd171c]">eM</span> — NIMS e-Marketplace
              </div>
              <div className="text-xs font-semibold text-slate-600">
                NIMS Super Speciality Hospital, Jaipur (NH-11C)
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
              <Award className="w-3.5 h-3.5" />
              CONTRACT / PURCHASE ORDER
            </div>
            <div className="text-xs font-bold text-slate-800 mt-1.5">
              Contract No: {c.contractNo}
            </div>
            <div className="text-[11px] text-slate-500">
              Award Date: {new Date(c.awardedAt).toLocaleDateString('en-IN')}
            </div>
          </div>
        </div>

        {/* Tender & Buyer / Seller Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Buyer / Procuring Entity
            </div>
            <div className="text-sm font-extrabold text-[#232021]">
              NIMS Super Speciality Hospital
            </div>
            <div className="text-slate-600">Department: {bid.department}</div>
            <div className="text-slate-600">Jaipur-Delhi Highway (NH-11C), Shobha Nagar, Jaipur - 303121</div>
            <div className="text-slate-600">Tender Ref: <strong>{bid.bidNumber}</strong> ({bid.bidType.replace(/_/g, ' ')})</div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Awarded Seller / Contractor
            </div>
            <div className="text-sm font-extrabold text-[#232021]">
              {c.vendor.companyName || c.vendor.name}
            </div>
            <div className="text-slate-600">Authorized Signatory: {c.vendor.name}</div>
            <div className="text-slate-600">
              PAN: <strong>{c.vendor.pan || '—'}</strong> • GSTIN: <strong>{c.vendor.gstin || '—'}</strong>
            </div>
            {c.vendor.msmeNumber && (
              <div className="text-slate-600">MSME Udyam: {c.vendor.msmeNumber}</div>
            )}
            <div className="text-slate-600">
              {c.vendor.email || ''} {c.vendor.phone ? `• ${c.vendor.phone}` : ''}
            </div>
            {c.vendor.address && <div className="text-slate-600">{c.vendor.address}</div>}
          </div>
        </div>

        {/* Contract Title & Summary */}
        <div className="p-4 rounded-lg border border-slate-200 space-y-2 text-xs">
          <div className="text-sm font-extrabold text-[#232021]">{bid.title}</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <span className="text-slate-500 block">Category</span>
              <strong>{bid.category}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Offered Brand / Model</span>
              <strong>{c.offeredBrandModel || 'As per Approved Tender'}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Delivery Timeline</span>
              <strong>{c.deliveryDays ?? bid.consignees?.[0]?.deliveryDays ?? 30} Days</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Warranty / DLP</span>
              <strong>{c.warrantyMonths ?? bid.warrantyMonths ?? 12} Months</strong>
            </div>
          </div>
        </div>

        {/* Schedule of Items & Approved Financial Value */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            Schedule of Items &amp; Approved Contract Value
          </div>
          <table className="w-full text-left text-xs border border-slate-300">
            <thead className="bg-slate-100 text-slate-700 uppercase">
              <tr>
                <th className="px-3 py-2 border-b border-slate-300">#</th>
                <th className="px-3 py-2 border-b border-slate-300">Item / Scope Description</th>
                <th className="px-3 py-2 border-b border-slate-300">Qty &amp; Unit</th>
                <th className="px-3 py-2 border-b border-slate-300 text-right">Approved Rate / Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bid.items.map((item, idx) => {
                const quote = c.itemQuotes?.find((iq) => iq.itemName === item.name);
                return (
                  <tr key={idx}>
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <PointList text={item.specs} className="text-[11px] text-slate-500 mt-1" />
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                      {quote && quote.lineTotal > 0
                        ? `₹${quote.lineTotal.toLocaleString('en-IN')} (@ ₹${quote.unitRate.toLocaleString('en-IN')}/${item.unit})`
                        : 'Included in Lump-Sum'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-emerald-50 font-extrabold text-sm">
              <tr>
                <td colSpan={3} className="px-3 py-3 text-right text-[#232021] border-t-2 border-slate-300">
                  Final Approved Contract Value (incl. GST {c.taxPercent ?? 18}%):
                </td>
                <td className="px-3 py-3 text-right text-[#bd171c] border-t-2 border-slate-300">
                  ₹{c.finalAmount.toLocaleString('en-IN')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Consignee & Payment Terms */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg border border-slate-200 space-y-1">
            <div className="font-bold text-slate-800">Consignee / Delivery Location</div>
            {(bid.consignees || []).map((con, idx) => (
              <div key={idx} className="text-slate-600">
                <strong>{con.location}</strong> — {con.address} (Qty: {con.quantity})
              </div>
            ))}
          </div>
          <div className="p-4 rounded-lg border border-slate-200 space-y-1">
            <div className="font-bold text-slate-800">Payment &amp; Commercial Terms</div>
            <div className="text-slate-600">{bid.paymentTerms || 'As per NIMS Hospital standard PO terms.'}</div>
            {c.commercialRemarks && (
              <div className="text-slate-600 pt-1">Seller Note: {c.commercialRemarks}</div>
            )}
          </div>
        </div>

        {/* General Terms */}
        <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-4 space-y-1.5">
          <div className="font-bold text-slate-800">General Contract Conditions:</div>
          <PointList text={bid.termsAndConditions} className="text-[11px] text-slate-600" />
        </div>

        {/* Footer Signature / Electronic Stamp */}
        <div className="pt-6 border-t border-slate-200 flex items-end justify-between text-xs">
          <div className="text-slate-500">
            <div>System-generated Contract / Purchase Order via NeM (NIMS e-Marketplace).</div>
            <div>Submission Ref: {c.submissionId}</div>
          </div>
          <div className="text-right">
            <div className="font-extrabold text-[#232021]">Procurement Authority</div>
            <div className="text-slate-600">NIMS Super Speciality Hospital, Jaipur</div>
          </div>
        </div>
      </div>
    </div>
  );
}
