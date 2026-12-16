#!/usr/bin/env bash
# Builds the Reflow demo: the real loader and viewer as static files, and the
# sample PDFs converted ahead of time. Nothing is converted on the website.
#
# Works in a temporary clone of a clean `main` that matches origin, so the demo
# always runs code that is published on GitHub and your checkout is not touched.
#
# Needs uv and bun. Downloads the Geist fonts from Google Fonts and the civics
# test from USCIS.
#
# Usage: bun run build:reflow             (uses ../reflow)
#        REFLOW_DIR=../other bun run build:reflow
set -euo pipefail

# Public-domain US government PDFs only. Some of Reflow's samples may not be
# redistributed, so check samples/SOURCES.tsv there before adding one.
# The order here is the order on the page.
slugs=(civics-test fw9 antibiotics-brochure)

civics_url="https://www.uscis.gov/sites/default/files/document/questions-and-answers/2025-Civics-Test-128-Questions-and-Answers.pdf"
civics_sha256="f280608c0fb6dc1eba344b4746a7ba52d02fe411fba30cedd4371819f0abe11c"

root="$(cd "$(dirname "$0")/.." && pwd)"

fail() {
  echo "build:reflow: $1" >&2
  exit 1
}

reflow="$(cd "$root" && cd "${REFLOW_DIR:-../reflow}" 2>/dev/null && pwd)" \
  || fail "no reflow checkout at ${REFLOW_DIR:-../reflow}; set REFLOW_DIR."

branch="$(git -C "$reflow" branch --show-current)"
[ "$branch" = "main" ] || fail "$reflow is on '$branch'; switch to main first."
[ -z "$(git -C "$reflow" status --porcelain)" ] || fail "$reflow has uncommitted changes."
git -C "$reflow" fetch --quiet origin main
[ "$(git -C "$reflow" rev-parse HEAD)" = "$(git -C "$reflow" rev-parse origin/main)" ] \
  || fail "$reflow main does not match origin/main; push or pull first."

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
git clone --quiet "$reflow" "$tmp/reflow"
web="$tmp/reflow/web"

(cd "$tmp/reflow" && uv sync --quiet)
(cd "$web" && bun install --frozen-lockfile --silent)

mkdir "$tmp/pdfs"
cp "$tmp/reflow/samples/fw9.pdf" "$tmp/pdfs/fw9.pdf"
cp "$tmp/reflow/samples/corpus/cdc-antibiotics-trifold.pdf" "$tmp/pdfs/antibiotics-brochure.pdf"
curl -fsSL -A "Mozilla/5.0" -o "$tmp/pdfs/civics-test.pdf" "$civics_url"
echo "$civics_sha256  $tmp/pdfs/civics-test.pdf" | sha256sum --check --quiet \
  || fail "the civics test PDF changed; read the new one, then update civics_sha256."

for slug in "${slugs[@]}"; do
  (cd "$tmp/reflow" && uv run --quiet reflow convert "$tmp/pdfs/$slug.pdf" -o "$tmp/converted/$slug")
done

# The entry sits inside the clone so its imports resolve to reflow's own code.
cp -r "$root/scripts/reflow-viewer" "$web/portfolio-viewer"
(cd "$web" && NODE_ENV=production bun portfolio-viewer/build.mjs "$tmp/converted" "$tmp/out" "${slugs[@]}")

rm -rf "$root/public/reflow" "$root/public/embed"
mkdir -p "$root/public" "$root/lib/reflow"
cp -r "$tmp/out/reflow" "$tmp/out/embed" "$root/public/"
cp "$tmp/out/build.json" "$root/lib/reflow/build.json"

echo "Reflow main ($(git -C "$reflow" rev-parse --short HEAD)) copied into the site."
