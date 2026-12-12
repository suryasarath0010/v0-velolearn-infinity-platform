"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Command,
  Database,
  MessageCircle,
  Users,
  Store,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

export type NavView = "dashboard" | "vault" | "chat" | "lounge" | "bazaar";

interface SidebarProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
  activeView: NavView;
  onViewChange: (view: NavView) => void;
}

const navItems: { icon: typeof Command; label: string; view: NavView; description: string }[] = [
  {
    icon: Command,
    label: "Dashboard",
    view: "dashboard",
    description: "Command center",
  },
  {
    icon: Database,
    label: "The Vault",
    view: "vault",
    description: "Your files",
  },
  {
    icon: MessageCircle,
    label: "AI Chat",
    view: "chat",
    description: "Personal learning companion",
  },
  {
    icon: Users,
    label: "The Lounge",
    view: "lounge",
    description: "Social hub",
  },
  {
    icon: Store,
    label: "The Bazaar",
    view: "bazaar",
    description: "Marketplace",
  },
];

export function Sidebar({ focusMode, onToggleFocusMode, activeView, onViewChange }: SidebarProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {!focusMode && (
        <motion.aside
          initial={{ x: -288, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -288, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed left-0 top-0 z-40 h-screen w-72 border-r border-white/10 bg-[#000000] backdrop-blur-3xl"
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

          {/* Active Scholars Counter */}
          <div className="mx-4 mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-sm font-medium text-white">12,847</span>
            </div>
            <span className="text-xs text-white/40">Active Scholars</span>
          </div>

          {/* Navigation */}
          <nav className="mt-4 flex flex-col gap-1 p-4">
            {navItems.map((item) => (
              <motion.button
                key={item.label}
                onClick={() => onViewChange(item.view)}
                onMouseEnter={() => setHoveredItem(item.label)}
                onMouseLeave={() => setHoveredItem(null)}
                whileHover={{ x: 4 }}
                className={`group relative flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-300 ${
                  activeView === item.view
                    ? "bg-gradient-to-r from-cyan-500/10 to-purple-500/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                {/* Active indicator */}
                {activeView === item.view && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-cyan-400 to-purple-600"
                  />
                )}

                <item.icon
                  className={`h-5 w-5 transition-colors ${
                    activeView === item.view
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

                {/* Notification badges for social features */}
                {item.view === "lounge" && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-xs font-bold text-black">
                    3
                  </span>
                )}
                {item.view === "bazaar" && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-purple-500 text-xs font-bold text-white">
                    5
                  </span>
                )}

                {/* Hover glow */}
                {hoveredItem === item.label && activeView !== item.view && (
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

          {/* Verified Expert Badge */}
          <div className="mx-4 mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-cyan-500/20 to-purple-500/20">
                <Sparkles className="h-4 w-4 text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Verified Expert</p>
                <p className="text-xs text-white/40">Level 3 Scholar</p>
              </div>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-cyan-400 to-purple-600" />
            </div>
            <p className="mt-1 text-xs text-white/40">2,450 / 3,000 XP to Level 4</p>
          </div>

          {/* Focus Mode Toggle */}
          <div className="border-t border-white/10 p-4">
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
