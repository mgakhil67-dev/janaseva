'use client';

import {
  BookOpen,
  HeartPulse,
  Home,
  ShieldAlert,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import { CHILDREN_CARE_PILLARS } from '@/constants/site';

const ICON_MAP = {
  BookOpen,
  Utensils,
  Home,
  HeartPulse,
  Sparkles,
  Users,
};

export default function OurChildrenSection() {
  return (
    <section id="our-children" className="bg-[#FAF8F3] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E2DACB] bg-[#F2EDE2] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1B4332]">
            Total Children Supported: 25
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
            Nurturing 25 Young Lives Together as One Family
          </h2>
          <p className="mt-3 text-base text-[#525B56]">
            Every contribution directly strengthens the daily care, education,
            health, and joyful growth of all 25 children residing at the Ashrama.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CHILDREN_CARE_PILLARS.map((pillar) => {
            const Icon = ICON_MAP[pillar.icon] || Users;
            return (
              <div
                key={pillar.title}
                className="group rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C89D42] hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F2EDE2] text-[#1B4332] transition-colors group-hover:bg-[#1B4332] group-hover:text-[#E9D9B3]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold text-[#1F2421]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Child Privacy Commitment */}
        <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-[#D8CEB8] bg-[#F2EDE2] p-6 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B4332] text-[#E9D9B3]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
              Child Privacy &amp; Safeguarding Commitment
            </h4>
            <p className="mt-1 text-sm text-[#3F4742]">
              To protect the dignity, safety, and privacy of every child, we
              introduce our 25 children collectively and never publish individual
              full names, personal histories, school details, or identifying
              photographs without proper authorization.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
