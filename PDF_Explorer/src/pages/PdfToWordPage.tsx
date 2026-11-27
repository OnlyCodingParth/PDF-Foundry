import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { PdfToWordHero } from "../../components/tools/pdf-to-word/PdfToWordHero"
import { PdfToWordWorkspace } from "../../components/tools/pdf-to-word/PdfToWordWorkspace"
import { HowToPdfToWord } from "../../components/tools/pdf-to-word/HowToPdfToWord"
import "../../components/tools/pdf-to-word/pdf-to-word.css"

export function PdfToWordPage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "PDF to Word — Convert PDF to Editable DOCX Free | PDF Foundry"
  }, [])

  const handleHeroSelectClick = () => {
    if (triggerSelectRef.current) {
      triggerSelectRef.current()
    }
  }

  return (
    <div className="pdftoword-page">
      <Navbar />
      <main className="pdftoword-main" id="main-content">
        {/* 1. HERO SECTION */}
        <PdfToWordHero onSelectClick={handleHeroSelectClick} />

        {/* 2. WORKFLOW ILLUSTRATION SECTION (Immediately after Hero) */}
        <section
          className="pdftoword-workflow-section"
          aria-labelledby="pdftoword-workflow-heading"
        >
          <div className="page-shell">
            <h2 id="pdftoword-workflow-heading" className="sr-only">
              How PDF to Word conversion works
            </h2>
            <div className="pdftoword-workflow-container">
              <img
                src="/images/tools/pdf-to-word/pdf-to-word-workflow.png"
                alt="PDF Foundry PDF to Word workflow: 1 Upload PDF, 2 Choose conversion mode (Standard or OCR), 3 Convert to Word, 4 Download DOCX."
                width={2752}
                height={1536}
                className="pdftoword-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* 3. UPLOAD / CONVERSION WORKSPACE (After Workflow) */}
        <PdfToWordWorkspace
          onRegisterSelectTrigger={(trigger) => {
            triggerSelectRef.current = trigger
          }}
        />

        {/* 4. HOW IT WORKS SECTION (After Workspace) */}
        <HowToPdfToWord />
      </main>
      <Footer basePath="/" />
    </div>
  )
}
