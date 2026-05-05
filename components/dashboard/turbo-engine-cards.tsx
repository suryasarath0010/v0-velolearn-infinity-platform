"use client";

import { motion } from "framer-motion";
import { Mic, Play, FileText, Globe } from "lucide-react";

const turboCards = [
  {
    icon: Mic,
    title: "Live Listen",
    description: "Neural transcription of live lectures.",
    gradient: "from-cyan-500 to-cyan-600",
    delay: 0,
  },
  {
    icon: Play,
    title: "YouTube Semantic Sync",
    description: "Maps video concepts to your knowledge graph.",
    gradient: "from-red-500 to-pink-600",
    delay: 0.1,
  },
  {
    icon: FileText,
    title: "Deep-Scan PDF",
    description: "Multi-modal research ingestion.",
    gradient: "from-purple-500 to-violet-600",
    delay: 0.2,
  },
  {
    icon: Globe,
    title: "Website Link",
    description: "Instant context extraction from URLs.",
    gradient: "from-emerald-500 to-teal-600",
    delay: 0.3,
  },
];

export function TurboEngineCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {turboCards.map((card) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20, rotateX: -15 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{
            delay: card.delay,
            duration: 0.5,
            type: "spring",
            damping: 20,
          }}
          whileHover={{
            scale: 1.02,
            rotateX: 5,
            rotateY: 5,
            transition: { duration: 0.2 },
          }}
          style={{ transformStyle: "preserve-3d", perspective: 1000 }}
          className="group relative cursor-pointer"
        >
          {/* Shimmer border */}
          <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 blur-sm transition-opacity duration-500 group-hover:opacity-100 shimmer-border" />

          {/* Card content */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 group-hover:border-white/20 group-hover:bg-white/10">
            {/* Background gradient */}
            <div
              className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${card.gradient} opacity-20 blur-2xl transition-all duration-500 group-hover:opacity-40 group-hover:scale-150`}
            />

            {/* Icon */}
            <div
              className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${card.gradient} p-3`}
            >
              <card.icon className="h-6 w-6 text-white" />
            </div>

            {/* Text */}
            <h3 className="mb-1 text-lg font-semibold text-white">
              {card.title}
            </h3>
            <p className="text-sm text-white/50">{card.description}</p>

            {/* Hover indicator */}
            <div className="mt-4 flex items-center gap-2 text-xs text-white/30 transition-colors group-hover:text-cyan-400">
              <span>Click to activate</span>
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                →
              </motion.span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
