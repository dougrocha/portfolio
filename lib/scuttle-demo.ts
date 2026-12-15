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
]

/** The first one runs when the playground opens. */
export const examples = [
  {
    label: "Rust projects",
    sql: "SELECT name, kind FROM projects WHERE language = 'Rust'",
  },
  { label: "All projects", sql: "SELECT * FROM projects" },
  {
    label: "Count by language",
    sql: "SELECT language, COUNT(*) AS total FROM project_languages GROUP BY language ORDER BY total DESC",
  },
  {
    label: "Slang projects",
    sql: "SELECT p.name, p.kind FROM projects p JOIN project_languages l ON l.project = p.name WHERE l.language = 'Slang'",
  },
  {
    label: "Used at work",
    sql: "SELECT name, kind FROM skills WHERE at_work = true ORDER BY name",
  },
  {
    label: "Update a row",
    sql: "UPDATE projects SET active = true WHERE name = 'Kura'",
  },
  {
    label: "Explain a lookup",
    sql: "EXPLAIN SELECT kind FROM projects WHERE name = 'Veil'",
  },
  {
    label: "Explain a sort",
    sql: "EXPLAIN SELECT name FROM projects ORDER BY name LIMIT 3",
  },
  {
    label: "Explain an update",
    sql: "EXPLAIN UPDATE projects SET active = true WHERE name = 'Kura'",
  },
  {
    label: "Duplicate key",
    sql: "INSERT INTO skills VALUES ('Rust', 'language', false)",
  },
]

export function splitStatements(sql: string) {
  const statements: string[] = []
  let current = ""
  let quoted = false

  for (const char of sql) {
    if (char === "'") quoted = !quoted
    if (char === ";" && !quoted) {
      statements.push(current)
      current = ""
    } else {
      current += char
    }
  }
  statements.push(current)

  return statements.map((s) => s.trim()).filter(Boolean)
}
