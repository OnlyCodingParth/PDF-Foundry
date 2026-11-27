interface ConversionProgressProps {
  percent: number
  status: string
  onCancel: () => void
}

export function ConversionProgress({ percent, status, onCancel }: ConversionProgressProps) {
  const safePercent = Math.max(0, Math.min(100, Math.round(percent)))

  return (
    <div className="pdftoword-progress-card" role="status" aria-live="polite">
      <div className="pdftoword-progress-header">
        <div className="pdftoword-progress-status-row">
          <span className="pdftoword-progress-title">Converting PDF to Word…</span>
          <span className="pdftoword-progress-percent">{safePercent}%</span>
        </div>
        <p className="pdftoword-progress-desc">{status}</p>
      </div>

      <div className="pdftoword-progress-bar-track" aria-hidden="true">
        <div
          className="pdftoword-progress-bar-fill"
          style={{ width: `${safePercent}%` }}
        />
      </div>

      <div className="pdftoword-progress-actions">
        <button
          type="button"
          className="pdftoword-progress-cancel-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
