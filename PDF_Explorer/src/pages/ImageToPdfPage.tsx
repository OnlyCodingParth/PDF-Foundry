import { useEffect, useRef } from "react"
import { Navbar } from "../../components/layout/Navbar"
import { Footer } from "../../components/layout/Footer"
import { ImageToPdfHero } from "../../components/tools/image-to-pdf/ImageToPdfHero"
import { ImageToPdfWorkspace } from "../../components/tools/image-to-pdf/ImageToPdfWorkspace"
import { HowToImageToPdf } from "../../components/tools/image-to-pdf/HowToImageToPdf"
import "../../components/tools/image-to-pdf/image-to-pdf.css"

export function ImageToPdfPage() {
  const triggerSelectRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    document.title = "Image to PDF — Convert JPG, PNG & WebP to PDF Free | PDF Foundry"
  }, [])

  const handleHeroSelectClick = () => {
    if (triggerSelectRef.current) {
      triggerSelectRef.current()
    }
  }

  return (
    <div className="imgtopdf-page">
      <Navbar />
      <main className="imgtopdf-main" id="main-content">
        {/* 1. HERO SECTION */}
        <ImageToPdfHero onSelectClick={handleHeroSelectClick} />

        {/* 2. WORKFLOW ILLUSTRATION SECTION (Immediately after Hero) */}
        <section
          className="imgtopdf-workflow-section"
          aria-labelledby="imgtopdf-workflow-heading"
        >
          <div className="page-shell">
            <h2 id="imgtopdf-workflow-heading" className="sr-only">
              How image to PDF conversion works
            </h2>
            <div className="imgtopdf-workflow-container">
              <img
                src="/images/tools/image-to-pdf/image-to-pdf-workflow.png"
                alt="PDF Foundry Image to PDF workflow: 1 Upload images, 2 Arrange images, 3 Customize PDF (page size, orientation, image fit, margins), 4 Download PDF."
                width={2752}
                height={1536}
                className="imgtopdf-workflow-img"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* 3. UPLOAD / CONVERSION WORKSPACE (After Workflow) */}
        <ImageToPdfWorkspace
          onRegisterSelectTrigger={(trigger) => {
            triggerSelectRef.current = trigger
          }}
        />

        {/* 4. HOW IT WORKS SECTION (After Workspace) */}
        <HowToImageToPdf />
      </main>
      <Footer basePath="/" />
    </div>
  )
}
