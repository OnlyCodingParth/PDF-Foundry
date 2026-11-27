import { formatBytes } from "../../../src/utils/format"
import { DocumentAnalysis } from "../../../src/lib/pdf/pdf-to-word-analyze"

interface PdfFileCardProps {
  file: File
  analysis: DocumentAnalysis | null
  firstPageThumbUrl: string | null
  onReplace: () => void
  onRemove: () => void
  disabled?: boolean
}

export function PdfFileCard({
  file,
  analysis,
  firstPageThumbUrl,
  onReplace,
  onRemove,
  disabled,
}: PdfFileCardProps) {
  const pageCountText = analysis
    ? `${analysis.pageCount} ${analysis.pageCount === 1 ? "page" : "pages"}`
    : "Reading pages…"

  const sizeText = formatBytes(file.size)

  return (
    <div className="pdftoword-file-card">
      <div className="pdftoword-file-card__left">
        {/* Thumbnail or fallback PDF icon */}
        <div className="pdftoword-file-card__thumb-container">
          {firstPageThumbUrl ? (
            <img
              src={firstPageThumbUrl}
              alt="First page preview"
              className="pdftoword-file-card__thumb"
            />
          ) : (
            <div className="pdftoword-file-card__thumb-placeholder">
              <span className="pdftoword-thumb-tag">PDF</span>
            </div>
          )}
        </div>

        <div className="pdftoword-file-card__meta">
          <div className="pdftoword-file-card__name-row">
            <h3 className="pdftoword-file-card__name" title={file.name}>
              {file.name}
            </h3>
            {analysis && (
              <span
                className={`pdftoword-badge pdftoword-badge--${analysis.classification}`}
              >
                {analysis.badgeText}
              </span>
            )}
          </div>
          <p className="pdftoword-file-card__info">
            {sizeText} · {pageCountText}
          </p>
        </div>
      </div>

      <div className="pdftoword-file-card__actions">
        <button
          type="button"
          className="pdftoword-file-card__btn-text"
          onClick={onReplace}
          disabled={disabled}
        >
          Replace
        </button>
        <button
          type="button"
          className="pdftoword-file-card__btn-text pdftoword-file-card__btn-text--danger"
          onClick={onRemove}
          disabled={disabled}
        >
          Remove
        </button>
      </div>
    </div>
  )
}
