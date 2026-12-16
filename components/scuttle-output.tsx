import * as React from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  isSame,
  type Cell,
  type Output,
  type RowChange,
} from "@/lib/scuttle-run"
import { cn } from "@/lib/utils"

const MARKS = {
  same: null,
  added: { sign: "+", label: "Added" },
  removed: { sign: "-", label: "Removed" },
  changed: { sign: "~", label: "Changed" },
} satisfies Record<RowChange["kind"], { sign: string; label: string } | null>

/** A join can return far more rows than a page can draw. */
const MAX_ROWS = 100

const ins = "underline decoration-foreground/40 underline-offset-4"
const del = "text-muted-foreground line-through"

function formatCell(value: Cell) {
  if (value === null) return "NULL"
  return Array.isArray(value) ? `{${value.join(", ")}}` : String(value)
}

/** Shows what a statement returned. Renders nothing when there's only a count. */
export function ScuttleOutput({ output }: { output: Output }) {
  switch (output.kind) {
    case "rows":
      return (
        <OutputTable columns={output.columns} total={output.rows.length}>
          {output.rows.slice(0, MAX_ROWS).map((row, i) => (
            <TableRow key={i}>
              {row.map((value, j) => (
                <OutputCell
                  key={j}
                  className={cn(value === null && "text-muted-foreground")}
                >
                  {formatCell(value)}
                </OutputCell>
              ))}
            </TableRow>
          ))}
          {output.rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={output.columns.length}
                className="text-muted-foreground"
              >
                No rows.
              </TableCell>
            </TableRow>
          )}
        </OutputTable>
      )
    case "changes":
      return (
        <OutputTable columns={output.columns} total={output.rows.length} marked>
          {output.rows.slice(0, MAX_ROWS).map((row, i) => (
            <ChangedRow key={i} row={row} />
          ))}
        </OutputTable>
      )
    case "plan":
      return (
        <div className="px-4 pb-3">
          <ScuttlePlan text={output.text} />
        </div>
      )
    case "error":
      return (
        <p className="px-4 pb-3 font-mono text-sm break-words text-destructive">
          {output.message}
        </p>
      )
    case "affected":
    case "done":
      return null
  }
}

/** A query plan, with the line that reads the table standing out. */
export function ScuttlePlan({ text }: { text: string }) {
  return (
    <div className="font-mono text-sm text-muted-foreground">
      {text.split("\n").map((line, i) => {
        const node = line.trimStart()
        const indent = line.length - node.length
        return (
          <p
            key={i}
            className={cn(/^(Index)?Scan:/.test(node) && "text-foreground")}
            // Long lines wrap two characters past their own indent.
            style={{ paddingLeft: `${indent + 2}ch`, textIndent: "-2ch" }}
          >
            {node}
          </p>
        )
      })}
    </div>
  )
}

function ChangedRow({ row }: { row: RowChange }) {
  const mark = MARKS[row.kind]
  return (
    <TableRow>
      <TableCell className="w-9 pr-0 font-mono">
        {mark && (
          <>
            <span aria-hidden="true">{mark.sign}</span>
            <span className="sr-only">{mark.label}</span>
          </>
        )}
      </TableCell>
      {(row.after ?? row.before).map((value, i) => (
        <OutputCell key={i}>
          {row.kind === "removed" ? (
            <del className={del}>{formatCell(value)}</del>
          ) : row.kind === "changed" ? (
            <ChangedCell before={row.before[i]} after={value} />
          ) : (
            formatCell(value)
          )}
        </OutputCell>
      ))}
    </TableRow>
  )
}

function ChangedCell({ before, after }: { before: Cell; after: Cell }) {
  if (isSame(before, after)) return formatCell(after)

  if (Array.isArray(before) && Array.isArray(after)) {
    const all = [...new Set([...before, ...after])].sort()
    return (
      <>
        {"{"}
        {all.map((item, i) => (
          <React.Fragment key={item}>
            {i > 0 && ", "}
            {!after.includes(item) ? (
              <del className={del}>{item}</del>
            ) : !before.includes(item) ? (
              <ins className={ins}>{item}</ins>
            ) : (
              item
            )}
          </React.Fragment>
        ))}
        {"}"}
      </>
    )
  }

  return (
    <>
      <del className={del}>{formatCell(before)}</del>{" "}
      <ins className={ins}>{formatCell(after)}</ins>
    </>
  )
}

function OutputTable({
  columns,
  total,
  marked,
  children,
}: {
  columns: string[]
  total: number
  /** Adds a narrow first column for the +, - and ~ signs. */
  marked?: boolean
  children: React.ReactNode
}) {
  return (
    <>
      <Table className="border-t max-sm:[&_td]:pr-1 sm:[&_td]:pr-4 max-sm:[&_th]:pr-1 [&_tr>:first-child]:pl-4">
        <TableHeader>
          <TableRow>
            {marked && (
              <TableHead className="w-9 pr-0">
                <span className="sr-only">Change</span>
              </TableHead>
            )}
            {columns.map((column, i) => (
              <TableHead key={i} className="font-mono whitespace-normal">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
      {total > MAX_ROWS && (
        <p className="border-t px-4 py-3 text-sm text-muted-foreground">
          Showing the first {MAX_ROWS} of {total.toLocaleString("en-US")} rows.
        </p>
      )}
    </>
  )
}

function OutputCell({ className, ...props }: React.ComponentProps<"td">) {
  return <TableCell className={cn("whitespace-normal", className)} {...props} />
}
