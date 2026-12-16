import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { DemoVideo } from "@/components/demo-video"
import { DetailList } from "@/components/detail-list"
import { ProjectPage } from "@/components/project-page"
import { Section } from "@/components/section"
import { Kbd } from "@/components/ui/kbd"
import { alternates, openGraph } from "@/lib/metadata"
import macQuickPick from "@/public/kura/mac-quick-pick.webp"

export const metadata: Metadata = {
  title: "Kura",
  description:
    "Kura is a tagged GIF library for iPhone, Mac and the terminal, written in Rust and Swift. Search by name, tag or the text inside an image.",
  alternates: alternates("/projects/kura"),
  openGraph: openGraph("/projects/kura"),
}

export default function KuraPage() {
  return (
    <ProjectPage
      name="Kura"
      source="https://github.com/dougrocha/kura"
      summary="A GIF library I built for iPhone, Mac and the terminal. Save a GIF on one, and it syncs to the others over Tailscale."
    >
      <Section title="On iPhone, tap to copy">
        <div className="flex flex-col items-center gap-8 sm:flex-row sm:gap-10">
          <div className="w-64 shrink-0">
            <DemoVideo
              src="/kura/iphone.mp4"
              poster="/kura/iphone.jpg"
              width={640}
              height={1388}
              aria-label="Kura on an iPhone: scrolling a grid of GIFs, copying two of them, searching, and adding a tag."
              className="rounded-[2.5rem] border-[6px] border-foreground bg-foreground"
            />
          </div>
          <div className="flex flex-col gap-3">
            <p>The GIF plays as it copies.</p>
            <p>
              Search by name, tag or the text inside an image. Typing
              &ldquo;rewrite&rdquo; finds the Rust meme.
            </p>
            <p>The library is stored on the phone, so it works offline.</p>
          </div>
        </div>
      </Section>

      <Section title="On the Mac, paste into any app">
        <p className="max-w-prose">
          Press a shortcut in any app to open Quick Pick. Choose a GIF and press{" "}
          <Kbd>Return</Kbd> to paste it.
        </p>
        <Image
          src={macQuickPick}
          alt="Quick Pick, a floating search box above a grid of GIFs and images."
          sizes="(min-width: 42rem) 44rem, 111vw"
          // The picture includes 5% of empty space around the panel for its shadow.
          className="-mx-[5.5%] -mt-4 w-[111%] max-w-none mix-blend-multiply"
        />
        <p className="max-w-prose">
          To add images, drop files or links on the main window. Kura turns
          video clips into GIFs.
        </p>
      </Section>

      <Section title="In the terminal, browse with the keyboard">
        <p className="max-w-prose">
          The terminal app shows a preview of each image. Press <Kbd>/</Kbd> to
          search and <Kbd>Enter</Kbd> to copy.
        </p>
        <DemoVideo
          src="/kura/terminal.mp4"
          poster="/kura/terminal.jpg"
          width={1320}
          height={890}
          aria-label="Kura in a terminal: moving through a list with image previews, searching for “cat”, and copying a GIF."
          className="rounded-xl border"
        />
      </Section>

      <Section title="How it works">
        <div className="flex max-w-prose flex-col gap-3">
          <p>
            The three apps share one Rust core for storage, search and sync. The
            iPhone and Mac apps are written in SwiftUI and talk to a small Rust
            server. On iPhone, that server runs inside the app.
          </p>
          <p>
            Devices sync directly with each other over Tailscale, so sync works
            away from home. Computers on your Tailscale account pair without a
            code. Other devices pair with a QR code. On the same Wi-Fi, you
            don&apos;t need Tailscale. There is no Kura account and no cloud.
          </p>
          <p>
            If two devices rename the same GIF, the newer name wins. If each
            adds a tag, Kura keeps both tags. I wrote that sync code for{" "}
            <Link href="/projects/scuttle-db" className="text-link">
              Scuttle DB
            </Link>
            , my database.
          </p>
        </div>
      </Section>

      <Section title="Built with">
        <DetailList
          items={[
            { label: "Core", value: "Rust, Tokio, SQLite" },
            { label: "Server", value: "axum, rustls" },
            { label: "Apps", value: "Swift, SwiftUI, Apple Vision" },
            {
              label: "Terminal",
              value: "hako, my TUI library built on ratatui",
            },
            { label: "Sync", value: "Tailscale, scuttle-sync" },
          ]}
        />
      </Section>
    </ProjectPage>
  )
}
