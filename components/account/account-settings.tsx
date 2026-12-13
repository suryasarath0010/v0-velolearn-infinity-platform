"use client";

import Link from "next/link";
import { ArrowLeft, Brain } from "lucide-react";
import { useState } from "react";
import { AuthStatus } from "@/components/auth/auth-status";

export function AccountSettings() {
  const [name, setName] = useState("VeloLearn Learner");
  const [email, setEmail] = useState("learner@example.com");
  const [notice, setNotice] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm text-white/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to VeloLearn
        </Link>

        <div className="mb-6 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] px-4 py-3 text-sm text-amber-100/75">
          Preview only — account data is not stored and no authentication provider is connected.
        </div>

        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.07]">
            <Brain className="h-5 w-5 text-cyan-200" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-cyan-200/55">Account</p>
            <h1 className="mt-1 text-2xl font-bold text-white">Profile and settings</h1>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <section className="rounded-[24px] border border-white/[0.09] bg-white/[0.035] p-5 sm:p-6">
            <h2 className="text-base font-semibold text-white">Profile</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="mb-2 block text-sm text-white/55">Display name</label>
                <input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-12 w-full rounded-xl border border-white/[0.09] bg-black/20 px-3 text-sm text-white outline-none focus:border-cyan-300/35"
                />
              </div>
              <div>
                <label htmlFor="profile-email" className="mb-2 block text-sm text-white/55">Email</label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 w-full rounded-xl border border-white/[0.09] bg-black/20 px-3 text-sm text-white outline-none focus:border-cyan-300/35"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNotice(true)}
              className="mt-5 h-11 rounded-xl bg-white px-4 text-sm font-semibold text-black"
            >
              Save preview
            </button>
            {notice && (
              <AuthStatus
                state="prototype"
                message="Profile changes are preview-only and have not been persisted."
              />
            )}
          </section>

          <div className="space-y-4">
            <section className="rounded-[24px] border border-white/[0.09] bg-white/[0.035] p-5">
              <h2 className="text-base font-semibold text-white">Password</h2>
              <p className="mt-2 text-sm leading-6 text-white/45">Change your password after a provider is connected.</p>
              <Link
                href="/forgot-password"
                className="mt-4 inline-flex h-10 items-center rounded-xl border border-white/[0.09] px-3 text-sm text-white/65 hover:bg-white/[0.05] hover:text-white"
              >
                Reset password
              </Link>
            </section>

            <section className="rounded-[24px] border border-white/[0.09] bg-white/[0.035] p-5">
              <h2 className="text-base font-semibold text-white">Connected methods</h2>
              <div className="mt-4 space-y-2">
                {["Google", "Apple", "GitHub"].map((provider) => (
                  <div key={provider} className="flex h-11 items-center justify-between rounded-xl border border-white/[0.07] px-3">
                    <span className="text-sm text-white/55">{provider}</span>
                    <span className="text-[10px] uppercase tracking-wider text-white/25">Not connected</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[24px] border border-rose-400/15 bg-rose-400/[0.035] p-5">
              <h2 className="text-base font-semibold text-white">Account</h2>
              <p className="mt-2 text-sm leading-6 text-white/45">Account deletion is disabled until authentication is connected.</p>
              <button
                type="button"
                onClick={() => setDeleteConfirm((current) => !current)}
                aria-expanded={deleteConfirm}
                className="mt-4 h-10 rounded-xl border border-rose-400/20 px-3 text-sm text-rose-200/80 hover:bg-rose-400/[0.07]"
              >
                Preview deletion
              </button>
              {deleteConfirm && (
                <div role="status" className="mt-3 rounded-xl border border-rose-400/15 bg-black/20 p-3 text-xs leading-5 text-white/50">
                  Deletion would require secure re-authentication and a provider-backed confirmation flow.
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
