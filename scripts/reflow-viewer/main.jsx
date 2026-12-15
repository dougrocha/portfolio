// The page at /embed/<slug>: reflow's own EmbedViewer, mounted without Next.
// Copied into reflow's web/ folder by scripts/build-reflow.sh, where "@/" is its src/.
import { createRoot } from "react-dom/client"

import { EmbedViewer } from "@/components/EmbedViewer"

const root = document.getElementById("root")
const { slug, title } = root.dataset

createRoot(root).render(
  <EmbedViewer slug={slug} title={title} base={`/reflow/docs/${slug}/`} />
)
