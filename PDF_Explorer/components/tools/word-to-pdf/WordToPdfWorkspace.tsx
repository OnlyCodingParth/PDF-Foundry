import { useEffect, useRef, useState, useTransition } from "react"
import {
  PageSizeOption,
  PageOrientationOption,
  QualityOption,
  DEFAULT_PAGE_SIZE,
  DEFAULT_ORIENTATION,
  DEFAULT_QUALITY,
} from "../../../src/lib/pdf/word-to-pdf-config"
import { validateWordDocument } from "../../../src/lib/pdf/word-to-pdf-validate"
import {
  createIsolatedDocxIframe,
  renderDocxToIframe,
  RenderIframeContainer,
} from "../../../src/lib/pdf/word-to-pdf-render"
import {
  paginateDocument,
  PaginatedPage,
} from "../../../src/lib/pdf/word-to-pdf-paginate"
import {
  convertPagesToPdf,
  ConversionProgressUpdate,
} from "../../../src/lib/pdf/word-to-pdf"
import { sanitizeFilename } from "../../../src/utils/format"

import { WordDropzone } from "./WordDropzone"
import { ConversionSettings } from "./ConversionSettings"
import { DocumentPagePreview } from "./DocumentPagePreview"
import { ConversionProgress } from "./ConversionProgress"
import { WordToPdfResult } from "./WordToPdfResult"

type WorkspaceState = "empty" | "loading" | "ready" | "converting" | "result"

interface WordToPdfWorkspaceProps {
  onRegisterSelectTrigger?: (trigger: () => void) => void
}

