/** @type {import('next').NextConfig} */
// Next.js 15 config for the Portfolio Dashboard shell (I-2 Part A).
// Scope (Part A): strict mode + ko-KR locale + baseline security headers.
// Deferred (Part B/C): CSP tightening once LLM streaming origin is known;
// image remote-patterns once KRX / DART asset hosts are chosen.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ["ko-KR"],
    defaultLocale: "ko-KR",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

module.exports = nextConfig;
