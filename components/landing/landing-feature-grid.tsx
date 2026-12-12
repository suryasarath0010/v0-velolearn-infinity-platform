"use client";

import { motion } from "framer-motion";
import {
  BrainCircuit,
  History,
  Lightbulb,
  MessageCircle,
  NotebookPen,
  Paperclip,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: MessageCircle,
    title: "One place to explore",
    description:
      "Ask follow-up questions, compare perspectives, and keep a topic coherent as the conversation grows.",
    accent: "cyan",
  },
  {
    icon: Lightbulb,
    title: "A mode for every kind of learning",
    description:
      "Move between general guidance, teaching, Socratic inquiry, and simple explanations without changing tools.",
    accent: "purple",
  },
  {
    icon: Sparkles,
    title: "Socratic by design",
    description:
      "The Socratic Ghost personality turns learning into thoughtful inquiry with questions, assumptions, and reflection.",
    accent: "violet",
  },
  {
    icon: NotebookPen,
    title: "Study actions",
    description:
      "The interface is prepared for notes and quiz previews, making learning tasks easy to begin.",
    accent: "blue",
  },
  {
    icon: History,
    title: "Context that stays close",
    description:
      "Conversation history is stored locally in the prototype, so a learning session can continue without starting over.",
    accent: "emerald",
  },
  {
    icon: Paperclip,
    title: "Ready for learning materials",
    description:
      "The workspace includes attachment UI with clear prototype labeling until document processing is connected.",
    accent: "sky",
  },
];

const accentClasses: Record<string, string> = {
  cyan: "border-cyan-400/15 bg-cyan-400/[0.07] text-cyan-300",
  purple: "border-purple-400/15 bg-purple-400/[0.07] text-purple-300",
  violet: "border-violet-400/15 bg-violet-400/[0.07] text-violet-300",
  blue: "border-blue-400/15 bg-blue-400/[0.07] text-blue-300",
  emerald: "border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300",
  sky: "border-sky-400/15 bg-sky-400/[0.07] text-sky-300",
};

export function LandingFeatureGrid() {
  return (
    <section
      id="experience"
      className="scroll-mt-24 px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="mb-12 max-w-2xl"
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/75">
            The VeloLearn experience
          </p>
          <h2 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Built around understanding,
            <span className="text-white/45"> not just answers.</span>
          </h2>
        </motion.div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="group relative min-h-[240px] overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.028] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/[0.16] hover:bg-white/[0.045]"
              >
                <div className="absolute right-0 top-0 h-32 w-32 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.035),transparent_65%)]" />
                <span
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl border ${accentClasses[feature.accent]}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="relative mt-10 text-lg font-semibold tracking-tight text-white">
                  {feature.title}
                </h3>
                <p className="relative mt-3 text-sm leading-6 text-white/48">
                  {feature.description}
                </p>
                {index === 2 && (
                  <span className="absolute bottom-5 right-5">
                    <BrainCircuit className="h-8 w-8 text-white/[0.035]" />
                  </span>
                )}
              </motion.article>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-white/28">
          Current interface preview — live AI and document processing connect
          in a later development phase.
        </p>
      </div>
    </section>
  );
}
