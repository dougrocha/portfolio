# dougrocha.com

This is the source for my portfolio, [dougrocha.com](https://dougrocha.com). I built it with Next.js, React, TypeScript and Tailwind CSS, and it runs on Vercel.

It also runs [Scuttle DB](https://github.com/dougrocha/scuttle-db), a relational database I wrote from scratch in Rust. It's compiled to WebAssembly, so the queries run in your browser. You can try it in two places:

- [The Scuttle DB page](https://dougrocha.com/projects/scuttle-db) lets you write SQL against sample data.
- [The projects page](https://dougrocha.com/projects) uses a query to list my projects.

[The Reflow page](https://dougrocha.com/projects/reflow) has a demo too. [Reflow](https://github.com/dougrocha/reflow) turns PDFs into accessible HTML, and the page opens three PDFs I converted ahead of time.

[The Kura page](https://dougrocha.com/projects/kura) shows [Kura](https://github.com/dougrocha/kura), my GIF library for iPhone, Mac and the terminal.

## Run it locally

You need [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Then open [localhost:3000](http://localhost:3000).

My resume PDF comes from a private repo. If you don't have access to it, you'll see a warning and the resume page won't have a PDF. The rest of the site still works. If you do have access, log in with `gh auth login` or set `RESUME_GITHUB_TOKEN` in `.env`.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the local site |
| `bun run build` | Builds the site for production |
| `bun run typecheck` | Checks the types |
| `bun run lint` | Runs Oxlint |
| `bun run format` | Formats the TypeScript files with Prettier |
| `bun run build:scuttle` | Rebuilds the Scuttle DB WebAssembly files |
| `bun run build:reflow` | Rebuilds the Reflow viewer and sample documents |
| `bun run preview` | Deploys a Vercel preview, including uncommitted changes |

## Where things are

| Path | What's there |
| --- | --- |
| `app/` | Pages and routes |
| `components/` | Shared UI, with the base components in `components/ui/` |
| `lib/content.ts` | Most of the site's text: projects, experience and links |
| `lib/scuttle/` | Generated Scuttle DB files, so don't edit these by hand |
| `lib/reflow/`, `public/reflow/`, `public/embed/` | Generated Reflow files, so don't edit these by hand either |
| `scripts/` | The resume, Scuttle DB, Reflow and preview scripts |

## Update Scuttle DB

`bun run build:scuttle` builds from a copy of the Scuttle DB repo at `../scuttle-db`. Set `SCUTTLE_DB_DIR` if yours is somewhere else. You also need Rust and [`wasm-pack`](https://github.com/wasm-bindgen/wasm-pack).

The Scuttle DB repo has to be on `main`, with no uncommitted changes, and match GitHub. That way the site only runs code I've already published.

## Update Reflow

`bun run build:reflow` builds from a copy of the Reflow repo at `../reflow`. Set `REFLOW_DIR` if yours is somewhere else. You also need [uv](https://docs.astral.sh/uv/) and an internet connection, because it downloads the fonts and one of the sample PDFs. The Reflow repo has to be on `main` with no uncommitted changes, and match GitHub.
