// Writes the static Reflow demo to <out>, from the `reflow convert` outputs in
// <converted>/<slug>. Run by scripts/build-reflow.sh from reflow's web/ folder:
// bun portfolio-viewer/build.mjs <converted> <out> <slug>...
//
//   <out>/embed/loader.js             the script a customer site includes
//   <out>/reflow/viewer/*             the viewer's script, styles and fonts
//   <out>/reflow/embed/<slug>.html    the framed page, served at /embed/<slug>
//   <out>/reflow/docs/<slug>/*        the converted document
//   <out>/reflow/source/<slug>/*.json page layouts, served at /api/source/<slug>/<page>
//   <out>/build.json                  what the portfolio page reads
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"

import tailwind from "@tailwindcss/postcss"
import postcss from "postcss"

import { buildLoader } from "../scripts/build-loader"

const [converted, out, ...slugs] = process.argv.slice(2)
const here = import.meta.dir
const web = join(here, "..")
const viewer = join(out, "reflow/viewer")

/** The files of a conversion the viewer reads. The rest is for the standalone page and for review. */
const PUBLIC = ["manifest.json", "toc.json", "chunks", "figures", "pages", "original.pdf"]

const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 8)

const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

async function buildScript() {
  const result = await Bun.build({
    entrypoints: [join(here, "main.jsx")],
    outdir: viewer,
    target: "browser",
    format: "esm",
    splitting: true,
    minify: true,
    publicPath: "/reflow/viewer/",
    naming: { entry: "[name]-[hash].[ext]", chunk: "chunk-[hash].[ext]" },
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [
      {
        name: "next-link",
        setup(build) {
          build.onResolve({ filter: /^next\/link$/ }, () => ({ path: join(here, "link.jsx") }))
        },
      },
    ],
  })
  if (!result.success) throw new AggregateError(result.logs, "viewer build failed")
  return result.outputs.find((o) => o.kind === "entry-point").path.split("/").pop()
}

/** Latin subset of a variable Google font, saved beside the viewer, as reflow's next/font does. */
async function buildFont(family, query) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, {
    headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" },
  }).then((r) => r.text())
  const url = css.split("/* latin */")[1]?.match(/url\((https:[^)]+\.woff2)\)/)?.[1]
  if (!url) throw new Error(`no latin woff2 for ${family}`)
  const data = Buffer.from(await (await fetch(url)).arrayBuffer())
  const name = `${family.toLowerCase().replace(" ", "-")}-${hash(data)}.woff2`
  await writeFile(join(viewer, name), data)
  return `@font-face{font-family:"${family}";src:url(/reflow/viewer/${name}) format("woff2");font-weight:100 900;font-display:swap}`
}

async function buildStyles() {
  const from = join(web, "src/app/globals.css")
  const { css } = await postcss([tailwind({ optimize: { minify: true } })]).process(await readFile(from, "utf8"), { from })
  const fonts = [await buildFont("Geist", "Geist:wght@100..900"), await buildFont("Geist Mono", "Geist+Mono:wght@100..900")]
  const all = `${fonts.join("")}:root{--font-geist-mono:"Geist Mono"}${css}`
  const name = `viewer-${hash(all)}.css`
  await writeFile(join(viewer, name), all)
  return name
}

async function buildDocument(slug, script, styles) {
  const from = join(converted, slug)
  const to = join(out, "reflow/docs", slug)
  await mkdir(to, { recursive: true })
  for (const name of await readdir(from)) {
    if (PUBLIC.includes(name)) await cp(join(from, name), join(to, name), { recursive: true })
  }

  // What reflow's /api/source/<slug>/<page> route answers, for "Show on page".
  const layouts = join(from, "layout")
  const source = join(out, "reflow/source", slug)
  await mkdir(source, { recursive: true })
  for (const name of await readdir(layouts)) {
    const { w, h, sections = [] } = JSON.parse(await readFile(join(layouts, name), "utf8"))
    await writeFile(join(source, `${parseInt(name, 10)}.json`), JSON.stringify({ width: w, height: h, sections }))
  }

  const manifest = JSON.parse(await readFile(join(from, "manifest.json"), "utf8"))
  const title = escapeHtml(manifest.title)
  const html = `<!doctype html>
<html lang="en" class="font-sans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}: transcript</title>
<link rel="stylesheet" href="/reflow/viewer/${styles}">
<link rel="preload" href="/reflow/docs/${slug}/manifest.json" as="fetch" crossorigin>
<script type="module" src="/reflow/viewer/${script}"></script>
</head>
<body>
<div id="root" data-slug="${slug}" data-title="${title}" class="flex h-dvh flex-col overflow-hidden bg-background text-foreground"></div>
</body>
</html>
`
  await mkdir(join(out, "reflow/embed"), { recursive: true })
  await writeFile(join(out, "reflow/embed", `${slug}.html`), html)
  return { slug, title: manifest.title, pages: manifest.pageCount }
}

await mkdir(viewer, { recursive: true })
await mkdir(join(out, "embed"), { recursive: true })
await writeFile(join(out, "embed/loader.js"), await buildLoader())

const script = await buildScript()
const styles = await buildStyles()
const documents = []
for (const slug of slugs) documents.push(await buildDocument(slug, script, styles))

const commit = execFileSync("git", ["rev-parse", "--short=7", "HEAD"], { cwd: web, encoding: "utf8" }).trim()
await writeFile(join(out, "build.json"), `${JSON.stringify({ branch: "main", commit, documents }, null, 2)}\n`)
