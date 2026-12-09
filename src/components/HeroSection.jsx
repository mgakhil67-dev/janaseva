'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, ShieldCheck, Users } from 'lucide-react';

export default function HeroSection({ settings }) {
  const tagline =
    settings?.tagline || '25 Children. One Family. A Brighter Future.';

  return (
    <section className="relative overflow-hidden bg-[#FAF8F3] pb-16 pt-10 sm:pb-24 sm:pt-14">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-6"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DFD4BC] bg-[#F2EDE2] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#1B4332]">
            <Users className="h-3.5 w-3.5 text-[#C89D42]" />
            <span>{tagline}</span>
          </div>

          <h1 className="font-serif text-4xl font-bold leading-[1.1] tracking-tight text-[#1F2421] sm:text-5xl lg:text-6xl">
            Every Child Deserves a{' '}
            <span className="text-[#1B4332]">Better Tomorrow.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525B56] sm:text-lg">
            Your kindness can provide education, nutritious food, healthcare and
            a safe home for children who need it most.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/#donate"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#133024] hover:shadow-lg"
            >
              <Heart className="h-4 w-4 fill-[#C89D42] text-[#C89D42]" />
              Donate Now
            </Link>
            <Link
              href="/#about"
              className="inline-flex items-center gap-2 rounded-full border border-[#CFC5AF] bg-white px-7 py-3.5 text-sm font-semibold text-[#1F2421] transition-all hover:border-[#1B4332] hover:bg-[#F2EDE2]"
            >
              Know Our Story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E5DEC9] pt-6">
            <div>
              <p className="font-serif text-2xl font-bold text-[#1B4332] sm:text-3xl">
                25
              </p>
              <p className="text-xs font-medium text-[#525B56]">
                Children Nurtured
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-[#1B4332] sm:text-3xl">
                100%
              </p>
              <p className="text-xs font-medium text-[#525B56]">
                Verified Receipts
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#C89D42]" />
              <p className="text-xs font-medium leading-snug text-[#525B56]">
                Privacy-first &amp; transparent care
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Editorial Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-3xl border border-[#E2DACB] bg-[#F2EDE2] shadow-xl">
            <img
              src="/images/hero-ashrama.jpg"
              alt="Sunlit Ashrama courtyard and campus environment"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#133024]/85 via-[#133024]/35 to-transparent p-6 text-white">
              <p className="font-serif text-xl font-semibold">
                {tagline}
              </p>
              <p className="mt-1 text-xs text-[#E9D9B3]">
                Temporary Placeholder Photo — Replace with authentic Ashrama photography
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
