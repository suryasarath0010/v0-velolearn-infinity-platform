"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Command,
  Database,
  MessageCircle,
  Headphones,
  BarChart3,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

const navItems = [
  {
    icon: Command,
    label: "Command Center",
    active: true,
    description: "Central hub",
  },
  {
    icon: Database,
    label: "The Knowledge Vault",
    active: false,
    description: "Your brain backup",
  },
  {
    icon: MessageCircle,
    label: "Socratic Ghost",
    active: false,
    description: "AI tutor chat",
  },
  {
    icon: Headphones,
    label: "Audio Pods",
    active: false,
    description: "Generated podcasts",
  },
  {
    icon: BarChart3,
    label: "Neural Analytics",
    active: false,
    description: "Learning metrics",
  },
];

export function Sidebar({ focusMode, onToggleFocusMode }: SidebarProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {!focusMode && (
        <motion.aside
          initial={{ x: -272, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -272, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed left-0 top-0 z-40 h-screen w-68 border-r border-white/10 bg-[#000000] backdrop-blur-xl"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
            <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 p-[1px]">
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-black">
                <Sparkles className="h-5 w-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                VeloLearn<span className="text-cyan-400">AI</span>
              </h1>
              <p className="text-xs text-white/40">Cognitive OS v2.0</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-1 p-4">
            {navItems.map((item) => (
              <motion.button
                key={item.label}
                onMouseEnter={() => setHoveredItem(item.label)}
                onMouseLeave={() => setHoveredItem(null)}
                whileHover={{ x: 4 }}
                className={`group relative flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-300 ${
                  item.active
                    ? "bg-gradient-to-r from-cyan-500/10 to-purple-500/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                {/* Active indicator */}
                {item.active && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-cyan-400 to-purple-600"
                  />
                )}

                <item.icon
                  className={`h-5 w-5 transition-colors ${
                    item.active
                      ? "text-cyan-400"
                      : "text-white/40 group-hover:text-cyan-400"
                  }`}
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-xs text-white/30">
                    {item.description}
                  </span>
                </div>

                {/* Hover glow */}
                {hoveredItem === item.label && !item.active && (
                  <motion.div
                    layoutId="hoverGlow"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-cyan-500/5 to-purple-500/5"
                  />
                )}
              </motion.button>
            ))}
          </nav>

          {/* Focus Mode Toggle */}
          <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-4">
            <button
              onClick={onToggleFocusMode}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm text-white/60 transition-all hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Focus Mode</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
