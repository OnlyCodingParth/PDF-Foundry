import React from "react"
import { useLocation } from "wouter"

interface WordToPdfHeroProps {
  onSelectClick: () => void
}

export function WordToPdfHero({ onSelectClick }: WordToPdfHeroProps) {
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
    const el = document.getElementById("how-to-convert-word-to-pdf")
    if (el) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
    }
  }

  return (
    <section className="wordtopdf-hero" aria-labelledby="wordtopdf-hero-heading">
      <div className="page-shell">
        <nav className="wordtopdf-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="wordtopdf-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="wordtopdf-hero__grid">
          <div className="wordtopdf-hero__left">
            <p className="eyebrow">PDF FOUNDRY / WORD TO PDF</p>
            <h1 id="wordtopdf-hero-heading" className="wordtopdf-hero__title">
              Convert Word Documents Into PDFs. Effortlessly.
            </h1>
            <p className="wordtopdf-hero__desc">
              Turn DOC and DOCX files into clean, professional PDFs while preserving your document's layout, formatting, and structure.
            </p>
            <div className="wordtopdf-hero__actions">
              <button
                type="button"
                className="button wordtopdf-hero__btn-select"
                onClick={onSelectClick}
              >
                <span>Select Word Document</span>
              </button>
              <a
                href="#how-to-convert-word-to-pdf"
                className="wordtopdf-hero__link-how"
                onClick={handleScrollToHowTo}
              >
                See how it works →
              </a>
            </div>
          </div>

          {/* Decorative Art — DOCX to PDF transformation */}
          <div className="wordtopdf-hero__right" aria-hidden="true">
            <div className="wordtopdf-hero-art">
              {/* DOCX Document Card */}
              <div className="wordtopdf-art-doc wordtopdf-art-doc--docx">
                <div className="wordtopdf-art-tag wordtopdf-art-tag--docx">DOCX</div>
                <div className="wordtopdf-art-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              {/* Translucent white arrow in the middle */}
              <div className="wordtopdf-art-arrow">
                <svg viewBox="0 0 64 32" width="56" height="28" fill="none">
                  <path
                    d="M 6 16 L 46 16"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 40 8 L 54 16 L 40 24"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* PDF Document Card */}
              <div className="wordtopdf-art-doc wordtopdf-art-doc--pdf">
                <div className="wordtopdf-art-tag wordtopdf-art-tag--pdf">PDF</div>
                <div className="wordtopdf-art-lines">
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
