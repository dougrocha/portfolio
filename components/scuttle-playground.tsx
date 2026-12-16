"use client"

import * as React from "react"

import { ScuttleOutput, ScuttlePlan } from "@/components/scuttle-output"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { useScuttle } from "@/hooks/use-scuttle"
import type { Db } from "@/lib/scuttle-db"
import {
  examples,
  seedStatements,
  splitStatements,
  tables,
} from "@/lib/scuttle-demo"
import {
  CrashedError,
  diff,
  explain,
  formatDuration,
  plural,
  runStatement,
  snapshot,
  writeTarget,
  type Output,
  type Snapshot,
} from "@/lib/scuttle-run"
import { cn } from "@/lib/utils"

/** Each table written since BEGIN, as it was before. Null when none is open. */
type Transaction = Map<string, Snapshot> | null

type Step = { statement: string; output: Output; summary: string }

/**
 * The plan comes from the last statement run; `ms` sums every statement.
 * `example` is the example's SQL when it ran on fresh data, so its note holds.
 */
type RunResult = {
  steps: Step[]
  plan: string | null
  ms: number
  transaction: Transaction
  example?: string
}

const subscribeNever = () => () => {}

const APPLE_PLATFORM = /Mac|iPhone|iPad|iPod/

/**
 * True on Apple devices, where the run shortcut uses ⌘ instead of Ctrl.
 * `null` until hydrated, since the server can't know the platform. The visible
 * key comes from the `data-platform` attribute set in the root layout instead.
 */
function useIsApple(): boolean | null {
  return React.useSyncExternalStore(
    subscribeNever,
    () => APPLE_PLATFORM.test(navigator.userAgent),
    () => null
  )
}

function writeVerb(statement: string) {
  if (/^insert/i.test(statement)) return "added"
  return /^update/i.test(statement) ? "updated" : "deleted"
}

function describe(statement: string, output: Output) {
  switch (output.kind) {
    case "rows":
      return plural(output.rows.length, "row")
    case "affected":
      return `${plural(output.count, "row")} ${writeVerb(statement)}`
    case "plan":
      return "Planned"
    case "done":
      if (/^commit/i.test(statement)) return "Committed"
      if (/^rollback/i.test(statement)) return "Rolled back"
      return "Done"
    case "changes":
    case "error":
      return ""
  }
}

function summarize({ steps, ms, transaction }: RunResult) {
  const last = steps.at(-1)
  if (!last || last.output.kind === "error") return ""
  const open = transaction ? " COMMIT keeps it, ROLLBACK undoes it." : ""
  return `${last.summary} in ${formatDuration(ms)}.${open}`
}

/** The rows that differ, or null when there is nothing to compare or show. */
function changes(
  table: string,
  before: Snapshot | null,
  after: Snapshot | null
): Output | null {
  if (!before || !after) return null
  const rows = diff(table, before, after).filter((row) => row.kind !== "same")
  return rows.length > 0
    ? { kind: "changes", columns: after.columns, rows }
    : null
}

/** Runs each statement in turn and stops at the first error. */
function execute(
  db: Db,
  query: string,
  openTransaction: Transaction
): RunResult {
  const steps: Step[] = []
  let transaction = openTransaction
  let plan: string | null = null
  let ms = 0

  for (const statement of splitStatements(query)) {
    const ending = /^(commit|rollback)\b/i.exec(statement)?.[1].toLowerCase()
    // The end of a transaction is drawn as one table, so only if it wrote to one.
    const [written] = transaction?.size === 1 ? transaction : []
    const target = ending ? (written?.[0] ?? null) : writeTarget(statement)
    const current = target ? snapshot(db, target) : null

    const run = runStatement(db, statement)
    ms += run.ms
    if (run.output.kind === "error") {
      steps.push({ statement, output: run.output, summary: "" })
      return { steps, plan: null, ms, transaction }
    }
    plan = explain(db, statement)

    // A commit shows everything it kept. A rollback shows what came back.
    const before = ending === "commit" ? (written?.[1] ?? null) : current
    const changed = target
      ? changes(target, before, snapshot(db, target))
      : null
    const summary = describe(statement, run.output)
    steps.push({
      statement,
      output: changed ?? run.output,
      summary:
        run.output.kind === "affected" && before && !changed
          ? `${summary}, no values changed,`
          : summary,
    })

    if (ending) transaction = null
    else if (/^begin\b/i.test(statement)) transaction = new Map()
    else if (transaction && target && current && !transaction.has(target)) {
      transaction = new Map(transaction).set(target, current)
    }
  }

  return { steps, plan, ms, transaction }
}

