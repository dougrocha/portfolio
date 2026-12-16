import type { Metadata } from "next"
import Link from "next/link"

import { DetailList } from "@/components/detail-list"
import { Demo, ProjectPage } from "@/components/project-page"
import { ScuttlePlanner } from "@/components/scuttle-planner"
import { ScuttlePlayground } from "@/components/scuttle-playground"
import { Section } from "@/components/section"
import { alternates, openGraph } from "@/lib/metadata"
import build from "@/lib/scuttle/build.json"

export const metadata: Metadata = {
  title: "Scuttle DB",
  description:
    "A relational database written from scratch in Rust, with its own SQL parser, planner, indexes and page-based storage, running in your browser through WebAssembly.",
  alternates: alternates("/projects/scuttle-db"),
  openGraph: openGraph("/projects/scuttle-db"),
}

export default function ScuttleDbPage() {
  return (
    <ProjectPage
      name="Scuttle DB"
      source="https://github.com/dougrocha/scuttle-db"
      summary="A relational database I wrote from scratch in Rust. It runs in your browser through WebAssembly."
    >
      <Demo
        hint="Pick an example, or write your own SQL and run it."
        note="It runs in this tab and nothing is saved. Each example starts with fresh data."
      >
        <ScuttlePlayground />
      </Demo>

      <Section title="How it works">
        <div className="flex max-w-prose flex-col gap-3">
          <p>
            SQL goes through my own lexer, parser and planner, and the rows live
            in 8 KB pages. There is no SQL or storage library underneath.
          </p>
          <p>
            An index lets the planner jump straight to the rows it needs. Here
            are 180 made-up GIFs, each shown as its frame count. Drag past the
            mark, and the planner reads every row instead.
          </p>
        </div>
        <ScuttlePlanner />
        <div className="flex max-w-prose flex-col gap-3">
          <p>
            On disk, a commit goes to a write-ahead log first. My tests kill the
            process at random points and check that everything committed is
            still there. This page keeps its data in memory, so you can&apos;t
            try that here.
          </p>
          <p>
            The <code className="font-mono text-[0.9em]">gifs</code> table is
            built to sync between devices. If two devices rename the same GIF,
            the newer name wins. If each adds a tag, you keep both. The browser
            version has no sync, but{" "}
            <a href="https://github.com/dougrocha/kura" className="text-link">
              Kura
            </a>
            , my GIF library, uses the same sync code.
          </p>
          <p>
            It also runs the{" "}
            <Link href="/projects" className="text-link">
              project list
            </Link>
            , where you can filter this site&apos;s projects with SQL.
          </p>
        </div>
      </Section>

      <Section title="Built with">
        <DetailList
          items={[
            { label: "Engine", value: "Rust, serde, strum, crc32fast" },
            { label: "Errors", value: "thiserror, miette" },
            { label: "Browser", value: "WebAssembly, wasm-bindgen" },
            {
              label: "Size",
              value: `${Math.round(build.bytes / 1024)} KB for the whole engine`,
            },
          ]}
        />
      </Section>
    </ProjectPage>
  )
}
