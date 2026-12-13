import type { AuthClientAdapter } from "@/lib/auth/types";

export const prototypeAuthClient: AuthClientAdapter = {
  async signInWithEmail() {
    return {
      ok: false,
      message: "Authentication provider is not connected.",
    };
  },
  async signUpWithEmail() {
    return {
      ok: false,
      message: "Authentication provider is not connected.",
    };
  },
  async signInWithProvider() {
    return {
      ok: false,
      message: "Authentication provider is not connected.",
    };
  },
  async requestPasswordReset() {
    return {
      ok: false,
      message: "Password reset is not connected.",
    };
  },
  async resetPassword() {
    return {
      ok: false,
      message: "Password reset is not connected.",
    };
  },
  async resendVerificationEmail() {
    return {
      ok: false,
      message: "Email verification is not connected.",
    };
  },
  async signOut() {
    return {
      ok: false,
      message: "Authentication provider is not connected.",
    };
  },
};
