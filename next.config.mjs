/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    // Content is read from disk at runtime by the admin routes; make sure it ships with them.
    outputFileTracingIncludes: {
      "/": ["./content/**/*"],
      "/admin": ["./content/**/*"],
      "/admin/api/**/*": ["./content/**/*"],
    },
  },
}

export default nextConfig
