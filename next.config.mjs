/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets the automated tests build a second copy (with test settings) without
  // overwriting the normal build output. Normal use is unaffected.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    unoptimized: true,
  },
  async headers() {
    let supabaseOrigin = "";
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (supabaseUrl) supabaseOrigin = new URL(supabaseUrl).origin;
    } catch {
      supabaseOrigin = "";
    }
    let remoteConnect = "";
    if (supabaseOrigin) {
      let websocketOrigin = supabaseOrigin;
      if (supabaseOrigin.startsWith("https://")) {
        websocketOrigin = `wss://${supabaseOrigin.slice("https://".length)}`;
      } else if (supabaseOrigin.startsWith("http://")) {
        websocketOrigin = `ws://${supabaseOrigin.slice("http://".length)}`;
      }
      remoteConnect = ` ${supabaseOrigin} ${websocketOrigin}`;
    }
    const remoteImage = supabaseOrigin ? ` ${supabaseOrigin}` : "";
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:${remoteImage}; font-src 'self' data:; connect-src 'self' http://localhost:* ws://localhost:*${remoteConnect}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`,
          },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
}

export default nextConfig
