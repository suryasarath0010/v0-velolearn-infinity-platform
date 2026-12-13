/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets the automated tests build a second copy (with test settings) without
  // overwriting the normal build output. Normal use is unaffected.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    unoptimized: true,
  },
}

export default nextConfig
