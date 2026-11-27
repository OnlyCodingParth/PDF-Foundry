import { MergeProgress } from "../../../src/lib/pdf/merge"

interface MergerProgressProps {
  progress: MergeProgress
  onCancel: () => void
}

export function MergerProgress({ progress, onCancel }: MergerProgressProps) {
  return (
    <div
      className="merger-processing-view"
      role="region"
      aria-label="Merging PDF documents"
    >
      <div className="merger-processing-card">
        <div className="merger-processing-spinner-wrap" aria-hidden="true">
          <div className="merger-spinner" />
          <span className="merger-processing-pct">{progress.percent}%</span>
        </div>

        <h3 className="merger-processing-title">Merging Your Documents...</h3>

        <p className="merger-processing-status" aria-live="polite">
          {progress.statusText || "Preparing merge engine..."}
        </p>

        {/* Real progress bar */}
        <div
          className="merger-progress-track"
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="merger-progress-bar"
            style={{ width: `${Math.max(5, Math.min(100, progress.percent))}%` }}
          />
        </div>

        <button
          type="button"
          className="merger-btn-cancel"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
