// Turns the error a sign-in provider (via Supabase) sends back to our callback
// into one of our own short codes. We never show or log the provider's raw
// text, which can contain personal details.
export type OAuthErrorCode = "oauth_cancelled" | "oauth_email" | "oauth_failed";

export function classifyOAuthError(params: URLSearchParams): OAuthErrorCode | null {
  const error = params.get("error");
  const errorCode = params.get("error_code") ?? "";
  if (!error && !errorCode) return null;

  if (error === "access_denied" || errorCode === "access_denied") {
    return "oauth_cancelled";
  }
  const description = params.get("error_description") ?? "";
  if (
    errorCode === "provider_email_needs_verification" ||
    errorCode === "email_not_found" ||
    /email/i.test(description)
  ) {
    return "oauth_email";
  }
  return "oauth_failed";
}
