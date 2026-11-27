import React from "react"
import { formatBytes } from "../../../src/utils/format"

export interface MergerFileItem {
  id: string
  file: File
  name: string
  size: number
  pageCount: number
  thumbnailUrl: string | null
  isValid: boolean
  error?: string
  lastModified: number
  isDuplicate?: boolean
}

interface FileCardProps {
  item: MergerFileItem
  order: number
  totalFiles: number
  isDragging?: boolean
  onMoveEarlier: () => void
  onMoveLater: () => void
  onRemove: () => void
  onPointerDownHandle: (e: React.PointerEvent<HTMLButtonElement>) => void
}

export function FileCard({
  item,
  order,
  totalFiles,
  isDragging = false,
  onMoveEarlier,
  onMoveLater,
  onRemove,
  onPointerDownHandle,
}: FileCardProps) {
  const isFirst = order === 1
  const isLast = order === totalFiles

  return (
    <div
      className={`merger-file-card ${!item.isValid ? "merger-file-card--invalid" : ""} ${
        isDragging ? "merger-file-card--dragging" : ""
      }`}
      data-card-id={item.id}
      data-order={order}
    >
      {/* Thumbnail area */}
      <div className="merger-card-thumb-wrap">
        {/* Drag handle positioned top-left over thumbnail */}
        <button
          type="button"
          className="merger-card-drag-handle"
          onPointerDown={onPointerDownHandle}
          aria-label={`Drag to reorder ${item.name}. Order ${order} of ${totalFiles}`}
          title="Drag to reorder"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
            <circle cx="7" cy="5" r="1.75" />
            <circle cx="13" cy="5" r="1.75" />
            <circle cx="7" cy="10" r="1.75" />
            <circle cx="13" cy="10" r="1.75" />
            <circle cx="7" cy="15" r="1.75" />
            <circle cx="13" cy="15" r="1.75" />
          </svg>
        </button>

        {/* Thumbnail Preview */}
        {item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={`Page 1 thumbnail for ${item.name}`}
            className="merger-card-thumb__img"
            loading="lazy"
          />
        ) : (
          <div className="merger-card-thumb__placeholder">
            <span className="merger-card-thumb__pdf-tag">PDF</span>
            <div className="merger-card-thumb__doc-lines">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        {/* Real Order Number Badge (fixing defective "ASP" garbled text) */}
        <div className="merger-card-order-badge" aria-label={`Order position ${order}`}>
          {order}
        </div>
      </div>

      {/* File details */}
      <div className="merger-card-details">
        <h4 className="merger-card-title" title={item.name}>
          {item.name}
        </h4>

        {item.isValid ? (
          <>
            <p className="merger-card-meta">
              File size · {item.pageCount} {item.pageCount === 1 ? "Page" : "Pages"}
            </p>
            <p className="merger-card-meta-secondary">
              {formatBytes(item.size)} · Order {order}
            </p>
          </>
        ) : (
          <p className="merger-card-error-text" role="alert">
            {item.error || "Invalid file"}
          </p>
        )}

        {item.isDuplicate && item.isValid && (
          <span className="merger-card-duplicate-notice" title="Duplicate file added">
            Duplicate
          </span>
        )}
      </div>

      {/* Bottom Action Row */}
      <div className="merger-card-bottom-actions">
        <div className="merger-card-move-group" role="group" aria-label="Reorder document">
          <button
            type="button"
            className="merger-card-btn-move"
            onClick={onMoveEarlier}
            disabled={isFirst}
            aria-label={`Move ${item.name} earlier`}
            title="Move earlier"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>
          <button
            type="button"
            className="merger-card-btn-move"
            onClick={onMoveLater}
            disabled={isLast}
            aria-label={`Move ${item.name} later`}
            title="Move later"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="merger-card-btn-remove"
          onClick={onRemove}
          aria-label={`Remove ${item.name}`}
          title="Remove file"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
