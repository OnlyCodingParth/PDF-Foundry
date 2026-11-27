import React, { useEffect, useRef, useState } from "react"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"

interface PageThumbnailItemProps {
  pageNumber: number
  isIncluded: boolean
  isSelectMode: boolean
  renderer: PdfPageRenderService
  onToggle: (pageNumber: number) => void
  isFocused: boolean
  onFocus: () => void
}

function PageThumbnailItem({
  pageNumber,
  isIncluded,
  isSelectMode,
  renderer,
  onToggle,
  isFocused,
  onFocus,
}: PageThumbnailItemProps) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(renderer.getCachedUrl(pageNumber))
  const [isVisible, setIsVisible] = useState(false)
  const [aspectRatio, setAspectRatio] = useState(renderer.getAspectRatio(pageNumber))
  const itemRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true)
            observer.disconnect()
          }
        })
      },
      { rootMargin: "200px" }
    )

    if (itemRef.current) {
      observer.observe(itemRef.current)
    }

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible || thumbUrl) return

    let cancelled = false
    renderer.renderPage(pageNumber).then((url: string | null) => {
      if (!cancelled && url) {
        setThumbUrl(url)
        setAspectRatio(renderer.getAspectRatio(pageNumber))
      }
    })

    return () => {
      cancelled = true
    }
  }, [isVisible, pageNumber, renderer, thumbUrl])

  useEffect(() => {
    if (isFocused && itemRef.current) {
      itemRef.current.focus()
    }
  }, [isFocused])

  const ariaLabel = isSelectMode
    ? `Page ${pageNumber}${isIncluded ? ", selected" : ""}`
    : `Page ${pageNumber}, included`

  return (
    <button
      ref={itemRef}
      type="button"
      role="button"
      className={`pdftoimage-thumb-item ${isIncluded && isSelectMode ? "is-selected" : ""} ${isIncluded && !isSelectMode ? "is-all-mode" : ""}`}
      aria-pressed={isSelectMode ? isIncluded : true}
      aria-label={ariaLabel}
      tabIndex={isFocused ? 0 : -1}
      onClick={() => onToggle(pageNumber)}
      onFocus={onFocus}
    >
      <div
        className="pdftoimage-thumb-preview"
        style={{ aspectRatio: `${1 / aspectRatio}` }}
      >
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt=""
            aria-hidden="true"
            className="pdftoimage-thumb-img"
          />
        ) : (
          <div className="pdftoimage-thumb-placeholder">
            <span className="pdftoimage-thumb-placeholder-num">{pageNumber}</span>
          </div>
        )}

        {isSelectMode && isIncluded && (
          <div className="pdftoimage-thumb-badge" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
              <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
      <span className="pdftoimage-thumb-label">{pageNumber}</span>
    </button>
  )
}

interface PageThumbnailGridProps {
  pageCount: number
  selectionMode: "all" | "selected"
  selectedPages: number[]
  renderer: PdfPageRenderService
  onTogglePage: (pageNumber: number) => void
}

export function PageThumbnailGrid({
  pageCount,
  selectionMode,
  selectedPages,
  renderer,
  onTogglePage,
}: PageThumbnailGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [focusedIndex, setFocusedIndex] = useState(1)
  const selectedSet = new Set(selectedPages)
  const isSelectMode = selectionMode === "selected"

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (pageCount === 0) return

    let next = focusedIndex
    let cols = 5
    if (containerRef.current) {
      const computed = window.getComputedStyle(containerRef.current)
      const templateCols = computed.getPropertyValue("grid-template-columns")
      const matches = templateCols.split(" ").filter(Boolean)
      if (matches.length > 0) {
        cols = matches.length
      }
    }

    switch (e.key) {
      case "ArrowRight":
        e.preventDefault()
        next = Math.min(pageCount, focusedIndex + 1)
        break
      case "ArrowLeft":
        e.preventDefault()
        next = Math.max(1, focusedIndex - 1)
        break
      case "ArrowDown":
        e.preventDefault()
        next = Math.min(pageCount, focusedIndex + cols)
        break
      case "ArrowUp":
        e.preventDefault()
        next = Math.max(1, focusedIndex - cols)
        break
      case "Home":
        e.preventDefault()
        next = 1
        break
      case "End":
        e.preventDefault()
        next = pageCount
        break
      case " ":
      case "Enter":
        e.preventDefault()
        onTogglePage(focusedIndex)
        return
      default:
        return
    }

    if (next !== focusedIndex) {
      setFocusedIndex(next)
    }
  }

  const pagesArray = Array.from({ length: pageCount }, (_, i) => i + 1)

  return (
    <div
      ref={containerRef}
      className="pdftoimage-thumb-grid"
      role="region"
      aria-label="PDF pages thumbnail grid"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {pagesArray.map((pageNum) => (
        <PageThumbnailItem
          key={pageNum}
          pageNumber={pageNum}
          isIncluded={isSelectMode ? selectedSet.has(pageNum) : true}
          isSelectMode={isSelectMode}
          renderer={renderer}
          onToggle={onTogglePage}
          isFocused={focusedIndex === pageNum}
          onFocus={() => setFocusedIndex(pageNum)}
        />
      ))}
    </div>
  )
}
