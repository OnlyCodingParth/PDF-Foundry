import React from "react"
import { useLocation } from "wouter"

interface CompressorHeroProps {
  onSelectClick: () => void
}

export function CompressorHero({ onSelectClick }: CompressorHeroProps) {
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
    <section className="compressor-hero" aria-labelledby="compressor-hero-heading">
      <div className="page-shell">
        <nav className="compressor-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="compressor-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="compressor-hero__grid">
          <div className="compressor-hero__left">
            <p className="eyebrow">PDF FOUNDRY / COMPRESS</p>
            <h1 id="compressor-hero-heading" className="compressor-hero__title">
              Make Your PDFs Smaller. Keep Them Readable.
            </h1>
            <p className="compressor-hero__desc">
              Reduce PDF file sizes for easier sharing, faster uploads, and convenient storage.
            </p>
            <div className="compressor-hero__actions">
              <button
                type="button"
                className="button compressor-hero__btn-select"
                onClick={onSelectClick}
              >
                <span>Select PDF</span>
              </button>
            </div>
          </div>

          {/* Decorative Glass Graphic */}
          <div className="compressor-hero__right" aria-hidden="true">
            <div className="compressor-glass-art">
              {/* Back Card (Original PDF) */}
              <div className="compressor-glass-card compressor-glass-card--large">
                <div className="compressor-glass-sheet">
                  <div className="compressor-glass-tag">PDF</div>
                  <div className="compressor-glass-lines">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>

              {/* Central Arrow & Reduction Indicator */}
              <div className="compressor-glass-arrow-wrap">
                <div className="compressor-glass-badge">Smaller</div>
                <div className="compressor-glass-arrow">↓</div>
              </div>

              {/* Front Card (Compressed PDF) */}
              <div className="compressor-glass-card compressor-glass-card--small">
                <div className="compressor-glass-sheet compressor-glass-sheet--small">
                  <div className="compressor-glass-tag compressor-glass-tag--compact">PDF</div>
                  <div className="compressor-glass-lines compressor-glass-lines--compact">
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
