'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, HeartHandshake } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/#about' },
  { label: 'Our Children', href: '/#our-children' },
  { label: 'Our Activities', href: '/#activities' },
  { label: 'Donate', href: '/#donate' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'Contact', href: '/#contact' },
];

export default function Navbar({ settings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const orgName = settings?.organization_name || 'Ashrama Care';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-[#FAF8F3]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 focus:outline-none"
          aria-label={`${orgName} Home`}
        >
          {settings?.logo_url ? (
            <img
              src={settings.logo_url}
              alt={`${orgName} logo`}
              className="h-10 w-10 rounded-full object-cover border border-[#D8CEB8]"
            />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B4332] text-[#E9D9B3] shadow-sm">
              <HeartHandshake className="h-5 w-5" />
            </span>
          )}
          <div>
            <span className="block font-serif text-xl font-bold tracking-tight text-[#1B4332] sm:text-2xl">
              {orgName}
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-widest text-[#525B56] sm:block">
              25 Children &bull; One Family
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-[#1F2421] transition-colors hover:text-[#1B4332]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#donate"
            className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#133024] hover:shadow-md"
          >
            DONATE NOW
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/#donate"
            className="rounded-full bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white shadow-sm"
          >
            DONATE
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-[#DCD4C0] p-2 text-[#1F2421] hover:bg-[#F2EDE2]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#E5DEC9] bg-[#FAF8F3] lg:hidden"
            aria-label="Mobile Navigation"
          >
            <div className="flex flex-col space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-[#1F2421] hover:bg-[#F2EDE2] hover:text-[#1B4332]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/#donate"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white shadow-sm"
              >
                DONATE NOW
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
