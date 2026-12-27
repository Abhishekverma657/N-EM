'use client';

export interface SlideItem {
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
}

export default function HeroSlider({ slides: _slides }: { slides: SlideItem[] }) {
  return (
    <section className="w-full -mt-px bg-white overflow-hidden">
      <img
        src="/images/nims-hero-banner.jpg?v=2"
        alt="NeM Portal — NIMS E-Marketplace: Procurement, Tendering, Bidding & Reverse Auction"
        className="w-full h-auto block"
      />
    </section>
  );
}
