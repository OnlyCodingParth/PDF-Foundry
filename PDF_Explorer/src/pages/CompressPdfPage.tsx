import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { CompressorHero } from "../../components/tools/compressor/CompressorHero"
import { CompressorWorkspace } from "../../components/tools/compressor/CompressorWorkspace"
import { HowToCompress } from "../../components/tools/compressor/HowToCompress"
import "../../components/tools/compressor/compressor.css"

export function CompressPdfPage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  // Scroll to top on route entry and set page title
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "Compress PDF Files — Reduce PDF Size Free | PDF Foundry"
  }, [])

  const handleHeroSelectClick = () => {
    if (triggerSelectRef.current) {
      triggerSelectRef.current()
    }
  }

  return (
    <div className="compressor-page">
      <Navbar />

      <main className="compressor-main" id="main-content">
        {/* 1. HERO SECTION */}
        <CompressorHero onSelectClick={handleHeroSelectClick} />

        {/* 2. WORKFLOW ILLUSTRATION SECTION */}
        <section
          className="compressor-workflow-section"
          aria-labelledby="workflow-illustration-heading"
        >
          <div className="page-shell">
            <h2 id="workflow-illustration-heading" className="sr-only">
              How PDF compression works
            </h2>
            <div className="compressor-workflow-container">
              <img
                src="/images/tools/pdf-compressor/pdf-compressor-workflow.png"
                alt="PDF Foundry PDF Compressor workflow: 1 Upload PDF, 2 Choose settings, 3 Compress PDF, 4 Download."
                width={2752}
                height={1536}
                className="compressor-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* 3. MAIN WORKSPACE */}
        <CompressorWorkspace
          onRegisterSelectTrigger={(trigger) => {
            triggerSelectRef.current = trigger
          }}
        />

        {/* 4. HOW TO COMPRESS A PDF */}
        <HowToCompress />
      </main>

      <Footer basePath="/" />
    </div>
  )
}
