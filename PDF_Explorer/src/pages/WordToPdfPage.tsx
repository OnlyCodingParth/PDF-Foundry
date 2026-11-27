import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { WordToPdfHero } from "../../components/tools/word-to-pdf/WordToPdfHero"
import { WordToPdfWorkspace } from "../../components/tools/word-to-pdf/WordToPdfWorkspace"
import { HowToWordToPdf } from "../../components/tools/word-to-pdf/HowToWordToPdf"
import "../../components/tools/word-to-pdf/word-to-pdf.css"

export function WordToPdfPage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "Word to PDF — Convert DOCX to PDF Free | PDF Foundry"
  }, [])

  const handleHeroSelectClick = () => {
    if (triggerSelectRef.current) {
      triggerSelectRef.current()
    }
  }

  return (
    <div className="wordtopdf-page">
      <Navbar />
      <main className="wordtopdf-main" id="main-content">
        {/* 1. HERO SECTION */}
        <WordToPdfHero onSelectClick={handleHeroSelectClick} />

        {/* 2. WORKFLOW ILLUSTRATION SECTION (Immediately after Hero) */}
        <section
          className="wordtopdf-workflow-section"
          aria-labelledby="wordtopdf-workflow-heading"
        >
          <div className="page-shell">
            <h2 id="wordtopdf-workflow-heading" className="sr-only">
              How Word to PDF conversion works
            </h2>
            <div className="wordtopdf-workflow-container">
              <img
                src="/images/tools/word-to-pdf/word-to-pdf-workflow.png"
                alt="PDF Foundry Word to PDF workflow: 1 Upload Word file, 2 Choose conversion settings (page size, orientation, quality), 3 Convert to PDF, 4 Download PDF."
                width={2752}
                height={1536}
                className="wordtopdf-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* 3. WORD UPLOAD / CONVERSION WORKSPACE (After Workflow) */}
        <WordToPdfWorkspace
          onRegisterSelectTrigger={(trigger) => {
            triggerSelectRef.current = trigger
          }}
        />

        {/* 4. HOW IT WORKS SECTION (After Workspace) */}
        <HowToWordToPdf />
      </main>
      <Footer basePath="/" />
    </div>
  )
}
