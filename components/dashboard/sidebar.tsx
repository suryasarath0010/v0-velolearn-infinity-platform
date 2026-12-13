"use client";

import Link from "next/link";
import { Command, FileText, Library, MessageCircle, Sparkles, Maximize2, UserRound } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";

export type NavView = "dashboard" | "sources" | "library" | "chat";

export type AccountInfo =
  | { state: "signed-in"; email: string | null }
  | { state: "unconfigured" };

const navItems: {
  icon: typeof Command;
  label: string;
  view: NavView;
  description: string;
}[] = [
  { icon: Command, label: "Overview", view: "dashboard", description: "What works today" },
  { icon: FileText, label: "Sources", view: "sources", description: "Read a PDF" },
  { icon: Library, label: "Learning Library", view: "library", description: "Saved browser sources" },
  { icon: MessageCircle, label: "AI Chat", view: "chat", description: "Prototype workspace" },
];

interface SidebarContentProps {
  account: AccountInfo;
  activeView: NavView;
  onViewChange: (view: NavView) => void;
  onToggleFocusMode?: () => void;
}

/** Shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({
  account,
  activeView,
  onViewChange,
  onToggleFocusMode,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
        <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 p-[1px]">
          <div className="flex h-full w-full items-center justify-center rounded-xl bg-black">
            <Sparkles className="h-5 w-5 text-cyan-400" />
          </div>
        </div>
        <div>
          <p className="text-lg font-bold tracking-tight text-white">
            VeloLearn<span className="text-cyan-400">AI</span>
          </p>
          <p className="text-xs text-white/40">Learn anything. Understand everything.</p>
        </div>
      </div>

      <nav aria-label="Dashboard" className="flex-1 space-y-1 px-4 py-6">
        {navItems.map((item) => {
          const active = item.view === activeView;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onViewChange(item.view)}
              aria-current={active ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                active
                  ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                  : "border-transparent text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span>
                <span className="block text-sm font-medium">{item.label}</span>
                <span className="block text-xs text-white/35">{item.description}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        {account.state === "signed-in" ? (
          <div className="space-y-1">
            <p className="truncate px-3 text-xs text-white/45" title={account.email ?? undefined}>
              {account.email ?? "Signed in"}
            </p>
            <Link
              href="/account"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              <UserRound className="h-4 w-4" />
              Account settings
            </Link>
            <SignOutButton />
          </div>
        ) : null}
        <div className="rounded-xl border border-amber-200/15 bg-amber-300/[0.05] p-3 text-xs leading-5 text-amber-100/75">
          <p className="font-semibold text-amber-100">Prototype workspace</p>
          {account.state === "signed-in"
            ? "No AI service is connected yet. Chats stay in this browser, not on your account."
            : "Accounts aren't set up on this deployment yet, and no AI service is connected. Nothing you do here is saved on a server."}
        </div>
        {onToggleFocusMode && (
          <button
            type="button"
            onClick={onToggleFocusMode}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-white/50 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Maximize2 className="h-4 w-4" />
            Focus mode
          </button>
        )}
      </div>
    </div>
  );
}

interface SidebarProps extends SidebarContentProps {
  focusMode: boolean;
}

/** Fixed desktop sidebar (large screens only). */
export function Sidebar({ focusMode, ...rest }: SidebarProps) {
  return (
    <aside
      aria-label="Sidebar"
      aria-hidden={focusMode}
      inert={focusMode}
      className={`fixed left-0 top-0 z-40 hidden h-dvh w-72 border-r border-white/10 bg-black transition-transform duration-300 lg:block ${
        focusMode ? "-translate-x-full" : "translate-x-0"
      }`}
    >
      <SidebarContent {...rest} />
    </aside>
  );
}
