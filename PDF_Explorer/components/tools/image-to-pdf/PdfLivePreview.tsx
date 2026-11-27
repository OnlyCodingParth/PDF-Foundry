import { useState } from "react"
import { ImageCardItem } from "./ImageCard"
import { PageLayoutSettings, computePageLayout } from "../../../src/lib/pdf/image-to-pdf-layout"
import { PAGE_SIZES_PT, MARGINS_PT } from "../../../src/lib/pdf/image-to-pdf-config"

interface PdfLivePreviewProps {
  items: ImageCardItem[]
  settings: PageLayoutSettings
}

export function PdfLivePreview({ items, settings }: PdfLivePreviewProps) {
  const [currentPageIndex, setCurrentPageIndex] = useState(0) // Page 1..N offset (chunks of 4)

  const validItems = items.filter((i) => !i.error && i.meta)
  const total = validItems.length

  const pageSizeLabel = PAGE_SIZES_PT[settings.pageSize].label
  const marginLabel = MARGINS_PT[settings.margin].label
  const orientationLabel =
    settings.pageSize === "fit-to-image"
      ? "Auto"
      : settings.orientation === "portrait"
      ? "Portrait"
      : "Landscape"
  const fitLabel =
    settings.pageSize === "fit-to-image"
      ? "Natural"
      : settings.imageFit === "fit-to-page"
      ? "Fit to Page"
      : settings.imageFit === "fill-page"
      ? "Fill Page"
      : "Original Size"

  const caption = `${pageSizeLabel} · ${orientationLabel} · ${fitLabel} · ${marginLabel}`

  const itemsPerPage = 4
  const totalPages = Math.ceil(total / itemsPerPage)
  const currentChunk = validItems.slice(
    currentPageIndex * itemsPerPage,
    (currentPageIndex + 1) * itemsPerPage
  )

  const handlePrev = () => {
    setCurrentPageIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setCurrentPageIndex((prev) => Math.min(totalPages - 1, prev + 1))
  }

  return (
    <div className="imgtopdf-preview-section">
      <div className="imgtopdf-preview-header">
        <h3 className="imgtopdf-preview-eyebrow">LIVE PDF PREVIEW</h3>
        <p className="imgtopdf-preview-caption">{caption}</p>
      </div>

      {total === 0 ? (
        <div className="imgtopdf-preview-empty">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#A1A1AA" strokeWidth="1.5" aria-hidden="true">
            <rect x="4" y="2" width="16" height="20" rx="2" />
            <path d="M9 12h6M9 16h4" strokeLinecap="round" />
          </svg>
          <span>Add images to see a preview</span>
        </div>
      ) : (
        <>
          <div className="imgtopdf-preview-canvas-grid">
            {currentChunk.map((item, idx) => {
              const pageNum = currentPageIndex * itemsPerPage + idx + 1
              const meta = item.meta!
              const layout = computePageLayout(meta.width, meta.height, settings)

              // Percentage calculations relative to page dimensions
              const topPct = (layout.imageRect.y / layout.pageHeight) * 100
              const leftPct = (layout.imageRect.x / layout.pageWidth) * 100
              const widthPct = (layout.imageRect.width / layout.pageWidth) * 100
              const heightPct = (layout.imageRect.height / layout.pageHeight) * 100

              const contentTopPct = (layout.contentRect.y / layout.pageHeight) * 100
              const contentLeftPct = (layout.contentRect.x / layout.pageWidth) * 100
              const contentWidthPct = (layout.contentRect.width / layout.pageWidth) * 100
              const contentHeightPct = (layout.contentRect.height / layout.pageHeight) * 100

              return (
                <div key={item.id} className="imgtopdf-preview-page-wrap">
                  <div
                    className="imgtopdf-preview-page-sheet"
                    style={{
                      aspectRatio: `${layout.pageWidth} / ${layout.pageHeight}`,
                    }}
                  >
                    {/* Dashed Margin Border Guide */}
                    {settings.margin !== "none" && (
                      <div
                        className="imgtopdf-preview-margin-guide"
                        style={{
                          top: `${contentTopPct}%`,
                          left: `${contentLeftPct}%`,
                          width: `${contentWidthPct}%`,
                          height: `${contentHeightPct}%`,
                        }}
                      />
                    )}

                    {/* Content area with clipping if fill-page */}
                    <div
                      className={`imgtopdf-preview-content-box ${layout.clipToContent ? "is-clipped" : ""}`}
                      style={{
                        top: `${contentTopPct}%`,
                        left: `${contentLeftPct}%`,
                        width: `${contentWidthPct}%`,
                        height: `${contentHeightPct}%`,
                      }}
                    >
                      <img
                        src={meta.thumbnailUrl}
                        alt={`Page ${pageNum}`}
                        className="imgtopdf-preview-img"
                        style={{
                          position: "absolute",
                          top: `${((layout.imageRect.y - layout.contentRect.y) / layout.contentRect.height) * 100}%`,
                          left: `${((layout.imageRect.x - layout.contentRect.x) / layout.contentRect.width) * 100}%`,
                          width: `${(layout.imageRect.width / layout.contentRect.width) * 100}%`,
                          height: `${(layout.imageRect.height / layout.contentRect.height) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="imgtopdf-preview-page-num">Page {pageNum}</span>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="imgtopdf-preview-pagination">
              <button
                type="button"
                className="imgtopdf-pagination-btn"
                onClick={handlePrev}
                disabled={currentPageIndex === 0}
                aria-label="Previous preview pages"
              >
                ‹
              </button>
              <span className="imgtopdf-pagination-info">
                Pages {currentPageIndex * itemsPerPage + 1}–{Math.min(total, (currentPageIndex + 1) * itemsPerPage)} of {total}
              </span>
              <button
                type="button"
                className="imgtopdf-pagination-btn"
                onClick={handleNext}
                disabled={currentPageIndex >= totalPages - 1}
                aria-label="Next preview pages"
              >
                ›
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
