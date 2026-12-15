import type { Metadata } from "next"
import dynamic from "next/dynamic"
import Link from "next/link"

import { ProjectPage } from "@/components/project-page"
import { alternates, openGraph } from "@/lib/metadata"

const ProjectQuery = dynamic(() =>
  import("@/components/project-query").then((mod) => mod.ProjectQuery)
)

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Rust tools, Odin graphics, Neovim plugins and web apps by Doug Rocha, including a relational database you can query in your browser.",
  alternates: alternates("/projects"),
  openGraph: openGraph("/projects"),
}

export default function ProjectsPage() {
  return (
    <ProjectPage
      name="Projects"
      summary={
        <>
          This list is a query.{" "}
          <Link href="/projects/scuttle-db" className="text-link">
            Scuttle DB
          </Link>
          , my own database engine, runs it in your browser. Pick a language or
          write some SQL.
        </>
      }
    >
      <ProjectQuery />
    </ProjectPage>
  )
}
