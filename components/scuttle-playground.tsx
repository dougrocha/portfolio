"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  examples,
  seedStatements,
  splitStatements,
  tables,
} from "@/lib/scuttle-demo"
import { createDatabase, dispose, type Db } from "@/lib/scuttle-db"

type Cell = string | number | boolean | null

type Change = { columns: string[]; before: Cell[][]; after: Cell[][] }

type Output =
  | { kind: "rows"; columns: string[]; rows: Cell[][] }
  | { kind: "affected"; count: number; change: Change | null }
  | { kind: "done" }
  | { kind: "error"; message: string }

/** Output and plan come from the last statement run; `ms` sums every statement. */
type RunResult = { output: Output; plan: string | null; ms: number }

const subscribeNever = () => () => {}

const APPLE_PLATFORM = /Mac|iPhone|iPad|iPod/
const WRITE_STATEMENT = /^\s*(?:update\s+(\w+)|delete\s+from\s+(\w+))/i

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

function formatCell(value: Cell) {
  return value === null ? "NULL" : String(value)
}

/** Browsers round `performance.now()`, so a zero reading means "too fast to measure". */
function formatDuration(ms: number) {
  if (ms === 0) return "under 1 ms"
  return `${ms < 1 ? ms.toFixed(2) : ms.toFixed(1)} ms`
}

function plural(count: number, noun: string) {
  return `${count} ${count === 1 ? noun : `${noun}s`}`
}

/** Rows in `a` that are not in `b`, counting duplicates. */
function missingFrom(a: Cell[][], b: Cell[][]) {
  const remaining = new Map<string, number>()
  for (const row of b) {
    const key = JSON.stringify(row)
    remaining.set(key, (remaining.get(key) ?? 0) + 1)
  }
  return a.filter((row) => {
    const key = JSON.stringify(row)
    const count = remaining.get(key) ?? 0
    if (count === 0) return true
    remaining.set(key, count - 1)
    return false
  })
}

function writeTarget(statement: string) {
  const match = WRITE_STATEMENT.exec(statement)
  return match ? (match[1] ?? match[2]) : null
}

function selectAll(db: Db, table: string) {
  try {
    const { columns, rows } = JSON.parse(db.run(`SELECT * FROM ${table}`))
    return { columns: columns as string[], rows: rows as Cell[][] }
  } catch (error) {
    if (error instanceof WebAssembly.RuntimeError) throw error
    return null
  }
}

function summarize(result: RunResult | null) {
  if (!result) return ""
  const { output, ms } = result
  const time = formatDuration(ms)

  switch (output.kind) {
    case "rows":
      return `${plural(output.rows.length, "row")} in ${time}`
    case "affected": {
      const unchanged =
        output.change &&
        output.change.before.length === 0 &&
        output.change.after.length === 0
      return `${plural(output.count, "row")} affected in ${time}.${unchanged ? " No values changed." : ""}`
    }
    case "done":
      return `Done in ${time}.`
    case "error":
      return ""
  }
}

/** A panic inside the database left the instance unusable. */
class CrashedError extends Error {}

function execute(db: Db, query: string): RunResult {
  let output: Output = { kind: "done" }
  let plan: string | null = null
  let ms = 0

  for (const statement of splitStatements(query)) {
    try {
      const target = writeTarget(statement)
      const before = target ? selectAll(db, target) : null

      const start = performance.now()
      const response = JSON.parse(db.run(statement))
      ms += performance.now() - start

      const after = target && before ? selectAll(db, target) : null
      plan = db.explain(statement)

      output =
        response.rowsAffected !== null
          ? {
              kind: "affected",
              count: response.rowsAffected,
              change:
                before && after
                  ? {
                      columns: before.columns,
                      before: missingFrom(before.rows, after.rows),
                      after: missingFrom(after.rows, before.rows),
                    }
                  : null,
            }
          : response.columns.length > 0
            ? { kind: "rows", columns: response.columns, rows: response.rows }
            : { kind: "done" }
    } catch (error) {
      if (error instanceof WebAssembly.RuntimeError) throw new CrashedError()
      return {
        output: {
          kind: "error",
          message: error instanceof Error ? error.message : String(error),
        },
        plan: null,
        ms,
      }
    }
  }

  return { output, plan, ms }
}

