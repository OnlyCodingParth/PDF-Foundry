import React, { useState, useRef } from "react"

interface WordDropzoneProps {
  onFileSelect: (file: File) => void
  error: string | null
  notice: string | null
  isLegacyDoc?: boolean
  legacyDocName?: string
  onClearError: () => void
  disabled?: boolean
}

export function WordDropzone({
  onFileSelect,
  error,
  notice,
  isLegacyDoc,
  legacyDocName,
  onClearError,
  disabled = false,
}: WordDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const dragCounterRef = useRef(0)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    dragCounterRef.current++
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    dragCounterRef.current--
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0
      setIsDragOver(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    dragCounterRef.current = 0
    setIsDragOver(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      onFileSelect(files[0])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      onFileSelect(files[0])
    }
    // Reset so selecting the same file again works
    e.target.value = ""
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      fileInputRef.current?.click()
    }
  }

  return (
    <div className="wordtopdf-dropzone-wrap">
      <input
        ref={fileInputRef}
        type="file"
        accept=".docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
        onChange={handleInputChange}
        className="sr-only"
        id="wordtopdf-dropzone-input"
        disabled={disabled}
      />

      {error ? (
        <div className="wordtopdf-error-card" role="alert">
          <div className="wordtopdf-error-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="wordtopdf-error-content">
            {isLegacyDoc && legacyDocName && (
              <p className="wordtopdf-error-filename">{legacyDocName}</p>
            )}
            <p className="wordtopdf-error-text">{error}</p>
          </div>
          <button
            type="button"
            className="button wordtopdf-error-btn"
            onClick={() => {
              onClearError()
              fileInputRef.current?.click()
            }}
          >
            Choose another file
          </button>
        </div>
      ) : (
        <div
          className={`wordtopdf-empty-state ${isDragOver ? "is-dragover" : ""}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => {
            if (!disabled) fileInputRef.current?.click()
          }}
          onKeyDown={handleKeyDown}
          tabIndex={disabled ? -1 : 0}
          role="button"
          aria-label="Upload Word Document: Drag and drop your DOC or DOCX file here or browse files."
        >
          {/* Neutral DOCX Document Icon */}
          <div className="wordtopdf-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 54 64" width="48" height="56" fill="none">
              <rect x="3" y="2" width="48" height="60" rx="8" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
              <path d="M12 20h30M12 28h30M12 36h20" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="24" y="44" width="22" height="14" rx="3" fill="#475569" />
              <text x="35" y="54" fill="#FFFFFF" fontSize="8" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">DOCX</text>
            </svg>
          </div>

          <h3 className="wordtopdf-empty-title">
            {isDragOver ? "Drop to add your document" : "Select Word Document"}
          </h3>
          <p className="wordtopdf-empty-desc">
            Drag and drop your DOC or DOCX file here or browse files.
          </p>

          <button
            type="button"
            className="button wordtopdf-btn-select"
            tabIndex={-1}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation()
              if (!disabled) fileInputRef.current?.click()
            }}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M10 14V3M5 8l5-5 5 5M3 17h14" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Select Document</span>
          </button>

          <p className="wordtopdf-empty-hint">
            DOCX recommended · up to 50 MB · Your document stays in your browser.
          </p>
        </div>
      )}

      {notice && (
        <div className="wordtopdf-notice-banner" role="status">
          <span className="wordtopdf-notice-dot" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  )
}
