interface ConversionProgressProps {
  title: string
  statusText: string
  percent?: number
  isIndeterminate?: boolean
  onCancel: () => void
}

export function ConversionProgress({
  title,
  statusText,
  percent = 0,
  isIndeterminate = false,
  onCancel,
}: ConversionProgressProps) {
  const clampedPercent = Math.min(100, Math.max(0, percent))

  return (
    <div className="pdftoimage-progress-card" role="region" aria-label="Conversion progress">
      <div className="pdftoimage-progress-header">
        <div className="pdftoimage-progress-header__left">
          <div className="pdftoimage-spinner" aria-hidden="true" />
          <h3 className="pdftoimage-progress-title">{title}</h3>
        </div>

        {/* Circular Percentage Ring */}
        {!isIndeterminate && (
          <div className="pdftoimage-progress-ring-wrap" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="36" height="36" className="pdftoimage-progress-ring">
              <path
                className="pdftoimage-progress-ring__bg"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="pdftoimage-progress-ring__fill"
                strokeDasharray={`${clampedPercent}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="pdftoimage-progress-ring__text">{clampedPercent}%</span>
          </div>
        )}
      </div>

      <div className="pdftoimage-progress-bar-track">
        {isIndeterminate ? (
          <div className="pdftoimage-progress-bar-fill is-indeterminate" />
        ) : (
          <div
            className="pdftoimage-progress-bar-fill"
            style={{ width: `${clampedPercent}%` }}
          />
        )}
      </div>

      <div className="pdftoimage-progress-footer">
        <span className="pdftoimage-progress-status" aria-live="polite">
          {statusText}
        </span>
        <button
          type="button"
          className="pdftoimage-cancel-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
