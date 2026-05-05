"use client";

import { motion } from "framer-motion";
import { BrainCircuit, Mic2, MessageSquareDot, Network } from "lucide-react";
import type { ReactNode } from "react";

interface BentoCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  formula?: string;
  delay: number;
  gradient: string;
}

function BentoCard({
  icon,
  title,
  description,
  formula,
  delay,
  gradient,
}: BentoCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 md:p-8 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.07]"
    >
      {/* Gradient overlay on hover */}
      <div
        className={`absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${gradient}`}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Icon */}
        <div className="mb-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 p-3 text-cyan-400 ring-1 ring-white/10">
          {icon}
        </div>

        {/* Title */}
        <h3 className="mb-3 text-xl font-bold tracking-tight text-white">
          {title}
        </h3>

        {/* Formula if present */}
        {formula && (
          <div className="mb-3 inline-block rounded-lg bg-white/5 px-3 py-1.5 font-mono text-sm text-cyan-300">
            {formula}
          </div>
        )}

        {/* Description */}
        <p className="text-sm leading-relaxed text-white/60">{description}</p>
      </div>

      {/* Decorative corner gradient */}
      <div className="absolute -bottom-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br from-cyan-500/10 to-purple-500/10 blur-3xl transition-all duration-500 group-hover:scale-150" />
    </motion.div>
  );
}

const features = [
  {
    icon: <BrainCircuit className="h-6 w-6" />,
    title: "Neural Sync",
    formula: "R = e^(-t/S)",
    description:
      "Predicting your forgetting curve. We notify you precisely when knowledge begins to decay.",
    gradient: "bg-gradient-to-br from-cyan-500/5 to-transparent",
  },
  {
    icon: <Mic2 className="h-6 w-6" />,
    title: "Audio Alchemize",
    description:
      "Studio-grade synthesis. Converts 100-page academic PDFs into 10-minute conversational AI podcasts for hands-free learning.",
    gradient: "bg-gradient-to-br from-purple-500/5 to-transparent",
  },
  {
    icon: <MessageSquareDot className="h-6 w-6" />,
    title: "Socratic Ghost",
    description:
      "The world's first inquiry-based AI tutor. It identifies your logic gaps and asks the right questions to force deep understanding.",
    gradient: "bg-gradient-to-br from-blue-500/5 to-transparent",
  },
  {
    icon: <Network className="h-6 w-6" />,
    title: "Atomic Node Mapping",
    description:
      "Interactive 3D knowledge graphs. Break complex lectures into atomic nodes and visualize how concepts connect across your entire curriculum.",
    gradient: "bg-gradient-to-br from-cyan-500/5 via-purple-500/5 to-transparent",
  },
];

export function BentoGrid() {
  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-24 md:py-32">
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="inline-block mb-4 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/60">
          The $100M Feature Set
        </span>
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white">
          <span className="text-balance">
            Built for{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              cognitive acceleration
            </span>
          </span>
        </h2>
      </motion.div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {features.map((feature, index) => (
          <BentoCard
            key={feature.title}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            formula={feature.formula}
            delay={index * 0.1}
            gradient={feature.gradient}
          />
        ))}
      </div>
    </section>
  );
}
