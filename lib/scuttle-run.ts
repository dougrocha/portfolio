import { tables } from "@/lib/scuttle-demo"
import type { Db } from "@/lib/scuttle-db"

/** Arrays are the elements of a `SET<TEXT>`. */
export type Cell = string | number | boolean | string[] | null

/** `before` is null for a new row, `after` is null for a deleted one. */
export type RowChange =
  | { kind: "same" | "changed"; before: Cell[]; after: Cell[] }
  | { kind: "added"; before: null; after: Cell[] }
  | { kind: "removed"; before: Cell[]; after: null }

export type Output =
  | { kind: "rows"; columns: string[]; rows: Cell[][] }
  | { kind: "plan"; text: string }
  | { kind: "changes"; columns: string[]; rows: RowChange[] }
  | { kind: "affected"; count: number }
  | { kind: "done" }
  | { kind: "error"; message: string }

export type Snapshot = { columns: string[]; rows: Cell[][] }

const WRITE_STATEMENT =
  /^\s*(?:update\s+(\w+)|delete\s+from\s+(\w+)|insert\s+into\s+(\w+))/i

/** A panic inside the database left the instance unusable. */
export class CrashedError extends Error {}

function rethrowCrash(error: unknown) {
  if (error instanceof WebAssembly.RuntimeError) throw new CrashedError()
}

/** The table a statement writes to, or null if it doesn't write rows. */
export function writeTarget(statement: string) {
  const match = WRITE_STATEMENT.exec(statement)
  return match ? (match[1] ?? match[2] ?? match[3]) : null
}

/** For SQL written in this repo. Anything a visitor types goes through `runStatement`. */
export function select(db: Db, sql: string): Snapshot {
  return JSON.parse(db.run(sql))
}

function primaryKeyOf(table: string) {
  return tables.find(({ name }) => name === table)?.primaryKey ?? null
}

/** Updates move a row to the end, so keyed tables are read in key order. */
export function snapshot(db: Db, table: string): Snapshot | null {
  const key = primaryKeyOf(table)
  try {
    return JSON.parse(
      db.run(`SELECT * FROM ${table}${key ? ` ORDER BY ${key}` : ""}`)
    )
  } catch (error) {
    rethrowCrash(error)
    return null
  }
}

/** `null` for statements that have no plan, such as BEGIN and ROLLBACK. */
export function explain(db: Db, statement: string) {
  try {
    return db.explain(statement)
  } catch (error) {
    rethrowCrash(error)
    return null
  }
}

export function isSame(a: Cell | Cell[], b: Cell | Cell[]) {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** Rows in `a` that are not in `b`, counting duplicates. */
function missingFrom(a: Cell[][], b: Cell[][]) {
  const remaining = new Map<string, number>()
  for (const row of b) {
    const id = JSON.stringify(row)
    remaining.set(id, (remaining.get(id) ?? 0) + 1)
  }
  return a.filter((row) => {
    const id = JSON.stringify(row)
    const count = remaining.get(id) ?? 0
    if (count === 0) return true
    remaining.set(id, count - 1)
    return false
  })
}

/**
 * Pairs rows up by primary key. Without one, there's no telling which new row
 * an old one became, so an update comes back as a removed and an added row.
 */
export function diff(
  table: string,
  before: Snapshot,
  after: Snapshot
): RowChange[] {
  const key = before.columns.indexOf(primaryKeyOf(table) ?? "")
  if (key === -1) {
    return [
      ...missingFrom(before.rows, after.rows).map((row): RowChange => ({
        kind: "removed",
        before: row,
        after: null,
      })),
      ...missingFrom(after.rows, before.rows).map((row): RowChange => ({
        kind: "added",
        before: null,
        after: row,
      })),
    ]
  }

  const next = new Map(after.rows.map((row) => [row[key], row]))
  const changes = before.rows.map((row): RowChange => {
    const match = next.get(row[key])
    if (!match) return { kind: "removed", before: row, after: null }
    next.delete(row[key])
    const kind = isSame(row, match) ? "same" : "changed"
    return { kind, before: row, after: match }
  })
  for (const row of next.values()) {
    changes.push({ kind: "added", before: null, after: row })
  }
  return changes
}

export function runStatement(db: Db, statement: string) {
  const start = performance.now()
  try {
    const { columns, rows, rowsAffected } = JSON.parse(db.run(statement))
    const ms = performance.now() - start

    let output: Output = { kind: "done" }
    if (rowsAffected !== null) {
      output = { kind: "affected", count: rowsAffected }
    } else if (columns[0] === "QUERY PLAN") {
      output = { kind: "plan", text: rows.flat().join("\n") }
    } else if (columns.length > 0) {
      output = { kind: "rows", columns, rows }
    }
    return { output, ms }
  } catch (error) {
    rethrowCrash(error)
    const message = error instanceof Error ? error.message : String(error)
    const output: Output = { kind: "error", message }
    return { output, ms: performance.now() - start }
  }
}

/** Browsers round `performance.now()`, so a zero reading means "too fast to measure". */
export function formatDuration(ms: number) {
  if (ms === 0) return "under 1 ms"
  return `${ms < 1 ? ms.toFixed(2) : ms.toFixed(1)} ms`
}

export function plural(count: number, noun: string) {
  return `${count} ${count === 1 ? noun : `${noun}s`}`
}
