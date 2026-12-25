'use client';

import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, FileUp, Landmark, Loader2, Save, ShieldCheck } from 'lucide-react';
import { KycBadge } from '@/components/StatusBadge';
import { DetailShimmer } from '@/components/Shimmer';

interface KycDocRow {
  _id?: string;
  docName: string;
  fileKey: string;
  fileUrl: string;
  uploadedAt: string;
}

export default function VendorProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('PENDING_VERIFICATION');
  const [verificationNote, setVerificationNote] = useState('');
  const [kycDocs, setKycDocs] = useState<KycDocRow[]>([]);
  const [kycDocName, setKycDocName] = useState('PAN / GST / Experience Certificate');
  const [ifscInfo, setIfscInfo] = useState<{ bank: string; branch: string; city: string; state: string } | null>(null);
  const [ifscLoading, setIfscLoading] = useState(false);
  const [ifscErr, setIfscErr] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    companyName: '',
    pan: '',
    gstin: '',
    phone: '',
    address: '',
    accountHolderName: '',
    bankAccount: '',
    confirmBankAccount: '',
    ifsc: '',
    bankName: '',
    bankBranch: '',
    msmeNumber: '',
  });

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await fetch('/api/vendor/profile');
      const data = await res.json();
      if (data.vendor) {
        const v = data.vendor;
        setForm({
          name: v.name || '',
          email: v.email || '',
          companyName: v.companyName || '',
          pan: v.pan || '',
          gstin: v.gstin || '',
          phone: v.phone || '',
          address: v.address || '',
          accountHolderName: v.accountHolderName || '',
          bankAccount: v.bankAccount || '',
          confirmBankAccount: v.bankAccount || '',
          ifsc: v.ifsc || '',
          bankName: v.bankName || '',
          bankBranch: v.bankBranch || '',
          msmeNumber: v.msmeNumber || '',
        });
        if (v.bankName) {
          setIfscInfo({ bank: v.bankName, branch: v.bankBranch || '', city: '', state: '' });
        }
        setVerificationStatus(v.verificationStatus || 'PENDING_VERIFICATION');
        setVerificationNote(v.verificationNote || '');
        setKycDocs(v.kycDocuments || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setError('');
    if (form.bankAccount || form.ifsc || form.accountHolderName) {
      if (!form.accountHolderName.trim()) {
        setError('Please enter Account Holder Name.');
        return;
      }
      if (!/^[0-9]{9,18}$/.test(form.bankAccount.trim())) {
        setError('Bank Account Number must be 9 to 18 digits.');
        return;
      }
      if (form.bankAccount !== form.confirmBankAccount) {
        setError('Bank Account Number and Confirm Account Number do not match.');
        return;
      }
    }
    setSaving(true);
    try {
      const res = await fetch('/api/vendor/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update profile');
        return;
      }
      setMsg('✓ Profile updated successfully!');
    } finally {
      setSaving(false);
    }
  }

  async function handleKycUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setMsg('');
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'kyc');
      const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const upData = await upRes.json();
      if (!upRes.ok) {
        setError(upData.error || 'Document upload failed');
        return;
      }
      const saveRes = await fetch('/api/vendor/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docName: kycDocName.trim() || file.name,
          fileKey: upData.key,
          fileUrl: upData.s3Url || upData.url,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        setError(saveData.error || 'Failed to save document');
        return;
      }
      setKycDocs(saveData.kycDocuments || []);
      setMsg(`✓ "${kycDocName.trim() || file.name}" uploaded & saved!`);
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return <DetailShimmer />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#232021]">My Vendor Profile &amp; KYC</h1>
            <KycBadge status={verificationStatus} />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Apni company details, bank account, aur KYC documents yahan se update karein.
          </p>
          {verificationNote && (
            <p className="text-xs text-[#bd171c] font-semibold mt-1">
              Admin Remark: {verificationNote}
            </p>
          )}
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-[#bd171c]" />
          Company &amp; Contact Information
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Authorized Signatory Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Firm Name</label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Email</label>
            <input
              type="email"
              disabled
              value={form.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 pt-3 border-t border-slate-100">
          <Landmark className="w-4 h-4 text-[#bd171c]" />
          Tax &amp; Bank Details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">PAN Number</label>
            <input
              type="text"
              required
              value={form.pan}
              onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GSTIN</label>
            <input
              type="text"
              required
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">MSME Udyam No.</label>
            <input
              type="text"
              value={form.msmeNumber}
              onChange={(e) => setForm({ ...form, msmeNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name</label>
            <input
              type="text"
              value={form.accountHolderName}
              onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })}
              placeholder="As per Bank Passbook / Cheque"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Account No. (9–18 digits)</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={18}
              value={form.bankAccount}
              onChange={(e) =>
                setForm({ ...form, bankAccount: e.target.value.replace(/\D/g, '').slice(0, 18) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Account No.</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={18}
              value={form.confirmBankAccount}
              onChange={(e) =>
                setForm({ ...form, confirmBankAccount: e.target.value.replace(/\D/g, '').slice(0, 18) })
              }
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                form.confirmBankAccount && form.confirmBankAccount !== form.bankAccount
                  ? 'border-red-500 bg-red-50/30'
                  : 'border-slate-300'
              }`}
            />
            {form.confirmBankAccount && form.confirmBankAccount !== form.bankAccount && (
              <p className="text-[10px] text-red-600 font-semibold mt-1">Account numbers do not match</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">IFSC Code (Auto-Verify Bank &amp; Branch)</label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={11}
                value={form.ifsc}
                onChange={async (e) => {
                  const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                  setForm((p) => ({ ...p, ifsc: val }));
                  setIfscErr('');
                  if (val.length === 11) {
                    setIfscLoading(true);
                    try {
                      const r = await fetch(`/api/ifsc/${encodeURIComponent(val)}`);
                      const d = await r.json();
                      if (r.ok) {
                        setIfscInfo(d);
                        setForm((p) => ({
                          ...p,
                          ifsc: val,
                          bankName: d.bank || '',
                          bankBranch: [d.branch, d.city, d.state].filter(Boolean).join(', '),
                        }));
                      } else {
                        setIfscInfo(null);
                        setIfscErr(d.error || 'Invalid IFSC');
                      }
                    } finally {
                      setIfscLoading(false);
                    }
                  } else {
                    setIfscInfo(null);
                  }
                }}
                placeholder="SBIN0001234"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase"
              />
              <button
                type="button"
                disabled={ifscLoading || form.ifsc.length !== 11}
                onClick={async () => {
                  setIfscLoading(true);
                  setIfscErr('');
                  try {
                    const r = await fetch(`/api/ifsc/${encodeURIComponent(form.ifsc)}`);
                    const d = await r.json();
                    if (r.ok) {
                      setIfscInfo(d);
                      setForm((p) => ({
                        ...p,
                        bankName: d.bank || '',
                        bankBranch: [d.branch, d.city, d.state].filter(Boolean).join(', '),
                      }));
                    } else {
                      setIfscInfo(null);
                      setIfscErr(d.error || 'Invalid IFSC');
                    }
                  } finally {
                    setIfscLoading(false);
                  }
                }}
                className="px-3.5 py-2.5 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-bold disabled:opacity-50 cursor-pointer shrink-0"
              >
                {ifscLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
              </button>
            </div>
            {ifscErr && <p className="text-[11px] text-red-600 font-semibold mt-1">{ifscErr}</p>}
            {ifscInfo && (
              <div className="mt-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  <strong>{ifscInfo.bank}</strong> — {ifscInfo.branch}
                  {ifscInfo.city ? ` (${ifscInfo.city}, ${ifscInfo.state})` : ''}
                </span>
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#bd171c] hover:bg-[#991115] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving Profile...' : 'Save Profile Changes'}
        </button>
      </form>

      {/* KYC Documents Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="text-base font-bold text-[#232021] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#bd171c]" />
          KYC Documents
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="text"
            value={kycDocName}
            onChange={(e) => setKycDocName(e.target.value)}
            placeholder="Document Name (e.g., GST Certificate, PAN)"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-bold cursor-pointer">
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <FileUp className="w-4 h-4" />
                Upload PDF / Image
              </>
            )}
            <input
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleKycUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        {kycDocs.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {kycDocs.map((doc, idx) => (
              <div
                key={doc._id || idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{doc.docName}</div>
                  <div className="text-[11px] text-slate-500">
                    {new Date(doc.uploadedAt).toLocaleDateString('en-IN')} • Saved
                  </div>
                </div>
                <a
                  href={`/api/files?key=${encodeURIComponent(doc.fileKey)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#232021] hover:bg-[#bd171c] text-white text-xs font-semibold shrink-0 transition"
                >
                  View ↗
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
