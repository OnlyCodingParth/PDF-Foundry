import React, { useId, useMemo, useState } from "react"
import { SplitPreview, SplitGroupInfo } from "./SplitPreview"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"
import { parseCustomSplitRanges } from "../../../src/lib/pdf/page-ranges"
import { MAX_OUTPUT_FILES } from "../../../src/lib/pdf/splitter-config"

export type SplitModeType = "every-page" | "every-n" | "custom"

export interface PlannedSplitGroup {
  pages: number[]
  name: string
  rangeLabel: string
}

interface SplitPanelProps {
  pageCount: number
  baseFileName: string
  onSplit: (groups: PlannedSplitGroup[]) => void
  renderer: PdfPageRenderService
  isProcessing: boolean
}

export function SplitPanel({
  pageCount,
  baseFileName,
  onSplit,
  renderer,
  isProcessing,
}: SplitPanelProps) {
  const [splitMode, setSplitMode] = useState<SplitModeType>("every-page")
  const [everyN, setEveryN] = useState<number>(2)
  const [customRangeText, setCustomRangeText] = useState<string>("")
  const [customError, setCustomError] = useState<string | null>(null)
  const [customWarnings, setCustomWarnings] = useState<string[]>([])

  const everyPageId = useId()
  const everyNId = useId()
  const customId = useId()

  // Calculate planned groups based on splitMode
  const plannedResult = useMemo<{
    groups: PlannedSplitGroup[]
    previewGroups: SplitGroupInfo[]
    error: string | null
    warnings: string[]
    lastFileNotice?: string
  }>(() => {
    if (splitMode === "every-page") {
      const groups: PlannedSplitGroup[] = []
      const previewGroups: SplitGroupInfo[] = []
      const padWidth = String(pageCount).length

      for (let p = 1; p <= pageCount; p++) {
        const paddedNum = String(p).padStart(padWidth, "0")
        groups.push({
          pages: [p],
          name: `${baseFileName}_page-${paddedNum}.pdf`,
          rangeLabel: `Page ${p}`,
        })
        previewGroups.push({
          index: p,
          firstPage: p,
          lastPage: p,
          pages: [p],
          label: `Page ${p}`,
        })
      }

      return {
        groups,
        previewGroups,
        error: null,
        warnings: [],
      }
    }

    if (splitMode === "every-n") {
      const n = Math.max(1, Math.min(pageCount, Math.floor(everyN || 1)))
      const totalPlannedFiles = Math.ceil(pageCount / n)
      const groups: PlannedSplitGroup[] = []
      const previewGroups: SplitGroupInfo[] = []
      let lastFileNotice: string | undefined = undefined

      const padWidth = Math.max(2, String(totalPlannedFiles).length)

      let fileIdx = 1
      for (let start = 1; start <= pageCount; start += n) {
        const end = Math.min(pageCount, start + n - 1)
        const pages: number[] = []
        for (let p = start; p <= end; p++) pages.push(p)

        const paddedIdx = String(fileIdx).padStart(padWidth, "0")
        const label = start === end ? `Page ${start}` : `Pages ${start}–${end}`
        groups.push({
          pages,
          name: `${baseFileName}_part-${paddedIdx}_pages-${start}-${end}.pdf`,
          rangeLabel: label,
        })
        previewGroups.push({
          index: fileIdx,
          firstPage: start,
          lastPage: end,
          pages,
          label,
        })

        if (start + n > pageCount && end - start + 1 < n) {
          lastFileNotice = `The last file will have ${end - start + 1} pages.`
        }

        fileIdx++
      }

      return {
        groups,
        previewGroups,
        error: null,
        warnings: [],
        lastFileNotice,
      }
    }

    // Custom split mode
    if (!customRangeText.trim()) {
      return {
        groups: [],
        previewGroups: [],
        error: null,
        warnings: [],
      }
    }

    const res = parseCustomSplitRanges(customRangeText, pageCount)
    if (res.error) {
      return {
        groups: [],
        previewGroups: [],
        error: res.error,
        warnings: [],
      }
    }

    const groups: PlannedSplitGroup[] = []
    const previewGroups: SplitGroupInfo[] = []
    const padWidth = Math.max(2, String(res.groups.length).length)

    res.groups.forEach((pages: number[], idx: number) => {
      const fileIdx = idx + 1
      const start = pages[0]
      const end = pages[pages.length - 1]
      const paddedIdx = String(fileIdx).padStart(padWidth, "0")
      const label = start === end ? `Page ${start}` : `Pages ${start}–${end}`
      groups.push({
        pages,
        name: `${baseFileName}_part-${paddedIdx}_pages-${start}-${end}.pdf`,
        rangeLabel: label,
      })
      previewGroups.push({
        index: fileIdx,
        firstPage: start,
        lastPage: end,
        pages,
        label,
      })
    })

    return {
      groups,
      previewGroups,
      error: null,
      warnings: res.warnings,
    }
  }, [splitMode, everyN, customRangeText, pageCount, baseFileName])

  const plannedCount = plannedResult.groups.length
  const isOverLimit = plannedCount > MAX_OUTPUT_FILES
  const hasError = !!plannedResult.error
  const isCustomEmpty = splitMode === "custom" && plannedCount === 0
  const canSplit = !hasError && !isOverLimit && !isCustomEmpty && !isProcessing && plannedCount > 0

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setCustomRangeText(val)
    if (!val.trim()) {
      setCustomError(null)
      setCustomWarnings([])
      return
    }
    const res = parseCustomSplitRanges(val, pageCount)
    if (res.error) {
      setCustomError(res.error)
      setCustomWarnings([])
    } else {
      setCustomError(null)
      setCustomWarnings(res.warnings)
    }
  }

  const handleSplitClick = () => {
    if (canSplit) {
      onSplit(plannedResult.groups)
    }
  }

  const handleKeyDownRadiogroup = (e: React.KeyboardEvent) => {
    const modes: SplitModeType[] = ["every-page", "every-n", "custom"]
    const currentIdx = modes.indexOf(splitMode)
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault()
      const nextIdx = (currentIdx + 1) % modes.length
      setSplitMode(modes[nextIdx])
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault()
      const prevIdx = (currentIdx - 1 + modes.length) % modes.length
      setSplitMode(modes[prevIdx])
    }
  }

  return (
    <div className="splitter-split-panel">
      <div className="splitter-split-controls">
        <h3 className="splitter-split-heading">Split mode</h3>

        <div
          className="splitter-split-radiogroup"
          role="radiogroup"
          aria-label="Split mode options"
          onKeyDown={handleKeyDownRadiogroup}
        >
          {/* Card 1: Every Page */}
          <label
            htmlFor={everyPageId}
            className={`splitter-split-option-card ${splitMode === "every-page" ? "is-selected" : ""}`}
          >
            <div className="splitter-split-option-header">
              <input
                id={everyPageId}
                type="radio"
                name="split-mode"
                value="every-page"
                checked={splitMode === "every-page"}
                onChange={() => setSplitMode("every-page")}
                disabled={isProcessing}
                className="splitter-split-radio"
              />
              <span className="splitter-split-option-title">Every Page</span>
            </div>
            <p className="splitter-split-option-desc">
              Create {pageCount} single-page {pageCount === 1 ? "PDF" : "PDFs"}.
            </p>
          </label>

          {/* Card 2: Every N Pages */}
          <label
            htmlFor={everyNId}
            className={`splitter-split-option-card ${splitMode === "every-n" ? "is-selected" : ""}`}
          >
            <div className="splitter-split-option-header">
              <input
                id={everyNId}
                type="radio"
                name="split-mode"
                value="every-n"
                checked={splitMode === "every-n"}
                onChange={() => setSplitMode("every-n")}
                disabled={isProcessing}
                className="splitter-split-radio"
              />
              <span className="splitter-split-option-title">Every N Pages</span>
            </div>
            <p className="splitter-split-option-desc">
              Each file will contain up to {everyN || 1} pages.
              {plannedResult.lastFileNotice && (
                <span className="splitter-split-note"> {plannedResult.lastFileNotice}</span>
              )}
            </p>

            {splitMode === "every-n" && (
              <div className="splitter-split-option-inputs" onClick={(e) => e.stopPropagation()}>
                <label htmlFor="splitter-n-input" className="sr-only">
                  Number of pages per file
                </label>
                <div className="splitter-n-input-wrap">
                  <span>Pages per file:</span>
                  <input
                    id="splitter-n-input"
                    type="number"
                    min={1}
                    max={pageCount}
                    value={everyN}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10)
                      if (!isNaN(val)) {
                        setEveryN(Math.max(1, Math.min(pageCount, val)))
                      }
                    }}
                    className="splitter-number-input"
                    disabled={isProcessing}
                  />
                </div>
              </div>
            )}
          </label>

          {/* Card 3: Custom Page Ranges */}
          <label
            htmlFor={customId}
            className={`splitter-split-option-card ${splitMode === "custom" ? "is-selected" : ""}`}
          >
            <div className="splitter-split-option-header">
              <input
                id={customId}
                type="radio"
                name="split-mode"
                value="custom"
                checked={splitMode === "custom"}
                onChange={() => setSplitMode("custom")}
                disabled={isProcessing}
                className="splitter-split-radio"
              />
              <span className="splitter-split-option-title">Custom Page Ranges</span>
            </div>
            <p className="splitter-split-option-desc">
              Define custom ranges. Each range creates a separate PDF file.
            </p>

            {splitMode === "custom" && (
              <div className="splitter-split-option-inputs" onClick={(e) => e.stopPropagation()}>
                <label htmlFor="splitter-custom-range-input" className="sr-only">
                  Custom page ranges
                </label>
                <input
                  id="splitter-custom-range-input"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="e.g. 1-4, 5-12, 13-14"
                  value={customRangeText}
                  onChange={handleCustomChange}
                  className={`splitter-text-input ${customError ? "has-error" : ""}`}
                  disabled={isProcessing}
                  aria-describedby={customError ? "splitter-custom-error" : undefined}
                />
                {customError && (
                  <p id="splitter-custom-error" className="splitter-input-error" role="alert">
                    {customError}
                  </p>
                )}
                {customWarnings.length > 0 && !customError && (
                  <p className="splitter-input-warning">
                    {customWarnings.join(" ")}
                  </p>
                )}
              </div>
            )}
          </label>
        </div>

        {isOverLimit && (
          <div className="splitter-split-limit-error" role="alert">
            This would create {plannedCount} files (limit {MAX_OUTPUT_FILES}). Try Every N Pages or Custom Ranges.
          </div>
        )}

        {/* Visual Grouping Preview */}
        {!hasError && !isOverLimit && plannedCount > 0 && (
          <SplitPreview groups={plannedResult.previewGroups} renderer={renderer} />
        )}

        <div className="splitter-split-footer">
          <div className="splitter-split-summary" aria-live="polite">
            {plannedCount > 0 ? (
              <span>
                Your PDF will be split into <strong>{plannedCount}</strong> {plannedCount === 1 ? "file" : "files"}.
              </span>
            ) : (
              <span>Configure split settings to preview files</span>
            )}
          </div>

          <button
            type="button"
            className="button splitter-primary-action-btn"
            onClick={handleSplitClick}
            disabled={!canSplit}
            title={
              hasError
                ? "Correct invalid split ranges"
                : isOverLimit
                ? "Output file count exceeds limit"
                : isCustomEmpty
                ? "Enter custom page ranges"
                : undefined
            }
          >
            <span>Split PDF</span>
          </button>
        </div>
      </div>
    </div>
  )
}
