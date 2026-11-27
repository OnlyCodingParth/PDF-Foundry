import React, { useState, useRef, useEffect } from "react"
import { MergerFileItem } from "./FileCard"
import { MergerDropzone } from "./MergerDropzone"
import { FileGrid } from "./FileGrid"
import { SortMenu } from "./SortMenu"
import { MergerProgress } from "./MergerProgress"
import { MergerResult } from "./MergerResult"
import { validatePdfDocument } from "../../../src/lib/pdf/validate-pdf"
import {
  mergePdfDocuments,
  MergeProgress as IMergeProgress,
  MergeExecutionResult,
} from "../../../src/lib/pdf/merge"
import { MERGER_CONFIG } from "../../../src/lib/pdf/merger-config"
import { generatePage1Thumbnail } from "../../../src/services/thumbnailService"

interface MergerWorkspaceProps {
  onRegisterSelectTrigger?: (triggerFn: () => void) => void
}

type WorkspaceState = "empty" | "selected" | "processing" | "result" | "error"

export function MergerWorkspace({ onRegisterSelectTrigger }: MergerWorkspaceProps) {
  const [workspaceState, setWorkspaceState] = useState<WorkspaceState>("empty")
  const [files, setFiles] = useState<MergerFileItem[]>([])
  const [ariaAnnouncement, setAriaAnnouncement] = useState<string>("")
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [isWorkspaceDragOver, setIsWorkspaceDragOver] = useState(false)

  // Real progress state
  const [progress, setProgress] = useState<IMergeProgress>({
    currentFile: 0,
    totalFiles: 0,
    percent: 0,
    statusText: "",
  })

  // Merge output result
  const [mergeResult, setMergeResult] = useState<MergeExecutionResult | null>(null)

  const hiddenFileInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const dragCounterRef = useRef(0)

  // Register Hero's "Select PDF Files" button trigger
  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        if (workspaceState !== "processing") {
          hiddenFileInputRef.current?.click()
        }
      })
    }
  }, [onRegisterSelectTrigger, workspaceState])

  // Process incoming files (from picker or dropzone)
  const handleAddFiles = async (selectedList: FileList | File[]) => {
    setGlobalError(null)
    const incoming = Array.from(selectedList)

    if (files.length + incoming.length > MERGER_CONFIG.MAX_FILES) {
      setGlobalError(
        `You can only merge up to ${MERGER_CONFIG.MAX_FILES} files at once. (Attempted to load ${
          files.length + incoming.length
        } files).`
      )
      return
    }

    const currentTotalBytes = files.reduce((acc, f) => acc + (f.isValid ? f.size : 0), 0)
    const incomingBytes = incoming.reduce((acc, f) => acc + f.size, 0)
    if (currentTotalBytes + incomingBytes > MERGER_CONFIG.MAX_TOTAL_BYTES) {
      setGlobalError(
        `Total batch size exceeds the ${MERGER_CONFIG.MAX_TOTAL_MB} MB limit.`
      )
      return
    }

    const newItems: MergerFileItem[] = []

    for (const file of incoming) {
      // Check duplicate
      const isDuplicate = files.some(
        (f) =>
          f.name === file.name &&
          f.size === file.size &&
          f.lastModified === file.lastModified
      )

      const validation = await validatePdfDocument(
        file,
        MERGER_CONFIG.MAX_FILE_BYTES,
        MERGER_CONFIG.MAX_FILE_MB
      )

      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

      const item: MergerFileItem = {
        id,
        file,
        name: file.name,
        size: file.size,
        pageCount: validation.pageCount,
        thumbnailUrl: null,
        isValid: validation.isValid,
        error: validation.error,
        lastModified: file.lastModified,
        isDuplicate,
      }

      newItems.push(item)
    }

    const updated = [...files, ...newItems]
    setFiles(updated)
    setWorkspaceState("selected")
    setAriaAnnouncement(`Added ${newItems.length} file(s). Total: ${updated.length} file(s).`)

    // Load thumbnails asynchronously
    for (const item of newItems) {
      if (item.isValid) {
        generatePage1Thumbnail(item.file, 160).then((thumb) => {
          if (thumb) {
            setFiles((prev) =>
              prev.map((f) => (f.id === item.id ? { ...f, thumbnailUrl: thumb } : f))
            )
          }
        })
      }
    }
  }

  // Remove single file
  const handleRemoveFile = (id: string) => {
    const item = files.find((f) => f.id === id)
    const updated = files.filter((f) => f.id !== id)
    setFiles(updated)
    setAriaAnnouncement(`Removed ${item?.name || "file"}. ${updated.length} remaining.`)
    if (updated.length === 0) {
      setWorkspaceState("empty")
      setGlobalError(null)
    }
  }

  // Clear all
  const handleClearAll = () => {
    setFiles([])
    setMergeResult(null)
    setGlobalError(null)
    setWorkspaceState("empty")
    setAriaAnnouncement("All files cleared.")
  }

  // Sort Name A–Z
  const handleSortAZ = () => {
    const sorted = [...files].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
    )
    setFiles(sorted)
    setAriaAnnouncement("Sorted files Name A to Z.")
  }

  // Sort Name Z–A
  const handleSortZA = () => {
    const sorted = [...files].sort((a, b) =>
      b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: "base" })
    )
    setFiles(sorted)
    setAriaAnnouncement("Sorted files Name Z to A.")
  }

  // Start merge
  const handleStartMerge = async () => {
    const validItems = files.filter((f) => f.isValid)
    if (validItems.length < MERGER_CONFIG.MIN_FILES) {
      setGlobalError(
        `Please add at least ${MERGER_CONFIG.MIN_FILES} valid PDF files to merge.`
      )
      return
    }

    setGlobalError(null)
    setWorkspaceState("processing")
    setProgress({
      currentFile: 1,
      totalFiles: validItems.length,
      percent: 5,
      statusText: `Preparing to merge ${validItems.length} files...`,
    })

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const res = await mergePdfDocuments(
        validItems.map((item) => item.file),
        {
          signal: controller.signal,
          onProgress: (p) => setProgress(p),
        }
      )
      setMergeResult(res)
      setWorkspaceState("result")
      setAriaAnnouncement("Merge complete! Your combined document is ready to download.")
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setWorkspaceState("selected")
        setAriaAnnouncement("Merge cancelled. Files and order preserved.")
      } else {
        console.error("Merge error:", err)
        setGlobalError(err?.message || "Something went wrong while merging. Please try again.")
        setWorkspaceState("error")
      }
    } finally {
      abortControllerRef.current = null
    }
  }

  // Cancel merge
  const handleCancelMerge = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
  }

  // Edit file order (from result screen)
  const handleEditFileOrder = () => {
    setMergeResult(null)
    setWorkspaceState("selected")
    setAriaAnnouncement("Returned to file list. Reorder or add more files.")
  }

  // Drag over the whole populated workspace
  const handleWorkspaceDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current += 1
    if (workspaceState === "selected" && e.dataTransfer.items?.length) {
      setIsWorkspaceDragOver(true)
    }
  }

  const handleWorkspaceDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleWorkspaceDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current -= 1
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0
      setIsWorkspaceDragOver(false)
    }
  }

  const handleWorkspaceDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current = 0
    setIsWorkspaceDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files)
    }
  }

  const validFiles = files.filter((f) => f.isValid)
  const totalValidPages = validFiles.reduce((acc, f) => acc + f.pageCount, 0)
  const canMerge = validFiles.length >= MERGER_CONFIG.MIN_FILES && workspaceState !== "processing"
  const firstThumb = validFiles.find((f) => f.thumbnailUrl)?.thumbnailUrl || null

  return (
    <section className="merger-workspace-section" aria-label="PDF Merger Workspace">
      <div className="page-shell">
        <div
          className={`merger-workspace-card ${isWorkspaceDragOver ? "is-dragover" : ""}`}
          onDragEnter={handleWorkspaceDragEnter}
          onDragOver={handleWorkspaceDragOver}
          onDragLeave={handleWorkspaceDragLeave}
          onDrop={handleWorkspaceDrop}
        >
          {/* Hidden File Picker Input */}
          <input
            ref={hiddenFileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) {
                handleAddFiles(e.target.files)
                e.target.value = ""
              }
            }}
            tabIndex={-1}
          />

          {/* Persistent Workspace Card Header */}
          <div className="merger-workspace-header">
            <h2 className="merger-workspace-title">Bring Your PDFs Together</h2>
            <p className="merger-workspace-sub">
              Upload multiple PDF files and arrange them in your preferred order.
            </p>
          </div>

          {/* Screen Reader Live Region */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {ariaAnnouncement}
          </div>

          {/* Global Error Banner */}
          {globalError && (
            <div className="merger-workspace-error-banner" role="alert">
              <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{globalError}</span>
              <button
                type="button"
                className="merger-error-banner-close"
                onClick={() => setGlobalError(null)}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          {/* ================================================================
              STATE 1: EMPTY (DROPZONE)
              ================================================================ */}
          {workspaceState === "empty" && (
            <MergerDropzone onFilesSelected={handleAddFiles} />
          )}

          {/* ================================================================
              STATE 2: FILES SELECTED & GRID
              ================================================================ */}
          {workspaceState === "selected" && (
            <div className="merger-selected-container">
              {/* Summary Row */}
              <div className="merger-summary-row">
                <div className="merger-summary-left">
                  <span className="merger-summary-count">
                    {validFiles.length} {validFiles.length === 1 ? "File" : "Files"} · {totalValidPages} {totalValidPages === 1 ? "Page" : "Pages"}
                  </span>
                </div>

                <div className="merger-summary-right">
                  <button
                    type="button"
                    className="merger-btn-add-more"
                    onClick={() => hiddenFileInputRef.current?.click()}
                  >
                    + Add More Files
                  </button>

                  <SortMenu
                    onSortAZ={handleSortAZ}
                    onSortZA={handleSortZA}
                    disabled={files.length < 2}
                  />

                  <button
                    type="button"
                    className="merger-btn-clear-all"
                    onClick={handleClearAll}
                  >
                    Clear all
                  </button>
                </div>
              </div>

              {/* 4-Column Responsive File Cards Grid */}
              <FileGrid
                files={files}
                onReorder={setFiles}
                onRemove={handleRemoveFile}
                onAnnounce={setAriaAnnouncement}
              />

              {/* Bottom Merge Action Area */}
              <div className="merger-action-area">
                <button
                  type="button"
                  className="button merger-btn-merge"
                  disabled={!canMerge}
                  onClick={handleStartMerge}
                >
                  <span>Merge PDFs</span>
                </button>

                <p className="merger-order-hint">
                  {validFiles.length < MERGER_CONFIG.MIN_FILES
                    ? "Add at least two PDF files to merge."
                    : "Files will be combined in the order shown above."}
                </p>
              </div>
            </div>
          )}

          {/* ================================================================
              STATE 3: PROCESSING
              ================================================================ */}
          {workspaceState === "processing" && (
            <MergerProgress
              progress={progress}
              onCancel={handleCancelMerge}
            />
          )}

          {/* ================================================================
              STATE 4: SUCCESS RESULT
              ================================================================ */}
          {workspaceState === "result" && mergeResult && (
            <MergerResult
              result={mergeResult}
              firstThumbnailUrl={firstThumb}
              onEditFileOrder={handleEditFileOrder}
              onStartOver={handleClearAll}
            />
          )}

          {/* ================================================================
              STATE 5: FAILURE / ERROR
              ================================================================ */}
          {workspaceState === "error" && (
            <div className="merger-error-card" role="alert">
              <div className="merger-error-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="currentColor" width="28" height="28">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              <h3 className="merger-error-title">Unable to Complete Merge</h3>
              <p className="merger-error-desc">{globalError || "An unexpected error occurred during merging."}</p>

              <div className="merger-error-actions">
                <button
                  type="button"
                  className="button merger-btn-retry"
                  onClick={handleStartMerge}
                >
                  <span>Try again</span>
                </button>
                <button
                  type="button"
                  className="merger-btn-choose-diff"
                  onClick={handleClearAll}
                >
                  Choose different files
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
