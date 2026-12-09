'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function FloatingDonateButton() {
  return (
    <Link
      href="/#donate"
      className="no-print fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white shadow-lg ring-2 ring-[#C89D42]/60 transition-transform hover:scale-105 hover:bg-[#133024]"
      aria-label="Donate Now"
    >
      <Heart className="h-4 w-4 fill-[#C89D42] text-[#C89D42]" />
      <span>Donate Now</span>
    </Link>
  );
}
