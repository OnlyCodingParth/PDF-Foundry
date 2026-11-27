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
    <div className="imgtopdf-progress-card" role="region" aria-label="PDF creation progress">
      <div className="imgtopdf-progress-header">
        <div className="imgtopdf-progress-header__left">
          <div className="imgtopdf-spinner" aria-hidden="true" />
          <h3 className="imgtopdf-progress-title">{title}</h3>
        </div>

        {!isIndeterminate && (
          <span className="imgtopdf-progress-percent">{clampedPercent}%</span>
        )}
      </div>

      <div className="imgtopdf-progress-bar-track">
        {isIndeterminate ? (
          <div className="imgtopdf-progress-bar-fill is-indeterminate" />
        ) : (
          <div
            className="imgtopdf-progress-bar-fill"
            style={{ width: `${clampedPercent}%` }}
          />
        )}
      </div>

      <div className="imgtopdf-progress-footer">
        <span className="imgtopdf-progress-status" aria-live="polite">
          {statusText}
        </span>
        <button
          type="button"
          className="imgtopdf-cancel-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
