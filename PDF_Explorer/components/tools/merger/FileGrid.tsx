import React, { useState, useRef } from "react"
import { FileCard, MergerFileItem } from "./FileCard"

interface FileGridProps {
  files: MergerFileItem[]
  onReorder: (newFiles: MergerFileItem[]) => void
  onRemove: (id: string) => void
  onAnnounce: (msg: string) => void
}

export function FileGrid({
  files,
  onReorder,
  onRemove,
  onAnnounce,
}: FileGridProps) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  // Move earlier (keyboard / button)
  const handleMoveEarlier = (index: number) => {
    if (index <= 0) return
    const updated = [...files]
    const item = updated[index]
    updated[index] = updated[index - 1]
    updated[index - 1] = item
    onReorder(updated)
    onAnnounce(`Moved '${item.name}' earlier to position ${index} of ${files.length}`)
  }

  // Move later (keyboard / button)
  const handleMoveLater = (index: number) => {
    if (index >= files.length - 1) return
    const updated = [...files]
    const item = updated[index]
    updated[index] = updated[index + 1]
    updated[index + 1] = item
    onReorder(updated)
    onAnnounce(`Moved '${item.name}' later to position ${index + 2} of ${files.length}`)
  }

  // Pointer-events drag and drop handler for mouse, touch, and pen
  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    startIndex: number
  ) => {
    e.preventDefault()
    const handleEl = e.currentTarget
    handleEl.setPointerCapture(e.pointerId)
    setDraggingIndex(startIndex)

    let currentIdx = startIndex

    const onPointerMove = (evt: PointerEvent) => {
      const el = document.elementFromPoint(evt.clientX, evt.clientY)
      if (!el) return
      const card = el.closest(".merger-file-card") as HTMLElement | null
      if (card && card.dataset.order) {
        const targetOrder = parseInt(card.dataset.order, 10)
        const targetIdx = targetOrder - 1
        if (!isNaN(targetIdx) && targetIdx !== currentIdx && targetIdx >= 0 && targetIdx < files.length) {
          const list = [...files]
          const [moved] = list.splice(currentIdx, 1)
          list.splice(targetIdx, 0, moved)
          onReorder(list)
          currentIdx = targetIdx
          setDraggingIndex(targetIdx)
        }
      }
    }

    const onPointerUp = (evt: PointerEvent) => {
      try {
        handleEl.releasePointerCapture(evt.pointerId)
      } catch {
        // safe fallback
      }
      handleEl.removeEventListener("pointermove", onPointerMove)
      handleEl.removeEventListener("pointerup", onPointerUp)
      handleEl.removeEventListener("pointercancel", onPointerUp)

      const name = files[currentIdx]?.name || "File"
      onAnnounce(`Reordered '${name}' to position ${currentIdx + 1} of ${files.length}`)
      setDraggingIndex(null)
    }

    handleEl.addEventListener("pointermove", onPointerMove)
    handleEl.addEventListener("pointerup", onPointerUp)
    handleEl.addEventListener("pointercancel", onPointerUp)
  }

  return (
    <div
      ref={gridRef}
      className="merger-file-grid"
      role="list"
      aria-label="PDF files to merge"
    >
      {files.map((item, index) => (
        <FileCard
          key={item.id}
          item={item}
          order={index + 1}
          totalFiles={files.length}
          isDragging={draggingIndex === index}
          onMoveEarlier={() => handleMoveEarlier(index)}
          onMoveLater={() => handleMoveLater(index)}
          onRemove={() => onRemove(item.id)}
          onPointerDownHandle={(e) => handlePointerDown(e, index)}
        />
      ))}
    </div>
  )
}
