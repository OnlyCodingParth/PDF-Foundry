import React, { useEffect, useRef, useState } from "react"
import { ImageDropzone } from "./ImageDropzone"
import { ImageGrid } from "./ImageGrid"
import { ImageCardItem } from "./ImageCard"
import { PdfSettings } from "./PdfSettings"
import { PdfLivePreview } from "./PdfLivePreview"
import { ConversionProgress } from "./ConversionProgress"
import { ImageToPdfResult } from "./ImageToPdfResult"
import {
  PageLayoutSettings,
} from "../../../src/lib/pdf/image-to-pdf-layout"
import {
  LIMITS,
  DEFAULTS,
  PAGE_SIZES_PT,
  MARGINS_PT,
} from "../../../src/lib/pdf/image-to-pdf-config"
import {
  detectImageSignature,
  decodeAndThumbnailImage,
} from "../../../src/lib/pdf/image-utils"
import {
  createPdfFromImages,
  CreatePdfResult,
} from "../../../src/lib/pdf/image-to-pdf"
import { sanitizeFilename } from "../../../src/utils/format"

export type ImageToPdfState = "idle" | "processing" | "result"

interface ImageToPdfWorkspaceProps {
  onRegisterSelectTrigger?: (trigger: () => void) => void
}

export function ImageToPdfWorkspace({ onRegisterSelectTrigger }: ImageToPdfWorkspaceProps) {
  const [items, setItems] = useState<ImageCardItem[]>([])
  const [settings, setSettings] = useState<PageLayoutSettings>({
    pageSize: DEFAULTS.pageSize,
    orientation: DEFAULTS.orientation,
    imageFit: DEFAULTS.imageFit,
    margin: DEFAULTS.margin,
  })

  const [workspaceState, setWorkspaceState] = useState<ImageToPdfState>("idle")
  const [announcement, setAnnouncement] = useState<string>("")
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>(DEFAULTS.outputFileName)

  // Progress State
  const [progressTitle, setProgressTitle] = useState<string>("")
  const [progressStatus, setProgressStatus] = useState<string>("")
  const [progressPercent, setProgressPercent] = useState<number>(0)
  const [isIndeterminate, setIsIndeterminate] = useState<boolean>(false)

  // Result State
  const [pdfResult, setPdfResult] = useState<CreatePdfResult | null>(null)

  // Refs
  const filePickerRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Register trigger for Hero's "Select Images" button
  useEffect(() => {
    if (onRegisterSelectTrigger) {
      onRegisterSelectTrigger(() => {
        if (filePickerRef.current && workspaceState !== "processing") {
          filePickerRef.current.click()
        }
      })
    }
  }, [onRegisterSelectTrigger, workspaceState])

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.meta?.thumbnailUrl) {
          URL.revokeObjectURL(item.meta.thumbnailUrl)
        }
      })
    }
  }, [items])

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    setGlobalError(null)
    const incomingFiles = Array.from(fileList)
    if (incomingFiles.length === 0) return

    const currentValidCount = items.filter((i) => !i.error).length
    if (currentValidCount + incomingFiles.length > LIMITS.MAX_IMAGES) {
      setGlobalError(
        `Limit exceeded: You can add up to ${LIMITS.MAX_IMAGES} images (current: ${currentValidCount}).`
      )
      return
    }

    // Check total cumulative bytes
    const currentBytes = items.reduce((acc, curr) => acc + curr.file.size, 0)
    const newBytes = incomingFiles.reduce((acc, curr) => acc + curr.size, 0)
    if (currentBytes + newBytes > LIMITS.MAX_TOTAL_BYTES) {
      setGlobalError(
        `Total size limit exceeded (${LIMITS.MAX_TOTAL_BYTES / (1024 * 1024)} MB).`
      )
      return
    }

    const newItems: ImageCardItem[] = []

    for (const file of incomingFiles) {
      const id = `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`

      if (file.size === 0) {
        newItems.push({ id, file, error: "File is empty (0 bytes)." })
        continue
      }

      if (file.size > LIMITS.MAX_IMAGE_BYTES) {
        newItems.push({
          id,
          file,
          error: `Exceeds max file size of ${LIMITS.MAX_IMAGE_BYTES / (1024 * 1024)} MB.`,
        })
        continue
      }

      const sig = await detectImageSignature(file)
      if (!sig.format) {
        newItems.push({ id, file, error: sig.error || "Unsupported format." })
        continue
      }

      try {
        const decoded = await decodeAndThumbnailImage(file, sig.format)
        const pixels = decoded.width * decoded.height

        if (pixels > LIMITS.MAX_IMAGE_PIXELS) {
          newItems.push({
            id,
            file,
            error: "Image dimensions exceed 64 MP limit.",
          })
          continue
        }

        newItems.push({
          id,
          file,
          meta: {
            id,
            file,
            format: sig.format,
            width: decoded.width,
            height: decoded.height,
            exifOrientation: decoded.exifOrientation,
            thumbnailUrl: decoded.thumbnailUrl,
            sizeBytes: file.size,
          },
        })
      } catch (err: any) {
        newItems.push({
          id,
          file,
          error: err?.message || "Failed to decode image.",
        })
      }
    }

    setItems((prev) => [...prev, ...newItems])
    setAnnouncement(`Added ${incomingFiles.length} images. Total is now ${items.length + incomingFiles.length}.`)
  }

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id)
      if (target?.meta?.thumbnailUrl) {
        URL.revokeObjectURL(target.meta.thumbnailUrl)
      }
      const updated = prev.filter((i) => i.id !== id)
      setAnnouncement(`Image removed. ${updated.length} remaining.`)
      return updated
    })
  }

  const handleClearAll = () => {
    items.forEach((item) => {
      if (item.meta?.thumbnailUrl) {
        URL.revokeObjectURL(item.meta.thumbnailUrl)
      }
    })
    setItems([])
    setPdfResult(null)
    setGlobalError(null)
    setWorkspaceState("idle")
    setAnnouncement("All images cleared.")
  }

  const handleSettingsChange = (updated: Partial<PageLayoutSettings>) => {
    setSettings((prev) => ({ ...prev, ...updated }))
  }

  const handleStartConversion = async () => {
    const validImages = items.filter((i) => !i.error && i.meta).map((i) => i.meta!)
    if (validImages.length === 0) return

    setWorkspaceState("processing")
    setProgressTitle("Converting your images to PDF…")
    setProgressStatus(`Adding image 1 of ${validImages.length}`)
    setProgressPercent(0)
    setIsIndeterminate(false)

    const ac = new AbortController()
    abortControllerRef.current = ac

    try {
      const res = await createPdfFromImages(validImages, settings, {
        signal: ac.signal,
        onProgress: (prog) => {
          setProgressStatus(prog.statusText)
          setProgressPercent(prog.percent)
        },
      })

      // Final save stage
      setProgressTitle("Saving PDF…")
      setProgressStatus("Finalizing PDF document…")
      setIsIndeterminate(true)

      setPdfResult(res)
      setWorkspaceState("result")
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setWorkspaceState("idle")
      } else {
        setGlobalError(err?.message || "An unexpected error occurred while creating the PDF.")
        setWorkspaceState("idle")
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
    setWorkspaceState("idle")
  }

  const validItems = items.filter((i) => !i.error)
  const validCount = validItems.length

  // Live Summary Text
  const sizeName = PAGE_SIZES_PT[settings.pageSize].label
  const orientName =
    settings.pageSize === "fit-to-image"
      ? ""
      : settings.orientation === "portrait"
      ? " · Portrait"
      : " · Landscape"
  const fitName =
    settings.pageSize === "fit-to-image"
      ? ""
      : settings.imageFit === "fit-to-page"
      ? " · Fit to Page"
      : settings.imageFit === "fill-page"
      ? " · Fill Page"
      : " · Original Size"
  const marginName = MARGINS_PT[settings.margin].label
  const summaryLine = `${validCount} ${validCount === 1 ? "image" : "images"} → ${validCount} ${validCount === 1 ? "page" : "pages"} · ${sizeName}${orientName}${fitName} · ${marginName}`

  return (
    <section className="imgtopdf-workspace-section" aria-label="Image to PDF Workspace">
      <div className="page-shell">
        <input
          ref={filePickerRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFilesSelected(e.target.files)
            }
            if (filePickerRef.current) {
              filePickerRef.current.value = ""
            }
          }}
        />

        <div className="imgtopdf-workspace-card">
          {globalError && (
            <div className="imgtopdf-error-banner" role="alert">
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="#DC2626" strokeWidth="2" aria-hidden="true">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6v5M10 14h.01" strokeLinecap="round" />
              </svg>
              <span>{globalError}</span>
              <button
                type="button"
                className="imgtopdf-error-dismiss"
                onClick={() => setGlobalError(null)}
              >
                ✕
              </button>
            </div>
          )}

          {/* STATE 1: Empty State (Upload Area) */}
          {items.length === 0 && (
            <ImageDropzone onFilesSelected={handleFilesSelected} />
          )}

          {/* STATE 2: Loaded Images Grid & Controls */}
          {items.length > 0 && (
            <div
              className="imgtopdf-workspace-content"
              inert={workspaceState === "processing" ? true : undefined}
            >
              {/* 1. Image Arrangement Grid */}
              <ImageGrid
                items={items}
                onReorder={setItems}
                onRemove={handleRemove}
                onAddMore={() => filePickerRef.current?.click()}
                onClearAll={handleClearAll}
                announcement={announcement}
              />

              {/* 2. Side-by-side: Settings (Left) & Live Preview (Right) */}
              <div className="imgtopdf-columns-grid">
                <div className="imgtopdf-left-col">
                  <PdfSettings
                    settings={settings}
                    onChange={handleSettingsChange}
                    disabled={workspaceState === "processing"}
                  />
                </div>

                <div className="imgtopdf-right-col">
                  <PdfLivePreview items={items} settings={settings} />
                </div>
              </div>

              {/* 3. Summary & Create PDF Button */}
              {workspaceState !== "processing" && workspaceState !== "result" && (
                <div className="imgtopdf-create-section">
                  <div className="imgtopdf-create-summary" aria-live="polite">
                    <span>{summaryLine}</span>
                    {validCount >= 40 && (
                      <span className="imgtopdf-create-note">
                        Converting {validCount} images may take a little while.
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="button imgtopdf-btn-create-pdf"
                    onClick={handleStartConversion}
                    disabled={validCount === 0}
                  >
                    <span>Create PDF</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PROCESSING STATE */}
          {workspaceState === "processing" && (
            <ConversionProgress
              title={progressTitle}
              statusText={progressStatus}
              percent={progressPercent}
              isIndeterminate={isIndeterminate}
              onCancel={handleCancelConversion}
            />
          )}

          {/* RESULT STATE */}
          {workspaceState === "result" && pdfResult && (
            <ImageToPdfResult
              pdfBlob={pdfResult.blob}
              pageCount={pdfResult.pageCount}
              fileSizeBytes={pdfResult.bytes.byteLength}
              outputFileName={outputFileName}
              onFileNameChange={(name) => setOutputFileName(sanitizeFilename(name))}
              onEditSettings={() => setWorkspaceState("idle")}
              onReset={handleClearAll}
            />
          )}
        </div>
      </div>
    </section>
  )
}
