'use client';

import { Clock } from 'lucide-react';
import { DAILY_ACTIVITIES } from '@/constants/site';

export default function ActivitiesSection() {
  return (
    <section id="activities" className="bg-[#F2EDE2] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
            Daily Life at the Ashrama
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
            A Balanced Rhythm of Learning, Nourishment &amp; Joy
          </h2>
          <p className="mt-3 text-base text-[#525B56]">
            From early morning mindfulness to evening study and shared family
            dinners, each day is structured to support healthy growth.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DAILY_ACTIVITIES.map((activity, idx) => (
            <div
              key={activity.title}
              className={`group flex flex-col overflow-hidden rounded-2xl border border-[#DFD4BC] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                idx === 6 ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#FAF8F3]">
                <img
                  src={activity.image}
                  alt={activity.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#143024]/90 px-3 py-1 text-xs font-semibold text-[#E9D9B3]">
                  <Clock className="h-3 w-3" />
                  {activity.time}
                </span>
              </div>
              <div className="flex-1 p-5">
                <h3 className="font-serif text-xl font-bold text-[#1F2421]">
                  {activity.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
                  {activity.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
