import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/auth/redirect";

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
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const fail = (code: string) =>
    NextResponse.redirect(`${origin}/login?error=${code}`);

  if (!isAuthConfigured()) return fail("not_configured");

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
