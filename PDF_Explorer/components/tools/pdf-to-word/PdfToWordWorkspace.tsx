import React, { useState, useRef, useEffect } from "react"
import { PdfDropzone } from "./PdfDropzone"
import { PdfFileCard } from "./PdfFileCard"
import { ConversionSettings } from "./ConversionSettings"
import { PdfPagePreview } from "./PdfPagePreview"
import { ConversionProgress } from "./ConversionProgress"
import { PdfToWordResult } from "./PdfToWordResult"
import {
  ConversionMode,
  LayoutPreference,
  DEFAULTS,
  LIMITS,
} from "../../../src/lib/pdf/pdf-to-word-config"
import {
  validatePdfSignature,
  analyzePdfDocument,
  DocumentAnalysis,
} from "../../../src/lib/pdf/pdf-to-word-analyze"
import {
  convertPdfToDocx,
  ConversionResult,
} from "../../../src/lib/pdf/pdf-to-word"
import { getPdfJs, generatePage1Thumbnail } from "../../../src/services/thumbnailService"

interface PdfToWordWorkspaceProps {
  onRegisterSelectTrigger?: (trigger: () => void) => void
}

export function PdfToWordWorkspace({ onRegisterSelectTrigger }: PdfToWordWorkspaceProps) {
  const [file, setFile] = useState<File | null>(null)
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null)
  const [firstPageThumb, setFirstPageThumb] = useState<string | null>(null)

  const [mode, setMode] = useState<ConversionMode>(DEFAULTS.mode)
  const [layout, setLayout] = useState<LayoutPreference>(DEFAULTS.layout)

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isConverting, setIsConverting] = useState(false)
  const [progressPercent, setProgressPercent] = useState(0)
  const [progressStatus, setProgressStatus] = useState("")

  const [result, setResult] = useState<ConversionResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const hasAutoRecommendedModeRef = useRef(false)

  // Register Hero trigger
  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        fileInputRef.current?.click()
      })
    }
  }, [onRegisterSelectTrigger])

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (firstPageThumb) {
        try {
          URL.revokeObjectURL(firstPageThumb)
        } catch {
          // ignore
        }
      }
    }
  }, [firstPageThumb])

  const handleFileSelect = async (selectedFile: File) => {
    setErrorMessage(null)
    setResult(null)

    // 1. Check size limit
    if (selectedFile.size > LIMITS.MAX_FILE_BYTES) {
      setErrorMessage("File exceeds 100 MB limit. Please select a smaller PDF.")
      return
    }

    // 2. Check 0-byte file
    if (selectedFile.size === 0) {
      setErrorMessage("The selected file is empty (0 bytes). Please choose a valid PDF.")
      return
    }

    // 3. Signature check (%PDF- in first 1024 bytes)
    const isValidSignature = await validatePdfSignature(selectedFile)
    if (!isValidSignature) {
      setErrorMessage("This file is not a valid PDF document. Please upload a PDF file.")
      return
    }

    setFile(selectedFile)
    setIsAnalyzing(true)
    setAnalysis(null)
    hasAutoRecommendedModeRef.current = false

    // Cancel any previous analysis
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    const abortCtrl = new AbortController()
    abortControllerRef.current = abortCtrl

    try {
      const arrayBuffer = await selectedFile.arrayBuffer()
      const bytes = new Uint8Array(arrayBuffer)

      // Validate & check document with pdf.js
      const pdfjs = await getPdfJs()
      const loadingTask = pdfjs.getDocument({
        data: bytes.slice(),
        useSystemFonts: true,
      })
      const pdf = await loadingTask.promise
      const totalPages = pdf.numPages

      if (totalPages === 0) {
        try {
          loadingTask.destroy()
        } catch {
          // ignore
        }
        setErrorMessage(`'${selectedFile.name}' contains no pages.`)
        setFile(null)
        setIsAnalyzing(false)
        return
      }

      if (totalPages > LIMITS.MAX_PAGES_STANDARD) {
        try {
          loadingTask.destroy()
        } catch {
          // ignore
        }
        setErrorMessage(`This PDF has ${totalPages} pages, exceeding the 500-page limit for PDF to Word.`)
        setFile(null)
        setIsAnalyzing(false)
        return
      }

      try {
        pdf.cleanup()
      } catch {
        // ignore
      }
      try {
        loadingTask.destroy()
      } catch {
        // ignore
      }

      // Generate first-page thumbnail safely (non-fatal if render fails)
      try {
        const thumbUrl = await generatePage1Thumbnail(selectedFile, 160)
        if (thumbUrl) {
          setFirstPageThumb(thumbUrl)
        }
      } catch (thumbErr) {
        console.warn("Could not generate page-1 thumbnail:", thumbErr)
      }

      // Full document analysis
      const docAnalysis = await analyzePdfDocument(selectedFile, {
        signal: abortCtrl.signal,
      })

      setAnalysis(docAnalysis)

      // Auto-recommend OCR once if scanned or mixed
      if (!hasAutoRecommendedModeRef.current) {
        if (docAnalysis.recommendedMode === "ocr") {
          setMode("ocr")
        } else {
          setMode("standard")
        }
        hasAutoRecommendedModeRef.current = true
      }
    } catch (err: any) {
      console.error("PDF upload/analysis error:", err)
      if (err.name === "AbortError") return

      if (err.name === "PasswordException") {
        setErrorMessage("This PDF is password-protected. Remove the password and try again.")
      } else if (err.name === "InvalidPDFException") {
        setErrorMessage("This PDF appears to be damaged and can't be read.")
      } else {
        setErrorMessage("Could not read this PDF. The file may be corrupt or unsupported.")
      }
      setFile(null)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0])
    }
    e.target.value = ""
  }

  const handleRemove = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    setFile(null)
    setAnalysis(null)
    setResult(null)
    setErrorMessage(null)
    setIsAnalyzing(false)
    setIsConverting(false)
    if (firstPageThumb) {
      URL.revokeObjectURL(firstPageThumb)
      setFirstPageThumb(null)
    }
  }

  const handleReplace = () => {
    fileInputRef.current?.click()
  }

  const handleConvert = async () => {
    if (!file || !analysis || isConverting || isAnalyzing) return

    if (analysis.classification === "empty") {
      setErrorMessage("This document has no readable text or image content to convert.")
      return
    }

    setIsConverting(true)
    setProgressPercent(1)
    setProgressStatus("Preparing conversion…")
    setErrorMessage(null)

    const abortCtrl = new AbortController()
    abortControllerRef.current = abortCtrl

    try {
      const convResult = await convertPdfToDocx(
        file,
        { mode, layout },
        analysis,
        {
          signal: abortCtrl.signal,
          onProgress: (p) => {
            setProgressPercent(p.percent)
            setProgressStatus(p.status)
          },
        }
      )

      setResult(convResult)
      setIsConverting(false)

      // Scroll to result and focus
      setTimeout(() => {
        const resultEl = document.getElementById("pdftoword-result")
        if (resultEl) {
          const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          resultEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
          resultEl.focus()
        }
      }, 100)
    } catch (err: any) {
      if (err.name === "AbortError") {
        setIsConverting(false)
        return
      }

      setIsConverting(false)
      setErrorMessage(
        err.message || "An unexpected error occurred during conversion. Please try again."
      )
    }
  }

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    setIsConverting(false)
  }

  const handleReset = () => {
    handleRemove()
  }

  const handleChangeSettings = () => {
    setResult(null)
    setTimeout(() => {
      const headingEl = document.getElementById("pdftoword-workspace-heading")
      headingEl?.scrollIntoView({ behavior: "smooth" })
    }, 50)
  }

  // Convert summary line
  const totalPages = analysis?.pageCount || 0
  const modeLabel = mode === "ocr" ? "OCR Conversion" : "Standard Conversion"
  const layoutLabel = layout === "preserve" ? "Preserve Original Layout" : "Prioritize Editable Text"
  const summaryLine = `${totalPages} ${totalPages === 1 ? "page" : "pages"} → DOCX · ${modeLabel} · ${layoutLabel}`

  return (
    <section
      className="pdftoword-workspace-section"
      aria-labelledby="pdftoword-workspace-heading"
    >
      <div className="page-shell">
        <div className="pdftoword-workspace-card">
          <h2 id="pdftoword-workspace-heading" className="sr-only">
            PDF to Word Workspace
          </h2>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            aria-hidden="true"
            onChange={handleFileInputChange}
          />

          {/* Inline Error Notice */}
          {errorMessage && (
            <div className="pdftoword-alert" role="alert">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. Empty State (Dropzone) OR File Card */}
          {!file ? (
            <PdfDropzone
              onFileSelect={handleFileSelect}
              fileInputRef={fileInputRef}
            />
          ) : (
            <>
              <PdfFileCard
                file={file}
                analysis={analysis}
                firstPageThumbUrl={firstPageThumb}
                onReplace={handleReplace}
                onRemove={handleRemove}
                disabled={isConverting}
              />

              {/* 2. Conversion Settings (Left) & Preview (Right) */}
              {!result && !isConverting && (
                <>
                  <div className="pdftoword-grid-2col">
                    <ConversionSettings
                      mode={mode}
                      onModeChange={setMode}
                      layout={layout}
                      onLayoutChange={setLayout}
                      analysis={analysis}
                      disabled={isConverting || isAnalyzing}
                    />

                    <PdfPagePreview
                      file={file}
                      analysis={analysis}
                      mode={mode}
                      layout={layout}
                    />
                  </div>

                  {/* 3. Convert Button Area with Live Summary */}
                  <div className="pdftoword-convert-action-area">
                    <div className="pdftoword-summary-line" aria-live="polite">
                      {isAnalyzing ? "Analyzing document structure…" : summaryLine}
                    </div>

                    <button
                      type="button"
                      className="button pdftoword-btn-convert"
                      onClick={handleConvert}
                      disabled={isAnalyzing || isConverting || !analysis || analysis.classification === "empty"}
                    >
                      <span>Convert to Word</span>
                    </button>

                    <p className="pdftoword-timing-note">
                      {mode === "standard"
                        ? "Standard conversion usually takes a few seconds."
                        : "Scanned documents may take longer: OCR reads every scanned page (several seconds per page)."}
                    </p>
                  </div>
                </>
              )}

              {/* 4. Processing State */}
              {isConverting && (
                <ConversionProgress
                  percent={progressPercent}
                  status={progressStatus}
                  onCancel={handleCancel}
                />
              )}

              {/* 5. Completed Result State */}
              {result && (
                <PdfToWordResult
                  result={result}
                  originalFileName={file.name}
                  mode={mode}
                  layout={layout}
                  onReset={handleReset}
                  onChangeSettings={handleChangeSettings}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
