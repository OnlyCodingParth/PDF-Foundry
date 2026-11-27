import React from "react"
import { useLocation } from "wouter"

interface ImageToPdfHeroProps {
  onSelectClick: () => void
}

export function ImageToPdfHero({ onSelectClick }: ImageToPdfHeroProps) {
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
    const el = document.getElementById("how-to-convert-images")
    if (el) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
    }
  }

  return (
    <section className="imgtopdf-hero" aria-labelledby="imgtopdf-hero-heading">
      <div className="page-shell">
        <nav className="imgtopdf-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="imgtopdf-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="imgtopdf-hero__grid">
          <div className="imgtopdf-hero__left">
            <p className="eyebrow">PDF FOUNDRY / IMAGE TO PDF</p>
            <h1 id="imgtopdf-hero-heading" className="imgtopdf-hero__title">
              Turn Your Images Into One Beautiful PDF.
            </h1>
            <p className="imgtopdf-hero__desc">
              Convert JPG, PNG, and other supported images into a single PDF. Arrange your images, customize page settings, and download your document in seconds.
            </p>
            <div className="imgtopdf-hero__actions">
              <button
                type="button"
                className="button imgtopdf-hero__btn-select"
                onClick={onSelectClick}
              >
                <span>Select Images</span>
              </button>
              <a
                href="#how-to-convert-images"
                className="imgtopdf-hero__link-how"
                onClick={handleScrollToHowTo}
              >
                See how it works →
              </a>
            </div>
          </div>

          {/* Decorative Art — 3 photo cards pointing to large PDF doc */}
          <div className="imgtopdf-hero__right" aria-hidden="true">
            <div className="imgtopdf-hero-art">
              {/* Photo Card 1 */}
              <div className="imgtopdf-art-card imgtopdf-art-card--1">
                <div className="imgtopdf-art-glyph">
                  <svg viewBox="0 0 32 24" width="24" height="18" fill="none" stroke="currentColor">
                    <rect x="2" y="2" width="28" height="20" rx="3" strokeWidth="1.8" />
                    <circle cx="9" cy="8" r="2.5" fill="currentColor" stroke="none" />
                    <path d="M4 19l8-7 6 5 4-3 6 5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {/* Photo Card 2 */}
              <div className="imgtopdf-art-card imgtopdf-art-card--2">
                <div className="imgtopdf-art-glyph">
                  <svg viewBox="0 0 32 24" width="24" height="18" fill="none" stroke="currentColor">
                    <rect x="2" y="2" width="28" height="20" rx="3" strokeWidth="1.8" />
                    <circle cx="9" cy="8" r="2.5" fill="currentColor" stroke="none" />
                    <path d="M4 19l8-7 6 5 4-3 6 5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {/* Photo Card 3 */}
              <div className="imgtopdf-art-card imgtopdf-art-card--3">
                <div className="imgtopdf-art-glyph">
                  <svg viewBox="0 0 32 24" width="24" height="18" fill="none" stroke="currentColor">
                    <rect x="2" y="2" width="28" height="20" rx="3" strokeWidth="1.8" />
                    <circle cx="9" cy="8" r="2.5" fill="currentColor" stroke="none" />
                    <path d="M4 19l8-7 6 5 4-3 6 5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {/* Arrow */}
              <div className="imgtopdf-art-arrow">➔</div>

              {/* Combined PDF Doc with Badge */}
              <div className="imgtopdf-art-doc">
                <span className="imgtopdf-art-tag">PDF</span>
                <div className="imgtopdf-art-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="imgtopdf-art-badge">✓</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
