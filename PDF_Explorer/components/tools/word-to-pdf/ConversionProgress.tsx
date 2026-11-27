interface ConversionProgressProps {
  phase: "preparing" | "rendering" | "saving"
  current?: number
  total?: number
  percentage?: number
  onCancel: () => void
}

export function ConversionProgress({
  phase,
  current = 0,
  total = 0,
  percentage = 0,
  onCancel,
}: ConversionProgressProps) {
  let statusText = "Preparing pages…"
  if (phase === "rendering") {
    statusText = `Rendering page ${current} of ${total}`
  } else if (phase === "saving") {
    statusText = "Saving PDF…"
  }

  const clampedPercent = Math.min(Math.max(percentage, 0), 100)

  return (
    <div className="wordtopdf-progress-card" role="region" aria-label="Conversion Progress">
      <div className="wordtopdf-progress-header" aria-live="polite">
        <div className="wordtopdf-progress-label-wrap">
          <span className="wordtopdf-spinner-inline" aria-hidden="true" />
          <span className="wordtopdf-progress-label">{statusText}</span>
        </div>
        <span className="wordtopdf-progress-percent">{clampedPercent}%</span>
      </div>

      <div
        className="wordtopdf-progress-bar-track"
        role="progressbar"
        aria-valuenow={clampedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Conversion progress"
      >
        <div
          className="wordtopdf-progress-bar-fill"
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      <div className="wordtopdf-progress-actions">
        <button
          type="button"
          className="wordtopdf-btn-cancel"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
