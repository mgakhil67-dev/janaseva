'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Share2,
  Check,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { DEFAULT_ORG_SETTINGS } from '@/constants/site';

export default function Footer({ settings }) {
  const [copied, setCopied] = useState(false);
  const orgName =
    settings?.organization_name || DEFAULT_ORG_SETTINGS.organization_name;
  const phone = settings?.phone || DEFAULT_ORG_SETTINGS.phone;
  const email = settings?.email || DEFAULT_ORG_SETTINGS.email;
  const address = settings?.address || DEFAULT_ORG_SETTINGS.address;
  const regdOffice =
    settings?.regd_office || DEFAULT_ORG_SETTINGS.regd_office;
  const mapsUrl = settings?.maps_url || DEFAULT_ORG_SETTINGS.maps_url;
  const whatsappClean = (
    settings?.whatsapp_number || DEFAULT_ORG_SETTINGS.whatsapp_number
  ).replace(/[^\d]/g, '');

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin : '';
    const shareData = {
      title: `JANASEVA — ${orgName}`,
      text: 'Support 25 children with nutritious meals, quality education, healthcare, and a safe home.',
      url: shareUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <footer className="border-t border-[#2D4D3E] bg-[#143024] text-[#FAF8F3]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C89D42] text-[#143024]">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-2xl font-bold text-white">
                  JANASEVA
                </h3>
                <p className="text-xs text-[#D6CEBC]">{orgName}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#DCE4DF]">
              {settings?.about_text || DEFAULT_ORG_SETTINGS.about_text}
            </p>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-full border border-[#3B6653] bg-[#1B4332] px-4 py-2 text-xs font-medium text-[#FAF8F3] transition hover:border-[#C89D42]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#E9D9B3]" />
                  Link Copied to Share
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#E9D9B3]" />
                  Share This Cause
                </>
              )}
            </button>
          </div>

          {/* Explore */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#E9D9B3]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#DCE4DF]">
              <li>
                <Link href="/#about" className="hover:text-white">
                  About {orgName}
                </Link>
              </li>
              <li>
                <Link href="/#our-children" className="hover:text-white">
                  Our 25 Children
                </Link>
              </li>
              <li>
                <Link href="/#activities" className="hover:text-white">
                  Daily Activities
                </Link>
              </li>
              <li>
                <Link href="/donate" className="hover:text-white">
                  Donate Online
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/volunteer" className="hover:text-white">
                  Volunteer With Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Trust */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#E9D9B3]">
              Trust &amp; Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-[#DCE4DF]">
              <li>
                <Link href="/#transparency" className="hover:text-white">
                  Transparency &amp; Accountability
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white">
                  Donation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 text-[#E9D9B3] hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit & Connect */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#E9D9B3]">
              Visit &amp; Connect
            </h4>
            <ul className="space-y-3 text-sm text-[#DCE4DF]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D42]" />
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {address}
                </a>
              </li>
              {regdOffice && (
                <li className="flex items-start gap-2.5">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D42]" />
                  <span className="text-xs leading-relaxed">
                    Regd. Office (Form 10AC): {regdOffice}
                  </span>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C89D42]" />
                <a href={`tel:${phone}`} className="hover:text-white">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C89D42]" />
                <a
                  href={`mailto:${email}`}
                  className="break-all hover:text-white"
                >
                  {email}
                </a>
              </li>
            </ul>
            <a
              href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                `Hello ${orgName}, I would like to know more about supporting the children.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-[#0F2418] transition hover:brightness-105"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#294A3B] pt-6 text-xs text-[#B7C4BD] sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {orgName}. All rights reserved.
          </p>
          <p>
            Payments secured by Razorpay (UPI, GPay, PhonePe, Cards &amp; Net Banking).
          </p>
        </div>
      </div>
    </footer>
  );
}