export function ScuttlePlayground() {
  const dbRef = React.useRef<Db | null>(null)
  const editorRef = React.useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = React.useState<"loading" | "ready" | "failed">(
    "loading"
  )
  const [sql, setSql] = React.useState(examples[0].sql)
  const [result, setResult] = React.useState<RunResult | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [showPlan, setShowPlan] = React.useState(false)
  /** Counts runs, so a repeated query still visibly refreshes its result. */
  const [runs, setRuns] = React.useState(0)
  const output = result?.output
  const isApple = useIsApple()

  React.useEffect(() => {
    let cancelled = false

    createDatabase(seedStatements).then(
      (db) => {
        if (cancelled) return dispose(db)
        dbRef.current = db
        setStatus("ready")
        // Opens with rows on screen, unless someone has already started typing.
        const first = examples[0].sql
        if (editorRef.current?.value === first) void run(first)
      },
      () => !cancelled && setStatus("failed")
    )

    return () => {
      cancelled = true
      dispose(dbRef.current)
      dbRef.current = null
    }
  }, [])

  async function reset() {
    dispose(dbRef.current)
    dbRef.current = await createDatabase(seedStatements)
  }

  async function run(query: string) {
    const db = dbRef.current
    if (!db) return

    setNotice(null)
    setRuns((count) => count + 1)
    try {
      setResult(execute(db, query))
    } catch (error) {
      if (!(error instanceof CrashedError)) throw error
      await reset()
      setResult({
        output: {
          kind: "error",
          message:
            "That query crashed the database, so it restarted with the sample data.",
        },
        plan: null,
        ms: 0,
      })
    }
  }

  async function resetData() {
    await reset()
    setResult(null)
    setNotice("Sample data restored.")
  }

  if (status === "failed") {
    return (
      <p role="alert" className="p-4 text-sm text-destructive">
        The database couldn&apos;t start in this browser. WebAssembly may be
        turned off.
      </p>
    )
  }

  const ready = status === "ready"

  return (
    <div className="divide-y">
      <div
        role="group"
        aria-label="Example queries"
        className="flex gap-x-4 gap-y-1 overflow-x-auto px-4 py-3 whitespace-nowrap sm:flex-wrap"
      >
        {examples.map((example) => (
          <button
            key={example.label}
            type="button"
            disabled={!ready}
            aria-pressed={sql === example.sql}
            onClick={() => {
              setSql(example.sql)
              run(example.sql)
            }}
            className="quiet-link underline-offset-4 aria-pressed:text-foreground aria-pressed:underline"
          >
            {example.label}
          </button>
        ))}
      </div>

      <form
        className="flex flex-col"
        onSubmit={(event) => {
          event.preventDefault()
          run(sql)
        }}
      >
        <label htmlFor="scuttle-sql" className="sr-only">
          SQL query
        </label>
        <Textarea
          id="scuttle-sql"
          ref={editorRef}
          value={sql}
          onChange={(event) => setSql(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              run(sql)
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={2}
          className="rounded-none border-0 px-4 py-3 font-mono focus-visible:ring-inset"
        />
        <div className="flex flex-wrap items-center gap-2 px-4 pt-2 pb-3">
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
            onClick={resetData}
          >
            Reset data
          </Button>
        </div>
      </form>

      {/* Tall enough for the first result, so the page below holds still. */}
      <div className="flex min-h-72 flex-col gap-4 px-4 py-3 sm:min-h-64">
        <p
          role="status"
          className={cn(
            "text-sm text-muted-foreground tabular-nums empty:hidden",
            status === "loading" && "motion-safe:animate-pulse"
          )}
        >
          {status === "loading"
            ? "Starting Scuttle DB in your browser…"
            : (notice ?? summarize(result))}
        </p>
        <div
          key={runs}
          className="flex flex-col gap-4 empty:hidden motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
        >
          {output?.kind === "error" && (
            <p role="alert" className="font-mono text-sm text-destructive">
              {output.message}
            </p>
          )}
          {output?.kind === "rows" && (
            <ResultTable columns={output.columns} rows={output.rows} />
          )}
          {output?.kind === "affected" &&
            output.change &&
            (output.change.before.length > 0 ||
              output.change.after.length > 0) &&
            (["before", "after"] as const).map((when) => (
              <div key={when} className="flex flex-col gap-2">
                <h3 className="text-sm font-title text-muted-foreground capitalize">
                  {when}
                </h3>
                {output.change![when].length > 0 ? (
                  <ResultTable
                    columns={output.change!.columns}
                    rows={output.change![when]}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {when === "after" ? "Removed." : "No rows."}
                  </p>
                )}
              </div>
            ))}
        </div>
        {showPlan && result?.plan && (
          <div className="mt-4 flex flex-col gap-2">
            <h3 className="text-sm font-title text-muted-foreground">Plan</h3>
            <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-sm">
              {result.plan}
            </pre>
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

function ResultTable({ columns, rows }: { columns: string[]; rows: Cell[][] }) {
  return (
    <div className="scroll-shadow-x -mx-4 border-t [&_td]:first:pl-4 [&_th]:first:pl-4">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column, i) => (
              <TableHead key={i} className="font-mono whitespace-normal">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={i}>
              {row.map((cell, j) => (
                <TableCell
                  key={j}
                  className={cn(
                    "break-words whitespace-normal",
                    cell === null && "text-muted-foreground"
                  )}
                >
                  {formatCell(cell)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
