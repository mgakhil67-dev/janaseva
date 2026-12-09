'use client';

import Link from 'next/link';
import { CheckCircle2, Compass, Eye, Home } from 'lucide-react';

const FACILITIES = [
  'Safe residential dormitories and dedicated quiet study spaces',
  'Nutritious home-cooked meals prepared daily in a hygienic kitchen',
  'Partner school enrollment with evening academic mentorship',
  'Preventive medical checkups, dental care, and wellness support',
  'Sports ground, library books, indoor games, and creative arts',
];

export default function AboutSection({ settings }) {
  const orgName = settings?.organization_name || 'Ashrama Care';

  return (
    <section id="about" className="bg-[#F2EDE2] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Visual Column */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#DFD6C3] bg-white p-3 shadow-md">
              <img
                src="/images/education-support.jpg"
                alt="Study hall and learning resources at the Ashrama"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 flex items-center justify-between px-2 pb-1 text-xs text-[#525B56]">
                <span className="font-medium text-[#1B4332]">
                  Placeholder Study Hall Photo
                </span>
                <span>Editable by Organization</span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#DFD6C3] bg-[#FAF8F3] p-6">
              <div className="flex items-center gap-2.5 text-[#1B4332]">
                <Home className="h-5 w-5 text-[#C89D42]" />
                <h3 className="font-serif text-xl font-bold">
                  Facilities Provided
                </h3>
              </div>
              <ul className="mt-4 space-y-2.5">
                {FACILITIES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#1F2421]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Narrative Column */}
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
              About {orgName}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
              A Warm, Family-Centered Home Built on Dignity &amp; Care
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#3F4742]">
              {settings?.about_text}
            </p>

            <div className="mt-6 rounded-2xl border border-[#E2DACB] bg-[#FAF8F3] p-6">
              <h3 className="font-serif text-xl font-bold text-[#1B4332]">
                Our Story &amp; Why We Started
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
                {settings?.history_text}
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E2DACB] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <Compass className="h-5 w-5 text-[#C89D42]" />
                  <h3 className="font-serif text-xl font-bold">Our Mission</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
                  {settings?.mission_text}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2DACB] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <Eye className="h-5 w-5 text-[#C89D42]" />
                  <h3 className="font-serif text-xl font-bold">Our Vision</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
                  {settings?.vision_text}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/#donate"
                className="rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#133024]"
              >
                Contribute to Our Mission
              </Link>
              <Link
                href="/#volunteer"
                className="rounded-full border border-[#1B4332] px-6 py-3 text-sm font-semibold text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white"
              >
                Join as a Volunteer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