export function WordToPdfWorkspace({ onRegisterSelectTrigger }: WordToPdfWorkspaceProps) {
  const [state, setState] = useState<WorkspaceState>("empty")
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isLegacyDoc, setIsLegacyDoc] = useState(false)
  const [legacyDocName, setLegacyDocName] = useState("")

  // Settings
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE)
  const [orientation, setOrientation] = useState<PageOrientationOption>(DEFAULT_ORIENTATION)
  const [quality, setQuality] = useState<QualityOption>(DEFAULT_QUALITY)

  // Pages & Pagination
  const [pages, setPages] = useState<PaginatedPage[]>([])
  const [isPaginating, setIsPaginating] = useState(false)
  const [warnings, setWarnings] = useState<string[]>([])

  // Progress
  const [progress, setProgress] = useState<ConversionProgressUpdate>({
    phase: "preparing",
    current: 0,
    total: 0,
    percentage: 0,
  })

  // Result
  const [resultBlob, setResultBlob] = useState<Blob | null>(null)
  const [resultPageCount, setResultPageCount] = useState<number>(0)
  const [outputFileName, setOutputFileName] = useState<string>("")

  // Refs
  const iframeContainerRef = useRef<RenderIframeContainer | null>(null)
  const rawBufferRef = useRef<ArrayBuffer | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const debounceTimerRef = useRef<number | null>(null)
  const fileInputHiddenRef = useRef<HTMLInputElement | null>(null)
  const [, startTransition] = useTransition()

  // Register trigger for Hero "Select Word Document" button
  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        fileInputHiddenRef.current?.click()
      })
    }
  }, [onRegisterSelectTrigger])

  // Cleanup iframe on unmount
  useEffect(() => {
    return () => {
      if (iframeContainerRef.current) {
        iframeContainerRef.current.cleanup()
        iframeContainerRef.current = null
      }
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  // Repagination helper
  const runPagination = (
    sizeOpt: PageSizeOption,
    orientOpt: PageOrientationOption
  ) => {
    if (!iframeContainerRef.current) return
    setIsPaginating(true)

    try {
      const container = iframeContainerRef.current.container
      const res = paginateDocument(container, sizeOpt, orientOpt)
      setPages(res.pages)
      if (res.warnings.length > 0) {
        setWarnings((prev) => Array.from(new Set([...prev, ...res.warnings])))
      }
    } catch (err) {
      console.error("Pagination error:", err)
      setError("An error occurred while formatting document pages.")
    } finally {
      setIsPaginating(false)
    }
  }

  // Handle settings changes with debounce
  const handlePageSizeChange = (newSize: PageSizeOption) => {
    setPageSize(newSize)
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = window.setTimeout(() => {
      runPagination(newSize, orientation)
    }, 200)
  }

  const handleOrientationChange = (newOrient: PageOrientationOption) => {
    setOrientation(newOrient)
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = window.setTimeout(() => {
      runPagination(pageSize, newOrient)
    }, 200)
  }

  const handleQualityChange = (newQuality: QualityOption) => {
    setQuality(newQuality)
  }

  // File selection & initial rendering
  const handleFileSelect = async (selectedFile: File) => {
    setError(null)
    setNotice(null)
    setIsLegacyDoc(false)
    setLegacyDocName("")
    setWarnings([])

    // Validate
    setState("loading")
    const validation = await validateWordDocument(selectedFile)

    if (!validation.valid) {
      setState("empty")
      setError(validation.error)
      if (validation.isLegacyDoc) {
        setIsLegacyDoc(true)
        setLegacyDocName(selectedFile.name)
      }
      return
    }

    // Set file state
    setFile(selectedFile)
    rawBufferRef.current = validation.buffer

    const baseName = selectedFile.name.replace(/\.[^/.]+$/, "")
    setOutputFileName(`${sanitizeFilename(baseName)}-Converted.pdf`)

    if (validation.hasAdvancedElements) {
      setWarnings([
        "Some advanced elements (charts, text boxes, floating shapes) may look different from Word.",
      ])
    }

    // Prepare iframe and render
    try {
      if (iframeContainerRef.current) {
        iframeContainerRef.current.cleanup()
        iframeContainerRef.current = null
      }

      const iframeContainer = await createIsolatedDocxIframe()
      iframeContainerRef.current = iframeContainer

      await renderDocxToIframe(validation.buffer, iframeContainer.container)

      // Initial pagination
      const res = paginateDocument(iframeContainer.container, pageSize, orientation)
      setPages(res.pages)
      if (res.warnings.length > 0) {
        setWarnings((prev) => Array.from(new Set([...prev, ...res.warnings])))
      }

      setState("ready")
    } catch (err) {
      console.error("Docx render error:", err)
      setState("empty")
      setError("This document appears to be damaged and can't be read.")
    }
  }

  const handleReset = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    if (iframeContainerRef.current) {
      iframeContainerRef.current.cleanup()
      iframeContainerRef.current = null
    }
    rawBufferRef.current = null
    setFile(null)
    setPages([])
    setError(null)
    setNotice(null)
    setIsLegacyDoc(false)
    setResultBlob(null)
    setResultPageCount(0)
    setState("empty")
  }

  const handleReplace = () => {
    fileInputHiddenRef.current?.click()
  }

  const handleConvert = async () => {
    if (pages.length === 0 || !file) return

    setState("converting")
    const controller = new AbortController()
    abortControllerRef.current = controller

    const baseName = file.name.replace(/\.[^/.]+$/, "")

    try {
      const res = await convertPagesToPdf({
        pages,
        quality,
        baseFilename: baseName,
        signal: controller.signal,
        onProgress: (upd: ConversionProgressUpdate) => {
          startTransition(() => {
            setProgress(upd)
          })
        },
      })

      setResultBlob(res.pdfBlob)
      setResultPageCount(res.pageCount)
      if (res.warnings.length > 0) {
        setWarnings((prev) => Array.from(new Set([...prev, ...res.warnings])))
      }
      setState("result")
    } catch (err: any) {
      if (err.name === "AbortError") {
        setState("ready")
      } else {
        console.error("PDF conversion error:", err)
        setError(
          err.message?.includes("memory") || err.message?.includes("canvas")
            ? "Try Standard or High quality for very long documents."
            : "Conversion failed. Please try again."
        )
        setState("ready")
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
    setState("ready")
  }

  const handleEditSettings = () => {
    setState("ready")
  }

  // Summary strings
  const pageSizeLabel =
    pageSize === "original" ? "Original Size" : pageSize.toUpperCase()
  const orientLabel =
    orientation === "auto"
      ? "Auto Detect"
      : orientation === "portrait"
      ? "Portrait"
      : "Landscape"
  const qualityLabel =
    quality === "standard"
      ? "Standard quality"
      : quality === "high"
      ? "High quality"
      : "Best quality"

  const summaryText = `${pageSizeLabel} · ${orientLabel} · ${qualityLabel} · ${pages.length} ${
    pages.length === 1 ? "page" : "pages"
  }`

  const convertSummaryLine = file
    ? `${file.name} → PDF · ${pageSizeLabel} · ${orientLabel} · ${qualityLabel} · ${pages.length} ${
        pages.length === 1 ? "page" : "pages"
      }`
    : ""

  return (
    <section className="wordtopdf-workspace-section" aria-label="Word to PDF Workspace">
      <div className="page-shell">
        <div className="wordtopdf-workspace-card">
          {/* Hidden file input for hero and replace button triggers */}
          <input
            ref={fileInputHiddenRef}
            type="file"
            accept=".docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFileSelect(f)
              e.target.value = ""
            }}
            className="sr-only"
            id="wordtopdf-hidden-picker"
          />

          {/* 1. Empty / Upload State */}
          {(state === "empty" || state === "loading") && (
            <WordDropzone
              onFileSelect={handleFileSelect}
              error={error}
              notice={notice}
              isLegacyDoc={isLegacyDoc}
              legacyDocName={legacyDocName}
              onClearError={() => {
                setError(null)
                setIsLegacyDoc(false)
              }}
              disabled={state === "loading"}
            />
          )}

          {/* 2. Ready & Converting States */}
          {(state === "ready" || state === "converting") && file && (
            <div className="wordtopdf-workspace-content">
              {/* Two columns: Settings on left, Preview on right */}
              <div className="wordtopdf-workspace-grid">
                <ConversionSettings
                  pageSize={pageSize}
                  orientation={orientation}
                  quality={quality}
                  onPageSizeChange={handlePageSizeChange}
                  onOrientationChange={handleOrientationChange}
                  onQualityChange={handleQualityChange}
                  disabled={state === "converting" || isPaginating}
                />

                <DocumentPagePreview
                  pages={pages}
                  file={file}
                  summaryText={summaryText}
                  isPaginating={isPaginating}
                  onReplace={handleReplace}
                  onRemove={handleReset}
                  disabled={state === "converting" || isPaginating}
                />
              </div>

              {/* Action Area: Convert or Processing */}
              <div className="wordtopdf-action-area">
                {state === "converting" ? (
                  <ConversionProgress
                    phase={progress.phase}
                    current={progress.current}
                    total={progress.total}
                    percentage={progress.percentage}
                    onCancel={handleCancel}
                  />
                ) : (
                  <div className="wordtopdf-convert-box">
                    <p className="wordtopdf-convert-summary">{convertSummaryLine}</p>
                    <button
                      type="button"
                      className="button wordtopdf-btn-convert"
                      onClick={handleConvert}
                      disabled={isPaginating || pages.length === 0}
                    >
                      <span>Convert to PDF</span>
                    </button>
                    <p className="wordtopdf-convert-note">
                      Conversion usually takes a few seconds; long documents at Best quality take longer.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. Result State */}
          {state === "result" && resultBlob && file && (
            <WordToPdfResult
              pdfBlob={resultBlob}
              originalFile={file}
              pageCount={resultPageCount}
              pdfSizeBytes={resultBlob.size}
              settingsText={`${pageSizeLabel} · ${orientLabel} · ${qualityLabel}`}
              outputFileName={outputFileName}
              warnings={warnings}
              onFileNameChange={setOutputFileName}
              onEditSettings={handleEditSettings}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </section>
  )
}
