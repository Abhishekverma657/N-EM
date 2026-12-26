'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Gavel,
  HelpCircle,
  Home,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';

interface NavUser {
  userId: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'VENDOR';
  companyName?: string;
  verificationStatus: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function handleLogout() {
    setMenuOpen(false);
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/vendor') ||
    pathname.startsWith('/login') ||
    pathname === '/register' ||
    pathname.endsWith('/document') ||
    pathname.endsWith('/contract')
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      {/* Top NIMS Hospital Bar */}
      <div className="bg-[#232021] text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="text-[#e5b64a] font-semibold">NIMS Hospital Jaipur</span>
            <span className="text-slate-400 hidden sm:inline">|</span>
            <span className="text-slate-300 hidden sm:inline">
              Jaipur-Delhi Highway (NH-11C) • 2,400+ Bed Super Speciality Hospital
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://www.nimshospitals.in"
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:text-[#e5b64a] transition"
            >
              Main Hospital Website ↗
            </a>
            <span className="text-slate-400 hidden sm:inline">|</span>
            <span className="text-emerald-400 font-medium hidden sm:inline">
              24x7 Procurement Helpdesk
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <img
            src="/nims-favicon.png"
            alt="NIMS Hospital"
            className="h-10 w-10 rounded-xl object-contain"
          />
          <div className="leading-none">
            <div className="flex items-baseline tracking-tight">
              <span className="text-[26px] font-black text-[#bd171c] leading-none">N</span>
              <span className="text-[19px] font-bold text-[#232021] mx-[1px]">e</span>
              <span className="text-[26px] font-black text-[#bd171c] leading-none">M</span>
            </div>
            <div className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mt-0.5">
              NIMS e-Marketplace
            </div>
          </div>
        </Link>

        {/* Desktop Center Nav */}
        <nav className="hidden lg:flex items-center gap-5 text-[13px] font-semibold text-slate-700">
          <Link
            href="/"
            className={`hover:text-[#bd171c] transition flex items-center gap-1.5 ${
              pathname === '/' ? 'text-[#bd171c] font-bold' : ''
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen(!catOpen)}
              className="flex items-center gap-1 hover:text-[#bd171c] transition cursor-pointer py-2"
            >
              <Layers className="w-3.5 h-3.5" />
              Categories
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full pt-1 w-64 z-50">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xl py-2 overflow-hidden">
                  {[
                    'Medical Equipment',
                    'Civil & Building Construction',
                    'MEP, HVAC & Electrical Works',
                    'Pharmaceuticals & Lab',
                    'Surgical Consumables',
                    'IT & Infrastructure',
                    'Hospital Services',
                  ].map((cat) => (
                    <Link
                      key={cat}
                      href={`/bids?category=${encodeURIComponent(cat)}`}
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-[#bd171c]"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/bids"
            className={`hover:text-[#bd171c] transition flex items-center gap-1.5 ${
              pathname === '/bids' ? 'text-[#bd171c] font-bold' : ''
            }`}
          >
            <Gavel className="w-3.5 h-3.5" />
            Work Orders
          </Link>

          <Link
            href="/projects"
            className={`hover:text-[#bd171c] transition flex items-center gap-1.5 ${
              pathname === '/projects' ? 'text-[#bd171c] font-bold' : ''
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-[#bd171c]" />
            Completed Projects
          </Link>

          <Link
            href="/how-it-works"
            className={`hover:text-[#bd171c] transition flex items-center gap-1 ${
              pathname === '/how-it-works' ? 'text-[#bd171c] font-bold' : ''
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            How It Works
          </Link>
        </nav>

        {/* Auth Actions & Hover User Dropdown */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <div
              className="relative"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-[#bd171c]/50 transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-[#bd171c] text-white flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-bold text-slate-900 max-w-[140px] truncate">
                    {user.companyName || user.name}
                  </div>
                  <div className="text-[10px]">
                    {user.role === 'ADMIN' ? (
                      <span className="text-[#bd171c] font-bold">Super Admin</span>
                    ) : user.verificationStatus === 'VERIFIED' ? (
                      <span className="text-emerald-600 font-bold">KYC Verified</span>
                    ) : (
                      <span className="text-amber-600 font-bold">KYC Pending</span>
                    )}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full pt-1.5 w-60 z-50">
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xl py-2 overflow-hidden">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                    </div>

                    {user.role === 'VENDOR' ? (
                      <div className="py-1">
                        <Link
                          href="/vendor"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-[#bd171c]"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#bd171c]" />
                          Dashboard
                        </Link>
                      </div>
                    ) : (
                      <div className="py-1">
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-[#bd171c]"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#bd171c]" />
                          Dashboard
                        </Link>
                      </div>
                    )}

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-[#232021] border border-slate-300 hover:bg-slate-50 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#bd171c] hover:bg-[#991115] transition shadow-sm"
              >
                Vendor Registration
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 text-sm">
          <Link href="/" onClick={() => setMobileOpen(false)} className="block py-1.5 font-medium">
            Home
          </Link>
          <Link href="/bids" onClick={() => setMobileOpen(false)} className="block py-1.5 font-medium">
            Work Orders
          </Link>
          <Link href="/projects" onClick={() => setMobileOpen(false)} className="block py-1.5 font-medium">
            Completed Projects
          </Link>
          <Link href="/how-it-works" onClick={() => setMobileOpen(false)} className="block py-1.5 font-medium">
            How It Works
          </Link>
          {user?.role === 'VENDOR' && (
            <>
              <Link
                href="/vendor"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 font-semibold text-[#bd171c]"
              >
                Vendor Dashboard
              </Link>
              <Link
                href="/vendor/profile"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 font-medium"
              >
                My Profile &amp; KYC
              </Link>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 font-semibold text-[#bd171c]"
            >
              Admin Console
            </Link>
          )}
          <div className="pt-2 border-t border-slate-100 flex gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full py-2 rounded-lg border border-slate-300 text-slate-700 font-medium"
              >
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-slate-300 font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-[#bd171c] text-white font-semibold"
                >
                  Vendor Registration
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
