import { Section } from "@/components/section"

/**
 * Every project page has the same parts in the same order: this header, the
 * demo, how it works, what it is built with. A project with nothing to run
 * leaves out the demo. The project list shares the header.
 */
export function ProjectPage({
  name,
  source,
  summary,
  children,
}: {
  name: string
  /** The repository on GitHub. */
  source?: string
  /** One or two sentences that say what it is. */
  summary: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-12 pt-8">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h1 className="text-2xl font-title tracking-tight">{name}</h1>
          {source && (
            <a href={source} className="text-link">
              Source on GitHub
            </a>
          )}
        </div>
        <p className="max-w-prose text-lg">{summary}</p>
      </div>
      {children}
    </div>
  )
}

/** The frame is the app. Everything outside it is for reading. */
export function Demo({
  hint,
  note,
  children,
}: {
  hint: string
  note: string
  children: React.ReactNode
}) {
  return (
    <Section title="Try it">
      <p className="max-w-prose">{hint}</p>
      <div className="overflow-clip rounded-lg border bg-background">
        {children}
      </div>
      <p className="max-w-prose text-sm text-muted-foreground">{note}</p>
    </Section>
  )
}
