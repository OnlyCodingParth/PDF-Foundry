import { formatBytes } from "../../../src/utils/format"

interface WordFileCardProps {
  file: File
  pageCount: number | null
  status: "reading" | "ready" | "error"
  statusText?: string
  onReplace: () => void
  onRemove: () => void
  disabled?: boolean
}

export function WordFileCard({
  file,
  pageCount,
  status,
  statusText,
  onReplace,
  onRemove,
  disabled = false,
}: WordFileCardProps) {
  const formattedSize = formatBytes(file.size)

  return (
    <div className="wordtopdf-file-card">
      <div className="wordtopdf-file-card__main">
        {/* Neutral DOCX glyph */}
        <div className="wordtopdf-file-card__icon" aria-hidden="true">
          <svg viewBox="0 0 36 44" width="28" height="34" fill="none">
            <rect x="2" y="2" width="32" height="40" rx="4" fill="#F1F5F9" stroke="#475569" strokeWidth="1.8" />
            <path d="M8 14h20M8 20h20M8 26h14" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="14" y="28" width="18" height="11" rx="2" fill="#475569" />
            <text x="23" y="36.5" fill="#FFFFFF" fontSize="6.5" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">DOCX</text>
          </svg>
        </div>

        <div className="wordtopdf-file-card__details">
          <p className="wordtopdf-file-card__name" title={file.name}>
            {file.name}
          </p>
          <p className="wordtopdf-file-card__meta">
            {formattedSize} · DOCX
            {pageCount !== null && ` · ${pageCount} ${pageCount === 1 ? "page" : "pages"}`}
          </p>
        </div>

        <div className="wordtopdf-file-card__actions">
          <button
            type="button"
            className="wordtopdf-file-card__action-btn"
            onClick={onReplace}
            disabled={disabled}
            title="Replace document"
            aria-label="Replace document"
          >
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 10a7 7 0 0 1 12.3-4.5L18 8M18 3v5h-5M17 10a7 7 0 0 1-12.3 4.5L2 12M2 17v-5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Replace</span>
          </button>
          <button
            type="button"
            className="wordtopdf-file-card__action-btn wordtopdf-file-card__action-btn--remove"
            onClick={onRemove}
            disabled={disabled}
            title="Remove document"
            aria-label="Remove document"
          >
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 6h12M8 6V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2M6 6l1 10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2l1-10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Remove</span>
          </button>
        </div>
      </div>

      <div className="wordtopdf-file-card__status" aria-live="polite">
        {status === "reading" && (
          <span className="wordtopdf-status-reading">
            <span className="wordtopdf-spinner-inline" aria-hidden="true" />
            {statusText || "Reading document…"}
          </span>
        )}
        {status === "ready" && (
          <span className="wordtopdf-status-ready">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Ready to convert
          </span>
        )}
        {status === "error" && (
          <span className="wordtopdf-status-error">
            {statusText || "Could not read document"}
          </span>
        )}
      </div>
    </div>
  )
}
