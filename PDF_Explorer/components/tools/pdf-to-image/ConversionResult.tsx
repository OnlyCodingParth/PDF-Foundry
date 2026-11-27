import { useEffect, useRef, useState } from "react"
import { formatBytes } from "../../../src/utils/format"
import { ConvertedImage, DownscaledPageInfo } from "../../../src/lib/pdf/pdf-to-image"
import { ImageFormat, ImageQuality, ImageDpi, FORMAT_INFO, QUALITY_PRESETS } from "../../../src/lib/pdf/pdf-to-image-config"

interface ConversionResultProps {
  images: ConvertedImage[]
  originalFileName: string
  format: ImageFormat
  quality: ImageQuality
  dpi: ImageDpi
  totalBytes: number
  downscaledPages: DownscaledPageInfo[]
  zipBlob: Blob | null
  zipName: string
  onChangeSettings: () => void
  onReset: () => void
}

function ResultImageCard({ image }: { image: ConvertedImage }) {
  const [previewUrl, setPreviewUrl] = useState<string>("")
  const [downloadUrl, setDownloadUrl] = useState<string>("")

  useEffect(() => {
    const pUrl = URL.createObjectURL(image.previewBlob)
    const dUrl = URL.createObjectURL(image.blob)
    setPreviewUrl(pUrl)
    setDownloadUrl(dUrl)

    return () => {
      URL.revokeObjectURL(pUrl)
      URL.revokeObjectURL(dUrl)
    }
  }, [image])

  const extUpper = image.fileName.split(".").pop()?.toUpperCase() || "IMAGE"

  return (
    <div className="pdftoimage-result-item">
      <div className="pdftoimage-result-item__preview">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={`Page ${image.pageNumber} preview`}
            loading="lazy"
            decoding="async"
            className="pdftoimage-result-item__img"
          />
        ) : (
          <div className="pdftoimage-result-item__placeholder">
            <span>{image.pageNumber}</span>
          </div>
        )}
      </div>

      <div className="pdftoimage-result-item__meta">
        <span className="pdftoimage-result-item__page">Page {image.pageNumber}</span>
        <span className="pdftoimage-result-item__name" title={image.fileName}>
          {image.fileName}
        </span>
        <span className="pdftoimage-result-item__specs">
          {extUpper} · {formatBytes(image.bytes)} · {image.width}×{image.height}
        </span>
      </div>

      {downloadUrl && (
        <a
          href={downloadUrl}
          download={image.fileName}
          className="pdftoimage-result-item__download-btn"
          title={`Download ${image.fileName}`}
        >
          Download
        </a>
      )}
    </div>
  )
}

export function ConversionResult({
  images,
  originalFileName,
  format,
  quality,
  dpi,
  totalBytes,
  downscaledPages,
  zipBlob,
  zipName,
  onChangeSettings,
  onReset,
}: ConversionResultProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [zipUrl, setZipUrl] = useState<string>("")

  useEffect(() => {
    if (headingRef.current) {
      headingRef.current.focus()
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      headingRef.current.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "nearest",
      })
    }
  }, [])

  useEffect(() => {
    if (zipBlob) {
      const url = URL.createObjectURL(zipBlob)
      setZipUrl(url)
      return () => {
        URL.revokeObjectURL(url)
      }
    }
  }, [zipBlob])

  const count = images.length
  const zipSize = zipBlob ? formatBytes(zipBlob.size) : formatBytes(totalBytes)

  return (
    <div className="pdftoimage-result-card" role="region" aria-label="Conversion results">
      {/* Banner */}
      <div className="pdftoimage-result-banner is-success">
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 ref={headingRef} tabIndex={-1} className="pdftoimage-result-title">
          {count} {count === 1 ? "Image Generated" : "Images Generated"}
        </h3>
      </div>

      <div className="pdftoimage-result-grid-layout">
        {/* Left Column: Metadata & Global Actions */}
        <div className="pdftoimage-result-info-col">
          <div className="pdftoimage-result-rows">
            <div className="pdftoimage-result-row">
              <span className="pdftoimage-result-row__label">Original PDF:</span>
              <span className="pdftoimage-result-row__val" title={originalFileName}>
                {originalFileName}
              </span>
            </div>
            <div className="pdftoimage-result-row">
              <span className="pdftoimage-result-row__label">Output format:</span>
              <span className="pdftoimage-result-row__val">{FORMAT_INFO[format].label}</span>
            </div>
            <div className="pdftoimage-result-row">
              <span className="pdftoimage-result-row__label">Pages converted:</span>
              <span className="pdftoimage-result-row__val">{count}</span>
            </div>
            <div className="pdftoimage-result-row">
              <span className="pdftoimage-result-row__label">Resolution:</span>
              <span className="pdftoimage-result-row__val">{dpi} DPI</span>
            </div>
            <div className="pdftoimage-result-row">
              <span className="pdftoimage-result-row__label">Quality:</span>
              <span className="pdftoimage-result-row__val">
                {format === "png" ? "Lossless" : QUALITY_PRESETS[quality].label}
              </span>
            </div>
            <div className="pdftoimage-result-row">
              <span className="pdftoimage-result-row__label">Total size:</span>
              <span className="pdftoimage-result-row__val">{formatBytes(totalBytes)}</span>
            </div>
          </div>

          {downscaledPages.length > 0 && (
            <div className="pdftoimage-downscale-notice" role="note">
              <strong>Notice:</strong> Pages {downscaledPages.map((p) => p.pageNumber).join(", ")} were downscaled to prevent browser canvas limits (effective DPI ~{downscaledPages[0].effectiveDpi}).
            </div>
          )}

          <div className="pdftoimage-result-main-actions">
            {zipUrl && (
              <a
                href={zipUrl}
                download={zipName}
                className="button pdftoimage-primary-zip-btn"
              >
                <svg viewBox="0 0 20 20" fill="none" width="18" height="18" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M10 14V4M6 10l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 16h12" strokeLinecap="round" />
                </svg>
                <span>Download All Images (ZIP) ({zipSize})</span>
              </a>
            )}

            <button
              type="button"
              className="pdftoimage-outline-btn"
              onClick={onReset}
            >
              Convert Another PDF
            </button>

            <button
              type="button"
              className="pdftoimage-text-action-link"
              onClick={onChangeSettings}
            >
              Change settings
            </button>
          </div>
        </div>

        {/* Right Column: Image Cards Grid */}
        <div className="pdftoimage-result-cards-col">
          <div className="pdftoimage-result-images-grid">
            {images.map((img) => (
              <ResultImageCard key={img.pageNumber} image={img} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
