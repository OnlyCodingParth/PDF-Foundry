export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

export function sanitizeFilename(filename: string, fallback = "document.pdf"): string {
  let cleaned = filename.trim().replace(/[\\/:*?"<>|]/g, "_")
  if (!cleaned) return fallback
  if (!cleaned.toLowerCase().endsWith(".pdf")) {
    cleaned += ".pdf"
  }
  return cleaned
}
