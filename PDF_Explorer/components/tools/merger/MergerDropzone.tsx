import React, { useState, useRef } from "react"
import { MERGER_CONFIG } from "../../../src/lib/pdf/merger-config"

interface MergerDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void
  disabled?: boolean
}

export function MergerDropzone({ onFilesSelected, disabled = false }: MergerDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragCounterRef = useRef(0)

  const triggerPicker = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files)
      e.target.value = ""
    }
  }

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current += 1
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true)
    }
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragOver) setIsDragOver(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current -= 1
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0
      setIsDragOver(false)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current = 0
    setIsDragOver(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files)
    }
  }

  return (
    <div
      className={`merger-dropzone ${isDragOver ? "is-dragover" : ""}`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={triggerPicker}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          triggerPicker()
        }
      }}
      tabIndex={0}
      role="button"
      aria-label="Upload or drop multiple PDF files to merge"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        className="sr-only"
        onChange={onInputChange}
        tabIndex={-1}
      />

      <div className="merger-dropzone__icon-wrap" aria-hidden="true">
        {/* Folder with up arrow icon matching mockup */}
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" width="48" height="48">
          <path d="M6 12a4 4 0 0 1 4-4h8l4 4h16a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V12z" />
          <path d="M24 32V20" />
          <path d="M19 25l5-5 5 5" />
        </svg>
      </div>

      <h3 className="merger-dropzone__title">
        {isDragOver ? "Drop to add files" : "Drag & Drop Your PDF Files Here"}
      </h3>
      <p className="merger-dropzone__sub">Or select multiple files from your device</p>

      <button
        type="button"
        className="button merger-dropzone__btn"
        onClick={(e) => {
          e.stopPropagation()
          triggerPicker()
        }}
      >
        <span>Select PDF Files</span>
      </button>

      <p className="merger-dropzone__limits">
        PDF files only · up to {MERGER_CONFIG.MAX_FILES} files · {MERGER_CONFIG.MAX_FILE_MB} MB each · {MERGER_CONFIG.MAX_TOTAL_MB} MB total. Your files stay in your browser.
      </p>
    </div>
  )
}
