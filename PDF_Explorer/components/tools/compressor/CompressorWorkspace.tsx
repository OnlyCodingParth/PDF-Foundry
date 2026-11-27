import React, { useState, useRef, useEffect } from "react"
import {
  CompressionLevel,
  COMPRESSOR_CONFIG,
} from "../../../src/lib/pdf/compressor-config"
import {
  compressPdf,
  validateCompressorPdf,
  CompressionProgress,
  CompressionResult,
} from "../../../src/lib/pdf/compress"
import { formatBytes } from "../../../src/utils/format"
import { generatePage1Thumbnail } from "../../../src/services/thumbnailService"
import { CompressionLevelSelect } from "./CompressionLevelSelect"
import { ResultPanel } from "./ResultPanel"

interface CompressorWorkspaceProps {
  onRegisterSelectTrigger?: (triggerFn: () => void) => void
}

type WorkspaceState =
  | "empty"
  | "file-selected"
  | "processing"
  | "result"
  | "error"

interface SelectedPdfInfo {
  file: File
  name: string
  size: number
  pageCount: number
  thumbnailUrl: string | null
}

export function CompressorWorkspace({
  onRegisterSelectTrigger,
}: CompressorWorkspaceProps) {
  const [workspaceState, setWorkspaceState] = useState<WorkspaceState>("empty")
  const [selectedFile, setSelectedFile] = useState<SelectedPdfInfo | null>(null)
  const [level, setLevel] = useState<CompressionLevel>(COMPRESSOR_CONFIG.DEFAULT_LEVEL)
  const [isDragOver, setIsDragOver] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [errorCanRetry, setErrorCanRetry] = useState(false)

  // Real Progress tracking
  const [progress, setProgress] = useState<CompressionProgress>({
    currentPage: 0,
    totalPages: 0,
    percent: 0,
    statusText: "",
  })

  // Compression Result
  const [result, setResult] = useState<CompressionResult | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const dragCounterRef = useRef(0)

  // Register external trigger for Hero's "Select PDF" button
  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        if (workspaceState !== "processing") {
          fileInputRef.current?.click()
        }
      })
    }
  }, [onRegisterSelectTrigger, workspaceState])

  // Process file selection
  const handleFile = async (file: File) => {
    setErrorMessage(null)
    setErrorCanRetry(false)

    const validation = await validateCompressorPdf(file)
    if (!validation.isValid) {
      setErrorMessage(validation.error || "Invalid PDF file.")
      setWorkspaceState("error")
      return
    }

    const info: SelectedPdfInfo = {
      file,
      name: file.name,
      size: file.size,
      pageCount: validation.pageCount,
      thumbnailUrl: null,
    }

    setSelectedFile(info)
    setWorkspaceState("file-selected")

    // Fetch page 1 thumbnail asynchronously
    generatePage1Thumbnail(file, 160).then((thumb) => {
      if (thumb) {
        setSelectedFile((prev) => (prev && prev.file === file ? { ...prev, thumbnailUrl: thumb } : prev))
      }
    })
  }

  // File input change
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      handleFile(file)
      e.target.value = ""
    }
  }

  // Drag and drop event handlers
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
      const file = e.dataTransfer.files[0]
      handleFile(file)
    }
  }

  // Start compression
  const handleStartCompress = async () => {
    if (!selectedFile || workspaceState === "processing") return

    // Pre-check for raster limits
    if (
      level !== "light" &&
      selectedFile.pageCount > COMPRESSOR_CONFIG.MAX_PAGES_RASTER
    ) {
      setErrorMessage(
        `This PDF has ${selectedFile.pageCount} pages, exceeding the ${COMPRESSOR_CONFIG.MAX_PAGES_RASTER} page limit for ${COMPRESSOR_CONFIG.LEVELS[level].label}. Please choose Light Compression.`
      )
      return
    }

    setErrorMessage(null)
    setWorkspaceState("processing")
    setProgress({
      currentPage: 0,
      totalPages: selectedFile.pageCount,
      percent: level === "light" ? 0 : 5,
      statusText: level === "light" ? "Optimizing file…" : "Preparing compression…",
    })

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const res = await compressPdf(selectedFile.file, level, {
        signal: controller.signal,
        onProgress: (p) => setProgress(p),
      })
      setResult(res)
      setWorkspaceState("result")
    } catch (err: any) {
      if (err?.name === "AbortError") {
        // User cancelled: gracefully return to file-selected state
        setWorkspaceState("file-selected")
      } else {
        console.error("Compression error:", err)
        setErrorMessage(
          err?.message ||
            "Something went wrong while compressing. Try again or choose a lighter level."
        )
        setErrorCanRetry(true)
        setWorkspaceState("error")
      }
    } finally {
      abortControllerRef.current = null
    }
  }

  // Cancel ongoing compression
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
  }

  // Reset workspace completely
  const handleReset = () => {
    setSelectedFile(null)
    setResult(null)
    setErrorMessage(null)
    setWorkspaceState("empty")
    setLevel(COMPRESSOR_CONFIG.DEFAULT_LEVEL)
  }

  // Try different level
  const handleTryDifferentLevel = (newLevel?: CompressionLevel) => {
    if (newLevel) setLevel(newLevel)
    setResult(null)
    setErrorMessage(null)
    setWorkspaceState("file-selected")
  }

  return (
    <section className="compressor-workspace-section" aria-label="PDF Compressor Workspace">
      <div className="page-shell">
        <div className="compressor-workspace-card">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={onInputChange}
            tabIndex={-1}
          />

          {/* ================================================================
              STATE 1: EMPTY (DROPZONE)
              ================================================================ */}
          {workspaceState === "empty" && (
            <div
              className={`compressor-dropzone ${isDragOver ? "is-dragover" : ""}`}
              onDragEnter={onDragEnter}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  fileInputRef.current?.click()
                }
              }}
              tabIndex={0}
              role="button"
              aria-label="Upload or drop PDF file to compress"
            >
              <div className="compressor-dropzone__icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" width="48" height="48">
                  <path d="M28 6H12a4 4 0 0 0-4 4v28a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V18z" />
                  <polyline points="28 6 28 18 40 18" />
                  <path d="M24 24v12" />
                  <path d="M18 30l6-6 6 6" />
                </svg>
              </div>

              <p className="compressor-dropzone__title">
                {isDragOver ? "Drop to select" : "Drag & drop your PDF here"}
              </p>

              <button
                type="button"
                className="button compressor-dropzone__btn"
                onClick={(e) => {
                  e.stopPropagation()
                  fileInputRef.current?.click()
                }}
              >
                <span>Select PDF</span>
              </button>

              <p className="compressor-dropzone__limits">
                PDF files only · up to {COMPRESSOR_CONFIG.MAX_FILE_MB} MB
              </p>

              <p className="compressor-dropzone__privacy">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z"
                    clipRule="evenodd"
                  />
                </svg>
                Your file is compressed in your browser and never uploaded.
              </p>
            </div>
          )}

          {/* ================================================================
              STATE 2: FILE SELECTED & SETTINGS
              ================================================================ */}
          {workspaceState === "file-selected" && selectedFile && (
            <div className="compressor-selected-view">
              {/* File Row */}
              <div className="compressor-file-row">
                <div className="compressor-file-thumb">
                  {selectedFile.thumbnailUrl ? (
                    <img
                      src={selectedFile.thumbnailUrl}
                      alt={`Thumbnail of ${selectedFile.name}`}
                      className="compressor-file-thumb__img"
                    />
                  ) : (
                    <div className="compressor-file-thumb__placeholder" aria-hidden="true">
                      <span>PDF</span>
                    </div>
                  )}
                </div>

                <div className="compressor-file-details">
                  <span className="compressor-file-name" title={selectedFile.name}>
                    {selectedFile.name}
                  </span>
                  <div className="compressor-file-meta">
                    <span>{formatBytes(selectedFile.size)}</span>
                    <span className="compressor-file-meta__dot">•</span>
                    <span>
                      {selectedFile.pageCount} {selectedFile.pageCount === 1 ? "page" : "pages"}
                    </span>
                  </div>
                </div>

                <div className="compressor-file-actions">
                  <button
                    type="button"
                    className="compressor-btn-link"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Replace
                  </button>
                  <span className="compressor-file-actions__sep" aria-hidden="true">|</span>
                  <button
                    type="button"
                    className="compressor-btn-link compressor-btn-link--danger"
                    onClick={handleReset}
                  >
                    Remove
                  </button>
                </div>
              </div>

              {/* Compression Level Selector */}
              <div className="compressor-controls-area">
                <CompressionLevelSelect
                  value={level}
                  onChange={setLevel}
                />

                {errorMessage && (
                  <div className="compressor-inline-error" role="alert">
                    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="button"
                  className="button compressor-btn-submit"
                  onClick={handleStartCompress}
                >
                  <span>Compress PDF</span>
                </button>
              </div>
            </div>
          )}

          {/* ================================================================
              STATE 3: PROCESSING WITH REAL PROGRESS & CANCEL
              ================================================================ */}
          {workspaceState === "processing" && (
            <div
              className="compressor-processing-view"
              role="region"
              aria-label="Compressing PDF"
            >
              <div className="compressor-processing-card">
                <div className="compressor-processing-spinner-wrap" aria-hidden="true">
                  <div className={`compressor-spinner ${level === "light" ? "compressor-spinner--indeterminate" : ""}`} />
                  {level !== "light" && (
                    <span className="compressor-processing-pct">
                      {progress.percent}%
                    </span>
                  )}
                </div>

                <h3 className="compressor-processing-title">Compressing PDF...</h3>

                <p className="compressor-processing-status" aria-live="polite">
                  {progress.statusText}
                </p>

                {/* Progress bar */}
                <div
                  className="compressor-progress-track"
                  role="progressbar"
                  aria-valuenow={level === "light" ? undefined : progress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`compressor-progress-bar ${
                      level === "light" ? "compressor-progress-bar--indeterminate" : ""
                    }`}
                    style={
                      level === "light"
                        ? undefined
                        : { width: `${Math.max(5, Math.min(100, progress.percent))}%` }
                    }
                  />
                </div>

                <button
                  type="button"
                  className="compressor-btn-cancel"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* ================================================================
              STATE 4: RESULT PANEL (SUCCESS OR NOT SMALLER)
              ================================================================ */}
          {workspaceState === "result" && result && selectedFile && (
            <ResultPanel
              result={result}
              originalFilename={selectedFile.name}
              onTryDifferentLevel={handleTryDifferentLevel}
              onReset={handleReset}
            />
          )}

          {/* ================================================================
              STATE 5: ERROR STATE
              ================================================================ */}
          {workspaceState === "error" && (
            <div className="compressor-error-card" role="alert">
              <div className="compressor-error-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="currentColor" width="28" height="28">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              <h3 className="compressor-error-title">Unable to Compress File</h3>
              <p className="compressor-error-message">{errorMessage}</p>

              <div className="compressor-error-actions">
                {errorCanRetry && (
                  <button
                    type="button"
                    className="button compressor-btn-retry"
                    onClick={handleStartCompress}
                  >
                    <span>Try again</span>
                  </button>
                )}
                <button
                  type="button"
                  className="button compressor-btn-select-alt"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span>Choose a different file</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
