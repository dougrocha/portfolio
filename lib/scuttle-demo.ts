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

/** The first one runs when the playground opens. */
export const examples = [
  {
    label: "Rust projects",
    sql: "SELECT name, kind FROM projects WHERE language = 'Rust'",
  },
  {
    label: "Join and count",
    sql: `SELECT l.language, COUNT(*) AS total
FROM project_languages l JOIN skills s ON s.name = l.language
WHERE s.at_work = false GROUP BY l.language ORDER BY total DESC`,
  },
  {
    label: "Add a tag",
    sql: "UPDATE gifs SET tags = tags + 'classic' WHERE hash = 'a1'",
  },
  {
    label: "Duplicate key",
    sql: "INSERT INTO skills VALUES ('Rust', 'language', false)",
  },
  {
    label: "Delete every GIF",
    sql: "BEGIN;\nDELETE FROM gifs",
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

const FRAMES = [
  151, 19, 136, 67, 160, 172, 104, 101, 47, 70, 10, 135, 146, 18, 42, 4, 24, 91,
  133, 175, 71, 30, 153, 29, 68, 7, 149, 122, 156, 119, 90, 66, 36, 88, 126, 32,
  155, 169, 105, 116, 137, 5, 162, 85, 157, 33, 164, 3, 179, 97, 128, 14, 140,
  166, 112, 98, 114, 2, 55, 95, 110, 84, 31, 171, 59, 25, 16, 60, 82, 147, 152,
  54, 17, 46, 78, 6, 158, 180, 22, 61, 83, 127, 74, 75, 141, 12, 121, 167, 13,
  142, 125, 92, 96, 15, 39, 173, 154, 11, 87, 80, 132, 34, 37, 144, 27, 109,
  143, 102, 161, 150, 174, 113, 72, 99, 53, 106, 28, 73, 64, 40, 178, 159, 35,
  51, 21, 65, 118, 86, 45, 48, 8, 120, 26, 57, 69, 77, 177, 163, 123, 103, 79,
  134, 43, 62, 44, 23, 49, 124, 50, 56, 168, 139, 89, 100, 107, 145, 81, 20,
  176, 148, 76, 111, 9, 115, 170, 63, 41, 138, 108, 117, 93, 130, 131, 58, 94,
  129, 38, 52, 165, 1,
]

/** A table big enough for the planner to have a choice. `id` is the stored order. */
export const library = FRAMES.map((frames, i) => ({ id: i + 1, frames }))

export const librarySeed = [
  "CREATE TABLE library (id INT PRIMARY KEY, frames INT)",
  `INSERT INTO library VALUES ${library
    .map(({ id, frames }) => `(${id}, ${frames})`)
    .join(", ")}`,
  "CREATE INDEX by_frames ON library (frames)",
]
