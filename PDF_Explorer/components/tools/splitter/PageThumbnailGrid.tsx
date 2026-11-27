import React, { useEffect, useRef, useState } from "react"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"

interface PageThumbnailItemProps {
  pageNumber: number
  isSelected: boolean
  renderer: PdfPageRenderService
  onToggle: (pageNumber: number) => void
  isFocused: boolean
  onFocus: () => void
}

function PageThumbnailItem({
  pageNumber,
  isSelected,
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

  return (
    <button
      ref={itemRef}
      type="button"
      role="button"
      className={`splitter-thumb-item ${isSelected ? "is-selected" : ""}`}
      aria-pressed={isSelected}
      aria-label={`Page ${pageNumber}${isSelected ? ", selected" : ""}`}
      tabIndex={isFocused ? 0 : -1}
      onClick={() => onToggle(pageNumber)}
      onFocus={onFocus}
    >
      <div
        className="splitter-thumb-preview"
        style={{ aspectRatio: `${1 / aspectRatio}` }}
      >
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt=""
            aria-hidden="true"
            className="splitter-thumb-img"
          />
        ) : (
          <div className="splitter-thumb-placeholder">
            <span className="splitter-thumb-placeholder-num">{pageNumber}</span>
          </div>
        )}

        {isSelected && (
          <div className="splitter-thumb-badge" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
              <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
      <span className="splitter-thumb-label">{pageNumber}</span>
    </button>
  )
}

interface PageThumbnailGridProps {
  pageCount: number
  selectedPages: number[]
  renderer: PdfPageRenderService
  onTogglePage: (pageNumber: number) => void
}

export function PageThumbnailGrid({
  pageCount,
  selectedPages,
  renderer,
  onTogglePage,
}: PageThumbnailGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [focusedIndex, setFocusedIndex] = useState(1) // 1-based
  const selectedSet = new Set(selectedPages)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (pageCount === 0) return

    let next = focusedIndex
    // Calculate columns in grid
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
      className="splitter-thumb-grid"
      role="region"
      aria-label="PDF pages thumbnail grid"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {pagesArray.map((pageNum) => (
        <PageThumbnailItem
          key={pageNum}
          pageNumber={pageNum}
          isSelected={selectedSet.has(pageNum)}
          renderer={renderer}
          onToggle={onTogglePage}
          isFocused={focusedIndex === pageNum}
          onFocus={() => setFocusedIndex(pageNum)}
        />
      ))}
    </div>
  )
}
