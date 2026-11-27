import React, { useRef, useState } from "react"
import { LIMITS } from "../../../src/lib/pdf/image-to-pdf-config"

interface ImageDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void
  disabled?: boolean
  error?: string | null
}

export function ImageDropzone({
  onFilesSelected,
  disabled = false,
  error,
}: ImageDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const dragCounter = useRef(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    dragCounter.current++
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    dragCounter.current--
    if (dragCounter.current <= 0) {
      setIsDragOver(false)
      dragCounter.current = 0
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    e.dataTransfer.dropEffect = "copy"
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    setIsDragOver(false)
    dragCounter.current = 0

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      onFilesSelected(files)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      onFilesSelected(files)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <div
      className={`imgtopdf-dropzone ${isDragOver ? "is-drag-over" : ""} ${error ? "has-error" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      role="button"
      aria-label="Select or drop images to convert to PDF"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={handleFileInputChange}
        disabled={disabled}
      />

      <div className="imgtopdf-dropzone__content">
        <div className="imgtopdf-dropzone__icon-disc" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor">
            <rect x="6" y="8" width="28" height="24" rx="3" fill="#FFF1F1" stroke="#C91F2B" strokeWidth="2" />
            <circle cx="15" cy="16" r="3" fill="#C91F2B" stroke="none" />
            <path d="M8 26l7-6 6 5 4-3 7 5" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h3 className="imgtopdf-dropzone__title">
          {isDragOver ? "Drop to add images" : "Select Images"}
        </h3>
        <p className="imgtopdf-dropzone__subtitle">
          Drag and drop your images here or browse files.
        </p>

        <button
          type="button"
          className="button imgtopdf-dropzone__btn"
          tabIndex={-1}
          disabled={disabled}
        >
          <svg viewBox="0 0 20 20" fill="none" width="18" height="18" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M10 14V4M6 8l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16h12" strokeLinecap="round" />
          </svg>
          <span>Select Images</span>
        </button>

        <p className="imgtopdf-dropzone__supported">
          Supported: JPG, JPEG, PNG, WEBP
        </p>
        <p className="imgtopdf-dropzone__meta">
          Up to {LIMITS.MAX_IMAGES} images · {LIMITS.MAX_IMAGE_BYTES / (1024 * 1024)} MB each · {LIMITS.MAX_TOTAL_BYTES / (1024 * 1024)} MB total. Your images stay in your browser.
        </p>

        {error && (
          <div className="imgtopdf-dropzone__error" role="alert">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="#DC2626" strokeWidth="2" aria-hidden="true">
              <circle cx="10" cy="10" r="8" />
              <path d="M10 6v5M10 14h.01" strokeLinecap="round" />
            </svg>
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  )
}
