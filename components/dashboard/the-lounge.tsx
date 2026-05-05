"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  MessageCircle,
  Sparkles,
  Search,
  Video,
  BookOpen,
  Zap,
  Send,
} from "lucide-react";

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: "studying" | "available" | "away";
  subject?: string;
}

interface StudyCell {
  id: string;
  name: string;
  subject: string;
  members: number;
  isLive: boolean;
}

const friends: Friend[] = [
  { id: "1", name: "Alex Chen", avatar: "AC", status: "studying", subject: "Organic Chemistry" },
  { id: "2", name: "Maya Patel", avatar: "MP", status: "available" },
  { id: "3", name: "Jordan Kim", avatar: "JK", status: "studying", subject: "Linear Algebra" },
  { id: "4", name: "Sam Rivera", avatar: "SR", status: "away" },
  { id: "5", name: "Taylor Wu", avatar: "TW", status: "studying", subject: "Machine Learning" },
];

const studyCells: StudyCell[] = [
  { id: "1", name: "Chem Lab Squad", subject: "Organic Chemistry", members: 8, isLive: true },
  { id: "2", name: "Math Masters", subject: "Linear Algebra", members: 12, isLive: true },
  { id: "3", name: "CS50 Study Group", subject: "Computer Science", members: 24, isLive: false },
];

const aiInsights = [
  "Pro tip: Alex just reviewed Fischer projections - ask them about it!",
  "You and Maya both struggled with eigenvalues. Study together?",
  "The Math Masters cell has a 94% retention rate. Join them!",
];

export function TheLounge() {
  const [activeTab, setActiveTab] = useState<"friends" | "cells">("friends");
  const [showBuddyMatch, setShowBuddyMatch] = useState(false);
  const [aiMessage, setAiMessage] = useState(aiInsights[0]);
  const [chatMessage, setChatMessage] = useState("");

  const onlineCount = friends.filter((f) => f.status !== "away").length;

  return (
    <div className="flex h-full flex-col">
      {/* Header with Active Scholars Counter */}
      <div className="border-b border-white/10 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">The Lounge</h2>
          <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">
            <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-emerald-400">
              {onlineCount} Active Scholars
            </span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2">
          {["friends", "cells"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as "friends" | "cells")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white"
                  : "text-white/40 hover:bg-white/5 hover:text-white"
              }`}
            >
              {tab === "friends" ? "Friends Online" : "Study Cells"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {activeTab === "friends" ? (
            <motion.div
              key="friends"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-2"
            >
              {friends.map((friend) => (
                <motion.div
                  key={friend.id}
                  whileHover={{ x: 4 }}
                  className="group flex items-center gap-3 rounded-xl p-3 transition-all hover:bg-white/5"
                >
                  {/* Avatar with Glow */}
                  <div className="relative">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                        friend.status === "studying"
                          ? "bg-cyan-500/20 text-cyan-400"
                          : friend.status === "available"
                            ? "bg-purple-500/20 text-purple-400"
                            : "bg-white/10 text-white/40"
                      }`}
                    >
                      {friend.avatar}
                    </div>
                    {/* Glow Effect */}
                    {friend.status !== "away" && (
                      <div
                        className={`absolute -inset-1 -z-10 rounded-full blur-md ${
                          friend.status === "studying"
                            ? "bg-cyan-400/30"
                            : "bg-purple-400/30"
                        }`}
                      />
                    )}
                    {/* Status Dot */}
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-black ${
                        friend.status === "studying"
                          ? "bg-cyan-400"
                          : friend.status === "available"
                            ? "bg-purple-400"
                            : "bg-white/30"
                      }`}
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{friend.name}</p>
                    <p className="text-xs text-white/40">
                      {friend.status === "studying"
                        ? `Studying ${friend.subject}`
                        : friend.status === "available"
                          ? "Available for hire"
                          : "Away"}
                    </p>
                  </div>

                  {friend.status === "studying" && (
                    <button className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400 opacity-0 transition-all hover:bg-cyan-500/20 group-hover:opacity-100">
                      <Video className="h-4 w-4" />
                    </button>
                  )}
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="cells"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3"
            >
              {studyCells.map((cell) => (
                <motion.div
                  key={cell.id}
                  whileHover={{ scale: 1.02 }}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-all hover:border-white/20"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-white">{cell.name}</h3>
                        {cell.isLive && (
                          <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                            LIVE
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-white/40">{cell.subject}</p>
                    </div>
                    <div className="flex items-center gap-1 text-white/40">
                      <Users className="h-4 w-4" />
                      <span className="text-xs">{cell.members}</span>
                    </div>
                  </div>
                  <button className="mt-3 w-full rounded-lg bg-gradient-to-r from-cyan-500/10 to-purple-500/10 py-2 text-sm font-medium text-white transition-all hover:from-cyan-500/20 hover:to-purple-500/20">
                    Join Cell
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Buddy Chat Bubble */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 p-3">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <span className="text-xs font-medium text-cyan-400">AI Buddy</span>
          </div>
          <p className="text-sm text-white/70">{aiMessage}</p>
        </div>

        {/* Buddy Match Button */}
        <button
          onClick={() => setShowBuddyMatch(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3 text-sm font-medium text-white transition-all hover:from-cyan-400 hover:to-purple-500"
        >
          <Zap className="h-4 w-4" />
          AI-Match Study Buddy
        </button>
      </div>

      {/* Buddy Match Modal */}
      <AnimatePresence>
        {showBuddyMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowBuddyMatch(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a0a0a] p-6"
            >
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20">
                  <Search className="h-8 w-8 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Find Your Study Buddy</h3>
                <p className="mt-2 text-sm text-white/40">
                  AI will match you with students studying the same subject
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="What are you studying? (e.g., Organic Chemistry)"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:border-cyan-500/50 focus:outline-none"
                />
                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3 font-medium text-white">
                  <Sparkles className="h-4 w-4" />
                  Find Matches
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
