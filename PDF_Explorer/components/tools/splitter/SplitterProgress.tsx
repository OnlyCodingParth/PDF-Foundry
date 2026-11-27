interface SplitterProgressProps {
  title: string
  statusText: string
  percent?: number
  isIndeterminate?: boolean
  onCancel: () => void
}

export function SplitterProgress({
  title,
  statusText,
  percent = 0,
  isIndeterminate = false,
  onCancel,
}: SplitterProgressProps) {
  return (
    <div className="splitter-progress-card" role="region" aria-label="Processing PDF">
      <div className="splitter-progress-header">
        <div className="splitter-spinner" aria-hidden="true" />
        <h3 className="splitter-progress-title">{title}</h3>
      </div>

      <div className="splitter-progress-bar-track">
        {isIndeterminate ? (
          <div className="splitter-progress-bar-fill is-indeterminate" />
        ) : (
          <div
            className="splitter-progress-bar-fill"
            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
          />
        )}
      </div>

      <div className="splitter-progress-footer">
        <span className="splitter-progress-status" aria-live="polite">
          {statusText}
        </span>
        <button
          type="button"
          className="splitter-cancel-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
