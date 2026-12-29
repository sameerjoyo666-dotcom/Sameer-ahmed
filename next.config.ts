import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // 90 is for the photo on the homepage.
  images: { qualities: [75, 90] },
  redirects: async () => [
    // Where the road trip was at first.
    { source: "/trip", destination: "/v1", permanent: false },
    // Where the design file was before it became the homepage.
    { source: "/v2", destination: "/", permanent: false },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
}

export default nextConfig
