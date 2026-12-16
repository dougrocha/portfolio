import type { StaticImageData } from "next/image"

import build from "@/lib/reflow/build.json"
import brochurePage from "@/public/reflow/docs/antibiotics-brochure/pages/0001.webp"
import civicsPage from "@/public/reflow/docs/civics-test/pages/0001.webp"
import fw9Page from "@/public/reflow/docs/fw9/pages/0001.webp"

/** The site key Reflow's loader sends with each lookup. */
export const REFLOW_SITE = "portfolio"

/**
 * What to show for each converted document, keyed by its slug in build.json.
 * `note` points at something to look for once it is open.
 */
const copy: Record<
  string,
  { name: string; note: string; firstPage: StaticImageData }
> = {
  "civics-test": {
    name: "US civics test",
    note: "Skip to a section, or search all 128 questions.",
    firstPage: civicsPage,
  },
  fw9: {
    name: "IRS Form W-9",
    note: "Type in a box, then download the PDF filled in.",
    firstPage: fw9Page,
  },
  "antibiotics-brochure": {
    name: "CDC antibiotics brochure",
    note: "Its three columns a page become one column.",
    firstPage: brochurePage,
  },
}

export const reflowDocuments = build.documents.map(
  ({ slug, title, pages }) => ({
    slug,
    pages,
    name: copy[slug]?.name ?? title,
    note: copy[slug]?.note,
    firstPage: copy[slug]?.firstPage,
    href: `/reflow/docs/${slug}/original.pdf`,
  })
)
