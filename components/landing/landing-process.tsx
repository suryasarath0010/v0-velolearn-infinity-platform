"use client";

import { motion } from "framer-motion";
import {
  ArrowDown,
  MessageCircle,
  NotebookPen,
  SlidersHorizontal,
  Target,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Choose what you’re learning",
    description:
      "Start with a subject, question, concept, or area you want to understand.",
    icon: Target,
  },
  {
    number: "02",
    title: "Select a learning mode",
    description:
      "Choose general chat, teaching, Socratic inquiry, or an explanation in simple language.",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    title: "Ask, explore and clarify",
    description:
      "Work through the topic interactively, challenge assumptions, and ask for the next useful step.",
    icon: MessageCircle,
  },
  {
    number: "04",
    title: "Review and continue",
    description:
      "Turn the conversation into an organized study action and return to local conversation history.",
    icon: NotebookPen,
  },
];

export function LandingProcess() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-white/[0.06] bg-white/[0.012] px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mb-14 text-center"
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-purple-300/75">
            How it works
          </p>
          <h2 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
            A clearer path from curiosity to confidence.
          </h2>
        </motion.div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="relative rounded-2xl border border-white/[0.08] bg-[#080808] p-6"
              >
                {index < steps.length - 1 && (
                  <ArrowDown className="absolute -bottom-5 left-1/2 z-10 h-4 w-4 -translate-x-1/2 text-white/20 lg:hidden" />
                )}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-white/20">
                    {step.number}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-cyan-300">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                </div>
                <h3 className="mt-12 text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/45">
                  {step.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
