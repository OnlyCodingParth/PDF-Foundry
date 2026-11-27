import { useState, useEffect } from "react"
import { ConversionResult, sanitizeDocxFilename } from "../../../src/lib/pdf/pdf-to-word"
import { formatBytes } from "../../../src/utils/format"
import { ConversionMode, LayoutPreference, COPY } from "../../../src/lib/pdf/pdf-to-word-config"

interface PdfToWordResultProps {
  result: ConversionResult
  originalFileName: string
  mode: ConversionMode
  layout: LayoutPreference
  onReset: () => void
  onChangeSettings: () => void
}

export function PdfToWordResult({
  result,
  originalFileName,
  mode,
  layout,
  onReset,
  onChangeSettings,
}: PdfToWordResultProps) {
  const defaultDocxName = sanitizeDocxFilename(originalFileName)
  const [downloadName, setDownloadName] = useState(defaultDocxName)
  const [downloadUrl, setDownloadUrl] = useState<string>("")

  useEffect(() => {
    const url = URL.createObjectURL(result.blob)
    setDownloadUrl(url)
    return () => {
      try {
        URL.revokeObjectURL(url)
      } catch {
        // ignore
      }
    }
  }, [result.blob])

  const handleFilenameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDownloadName(e.target.value)
  }

  const handleFilenameBlur = () => {
    setDownloadName(sanitizeDocxFilename(downloadName, defaultDocxName))
  }

  const modeLabel = mode === "ocr" ? "OCR Conversion" : "Standard Conversion"
  const layoutLabel = layout === "preserve" ? "Preserve Original Layout" : "Prioritize Editable Text"

  return (
    <div className="pdftoword-result-card" tabIndex={-1} id="pdftoword-result">
      {/* Success Badge */}
      <div className="pdftoword-result-badge">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>Conversion Successful!</span>
      </div>

      <div className="pdftoword-result-main">
        {/* Output File Name Inline Editor */}
        <div className="pdftoword-result-file-row">
          <div className="pdftoword-result-glyph">
            <span className="pdftoword-docx-tag">DOCX</span>
          </div>

          <div className="pdftoword-result-name-wrapper">
            <label htmlFor="docx-filename-input" className="sr-only">
              Output Word document name
            </label>
            <input
              id="docx-filename-input"
              type="text"
              value={downloadName}
              onChange={handleFilenameChange}
              onBlur={handleFilenameBlur}
              className="pdftoword-result-filename-input"
              title="Click to rename before downloading"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="pdftoword-result-stats">
          <div className="pdftoword-stat-item">
            <span className="pdftoword-stat-label">Original File</span>
            <span className="pdftoword-stat-value" title={originalFileName}>
              {originalFileName}
            </span>
          </div>
          <div className="pdftoword-stat-item">
            <span className="pdftoword-stat-label">Pages</span>
            <span className="pdftoword-stat-value">{result.pageCount}</span>
          </div>
          <div className="pdftoword-stat-item">
            <span className="pdftoword-stat-label">File Size</span>
            <span className="pdftoword-stat-value">{formatBytes(result.bytes)}</span>
          </div>
          <div className="pdftoword-stat-item">
            <span className="pdftoword-stat-label">Mode & Layout</span>
            <span className="pdftoword-stat-value">
              {modeLabel} · {layoutLabel}
            </span>
          </div>
          {result.ocrPageCount > 0 && (
            <div className="pdftoword-stat-item">
              <span className="pdftoword-stat-label">OCR Pages</span>
              <span className="pdftoword-stat-value">
                {result.ocrPageCount} read with OCR
              </span>
            </div>
          )}
        </div>

        {/* Real Text Excerpt Preview */}
        <div className="pdftoword-text-preview-box" role="region" aria-label="Text preview">
          <div className="pdftoword-text-preview-title">Text Preview (Extracted Sample)</div>
          <div className="pdftoword-text-preview-content" tabIndex={0}>
            {result.textPreview}
          </div>
        </div>

        {/* Warnings / Notices */}
        {result.warnings.length > 0 && (
          <div className="pdftoword-result-warnings">
            {result.warnings.map((w, idx) => (
              <p key={idx} className="pdftoword-result-warning-line">
                ℹ {w}
              </p>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pdftoword-result-actions">
          <a
            href={downloadUrl}
            download={downloadName}
            className="button pdftoword-btn-download"
          >
            <span>Download Word Document</span>
          </a>

          <button
            type="button"
            className="pdftoword-btn-secondary"
            onClick={onReset}
          >
            Convert Another PDF
          </button>
        </div>

        <div className="pdftoword-result-reconfig">
          <button
            type="button"
            className="pdftoword-link-reconfig"
            onClick={onChangeSettings}
          >
            ← Change settings & convert again
          </button>
        </div>
      </div>

      {/* Review Note */}
      <p className="pdftoword-result-review-note">
        {COPY.reviewNote}
      </p>
    </div>
  )
}
