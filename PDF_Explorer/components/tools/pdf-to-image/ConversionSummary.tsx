import {
  ImageFormat,
  ImageQuality,
  ImageDpi,
  FORMAT_INFO,
  QUALITY_PRESETS,
  MAX_PAGES_PER_RUN,
} from "../../../src/lib/pdf/pdf-to-image-config"

interface ConversionSummaryProps {
  format: ImageFormat
  pageSelectionMode: "all" | "selected"
  selectedCount: number
  totalPdfPages: number
  quality: ImageQuality
  dpi: ImageDpi
  firstPageDimensions: { width: number; height: number } | null
  onConvert: () => void
  disabled?: boolean
  isProcessing?: boolean
  hasError?: boolean
}

export function ConversionSummary({
  format,
  pageSelectionMode,
  selectedCount,
  totalPdfPages,
  quality,
  dpi,
  firstPageDimensions,
  onConvert,
  disabled = false,
  isProcessing = false,
  hasError = false,
}: ConversionSummaryProps) {
  const activeCount = pageSelectionMode === "all" ? totalPdfPages : selectedCount
  const isOverMaxPages = activeCount > MAX_PAGES_PER_RUN
  const isEmptySelection = activeCount === 0

  const canConvert = !disabled && !isProcessing && !hasError && !isEmptySelection && !isOverMaxPages

  // Compute estimated pixel dimensions for page 1
  const scale = dpi / 72
  const pxWidth = firstPageDimensions ? Math.round(firstPageDimensions.width * scale) : Math.round(595 * scale)
  const pxHeight = firstPageDimensions ? Math.round(firstPageDimensions.height * scale) : Math.round(842 * scale)

  return (
    <div className="pdftoimage-summary-area">
      <div className="pdftoimage-summary-content" aria-live="polite">
        <div className="pdftoimage-summary-row">
          <span className="pdftoimage-summary-item">
            <strong>Format:</strong> {FORMAT_INFO[format].label}
          </span>
          <span className="pdftoimage-summary-dot">·</span>
          <span className="pdftoimage-summary-item">
            <strong>Pages:</strong> {pageSelectionMode === "all" ? `All ${totalPdfPages}` : `${selectedCount} of ${totalPdfPages}`}
          </span>
          <span className="pdftoimage-summary-dot">·</span>
          <span className="pdftoimage-summary-item">
            <strong>Quality:</strong> {format === "png" ? "Lossless" : QUALITY_PRESETS[quality].label}
          </span>
        </div>

        <div className="pdftoimage-summary-row">
          <span className="pdftoimage-summary-item">
            <strong>Resolution:</strong> {dpi} DPI · about {pxWidth} × {pxHeight} px for page 1
          </span>
          <span className="pdftoimage-summary-dot">·</span>
          <span className="pdftoimage-summary-item">
            <strong>Output:</strong> {activeCount} {activeCount === 1 ? "image" : "images"} and a ZIP
          </span>
        </div>

        {isOverMaxPages && (
          <p className="pdftoimage-summary-warning" role="alert">
            You can convert up to {MAX_PAGES_PER_RUN} pages at a time. Choose Selected Pages and pick fewer.
          </p>
        )}

        {!isOverMaxPages && activeCount > 50 && dpi === 300 && (
          <p className="pdftoimage-summary-notice">
            Converting {activeCount} high-resolution pages may take a little while.
          </p>
        )}
      </div>

      <div className="pdftoimage-summary-action">
        <button
          type="button"
          className="button pdftoimage-primary-convert-btn"
          onClick={onConvert}
          disabled={!canConvert}
          title={
            isEmptySelection
              ? "Select at least one page to convert"
              : isOverMaxPages
              ? `Maximum limit is ${MAX_PAGES_PER_RUN} pages per run`
              : hasError
              ? "Please fix range errors before converting"
              : undefined
          }
        >
          <span>Convert to Images</span>
        </button>
      </div>
    </div>
  )
}
