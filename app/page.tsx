"use client";

import dynamic from "next/dynamic";
import { HeroIntro } from "@/components/intro/hero-intro";

const TransformationSection = dynamic(() => import("@/components/intro/transformation-section").then(m => ({ default: m.TransformationSection })), { loading: () => null });
const NotePreview = dynamic(() => import("@/components/intro/note-preview").then(m => ({ default: m.NotePreview })), { loading: () => null });
const SocialProof = dynamic(() => import("@/components/intro/social-proof").then(m => ({ default: m.SocialProof })), { loading: () => null });

export default function IntroductionPage() {
  return (
    <div className="relative min-h-screen bg-[#000000]">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[#000000]" />
        {/* Static gradient blobs */}
        <div
          className="gradient-blob absolute -left-1/4 -top-1/4 h-[800px] w-[800px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(0, 255, 255, 0.08) 0%, transparent 70%)",
          }}
        />
        <div
          className="gradient-blob absolute -bottom-1/4 -right-1/4 h-[800px] w-[800px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(138, 43, 226, 0.08) 0%, transparent 70%)",
            animationDelay: "4s",
          }}
        />
        <div
          className="gradient-blob absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%)",
            animationDelay: "2s",
          }}
        />
      </div>

      {/* Main content */}
      <main>
        <HeroIntro />
        <SocialProof />
        <TransformationSection />
        <NotePreview />
        
        {/* Bottom CTA Section */}
        <section className="px-6 py-24 text-center">
          <h2 className="mb-6 text-balance text-3xl font-black text-white md:text-4xl">
            Ready to transform how you learn?
          </h2>
          <p className="mx-auto mb-10 max-w-lg text-white/50">
            Join millions of students using VeloLearn to ace their exams.
          </p>
          <button className="rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 px-12 py-4 text-lg font-bold text-white shadow-lg shadow-purple-500/25 transition-all hover:shadow-xl hover:shadow-purple-500/30">
            Get Started Free
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8">
        <div className="mx-auto max-w-6xl text-center text-sm text-white/30">
          <p>VeloLearn AI - Transform lectures into mastery.</p>
        </div>
      </footer>
    </div>
  );
}
