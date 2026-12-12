"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

export const SOCRATIC_GHOST_PERSONA = {
  name: "Socratic Ghost",
  introduction:
    "I am the Socratic Ghost. I will not give you answers, but I will guide you to discover them yourself. What concept are you struggling with today?",
  modeDescription: "Learn through questions, assumptions, evidence, and discovery",
  guidance:
    "The Ghost guides with questions, never answers.",
};

interface Message {
  id: string;
  role: "user" | "ghost";
  content: string;
}

const socraticResponses = [
  "What do you think would happen if you approached this from a different angle?",
  "Can you break this down into smaller, more manageable questions?",
  "What assumptions are you making here? Are they all valid?",
  "How does this concept connect to something you already understand?",
  "If you had to teach this to someone else, where would you start?",
  "What evidence supports your current understanding?",
  "Is there a simpler way to think about this problem?",
  "What would challenge your current perspective on this?",
];

interface SocraticGhostProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function SocraticGhost({ isOpen, onToggle }: SocraticGhostProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ghost",
      content:
        "I am the Socratic Ghost. I will not give you answers, but I will guide you to discover them yourself. What concept are you struggling with today?",
    },
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    const ghostResponse: Message = {
      id: (Date.now() + 1).toString(),
      role: "ghost",
      content:
        socraticResponses[Math.floor(Math.random() * socraticResponses.length)],
    };

    setMessages((prev) => [...prev, userMessage, ghostResponse]);
    setInput("");
  };

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`fixed bottom-24 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-2xl transition-all ${
          isOpen
            ? "bg-purple-600 text-white"
            : "bg-gradient-to-br from-purple-600 to-cyan-500 text-white"
        }`}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
        {!isOpen && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-[10px] font-bold text-black">
            ?
          </span>
        )}
      </motion.button>

      {/* Slide-out Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggle}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-[#0a0a0a]/95 backdrop-blur-xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500">
                      <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#0a0a0a] bg-emerald-400" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-white">Socratic Ghost</h2>
                    <p className="text-xs text-white/40">
                      Guiding through inquiry
                    </p>
                  </div>
                </div>
                <button
                  onClick={onToggle}
                  className="rounded-lg p-2 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex flex-col gap-4">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${
                        message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                          message.role === "user"
                            ? "bg-cyan-500 text-black"
                            : "border border-white/10 bg-white/5 text-white"
                        }`}
                      >
                        {message.role === "ghost" && (
                          <div className="mb-1 flex items-center gap-1 text-xs text-purple-400">
                            <Sparkles className="h-3 w-3" />
                            <span>Socratic Inquiry</span>
                          </div>
                        )}
                        <p className="text-sm leading-relaxed">
                          {message.content}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Input */}
              <div className="border-t border-white/10 p-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Ask the Ghost..."
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-all focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20"
                  />
                  <motion.button
                    onClick={handleSend}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 text-white"
                  >
                    <Send className="h-5 w-5" />
                  </motion.button>
                </div>
                <p className="mt-2 text-center text-xs text-white/30">
                  The Ghost guides with questions, never answers.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
