"use client";

import { chatStorageKey } from "@/lib/chat-storage";
import { useEffect, useRef, useState } from "react";
import {
  Archive,
  Check,
  Copy,
  FileText,
  Lightbulb,
  Menu,
  MessageCircle,
  Mic,
  NotebookPen,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Square,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

export type ChatMode = "general" | "study" | "socratic" | "simple";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  feedback?: "helpful" | "not-helpful";
  prototype?: boolean;
}

interface Conversation {
  id: string;
  title: string;
  mode: ChatMode;
  messages: ChatMessage[];
  updatedAt: number;
}

interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
}


const modes: {
  id: ChatMode;
  label: string;
  shortLabel: string;
  description: string;
  icon: typeof MessageCircle;
}[] = [
  {
    id: "general",
    label: "General",
    shortLabel: "General",
    description: "Open-ended learning help",
    icon: MessageCircle,
  },
  {
    id: "study",
    label: "Study & Teaching",
    shortLabel: "Study",
    description: "Teach concepts and check understanding",
    icon: Lightbulb,
  },
  {
    id: "socratic",
    label: "Socratic",
    shortLabel: "Socratic",
    description: "Learn through questions, assumptions, evidence and discovery",
    icon: Sparkles,
  },
  {
    id: "simple",
    label: "Explain Simply",
    shortLabel: "Simple",
    description: "Clear explanations with less jargon",
    icon: Archive,
  },
];

const quickActions = [
  {
    label: "Generate notes",
    icon: NotebookPen,
    prompt: "Create a structured study-notes preview for the topic I am discussing.",
  },
  {
    label: "Generate quiz",
    icon: Lightbulb,
    prompt: "Generate a short multiple-choice quiz preview for the topic I am discussing.",
  },
];

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function now() {
  return Date.now();
}

function loadInitialHistory(storageKey: string): {
  conversations: Conversation[];
  activeId: string;
  error: string;
} {
  if (typeof window === "undefined") {
    const conversation = createConversation();
    return { conversations: [conversation], activeId: conversation.id, error: "" };
  }

  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as Conversation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return {
          conversations: parsed,
          activeId: parsed[0].id,
          error: "",
        };
      }
    }
  } catch {
    const conversation = createConversation();
    return {
      conversations: [conversation],
      activeId: conversation.id,
      error: "Local conversation history is unavailable in this browser session.",
    };
  }

  const conversation = createConversation();
  return { conversations: [conversation], activeId: conversation.id, error: "" };
}

function createConversation(mode: ChatMode = "general"): Conversation {
  return {
    id: createId(),
    title: "New conversation",
    mode,
    messages: [],
    updatedAt: now(),
  };
}

