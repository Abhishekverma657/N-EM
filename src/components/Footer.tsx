'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/vendor') ||
    pathname.startsWith('/login') ||
    pathname === '/register' ||
    pathname.endsWith('/document')
  ) {
    return null;
  }

  return (
    <footer className="bg-[#232021] text-slate-300 mt-16 border-t-4 border-[#bd171c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <img
              src="/nims-favicon.png"
              alt="NIMS Hospital"
              className="w-8 h-8 rounded-lg object-contain bg-white p-0.5"
            />
            <span className="tracking-tight flex items-baseline gap-1.5">
              <span>
                <span className="text-2xl font-black text-[#bd171c]">N</span>
                <span className="text-base font-bold text-white mx-[0.5px]">e</span>
                <span className="text-2xl font-black text-[#bd171c]">M</span>
              </span>
              <span className="text-xs font-semibold text-[#e5b64a]">NIMS e-Marketplace</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Official Transparent e-Procurement, Two-Envelope Tendering &amp; Reverse Auction Portal
            (NeM) for NIMS Hospital Jaipur — 2,400+ Bed NABH-Accredited Super Speciality Hospital.
          </p>
          <p className="text-xs text-slate-400 mt-3">
            Jaipur-Delhi Highway (NH-11C), Dr. B.S. Tomar City, Jaipur - 303121, Rajasthan
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/bids" className="hover:text-[#e5b64a] transition">
                Ongoing Tenders
              </Link>
            </li>
            <li>
              <Link href="/bids?status=AWARDED" className="hover:text-[#e5b64a] transition">
                Awarded Results
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-[#e5b64a] transition">
                Vendor Registration
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-[#e5b64a] transition">
                Admin / Vendor Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Procurement Desk</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>Helpline: 0141-2388999</li>
            <li>Vendor Support: procurement@nimshospitals.in</li>
            <li>
              Hospital Portal:{' '}
              <a
                href="https://www.nimshospitals.in"
                target="_blank"
                rel="noreferrer"
                className="text-[#e5b64a] hover:underline"
              >
                nimshospitals.in
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500">
        © 2026 NIMS Hospital Jaipur e-Bidding Portal. Built for transparent hospital procurement.
      </div>
    </footer>
  );
}
