// Reads the public Supabase settings. These two values are designed to be
// public (they identify the project; the database is protected by row-level
// security). The SECRET service-role key is never read here.

export type OAuthProvider = "google" | "github" | "apple";

export function getSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isAuthConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

// Social sign-in buttons only appear for providers listed here, so the UI
// never offers a button that hasn't been set up in the Supabase dashboard.
// Example: NEXT_PUBLIC_AUTH_PROVIDERS=google,github
export function enabledOAuthProviders(): OAuthProvider[] {
  const raw = process.env.NEXT_PUBLIC_AUTH_PROVIDERS || "";
  const allowed: OAuthProvider[] = ["google", "github", "apple"];
  return raw
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter((p): p is OAuthProvider => (allowed as string[]).includes(p));
}
