"use client"

import * as React from "react"

import { createDatabase, dispose, type Db } from "@/lib/scuttle-db"

/**
 * One in-memory database for the component that calls it. `onReady` runs once
 * the seed data is in, so the component can show a first result.
 * `seed` has to be a constant, since a new array starts a new database.
 */
export function useScuttle(seed: string[], onReady: (db: Db) => void) {
  const dbRef = React.useRef<Db | null>(null)
  const mountedRef = React.useRef(false)
  const [failed, setFailed] = React.useState(false)
  const ready = React.useEffectEvent(onReady)

  React.useEffect(() => {
    let cancelled = false
    mountedRef.current = true

    createDatabase(seed).then(
      (db) => {
        if (cancelled) return dispose(db)
        dbRef.current = db
        ready(db)
      },
      () => !cancelled && setFailed(true)
    )

    return () => {
      cancelled = true
      mountedRef.current = false
      dispose(dbRef.current)
      dbRef.current = null
    }
  }, [seed])

  /** Swaps in a fresh copy of the seed data. Null if the component is gone. */
  async function restart() {
    const db = await createDatabase(seed)
    if (!mountedRef.current) {
      dispose(db)
      return null
    }
    dispose(dbRef.current)
    dbRef.current = db
    return db
  }

  return { dbRef, failed, restart }
}
