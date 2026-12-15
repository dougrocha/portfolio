import type { Metadata } from "next"
import Link from "next/link"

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
        note="The database runs in this tab. There is no server, and nothing is saved."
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
            Primary keys are enforced. Selective lookups, UPDATEs and DELETEs
            find their rows through an index instead of scanning the table, and
            an <code className="font-mono text-[0.9em]">ORDER BY</code> on an
            indexed column can read the index instead of sorting. Prefix a query
            with <code className="font-mono text-[0.9em]">EXPLAIN</code> to see
            which plan the planner picked.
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
