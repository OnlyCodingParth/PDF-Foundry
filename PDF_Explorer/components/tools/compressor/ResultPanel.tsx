import { CompressionResult } from "../../../src/lib/pdf/compress"
import { CompressionLevel } from "../../../src/lib/pdf/compressor-config"
import { formatBytes } from "../../../src/utils/format"

interface ResultPanelProps {
  result: CompressionResult
  originalFilename: string
  onTryDifferentLevel: (level?: CompressionLevel) => void
  onReset: () => void
}

function getCompressedFilename(originalName: string): string {
  const base = originalName.replace(/\.pdf$/i, "").trim()
  const sanitized = base.replace(/[\\/:*?"<>|]/g, "_")
  return `${sanitized || "document"}-compressed.pdf`
}

export function ResultPanel({
  result,
  originalFilename,
  onTryDifferentLevel,
  onReset,
}: ResultPanelProps) {
  const downloadName = getCompressedFilename(originalFilename)

  const handleDownload = () => {
    const url = URL.createObjectURL(result.blob)
    const a = document.createElement("a")
    a.href = url
    a.download = downloadName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    // Revoke URL after a safe short delay
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  // --------------------------------------------------------------------------
  // STATE 1: NOT SMALLER / ALREADY OPTIMIZED
  // --------------------------------------------------------------------------
  if (!result.isSmaller) {
    const canTryStrong = result.mode !== "strong"

    return (
      <div className="compressor-result compressor-result--neutral" role="region" aria-label="Compression Result">
        <div className="compressor-not-smaller-card">
          <div className="compressor-not-smaller__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="32" height="32">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>

          <h3 className="compressor-not-smaller__title">
            This PDF is already well optimized.
          </h3>
          <p className="compressor-not-smaller__desc">
            We couldn't make it meaningfully smaller at this level.
            Original size: <b>{formatBytes(result.originalBytes)}</b>.
          </p>

          <div className="compressor-not-smaller__actions">
            {canTryStrong && (
              <button
                type="button"
                className="button compressor-btn-strong"
                onClick={() => onTryDifferentLevel("strong")}
              >
                <span>Try Strong compression</span>
              </button>
            )}
            <button
              type="button"
              className="compressor-btn-outline"
              onClick={() => onTryDifferentLevel()}
            >
              Try a different level
            </button>
            <button
              type="button"
              className="compressor-btn-outline"
              onClick={onReset}
            >
              Compress another file
            </button>
          </div>
        </div>
      </div>
    )
  }

  // --------------------------------------------------------------------------
  // STATE 2: SUCCESSFUL COMPRESSION
  // --------------------------------------------------------------------------
  return (
    <div className="compressor-result compressor-result--success" role="region" aria-label="Compression Successful">
      <div className="compressor-success-card">
        <div className="compressor-success-card__grid">
          {/* Metrics summary */}
          <div className="compressor-success-metrics">
            <div className="compressor-stat-row">
              <span className="compressor-stat-label">Original file size:</span>
              <span className="compressor-stat-val">{formatBytes(result.originalBytes)}</span>
            </div>
            <div className="compressor-stat-row">
              <span className="compressor-stat-label">Compressed file size:</span>
              <span className="compressor-stat-val compressor-stat-val--highlight">
                {formatBytes(result.compressedBytes)}
              </span>
            </div>
            <div className="compressor-stat-row compressor-stat-row--reduction">
              <span className="compressor-stat-label">Percentage reduction:</span>
              <span className="compressor-reduction-badge">
                <b>{result.reductionPercent}%</b>
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            </div>

            {/* Visual reduction progress fill bar */}
            <div
              className="compressor-reduction-bar"
              role="progressbar"
              aria-valuenow={result.reductionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Size reduction percentage"
            >
              <div
                className="compressor-reduction-bar__fill"
                style={{ width: `${Math.min(100, Math.max(2, result.reductionPercent))}%` }}
              />
            </div>
          </div>

          {/* Primary Download CTA */}
          <div className="compressor-success-cta-box">
            <button
              type="button"
              className="button compressor-btn-download"
              onClick={handleDownload}
            >
              <span>Download Optimized PDF</span>
            </button>
            <span className="compressor-download-filename" title={downloadName}>
              {downloadName}
            </span>
          </div>
        </div>

        {/* Warning if rasterization level was used */}
        {(result.mode === "balanced" || result.mode === "strong") && (
          <p className="compressor-raster-warning">
            <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            Note: This level converted pages to images. Text is no longer selectable or searchable.
          </p>
        )}

        {/* Secondary actions */}
        <div className="compressor-success-footer">
          <button
            type="button"
            className="compressor-btn-link"
            onClick={() => onTryDifferentLevel()}
          >
            Try a different level
          </button>
          <span className="compressor-footer-dot" aria-hidden="true">•</span>
          <button
            type="button"
            className="compressor-btn-link"
            onClick={onReset}
          >
            Compress another file
          </button>
        </div>
      </div>
    </div>
  )
}
