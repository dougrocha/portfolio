import { projects } from "@/lib/content"
import { sqlText } from "@/lib/scuttle-db"

const ACTIVE_PROJECTS = new Set(["Veil", "Fala"])

const skills: [name: string, kind: string, atWork: boolean][] = [
  ["Rust", "language", false],
  ["Odin", "language", false],
  ["TypeScript", "language", true],
  ["Lua", "language", false],
  ["C#", "language", true],
  ["Next.js", "framework", true],
  [".NET", "framework", true],
  ["Sitecore", "platform", true],
  ["Coveo", "platform", true],
  ["Neovim", "tool", false],
]

export const seedStatements = [
  "CREATE TABLE projects (name TEXT PRIMARY KEY, language TEXT, kind TEXT, active BOOL)",
  `INSERT INTO projects VALUES ${projects
    .map(({ name, languages, kind }) => {
      return `(${sqlText(name)}, ${sqlText(languages[0] ?? null)}, ${sqlText(kind)}, ${ACTIVE_PROJECTS.has(name)})`
    })
    .join(", ")}`,
  "CREATE TABLE project_languages (project TEXT, language TEXT)",
  `INSERT INTO project_languages VALUES ${projects
    .flatMap(({ name, languages }) =>
      languages.map((language) => `(${sqlText(name)}, ${sqlText(language)})`)
    )
    .join(", ")}`,
  "CREATE TABLE skills (name TEXT PRIMARY KEY, kind TEXT, at_work BOOL)",
  `INSERT INTO skills VALUES ${skills
    .map(
      ([name, kind, atWork]) =>
        `(${sqlText(name)}, ${sqlText(kind)}, ${atWork})`
    )
    .join(", ")}`,
  "CREATE TABLE gifs (hash TEXT PRIMARY KEY, name LWW TEXT NOT NULL, tags LWW SET<TEXT>)",
  "INSERT INTO gifs VALUES ('a1', 'this is fine', '{dog,reaction}'), ('b2', 'cat vibing', '{cat,music}'), ('c3', 'surprised pikachu', '{pokemon,reaction}')",
]

export const tables = [
  {
    name: "projects",
    columns: ["name", "language", "kind", "active"],
    primaryKey: "name",
  },
  {
    name: "project_languages",
    columns: ["project", "language"],
    primaryKey: null,
  },
  { name: "skills", columns: ["name", "kind", "at_work"], primaryKey: "name" },
  { name: "gifs", columns: ["hash", "name", "tags"], primaryKey: "hash" },
]

/**
 * The first one runs when the playground opens. `note` says what to look for in
 * the result, and only shows while that result is on screen.
 */
export const examples = [
  {
    label: "Rust projects",
    sql: "SELECT name, kind FROM projects WHERE language = 'Rust'",
    note: `There is no index on language, so it read all ${projects.length} projects to find these.`,
  },
  {
    // The planner takes an index when it finds under a tenth of the rows, so
    // this needs at least 10 projects.
    label: "Find by index",
    sql: "EXPLAIN ANALYZE SELECT kind FROM projects WHERE name = 'Kura'",
    note: `The primary key on name has an index, so the IndexScan read 1 row instead of all ${projects.length}.`,
  },
  {
    label: "Join",
    sql: `SELECT l.language, COUNT(*) AS total
FROM project_languages l JOIN skills s ON s.name = l.language
WHERE s.at_work = false GROUP BY l.language ORDER BY total DESC`,
    note: "Two tables joined: languages I use outside work, by number of projects.",
  },
  {
    label: "Add a tag",
    sql: "UPDATE gifs SET tags = tags + 'classic' WHERE hash = 'a1'",
    note: "If two devices each added a tag, a sync would keep both.",
  },
  {
    label: "Duplicate key",
    sql: "INSERT INTO skills VALUES ('Rust', 'language', false)",
    note: "The primary key refused a second Rust row, so nothing was added.",
  },
  {
    label: "Undo a delete",
    sql: "BEGIN;\nDELETE FROM gifs",
    note: "Nothing is gone until COMMIT: press ROLLBACK and all three GIFs come back.",
  },
]

/** Quoted text, a comment, a semicolon, or anything else. */
const SQL_PART = /'[^']*'?|"[^"]*"?|--[^\n]*|;|[^'";-]+|-/g

/** Drops comments, and keeps semicolons inside quotes. */
export function splitStatements(sql: string) {
  const statements = [""]
  for (const part of sql.match(SQL_PART) ?? []) {
    if (part === ";") statements.push("")
    else if (!part.startsWith("--")) statements[statements.length - 1] += part
  }
  return statements.map((s) => s.trim()).filter(Boolean)
}
