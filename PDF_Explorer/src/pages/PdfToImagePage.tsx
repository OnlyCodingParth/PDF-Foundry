import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { PdfToImageHero } from "../../components/tools/pdf-to-image/PdfToImageHero"
import { PdfToImageWorkspace } from "../../components/tools/pdf-to-image/PdfToImageWorkspace"
import { HowToConvert } from "../../components/tools/pdf-to-image/HowToConvert"
import "../../components/tools/pdf-to-image/pdf-to-image.css"

export function PdfToImagePage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "PDF to Image — Convert PDF to JPG or PNG Free | PDF Foundry"
  }, [])

  const handleHeroSelectClick = () => {
    if (triggerSelectRef.current) {
      triggerSelectRef.current()
    }
  }

  return (
    <div className="pdftoimage-page">
      <Navbar />
      <main className="pdftoimage-main" id="main-content">
        {/* 1. HERO SECTION */}
        <PdfToImageHero onSelectClick={handleHeroSelectClick} />

        {/* 2. WORKFLOW ILLUSTRATION SECTION */}
        <section
          className="pdftoimage-workflow-section"
          aria-labelledby="pdftoimage-workflow-heading"
        >
          <div className="page-shell">
            <h2 id="pdftoimage-workflow-heading" className="sr-only">
              How PDF to image conversion works
            </h2>
            <div className="pdftoimage-workflow-container">
              <img
                src="/images/tools/pdf-to-image/pdf-to-image-workflow.png"
                alt="PDF Foundry PDF to Image workflow: 1 Upload PDF, 2 Choose image settings (JPG or PNG, quality, resolution), 3 Convert PDF, 4 Download images or a ZIP."
                width={2752}
                height={1536}
                className="pdftoimage-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* 3. UPLOAD / CONVERSION WORKSPACE */}
        <PdfToImageWorkspace
          onRegisterSelectTrigger={(trigger) => {
            triggerSelectRef.current = trigger
          }}
        />

        {/* 4. HOW TO CONVERT SECTION */}
        <HowToConvert />
      </main>
      <Footer basePath="/" />
    </div>
  )
}
