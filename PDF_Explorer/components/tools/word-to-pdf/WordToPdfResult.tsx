import React, { useEffect, useRef, useState } from "react"
import { formatBytes, sanitizeFilename } from "../../../src/utils/format"
import { getPdfJs } from "../../../src/services/thumbnailService"

interface WordToPdfResultProps {
  pdfBlob: Blob
  originalFile: File
  pageCount: number
  pdfSizeBytes: number
  settingsText: string
  outputFileName: string
  warnings: string[]
  onFileNameChange: (name: string) => void
  onEditSettings: () => void
  onReset: () => void
}

export function WordToPdfResult({
  pdfBlob,
  originalFile,
  pageCount,
  pdfSizeBytes,
  settingsText,
  outputFileName,
  warnings,
  onFileNameChange,
  onEditSettings,
  onReset,
}: WordToPdfResultProps) {
  const [downloadUrl, setDownloadUrl] = useState<string>("")
  const [firstPageThumb, setFirstPageThumb] = useState<string | null>(null)
  const thumbBlobUrlRef = useRef<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(pdfBlob)
    setDownloadUrl(url)

    let cancelled = false
    getPdfJs()
      .then(async (pdfjs) => {
        const buf = await pdfBlob.arrayBuffer()
        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(buf).slice(),
          useSystemFonts: true,
        })
        const pdfDoc = await loadingTask.promise
        const page = await pdfDoc.getPage(1)

        const unscaledViewport = page.getViewport({ scale: 1.0 })
        const scale = 240 / unscaledViewport.width
        const viewport = page.getViewport({ scale })

        const canvas = document.createElement("canvas")
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        const ctx = canvas.getContext("2d", { alpha: false })
        if (!ctx) return

        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        await page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        }).promise

        if (!cancelled) {
          canvas.toBlob((b) => {
            if (b && !cancelled) {
              const bUrl = URL.createObjectURL(b)
              thumbBlobUrlRef.current = bUrl
              setFirstPageThumb(bUrl)
            }
          }, "image/jpeg", 0.88)
        }

        pdfDoc.cleanup()
        loadingTask.destroy()
      })
      .catch((err) => {
        console.warn("Could not render PDF preview in result card", err)
      })

    if (headingRef.current) {
      headingRef.current.focus()
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      headingRef.current.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "nearest",
      })
    }

    return () => {
      cancelled = true
      URL.revokeObjectURL(url)
      if (thumbBlobUrlRef.current) {
        URL.revokeObjectURL(thumbBlobUrlRef.current)
        thumbBlobUrlRef.current = null
      }
    }
  }, [pdfBlob])

  const handleFileNameBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    let val = e.target.value.trim()
    if (!val) {
      const base = originalFile.name.replace(/\.[^/.]+$/, "")
      val = `${base}-Converted.pdf`
    }
    const clean = sanitizeFilename(val)
    onFileNameChange(clean)
  }

  return (
    <div className="wordtopdf-result-card" role="region" aria-label="Word to PDF Result">
      {/* Success banner */}
      <div className="wordtopdf-result-banner is-success">
        <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span ref={headingRef} tabIndex={-1} className="wordtopdf-result-heading">
          Conversion Complete! Your PDF is ready.
        </span>
      </div>

      <div className="wordtopdf-result-grid">
        {/* Left side: Information and Actions */}
        <div className="wordtopdf-result-left">
          {/* Editable File Name Pill */}
          <div className="wordtopdf-filename-pill">
            <span className="wordtopdf-pill-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#C91F2B" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
            <input
              type="text"
              defaultValue={outputFileName}
              onBlur={handleFileNameBlur}
              className="wordtopdf-filename-input"
              aria-label="Output file name"
              title="Click to rename output file"
            />
          </div>

          <div className="wordtopdf-result-meta-list">
            <div className="wordtopdf-meta-row">
              <span className="wordtopdf-meta-label">Original document:</span>
              <span className="wordtopdf-meta-value">
                {originalFile.name} ({formatBytes(originalFile.size)})
              </span>
            </div>
            <div className="wordtopdf-meta-row">
              <span className="wordtopdf-meta-label">PDF size:</span>
              <span className="wordtopdf-meta-value wordtopdf-meta-value--highlight">
                {formatBytes(pdfSizeBytes)}
              </span>
            </div>
            <div className="wordtopdf-meta-row">
              <span className="wordtopdf-meta-label">Pages:</span>
              <span className="wordtopdf-meta-value">{pageCount}</span>
            </div>
            <div className="wordtopdf-meta-row">
              <span className="wordtopdf-meta-label">Settings:</span>
              <span className="wordtopdf-meta-value">{settingsText}</span>
            </div>
          </div>

          {warnings.length > 0 && (
            <div className="wordtopdf-result-warnings" role="status">
              {warnings.map((w, idx) => (
                <p key={idx} className="wordtopdf-warning-line">
                  <span className="wordtopdf-warning-dot" aria-hidden="true">ℹ</span>
                  {w}
                </p>
              ))}
            </div>
          )}

          <div className="wordtopdf-result-actions">
            <a
              href={downloadUrl}
              download={outputFileName}
              className="button wordtopdf-btn-download"
            >
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M10 3v10M5 9l5 5 5-5M3 17h14" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              className="button wordtopdf-btn-another"
              onClick={onReset}
            >
              Convert Another Document
            </button>
          </div>

          <div className="wordtopdf-result-subactions">
            <button
              type="button"
              className="wordtopdf-link-reedit"
              onClick={onEditSettings}
            >
              Change settings &amp; convert again
            </button>
          </div>

          <p className="wordtopdf-result-disclaimer">
            Text in this PDF is part of the page image and can't be selected or searched. Complex layouts may differ slightly from Word.
          </p>
        </div>

        {/* Right side: Real PDF First Page Preview */}
        <div className="wordtopdf-result-right">
          <div className="wordtopdf-result-preview-frame">
            {firstPageThumb ? (
              <img
                src={firstPageThumb}
                alt={`Preview of ${outputFileName}`}
                className="wordtopdf-result-preview-img"
              />
            ) : (
              <div className="wordtopdf-result-preview-placeholder">
                <svg viewBox="0 0 48 56" width="36" height="42" fill="none" stroke="#C91F2B" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v48a2 2 0 0 0 2 2h36a2 2 0 0 0 2-2V16z" />
                  <polyline points="14 2 14 16 28 16" />
                </svg>
                <span>Loading preview…</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
