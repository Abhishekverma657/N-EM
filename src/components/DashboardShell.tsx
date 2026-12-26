'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Gavel,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { KycBadge } from '@/components/StatusBadge';

interface ShellUser {
  userId: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'VENDOR';
  companyName?: string;
  verificationStatus: string;
}

export default function DashboardShell({
  role,
  children,
}: {
  role: 'ADMIN' | 'VENDOR';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<ShellUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(role === 'ADMIN' ? '/login/admin' : '/login');
    router.refresh();
  }

  const adminLinks = [
    { href: '/admin', label: 'Dashboard & Work Orders', icon: LayoutDashboard, exact: true },
    { href: '/admin/bids/new', label: 'Create New Work Order', icon: PlusCircle, exact: true },
    { href: '/admin/vendors', label: 'Vendors & KYC', icon: Users, exact: false },
    { href: '/admin/cms', label: 'Slider & Projects CMS', icon: ImageIcon, exact: false },
  ];

  const vendorLinks = [
    { href: '/vendor', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/vendor/bids', label: 'Work Orders & Auctions', icon: Gavel, exact: false },
    { href: '/vendor/profile', label: 'My Profile & KYC', icon: UserCog, exact: false },
  ];

  const navLinks = role === 'ADMIN' ? adminLinks : vendorLinks;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#232021] text-white w-64 shrink-0">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/nims-favicon.png"
            alt="NIMS Hospital"
            className="w-8 h-8 rounded-lg object-contain bg-white p-0.5"
          />
          <div>
            <div className="flex items-baseline gap-1.5 leading-none">
              <span className="tracking-tight">
                <span className="text-xl font-black text-[#bd171c]">N</span>
                <span className="text-sm font-bold text-white mx-[0.5px]">e</span>
                <span className="text-xl font-black text-[#bd171c]">M</span>
              </span>
              <span className="text-[10px] font-bold text-[#e5b64a]">NIMS</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wider">
              {role === 'ADMIN' ? 'Admin Console' : 'Vendor Portal'}
            </div>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
          aria-label="Close Sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Controls */}
      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {role === 'ADMIN' ? 'Admin Controls' : 'Vendor Controls'}
        </div>

        {navLinks.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? 'bg-[#bd171c] text-white shadow-sm font-semibold'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#e5b64a]'}`} />
              {item.label}
            </Link>
          );
        })}

        {role === 'VENDOR' && (
          <div className="pt-4 mt-4 border-t border-white/10">
            <Link
              href="/bids"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white/10 text-[#e5b64a] hover:bg-white/20 transition"
            >
              <ExternalLink className="w-4 h-4" />
              ← Back to Website
            </Link>
          </div>
        )}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-white/10 bg-black/20 space-y-3">
        {user && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-white truncate">
              <ShieldCheck className="w-4 h-4 text-[#e5b64a] shrink-0" />
              <span className="truncate">{user.companyName || user.name}</span>
            </div>
            <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
            {role === 'VENDOR' && (
              <div className="pt-1">
                <KycBadge status={user.verificationStatus} />
              </div>
            )}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-[#bd171c] text-xs font-semibold text-white transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-40">{sidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-bold text-[#232021]">
              {role === 'ADMIN'
                ? 'NIMS Hospital Jaipur — Admin Procurement Console'
                : 'NIMS Hospital Jaipur — Vendor Bidding Portal'}
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 pb-24">{children}</div>
      </div>
    </div>
  );
}
