function supabaseOrigins(supabaseUrl: string | undefined): {
  http: string;
  websocket: string;
  image: string;
} {
  if (!supabaseUrl) return { http: "", websocket: "", image: "" };
  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { http: "", websocket: "", image: "" };
    }
    const http = url.origin;
    const websocket =
      url.protocol === "https:"
        ? `wss://${url.host}`
        : `ws://${url.host}`;
    return { http, websocket, image: http };
  } catch {
    return { http: "", websocket: "", image: "" };
  }
}

export function buildContentSecurityPolicy({
  production,
  supabaseUrl,
}: {
  production: boolean;
  supabaseUrl: string | undefined;
}): string {
  const supabase = supabaseOrigins(supabaseUrl);
  const scriptSrc = production
    ? "'self' 'unsafe-inline'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
  const connect = [
    "'self'",
    supabase.http,
    supabase.websocket,
    "https://va.vercel-scripts.com",
    "https://vitals.vercel-insights.com",
  ].filter(Boolean).join(" ");
  const img = [
    "'self'",
    "data:",
    "blob:",
    supabase.image,
  ].filter(Boolean).join(" ");

  if (production) {
    return [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline'",
      `img-src ${img}`,
      "font-src 'self' data:",
      `connect-src ${connect}`,
      "worker-src 'self' blob:",
      "frame-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; ");
  }

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img}`,
    "font-src 'self' data:",
    `connect-src ${connect} http://localhost:* ws://localhost:*`,
    "worker-src 'self' blob:",
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}
