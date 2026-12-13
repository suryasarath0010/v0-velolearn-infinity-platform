import { NextResponse, type NextRequest } from "next/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/proxy";

// Runs before the pages below. This is a first gate; the pages and API routes
// check the user again themselves (defence in depth).
export async function proxy(request: NextRequest) {
  // Until Supabase keys exist there is nothing to check. The UI says so openly.
  if (!isAuthConfigured()) return NextResponse.next();

  const { response, user } = await updateSession(request);
  const path = request.nextUrl.pathname;

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };

  if (!user) {
    if (path.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Please sign in to use this feature." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (path.startsWith("/dashboard") || path.startsWith("/account")) {
      const next = encodeURIComponent(path + request.nextUrl.search);
      return redirectTo(`/login?next=${next}`);
    }
  } else if (path === "/login" || path === "/signup") {
    return redirectTo("/dashboard");
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/account/:path*",
    "/login",
    "/signup",
    "/api/neural-engine",
    "/api/account/:path*",
  ],
};
