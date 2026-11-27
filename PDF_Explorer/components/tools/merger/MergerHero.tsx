import React from "react"
import { useLocation } from "wouter"

interface MergerHeroProps {
  onSelectClick: () => void
}

export function MergerHero({ onSelectClick }: MergerHeroProps) {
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
    <section className="merger-hero" aria-labelledby="merger-hero-heading">
      <div className="page-shell">
        <nav className="merger-breadcrumbs" aria-label="Breadcrumbs">
          <a href="/#tools" onClick={handleBackToTools} className="merger-back-link">
            <span aria-hidden="true">←</span> All Tools
          </a>
        </nav>

        <div className="merger-hero__grid">
          <div className="merger-hero__left">
            <p className="eyebrow">PDF FOUNDRY / MERGE</p>
            <h1 id="merger-hero-heading" className="merger-hero__title">
              Bring Your PDFs Together. One Perfect File.
            </h1>
            <p className="merger-hero__desc">
              Combine multiple PDF files into a single document. Arrange your pages, merge, and download with ease.
            </p>
            <div className="merger-hero__actions">
              <button
                type="button"
                className="button merger-hero__btn-select"
                onClick={onSelectClick}
              >
                <span>Select PDF Files</span>
              </button>
            </div>
          </div>

          {/* Converging PDF Documents Graphic */}
          <div className="merger-hero__right" aria-hidden="true">
            <div className="merger-hero-art">
              {/* Input doc 1 */}
              <div className="merger-art-doc merger-art-doc--in1">
                <span className="merger-art-doc__tag">PDF</span>
                <div className="merger-art-doc__lines">
                  <span />
                  <span />
                </div>
              </div>

              {/* Arrow 1 */}
              <div className="merger-art-arrow merger-art-arrow--1">➔</div>

              {/* Input doc 2 */}
              <div className="merger-art-doc merger-art-doc--in2">
                <span className="merger-art-doc__tag">PDF</span>
                <div className="merger-art-doc__lines">
                  <span />
                  <span />
                </div>
              </div>

              {/* Arrow 2 */}
              <div className="merger-art-arrow merger-art-arrow--2">➔</div>

              {/* Input doc 3 */}
              <div className="merger-art-doc merger-art-doc--in3">
                <span className="merger-art-doc__tag">PDF</span>
                <div className="merger-art-doc__lines">
                  <span />
                  <span />
                </div>
              </div>

              {/* Arrow 3 */}
              <div className="merger-art-arrow merger-art-arrow--3">➔</div>

              {/* Output large merged doc */}
              <div className="merger-art-doc merger-art-doc--out">
                <span className="merger-art-doc__tag merger-art-doc__tag--large">PDF</span>
                <div className="merger-art-doc__lines merger-art-doc__lines--large">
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
