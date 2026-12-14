import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

// Refreshes the login session cookie and says who (if anyone) is signed in.
// getUser() asks Supabase to verify the token, so a forged cookie is rejected.
// If Supabase can't be reached we treat the visitor as signed out (fail closed).
export async function updateSession(request: NextRequest): Promise<{
  response: NextResponse;
  user: User | null;
}> {
  let response = NextResponse.next({ request });
  const env = getSupabaseEnv();
  if (!env) return { response, user: null };

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );

        // Supabase SSR supplies cache-protection headers when session cookies
        // are refreshed. Preserve them on the outgoing response so a shared
        // cache cannot reuse an authenticated response for another visitor.
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  try {
    const { data, error } = await supabase.auth.getUser();
    return { response, user: error ? null : data.user };
  } catch {
    return { response, user: null };
  }
}
