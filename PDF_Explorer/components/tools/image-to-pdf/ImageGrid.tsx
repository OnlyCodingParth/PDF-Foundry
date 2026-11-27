import React, { useRef, useState } from "react"
import { ImageCard, ImageCardItem } from "./ImageCard"

interface ImageGridProps {
  items: ImageCardItem[]
  onReorder: (newItems: ImageCardItem[]) => void
  onRemove: (id: string) => void
  onAddMore: () => void
  onClearAll: () => void
  announcement: string
}

export function ImageGrid({
  items,
  onReorder,
  onRemove,
  onAddMore,
  onClearAll,
  announcement,
}: ImageGridProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const handleMoveEarlier = (idx: number) => {
    if (idx <= 0) return
    const next = [...items]
    const temp = next[idx]
    next[idx] = next[idx - 1]
    next[idx - 1] = temp
    onReorder(next)
  }

  const handleMoveLater = (idx: number) => {
    if (idx >= items.length - 1) return
    const next = [...items]
    const temp = next[idx]
    next[idx] = next[idx + 1]
    next[idx + 1] = temp
    onReorder(next)
  }

  // Pointer-based reordering (supporting mouse, touch, and pen)
  const handleDragStart = (e: React.PointerEvent, startIndex: number) => {
    e.preventDefault()
    setDraggedIndex(startIndex)

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (!gridRef.current) return
      const cards = Array.from(gridRef.current.querySelectorAll(".imgtopdf-card"))
      const targetCard = cards.find((card) => {
        const rect = card.getBoundingClientRect()
        return (
          moveEvent.clientX >= rect.left &&
          moveEvent.clientX <= rect.right &&
          moveEvent.clientY >= rect.top &&
          moveEvent.clientY <= rect.bottom
        )
      })

      if (targetCard) {
        const targetId = targetCard.getAttribute("data-id")
        const targetIndex = items.findIndex((item) => item.id === targetId)
        if (targetIndex !== -1 && targetIndex !== startIndex) {
          const next = [...items]
          const [dragged] = next.splice(startIndex, 1)
          next.splice(targetIndex, 0, dragged)
          startIndex = targetIndex
          setDraggedIndex(targetIndex)
          onReorder(next)
        }
      }
    }

    const onPointerUp = () => {
      setDraggedIndex(null)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
  }

  const validCount = items.filter((i) => !i.error).length

  return (
    <div className="imgtopdf-arrangement-section">
      <div className="imgtopdf-arrangement-header">
        <div className="imgtopdf-arrangement-header__left">
          <h3 className="imgtopdf-arrangement-eyebrow">IMAGE ARRANGEMENT</h3>
          <span className="imgtopdf-arrangement-count" aria-live="polite">
            {validCount} {validCount === 1 ? "image" : "images"}
          </span>
        </div>

        <div className="imgtopdf-arrangement-actions">
          <button
            type="button"
            className="imgtopdf-action-btn imgtopdf-btn-add"
            onClick={onAddMore}
          >
            <span>+ Add More Images</span>
          </button>
          <button
            type="button"
            className="imgtopdf-action-btn imgtopdf-btn-clear"
            onClick={onClearAll}
          >
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Screen reader live announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      <div ref={gridRef} className="imgtopdf-grid" role="list">
        {items.map((item, idx) => (
          <ImageCard
            key={item.id}
            item={item}
            index={idx}
            total={items.length}
            onRemove={onRemove}
            onMoveEarlier={handleMoveEarlier}
            onMoveLater={handleMoveLater}
            onDragStartHandle={handleDragStart}
            isDragging={draggedIndex === idx}
          />
        ))}
      </div>
    </div>
  )
}
