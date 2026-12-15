"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Sidebar, SidebarContent, type AccountInfo, type NavView } from "@/components/dashboard/sidebar";
import { chatStorageKey } from "@/lib/chat-storage";
import { Header } from "@/components/dashboard/header";
import { AIChatWorkspace } from "@/components/dashboard/ai-chat-workspace";
import { SourcesPanel } from "@/components/dashboard/sources-panel";
import { LibraryPanel } from "@/components/dashboard/library-panel";
import { UsageCard } from "@/components/dashboard/usage-card";
import {
  learningLibraryKey,
  readLearningLibrary,
  subscribeToLearningLibrary,
} from "@/lib/learning-library";
import { MouseGlow } from "@/components/dashboard/mouse-glow";
import { applyBionicReading } from "@/components/dashboard/bionic-toggle";
import Link from "next/link";
import type { StoredOnboardingProfile } from "@/lib/onboarding/profile";
import { buildDashboardRecommendations } from "@/lib/dashboard/recommendations";
import { clearLearningActivity, learningActivityKey, parseLearningActivity, readLearningActivitySnapshot, recordLearningActivity, subscribeToLearningActivity } from "@/lib/learning-activity";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Clock,
  FileText,
  MessageCircle,
  MinusCircle,
  Sparkles,
} from "lucide-react";

type Status = "working" | "prototype" | "not-connected" | "soon";

const baseStatusItems: { label: string; detail: string; status: Status }[] = [
  { label: "PDF text reading", detail: "Upload a PDF and read the text VeloLearn can extract.", status: "working" },
  { label: "AI chat workspace", detail: "The workspace is usable, but replies are labelled prototype responses.", status: "prototype" },
  { label: "AI study notes, summaries and questions", detail: "Needs an AI service to be connected first.", status: "not-connected" },
  { label: "YouTube, video and audio sources", detail: "These source types are planned, but aren't available yet.", status: "soon" },
];

const statusStyle: Record<Status, { text: string; className: string; icon: typeof Clock }> = {
  working: { text: "Working", className: "text-emerald-300 border-emerald-300/30 bg-emerald-300/10", icon: CheckCircle2 },
  prototype: { text: "Prototype", className: "text-amber-200 border-amber-200/30 bg-amber-300/10", icon: Clock },
  "not-connected": { text: "Not connected", className: "text-white/60 border-white/15 bg-white/5", icon: MinusCircle },
  soon: { text: "Coming soon", className: "text-white/50 border-white/10 bg-white/[0.03]", icon: Clock },
};

const titles: Record<NavView, { title: string; subtitle: string }> = {
  dashboard: { title: "Your learning space", subtitle: "A place to explore, understand and grow" },
  sources: { title: "Sources", subtitle: "Bring in something to learn from" },
  library: { title: "Learning Library", subtitle: "PDF text previews saved in this browser" },
  chat: { title: "AI Chat", subtitle: "A learning conversation prototype" },
};

function readChatCount(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return null;
  }
}

// Read-only count of chats stored in this browser. Never sent anywhere.
function useLocalChatCount(key: string): number | null {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener("storage", notify);
      return () => window.removeEventListener("storage", notify);
    },
    () => readChatCount(key),
    () => null,
  );
}

function useLocalLibraryCount(key: string): number | null {
  return useSyncExternalStore(
    subscribeToLearningLibrary,
    () => readLearningLibrary(key).length,
    () => null,
  );
}

export interface DashboardUser {
  id: string;
  email: string | null;
}

