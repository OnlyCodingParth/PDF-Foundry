import React, { useEffect, useRef, useState } from "react"
import { formatBytes } from "../../../src/utils/format"
import { getPdfJs } from "../../../src/services/thumbnailService"

interface ImageToPdfResultProps {
  pdfBlob: Blob
  pageCount: number
  fileSizeBytes: number
  outputFileName: string
  onFileNameChange: (name: string) => void
  onEditSettings: () => void
  onReset: () => void
}

export function ImageToPdfResult({
  pdfBlob,
  pageCount,
  fileSizeBytes,
  outputFileName,
  onFileNameChange,
  onEditSettings,
  onReset,
}: ImageToPdfResultProps) {
  const [downloadUrl, setDownloadUrl] = useState<string>("")
  const [firstPageThumb, setFirstPageThumb] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(pdfBlob)
    setDownloadUrl(url)

    // Render first page preview of generated PDF using pdf.js
    let cancelled = false
    getPdfJs()
      .then(async (pdfjs) => {
        const buf = await pdfBlob.arrayBuffer()
        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(buf),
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
              setFirstPageThumb(URL.createObjectURL(b))
            }
          }, "image/jpeg", 0.85)
        }
      })
      .catch(() => {})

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
    }
  }, [pdfBlob])

  const handleFileNameBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    let val = e.target.value.trim()
    if (!val) val = "Images-Collection.pdf"
    if (!val.toLowerCase().endsWith(".pdf")) val += ".pdf"
    onFileNameChange(val)
  }

  return (
    <div className="imgtopdf-result-card" role="region" aria-label="PDF Creation Result">
      <div className="imgtopdf-result-banner is-success">
        <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 ref={headingRef} tabIndex={-1} className="imgtopdf-result-title">
          PDF Created Successfully
        </h3>
      </div>

      <div className="imgtopdf-result-content-grid">
        {/* Left Column: First Page Thumbnail Preview */}
        <div className="imgtopdf-result-preview-col" aria-hidden="true">
          {firstPageThumb ? (
            <img
              src={firstPageThumb}
              alt="Generated PDF preview"
              className="imgtopdf-result-preview-img"
            />
          ) : (
            <div className="imgtopdf-result-preview-placeholder">
              <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#C91F2B" strokeWidth="1.8">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span>Page 1</span>
            </div>
          )}
        </div>

        {/* Right Column: Metadata, Filename, and Actions */}
        <div className="imgtopdf-result-details-col">
          <div className="imgtopdf-result-meta-row">
            <label htmlFor="imgtopdf-filename-input" className="imgtopdf-result-label">
              File Name:
            </label>
            <input
              id="imgtopdf-filename-input"
              type="text"
              className="imgtopdf-filename-input"
              value={outputFileName}
              onChange={(e) => onFileNameChange(e.target.value)}
              onBlur={handleFileNameBlur}
            />
          </div>

          <div className="imgtopdf-result-stats">
            <span className="imgtopdf-stat-item">
              <strong>Total Pages:</strong> {pageCount}
            </span>
            <span className="imgtopdf-stat-dot">·</span>
            <span className="imgtopdf-stat-item">
              <strong>File Size:</strong> {formatBytes(fileSizeBytes)}
            </span>
          </div>

          <p className="imgtopdf-result-note">
            Embedded JPEGs retain original quality without recompression.
          </p>

          <div className="imgtopdf-result-actions">
            {downloadUrl && (
              <a
                href={downloadUrl}
                download={outputFileName}
                className="button imgtopdf-primary-download-btn"
              >
                <svg viewBox="0 0 20 20" fill="none" width="18" height="18" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M10 14V4M6 10l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 16h12" strokeLinecap="round" />
                </svg>
                <span>Download PDF</span>
              </a>
            )}

            <button
              type="button"
              className="imgtopdf-outline-btn"
              onClick={onReset}
            >
              Create Another PDF
            </button>

            <button
              type="button"
              className="imgtopdf-text-action-link"
              onClick={onEditSettings}
            >
              Edit Images & Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
