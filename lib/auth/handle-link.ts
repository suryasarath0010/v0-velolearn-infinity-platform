import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/auth/redirect";
import { classifyOAuthError } from "@/lib/auth/oauth-errors";
import { requestOrigin } from "@/lib/auth/origin";

const OTP_TYPES: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

// One handler for every link that returns from Supabase / a provider:
//  - email links using a token hash (?token_hash=...&type=...)
//  - OAuth and PKCE email links using a code (?code=...)
export async function handleAuthLink(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  if (!isAuthConfigured()) {
    const fail = NextResponse.redirect(
      new URL("/login?error=not_configured", request.nextUrl.origin),
    );
    fail.headers.set("Cache-Control", "no-store");
    return fail;
  }

  const origin = requestOrigin(request);
  if (!origin) {
    return NextResponse.json(
      { error: "Application origin is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const next = safeNext(searchParams.get("next"));
  const fail = (code: string) =>
    NextResponse.redirect(`${origin}/login?error=${code}`);

  // The provider sent the person back with an error (cancelled, no email...).
  const providerError = classifyOAuthError(searchParams);
  if (providerError) return fail(providerError);

  const supabase = await createClient();
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return fail("link_invalid");
    return NextResponse.redirect(`${origin}${next}`);
  }
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return fail("link_invalid");
    return NextResponse.redirect(`${origin}${next}`);
  }
  return fail("link_invalid");
}
