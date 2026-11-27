import React, { useEffect, useRef, useState } from "react"
import { PdfToImageDropzone } from "./PdfToImageDropzone"
import { FileSummaryCard } from "./FileSummaryCard"
import { ConversionSettings } from "./ConversionSettings"
import { PageThumbnailGrid } from "./PageThumbnailGrid"
import { ConversionSummary } from "./ConversionSummary"
import { ConversionProgress } from "./ConversionProgress"
import { ConversionResult } from "./ConversionResult"
import {
  ImageFormat,
  ImageQuality,
  ImageDpi,
  MAX_FILE_BYTES,
  MAX_FILE_SIZE_MB,
  MAX_PAGES_PER_FILE,
} from "../../../src/lib/pdf/pdf-to-image-config"
import {
  convertPdfToImages,
  sanitizeImageBaseName,
  ConvertResult,
} from "../../../src/lib/pdf/pdf-to-image"
import { createZipArchive } from "../../../src/lib/pdf/zip"
import { parseExtractRanges, formatCompactPageRanges } from "../../../src/lib/pdf/page-ranges"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"
import { getPdfJs } from "../../../src/services/thumbnailService"

export type PdfToImageWorkspaceState =
  | "empty"
  | "loading"
  | "ready"
  | "processing"
  | "result"
  | "error"

interface PdfToImageWorkspaceProps {
  onRegisterSelectTrigger?: (trigger: () => void) => void
}

