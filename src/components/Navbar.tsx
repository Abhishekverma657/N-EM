'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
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
  const [bidsOpen, setBidsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/bids?q=${encodeURIComponent(q)}` : '/bids');
  }

  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/vendor') ||
    pathname.startsWith('/login/admin') ||
    pathname.endsWith('/document') ||
    pathname.endsWith('/contract')
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-[#0d2230] text-white shadow-lg border-b border-white/10">
      {/* Top NIMS University Bar */}
      <div className="bg-[#081721] text-white text-[11px] py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[#e5b64a] font-semibold shrink-0">NIMS University Rajasthan</span>
            <span className="text-slate-500 hidden sm:inline">|</span>
            <span className="text-slate-300 hidden sm:inline truncate">
              Dr. B. S. Tomar City, Jaipur-Delhi Highway (NH-11C), Jaipur
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#bd171c] hover:bg-[#991115] text-white font-bold text-[11px] transition shadow-xs"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      {/* GeM-style Main Dark Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-5">
        {/* Left: Transparent White-Text NeM PORTAL Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/images/nem-logo-dark.png"
            alt="NeM Portal — NIMS E-Marketplace"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        </Link>

        {/* Center: GeM-style Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-bold tracking-wide uppercase whitespace-nowrap">
          <Link
            href="/bids?type=PRODUCT"
            className={`pb-1 border-b-2 transition ${
              pathname === '/'
                ? 'border-[#f97316] text-white'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            Products
          </Link>
          <Link
            href="/categories"
            className={`pb-1 border-b-2 transition ${
              pathname === '/categories'
                ? 'border-[#f97316] text-white'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            Categories
          </Link>
          <Link
            href="/bids"
            className={`pb-1 border-b-2 transition ${
              pathname.startsWith('/bids')
                ? 'border-[#f97316] text-white'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            Work Orders
          </Link>
          <Link
            href="/projects"
            className={`pb-1 border-b-2 transition ${
              pathname === '/projects'
                ? 'border-[#f97316] text-white'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            Projects
          </Link>
          <Link
            href="/how-it-works"
            className={`pb-1 border-b-2 transition ${
              pathname === '/how-it-works'
                ? 'border-[#f97316] text-white'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            How It Works
          </Link>
        </nav>

        {/* Inline Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden xl:flex items-center flex-1 max-w-xs rounded-lg overflow-hidden bg-white shadow-sm"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tenders, work orders..."
            className="min-w-0 flex-1 h-9 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="h-9 px-3.5 bg-[#ea580c] hover:bg-[#bd171c] text-white text-xs font-bold transition cursor-pointer shrink-0"
          >
            Search
          </button>
        </form>

        {/* Right: GeM-style Dropdowns & Auth */}
        <div className="hidden lg:flex items-center gap-4 text-[13px] font-semibold shrink-0">
          {/* Bids / Work Orders Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setBidsOpen(true)}
            onMouseLeave={() => setBidsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setBidsOpen(!bidsOpen)}
              className="flex items-center gap-1 text-white hover:text-[#e5b64a] transition py-2 cursor-pointer"
            >
              Bids
              <ChevronDown className="w-3.5 h-3.5 text-[#ef4444]" />
            </button>
            {bidsOpen && (
              <div className="absolute right-0 top-full pt-1 w-52 z-50">
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xl py-2 overflow-hidden">
                  <Link
                    href="/bids"
                    onClick={() => setBidsOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-[#bd171c]"
                  >
                    All Work Orders / Bids
                  </Link>
                  <Link
                    href="/bids?status=ONGOING"
                    onClick={() => setBidsOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-[#bd171c]"
                  >
                    Ongoing Bids / RAs
                  </Link>
                  <Link
                    href="/bids?status=AWARDED"
                    onClick={() => setBidsOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-[#bd171c]"
                  >
                    Assigned Contracts
                  </Link>
                </div>
              </div>
            )}
          </div>

          {user ? (
            <div
              className="relative"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 transition cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[#bd171c] text-white flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-bold text-white max-w-[120px] truncate">
                    {user.companyName || user.name}
                  </div>
                  <div className="text-[10px]">
                    {user.role === 'ADMIN' ? (
                      <span className="text-[#e5b64a] font-bold">Super Admin</span>
                    ) : user.verificationStatus === 'VERIFIED' ? (
                      <span className="text-emerald-400 font-bold">KYC Verified</span>
                    ) : (
                      <span className="text-amber-300 font-bold">KYC Pending</span>
                    )}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#ef4444]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full pt-1.5 w-60 z-50">
                  <div className="bg-white rounded-xl border border-slate-200 shadow-2xl py-2 overflow-hidden text-slate-800">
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
                href="/register"
                className="text-white hover:text-[#e5b64a] transition py-2"
              >
                Register
              </Link>

              <Link
                href="/login"
                className="px-4 py-1.5 rounded-lg bg-[#bd171c] hover:bg-[#991115] text-white font-semibold transition shadow-sm"
              >
                Login
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 rounded-lg border border-white/20 text-white hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0b1c27] text-white px-4 py-3 space-y-2 text-sm">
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
                className="block py-1.5 font-semibold text-[#e5b64a]"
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
              className="block py-1.5 font-semibold text-[#e5b64a]"
            >
              Admin Console
            </Link>
          )}
          <div className="pt-2 border-t border-white/10 flex gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full py-2 rounded-lg border border-white/20 text-white font-medium"
              >
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-white/20 font-semibold"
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
