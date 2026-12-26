'use client';

import { useEffect, useState } from 'react';
import { Award, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export function ConfirmActionModal({
  open,
  title,
  description,
  confirmLabel,
  tone = 'primary',
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'primary' | 'emerald' | 'amber';
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  const btnClass =
    tone === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
      : tone === 'amber'
        ? 'bg-amber-500 hover:bg-amber-600 text-[#232021]'
        : 'bg-[#bd171c] hover:bg-[#991115] text-white';

  return (
    <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#232021] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-[#e5b64a]" />
            </div>
            <h3 className="text-sm font-extrabold">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-5 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-sm ${btnClass}`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AwardContractModal({
  open,
  vendorCompany,
  bidNumber,
  quotedAmount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  vendorCompany: string;
  bidNumber: string;
  quotedAmount: number;
  onClose: () => void;
  onConfirm: (finalAmount: number, onTableNotes?: string) => void;
}) {
  const [amount, setAmount] = useState(String(quotedAmount || ''));
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setAmount(String(quotedAmount || ''));
    setNotes('');
  }, [quotedAmount, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#232021] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#bd171c] flex items-center justify-center">
              <Award className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">Confirm Work Order Assignment</h3>
              <p className="text-[11px] text-slate-300">{bidNumber}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = Number(amount);
            if (!val || val <= 0) return;
            onConfirm(val, notes.trim() || undefined);
          }}
          className="p-5 space-y-4"
        >
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="text-slate-500">Selected Vendor (L1 / Approved)</div>
            <div className="text-sm font-extrabold text-[#232021]">{vendorCompany}</div>
            <div className="text-slate-600 pt-0.5">
              Vendor Quoted Price:{' '}
              <strong className="text-slate-900">₹{quotedAmount.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Final Approved / Negotiated Price (₹) *
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#bd171c] focus:outline-none focus:ring-2 focus:ring-[#bd171c]/30 focus:border-[#bd171c]"
            />
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              Keep the vendor&apos;s quoted price as-is, or enter a lower mutually negotiated price before assigning this Work Order.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              On-Table Discussion / Approval Remarks (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Approved after on-table negotiation with L1-L3 committee."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#bd171c]/30"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-xs font-bold cursor-pointer shadow-sm"
            >
              <Award className="w-3.5 h-3.5" />
              Confirm &amp; Assign Work Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ReasonModal({
  open,
  title,
  description,
  confirmLabel,
  placeholder,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  placeholder: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#232021] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-extrabold">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason.trim()) return;
            onConfirm(reason.trim());
          }}
          className="p-5 space-y-4"
        >
          <p className="text-xs text-slate-600">{description}</p>
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
          />
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
