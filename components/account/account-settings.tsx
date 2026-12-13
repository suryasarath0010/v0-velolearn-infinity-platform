"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Brain } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";
import { PasswordField } from "@/components/auth/password-field";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getAuthClient } from "@/lib/auth/client";
import { CHAT_STORAGE_BASE_KEY } from "@/lib/chat-storage";
import { LEARNING_LIBRARY_BASE_KEY } from "@/lib/learning-library";
import { validateEmail, validateNewPassword } from "@/lib/auth/validation";

export interface AccountUser {
  email: string;
  displayName: string;
  emailConfirmed: boolean;
  providers: string[];
  createdAt: string;
}

type Status = { state: AuthStatusState; message?: string };
const idle: Status = { state: "idle" };

const card = "rounded-[24px] border border-white/[0.09] bg-white/[0.035] p-5 sm:p-6";
const input =
  "h-12 w-full rounded-xl border border-white/[0.09] bg-black/20 px-3 text-sm text-white outline-none focus:border-cyan-300/35";

export function AccountSettings({ user }: { user: AccountUser | null }) {
  const router = useRouter();
  const configured = user !== null;
  const auth = useMemo(() => getAuthClient(configured), [configured]);

  const [name, setName] = useState(user?.displayName ?? "");
  const [nameStatus, setNameStatus] = useState<Status>(idle);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailStatus, setEmailStatus] = useState<Status>(idle);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [pwStatus, setPwStatus] = useState<Status>(idle);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleteStatus, setDeleteStatus] = useState<Status>(idle);

  async function saveName(event: FormEvent) {
    event.preventDefault();
    setNameStatus({ state: "loading", message: "Saving…" });
    const result = await auth.updateDisplayName(name.trim().slice(0, 80));
    setNameStatus({ state: result.ok ? "success" : "error", message: result.message });
    if (result.ok) router.refresh();
  }

  async function changeEmail(event: FormEvent) {
    event.preventDefault();
    const problem = validateEmail(email);
    setEmailError(problem ?? "");
    if (problem) return;
    setEmailStatus({ state: "loading", message: "Sending…" });
    const result = await auth.updateEmail(email.trim());
    setEmailStatus({ state: result.ok ? "success" : "error", message: result.message });
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    const problem = validateNewPassword(password);
    if (problem) errors.password = problem;
    if (password !== confirm) errors.confirm = "Passwords do not match.";
    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setPwStatus({ state: "loading", message: "Saving…" });
    const result = await auth.updatePassword(password);
    setPwStatus({ state: result.ok ? "success" : "error", message: result.message });
    if (result.ok) {
      setPassword("");
      setConfirm("");
    }
  }

  async function deleteAccount() {
    setDeleteStatus({ state: "loading", message: "Deleting your account…" });
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: deleteText }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setDeleteStatus({ state: "error", message: body.error ?? "We couldn't delete your account." });
        return;
      }
      try {
        Object.keys(window.localStorage)
          .filter((key) => key.startsWith(CHAT_STORAGE_BASE_KEY))
          .forEach((key) => window.localStorage.removeItem(key));
        Object.keys(window.localStorage)
          .filter((key) => key.startsWith(LEARNING_LIBRARY_BASE_KEY))
          .forEach((key) => window.localStorage.removeItem(key));
      } catch {
        // Nothing to clear.
      }
      router.replace("/");
      router.refresh();
    } catch {
      setDeleteStatus({ state: "error", message: "We couldn't reach the service. Please try again." });
    }
  }

  return (
    <main className="min-h-dvh bg-[#050507] px-5 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href={configured ? "/dashboard" : "/"}
          className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm text-white/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {configured ? "Back to dashboard" : "Back to VeloLearn"}
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.07]">
            <Brain className="h-5 w-5 text-cyan-200" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-cyan-200/55">Account</p>
            <h1 className="mt-1 text-2xl font-bold text-white">Profile and settings</h1>
          </div>
        </div>

        {!user ? (
          <div
            data-testid="account-not-configured"
            className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] px-4 py-3 text-sm text-amber-100/80"
          >
            Accounts aren&apos;t set up on this deployment yet, so there are no account settings to show.
            You can still explore the{" "}
            <Link href="/dashboard" className="underline">
              prototype dashboard
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              <section className={card}>
                <h2 className="text-base font-semibold text-white">Profile</h2>
                <p className="mt-1 text-sm text-white/45">
                  Signed in as <span className="text-white/70">{user.email}</span>
                  {user.emailConfirmed ? "" : " (email not confirmed yet)"}.
                </p>
                <form onSubmit={saveName} className="mt-5">
                  <label htmlFor="profile-name" className="mb-2 block text-sm text-white/55">
                    Display name
                  </label>
                  <input
                    id="profile-name"
                    value={name}
                    maxLength={80}
                    onChange={(e) => setName(e.target.value)}
                    className={input}
                  />
                  <button type="submit" className="mt-4 h-11 rounded-xl bg-white px-4 text-sm font-semibold text-black">
                    Save name
                  </button>
                  <AuthStatus state={nameStatus.state} message={nameStatus.message} />
                </form>
              </section>

              <section className={card}>
                <h2 className="text-base font-semibold text-white">Change email</h2>
                <form onSubmit={changeEmail} noValidate className="mt-4">
                  <label htmlFor="new-email" className="mb-2 block text-sm text-white/55">
                    New email address
                  </label>
                  <input
                    id="new-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(emailError)}
                    className={input}
                  />
                  {emailError && <p className="mt-1.5 text-xs text-rose-300">{emailError}</p>}
                  <button type="submit" className="mt-4 h-11 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/85 hover:text-white">
                    Send confirmation link
                  </button>
                  <AuthStatus state={emailStatus.state} message={emailStatus.message} />
                </form>
              </section>

              <section className={card}>
                <h2 className="text-base font-semibold text-white">Change password</h2>
                <form onSubmit={changePassword} noValidate className="mt-4 space-y-4">
                  <PasswordField id="account-password" label="New password" value={password} onChange={setPassword} error={pwErrors.password} autoComplete="new-password" placeholder="At least 8 characters" />
                  <PasswordField id="account-confirm" label="Confirm new password" value={confirm} onChange={setConfirm} error={pwErrors.confirm} autoComplete="new-password" placeholder="Repeat your new password" />
                  <button type="submit" className="h-11 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/85 hover:text-white">
                    Update password
                  </button>
                  <AuthStatus state={pwStatus.state} message={pwStatus.message} />
                </form>
              </section>
            </div>

            <div className="space-y-4">
              <section className={card}>
                <h2 className="text-base font-semibold text-white">Sign-in methods</h2>
                <ul className="mt-4 space-y-2">
                  {(user.providers.length ? user.providers : ["email"]).map((p) => (
                    <li key={p} className="flex h-11 items-center justify-between rounded-xl border border-white/[0.07] px-3">
                      <span className="text-sm capitalize text-white/70">{p}</span>
                      <span className="text-[10px] uppercase tracking-wider text-emerald-300/70">Connected</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-5 text-white/35">
                  Member since {new Date(user.createdAt).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })}.
                </p>
              </section>

              <section className={card}>
                <h2 className="text-base font-semibold text-white">Session</h2>
                <div className="mt-3">
                  <SignOutButton className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.09] text-sm text-white/70 hover:bg-white/[0.05] hover:text-white disabled:opacity-50" />
                </div>
              </section>

              <section className="rounded-[24px] border border-rose-400/15 bg-rose-400/[0.035] p-5">
                <h2 className="text-base font-semibold text-white">Delete account</h2>
                <p className="mt-2 text-sm leading-6 text-white/45">
                  This permanently deletes your account and cannot be undone.
                </p>
                <button
                  type="button"
                  onClick={() => setDeleteOpen((v) => !v)}
                  aria-expanded={deleteOpen}
                  className="mt-4 h-10 rounded-xl border border-rose-400/20 px-3 text-sm text-rose-200/80 hover:bg-rose-400/[0.07]"
                >
                  Delete my account
                </button>
                {deleteOpen && (
                  <div className="mt-3 space-y-3 rounded-xl border border-rose-400/15 bg-black/20 p-3">
                    <label htmlFor="delete-confirm" className="block text-xs text-white/55">
                      Type DELETE to confirm
                    </label>
                    <input id="delete-confirm" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} className={input} autoComplete="off" />
                    <button
                      type="button"
                      disabled={deleteText !== "DELETE" || deleteStatus.state === "loading"}
                      onClick={deleteAccount}
                      className="h-10 rounded-xl bg-rose-500/80 px-3 text-sm font-semibold text-white disabled:opacity-40"
                    >
                      Permanently delete
                    </button>
                    <AuthStatus state={deleteStatus.state} message={deleteStatus.message} />
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
