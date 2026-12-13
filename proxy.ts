import { NextResponse, type NextRequest } from "next/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/proxy";
import {
  buildContentSecurityPolicy,
} from "@/lib/security/csp";

function applySecurityHeaders(
  response: NextResponse,
  request: NextRequest,
): NextResponse {
  const production = process.env.NODE_ENV === "production";
  const csp = buildContentSecurityPolicy({
    production,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  });
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  if (production && request.nextUrl.protocol === "https:") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains",
    );
  }
  return response;
}

// Runs before the pages below. This is a first gate; the pages and API routes
// check the user again themselves (defence in depth).
export async function proxy(request: NextRequest) {
  const csp = buildContentSecurityPolicy({
    production: process.env.NODE_ENV === "production",
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  });
  request.headers.set("Content-Security-Policy", csp);

  // Until Supabase keys exist there is nothing to check. The UI says so openly.
  if (!isAuthConfigured()) {
    const response = NextResponse.next({ request });
    return applySecurityHeaders(response, request);
  }

  const { response, user } = await updateSession(request);
  const path = request.nextUrl.pathname;

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return applySecurityHeaders(redirect, request);
  };

  if (!user) {
    if (path.startsWith("/api/")) {
      return applySecurityHeaders(NextResponse.json(
        { error: "Please sign in to use this feature." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ), request);
    }
    if (path.startsWith("/dashboard") || path.startsWith("/account")) {
      const next = encodeURIComponent(path + request.nextUrl.search);
      return redirectTo(`/login?next=${next}`);
    }
  } else if (path === "/login" || path === "/signup") {
    return redirectTo("/dashboard");
  }

  return applySecurityHeaders(response, request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
