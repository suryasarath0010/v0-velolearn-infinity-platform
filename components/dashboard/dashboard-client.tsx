"use client";

import { useState, useSyncExternalStore } from "react";
import { Sidebar, SidebarContent, type AccountInfo, type NavView } from "@/components/dashboard/sidebar";
import { chatStorageKey } from "@/lib/chat-storage";
import { Header } from "@/components/dashboard/header";
import { AIChatWorkspace } from "@/components/dashboard/ai-chat-workspace";
import { SourcesPanel } from "@/components/dashboard/sources-panel";
import { LibraryPanel } from "@/components/dashboard/library-panel";
import {
  learningLibraryKey,
  readLearningLibrary,
} from "@/lib/learning-library";
import { MouseGlow } from "@/components/dashboard/mouse-glow";
import { applyBionicReading } from "@/components/dashboard/bionic-toggle";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CheckCircle2, Clock, MinusCircle } from "lucide-react";

type Status = "working" | "prototype" | "not-connected" | "soon";

const baseStatusItems: { label: string; detail: string; status: Status }[] = [
  { label: "PDF text reading", detail: "Upload a PDF in Sources and see the text VeloLearn extracts.", status: "working" },
  { label: "AI chat workspace", detail: "The interface works. Replies are placeholders, not real AI.", status: "prototype" },
  { label: "AI study notes, summaries and questions", detail: "Needs an AI service to be connected first.", status: "not-connected" },
  { label: "YouTube, video and audio sources", detail: "Planned.", status: "soon" },
];

const statusStyle: Record<Status, { text: string; className: string; icon: typeof Clock }> = {
  working: { text: "Working", className: "text-emerald-300 border-emerald-300/30 bg-emerald-300/10", icon: CheckCircle2 },
  prototype: { text: "Prototype", className: "text-amber-200 border-amber-200/30 bg-amber-300/10", icon: Clock },
  "not-connected": { text: "Not connected", className: "text-white/60 border-white/15 bg-white/5", icon: MinusCircle },
  soon: { text: "Coming soon", className: "text-white/50 border-white/10 bg-white/[0.03]", icon: Clock },
};

const titles: Record<NavView, { title: string; subtitle: string }> = {
  dashboard: { title: "Overview", subtitle: "An honest view of what works today" },
  sources: { title: "Sources", subtitle: "Bring in something to learn from" },
  chat: { title: "AI Chat", subtitle: "Prototype workspace" },
  library: { title: "Learning Library", subtitle: "Real PDF extracts saved in this browser" },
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
    (notify) => {
      window.addEventListener("storage", notify);
      return () => window.removeEventListener("storage", notify);
    },
    () => readLearningLibrary(key).length,
    () => null,
  );
}

export interface DashboardUser {
  id: string;
  email: string | null;
}

export function DashboardClient({ user }: { user: DashboardUser | null }) {
  const account: AccountInfo = user
    ? { state: "signed-in", email: user.email }
    : { state: "unconfigured" };
  const statusItems = [
    ...baseStatusItems.slice(0, 1),
    user
      ? {
          label: "Sign-in and account",
          detail: "You're signed in. Your chats and files are still not saved to your account.",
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

  function changeView(view: NavView) {
    setActiveView(view);
    setMenuOpen(false);
  }

  const bionic = (text: string) => (bionicEnabled ? applyBionicReading(text) : text);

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
          <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
            <section aria-labelledby="status-heading">
              <h2 id="status-heading" className="text-2xl font-bold text-white">
                {bionic("What works today")}
              </h2>
              <p className="mt-1 text-sm text-white/50">
                VeloLearn is being built in the open. This list shows what is real, what is a
                prototype, and what isn&apos;t available yet.
              </p>
              <ul className="mt-5 space-y-3">
                {statusItems.map((item) => {
                  const s = statusStyle[item.status];
                  return (
                    <li
                      key={item.label}
                      className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{bionic(item.label)}</p>
                        <p className="mt-0.5 text-xs text-white/45">{item.detail}</p>
                      </div>
                      <span
                        className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${s.className}`}
                      >
                        <s.icon className="h-3.5 w-3.5" />
                        {s.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm font-medium text-white/80">Your activity</p>
              <p className="mt-1 text-sm text-white/45" data-testid="activity-empty">
                {chatCount && chatCount > 0 || libraryCount && libraryCount > 0
                  ? [
                      chatCount && chatCount > 0
                        ? `${chatCount} prototype chat${chatCount === 1 ? "" : "s"}`
                        : null,
                      libraryCount && libraryCount > 0
                        ? `${libraryCount} saved source${libraryCount === 1 ? "" : "s"}`
                        : null,
                    ].filter(Boolean).join(" and ") + " stored only in this browser."
                  : "Nothing yet. Read a PDF or open the prototype chat to start a local learning workspace."}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => changeView("sources")}
                  className="rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 px-5 py-2 text-sm font-semibold text-black"
                >
                  Read a PDF
                </button>
                <button
                  type="button"
                  onClick={() => changeView("chat")}
                  className="rounded-full border border-white/15 px-5 py-2 text-sm text-white/80 hover:text-white"
                >
                  Open the chat prototype
                </button>
              </div>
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
