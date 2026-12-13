"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./config";

export function createClient() {
  const env = getSupabaseEnv();
  if (!env) throw new Error("Authentication is not configured.");
  return createBrowserClient(env.url, env.anonKey);
}
