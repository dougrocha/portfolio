import Link from "next/link"

import { builtWith, type Project } from "@/lib/content"

export function ProjectList({
  projects,
  headingLevel = "h3",
}: {
  projects: Project[]
  headingLevel?: "h2" | "h3"
}) {
  return (
    <ul className="-mx-3 -my-3 flex flex-col">
      {projects.map((project) => (
        <li key={project.name}>
          <ProjectLink
            href={project.href}
            className="group flex flex-col gap-1 rounded-lg px-3 py-3 focus-ring transition-colors hover:bg-muted"
          >
            <ProjectRow
              headingLevel={headingLevel}
              name={project.name}
              project={project}
              label={builtWith(project)}
            />
            <p className="text-muted-foreground">{project.summary}</p>
          </ProjectLink>
        </li>
      ))}
    </ul>
  )
}

/** Name on the left, what it is built with on the right. */
export function ProjectRow({
  headingLevel: Heading,
  name,
  project,
  label,
}: {
  headingLevel: "h2" | "h3"
  name: React.ReactNode
  /** Adds the live demo or GitHub cue. */
  project?: Project
  label: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-6">
      <div className="flex items-baseline gap-x-3">
        <Heading className="font-title">{name}</Heading>
        {project?.demo && <DemoCue />}
        {project && !project.href.startsWith("/") && <ExternalCue />}
      </div>
      {label && (
        <p className="ml-auto text-muted-foreground max-sm:text-sm">{label}</p>
      )}
    </div>
  )
}

/** Projects that run on this site. The one place the brand ink shows in a list. */
export function DemoCue() {
  return <span className="text-brand">Live demo</span>
}

/**
 * Marks rows that leave the site, since the whole row is one link. Every
 * external row goes to GitHub, so the word only goes to screen readers.
 */
function ExternalCue() {
  return (
    <span className="text-muted-foreground">
      <span
        aria-hidden="true"
        className="inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        ↗
      </span>
      <span className="sr-only">(opens GitHub)</span>
    </span>
  )
}

function ProjectLink({
  href,
  ...props
}: {
  href: string
  className: string
  children: React.ReactNode
}) {
  if (href.startsWith("/")) return <Link href={href} {...props} />

  return <a href={href} {...props} />
}
