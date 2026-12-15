"use client";

import type { AuthClientAdapter, AuthProvider, AuthResult } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/client";
import { CHAT_STORAGE_BASE_KEY } from "@/lib/chat-storage";
import { LEARNING_LIBRARY_BASE_KEY } from "@/lib/learning-library";
import { passwordChangeSuccessMessage } from "@/lib/auth/session-revocation";

const NOT_SET_UP = "Accounts aren't set up on this deployment yet.";
const NETWORK = "We couldn't reach the sign-in service. Please try again.";

const fail = (message: string): AuthResult => ({ ok: false, message });
const ok = (message: string, extra?: Partial<AuthResult>): AuthResult => ({
  ok: true,
  message,
  ...extra,
});

function confirmUrl(next: string) {
  return `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`;
}

// supabase-js reports a failed network call as an error object, not a throw.
function isNetworkError(error: { name?: string; message: string; status?: number }) {
  return (
    error.name === "AuthRetryableFetchError" ||
    error.status === 0 ||
    /failed to fetch|fetch failed|network/i.test(error.message)
  );
}

function isRateLimit(message: string) {
  return /rate|too many|seconds|limit/i.test(message);
}

// Used when no Supabase keys are present. Every action says so truthfully
// instead of pretending to work.
const unconfiguredAuthClient: AuthClientAdapter = {
  configured: false,
  signInWithEmail: async () => fail(NOT_SET_UP),
  signUpWithEmail: async () => fail(NOT_SET_UP),
  signInWithProvider: async () => fail(NOT_SET_UP),
  requestPasswordReset: async () => fail(NOT_SET_UP),
  hasSession: async () => false,
  updatePassword: async () => fail(NOT_SET_UP),
  updateEmail: async () => fail(NOT_SET_UP),
  updateDisplayName: async () => fail(NOT_SET_UP),
  resendVerificationEmail: async () => fail(NOT_SET_UP),
  signOut: async () => fail(NOT_SET_UP),
};

function createSupabaseAuthClient(): AuthClientAdapter {
  const supabase = createClient();

  // Wraps each call so a network failure becomes a friendly message.
  async function guard(run: () => Promise<AuthResult>): Promise<AuthResult> {
    try {
      return await run();
    } catch {
      return fail(NETWORK);
    }
  }

  return {
    configured: true,

    signInWithEmail: ({ email, password }) =>
      guard(async () => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error) return ok("Signed in.");
        if (isNetworkError(error)) return fail(NETWORK);
        if (/not confirmed/i.test(error.message)) {
          return fail("Please confirm your email first. Check your inbox for the link we sent.");
        }
        if (isRateLimit(error.message)) {
          return fail("Too many attempts. Please wait a little and try again.");
        }
        // Deliberately vague: never reveal whether an email has an account.
        return fail("That email and password don't match. Please try again.");
      }),

    signUpWithEmail: ({ email, password }, next) =>
      guard(async () => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: confirmUrl(next) },
        });
        if (error) {
          if (isNetworkError(error)) return fail(NETWORK);
          if (/password/i.test(error.message)) {
            return fail("That password isn't strong enough. Try a longer one with a mix of characters.");
          }
          if (isRateLimit(error.message)) {
            return fail("Too many attempts. Please wait a little and try again.");
          }
          return fail("We couldn't create your account. Please check your details and try again.");
        }
        if (data.session) return ok("Account created.");
        // Same message whether or not the address already has an account.
        return ok(
          "Check your email. If this address can be used, we've sent a link to confirm it. You need to confirm before you can sign in.",
          { needsEmailConfirmation: true },
        );
      }),

    signInWithProvider: (provider: AuthProvider, next) =>
      guard(async () => {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
            // Always let the person pick which Google account to use, so a
            // shared computer never signs in silently as the previous user.
            ...(provider === "google" ? { queryParams: { prompt: "select_account" } } : {}),
          },
        });
        if (error) return fail(isNetworkError(error) ? NETWORK : "We couldn't start that sign-in. Please try again.");
        return ok("Redirecting…");
      }),

    requestPasswordReset: (email) =>
      guard(async () => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/confirm?next=/reset-password`,
        });
        if (error && isNetworkError(error)) return fail(NETWORK);
        if (error && isRateLimit(error.message)) {
          return fail("Too many requests. Please wait a little and try again.");
        }
        // Same message whether or not the address has an account.
        return ok("If an account exists for that address, we've sent a link to reset the password.");
      }),

    hasSession: async () => {
      try {
        const { data, error } = await supabase.auth.getUser();
        return !error && Boolean(data.user);
      } catch {
        return false;
      }
    },

    updatePassword: (password) =>
      guard(async () => {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          if (isNetworkError(error)) return fail(NETWORK);
          if (/same|different/i.test(error.message)) {
            return fail("Choose a password you haven't used before.");
          }
          if (/reauth|recent|nonce/i.test(error.message)) {
            return fail("For security, please sign in again and then change your password.");
          }
          return fail("We couldn't change your password. The link may have expired. Please try again.");
        }

        // Password change succeeded. Revoking other sessions is a separate
        // operation: report its outcome honestly instead of swallowing errors.
        let otherSessionsRevoked = false;
        try {
          const { error: revokeError } = await supabase.auth.signOut({ scope: "others" });
          otherSessionsRevoked = !revokeError;
        } catch {
          otherSessionsRevoked = false;
        }

        return ok(passwordChangeSuccessMessage(otherSessionsRevoked));
      }),

    updateEmail: (email) =>
      guard(async () => {
        const { error } = await supabase.auth.updateUser(
          { email },
          { emailRedirectTo: confirmUrl("/account") },
        );
        if (error) return fail("We couldn't change your email. Please check it and try again.");
        return ok("We've sent a confirmation link. Your email changes once you confirm it.");
      }),

    updateDisplayName: (name) =>
      guard(async () => {
        const { error } = await supabase.auth.updateUser({ data: { display_name: name } });
        return error ? fail("We couldn't save your name. Please try again.") : ok("Saved.");
      }),

    resendVerificationEmail: (email) =>
      guard(async () => {
        const { error } = await supabase.auth.resend({
          type: "signup",
          email,
          options: { emailRedirectTo: confirmUrl("/onboarding") },
        });
        if (error && isNetworkError(error)) return fail(NETWORK);
        if (error && isRateLimit(error.message)) {
          return fail("Please wait a minute before asking for another email.");
        }
        return ok("If that address is waiting for confirmation, we've sent a new link.");
      }),

    signOut: () =>
      guard(async () => {
        const { error } = await supabase.auth.signOut();
        // Clear private chat data from this browser so the next person on a
        // shared device can't see it.
        try {
          Object.keys(window.localStorage)
            .filter((key) => key.startsWith(CHAT_STORAGE_BASE_KEY))
            .forEach((key) => window.localStorage.removeItem(key));
          Object.keys(window.localStorage)
            .filter((key) => key.startsWith(LEARNING_LIBRARY_BASE_KEY))
            .forEach((key) => window.localStorage.removeItem(key));
        } catch {
          // Storage unavailable; nothing to clear.
        }
        return error ? fail("We couldn't sign you out. Please try again.") : ok("Signed out.");
      }),
  };
}

export function getAuthClient(configured: boolean): AuthClientAdapter {
  return configured ? createSupabaseAuthClient() : unconfiguredAuthClient;
}
