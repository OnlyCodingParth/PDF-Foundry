import React from "react"
import { useLocation } from "wouter"

interface SplitterHeroProps {
  onSelectClick?: () => void
}

export function SplitterHero({ onSelectClick }: SplitterHeroProps) {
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

  return (
    <section className="splitter-hero" aria-labelledby="splitter-hero-heading">
      <div className="page-shell">
        <nav className="splitter-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="splitter-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="splitter-hero__grid">
          <div className="splitter-hero__left">
            <p className="eyebrow">PDF FOUNDRY / SPLIT</p>
            <h1 id="splitter-hero-heading" className="splitter-hero__title">
              Split a PDF, or Pull Out Just the Pages You Need.
            </h1>
            <p className="splitter-hero__desc">
              Separate a PDF into multiple files or extract only the pages you need. Choose your pages, customize your split, and download your files in seconds.
            </p>
            {onSelectClick && (
              <div className="splitter-hero__actions">
                <button
                  type="button"
                  className="button splitter-hero__btn-select"
                  onClick={onSelectClick}
                >
                  <span>Select PDF</span>
                </button>
              </div>
            )}
          </div>

          {/* Decorative Art — Large doc on left, curved arrow, smaller docs pulled out */}
          <div className="splitter-hero__right" aria-hidden="true">
            <div className="splitter-hero-art">
              {/* Source large document */}
              <div className="splitter-art-doc splitter-art-doc--source">
                <span className="splitter-art-doc__tag">PDF</span>
                <div className="splitter-art-doc__lines splitter-art-doc__lines--source">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              {/* Curved pulling arrow */}
              <div className="splitter-art-arrow">
                <svg viewBox="0 0 48 32" fill="none" width="48" height="32" stroke="currentColor">
                  <path
                    d="M 6 22 C 20 4, 30 4, 42 12"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="4 3"
                  />
                  <path
                    d="M 36 6 L 43 12 L 35 17"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Extracted small docs */}
              <div className="splitter-art-doc splitter-art-doc--out1">
                <span className="splitter-art-doc__tag splitter-art-doc__tag--sm">PDF</span>
                <div className="splitter-art-doc__lines">
                  <span />
                  <span />
                </div>
              </div>

              <div className="splitter-art-doc splitter-art-doc--out2">
                <span className="splitter-art-doc__tag splitter-art-doc__tag--sm">PDF</span>
                <div className="splitter-art-doc__lines">
                  <span />
                  <span />
                </div>
              </div>

              <div className="splitter-art-doc splitter-art-doc--out3">
                <span className="splitter-art-doc__tag splitter-art-doc__tag--sm">PDF</span>
                <div className="splitter-art-doc__lines">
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
