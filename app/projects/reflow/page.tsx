import type { Metadata } from "next"
import Image from "next/image"
import Script from "next/script"

import { DetailList } from "@/components/detail-list"
import { Demo, ProjectPage } from "@/components/project-page"
import { Section } from "@/components/section"
import { alternates, openGraph } from "@/lib/metadata"
import { REFLOW_SITE, reflowDocuments } from "@/lib/reflow-demo"

export const metadata: Metadata = {
  title: "Reflow",
  description:
    "Reflow turns PDFs into accessible HTML. Click a PDF link and read it as a web page, with real headings, tables and form fields.",
  alternates: alternates("/projects/reflow"),
  openGraph: openGraph("/projects/reflow"),
}

export default function ReflowPage() {
  return (
    <ProjectPage
      name="Reflow"
      source="https://github.com/dougrocha/reflow"
      summary="A converter I wrote that turns PDFs into accessible HTML. Add one script to a site, and its PDF links open as web pages."
    >
      <Demo
        hint="Pick a PDF. It opens here as a web page."
        note="I converted these ahead of time. They are plain links, so opening one in a new tab still gets the original PDF."
      >
        <ul className="grid gap-6 p-4 sm:grid-cols-3 sm:p-6">
          {reflowDocuments.map((document) => (
            <li key={document.slug}>
              <a
                href={document.href}
                className="group -m-2 flex gap-4 rounded-md p-2 focus-ring sm:flex-col"
              >
                {document.firstPage && (
                  <span className="flex w-24 shrink-0 items-start justify-center sm:aspect-[17/22] sm:w-full sm:items-end">
                    <Image
                      src={document.firstPage}
                      alt=""
                      sizes="(min-width: 40rem) 11rem, 6rem"
                      className="border shadow-sm transition-shadow group-hover:shadow-md"
                    />
                  </span>
                )}
                <span className="flex flex-col gap-1">
                  <span className="underline decoration-border underline-offset-4 transition-colors group-hover:decoration-current">
                    {document.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    PDF, {document.pages} pages. {document.note}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Demo>

      <Section title="How it works">
        <div className="flex max-w-prose flex-col gap-3">
          <p>
            The converter finds the headings, lists, tables, figures and form
            fields in a PDF and works out the reading order. It is built to meet
            WCAG 2.1 AA, and anything it is unsure about goes on a list for a
            person to check.
          </p>
          <p>
            Rules do most of the work. Hard pages can go to layout models, and a
            vision model running locally can settle form labels and headings or
            draft alt text for a person to check. I benchmarked seven local
            models for that job. The PDFs above use the rules alone.
          </p>
        </div>
      </Section>

      <Section title="Built with">
        <DetailList
          items={[
            {
              label: "Converter",
              value: "Python, PDFium, pdfplumber, pikepdf",
            },
            { label: "Models", value: "Docling, Qwen3-VL, Ollama" },
            { label: "Scans", value: "OCRmyPDF, Tesseract" },
            { label: "Viewer", value: "TypeScript, React, Tailwind CSS" },
            { label: "Embed", value: "One script, no dependencies" },
            { label: "Testing", value: "pytest, Playwright, axe" },
          ]}
        />
      </Section>

      <Script src="/embed/loader.js" data-site={REFLOW_SITE} />
    </ProjectPage>
  )
}
