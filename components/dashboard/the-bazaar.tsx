"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Eye,
  ShoppingCart,
  Plus,
  DollarSign,
  Clock,
  CheckCircle,
  FileText,
  TrendingUp,
  Award,
  Sparkles,
} from "lucide-react";

interface NoteItem {
  id: string;
  title: string;
  author: string;
  authorRating: number;
  price: number;
  subject: string;
  downloads: number;
  preview: string;
  isTopRated?: boolean;
}

interface BountyRequest {
  id: string;
  title: string;
  requester: string;
  budget: number;
  deadline: string;
  claims: number;
  subject: string;
}

const masterNotes: NoteItem[] = [
  {
    id: "1",
    title: "Complete Organic Chemistry Notes",
    author: "Dr. Sarah Chen",
    authorRating: 4.9,
    price: 12.99,
    subject: "Chemistry",
    downloads: 2847,
    preview: "Comprehensive coverage of all reactions, mechanisms, and synthesis pathways...",
    isTopRated: true,
  },
  {
    id: "2",
    title: "Linear Algebra Masterclass",
    author: "Prof. James Liu",
    authorRating: 4.8,
    price: 9.99,
    subject: "Mathematics",
    downloads: 1923,
    preview: "From vectors to eigenvalues - everything you need for advanced linear algebra...",
  },
  {
    id: "3",
    title: "CS50 Complete Study Guide",
    author: "Alex Rivera",
    authorRating: 4.7,
    price: 7.99,
    subject: "Computer Science",
    downloads: 3421,
    preview: "Week-by-week breakdown with code examples and problem solutions...",
    isTopRated: true,
  },
  {
    id: "4",
    title: "MCAT Biology Condensed",
    author: "Dr. Emily Park",
    authorRating: 4.9,
    price: 14.99,
    subject: "Biology",
    downloads: 1567,
    preview: "High-yield MCAT content with mnemonics and visual aids...",
  },
];

const bountyRequests: BountyRequest[] = [
  {
    id: "1",
    title: "Need Notes for CS50 Week 4",
    requester: "Jordan K.",
    budget: 20,
    deadline: "2 days",
    claims: 3,
    subject: "Computer Science",
  },
  {
    id: "2",
    title: "Biochemistry Enzyme Kinetics Summary",
    requester: "Maya P.",
    budget: 15,
    deadline: "4 days",
    claims: 1,
    subject: "Biochemistry",
  },
  {
    id: "3",
    title: "Physics 101 - Electromagnetism",
    requester: "Sam T.",
    budget: 25,
    deadline: "1 week",
    claims: 5,
    subject: "Physics",
  },
];

const topSellers = [
  { name: "Dr. Sarah Chen", sales: 847, rating: 4.9, avatar: "SC" },
  { name: "Prof. James Liu", sales: 623, rating: 4.8, avatar: "JL" },
  { name: "Alex Rivera", sales: 512, rating: 4.7, avatar: "AR" },
];

