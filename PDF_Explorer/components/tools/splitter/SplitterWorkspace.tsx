import { useEffect, useRef, useState, useId } from "react"
import { PDFDocument } from "pdf-lib"
import { SplitterDropzone } from "./SplitterDropzone"
import { ExtractPanel } from "./ExtractPanel"
import { SplitPanel, PlannedSplitGroup } from "./SplitPanel"
import { SplitterProgress } from "./SplitterProgress"
import { SplitterResult } from "./SplitterResult"
import { validateSplitterPdf } from "../../../src/lib/pdf/validate-splitter-pdf"
import { extractPages, splitDocument, ExtractResult, SplitResult, SplitProgress } from "../../../src/lib/pdf/split"
import { createZipArchive } from "../../../src/lib/pdf/zip"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"
import { formatBytes, sanitizeFilename } from "../../../src/utils/format"

export type SplitterWorkspaceState =
  | "empty"
  | "loading"
  | "ready"
  | "processing"
  | "result"
  | "error"

interface SplitterWorkspaceProps {
  onRegisterSelectTrigger?: (trigger: () => void) => void
}

export function SplitterWorkspace({ onRegisterSelectTrigger }: SplitterWorkspaceProps) {
  const [workspaceState, setWorkspaceState] = useState<SplitterWorkspaceState>("empty")
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState<number>(0)
  const [fileError, setFileError] = useState<string | null>(null)
  const [runError, setRunError] = useState<string | null>(null)

  // Two modes: Extract vs Split
  const [activeMode, setActiveMode] = useState<"extract" | "split">("extract")
  const [selectedPages, setSelectedPages] = useState<number[]>([])

  // Progress state
  const [progressTitle, setProgressTitle] = useState<string>("")
  const [progressStatus, setProgressStatus] = useState<string>("")
  const [progressPercent, setProgressPercent] = useState<number>(0)
  const [isIndeterminate, setIsIndeterminate] = useState<boolean>(false)

  // Result state
  const [resultType, setResultType] = useState<"extract" | "split">("extract")
  const [extractResult, setExtractResult] = useState<ExtractResult | null>(null)
  const [splitResult, setSplitResult] = useState<SplitResult | null>(null)
  const [zipBlob, setZipBlob] = useState<Blob | null>(null)
  const [zipName, setZipName] = useState<string>("")

  // Refs
  const pdfDocRef = useRef<PDFDocument | null>(null)
  const fileBytesRef = useRef<Uint8Array | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const rendererRef = useRef<PdfPageRenderService>(new PdfPageRenderService())
  const filePickerInputRef = useRef<HTMLInputElement>(null)

  const extractTabId = useId()
  const splitTabId = useId()
  const extractPanelId = useId()
  const splitPanelId = useId()

  const cleanupResults = () => {
    setExtractResult(null)
    setSplitResult(null)
    setZipBlob(null)
  }

  const fullReset = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    rendererRef.current.destroy()
    pdfDocRef.current = null
    fileBytesRef.current = null

    setFile(null)
    setPageCount(0)
    setFileError(null)
    setRunError(null)
    setSelectedPages([])
    cleanupResults()
    setWorkspaceState("empty")
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      rendererRef.current.destroy()
    }
  }, [])

  // Expose file selection trigger
  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        if (filePickerInputRef.current) {
          filePickerInputRef.current.click()
        }
      })
    }
  }, [onRegisterSelectTrigger])

  const handleFileSelected = async (selectedFile: File) => {
    // Revoke previous resources
    cleanupResults()
    rendererRef.current.destroy()
    pdfDocRef.current = null
    fileBytesRef.current = null
    setFileError(null)
    setRunError(null)
    setWorkspaceState("loading")

    const validation = await validateSplitterPdf(selectedFile)
    if (!validation.isValid) {
      setFile(null)
      setPageCount(0)
      setFileError(validation.error || "Invalid PDF file.")
      setWorkspaceState("error")
      return
    }

    try {
      const buffer = await selectedFile.arrayBuffer()
      const bytes = new Uint8Array(buffer)
      fileBytesRef.current = bytes

      // Load with pdf-lib once
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true })
      pdfDocRef.current = doc

      // Initialize renderer with pdf.js
      await rendererRef.current.loadDocument(bytes)

      setFile(selectedFile)
      setPageCount(validation.pageCount)
      // Default selection for extract: all pages or empty? Section 8.5 shows canonical input initially empty or matching
      setSelectedPages([])
      setWorkspaceState("ready")
    } catch (err: any) {
      setFile(null)
      setPageCount(0)
      setFileError(`Could not read '${selectedFile.name}'. The file may be damaged.`)
      setWorkspaceState("error")
    }
  }

  const handleReplaceFile = () => {
    if (filePickerInputRef.current) {
      filePickerInputRef.current.click()
    }
  }

  const getCleanBaseName = () => {
    if (!file) return "document"
    const nameWithoutExt = file.name.replace(/\.pdf$/i, "")
    return sanitizeFilename(nameWithoutExt) || "document"
  }

  const handleExtract = async () => {
    if (!pdfDocRef.current || selectedPages.length === 0 || !file) return

    cleanupResults()
    setWorkspaceState("processing")
    setProgressTitle("Extracting pages…")
    setProgressStatus("Preparing extracted document…")
    setIsIndeterminate(true)

    const ac = new AbortController()
    abortControllerRef.current = ac

    try {
      const baseName = getCleanBaseName()
      const outputName = `${baseName}_extracted-pages.pdf`

      const result = await extractPages(pdfDocRef.current, selectedPages, outputName, {
        signal: ac.signal,
      })

      setExtractResult(result)
      setResultType("extract")
      setWorkspaceState("result")
    } catch (err: any) {
      if (err.name === "AbortError") {
        setWorkspaceState("ready")
      } else {
        setRunError(err.message || "An unexpected error occurred while extracting pages.")
        setWorkspaceState("ready")
      }
    } finally {
      abortControllerRef.current = null
    }
  }

  const handleSplit = async (groups: PlannedSplitGroup[]) => {
    if (!pdfDocRef.current || groups.length === 0 || !file) return

    cleanupResults()
    setWorkspaceState("processing")
    setProgressTitle("Splitting PDF…")
    setProgressStatus(`Creating file 1 of ${groups.length}`)
    setProgressPercent(0)
    setIsIndeterminate(false)

    const ac = new AbortController()
    abortControllerRef.current = ac

    try {
      const result = await splitDocument(pdfDocRef.current, groups, {
        signal: ac.signal,
        onProgress: (prog: SplitProgress) => {
          setProgressStatus(prog.statusText)
          setProgressPercent(prog.percent)
        },
      })

      // Prepare ZIP archive right after last PDF
      setProgressTitle("Preparing ZIP…")
      setProgressStatus("Packaging files into ZIP archive…")
      setIsIndeterminate(true)

      const baseName = getCleanBaseName()
      const zipArchiveName = `${baseName}_split.zip`
      const zipFiles = result.files.map((f: any) => ({
        name: f.name,
        data: f.bytes,
      }))

      const zip = createZipArchive(zipFiles)

      setSplitResult(result)
      setZipBlob(zip)
      setZipName(zipArchiveName)
      setResultType("split")
      setWorkspaceState("result")
    } catch (err: any) {
      if (err.name === "AbortError") {
        setWorkspaceState("ready")
      } else {
        setRunError(err.message || "An unexpected error occurred while splitting the PDF.")
        setWorkspaceState("ready")
      }
    } finally {
      abortControllerRef.current = null
    }
  }

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setWorkspaceState("ready")
  }

  return (
    <section className="splitter-workspace-section" aria-label="PDF Splitter Workspace">
      <div className="page-shell">
        <input
          ref={filePickerInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const files = e.target.files
            if (files && files.length > 0) {
              handleFileSelected(files[0])
            }
            if (filePickerInputRef.current) {
              filePickerInputRef.current.value = ""
            }
          }}
        />

        <div className="splitter-workspace-card">
          {/* STATE 1: Empty or Error in upload */}
          {(workspaceState === "empty" || workspaceState === "error") && (
            <SplitterDropzone
              onFileSelected={handleFileSelected}
              error={fileError}
            />
          )}

          {/* STATE 2: Loading initial file */}
          {workspaceState === "loading" && (
            <div className="splitter-loading-view" role="status" aria-live="polite">
              <div className="splitter-spinner" aria-hidden="true" />
              <p className="splitter-loading-text">Reading your PDF…</p>
            </div>
          )}

          {/* STATE 3: Ready, Processing or Result */}
          {(workspaceState === "ready" ||
            workspaceState === "processing" ||
            workspaceState === "result") &&
            file && (
              <div className="splitter-workspace-content">
                {/* File info bar */}
                <div className="splitter-file-bar">
                  <div className="splitter-file-bar__left">
                    <div className="splitter-file-bar__icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C91F2B" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <div className="splitter-file-bar__info">
                      <span className="splitter-file-bar__name" title={file.name}>
                        {file.name}
                      </span>
                      <span className="splitter-file-bar__meta">
                        {formatBytes(file.size)} · {pageCount} {pageCount === 1 ? "page" : "pages"}
                      </span>
                    </div>
                  </div>

                  <div className="splitter-file-bar__actions">
                    <button
                      type="button"
                      className="splitter-file-bar__btn"
                      onClick={handleReplaceFile}
                      disabled={workspaceState === "processing"}
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      className="splitter-file-bar__btn is-danger"
                      onClick={fullReset}
                      disabled={workspaceState === "processing"}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {runError && (
                  <div className="splitter-run-error-banner" role="alert">
                    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="#DC2626" strokeWidth="2" aria-hidden="true">
                      <circle cx="10" cy="10" r="8" />
                      <path d="M10 6v5M10 14h.01" strokeLinecap="round" />
                    </svg>
                    <span>{runError}</span>
                    <button
                      type="button"
                      className="splitter-text-btn"
                      onClick={() => setRunError(null)}
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {/* Processing Overlay */}
                {workspaceState === "processing" && (
                  <SplitterProgress
                    title={progressTitle}
                    statusText={progressStatus}
                    percent={progressPercent}
                    isIndeterminate={isIndeterminate}
                    onCancel={handleCancel}
                  />
                )}

                {/* Result Card */}
                {workspaceState === "result" && (
                  <SplitterResult
                    type={resultType}
                    extractResult={extractResult}
                    splitResult={splitResult}
                    zipBlob={zipBlob}
                    zipName={zipName}
                    onEditSettings={() => setWorkspaceState("ready")}
                    onReset={fullReset}
                  />
                )}

                {/* Panels Area: Two modes tabs / panels */}
                <div
                  className="splitter-panels-area"
                  inert={workspaceState === "processing" ? true : undefined}
                >
                  {/* Mode Tablist (Segmented on mobile/tablet, headers on desktop) */}
                  <div className="splitter-mode-tabs" role="tablist" aria-label="Splitter modes">
                    <button
                      id={extractTabId}
                      role="tab"
                      type="button"
                      aria-selected={activeMode === "extract"}
                      aria-controls={extractPanelId}
                      className={`splitter-mode-tab ${activeMode === "extract" ? "is-active" : ""}`}
                      onClick={() => setActiveMode("extract")}
                    >
                      Extract Pages
                    </button>
                    <button
                      id={splitTabId}
                      role="tab"
                      type="button"
                      aria-selected={activeMode === "split"}
                      aria-controls={splitPanelId}
                      className={`splitter-mode-tab ${activeMode === "split" ? "is-active" : ""}`}
                      onClick={() => setActiveMode("split")}
                    >
                      Split into Multiple PDFs
                    </button>
                  </div>

                  <div className="splitter-panels-grid">
                    {/* Panel 1: Extract Pages */}
                    <div
                      id={extractPanelId}
                      role="tabpanel"
                      aria-labelledby={extractTabId}
                      className={`splitter-mode-panel splitter-mode-panel--extract ${activeMode === "extract" ? "is-active-panel" : "is-inactive-panel"}`}
                      onFocus={() => setActiveMode("extract")}
                      onClick={() => setActiveMode("extract")}
                    >
                      <ExtractPanel
                        pageCount={pageCount}
                        selectedPages={selectedPages}
                        onSelectionChange={setSelectedPages}
                        onExtract={handleExtract}
                        renderer={rendererRef.current}
                        isProcessing={workspaceState === "processing"}
                      />
                    </div>

                    {/* Panel 2: Split into Multiple PDFs */}
                    <div
                      id={splitPanelId}
                      role="tabpanel"
                      aria-labelledby={splitTabId}
                      className={`splitter-mode-panel splitter-mode-panel--split ${activeMode === "split" ? "is-active-panel" : "is-inactive-panel"}`}
                      onFocus={() => setActiveMode("split")}
                      onClick={() => setActiveMode("split")}
                    >
                      <SplitPanel
                        pageCount={pageCount}
                        baseFileName={getCleanBaseName()}
                        onSplit={handleSplit}
                        renderer={rendererRef.current}
                        isProcessing={workspaceState === "processing"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
    </section>
  )
}
