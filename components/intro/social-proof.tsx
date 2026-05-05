"use client";

import { motion } from "framer-motion";

const universities = [
  "Harvard",
  "Stanford",
  "MIT",
  "Yale",
  "Princeton",
  "Columbia",
  "Berkeley",
  "Oxford",
  "Cambridge",
  "UCLA",
];

export function SocialProof() {
  return (
    <section className="overflow-hidden border-y border-white/5 bg-white/[0.02] py-8">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col items-center gap-6 md:flex-row md:gap-10"
        >
          {/* Trust text */}
          <div className="shrink-0 text-center md:text-left">
            <p className="text-sm font-medium text-white/40">
              Trusted by{" "}
              <span className="text-white/60">5M+ students</span> at:
            </p>
          </div>

          {/* Marquee container */}
          <div className="relative flex-1 overflow-hidden">
            {/* Gradient masks */}
            <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-[#000000] to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-[#000000] to-transparent" />

            {/* Scrolling content */}
            <div className="flex animate-marquee gap-12">
              {[...universities, ...universities].map((uni, i) => (
                <span
                  key={`${uni}-${i}`}
                  className="whitespace-nowrap text-lg font-semibold text-white/20 transition-colors hover:text-white/40"
                >
                  {uni}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