export function TheBazaar() {
  const [activeTab, setActiveTab] = useState<"notes" | "bounty">("notes");
  const [selectedNote, setSelectedNote] = useState<NoteItem | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  const handlePurchase = (noteId: string) => {
    setPurchaseSuccess(noteId);
    setTimeout(() => setPurchaseSuccess(null), 2000);
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">The Bazaar</h1>
        <p className="text-white/40">Premium notes marketplace</p>
      </div>

      {/* Verified Experts Badge */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-white/10 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20">
          <Award className="h-6 w-6 text-cyan-400" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-white">Verified Experts Only</h3>
            <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs font-medium text-cyan-400">
              Trusted
            </span>
          </div>
          <p className="text-sm text-white/40">All sellers are vetted scholars with proven expertise</p>
        </div>
      </div>

      {/* Top Sellers */}
      <div className="mb-6">
        <h2 className="mb-3 text-sm font-medium text-white/60">Top Rated Sellers</h2>
        <div className="flex gap-3">
          {topSellers.map((seller, index) => (
            <motion.div
              key={seller.name}
              whileHover={{ y: -4 }}
              className="flex flex-1 items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
            >
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-sm font-bold text-white">
                  {seller.avatar}
                </div>
                {index === 0 && (
                  <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-xs">
                    1
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{seller.name}</p>
                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span>{seller.sales} sales</span>
                  <span className="flex items-center gap-0.5 text-yellow-400">
                    <Star className="h-3 w-3 fill-current" />
                    {seller.rating}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setActiveTab("notes")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "notes"
              ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white"
              : "text-white/40 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FileText className="h-4 w-4" />
          Master Notes
        </button>
        <button
          onClick={() => setActiveTab("bounty")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "bounty"
              ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white"
              : "text-white/40 hover:bg-white/5 hover:text-white"
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Bounty Board
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "notes" ? (
          <motion.div
            key="notes"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {masterNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onPreview={() => setSelectedNote(note)}
                onPurchase={() => handlePurchase(note.id)}
                isPurchased={purchaseSuccess === note.id}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="bounty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Post Bounty Button */}
            <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 py-4 text-white/60 transition-all hover:border-cyan-500/50 hover:bg-cyan-500/5 hover:text-cyan-400">
              <Plus className="h-5 w-5" />
              Post a Bounty Request
            </button>

            {bountyRequests.map((bounty) => (
              <BountyCard key={bounty.id} bounty={bounty} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {selectedNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedNote(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0a0a0a] p-6"
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedNote.title}</h3>
                  <p className="text-white/40">by {selectedNote.author}</p>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-bold text-emerald-400">
                  ${selectedNote.price}
                </span>
              </div>

              <div className="mb-6 rounded-xl bg-white/5 p-4">
                <p className="text-sm text-white/70">{selectedNote.preview}</p>
                <p className="mt-4 text-center text-xs text-white/30">
                  Preview limited. Purchase for full access.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedNote(null)}
                  className="flex-1 rounded-xl border border-white/10 py-3 text-white/60 transition-all hover:bg-white/5"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handlePurchase(selectedNote.id);
                    setSelectedNote(null);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3 font-medium text-white"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Purchase
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NoteCard({
  note,
  onPreview,
  onPurchase,
  isPurchased,
}: {
  note: NoteItem;
  onPreview: () => void;
  onPurchase: () => void;
  isPurchased: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.02, rotateX: 2, rotateY: 2 }}
      style={{ transformStyle: "preserve-3d" }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:border-white/20"
    >
      {/* Top Rated Badge */}
      {note.isTopRated && (
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-yellow-500/20 px-2 py-1 text-xs font-medium text-yellow-400">
          <Star className="h-3 w-3 fill-current" />
          Top Rated
        </div>
      )}

      {/* Corner Gradient */}
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="mb-3">
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/60">
          {note.subject}
        </span>
      </div>

      <h3 className="mb-2 font-bold text-white">{note.title}</h3>

      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-white/60">{note.author}</span>
        <span className="flex items-center gap-1 text-sm text-yellow-400">
          <Star className="h-3 w-3 fill-current" />
          {note.authorRating}
        </span>
        <span className="text-sm text-white/40">{note.downloads} downloads</span>
      </div>

      {/* Price Badge */}
      <div className="mb-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-500/20 to-emerald-500/10 px-3 py-1">
        <DollarSign className="h-4 w-4 text-emerald-400" />
        <span className="text-lg font-bold text-emerald-400">{note.price}</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={onPreview}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm text-white/70 backdrop-blur-sm transition-all hover:bg-white/10"
        >
          <Eye className="h-4 w-4" />
          Preview
        </button>
        <motion.button
          onClick={onPurchase}
          animate={isPurchased ? { scale: [1, 1.1, 1] } : {}}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all ${
            isPurchased
              ? "bg-emerald-500 text-white"
              : "bg-gradient-to-r from-cyan-500 to-purple-600 text-white"
          }`}
        >
          {isPurchased ? (
            <>
              <CheckCircle className="h-4 w-4" />
              Purchased!
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Purchase
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}

function BountyCard({ bounty }: { bounty: BountyRequest }) {
  return (
    <motion.div
      whileHover={{ x: 4 }}
      className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-all hover:border-white/20"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/60">
              {bounty.subject}
            </span>
            <span className="flex items-center gap-1 text-xs text-white/40">
              <Clock className="h-3 w-3" />
              {bounty.deadline}
            </span>
          </div>
          <h3 className="mb-1 font-medium text-white">{bounty.title}</h3>
          <p className="text-sm text-white/40">Posted by {bounty.requester}</p>
        </div>

        <div className="text-right">
          <div className="rounded-full bg-emerald-500/20 px-3 py-1 text-lg font-bold text-emerald-400">
            ${bounty.budget}
          </div>
          <p className="mt-1 text-xs text-white/40">{bounty.claims} claims</p>
        </div>
      </div>

      <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500/10 to-purple-500/10 py-2 text-sm font-medium text-white transition-all hover:from-cyan-500/20 hover:to-purple-500/20">
        <Sparkles className="h-4 w-4 text-cyan-400" />
        Claim Bounty
      </button>
    </motion.div>
  );
}
