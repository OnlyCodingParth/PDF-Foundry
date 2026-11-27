import { useEffect, useState } from "react"
import { formatBytes } from "../../../src/utils/format"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"

interface FileSummaryCardProps {
  file: File
  pageCount: number
  renderer: PdfPageRenderService
  onReplace: () => void
  onRemove: () => void
  disabled?: boolean
}

export function FileSummaryCard({
  file,
  pageCount,
  renderer,
  onReplace,
  onRemove,
  disabled = false,
}: FileSummaryCardProps) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(renderer.getCachedUrl(1))

  useEffect(() => {
    let cancelled = false
    if (!thumbUrl) {
      renderer.renderPage(1).then((url) => {
        if (!cancelled && url) {
          setThumbUrl(url)
        }
      })
    }
    return () => {
      cancelled = true
    }
  }, [file, renderer, thumbUrl])

  return (
    <div className="pdftoimage-file-card">
      <div className="pdftoimage-file-card__left">
        <div className="pdftoimage-file-card__thumb" aria-hidden="true">
          {thumbUrl ? (
            <img src={thumbUrl} alt="" className="pdftoimage-file-card__thumb-img" />
          ) : (
            <div className="pdftoimage-file-card__thumb-placeholder">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C91F2B" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
          )}
        </div>

        <div className="pdftoimage-file-card__info">
          <span className="pdftoimage-file-card__name" title={file.name}>
            {file.name}
          </span>
          <span className="pdftoimage-file-card__meta">
            {formatBytes(file.size)} · {pageCount} {pageCount === 1 ? "page" : "pages"}
          </span>
        </div>
      </div>

      <div className="pdftoimage-file-card__actions">
        <button
          type="button"
          className="pdftoimage-file-card__btn"
          onClick={onReplace}
          disabled={disabled}
        >
          Replace
        </button>
        <button
          type="button"
          className="pdftoimage-file-card__btn is-danger"
          onClick={onRemove}
          disabled={disabled}
        >
          Remove
        </button>
      </div>
    </div>
  )
}
