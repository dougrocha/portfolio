import type { StaticImageData } from "next/image"

import build from "@/lib/reflow/build.json"
import brochurePage from "@/public/reflow/docs/antibiotics-brochure/pages/0001.webp"
import civicsPage from "@/public/reflow/docs/civics-test/pages/0001.webp"
import fw9Page from "@/public/reflow/docs/fw9/pages/0001.webp"

/** The site key Reflow's loader sends with each lookup. */
export const REFLOW_SITE = "portfolio"

/** What to show for each converted document, keyed by its slug in build.json. */
const copy: Record<
  string,
  { name: string; note: string; firstPage: StaticImageData }
> = {
  "civics-test": {
    name: "US civics test",
    note: "Questions become headings you can jump between.",
    firstPage: civicsPage,
  },
  fw9: {
    name: "IRS Form W-9",
    note: "The boxes become inputs. Fill them in and download the PDF.",
    firstPage: fw9Page,
  },
  "antibiotics-brochure": {
    name: "CDC antibiotics brochure",
    note: "Six panels with photos become one column.",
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
