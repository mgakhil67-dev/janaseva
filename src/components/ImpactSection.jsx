'use client';

import {
  Award,
  HandHeart,
  HeartHandshake,
  IndianRupee,
  Megaphone,
  Users,
} from 'lucide-react';
import { formatINR } from '@/lib/format';

const IMPACT_AREAS = [
  {
    title: 'Food & Nutrition',
    detail: 'Daily breakfast, lunch, evening snacks, milk, and dinner for 25 children.',
  },
  {
    title: 'School Fees & Materials',
    detail: 'Tuition fees, textbooks, notebooks, uniforms, and evening tutoring support.',
  },
  {
    title: 'Clothing & Bedding',
    detail: 'Seasonal garments, footwear, warm blankets, and personal hygiene kits.',
  },
  {
    title: 'Healthcare & Checkups',
    detail: 'Routine doctor visits, medicines, dental checkups, and preventive care.',
  },
  {
    title: 'Daily Home Essentials',
    detail: 'Clean water, electricity, kitchen supplies, and safe dormitory upkeep.',
  },
];

export default function ImpactSection({ impactStats }) {
  const stats = [
    {
      label: 'Children Supported',
      value: String(impactStats?.children_supported ?? 25),
      icon: Users,
      note: 'Living together as one family',
    },
    {
      label: 'Verified Donations',
      value: String(impactStats?.total_successful_donations ?? 0),
      icon: HeartHandshake,
      note: 'Confirmed via Razorpay server check',
    },
    {
      label: 'Total Funds Received',
      value: formatINR(impactStats?.total_funds_received ?? 0),
      icon: IndianRupee,
      note: 'Calculated from verified records',
    },
    {
      label: 'Community Donors',
      value: String(impactStats?.unique_donors_count ?? 0),
      icon: HandHeart,
      note: 'Unique verified supporters',
    },
    {
      label: 'Active Campaigns',
      value: String(impactStats?.active_campaigns_count ?? 0),
      icon: Megaphone,
      note: 'Live fundraising initiatives',
    },
  ];

  return (
    <section className="bg-[#143024] py-16 text-[#FAF8F3] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#E9D9B3]">
              Live Verified Impact
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
              How Your Contributions Make a Real Difference
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#325D4A] bg-[#1B4332] px-4 py-2 text-xs text-[#E9D9B3]">
            <Award className="h-4 w-4" />
            <span>All figures reflect verified database transactions only</span>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-[#2D5544] bg-[#1B4332]/70 p-5"
              >
                <Icon className="h-5 w-5 text-[#C89D42]" />
                <p className="mt-4 font-serif text-3xl font-bold text-white">
                  {item.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#E9D9B3]">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-[#B9C9C0]">{item.note}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {IMPACT_AREAS.map((area) => (
            <div
              key={area.title}
              className="rounded-2xl border border-[#2A4E3E] bg-[#0F261C] p-5"
            >
              <h3 className="font-serif text-lg font-bold text-[#E9D9B3]">
                {area.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D0DDD6]">
                {area.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