export function DashboardClient({ user, onboardingProfile = null }: { user: DashboardUser | null; onboardingProfile?: StoredOnboardingProfile | null }) {
  const account: AccountInfo = user
    ? { state: "signed-in", email: user.email }
    : { state: "unconfigured" };
  const statusItems = [
    ...baseStatusItems.slice(0, 1),
    user
      ? {
          label: "Sign-in and account",
          detail: "You're signed in. Chats and files are not yet saved to your account.",
          status: "working" as Status,
        }
      : {
          label: "Accounts and saved data",
          detail: "Not set up on this deployment yet. Nothing is stored on a server.",
          status: "not-connected" as Status,
        },
    ...baseStatusItems.slice(1),
  ];
  const [focusMode, setFocusMode] = useState(false);
  const [bionicEnabled, setBionicEnabled] = useState(false);
  const [activeView, setActiveView] = useState<NavView>("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const chatCount = useLocalChatCount(chatStorageKey(user?.id));
  const libraryCount = useLocalLibraryCount(learningLibraryKey(user?.id));
  const activityKey = learningActivityKey(user?.id);
  const activitySnapshot = useSyncExternalStore(
    subscribeToLearningActivity,
    () => readLearningActivitySnapshot(activityKey),
    () => "[]",
  );
  const activityEvents = parseLearningActivity(activitySnapshot);

  useEffect(() => {
    if (activeView === "chat") {
      recordLearningActivity(activityKey, "chat_workspace_opened");
    }
  }, [activeView, activityKey]);

  function changeView(view: NavView) {
    setActiveView(view);
    setMenuOpen(false);
  }

  const bionic = (text: string) => (bionicEnabled ? applyBionicReading(text) : text);
  const learner = onboardingProfile?.data;
  const roleLabels: Record<string, string> = { school: "School student", university: "University learner", professional: "Professional", self_learner: "Self-learner", teacher: "Teacher" };
  const roleSummary = learner?.roles.map((role) => roleLabels[role]).join(" · ");
  const focusSummary = learner?.learningGoals.slice(0, 2).join(" · ");
  const profileSubjects = [...(learner?.subjects ?? []), ...(learner?.otherSubject ? [learner.otherSubject] : [])];
  const recommendations = buildDashboardRecommendations({
    roles: user ? learner?.roles ?? [] : [],
    subjects: user ? profileSubjects : [],
    learningGoals: user ? learner?.learningGoals ?? [] : [],
    savedSourceCount: libraryCount ?? 0,
    prototypeChatCount: chatCount ?? 0,
  });
  const activityReady = chatCount !== null && libraryCount !== null;

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-black film-grain">
      <div className="fixed inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-black" />
        <div
          className="gradient-blob absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(0, 255, 255, 0.1) 0%, transparent 70%)" }}
        />
        <div
          className="gradient-blob absolute -bottom-1/4 -right-1/4 h-[600px] w-[600px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(138, 43, 226, 0.1) 0%, transparent 70%)", animationDelay: "4s" }}
        />
      </div>

      <MouseGlow />

      <Sidebar
        account={account}
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode(true)}
        activeView={activeView}
        onViewChange={changeView}
      />

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 border-white/10 bg-black p-0 text-white">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <SidebarContent account={account} activeView={activeView} onViewChange={changeView} />
        </SheetContent>
      </Sheet>

      <main
        className={`min-h-dvh min-w-0 transition-[margin] duration-300 ${
          focusMode ? "lg:ml-0" : "lg:ml-72"
        }`}
      >
        <Header
          bionicEnabled={bionicEnabled}
          onBionicToggle={() => setBionicEnabled((v) => !v)}
          focusMode={focusMode}
          onExitFocusMode={() => setFocusMode(false)}
          onOpenMenu={() => setMenuOpen(true)}
          title={titles[activeView].title}
          subtitle={titles[activeView].subtitle}
        />

        {activeView === "dashboard" && (
          <div className="mx-auto max-w-5xl space-y-8 px-4 py-7 sm:px-6 lg:py-10">
            <section className="relative overflow-hidden rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-cyan-400/[0.12] via-white/[0.035] to-purple-500/[0.12] p-6 sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-400/[0.08] blur-3xl" />
              <div className="relative max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-black/30 px-3 py-1.5 text-xs font-medium text-cyan-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Your next idea starts here
                </div>
                <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {bionic("What would you like to learn today?")}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/55 sm:text-base">
                  Bring a document, ask a question, or explore a new topic. Start wherever curiosity takes you.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => changeView("sources")}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-cyan-400 px-5 py-3 text-sm font-semibold text-black transition hover:brightness-110"
                  >
                    <FileText className="h-4 w-4" />
                    Learn from a PDF
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => changeView("chat")}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/[0.08]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Open learning chat
                  </button>
                </div>
              </div>
            </section>

            {user && <UsageCard />}

            {user && (
              <section aria-labelledby="personalised-heading" className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-cyan-200/75"><Sparkles className="h-3.5 w-3.5" />Your learning profile</div>
                    <h2 id="personalised-heading" className="mt-2 text-lg font-semibold text-white">
                      {learner?.roles.length ? "A space for your " + (learner.roles.length === 1 ? roleLabels[learner.roles[0]].toLowerCase() : "many ways of learning") : "Make this space yours"}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-white/50">{roleSummary || "Tell VeloLearn what you are learning and what you want to achieve. You can update these details whenever you like."}</p>
                  </div>
                  <Link href="/account" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-white/75 transition hover:border-cyan-300/40 hover:text-cyan-100">Edit profile <ArrowUpRight className="h-3.5 w-3.5" /></Link>
                </div>
                {(profileSubjects.length > 0 || focusSummary) && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profileSubjects.map((subject) => <span key={subject} className="rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] px-3 py-1.5 text-xs text-cyan-100/85">{subject}</span>)}
                    {focusSummary && <span className="rounded-full border border-purple-300/15 bg-purple-300/[0.06] px-3 py-1.5 text-xs text-purple-100/80">Focus: {focusSummary}</span>}
                  </div>
                )}
                {learner?.grade && <p className="mt-3 text-xs text-white/35">{learner.grade}{learner.system ? " · " + learner.system : ""}{learner.country ? " · " + learner.country : ""}</p>}
              </section>
            )}

            {activityReady && (
              <section aria-labelledby="recommendations-heading" className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-purple-200/75"><Sparkles className="h-3.5 w-3.5" />Picked for your next step</div>
                    <h2 id="recommendations-heading" className="mt-2 text-lg font-semibold text-white">Suggested next steps</h2>
                  </div>
                  <p className="text-xs text-white/35">Based on your profile and activity in this browser</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {recommendations.map((recommendation) => (
                    <article key={recommendation.id} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                      <h3 className="text-sm font-semibold text-white">{recommendation.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-white/55">{recommendation.description}</p>
                      <p className="mt-3 text-xs leading-5 text-cyan-100/60">Why this appears: {recommendation.reason}</p>
                      {recommendation.action === "account" ? (
                        <Link href={user ? "/account" : "/signup?next=%2Fonboarding"} className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-white/80 transition hover:border-cyan-300/40 hover:text-cyan-100">{recommendation.actionLabel}<ArrowUpRight className="h-3.5 w-3.5" /></Link>
                      ) : (
                        <button type="button" onClick={() => { if (recommendation.action !== "account") changeView(recommendation.action); }} className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-white/80 transition hover:border-cyan-300/40 hover:text-cyan-100">{recommendation.actionLabel}<ArrowUpRight className="h-3.5 w-3.5" /></button>
                      )}
                    </article>
                  ))}
                </div>
                <p className="text-[11px] text-white/30">These are simple, explainable suggestions. Your PDF text and chat contents are not used to generate them or sent to an AI provider.</p>
              </section>
            )}

            <section aria-labelledby="start-heading">
              <div className="mb-4">
                <h2 id="start-heading" className="text-lg font-semibold text-white">Choose a starting point</h2>
                <p className="mt-1 text-sm text-white/45">A couple of ways to begin learning with what&apos;s available today.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => changeView("sources")}
                  className="group flex min-h-40 items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-left transition hover:border-cyan-300/30 hover:bg-cyan-300/[0.045]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-base font-semibold text-white">Understand a document <ArrowUpRight className="h-4 w-4 text-white/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-200" /></span>
                    <span className="mt-2 block text-sm leading-6 text-white/45">Upload a text-based PDF and VeloLearn will extract its contents for you to read.</span>
                    <span className="mt-4 inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-2.5 py-1 text-[11px] font-medium text-emerald-200">Available now · PDF text reading</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => changeView("chat")}
                  className="group flex min-h-40 items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-left transition hover:border-purple-300/30 hover:bg-purple-300/[0.045]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-300/20 bg-purple-300/10 text-purple-200">
                    <BrainCircuit className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-base font-semibold text-white">Explore an idea <ArrowUpRight className="h-4 w-4 text-white/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-purple-200" /></span>
                    <span className="mt-2 block text-sm leading-6 text-white/45">Open the conversation workspace and try its learning modes. Responses are currently prototypes.</span>
                    <span className="mt-4 inline-flex rounded-full border border-amber-200/20 bg-amber-200/[0.06] px-2.5 py-1 text-[11px] font-medium text-amber-100">Prototype · no live AI connected</span>
                  </span>
                </button>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <BookOpen className="h-4 w-4 text-cyan-300" />
                    Your activity
                  </div>
                  {activityEvents.length > 0 && (
                    <button
                      type="button"
                      onClick={() => clearLearningActivity(activityKey)}
                      className="text-xs text-white/40 transition hover:text-white/75"
                    >
                      Clear history
                    </button>
                  )}
                </div>
                {activityEvents.length > 0 ? (
                  <ol className="mt-3 space-y-3" aria-label="Recent learning activity">
                    {activityEvents.slice(-5).reverse().map((event, index) => {
                      const label = event.type === "source_saved"
                        ? "Saved a PDF text preview"
                        : event.type === "source_preview_opened"
                          ? "Opened a saved PDF preview"
                          : event.type === "reading_session_completed"
                            ? "Finished a reading session · " + (event.durationSeconds && event.durationSeconds >= 60 ? Math.floor(event.durationSeconds / 60) + " min" : (event.durationSeconds ?? 0) + " sec")
                            : "Opened the prototype chat workspace";
                      return (
                        <li key={String(event.occurredAt) + "-" + event.type + "-" + index} className="flex items-start justify-between gap-3 text-sm">
                          <span className="text-white/65">{label}</span>
                          <time className="shrink-0 text-xs text-white/30" dateTime={new Date(event.occurredAt).toISOString()}>
                            {new Date(event.occurredAt).toLocaleDateString()}
                          </time>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-white/50" data-testid="activity-empty">
                    Your activity will appear here when you save or open a PDF preview, or visit the chat workspace.
                  </p>
                )}
                <p className="mt-4 text-xs text-white/30">Stored only in this browser. We record actions and dates, never document text, filenames or chat messages. This is activity history, not a mastery score.</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Sparkles className="h-4 w-4 text-purple-300" />
                  VeloLearn is growing
                </div>
                <p className="mt-2 text-sm leading-6 text-white/50">
                  We&apos;re building toward a learning space that can turn your materials and questions into deeper understanding.
                </p>
                <button
                  type="button"
                  onClick={() => changeView("sources")}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 transition hover:text-cyan-100"
                >
                  Bring in your first source <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </section>

            <section aria-labelledby="status-heading" className="border-t border-white/10 pt-7">
              <div className="mb-4">
                <h2 id="status-heading" className="text-lg font-semibold text-white">
                  {bionic("What works today")}
                </h2>
                <p className="mt-1 text-sm text-white/45">
                  A transparent view of what&apos;s available, what&apos;s a prototype and what&apos;s still being built.
                </p>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {statusItems.map((item) => {
                  const s = statusStyle[item.status];
                  return (
                    <li
                      key={item.label}
                      className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{bionic(item.label)}</p>
                        <p className="mt-1 text-xs leading-5 text-white/40">{item.detail}</p>
                      </div>
                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-medium ${s.className}`}>
                        <s.icon className="h-3 w-3" />
                        {s.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        )}

        {activeView === "sources" && <SourcesPanel userId={user?.id} />}
        {activeView === "library" && <LibraryPanel userId={user?.id} />}
        {activeView === "chat" && <AIChatWorkspace key={user?.id ?? "local"} userId={user?.id} />}
      </main>
    </div>
  );
}
