import {
  PageSizePreset,
  PageOrientation,
  ImageFitMode,
  PageMarginPreset,
  PAGE_SIZES_PT,
  MARGINS_PT,
} from "../../../src/lib/pdf/image-to-pdf-config"
import { PageLayoutSettings } from "../../../src/lib/pdf/image-to-pdf-layout"

interface PdfSettingsProps {
  settings: PageLayoutSettings
  onChange: (updated: Partial<PageLayoutSettings>) => void
  disabled?: boolean
}

export function PdfSettings({ settings, onChange, disabled = false }: PdfSettingsProps) {
  const isFitToImage = settings.pageSize === "fit-to-image"

  return (
    <div className="imgtopdf-settings">
      <h3 className="imgtopdf-settings-eyebrow">PDF PAGE SETTINGS</h3>

      {/* 1. Page Size */}
      <div className="imgtopdf-setting-group">
        <label className="imgtopdf-setting-title">
          <span className="imgtopdf-setting-num">1</span>
          Page Size
        </label>
        <div
          className="imgtopdf-segmented-control"
          role="radiogroup"
          aria-label="Page Size"
        >
          {(["a4", "letter", "fit-to-image"] as PageSizePreset[]).map((size) => (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={settings.pageSize === size}
              className={`imgtopdf-segmented-btn ${settings.pageSize === size ? "is-active" : ""}`}
              onClick={() => onChange({ pageSize: size })}
              disabled={disabled}
            >
              {PAGE_SIZES_PT[size].label}
            </button>
          ))}
        </div>
        <p className="imgtopdf-setting-helper">
          {PAGE_SIZES_PT[settings.pageSize].desc}
        </p>
      </div>

      {/* 2. Page Orientation */}
      <div className={`imgtopdf-setting-group ${isFitToImage ? "is-disabled" : ""}`}>
        <label className="imgtopdf-setting-title">
          <span className="imgtopdf-setting-num">2</span>
          Page Orientation
        </label>
        <div
          className="imgtopdf-segmented-control"
          role="radiogroup"
          aria-label="Page Orientation"
          aria-disabled={isFitToImage}
        >
          <button
            type="button"
            role="radio"
            aria-checked={settings.orientation === "portrait"}
            className={`imgtopdf-segmented-btn ${settings.orientation === "portrait" && !isFitToImage ? "is-active" : ""}`}
            onClick={() => onChange({ orientation: "portrait" })}
            disabled={disabled || isFitToImage}
          >
            Portrait
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={settings.orientation === "landscape"}
            className={`imgtopdf-segmented-btn ${settings.orientation === "landscape" && !isFitToImage ? "is-active" : ""}`}
            onClick={() => onChange({ orientation: "landscape" })}
            disabled={disabled || isFitToImage}
          >
            Landscape
          </button>
        </div>
        <p className="imgtopdf-setting-helper">
          {isFitToImage
            ? "Each page follows its image's own shape."
            : settings.orientation === "portrait"
            ? "Vertical page layout"
            : "Horizontal page layout"}
        </p>
      </div>

      {/* 3. Image Fit */}
      <div className={`imgtopdf-setting-group ${isFitToImage ? "is-disabled" : ""}`}>
        <label className="imgtopdf-setting-title">
          <span className="imgtopdf-setting-num">3</span>
          Image Fit
        </label>
        <div
          className="imgtopdf-segmented-control"
          role="radiogroup"
          aria-label="Image Fit"
          aria-disabled={isFitToImage}
        >
          <button
            type="button"
            role="radio"
            aria-checked={settings.imageFit === "fit-to-page"}
            className={`imgtopdf-segmented-btn ${settings.imageFit === "fit-to-page" && !isFitToImage ? "is-active" : ""}`}
            onClick={() => onChange({ imageFit: "fit-to-page" })}
            disabled={disabled || isFitToImage}
          >
            Fit to Page
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={settings.imageFit === "fill-page"}
            className={`imgtopdf-segmented-btn ${settings.imageFit === "fill-page" && !isFitToImage ? "is-active" : ""}`}
            onClick={() => onChange({ imageFit: "fill-page" })}
            disabled={disabled || isFitToImage}
          >
            Fill Page
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={settings.imageFit === "original"}
            className={`imgtopdf-segmented-btn ${settings.imageFit === "original" && !isFitToImage ? "is-active" : ""}`}
            onClick={() => onChange({ imageFit: "original" })}
            disabled={disabled || isFitToImage}
          >
            Original Size
          </button>
        </div>
        <p className="imgtopdf-setting-helper">
          {isFitToImage
            ? "Each page is sized to its image."
            : settings.imageFit === "fit-to-page"
            ? "Whole image visible, nothing cropped."
            : settings.imageFit === "fill-page"
            ? "Image covers the page; edges may be cropped."
            : "Natural size (96 DPI); larger images are scaled down to fit."}
        </p>
      </div>

      {/* 4. Page Margins */}
      <div className="imgtopdf-setting-group">
        <label className="imgtopdf-setting-title">
          <span className="imgtopdf-setting-num">4</span>
          Page Margins
        </label>
        <div
          className="imgtopdf-segmented-control"
          role="radiogroup"
          aria-label="Page Margins"
        >
          {(["none", "small", "large"] as PageMarginPreset[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={settings.margin === m}
              className={`imgtopdf-segmented-btn ${settings.margin === m ? "is-active" : ""}`}
              onClick={() => onChange({ margin: m })}
              disabled={disabled}
            >
              {MARGINS_PT[m].label}
            </button>
          ))}
        </div>
        <p className="imgtopdf-setting-helper">
          {settings.margin === "none"
            ? "Edge to edge with 0 pt padding"
            : settings.margin === "small"
            ? "18 pt padding around content"
            : "54 pt generous padding around content"}
        </p>
      </div>
    </div>
  )
}
