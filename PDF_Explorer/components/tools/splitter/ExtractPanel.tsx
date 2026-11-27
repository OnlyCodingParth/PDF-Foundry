import React, { useEffect, useState } from "react"
import { PageThumbnailGrid } from "./PageThumbnailGrid"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"
import { parseExtractRanges, formatCompactPageRanges } from "../../../src/lib/pdf/page-ranges"

interface ExtractPanelProps {
  pageCount: number
  selectedPages: number[]
  onSelectionChange: (pages: number[]) => void
  onExtract: () => void
  renderer: PdfPageRenderService
  isProcessing: boolean
}

export function ExtractPanel({
  pageCount,
  selectedPages,
  onSelectionChange,
  onExtract,
  renderer,
  isProcessing,
}: ExtractPanelProps) {
  const [inputText, setInputText] = useState(() => formatCompactPageRanges(selectedPages))
  const [error, setError] = useState<string | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])
  const [isTyping, setIsTyping] = useState(false)

  // Update input text when selection changes from external source (like thumbnail clicks or buttons)
  useEffect(() => {
    if (!isTyping) {
      setInputText(formatCompactPageRanges(selectedPages))
      setError(null)
      setWarnings([])
    }
  }, [selectedPages, isTyping])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setIsTyping(true)
    setInputText(val)

    if (!val.trim()) {
      setError(null)
      setWarnings([])
      onSelectionChange([])
      return
    }

    const res = parseExtractRanges(val, pageCount)
    if (res.error) {
      setError(res.error)
      setWarnings([])
      // Keep last valid selection active
    } else {
      setError(null)
      setWarnings(res.warnings)
      onSelectionChange(res.pages)
    }
  }

  const handleInputBlur = () => {
    setIsTyping(false)
    // If valid or empty, canonicalize
    if (!error) {
      setInputText(formatCompactPageRanges(selectedPages))
    }
  }

  const handleToggleThumbnail = (pageNum: number) => {
    setIsTyping(false)
    const set = new Set(selectedPages)
    if (set.has(pageNum)) {
      set.delete(pageNum)
    } else {
      set.add(pageNum)
    }
    const updated = Array.from(set).sort((a, b) => a - b)
    onSelectionChange(updated)
    setError(null)
    setWarnings([])
  }

  const handleSelectAll = () => {
    setIsTyping(false)
    const all = Array.from({ length: pageCount }, (_, i) => i + 1)
    onSelectionChange(all)
    setError(null)
    setWarnings([])
  }

  const handleClearSelection = () => {
    setIsTyping(false)
    onSelectionChange([])
    setError(null)
    setWarnings([])
  }

  const selectedCount = selectedPages.length
  const isSelectionEmpty = selectedCount === 0
  const canExtract = !isSelectionEmpty && !error && !isProcessing

  return (
    <div className="splitter-extract-panel">
      <div className="splitter-extract-controls">
        <div className="splitter-extract-field-wrap">
          <div className="splitter-extract-field-header">
            <label htmlFor="splitter-page-range-input" className="splitter-extract-label">
              Page range
            </label>
            <div className="splitter-extract-actions">
              <button
                type="button"
                className="splitter-text-btn"
                onClick={handleSelectAll}
                disabled={isProcessing || selectedCount === pageCount}
              >
                Select all
              </button>
              <span className="splitter-btn-dot">·</span>
              <button
                type="button"
                className="splitter-text-btn"
                onClick={handleClearSelection}
                disabled={isProcessing || isSelectionEmpty}
              >
                Clear selection
              </button>
            </div>
          </div>

          <div className="splitter-extract-input-row">
            <input
              id="splitter-page-range-input"
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              className={`splitter-text-input ${error ? "has-error" : ""}`}
              placeholder="e.g. 1-3, 7, 10-12"
              value={inputText}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              disabled={isProcessing}
              aria-describedby={error ? "splitter-extract-error" : warnings.length ? "splitter-extract-warning" : undefined}
            />
            <span className="splitter-extract-count-badge" aria-live="polite">
              {selectedCount} {selectedCount === 1 ? "page" : "pages"} selected
            </span>
          </div>

          {error && (
            <p id="splitter-extract-error" className="splitter-input-error" role="alert">
              {error}
            </p>
          )}

          {warnings.length > 0 && !error && (
            <p id="splitter-extract-warning" className="splitter-input-warning">
              {warnings.join(" ")}
            </p>
          )}
        </div>

        <div className="splitter-extract-grid-container">
          <PageThumbnailGrid
            pageCount={pageCount}
            selectedPages={selectedPages}
            renderer={renderer}
            onTogglePage={handleToggleThumbnail}
          />
        </div>

        <div className="splitter-extract-footer">
          <div className="splitter-extract-summary" aria-live="polite">
            {selectedCount > 0 ? (
              <span>
                <strong>{selectedCount}</strong> {selectedCount === 1 ? "page" : "pages"} selected · 1 PDF will be created
              </span>
            ) : (
              <span>No pages selected</span>
            )}
          </div>

          <button
            type="button"
            className="button splitter-primary-action-btn"
            onClick={onExtract}
            disabled={!canExtract}
            title={
              isSelectionEmpty
                ? "Select at least one page to extract"
                : error
                ? "Correct invalid range to extract"
                : undefined
            }
          >
            <span>Extract Pages</span>
          </button>
        </div>
      </div>
    </div>
  )
}
