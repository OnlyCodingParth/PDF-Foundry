import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { SplitterHero } from "../../components/tools/splitter/SplitterHero"
import { SplitterWorkspace } from "../../components/tools/splitter/SplitterWorkspace"
import { HowToSplit } from "../../components/tools/splitter/HowToSplit"
import "../../components/tools/splitter/splitter.css"

export function SplitPdfPage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "Split PDF Files — Extract Pages Free | PDF Foundry"
  }, [])

  const handleHeroSelectClick = () => {
    if (triggerSelectRef.current) {
      triggerSelectRef.current()
    }
  }

  return (
    <div className="splitter-page">
      <Navbar />
      <main className="splitter-main" id="main-content">
        {/* 1. HERO SECTION */}
        <SplitterHero onSelectClick={handleHeroSelectClick} />

        {/* 2. WORKFLOW ILLUSTRATION SECTION */}
        <section
          className="splitter-workflow-section"
          aria-labelledby="splitter-workflow-heading"
        >
          <div className="page-shell">
            <h2 id="splitter-workflow-heading" className="sr-only">
              How PDF splitting works
            </h2>
            <div className="splitter-workflow-container">
              <img
                src="/images/tools/pdf-splitter/pdf-splitter-workflow.png"
                alt="PDF Foundry PDF Splitter workflow: 1 Upload PDF, 2 Choose split method (Extract Pages, Every Page, Custom Ranges), 3 Select pages, 4 Download files as PDFs or a ZIP."
                width={2752}
                height={1536}
                className="splitter-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* 3. UPLOAD / SPLITTER WORKSPACE */}
        <SplitterWorkspace
          onRegisterSelectTrigger={(trigger) => {
            triggerSelectRef.current = trigger
          }}
        />

        {/* 4. HOW TO SPLIT SECTION */}
        <HowToSplit />
      </main>
      <Footer basePath="/" />
    </div>
  )
}
