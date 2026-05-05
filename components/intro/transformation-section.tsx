"use client";

import { motion } from "framer-motion";
import { Upload, Cpu, MessageSquare, Sparkles } from "lucide-react";

const steps = [
  {
    id: 1,
    title: "Upload",
    description: "Drop in any file or link.",
    icon: Upload,
    color: "from-blue-400 to-blue-600",
    bgColor: "bg-blue-500/10",
    iconColor: "text-blue-400",
  },
  {
    id: 2,
    title: "Process",
    description: "AI builds your custom study suite.",
    icon: Cpu,
    color: "from-purple-400 to-purple-600",
    bgColor: "bg-purple-500/10",
    iconColor: "text-purple-400",
  },
  {
    id: 3,
    title: "Interact",
    description: "Chat with your notes and edit in real-time.",
    icon: MessageSquare,
    color: "from-cyan-400 to-cyan-600",
    bgColor: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
  },
  {
    id: 4,
    title: "Master",
    description: "Generate podcasts, quizzes, and flashcards.",
    icon: Sparkles,
    color: "from-emerald-400 to-emerald-600",
    bgColor: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
  },
];

export function TransformationSection() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-16 text-center"
        >
          <h2 className="text-balance text-4xl font-black text-white md:text-5xl">
            The last notetaker you&apos;ll ever need.
          </h2>
        </motion.div>

        {/* 4-Step Process */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative"
            >
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10">
                {/* Step number */}
                <div className="mb-4 text-5xl font-black text-white/10">
                  0{step.id}
                </div>

                {/* Icon */}
                <div
                  className={`mb-4 inline-flex rounded-2xl ${step.bgColor} p-4`}
                >
                  <step.icon className={`h-7 w-7 ${step.iconColor}`} />
                </div>

                {/* Content */}
                <h3 className="mb-2 text-xl font-bold text-white">
                  {step.title}
                </h3>
                <p className="text-white/50">{step.description}</p>

                {/* Hover gradient effect */}
                <div
                  className={`absolute -bottom-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br ${step.color} opacity-0 blur-3xl transition-opacity group-hover:opacity-20`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Connection line for desktop */}
        <div className="mt-8 hidden lg:block">
          <div className="relative mx-auto h-1 max-w-4xl rounded-full bg-gradient-to-r from-blue-500 via-purple-500 via-cyan-500 to-emerald-500 opacity-30" />
        </div>
      </div>
    </section>
  );
}
