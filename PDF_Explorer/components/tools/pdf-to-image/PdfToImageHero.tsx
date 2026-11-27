import React from "react"
import { useLocation } from "wouter"

interface PdfToImageHeroProps {
  onSelectClick: () => void
}

export function PdfToImageHero({ onSelectClick }: PdfToImageHeroProps) {
  const [, setLocation] = useLocation()

  const handleBackToTools = (e: React.MouseEvent) => {
    e.preventDefault()
    setLocation("/")
    setTimeout(() => {
      const toolsEl = document.getElementById("tools")
      if (toolsEl) {
        toolsEl.scrollIntoView({ behavior: "smooth" })
        window.history.pushState(null, "", "#tools")
      }
    }, 120)
  }

  const handleScrollToHowTo = (e: React.MouseEvent) => {
    e.preventDefault()
    const el = document.getElementById("how-to-convert")
    if (el) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
    }
  }

  return (
    <section className="pdftoimage-hero" aria-labelledby="pdftoimage-hero-heading">
      <div className="page-shell">
        <nav className="pdftoimage-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="pdftoimage-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="pdftoimage-hero__grid">
          <div className="pdftoimage-hero__left">
            <p className="eyebrow">PDF FOUNDRY / PDF TO IMAGE</p>
            <h1 id="pdftoimage-hero-heading" className="pdftoimage-hero__title">
              Turn Your PDFs Into High-Quality Images.
            </h1>
            <p className="pdftoimage-hero__desc">
              Convert every PDF page into a crisp JPG or PNG image. Choose your format, customize the quality, and download your images in seconds.
            </p>
            <div className="pdftoimage-hero__actions">
              <button
                type="button"
                className="button pdftoimage-hero__btn-select"
                onClick={onSelectClick}
              >
                <span>Select PDF</span>
              </button>
              <a
                href="#how-to-convert"
                className="pdftoimage-hero__link-how"
                onClick={handleScrollToHowTo}
              >
                See how it works →
              </a>
            </div>
          </div>

          {/* Decorative Art — Large doc on left, curved arrow, image cards with JPG/PNG tags */}
          <div className="pdftoimage-hero__right" aria-hidden="true">
            <div className="pdftoimage-hero-art">
              {/* Source PDF doc */}
              <div className="pdftoimage-art-doc pdftoimage-art-doc--source">
                <span className="pdftoimage-art-tag pdftoimage-art-tag--pdf">PDF</span>
                <div className="pdftoimage-art-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              {/* Curved pulling arrow */}
              <div className="pdftoimage-art-arrow">
                <svg viewBox="0 0 54 36" fill="none" width="54" height="36">
                  <path
                    d="M 6 26 C 24 6, 34 6, 48 14"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="4 3"
                  />
                  <path
                    d="M 40 8 L 49 14 L 41 20"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Converted Image Card 1: JPG */}
              <div className="pdftoimage-art-imgcard pdftoimage-art-imgcard--jpg">
                <span className="pdftoimage-art-tag pdftoimage-art-tag--jpg">JPG</span>
                <div className="pdftoimage-art-photo-glyph">
                  <svg viewBox="0 0 32 24" width="28" height="20" fill="none" stroke="currentColor">
                    <rect x="2" y="2" width="28" height="20" rx="3" strokeWidth="1.8" />
                    <circle cx="9" cy="8" r="2.5" fill="currentColor" stroke="none" />
                    <path d="M4 19l8-7 6 5 4-3 6 5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {/* Converted Image Card 2: PNG */}
              <div className="pdftoimage-art-imgcard pdftoimage-art-imgcard--png">
                <span className="pdftoimage-art-tag pdftoimage-art-tag--png">PNG</span>
                <div className="pdftoimage-art-photo-glyph">
                  <svg viewBox="0 0 32 24" width="28" height="20" fill="none" stroke="currentColor">
                    <rect x="2" y="2" width="28" height="20" rx="3" strokeWidth="1.8" />
                    <circle cx="9" cy="8" r="2.5" fill="currentColor" stroke="none" />
                    <path d="M4 19l8-7 6 5 4-3 6 5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
