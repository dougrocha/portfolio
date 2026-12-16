import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  agentRules: false,
  // Reflow's loader and viewer ask for these fixed paths. The files are static,
  // built by scripts/build-reflow.sh. /embed/loader.js is a real file in public/.
  async rewrites() {
    return [
      { source: "/embed/:slug", destination: "/reflow/embed/:slug.html" },
      {
        source: "/api/source/:slug/:page",
        destination: "/reflow/source/:slug/:page.json",
      },
    ]
  },
  experimental: { agentUpgrade: false },
  async headers() {
    return [
      {
        // Opened directly, the PDF still shows in the browser, but saving it keeps this name.
        source: "/resume.pdf",
        headers: [
          {
            key: "Content-Disposition",
            value: 'inline; filename="Douglas_Rocha_Resume.pdf"',
          },
        ],
      },
      {
        // The converted documents are HTML made from PDFs, so only this site may
        // frame the viewer and only its own scripts run there.
        source: "/embed/:slug",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "img-src 'self' data: blob:",
              "frame-src 'self' blob:",
              "style-src 'self' 'unsafe-inline'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ]
  },
}

export default nextConfig
