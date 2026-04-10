import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";
const { withSentryConfig } = require("@sentry/nextjs");

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'via.placeholder.com' },
      { protocol: 'https', hostname: 'authjs.dev' }
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // dev 환경에서만 동작 (output: 'export'는 next build에 적용, next dev는 일반 서버로 실행됨)
  // NEXT_PUBLIC_API_URL을 Next.js dev 서버 주소로 설정하면 여기서 BE로 프록시됨 → CORS 없음
  async rewrites() {
    const beUrl = process.env.BACKEND_URL || 'http://localhost:8080';
    return [
      {
        source: '/api/:path*',
        destination: `${beUrl}/api/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
};

const withPWA = withPWAInit({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === "development",
});

export default withSentryConfig(withPWA(nextConfig), {
  org: "ssafy-e204",
  project: "javascript-nextjs",
  silent: true,
});
