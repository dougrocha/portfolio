export const isProduction = process.env.VERCEL_ENV === "production"

export const site = {
  name: "Doug Rocha",
  title: "Software Engineer",
  now: {
    job: "Software Developer II at Blue Cross Blue Shield of Arizona, working on the public portal.",
    learning: "Learning about game engines and inference engines with Odin.",
    // Project names, in the order the homepage shows them.
    projects: ["Scuttle DB", "Reflow", "Kura"],
  },
  url: "https://dougrocha.com",
  description:
    "Doug Rocha is a software engineer. He builds his own database, renderer and tools in Rust and Odin, and the database runs in your browser.",
}

export const links = [
  { label: "Email", href: "mailto:dougsrocha3@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/dougrocha/" },
  { label: "GitHub", href: "https://github.com/dougrocha" },
  { label: "X", href: "https://x.com/dougcoded" },
]

export type Project = {
  name: string
  /** Main language first. */
  languages: string[]
  /** Other things it is built with, shown after the languages. */
  tools?: string[]
  /** What it is, as a noun. Only the SQL demos show it. */
  kind: string
  summary: string
  href: string
  /** Links to an in-browser demo on this site instead of an external page. */
  demo?: boolean
}

export const projects: Project[] = [
  {
    name: "Scuttle DB",
    languages: ["Rust"],
    tools: ["WebAssembly"],
    kind: "Database",
    summary:
      "A relational database written from scratch, with its own SQL parser, planner, indexes and page-based storage.",
    href: "/projects/scuttle-db",
    demo: true,
  },
  {
    name: "Reflow",
    languages: ["Python", "TypeScript"],
    tools: ["React"],
    kind: "Document AI",
    summary:
      "Turns PDFs into accessible HTML, with a viewer any site can add with one script.",
    href: "/projects/reflow",
    demo: true,
  },
  {
    name: "Kura",
    languages: ["Rust", "Swift"],
    tools: ["SwiftUI"],
    kind: "GIF library",
    summary:
      "Tagged GIF library for iPhone, Mac and the terminal, with sync between devices.",
    href: "/projects/kura",
  },
  {
    name: "Veil",
    languages: ["Odin", "Slang"],
    tools: ["Vulkan"],
    kind: "Renderer",
    summary:
      "Vulkan 1.4 renderer with clustered lighting, cascaded shadows and Slang shaders that hot-reload.",
    href: "https://github.com/dougrocha/veil",
  },
  {
    name: "Markdown Language Server",
    languages: ["Rust"],
    kind: "Language server",
    summary: "Language server for Markdown notes with wiki links.",
    href: "https://github.com/dougrocha/rust_markdown_lsp_server",
  },
  {
    name: "keytrack.nvim",
    languages: ["Lua"],
    kind: "Neovim plugin",
    summary: "Neovim plugin that finds the keymaps you never use.",
    href: "https://github.com/dougrocha/keytrack.nvim",
  },
  {
    name: "Fala",
    languages: ["Odin"],
    tools: ["llama.cpp"],
    kind: "Inference server",
    summary:
      "LLM inference server on llama.cpp, built to learn batching, the KV cache and streaming.",
    href: "https://github.com/dougrocha/fala",
  },
  {
    name: "Quanty",
    languages: ["TypeScript"],
    kind: "Discord bot",
    summary:
      "Discord bot with moderation and fun commands, configured from a web dashboard.",
    href: "https://github.com/dougrocha/quanty",
  },
  {
    name: "Forms",
    languages: ["TypeScript"],
    kind: "Web app",
    summary: "Form builder with shareable links and response stats.",
    href: "https://github.com/dougrocha/form_builder",
  },
  {
    name: "Rust Text Editor",
    languages: ["Rust"],
    kind: "Text editor",
    summary: "Vim-style modal editor for the terminal.",
    href: "https://github.com/dougrocha/rust_text_editor",
  },
  {
    name: "Meka",
    languages: ["TypeScript"],
    kind: "Web app",
    summary: "Web app to track and share mechanical keyboard builds.",
    href: "https://github.com/dougrocha/KeyboardTracker",
  },
  {
    name: "Dotfiles",
    languages: [],
    tools: ["Linux", "Hyprland"],
    kind: "Config",
    summary:
      "My Linux desktop setup, linked into place by a small Odin program.",
    href: "https://github.com/dougrocha/dotfiles",
  },
]

/** The label a project carries in every list. */
export function builtWith({ languages, tools = [] }: Project) {
  return [...languages, ...tools].join(", ")
}

export type CraftEntry = {
  title: string
  /** Month and year, as shown. */
  date: string
  note: string
  image?: { src: string; alt: string; caption: string }
  links: { label: string; href: string }[]
  /** A writing post about the entry, once there is one. */
  post?: { label: string; href: string }
}

export const craft: { group: string; entries: CraftEntry[] }[] = [
  {
    group: "How I work",
    entries: [
      {
        title: "AI coding tools",
        date: "Oct 2026",
        note: "I'm learning two new tools. T3 Code runs my coding agents while I learn to trust them with more of the work. Rex is Superlogical's new terminal multiplexer.",
        links: [
          { label: "T3 Code", href: "https://github.com/pingdotgg/t3code" },
          { label: "Superlogical", href: "https://www.superlogical.com/" },
        ],
      },
      {
        title: "Dotfiles",
        date: "Sep 2026",
        note: "My Linux desktop setup, linked into place by a small Odin program.",
        links: [
          { label: "GitHub", href: "https://github.com/dougrocha/dotfiles" },
        ],
      },
    ],
  },
]

export const setup = [
  { label: "OS", value: "Arch Linux, Hyprland" },
  { label: "Terminal", value: "Ghostty, tmux, fish" },
  { label: "Editor", value: "Neovim" },
  { label: "Git", value: "lazygit" },
]

export const experience = [
  {
    role: "Software Developer II",
    org: "Blue Cross Blue Shield of Arizona",
    period: "Jun 2026 to now",
    summary:
      "Restored a third-party lead integration after eight months without leads, recovering about 1,000 leads in month one before open enrollment. Integrated a PDF viewer, fixed accessibility defects, tested about 1,000 documents with NVDA, and flagged licensing costs. Diagnosed a Sitecore Experience Edge publishing defect and designed a fix using direct item IDs. Built a Sitecore script manager with page targeting, inherited settings, and environment overrides. Implemented NICE chat for two teams across the Medicaid and AZ Blue portals, scoped a public-site migration from Vercel to Cloudflare, and led AI adoption with reusable coding-agent skills and team guides.",
  },
  {
    role: "Software Engineer Intern",
    org: "Blue Cross Blue Shield of Arizona",
    period: "May to Nov 2025",
    summary:
      "Unified search on three sites in one React hook. Coveo tags showed marketing which entry points people used. Rebuilt the BlueCard medical-policy lookup in Next.js in one sprint, ahead of a Sitecore 8 migration deadline.",
  },
  {
    role: "Software Engineer Intern",
    org: "Blue Cross Blue Shield of Arizona",
    period: "May to Nov 2023",
    summary:
      "Shipped Okta password recovery with SMS and email codes, magic links, enrollment, and cross-tab sign-in sync.",
  },
]

export const education = [
  {
    degree: "BS Computer Science",
    school: "Arizona State University",
    period: "May 2026",
  },
]
