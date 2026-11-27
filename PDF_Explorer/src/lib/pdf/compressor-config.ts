export type CompressionLevel = "light" | "balanced" | "strong"

export interface CompressionLevelConfig {
  id: CompressionLevel
  label: string
  sublabel: string
  isRecommended?: boolean
  scale?: number // for rasterizing (DPI / 72)
  quality?: number // JPEG quality 0.0 - 1.0
  note: string
}

export const COMPRESSOR_CONFIG = {
  MAX_FILE_BYTES: 100 * 1024 * 1024, // 100 MB
  MAX_FILE_MB: 100,
  MAX_PAGES_RASTER: 200,
  MIN_REDUCTION_PERCENT: 2,
  MAX_CANVAS_DIMENSION: 4096,
  DEFAULT_LEVEL: "balanced" as CompressionLevel,
  LEVELS: {
    light: {
      id: "light",
      label: "Light Compression",
      sublabel: "Better quality, smaller reduction",
      note: "Lossless optimization. Savings may be small for already-optimized files.",
    },
    balanced: {
      id: "balanced",
      label: "Balanced Compression",
      sublabel: "Recommended balance",
      isRecommended: true,
      scale: 150 / 72, // ~150 DPI
      quality: 0.72,
      note: "This level converts pages to images. Text will no longer be selectable or searchable.",
    },
    strong: {
      id: "strong",
      label: "Strong Compression",
      sublabel: "Maximum size reduction",
      scale: 100 / 72, // ~100 DPI
      quality: 0.5,
      note: "This level converts pages to images. Text will no longer be selectable or searchable.",
    },
  } as Record<CompressionLevel, CompressionLevelConfig>,
} as const
