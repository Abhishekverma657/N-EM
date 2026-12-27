import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Roboto, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-roboto',
});

const jakarta = Plus_Jakarta_Sans({
  weight: ['600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'NeM — NIMS e-Marketplace | e-Bidding & Procurement Portal',
  description:
    'Official NeM (NIMS e-Marketplace) e-Tendering, Two-Envelope Bidding & Reverse Auction Portal for NIMS Hospital Jaipur.',
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png', sizes: '192x192' },
    ],
    shortcut: ['/favicon.png'],
    apple: [{ url: '/favicon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${roboto.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#f8fafc] text-[#0f172a] font-sans">
        <Suspense fallback={<div className="h-24 bg-[#0d2230] border-b border-white/10" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1">
          <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading...</div>}>
            {children}
          </Suspense>
        </main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}
