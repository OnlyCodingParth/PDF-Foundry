import React from "react"
import { useLocation } from "wouter"

interface PdfToWordHeroProps {
  onSelectClick: () => void
}

export function PdfToWordHero({ onSelectClick }: PdfToWordHeroProps) {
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
    const el = document.getElementById("how-to-convert-pdf-to-word")
    if (el) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
    }
  }

  return (
    <section className="pdftoword-hero" aria-labelledby="pdftoword-hero-heading">
      <div className="page-shell">
        <nav className="pdftoword-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="pdftoword-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="pdftoword-hero__grid">
          <div className="pdftoword-hero__left">
            <p className="eyebrow">PDF FOUNDRY / PDF TO WORD</p>
            <h1 id="pdftoword-hero-heading" className="pdftoword-hero__title">
              Turn Your PDFs Into Editable Word Documents.
            </h1>
            <p className="pdftoword-hero__desc">
              Convert PDF files into editable DOCX documents while preserving their original layout, text, and formatting as accurately as possible.
            </p>
            <div className="pdftoword-hero__actions">
              <button
                type="button"
                className="button pdftoword-hero__btn-select"
                onClick={onSelectClick}
              >
                <span>Select PDF</span>
              </button>
              <a
                href="#how-to-convert-pdf-to-word"
                className="pdftoword-hero__link-how"
                onClick={handleScrollToHowTo}
              >
                See how it works →
              </a>
            </div>
          </div>

          {/* Decorative Art — PDF document morphing to DOCX document with circular arrows */}
          <div className="pdftoword-hero__right" aria-hidden="true">
            <div className="pdftoword-hero-art">
              {/* PDF Document Card */}
              <div className="pdftoword-art-doc pdftoword-art-doc--pdf">
                <div className="pdftoword-art-tag pdftoword-art-tag--pdf">PDF</div>
                <div className="pdftoword-art-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              {/* Circling Arrows SVG */}
              <div className="pdftoword-art-arrows">
                <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="currentColor">
                  {/* Top arc arrow (PDF to DOCX) */}
                  <path
                    d="M 20 40 A 35 35 0 0 1 80 40"
                    stroke="rgba(255,255,255,0.7)"
                    strokeWidth="3"
                    strokeDasharray="4 3"
                    fill="none"
                  />
                  <polygon points="76,34 84,40 76,46" fill="rgba(255,255,255,0.85)" />
                  {/* Bottom arc arrow (return) */}
                  <path
                    d="M 80 60 A 35 35 0 0 1 20 60"
                    stroke="rgba(255,255,255,0.7)"
                    strokeWidth="3"
                    strokeDasharray="4 3"
                    fill="none"
                  />
                  <polygon points="24,66 16,60 24,54" fill="rgba(255,255,255,0.85)" />
                </svg>
              </div>

              {/* DOCX Document Card */}
              <div className="pdftoword-art-doc pdftoword-art-doc--docx">
                <div className="pdftoword-art-tag pdftoword-art-tag--docx">DOCX</div>
                <div className="pdftoword-art-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
