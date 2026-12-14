import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Where the road trip was before it became the homepage.
  redirects: async () => [{ source: "/trip", destination: "/", permanent: false }],
}

export default nextConfig
