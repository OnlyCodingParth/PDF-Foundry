import { useState } from "react"
import { MergeExecutionResult } from "../../../src/lib/pdf/merge"
import { MERGER_CONFIG } from "../../../src/lib/pdf/merger-config"
import { formatBytes, sanitizeFilename } from "../../../src/utils/format"

interface MergerResultProps {
  result: MergeExecutionResult
  firstThumbnailUrl?: string | null
  onEditFileOrder: () => void
  onStartOver: () => void
}

export function MergerResult({
  result,
  firstThumbnailUrl,
  onEditFileOrder,
  onStartOver,
}: MergerResultProps) {
  const [filename, setFilename] = useState<string>(MERGER_CONFIG.DEFAULT_FILENAME)

  const handleDownload = () => {
    const finalName = sanitizeFilename(filename, MERGER_CONFIG.DEFAULT_FILENAME)
    const url = URL.createObjectURL(result.blob)
    const a = document.createElement("a")
    a.href = url
    a.download = finalName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  return (
    <div className="merger-result-view" role="region" aria-label="PDF Merge Successful">
      <div className="merger-success-card">
        {/* Left Side: Thumbnail with Green Check badge & Success text */}
        <div className="merger-success-left">
          <div className="merger-success-thumb-wrap">
            {/* Green Check Badge at top-left */}
            <div className="merger-success-check-badge" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            {firstThumbnailUrl ? (
              <img
                src={firstThumbnailUrl}
                alt="Merged Document Preview"
                className="merger-success-thumb__img"
              />
            ) : (
              <div className="merger-success-thumb__placeholder">
                <span className="merger-success-thumb__tag">PDF</span>
                <div className="merger-success-thumb__lines">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>
          <span className="merger-success-badge-label">Success</span>
        </div>

        {/* Right Side: Details & Actions */}
        <div className="merger-success-right">
          {/* Editable Filename */}
          <div className="merger-success-filename-wrap">
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              onBlur={() => setFilename(sanitizeFilename(filename, MERGER_CONFIG.DEFAULT_FILENAME))}
              className="merger-success-filename-input"
              aria-label="Merged file name"
              title="Click to edit filename"
            />
          </div>

          <div className="merger-success-meta">
            <p>Total pages: <b>{result.totalPages}</b></p>
            <p>Final file size: <b>{formatBytes(result.bytes)}</b></p>
          </div>

          <button
            type="button"
            className="button merger-btn-download"
            onClick={handleDownload}
          >
            <span>Download Merged PDF</span>
          </button>

          <div className="merger-success-links">
            <button
              type="button"
              className="merger-link-edit"
              onClick={onEditFileOrder}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
              <span>Edit File Order</span>
            </button>
            <span className="merger-links-dot" aria-hidden="true">•</span>
            <button
              type="button"
              className="merger-link-reset"
              onClick={onStartOver}
            >
              Start Over
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
