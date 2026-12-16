import type { Metadata } from "next"

import { DetailList } from "@/components/detail-list"
import { Demo, ProjectPage } from "@/components/project-page"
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
        note="Nothing is saved. Each example starts with fresh data."
      >
        <ScuttlePlayground />
      </Demo>

      <Section title="How it works">
        <div className="flex max-w-prose flex-col gap-3">
          <p>
            I wrote the parser, planner and B-tree indexes, with no database
            library underneath.
          </p>
          <p>
            My tests kill it at random points and check that no commit is lost.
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
