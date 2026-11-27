import React, { useRef, useState } from "react"
import { MAX_FILE_SIZE_MB, MAX_PAGES } from "../../../src/lib/pdf/splitter-config"

interface SplitterDropzoneProps {
  onFileSelected: (file: File) => void
  disabled?: boolean
  error?: string | null
}

export function SplitterDropzone({ onFileSelected, disabled = false, error }: SplitterDropzoneProps) {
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
      onFileSelected(files[0])
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      onFileSelected(files[0])
    }
    // Reset input so re-uploading the same file triggers change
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
      className={`splitter-dropzone ${isDragOver ? "is-drag-over" : ""} ${error ? "has-error" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      role="button"
      aria-label="Select or drop a PDF file to split"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFileInputChange}
        disabled={disabled}
      />

      <div className="splitter-dropzone__content">
        <div className="splitter-dropzone__icon-disc" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor">
            <rect x="8" y="5" width="24" height="30" rx="3" fill="#FFF1F1" stroke="#C91F2B" strokeWidth="2" />
            <path d="M14 14h12M14 20h12M14 26h8" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" />
            <rect x="18" y="2" width="10" height="5" rx="1.5" fill="#C91F2B" />
          </svg>
        </div>

        <h3 className="splitter-dropzone__title">
          {isDragOver ? "Drop to select" : "Select a PDF file"}
        </h3>
        <p className="splitter-dropzone__subtitle">
          Drag and drop your PDF here or browse files.
        </p>

        <button
          type="button"
          className="button splitter-dropzone__btn"
          tabIndex={-1}
          disabled={disabled}
        >
          <svg viewBox="0 0 20 20" fill="none" width="18" height="18" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M10 14V4M6 8l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16h12" strokeLinecap="round" />
          </svg>
          <span>Select PDF</span>
        </button>

        <p className="splitter-dropzone__meta">
          PDF files only · up to {MAX_FILE_SIZE_MB} MB · up to {MAX_PAGES.toLocaleString()} pages. Your file is processed in your browser and never uploaded.
        </p>

        {error && (
          <div className="splitter-dropzone__error" role="alert">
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
