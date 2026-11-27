import React, { useEffect, useState, useRef } from "react"
import { PaginatedPage } from "../../../src/lib/pdf/word-to-pdf-paginate"
import { THUMB_SCALE } from "../../../src/lib/pdf/word-to-pdf-config"
import { WordFileCard } from "./WordFileCard"

interface DocumentPagePreviewProps {
  pages: PaginatedPage[]
  file: File
  summaryText: string
  isPaginating: boolean
  onReplace: () => void
  onRemove: () => void
  disabled?: boolean
}

// Global concurrency limiter for preview captures
let activePreviewCaptures = 0
const MAX_CONCURRENT_CAPTURES = 2
const captureQueue: (() => void)[] = []

function acquireCaptureSlot(): Promise<void> {
  return new Promise((resolve) => {
    if (activePreviewCaptures < MAX_CONCURRENT_CAPTURES) {
      activePreviewCaptures++
      resolve()
    } else {
      captureQueue.push(() => {
        activePreviewCaptures++
        resolve()
      })
    }
  })
}

function releaseCaptureSlot() {
  activePreviewCaptures--
  if (captureQueue.length > 0) {
    const next = captureQueue.shift()
    if (next) next()
  }
}

export function DocumentPagePreview({
  pages,
  file,
  summaryText,
  isPaginating,
  onReplace,
  onRemove,
  disabled = false,
}: DocumentPagePreviewProps) {
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({})
  const thumbUrlsRef = useRef<Record<number, string>>({})
  const observerRef = useRef<IntersectionObserver | null>(null)
  const itemRefs = useRef<Record<number, HTMLDivElement | null>>({})

  // Revoke object URLs on cleanup or pages change
  useEffect(() => {
    return () => {
      Object.values(thumbUrlsRef.current).forEach((url) => {
        try {
          URL.revokeObjectURL(url)
        } catch {
          // ignore
        }
      })
      thumbUrlsRef.current = {}
    }
  }, [pages])

  const renderThumbnail = async (pageIndex: number, page: PaginatedPage) => {
    if (thumbUrlsRef.current[pageIndex]) return

    await acquireCaptureSlot()
    try {
      if (thumbUrlsRef.current[pageIndex]) return

      const { domToBlob } = await import("modern-screenshot")
      const blob = await domToBlob(page.element, {
        scale: THUMB_SCALE,
        backgroundColor: "#FFFFFF",
      })

      const url = URL.createObjectURL(blob)
      thumbUrlsRef.current[pageIndex] = url
      setThumbnails((prev) => ({ ...prev, [pageIndex]: url }))
    } catch (err) {
      console.warn("Could not generate thumbnail for page", pageIndex + 1, err)
    } finally {
      releaseCaptureSlot()
    }
  }

  // IntersectionObserver for lazy thumbnail loading
  useEffect(() => {
    if (isPaginating || pages.length === 0) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageIdx = parseInt(
              entry.target.getAttribute("data-page-index") || "-1",
              10
            )
            if (pageIdx >= 0 && pageIdx < pages.length) {
              renderThumbnail(pageIdx, pages[pageIdx])
            }
          }
        })
      },
      { rootMargin: "200px" }
    )

    pages.forEach((_, idx) => {
      const el = itemRefs.current[idx]
      if (el) observerRef.current?.observe(el)
    })

    return () => {
      observerRef.current?.disconnect()
    }
  }, [pages, isPaginating])

  return (
    <div className="wordtopdf-preview-panel">
      <div className="wordtopdf-preview-header">
        <span className="wordtopdf-eyebrow">PREVIEW</span>
        <p className="wordtopdf-preview-summary">{summaryText}</p>
      </div>

      <div
        className="wordtopdf-thumbnail-grid"
        role="region"
        aria-label="Document page thumbnails"
      >
        {isPaginating ? (
          // Skeleton placeholders
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="wordtopdf-thumb-item is-skeleton">
              <div className="wordtopdf-thumb-skeleton" />
              <span className="wordtopdf-thumb-label">Page {i + 1}</span>
            </div>
          ))
        ) : (
          pages.map((page, idx) => {
            const thumbUrl = thumbnails[idx]
            const isFirst = idx === 0
            return (
              <div
                key={idx}
                ref={(el) => {
                  itemRefs.current[idx] = el
                }}
                data-page-index={idx}
                className={`wordtopdf-thumb-item ${isFirst ? "wordtopdf-thumb--first" : ""}`}
              >
                <div className="wordtopdf-thumb-frame">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={`Page ${idx + 1} preview`}
                      className="wordtopdf-thumb-img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="wordtopdf-thumb-skeleton" />
                  )}
                </div>
                <span className="wordtopdf-thumb-label">Page {idx + 1}</span>
              </div>
            )
          })
        )}
      </div>

      {/* File Card placed directly under preview */}
      <WordFileCard
        file={file}
        pageCount={isPaginating ? null : pages.length}
        status={isPaginating ? "reading" : "ready"}
        statusText={isPaginating ? "Laying out pages…" : undefined}
        onReplace={onReplace}
        onRemove={onRemove}
        disabled={disabled}
      />
    </div>
  )
}
