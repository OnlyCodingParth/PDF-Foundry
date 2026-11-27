import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { MergerHero } from "../../components/tools/merger/MergerHero"
import { MergerWorkspace } from "../../components/tools/merger/MergerWorkspace"
import { HowToMerge } from "../../components/tools/merger/HowToMerge"
import "../../components/tools/merger/merger.css"

export function MergePdfPage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "Merge PDF Files — Combine PDFs Free | PDF Foundry"
  }, [])

  return (
    <div className="merger-page">
      <Navbar />
      <main className="merger-main" id="main-content">
        <MergerHero onSelectClick={() => triggerSelectRef.current?.()} />

        {/* Workflow Illustration Section */}
        <section
          className="merger-workflow-section"
          aria-labelledby="merger-workflow-heading"
        >
          <div className="page-shell">
            <h2 id="merger-workflow-heading" className="sr-only">
              How PDF merging works
            </h2>
            <div className="merger-workflow-container">
              <img
                src="/images/tools/pdf-merger/pdf-merger-workflow.png"
                alt="PDF Foundry PDF Merger workflow: 1 Upload PDFs, 2 Arrange files, 3 Merge PDFs, 4 Download."
                width={2752}
                height={1536}
                className="merger-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        <MergerWorkspace
          onRegisterSelectTrigger={(fn) => {
            triggerSelectRef.current = fn
          }}
        />

        <HowToMerge />
      </main>
      <Footer basePath="/" />
    </div>
  )
}
