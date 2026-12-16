"use client"

import * as React from "react"

import { useScuttle } from "@/hooks/use-scuttle"
import type { Db } from "@/lib/scuttle-db"
import { library, librarySeed } from "@/lib/scuttle-demo"
import { plural, select } from "@/lib/scuttle-run"
import { cn } from "@/lib/utils"

const MAX_FRAMES = 60

/** Frame counts run from 1 to 180, so this is also how many rows it finds. */
const TENTH = library.length / 10

/** Lines the mark up with the middle of the slider's 1.25rem handle. */
const TENTH_LEFT = `calc(0.625rem + (100% - 1.25rem) * ${(TENTH - 1) / (MAX_FRAMES - 1)})`

type Result = { scan: string; matched: Set<number>; rowsRead: number }

function toSql(frames: number) {
  return `SELECT id FROM library WHERE frames <= ${frames}`
}

/** EXPLAIN ANALYZE runs the query, so the row count is what the scan really read. */
function measure(db: Db, frames: number): Result {
  const sql = toSql(frames)
  const lines = select(db, `EXPLAIN ANALYZE ${sql}`).rows.map(([line]) =>
    String(line).trim()
  )
  const [, scan = "", rowsRead = "0"] =
    lines
      .map((line) => /^((?:Index)?Scan: .*?) \(rows=(\d+)/.exec(line))
      .find((match) => match !== null) ?? []
  return {
    scan,
    matched: new Set(select(db, sql).rows.map(([id]) => Number(id))),
    rowsRead: Number(rowsRead),
  }
}

function describe({ rowsRead, matched }: Result) {
  const how = rowsRead === library.length ? "Read every row" : "Used the index"
  return `${how}: ${plural(rowsRead, "row")} read to find ${matched.size}.`
}

/** Every row of one table, in stored order, inked in as the engine reads it. */
export function ScuttlePlanner() {
  const [frames, setFrames] = React.useState(12)
  const [result, setResult] = React.useState<Result | null>(null)
  const { dbRef, failed } = useScuttle(librarySeed, (db) =>
    setResult(measure(db, frames))
  )
  const readAll = result?.rowsRead === library.length

  return (
    <div className="my-2 flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <code
          aria-hidden="true"
          className="font-mono text-sm text-muted-foreground"
        >
          SELECT id FROM library WHERE{" "}
          <span className="whitespace-nowrap">
            frames &lt;= <span className="text-foreground">{frames}</span>
          </span>
        </code>
        <input
          type="range"
          aria-label="Find GIFs with up to this many frames"
          aria-valuetext={
            result
              ? `${frames} frames. ${describe(result)}`
              : `${frames} frames`
          }
          min={1}
          max={MAX_FRAMES}
          value={frames}
          onChange={(event) => {
            const next = event.target.valueAsNumber
            setFrames(next)
            if (dbRef.current) setResult(measure(dbRef.current, next))
          }}
          className="ink-range w-full"
        />
      </div>
      <p
        className="-mt-2 ml-(--tenth) w-fit border-l border-muted-foreground pl-2 text-sm text-muted-foreground"
        style={{ "--tenth": TENTH_LEFT } as React.CSSProperties}
      >
        {TENTH}, a tenth of the table
      </p>

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 tabular-nums">
        {failed ? (
          <p>The database couldn&apos;t start in this browser.</p>
        ) : result ? (
          <>
            <p>{describe(result)}</p>
            <p className="font-mono text-sm text-muted-foreground">
              {result.scan}
            </p>
          </>
        ) : (
          <p>Starting the database in your browser…</p>
        )}
      </div>

      <div
        aria-hidden="true"
        className="grid grid-cols-10 font-mono text-xs leading-5 min-[22rem]:grid-cols-12 sm:grid-cols-20 sm:leading-6"
      >
        {library.map((row, i) => (
          <span
            key={row.id}
            style={{ "--sweep": `${i * 1.5}ms` } as React.CSSProperties}
            className={cn(
              "text-center text-muted-foreground transition-colors duration-150",
              readAll && "bg-foreground/8 motion-safe:delay-(--sweep)",
              result?.matched.has(row.id) && "bg-foreground text-background"
            )}
          >
            {row.frames}
          </span>
        ))}
      </div>
    </div>
  )
}
