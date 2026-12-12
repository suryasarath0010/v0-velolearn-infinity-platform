"use client";

import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  GraduationCap,
  Microscope,
  School,
  Telescope,
  Users,
} from "lucide-react";

const audiences = [
  {
    title: "Students",
    description: "Turn unfamiliar subjects into clear concepts and useful next steps.",
    icon: School,
  },
  {
    title: "University learners",
    description: "Explore dense material through explanations, questions, and recall.",
    icon: GraduationCap,
  },
  {
    title: "Teachers",
    description: "Find new ways to frame ideas and guide independent understanding.",
    icon: Users,
  },
  {
    title: "Professionals",
    description: "Learn unfamiliar disciplines and build practical working knowledge.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Researchers",
    description: "Structure topics, surface connections, and examine assumptions.",
    icon: Microscope,
  },
  {
    title: "Lifelong learners",
    description: "Follow curiosity across any subject, at any pace, from anywhere.",
    icon: Telescope,
  },
];

export function LandingAudience() {
  return (
    <section
      id="audience"
      className="scroll-mt-24 border-y border-white/[0.06] bg-white/[0.012] px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-purple-300/75">
              Who VeloLearn is for
            </p>
            <h2 className="max-w-2xl text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
              One learning system.
              <span className="text-white/45"> Every kind of learner.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-white/42 md:text-right">
            Built to adapt to the way a subject or question needs to be explored.
          </p>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {audiences.map((audience, index) => {
            const Icon = audience.icon;
            return (
              <motion.article
                key={audience.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: index * 0.05 }}
                className="flex min-h-[180px] flex-col rounded-2xl border border-white/[0.08] bg-[#080808] p-6 transition-colors hover:border-cyan-400/15"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-cyan-300">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <h3 className="mt-8 text-lg font-semibold text-white">
                  {audience.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/45">
                  {audience.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