function failure(
  statement: string,
  message: string,
  transaction: Transaction
): RunResult {
  return {
    steps: [{ statement, output: { kind: "error", message }, summary: "" }],
    plan: null,
    ms: 0,
    transaction,
  }
}

const CRASH_MESSAGE =
  "That query crashed the database, so it restarted with the sample data."

/** A query can exhaust WebAssembly's own stack, which nothing here can undo. */
const DEAD_MESSAGE =
  "That query crashed the database and it couldn't restart. Reload the page to go on."

function hasBody(output: Output) {
  return output.kind !== "done" && output.kind !== "affected"
}

/**
 * What to look for in the example's result. Every note sits in the same grid
 * cell, so the space is as tall as the longest one at any width, and the box
 * holds still when the note changes or goes away.
 */
function ExampleNote({ note }: { note: string | undefined }) {
  return (
    <div className="grid text-sm">
      {examples.map((example) => (
        <p
          key={example.label}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1"
        >
          {example.note}
        </p>
      ))}
      <p aria-live="polite" className="col-start-1 row-start-1">
        {note}
      </p>
    </div>
  )
}

export function ScuttlePlayground() {
  const [sql, setSql] = React.useState(examples[0].sql)
  const [ready, setReady] = React.useState(false)
  const [result, setResult] = React.useState<RunResult | null>(null)
  const [notice, setNotice] = React.useState("")
  const [showPlan, setShowPlan] = React.useState(false)
  /** Keys the output, so a repeated error is announced again. */
  const [runId, setRunId] = React.useState(0)
  const transactionRef = React.useRef<Transaction>(null)
  /** Runs and resets take turns, so a query sent mid-reset gets the fresh data. */
  const queueRef = React.useRef<Promise<void>>(Promise.resolve())
  const outputRef = React.useRef<HTMLDivElement>(null)
  const isApple = useIsApple()

  function show(next: RunResult) {
    transactionRef.current = next.transaction
    setResult(next)
    setRunId((id) => id + 1)
    setNotice("")
  }

  const { dbRef, failed, restart } = useScuttle(seedStatements, (db) => {
    setReady(true)
    // Opens with rows on screen, unless someone has already started typing.
    if (sql === examples[0].sql)
      show({ ...execute(db, sql, null), example: sql })
  })

  function enqueue(task: () => Promise<void>) {
    const turn = queueRef.current.then(task)
    queueRef.current = turn.catch(() => {})
  }

  async function startOver() {
    await restart()
    transactionRef.current = null
  }

  function run(query: string, { fresh = false } = {}) {
    if (splitStatements(query).length === 0) {
      setNotice("There is no SQL to run.")
      return
    }
    enqueue(async () => {
      if (fresh) await startOver()
      const db = dbRef.current
      if (!db) return
      const transaction = transactionRef.current
      try {
        const result = execute(db, query, transaction)
        show(fresh ? { ...result, example: query } : result)
      } catch (error) {
        if (!(error instanceof CrashedError)) throw error
        try {
          await startOver()
          show(failure(query, CRASH_MESSAGE, null))
        } catch {
          show(failure(query, DEAD_MESSAGE, null))
        }
      }
    })
  }

  function reset() {
    enqueue(async () => {
      await startOver()
      setResult(null)
      setNotice("Sample data restored.")
    })
  }

  if (failed) {
    return (
      <p role="alert" className="p-4 text-sm text-destructive">
        The database couldn&apos;t start in this browser. WebAssembly may be
        turned off.
      </p>
    )
  }

  const steps = result?.steps ?? []
  const shown = steps.filter(({ output }) => hasBody(output))
  const lastKind = steps.at(-1)?.output.kind
  // An EXPLAIN already shows its plan as the result.
  const canShowPlan = lastKind !== "error" && lastKind !== "plan"
  // Gone once the SQL is edited or run again, when it may no longer be true.
  const note = examples.find(
    (example) => example.sql === sql && example.sql === result?.example
  )?.note

  return (
    <div className="divide-y">
      <div className="flex flex-col gap-2 px-4 py-3">
        <div
          role="group"
          aria-label="Example queries"
          className="flex flex-wrap gap-x-5 gap-y-1"
        >
          {examples.map((example) => (
            <button
              key={example.label}
              type="button"
              disabled={!ready}
              aria-pressed={sql === example.sql}
              onClick={() => {
                setSql(example.sql)
                run(example.sql, { fresh: true })
              }}
              className="quiet-link underline-offset-4 aria-pressed:text-foreground aria-pressed:underline"
            >
              {example.label}
            </button>
          ))}
        </div>
        <ExampleNote note={note} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          run(sql)
        }}
      >
        <label htmlFor="scuttle-sql" className="sr-only">
          SQL query
        </label>
        <textarea
          id="scuttle-sql"
          value={sql}
          rows={3}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(event) => setSql(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              run(sql)
            }
          }}
          className="block field-sizing-content min-h-21 w-full resize-none bg-transparent px-4 py-3 font-mono text-base outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset md:text-sm"
        />
        <div className="flex flex-wrap items-center gap-2 px-4 pt-1 pb-3">
          <Button
            type="submit"
            disabled={!ready}
            aria-keyshortcuts={
              isApple === null
                ? undefined
                : isApple
                  ? "Meta+Enter"
                  : "Control+Enter"
            }
          >
            Run
            <KbdGroup
              aria-hidden
              className="-mr-1 ml-0.5 hidden pointer-fine:inline-flex [&>kbd]:rounded-[calc(var(--radius-lg)-0.375rem)]"
            >
              <Kbd className="hidden bg-primary-foreground/15 text-primary-foreground in-data-[platform=apple]:inline-flex">
                ⌘
              </Kbd>
              <Kbd className="bg-primary-foreground/15 text-primary-foreground in-data-[platform=apple]:hidden">
                Ctrl
              </Kbd>
              <Kbd className="bg-primary-foreground/15 text-primary-foreground">
                ↵
              </Kbd>
            </KbdGroup>
          </Button>
          <Button
            type="button"
            variant={showPlan ? "secondary" : "ghost"}
            aria-pressed={showPlan}
            onClick={() => setShowPlan((show) => !show)}
          >
            Show plan
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!ready}
            onClick={reset}
          >
            Reset data
          </Button>
        </div>
      </form>

      {/* Tall enough for the first result, so the page below holds still. */}
      <div
        ref={outputRef}
        role="group"
        aria-label="Result"
        tabIndex={-1}
        className="min-h-64 outline-hidden"
      >
        <p
          role="status"
          className="px-4 py-3 text-sm text-muted-foreground tabular-nums empty:hidden"
        >
          {ready
            ? notice || (result && summarize(result))
            : "Starting Scuttle DB in your browser…"}
        </p>
        {shown.map(({ statement, output }, i) => (
          <div
            key={`${runId}-${i}`}
            role={output.kind === "error" ? "alert" : undefined}
            className={cn(output.kind === "error" && "first-of-type:pt-3")}
          >
            {shown.length > 1 && (
              <code className="block border-t px-4 py-3 font-mono text-sm wrap-break-word text-muted-foreground">
                {statement}
              </code>
            )}
            <ScuttleOutput output={output} />
          </div>
        ))}
        {result?.transaction && (
          <div className="flex gap-2 border-t px-4 py-3">
            {["ROLLBACK", "COMMIT"].map((statement) => (
              <Button
                key={statement}
                type="button"
                variant="outline"
                className="font-mono font-normal"
                onClick={() => {
                  // These buttons go away, so keyboard focus moves to the result.
                  outputRef.current?.focus({ preventScroll: true })
                  run(statement)
                }}
              >
                {statement}
              </Button>
            ))}
          </div>
        )}
        {showPlan && result && canShowPlan && (
          <div className="border-t px-4 py-3">
            <h3 className="pb-1 font-mono text-sm text-muted-foreground">
              Plan
            </h3>
            <ScuttlePlan
              text={result.plan ?? "There is no plan for this statement."}
            />
          </div>
        )}
      </div>

      <details className="px-4 py-3 text-sm text-muted-foreground">
        <summary className="w-fit cursor-pointer rounded-sm focus-ring hover:text-foreground">
          Tables you can query
        </summary>
        <div className="flex flex-col gap-1 pt-2">
          {tables.map((table) => (
            <p key={table.name}>
              <span className="font-mono text-foreground">{table.name}</span> (
              {table.columns.join(", ")})
              {table.primaryKey && <>, keyed on {table.primaryKey}</>}
            </p>
          ))}
        </div>
      </details>
    </div>
  )
}
