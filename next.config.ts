import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  agentRules: false,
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
    ]
  },
}

export default nextConfig
