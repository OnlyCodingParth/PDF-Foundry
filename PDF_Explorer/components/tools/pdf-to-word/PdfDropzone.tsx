import React, { useState, useRef } from "react"

interface PdfDropzoneProps {
  onFileSelect: (file: File) => void
  disabled?: boolean
  fileInputRef: React.RefObject<HTMLInputElement | null>
}

export function PdfDropzone({ onFileSelect, disabled, fileInputRef }: PdfDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const dragCounter = useRef(0)

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current++
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current--
    if (dragCounter.current <= 0) {
      setIsDragOver(false)
      dragCounter.current = 0
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    dragCounter.current = 0

    if (disabled) return

    const files = Array.from(e.dataTransfer.files)
    if (files.length === 0) return

    if (files.length > 1) {
      setNotice("PDF to Word converts one PDF at a time.")
      setTimeout(() => setNotice(null), 4000)
    }

    const firstPdf = files.find((f) => f.name.toLowerCase().endsWith(".pdf") || f.type === "application/pdf")
    if (firstPdf) {
      onFileSelect(firstPdf)
    } else {
      onFileSelect(files[0]) // Let validation handle non-PDF signature
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && !disabled) {
      e.preventDefault()
      fileInputRef.current?.click()
    }
  }

  return (
    <div
      className={`pdftoword-dropzone ${isDragOver ? "is-dragover" : ""} ${disabled ? "is-disabled" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => !disabled && fileInputRef.current?.click()}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      role="button"
      aria-label="Upload PDF file"
    >
      <div className="pdftoword-dropzone__icon" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor">
          <rect x="10" y="6" width="28" height="36" rx="4" fill="#FFF1F1" stroke="#C91F2B" strokeWidth="2" />
          <path d="M16 16h16M16 22h16M16 28h10" stroke="#A91422" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 38v-8M20 34l4-4 4 4" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h3 className="pdftoword-dropzone__title">
        {isDragOver ? "Drop to add your PDF" : "Select PDF File"}
      </h3>
      <p className="pdftoword-dropzone__subtitle">
        Drag and drop your PDF here or browse files.
      </p>

      <button
        type="button"
        className="button pdftoword-dropzone__btn"
        onClick={(e) => {
          e.stopPropagation()
          fileInputRef.current?.click()
        }}
        disabled={disabled}
      >
        <span>Select PDF</span>
      </button>

      <p className="pdftoword-dropzone__note">
        Only PDF files are supported · up to 100 MB · Your PDF stays in your browser.
      </p>

      {notice && (
        <div className="pdftoword-dropzone__notice" role="status">
          {notice}
        </div>
      )}
    </div>
  )
}
