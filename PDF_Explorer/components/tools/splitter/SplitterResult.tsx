import { useEffect, useRef } from "react"
import { formatBytes } from "../../../src/utils/format"
import { ExtractResult, SplitResult } from "../../../src/lib/pdf/split"

interface SplitterResultProps {
  type: "extract" | "split"
  extractResult?: ExtractResult | null
  splitResult?: SplitResult | null
  zipBlob?: Blob | null
  zipName?: string
  onEditSettings: () => void
  onReset: () => void
}

export function SplitterResult({
  type,
  extractResult,
  splitResult,
  zipBlob,
  zipName = "split_files.zip",
  onEditSettings,
  onReset,
}: SplitterResultProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    // Scroll result into view smoothly and focus heading
    if (headingRef.current) {
      headingRef.current.focus()
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      headingRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
      })
    }
  }, [])

  if (type === "extract" && extractResult) {
    const downloadUrl = URL.createObjectURL(extractResult.blob)

    return (
      <div className="splitter-result-card" role="region" aria-label="Split result">
        <div className="splitter-result-banner is-success">
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h3 ref={headingRef} tabIndex={-1} className="splitter-result-title">
            Pages Extracted Successfully
          </h3>
        </div>

        <div className="splitter-result-file-row">
          <div className="splitter-result-file-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#C91F2B" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="splitter-result-file-info">
            <span className="splitter-result-file-name" title={extractResult.name}>
              {extractResult.name}
            </span>
            <span className="splitter-result-file-meta">
              {extractResult.pageCount} {extractResult.pageCount === 1 ? "extracted page" : "extracted pages"} · {formatBytes(extractResult.bytes.byteLength)}
            </span>
          </div>
        </div>

        <p className="splitter-result-limitation-note">
          Bookmarks and interactive form fields from the original may not carry over to the new files.
        </p>

        <div className="splitter-result-actions">
          <a
            href={downloadUrl}
            download={extractResult.name}
            className="button splitter-primary-action-btn"
          >
            <svg viewBox="0 0 20 20" fill="none" width="18" height="18" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M10 14V4M6 10l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 16h12" strokeLinecap="round" />
            </svg>
            <span>Download Extracted PDF</span>
          </a>

          <button
            type="button"
            className="splitter-outline-btn"
            onClick={onEditSettings}
          >
            Edit Selection
          </button>

          <button
            type="button"
            className="splitter-text-action-btn"
            onClick={onReset}
          >
            Start Again
          </button>
        </div>
      </div>
    )
  }

  if (type === "split" && splitResult) {
    const fileCount = splitResult.files.length
    const zipUrl = zipBlob ? URL.createObjectURL(zipBlob) : null
    const zipSize = zipBlob ? formatBytes(zipBlob.size) : null

    return (
      <div className="splitter-result-card" role="region" aria-label="Split result">
        <div className="splitter-result-banner is-success">
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h3 ref={headingRef} tabIndex={-1} className="splitter-result-title">
            {fileCount} {fileCount === 1 ? "File Created" : "Files Created"}
          </h3>
        </div>

        <div className="splitter-result-files-scrollable">
          {splitResult.files.map((file, i: number) => {
            const fileDownloadUrl = URL.createObjectURL(file.blob)
            return (
              <div key={i} className="splitter-result-file-row">
                <div className="splitter-result-file-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C91F2B" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div className="splitter-result-file-info">
                  <span className="splitter-result-file-name" title={file.name}>
                    {file.name}
                  </span>
                  <span className="splitter-result-file-meta">
                    {file.rangeLabel} · {file.pageCount} {file.pageCount === 1 ? "page" : "pages"} · {formatBytes(file.bytes.byteLength)}
                  </span>
                </div>
                <a
                  href={fileDownloadUrl}
                  download={file.name}
                  className="splitter-file-download-btn"
                  title={`Download ${file.name}`}
                >
                  Download
                </a>
              </div>
            )
          })}
        </div>

        <p className="splitter-result-limitation-note">
          Bookmarks and interactive form fields from the original may not carry over to the new files.
        </p>

        <div className="splitter-result-actions">
          {zipUrl && (
            <a
              href={zipUrl}
              download={zipName}
              className="button splitter-primary-action-btn"
            >
              <svg viewBox="0 0 20 20" fill="none" width="18" height="18" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M10 14V4M6 10l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 16h12" strokeLinecap="round" />
              </svg>
              <span>Download All as ZIP {zipSize ? `(${zipSize})` : ""}</span>
            </a>
          )}

          <button
            type="button"
            className="splitter-outline-btn"
            onClick={onEditSettings}
          >
            Edit Split Settings
          </button>

          <button
            type="button"
            className="splitter-text-action-btn"
            onClick={onReset}
          >
            Split Another PDF
          </button>
        </div>
      </div>
    )
  }

  return null
}