function formatHistoryLabel(updatedAt: number) {
  const date = new Date(updatedAt);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  if (today.getTime() - date.getTime() < 7 * 24 * 60 * 60 * 1000) {
    return "Previous 7 days";
  }
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function createPrototypeResponse(
  mode: ChatMode,
  prompt: string,
  attachmentNames: string[],
) {
  const attachmentContext =
    attachmentNames.length > 0
      ? `\n\nAttachment preview: ${attachmentNames.join(", ")}. Document processing is not enabled in this prototype, so these files are not being read or analyzed.`
      : "";

  if (/quiz/i.test(prompt)) {
    return `Prototype quiz preview — no real AI request was sent.\n\n1. What is the clearest way to define the main concept?\n   A. Memorize every detail\n   B. Explain it in your own words\n   C. Skip unfamiliar examples\n   D. Read it once\n\nSuggested answer: B\n\n2. How can you check whether you understand a topic?\n   A. Teach it without prompts\n   B. Highlight the whole page\n   C. Avoid practice questions\n   D. Copy the definition\n\nSuggested answer: A\n\n3. What is an effective next step after a missed question?\n   A. Ignore the mistake\n   B. Review the explanation and retry\n   C. Move to a new subject\n   D. Remove practice mode\n\nSuggested answer: B${attachmentContext}`;
  }

  if (/notes/i.test(prompt)) {
    return `Prototype notes preview — no real AI request was sent.\n\nKey concept\n- The main idea should be stated in one clear sentence.\n\nStructure\n1. What are you learning?\n2. Why does it matter?\n3. Which concepts depend on one another?\n4. What examples make it concrete?\n\nRecall questions\n- Can you explain the concept from memory?\n- Can you solve a fresh example?\n- Can you connect it to a related topic?\n\nNext review\n- Review after 24 hours, then again after a few days.${attachmentContext}`;
  }

  if (mode === "socratic") {
    return `Prototype Socratic prompt — no real AI request was sent.\n\nBefore we go further, what evidence led you to your current understanding of "${prompt}"? What is one assumption you might want to test?${attachmentContext}`;
  }

  if (mode === "study") {
    return `Prototype teaching preview — no real AI request was sent.\n\nWe can work through "${prompt}" in three steps:\n1. Identify the core concept.\n2. Explain it with a familiar example.\n3. Check understanding with a short recall question.\n\nA live AI companion will personalize those steps once backend integration is approved.${attachmentContext}`;
  }

  if (mode === "simple") {
    return `Prototype simple-explanation preview — no real AI request was sent.\n\nThe topic "${prompt}" could be introduced with an everyday analogy, followed by one plain-language sentence and a short example. Backend AI integration is required to generate a real explanation.${attachmentContext}`;
  }

  return `Prototype conversation preview — no real AI request was sent.\n\nYour prompt was: "${prompt}"\n\nThis interface is ready to connect to an AI provider, but it does not generate real answers yet. You can try each learning mode and preview notes or quiz actions safely.${attachmentContext}`;
}

function HistoryList({
  conversations,
  activeId,
  search,
  onSearch,
  onSelect,
  onDelete,
  onNew,
}: {
  conversations: Conversation[];
  activeId: string;
  search: string;
  onSearch: (value: string) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}) {
  const filtered = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(search.toLowerCase()),
  );
  const groups = filtered.reduce<Record<string, Conversation[]>>(
    (accumulator, conversation) => {
      const label = formatHistoryLabel(conversation.updatedAt);
      accumulator[label] = [...(accumulator[label] || []), conversation];
      return accumulator;
    },
    {},
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-white/10 p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            aria-label="Search conversations"
            placeholder="Search history"
            className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
        <Button
          type="button"
          size="icon"
          onClick={onNew}
          aria-label="Start a new conversation"
          className="shrink-0 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <p
        data-testid="local-data-note"
        className="border-b border-white/10 px-4 py-2.5 text-[11px] leading-4 text-amber-200/70"
      >
        Local prototype data: chats are saved only in this browser, not on a
        server or in an account. Don&apos;t enter private information.
      </p>

      <ScrollArea className="flex-1">
        <div className="p-3">
          {Object.keys(groups).length === 0 ? (
            <div className="px-3 py-10 text-center">
              <MessageCircle className="mx-auto h-6 w-6 text-white/20" />
              <p className="mt-3 text-sm text-white/40">No conversations found</p>
            </div>
          ) : (
            Object.entries(groups).map(([label, items]) => (
              <div key={label} className="mb-4">
                <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-white/30">
                  {label}
                </p>
                <div className="space-y-1">
                  {items.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`group relative rounded-xl transition-colors ${
                        activeId === conversation.id
                          ? "bg-gradient-to-r from-cyan-500/15 to-purple-500/10"
                          : "hover:bg-white/5"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(conversation.id)}
                        className="w-full rounded-xl px-3 py-3 pr-10 text-left outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60"
                        aria-current={
                          activeId === conversation.id ? "page" : undefined
                        }
                      >
                        <p className="truncate text-sm font-medium text-white">
                          {conversation.title}
                        </p>
                        <p className="mt-1 text-xs text-white/35">
                          {
                            modes.find((mode) => mode.id === conversation.mode)
                              ?.label
                          }
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(conversation.id)}
                        aria-label={`Delete ${conversation.title}`}
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/20 opacity-100 transition-colors hover:bg-white/10 hover:text-red-400 md:opacity-0 md:group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export function AIChatWorkspace({ userId }: { userId?: string | null }) {
  const storageKey = chatStorageKey(userId);
  const [initialHistory] = useState(() => loadInitialHistory(storageKey));
  const [conversations, setConversations] = useState<Conversation[]>(
    initialHistory.conversations,
  );
  const [activeId, setActiveId] = useState(initialHistory.activeId);
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [storageError, setStorageError] = useState(initialHistory.error);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const generationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(conversations));
    } catch {
      const timer = window.setTimeout(() => {
        setStorageError(
          "Changes are visible now, but could not be saved to local history.",
        );
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [conversations, storageKey]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeId, isGenerating]);

  useEffect(
    () => () => {
      if (generationTimerRef.current) {
        clearTimeout(generationTimerRef.current);
      }
    },
    [],
  );

  const activeConversation =
    conversations.find((conversation) => conversation.id === activeId) ||
    conversations[0];

  const updateActiveConversation = (
    updater: (conversation: Conversation) => Conversation,
  ) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === activeId ? updater(conversation) : conversation,
      ),
    );
  };

  const startNewConversation = (mode: ChatMode = "general") => {
    if (isGenerating && generationTimerRef.current) {
      clearTimeout(generationTimerRef.current);
      setIsGenerating(false);
    }
    const conversation = createConversation(mode);
    setConversations((current) => [conversation, ...current]);
    setActiveId(conversation.id);
    setDraft("");
    setAttachments([]);
    setHistoryOpen(false);
  };

  const selectConversation = (id: string) => {
    if (isGenerating && generationTimerRef.current) {
      clearTimeout(generationTimerRef.current);
      setIsGenerating(false);
    }
    setActiveId(id);
    setAttachments([]);
    setDraft("");
    setHistoryOpen(false);
  };

  const deleteConversation = (id: string) => {
    setConversations((current) => {
      const remaining = current.filter(
        (conversation) => conversation.id !== id,
      );
      if (id === activeId) {
        const next = remaining[0] || createConversation();
        setActiveId(next.id);
        setAttachments([]);
        setDraft("");
        return remaining.length > 0 ? remaining : [next];
      }
      return remaining;
    });
  };

  const changeMode = (mode: ChatMode) => {
    updateActiveConversation((conversation) => ({
      ...conversation,
      mode,
      updatedAt: now(),
    }));
  };

  const sendMessage = (overridePrompt?: string) => {
    const prompt = (overridePrompt ?? draft).trim();
    if (!prompt || isGenerating || !activeConversation) return;

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: prompt,
      createdAt: now(),
    };

    setDraft("");
    setIsGenerating(true);
    updateActiveConversation((conversation) => ({
      ...conversation,
      title:
        conversation.messages.length === 0
          ? prompt.length > 38
            ? `${prompt.slice(0, 38)}…`
            : prompt
          : conversation.title,
      messages: [...conversation.messages, userMessage],
      updatedAt: now(),
    }));

    const mode = activeConversation.mode;
    const attachmentNames = attachments.map((attachment) => attachment.name);
    generationTimerRef.current = setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: createPrototypeResponse(mode, prompt, attachmentNames),
        createdAt: now(),
        prototype: true,
      };
      updateActiveConversation((conversation) => ({
        ...conversation,
        messages: [...conversation.messages, assistantMessage],
        updatedAt: now(),
      }));
      setAttachments([]);
      setIsGenerating(false);
    }, 850);
  };

  const regenerateLastResponse = () => {
    if (!activeConversation || isGenerating) return;
    const lastUserMessage = [...activeConversation.messages]
      .reverse()
      .find((message) => message.role === "user");
    if (!lastUserMessage) return;

    updateActiveConversation((conversation) => {
      const lastAssistantIndex = conversation.messages
        .map((message) => message.role)
        .lastIndexOf("assistant");
      const messages =
        lastAssistantIndex >= 0
          ? conversation.messages.filter(
              (_, index) => index !== lastAssistantIndex,
            )
          : conversation.messages;
      return { ...conversation, messages, updatedAt: now() };
    });

    setIsGenerating(true);
    const mode = activeConversation.mode;
    generationTimerRef.current = setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: createPrototypeResponse(
          mode,
          lastUserMessage.content,
          attachments.map((attachment) => attachment.name),
        ),
        createdAt: now(),
        prototype: true,
      };
      updateActiveConversation((conversation) => ({
        ...conversation,
        messages: [...conversation.messages, assistantMessage],
        updatedAt: now(),
      }));
      setIsGenerating(false);
    }, 850);
  };

  const stopGenerating = () => {
    if (generationTimerRef.current) {
      clearTimeout(generationTimerRef.current);
      generationTimerRef.current = null;
    }
    setIsGenerating(false);
  };

  const copyMessage = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(""), 1600);
    } catch {
      setStorageError("Copy is unavailable in this browser.");
    }
  };

  const setFeedback = (
    messageId: string,
    feedback: "helpful" | "not-helpful",
  ) => {
    updateActiveConversation((conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.id === messageId ? { ...message, feedback } : message,
      ),
      updatedAt: now(),
    }));
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const nextAttachments = Array.from(files).map((file) => ({
      id: createId(),
      name: file.name,
      size: file.size,
      type: file.type,
    }));
    setAttachments((current) => [...current, ...nextAttachments].slice(0, 5));
  };

  const removeAttachment = (id: string) => {
    setAttachments((current) =>
      current.filter((attachment) => attachment.id !== id),
    );
  };

  if (!activeConversation) return null;

  const selectedMode =
    modes.find((mode) => mode.id === activeConversation.mode) || modes[0];

  return (
    <div className="flex h-[calc(100dvh-72px)] min-h-[480px] overflow-hidden bg-[#050505]">
      <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-black/40 md:flex">
        <HistoryList
          conversations={conversations}
          activeId={activeId}
          search={search}
          onSearch={setSearch}
          onSelect={selectConversation}
          onDelete={deleteConversation}
          onNew={() => startNewConversation(activeConversation.mode)}
        />
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/10 px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Open conversation history"
                  className="shrink-0 text-white/60 md:hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[min(88vw,340px)] border-white/10 bg-[#080808] p-0 text-white"
              >
                <SheetHeader className="border-b border-white/10 pr-12">
                  <SheetTitle className="text-left text-white">
                    Conversation history
                  </SheetTitle>
                </SheetHeader>
                <div className="min-h-0 flex-1">
                  <HistoryList
                    conversations={conversations}
                    activeId={activeId}
                    search={search}
                    onSearch={setSearch}
                    onSelect={selectConversation}
                    onDelete={deleteConversation}
                    onNew={() => startNewConversation(activeConversation.mode)}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <div className="relative hidden h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 sm:flex">
              <selectedMode.icon className="h-5 w-5 text-cyan-400" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#050505] bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-white md:text-base">
                {activeConversation.title}
              </h2>
              <p className="truncate text-xs text-white/35">
                {selectedMode.description}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => startNewConversation(activeConversation.mode)}
            className="hidden text-white/60 hover:bg-white/10 hover:text-white sm:flex"
          >
            <Plus className="h-4 w-4" />
            New chat
          </Button>
        </header>

        {storageError && (
          <div
            role="alert"
            className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-200 md:mx-6"
          >
            <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
            <span className="flex-1">{storageError}</span>
            <button
              type="button"
              onClick={() => setStorageError("")}
              aria-label="Dismiss error"
              className="rounded p-1 hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <ScrollArea className="min-h-0 flex-1">
          {activeConversation.messages.length === 0 ? (
            <div className="flex min-h-full items-center justify-center px-4 py-10">
              <div className="w-full max-w-2xl text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-purple-500/10">
                  <Sparkles className="h-7 w-7 text-cyan-400" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                  What do you want to learn?
                </h1>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-white/45">
                  Choose a learning mode, attach a file for visual context, or
                  preview a guided study action.
                </p>

                <div className="mt-7 flex flex-wrap justify-center gap-2">
                  {modes.map((mode) => {
                    const Icon = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => changeMode(mode.id)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-all ${
                          activeConversation.mode === mode.id
                            ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                            : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {mode.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() => sendMessage(action.prompt)}
                        className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition-all hover:border-cyan-500/30 hover:bg-cyan-500/[0.05]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-cyan-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">
                            {action.label}
                          </p>
                          <p className="mt-1 text-xs text-white/35">
                            Preview a structured result
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-5 text-[11px] text-white/25">
                  Prototype interface · Local responses only · No real AI or
                  document processing
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6">
              {activeConversation.messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-6 flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="mr-3 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 sm:flex">
                      <Sparkles className="h-4 w-4 text-purple-400" />
                    </div>
                  )}
                  <div
                    className={`max-w-[88%] ${
                      message.role === "user" ? "items-end" : "items-start"
                    } flex flex-col`}
                  >
                    {message.prototype && message.role === "assistant" && (
                      <span className="mb-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-amber-300">
                        Prototype response
                      </span>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                        message.role === "user"
                          ? "bg-gradient-to-br from-cyan-500 to-cyan-400 text-black"
                          : "border border-white/10 bg-white/[0.035] text-white/85"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>

                    {message.role === "assistant" && (
                      <div className="mt-2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => copyMessage(message)}
                          aria-label="Copy response"
                          className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-white/35 transition-colors hover:bg-white/5 hover:text-white"
                        >
                          {copiedId === message.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === message.id ? "Copied" : "Copy"}
                        </button>
                        <button
                          type="button"
                          onClick={regenerateLastResponse}
                          disabled={isGenerating}
                          aria-label="Regenerate response"
                          className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-white/35 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-40"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Regenerate
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeedback(message.id, "helpful")}
                          aria-label="Mark response helpful"
                          aria-pressed={message.feedback === "helpful"}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            message.feedback === "helpful"
                              ? "bg-cyan-500/10 text-cyan-400"
                              : "text-white/35 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {isGenerating && (
                <div
                  role="status"
                  aria-label="Preparing prototype response"
                  className="mb-6 flex justify-start"
                >
                  <div className="mr-3 hidden h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 sm:flex">
                    <Sparkles className="h-4 w-4 text-purple-400" />
                  </div>
                  <div className="flex h-12 items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.035] px-4">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: dot * 0.12,
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-cyan-400"
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messageEndRef} />
            </div>
          )}
        </ScrollArea>

        <div className="shrink-0 border-t border-white/10 bg-[#050505]/95 px-3 py-3 backdrop-blur-xl md:px-6 md:py-4">
          {attachments.length > 0 && (
            <div className="mb-2 flex gap-2 overflow-x-auto">
              {attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.07] px-3 py-2"
                >
                  <FileText className="h-4 w-4 text-cyan-400" />
                  <div>
                    <p className="max-w-40 truncate text-xs font-medium text-white">
                      {attachment.name}
                    </p>
                    <p className="text-[10px] text-white/35">
                      Preview only · not processed
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(attachment.id)}
                    aria-label={`Remove ${attachment.name}`}
                    className="ml-1 rounded p-1 text-white/35 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.045] p-2 shadow-[0_12px_40px_rgba(0,0,0,0.25)] focus-within:border-cyan-500/30 focus-within:ring-2 focus-within:ring-cyan-500/10">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(event) => {
                  handleFiles(event.target.files);
                  event.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach files for prototype preview"
                className="h-10 w-10 shrink-0 rounded-xl text-white/40 hover:bg-white/10 hover:text-cyan-400"
              >
                <Paperclip className="h-5 w-5" />
              </Button>

              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                rows={1}
                aria-label="Message VeloLearn AI"
                placeholder={`Message VeloLearn in ${selectedMode.label.toLowerCase()} mode...`}
                className="max-h-32 min-h-10 flex-1 resize-none border-0 bg-transparent px-1 py-2.5 text-sm leading-5 text-white shadow-none outline-none placeholder:text-white/30 focus-visible:ring-0"
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled
                aria-label="Voice interaction coming in a future phase"
                title="Voice interaction coming in a future phase"
                className="hidden h-10 w-10 shrink-0 rounded-xl text-white/25 sm:flex"
              >
                <Mic className="h-5 w-5" />
              </Button>

              {isGenerating ? (
                <Button
                  type="button"
                  size="icon"
                  onClick={stopGenerating}
                  aria-label="Stop prototype response"
                  className="h-10 w-10 shrink-0 rounded-xl bg-white text-black hover:bg-white/80"
                >
                  <Square className="h-4 w-4 fill-current" />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="icon"
                  onClick={() => sendMessage()}
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white hover:brightness-110"
                >
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
            <p className="mt-2 hidden text-center text-[10px] text-white/25 sm:block">
              Enter to send · Shift + Enter for a new line
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
