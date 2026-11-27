import { DecodedImageMeta } from "../../../src/lib/pdf/image-utils"
import { formatBytes } from "../../../src/utils/format"

export interface ImageCardItem {
  id: string
  file: File
  meta?: DecodedImageMeta
  error?: string
}

interface ImageCardProps {
  item: ImageCardItem
  index: number
  total: number
  onRemove: (id: string) => void
  onMoveEarlier: (index: number) => void
  onMoveLater: (index: number) => void
  onDragStartHandle: (e: React.PointerEvent, index: number) => void
  isDragging?: boolean
}

export function ImageCard({
  item,
  index,
  total,
  onRemove,
  onMoveEarlier,
  onMoveLater,
  onDragStartHandle,
  isDragging = false,
}: ImageCardProps) {
  const hasError = !!item.error
  const meta = item.meta
  const ext = item.file.name.split(".").pop()?.toUpperCase() || "IMG"

  return (
    <div
      className={`imgtopdf-card ${hasError ? "has-error" : ""} ${isDragging ? "is-dragging" : ""}`}
      data-id={item.id}
    >
      <div className="imgtopdf-card__preview">
        {meta?.thumbnailUrl ? (
          <img
            src={meta.thumbnailUrl}
            alt=""
            aria-hidden="true"
            className="imgtopdf-card__img"
          />
        ) : (
          <div className="imgtopdf-card__placeholder">
            <span className="imgtopdf-card__placeholder-text">
              {hasError ? "⚠️" : ext}
            </span>
          </div>
        )}

        {/* Order badge */}
        {!hasError && (
          <span className="imgtopdf-card__order-badge" aria-label={`Position ${index + 1} of ${total}`}>
            {index + 1}
          </span>
        )}

        {/* Drag handle */}
        {!hasError && (
          <button
            type="button"
            className="imgtopdf-card__drag-handle"
            onPointerDown={(e) => onDragStartHandle(e, index)}
            title="Drag to reorder"
            aria-label={`Drag page ${index + 1}`}
          >
            ⋮⋮
          </button>
        )}
      </div>

      <div className="imgtopdf-card__info">
        <span className="imgtopdf-card__name" title={item.file.name}>
          {item.file.name}
        </span>
        {hasError ? (
          <span className="imgtopdf-card__error-msg" role="alert">
            {item.error}
          </span>
        ) : (
          <span className="imgtopdf-card__meta">
            {ext} · {formatBytes(item.file.size)} · {meta?.width}×{meta?.height}
          </span>
        )}
      </div>

      <div className="imgtopdf-card__actions">
        {!hasError && (
          <>
            <button
              type="button"
              className="imgtopdf-card__btn"
              onClick={() => onMoveEarlier(index)}
              disabled={index === 0}
              title="Move earlier"
              aria-label={`Move page ${index + 1} earlier`}
            >
              ◀
            </button>
            <button
              type="button"
              className="imgtopdf-card__btn"
              onClick={() => onMoveLater(index)}
              disabled={index === total - 1}
              title="Move later"
              aria-label={`Move page ${index + 1} later`}
            >
              ▶
            </button>
          </>
        )}
        <button
          type="button"
          className="imgtopdf-card__btn is-remove"
          onClick={() => onRemove(item.id)}
          title="Remove image"
          aria-label={`Remove ${item.file.name}`}
        >
          ✕
        </button>
      </div>
    </div>
  )
}
