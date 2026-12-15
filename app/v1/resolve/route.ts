import { REFLOW_SITE, reflowDocuments } from "@/lib/reflow-demo"

/**
 * Answers Reflow's loader (public/embed/loader.js), which asks on every PDF
 * link click whether that PDF has a converted version. This stands in for
 * Reflow's own resolver and only knows the demo documents. On "unknown" the
 * loader lets the browser open the PDF.
 */
export function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pdf = searchParams.get("url")
  const path = pdf && URL.canParse(pdf) ? new URL(pdf).pathname : null
  const document = reflowDocuments.find(({ href }) => href === path)

  if (searchParams.get("site") !== REFLOW_SITE || !document) {
    return Response.json({ status: "unknown" })
  }
  return Response.json({
    status: "ready",
    viewer: `/embed/${document.slug}?site=${REFLOW_SITE}`,
  })
}