export function PdfToImageWorkspace({ onRegisterSelectTrigger }: PdfToImageWorkspaceProps) {
  const [workspaceState, setWorkspaceState] = useState<PdfToImageWorkspaceState>("empty")
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState<number>(0)
  const [firstPageDimensions, setFirstPageDimensions] = useState<{ width: number; height: number } | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [runError, setRunError] = useState<string | null>(null)

  // Settings State
  const [format, setFormat] = useState<ImageFormat>("jpg")
  const [pageSelectionMode, setPageSelectionMode] = useState<"all" | "selected">("all")
  const [selectedPages, setSelectedPages] = useState<number[]>([])
  const [pageRangeInput, setPageRangeInput] = useState<string>("")
  const [pageRangeError, setPageRangeError] = useState<string | null>(null)
  const [pageRangeWarnings, setPageRangeWarnings] = useState<string[]>([])
  const [quality, setQuality] = useState<ImageQuality>("high")
  const [dpi, setDpi] = useState<ImageDpi>(150)

  // Processing State
  const [progressTitle, setProgressTitle] = useState<string>("")
  const [progressStatus, setProgressStatus] = useState<string>("")
  const [progressPercent, setProgressPercent] = useState<number>(0)
  const [isIndeterminate, setIsIndeterminate] = useState<boolean>(false)

  // Result State
  const [convertResult, setConvertResult] = useState<ConvertResult | null>(null)
  const [zipBlob, setZipBlob] = useState<Blob | null>(null)
  const [zipName, setZipName] = useState<string>("")

  // Refs
  const fileBytesRef = useRef<Uint8Array | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const rendererRef = useRef<PdfPageRenderService>(new PdfPageRenderService())
  const filePickerInputRef = useRef<HTMLInputElement>(null)
  const isTypingRangeRef = useRef(false)

  const cleanupResults = () => {
    setConvertResult(null)
    setZipBlob(null)
  }

  const fullReset = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    rendererRef.current.destroy()
    fileBytesRef.current = null

    setFile(null)
    setPageCount(0)
    setFirstPageDimensions(null)
    setFileError(null)
    setRunError(null)
    setPageSelectionMode("all")
    setSelectedPages([])
    setPageRangeInput("")
    setPageRangeError(null)
    setPageRangeWarnings([])
    cleanupResults()
    setWorkspaceState("empty")
  }

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      rendererRef.current.destroy()
    }
  }, [])

  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        if (filePickerInputRef.current) {
          filePickerInputRef.current.click()
        }
      })
    }
  }, [onRegisterSelectTrigger])

  // Sync selectedPages to pageRangeInput when not actively typing
  useEffect(() => {
    if (!isTypingRangeRef.current && pageSelectionMode === "selected") {
      setPageRangeInput(formatCompactPageRanges(selectedPages))
    }
  }, [selectedPages, pageSelectionMode])

  const handleFileSelected = async (selectedFile: File) => {
    cleanupResults()
    rendererRef.current.destroy()
    fileBytesRef.current = null
    setFileError(null)
    setRunError(null)
    setWorkspaceState("loading")

    if (selectedFile.size === 0) {
      setFile(null)
      setPageCount(0)
      setFileError(`'${selectedFile.name}' is empty (0 bytes).`)
      setWorkspaceState("error")
      return
    }

    if (selectedFile.size > MAX_FILE_BYTES) {
      setFile(null)
      setPageCount(0)
      setFileError(
        `'${selectedFile.name}' exceeds the maximum limit of ${MAX_FILE_SIZE_MB} MB.`
      )
      setWorkspaceState("error")
      return
    }

    // Check %PDF- magic bytes
    try {
      const headerBuffer = await selectedFile.slice(0, 5).arrayBuffer()
      const headerBytes = new Uint8Array(headerBuffer)
      const magic = String.fromCharCode(...headerBytes)
      if (magic !== "%PDF-") {
        setFile(null)
        setPageCount(0)
        setFileError(`'${selectedFile.name}' is not a valid PDF document (missing %PDF- header).`)
        setWorkspaceState("error")
        return
      }
    } catch {
      setFile(null)
      setPageCount(0)
      setFileError(`Could not read header bytes of '${selectedFile.name}'.`)
      setWorkspaceState("error")
      return
    }

    // Validate and inspect with pdf.js directly (per Section 8.2)
    try {
      const buffer = await selectedFile.arrayBuffer()
      const bytes = new Uint8Array(buffer)
      fileBytesRef.current = bytes

      const pdfjs = await getPdfJs()
      const loadingTask = pdfjs.getDocument({
        data: bytes.slice(),
        useSystemFonts: true,
      })

      const pdfDoc = await loadingTask.promise
      const numPages = pdfDoc.numPages

      if (numPages === 0) {
        setFile(null)
        setPageCount(0)
        setFileError(`'${selectedFile.name}' contains no pages.`)
        setWorkspaceState("error")
        return
      }

      if (numPages > MAX_PAGES_PER_FILE) {
        setFile(null)
        setPageCount(0)
        setFileError(
          `'${selectedFile.name}' has ${numPages.toLocaleString()} pages, exceeding the maximum limit of ${MAX_PAGES_PER_FILE.toLocaleString()} pages.`
        )
        setWorkspaceState("error")
        return
      }

      // Get page 1 dimensions
      const p1 = await pdfDoc.getPage(1)
      const vp1 = p1.getViewport({ scale: 1.0 })
      setFirstPageDimensions({ width: vp1.width, height: vp1.height })

      // Init thumbnail renderer
      await rendererRef.current.loadDocument(bytes)

      setFile(selectedFile)
      setPageCount(numPages)
      setPageSelectionMode("all")
      setSelectedPages([])
      setPageRangeInput("")
      setPageRangeError(null)
      setPageRangeWarnings([])
      setWorkspaceState("ready")
    } catch (err: any) {
      setFile(null)
      setPageCount(0)
      if (err?.name === "PasswordException") {
        setFileError(
          "This PDF is password-protected and can't be converted. Remove its password and try again."
        )
      } else {
        setFileError(`'${selectedFile.name}' is corrupted or cannot be read.`)
      }
      setWorkspaceState("error")
    }
  }

  // Range input typing
  const handleRangeInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    isTypingRangeRef.current = true
    setPageRangeInput(val)

    if (!val.trim()) {
      setPageRangeError(null)
      setPageRangeWarnings([])
      setSelectedPages([])
      return
    }

    const res = parseExtractRanges(val, pageCount)
    if (res.error) {
      setPageRangeError(res.error)
      setPageRangeWarnings([])
    } else {
      setPageRangeError(null)
      setPageRangeWarnings(res.warnings)
      setSelectedPages(res.pages)
    }
  }

  const handleRangeInputBlur = () => {
    isTypingRangeRef.current = false
    if (!pageRangeError && selectedPages.length > 0) {
      setPageRangeInput(formatCompactPageRanges(selectedPages))
    }
  }

  // Thumbnail click
  const handleToggleThumbnail = (pageNum: number) => {
    isTypingRangeRef.current = false
    if (pageSelectionMode === "all") {
      setPageSelectionMode("selected")
      setSelectedPages([pageNum])
      setPageRangeInput(String(pageNum))
      setPageRangeError(null)
      setPageRangeWarnings([])
      return
    }

    const set = new Set(selectedPages)
    if (set.has(pageNum)) {
      set.delete(pageNum)
    } else {
      set.add(pageNum)
    }
    const updated = Array.from(set).sort((a, b) => a - b)
    setSelectedPages(updated)
    setPageRangeInput(formatCompactPageRanges(updated))
    setPageRangeError(null)
    setPageRangeWarnings([])
  }

  const handleSelectAll = () => {
    isTypingRangeRef.current = false
    setPageSelectionMode("selected")
    const all = Array.from({ length: pageCount }, (_, i) => i + 1)
    setSelectedPages(all)
    setPageRangeInput(formatCompactPageRanges(all))
    setPageRangeError(null)
    setPageRangeWarnings([])
  }

  const handleClearSelection = () => {
    isTypingRangeRef.current = false
    setPageSelectionMode("selected")
    setSelectedPages([])
    setPageRangeInput("")
    setPageRangeError(null)
    setPageRangeWarnings([])
  }

  // Conversion trigger
  const handleStartConversion = async () => {
    if (!fileBytesRef.current || !file) return

    const targetPages =
      pageSelectionMode === "all"
        ? Array.from({ length: pageCount }, (_, i) => i + 1)
        : selectedPages

    if (targetPages.length === 0) return

    cleanupResults()
    setWorkspaceState("processing")
    setProgressTitle("Converting your PDF…")
    setProgressStatus(`Converting page 1 of ${targetPages.length}`)
    setProgressPercent(0)
    setIsIndeterminate(false)

    const ac = new AbortController()
    abortControllerRef.current = ac

    try {
      const base = sanitizeImageBaseName(file.name)

      const result = await convertPdfToImages(fileBytesRef.current, {
        pages: targetPages,
        format,
        quality,
        dpi,
        signal: ac.signal,
        baseName: base,
        totalPdfPages: pageCount,
        onProgress: (prog) => {
          setProgressStatus(prog.statusText)
          setProgressPercent(prog.percent)
        },
      })

      // Build ZIP archive
      setProgressTitle("Preparing ZIP…")
      setProgressStatus("Packaging images into ZIP archive…")
      setIsIndeterminate(true)

      const zipFiles = result.images.map((img) => ({
        name: img.fileName,
        data: new Uint8Array(), // Will populate with arrayBuffer
      }))

      // Convert image blobs to Uint8Array for ZIP
      const zipDataInputs = await Promise.all(
        result.images.map(async (img) => {
          const arr = await img.blob.arrayBuffer()
          return {
            name: img.fileName,
            data: new Uint8Array(arr),
          }
        })
      )

      const zip = createZipArchive(zipDataInputs)
      const zipArchiveName = `${base}-images.zip`

      setConvertResult(result)
      setZipBlob(zip)
      setZipName(zipArchiveName)
      setWorkspaceState("result")
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setWorkspaceState("ready")
      } else {
        setRunError(err?.message || "An unexpected error occurred during conversion.")
        setWorkspaceState("ready")
      }
    } finally {
      abortControllerRef.current = null
    }
  }

  const handleCancelConversion = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setWorkspaceState("ready")
  }

  return (
    <section className="pdftoimage-workspace-section" aria-label="PDF to Image Workspace">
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

        <div className="pdftoimage-workspace-card">
          {/* STATE 1: Empty or File-level error */}
          {(workspaceState === "empty" || workspaceState === "error") && (
            <PdfToImageDropzone
              onFileSelected={handleFileSelected}
              error={fileError}
            />
          )}

          {/* STATE 2: Loading PDF */}
          {workspaceState === "loading" && (
            <div className="pdftoimage-loading-view" role="status" aria-live="polite">
              <div className="pdftoimage-spinner" aria-hidden="true" />
              <p className="pdftoimage-loading-text">Reading your PDF…</p>
            </div>
          )}

          {/* STATE 3: Ready, Processing, or Result with loaded file */}
          {(workspaceState === "ready" ||
            workspaceState === "processing" ||
            workspaceState === "result") &&
            file && (
              <div
                className="pdftoimage-workspace-content"
                inert={workspaceState === "processing" ? true : undefined}
              >
                {/* File summary card */}
                <FileSummaryCard
                  file={file}
                  pageCount={pageCount}
                  renderer={rendererRef.current}
                  onReplace={() => filePickerInputRef.current?.click()}
                  onRemove={fullReset}
                  disabled={workspaceState === "processing"}
                />

                {runError && (
                  <div className="pdftoimage-run-error-banner" role="alert">
                    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="#DC2626" strokeWidth="2" aria-hidden="true">
                      <circle cx="10" cy="10" r="8" />
                      <path d="M10 6v5M10 14h.01" strokeLinecap="round" />
                    </svg>
                    <span>{runError}</span>
                    <button
                      type="button"
                      className="pdftoimage-text-btn"
                      onClick={() => setRunError(null)}
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {/* Main 2-column configuration area */}
                <div className="pdftoimage-columns-grid">
                  {/* Left Column: Settings (~38%) */}
                  <div className="pdftoimage-left-col">
                    <ConversionSettings
                      format={format}
                      onFormatChange={setFormat}
                      pageSelectionMode={pageSelectionMode}
                      onPageSelectionModeChange={setPageSelectionMode}
                      pageRangeInput={pageRangeInput}
                      onPageRangeInputChange={handleRangeInputChange}
                      onPageRangeInputBlur={handleRangeInputBlur}
                      pageRangeError={pageRangeError}
                      pageRangeWarnings={pageRangeWarnings}
                      quality={quality}
                      onQualityChange={setQuality}
                      dpi={dpi}
                      onDpiChange={setDpi}
                      disabled={workspaceState === "processing"}
                    />
                  </div>

                  {/* Right Column: Previews Grid (~62%) */}
                  <div className="pdftoimage-right-col">
                    <div className="pdftoimage-previews-header">
                      <h3 className="pdftoimage-previews-eyebrow">PDF PAGE PREVIEWS</h3>
                      <div className="pdftoimage-previews-actions">
                        <span className="pdftoimage-previews-count" aria-live="polite">
                          {pageSelectionMode === "all"
                            ? `All ${pageCount} pages`
                            : `${selectedPages.length} ${selectedPages.length === 1 ? "page" : "pages"} selected`}
                        </span>
                        <span className="pdftoimage-btn-dot">·</span>
                        <button
                          type="button"
                          className="pdftoimage-text-btn"
                          onClick={handleSelectAll}
                          disabled={workspaceState === "processing"}
                        >
                          Select all
                        </button>
                        <span className="pdftoimage-btn-dot">·</span>
                        <button
                          type="button"
                          className="pdftoimage-text-btn"
                          onClick={handleClearSelection}
                          disabled={workspaceState === "processing"}
                        >
                          Clear selection
                        </button>
                      </div>
                    </div>

                    <div className="pdftoimage-previews-grid-container">
                      <PageThumbnailGrid
                        pageCount={pageCount}
                        selectionMode={pageSelectionMode}
                        selectedPages={selectedPages}
                        renderer={rendererRef.current}
                        onTogglePage={handleToggleThumbnail}
                      />
                    </div>
                  </div>
                </div>

                {/* Live Summary & Convert Button */}
                <ConversionSummary
                  format={format}
                  pageSelectionMode={pageSelectionMode}
                  selectedCount={selectedPages.length}
                  totalPdfPages={pageCount}
                  quality={quality}
                  dpi={dpi}
                  firstPageDimensions={firstPageDimensions}
                  onConvert={handleStartConversion}
                  disabled={workspaceState === "processing"}
                  isProcessing={workspaceState === "processing"}
                  hasError={!!pageRangeError}
                />
              </div>
            )}
        </div>

        {/* PROCESSING STATE: Below Workspace Card */}
        {workspaceState === "processing" && (
          <div className="pdftoimage-processing-wrapper">
            <ConversionProgress
              title={progressTitle}
              statusText={progressStatus}
              percent={progressPercent}
              isIndeterminate={isIndeterminate}
              onCancel={handleCancelConversion}
            />
          </div>
        )}

        {/* RESULT STATE: Below Workspace Card */}
        {workspaceState === "result" && convertResult && file && (
          <div className="pdftoimage-result-wrapper">
            <ConversionResult
              images={convertResult.images}
              originalFileName={file.name}
              format={format}
              quality={quality}
              dpi={dpi}
              totalBytes={convertResult.totalBytes}
              downscaledPages={convertResult.downscaledPages}
              zipBlob={zipBlob}
              zipName={zipName}
              onChangeSettings={() => setWorkspaceState("ready")}
              onReset={fullReset}
            />
          </div>
        )}
      </div>
    </section>
  )
}
