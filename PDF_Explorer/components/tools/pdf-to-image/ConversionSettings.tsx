import React, { useId } from "react"
import {
  ImageFormat,
  ImageQuality,
  ImageDpi,
  FORMAT_INFO,
  QUALITY_PRESETS,
  DPI_PRESETS,
} from "../../../src/lib/pdf/pdf-to-image-config"

interface ConversionSettingsProps {
  format: ImageFormat
  onFormatChange: (f: ImageFormat) => void
  pageSelectionMode: "all" | "selected"
  onPageSelectionModeChange: (m: "all" | "selected") => void
  pageRangeInput: string
  onPageRangeInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onPageRangeInputBlur: () => void
  pageRangeError: string | null
  pageRangeWarnings: string[]
  quality: ImageQuality
  onQualityChange: (q: ImageQuality) => void
  dpi: ImageDpi
  onDpiChange: (d: ImageDpi) => void
  disabled?: boolean
}

export function ConversionSettings({
  format,
  onFormatChange,
  pageSelectionMode,
  onPageSelectionModeChange,
  pageRangeInput,
  onPageRangeInputChange,
  onPageRangeInputBlur,
  pageRangeError,
  pageRangeWarnings,
  quality,
  onQualityChange,
  dpi,
  onDpiChange,
  disabled = false,
}: ConversionSettingsProps) {
  const jpgRadioId = useId()
  const pngRadioId = useId()
  const rangeInputId = useId()

  const isPng = format === "png"

  return (
    <div className="pdftoimage-settings">
      <h3 className="pdftoimage-settings-eyebrow">CONVERSION SETTINGS</h3>

      {/* 1. Output Format */}
      <div className="pdftoimage-setting-group">
        <label className="pdftoimage-setting-title">
          <span className="pdftoimage-setting-num">1</span>
          Output Format
        </label>
        <div
          className="pdftoimage-format-cards"
          role="radiogroup"
          aria-label="Output image format"
        >
          {/* Card JPG */}
          <label
            htmlFor={jpgRadioId}
            className={`pdftoimage-format-card ${format === "jpg" ? "is-selected" : ""}`}
          >
            <input
              id={jpgRadioId}
              type="radio"
              name="image-format"
              value="jpg"
              checked={format === "jpg"}
              onChange={() => onFormatChange("jpg")}
              disabled={disabled}
              className="sr-only"
            />
            <div className="pdftoimage-format-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C91F2B" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" fill="#C91F2B" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <span className="pdftoimage-format-card__label">JPG</span>
            {format === "jpg" && (
              <div className="pdftoimage-format-card__badge" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </label>

          {/* Card PNG */}
          <label
            htmlFor={pngRadioId}
            className={`pdftoimage-format-card ${format === "png" ? "is-selected" : ""}`}
          >
            <input
              id={pngRadioId}
              type="radio"
              name="image-format"
              value="png"
              checked={format === "png"}
              onChange={() => onFormatChange("png")}
              disabled={disabled}
              className="sr-only"
            />
            <div className="pdftoimage-format-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C91F2B" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M7 17l4-8 4 8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 13h4" strokeLinecap="round" />
              </svg>
            </div>
            <span className="pdftoimage-format-card__label">PNG</span>
            {format === "png" && (
              <div className="pdftoimage-format-card__badge" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </label>
        </div>
        <p className="pdftoimage-setting-helper">
          {FORMAT_INFO[format].desc}
        </p>
      </div>

      {/* 2. Page Selection */}
      <div className="pdftoimage-setting-group">
        <label className="pdftoimage-setting-title">
          <span className="pdftoimage-setting-num">2</span>
          Page Selection
        </label>
        <div
          className="pdftoimage-segmented-control"
          role="radiogroup"
          aria-label="Page selection mode"
        >
          <button
            type="button"
            role="radio"
            aria-checked={pageSelectionMode === "all"}
            className={`pdftoimage-segmented-btn ${pageSelectionMode === "all" ? "is-active" : ""}`}
            onClick={() => onPageSelectionModeChange("all")}
            disabled={disabled}
          >
            All Pages
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={pageSelectionMode === "selected"}
            className={`pdftoimage-segmented-btn ${pageSelectionMode === "selected" ? "is-active" : ""}`}
            onClick={() => onPageSelectionModeChange("selected")}
            disabled={disabled}
          >
            Selected Pages
          </button>
        </div>

        {pageSelectionMode === "selected" && (
          <div className="pdftoimage-range-field">
            <label htmlFor={rangeInputId} className="pdftoimage-range-label">
              Page range
            </label>
            <input
              id={rangeInputId}
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. 1-3, 5, 8-10"
              value={pageRangeInput}
              onChange={onPageRangeInputChange}
              onBlur={onPageRangeInputBlur}
              className={`pdftoimage-text-input ${pageRangeError ? "has-error" : ""}`}
              disabled={disabled}
              aria-describedby={pageRangeError ? "pdftoimage-range-err" : undefined}
            />
            {pageRangeError && (
              <p id="pdftoimage-range-err" className="pdftoimage-input-error" role="alert">
                {pageRangeError}
              </p>
            )}
            {pageRangeWarnings.length > 0 && !pageRangeError && (
              <p className="pdftoimage-input-warning">
                {pageRangeWarnings.join(" ")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 3. Image Quality */}
      <div className={`pdftoimage-setting-group ${isPng ? "is-disabled" : ""}`}>
        <label className="pdftoimage-setting-title">
          <span className="pdftoimage-setting-num">3</span>
          Image Quality
        </label>
        <div
          className="pdftoimage-segmented-control"
          role="radiogroup"
          aria-label="Image quality"
          aria-disabled={isPng}
        >
          {(["standard", "high", "best"] as ImageQuality[]).map((q) => (
            <button
              key={q}
              type="button"
              role="radio"
              aria-checked={quality === q}
              className={`pdftoimage-segmented-btn ${quality === q && !isPng ? "is-active" : ""}`}
              onClick={() => onQualityChange(q)}
              disabled={disabled || isPng}
            >
              {QUALITY_PRESETS[q].label}
            </button>
          ))}
        </div>
        <p className="pdftoimage-setting-helper">
          {isPng
            ? "PNG is lossless, so quality applies to JPG only."
            : QUALITY_PRESETS[quality].desc}
        </p>
      </div>

      {/* 4. Image Resolution */}
      <div className="pdftoimage-setting-group">
        <label className="pdftoimage-setting-title">
          <span className="pdftoimage-setting-num">4</span>
          Image Resolution
        </label>
        <div
          className="pdftoimage-segmented-control"
          role="radiogroup"
          aria-label="Image resolution"
        >
          {([72, 150, 300] as ImageDpi[]).map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={dpi === d}
              className={`pdftoimage-segmented-btn ${dpi === d ? "is-active" : ""}`}
              onClick={() => onDpiChange(d)}
              disabled={disabled}
            >
              {DPI_PRESETS[d].label}
            </button>
          ))}
        </div>
        <p className="pdftoimage-setting-helper">
          {DPI_PRESETS[dpi].desc}
        </p>
      </div>
    </div>
  )
}
