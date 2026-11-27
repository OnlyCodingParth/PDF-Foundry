import { LIMITS } from "./image-to-pdf-config"

export type SupportedImageFormat = "jpeg" | "png" | "webp"

export interface DecodedImageMeta {
  format: SupportedImageFormat
  width: number // Orientation-corrected width
  height: number // Orientation-corrected height
  exifOrientation: number // 1..8
  thumbnailUrl: string
  file: File
  sizeBytes: number
  id: string
}

/**
 * Detects image file signature from magic bytes.
 */
export async function detectImageSignature(
  file: File
): Promise<{ format: SupportedImageFormat | null; error?: string }> {
  if (file.size < 4) {
    return { format: null, error: `'${file.name}' is too small or empty.` }
  }

  const headerBuf = await file.slice(0, 16).arrayBuffer()
  const bytes = new Uint8Array(headerBuf)

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { format: "jpeg" }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { format: "png" }
  }

  // WEBP: RIFF at 0..3 and WEBP at 8..11
  const riffStr = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
  const webpStr = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
  if (riffStr === "RIFF" && webpStr === "WEBP") {
    return { format: "webp" }
  }

  // Check for common unsupported formats to provide helpful messages
  const gifStr = String.fromCharCode(bytes[0], bytes[1], bytes[2])
  if (gifStr === "GIF") {
    return { format: null, error: "GIF format isn't supported. Export it as JPG or PNG." }
  }
  const ftypStr = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7])
  if (ftypStr === "ftyp") {
    return { format: null, error: "HEIC/HEIF format isn't supported. Export it as JPG or PNG." }
  }
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return { format: null, error: "BMP format isn't supported. Export it as JPG or PNG." }
  }
  if ((bytes[0] === 0x49 && bytes[1] === 0x49) || (bytes[0] === 0x4d && bytes[1] === 0x4d)) {
    return { format: null, error: "TIFF format isn't supported. Export it as JPG or PNG." }
  }

  return { format: null, error: "This format isn't supported. Export it as JPG or PNG." }
}

/**
 * Parses EXIF Orientation tag (0x0112) from JPEG bytes.
 */
export function parseJpegExifOrientation(bytes: Uint8Array): number {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1

  let offset = 2
  const len = bytes.length

  while (offset + 4 < len) {
    if (bytes[offset] !== 0xff) break
    const marker = bytes[offset + 1]

    if (marker === 0xd9 || marker === 0xda) break // EOI or SOS

    const segmentLength = (bytes[offset + 2] << 8) | bytes[offset + 3]
    if (segmentLength < 2) break

    // APP1 Marker: 0xFFE1
    if (marker === 0xe1 && offset + 10 < len) {
      // Check Exif header "Exif\0\0"
      if (
        bytes[offset + 4] === 0x45 &&
        bytes[offset + 5] === 0x78 &&
        bytes[offset + 6] === 0x69 &&
        bytes[offset + 7] === 0x66 &&
        bytes[offset + 8] === 0x00 &&
        bytes[offset + 9] === 0x00
      ) {
        const tiffOffset = offset + 10
        if (tiffOffset + 8 < len) {
          const isLittleEndian =
            bytes[tiffOffset] === 0x49 && bytes[tiffOffset + 1] === 0x49
          const isBigEndian =
            bytes[tiffOffset] === 0x4d && bytes[tiffOffset + 1] === 0x4d

          if (isLittleEndian || isBigEndian) {
            const readUint16 = (o: number) =>
              isLittleEndian
                ? bytes[o] | (bytes[o + 1] << 8)
                : (bytes[o] << 8) | bytes[o + 1]
            const readUint32 = (o: number) =>
              isLittleEndian
                ? bytes[o] |
                  (bytes[o + 1] << 8) |
                  (bytes[o + 2] << 16) |
                  (bytes[o + 3] << 24)
                : (bytes[o] << 24) |
                  (bytes[o + 1] << 16) |
                  (bytes[o + 2] << 8) |
                  bytes[o + 3]

            const ifd0Offset = readUint32(tiffOffset + 4)
            const entriesOffset = tiffOffset + ifd0Offset

            if (entriesOffset + 2 < len) {
              const numEntries = readUint16(entriesOffset)
              for (let i = 0; i < numEntries; i++) {
                const entry = entriesOffset + 2 + i * 12
                if (entry + 12 > len) break
                const tag = readUint16(entry)
                if (tag === 0x0112) {
                  // Orientation tag
                  const val = readUint16(entry + 8)
                  if (val >= 1 && val <= 8) return val
                }
              }
            }
          }
        }
      }
    }

    offset += 2 + segmentLength
  }

  return 1
}

/**
 * Decodes image file to obtain orientation-corrected dimensions and a thumbnail URL.
 */
export async function decodeAndThumbnailImage(
  file: File,
  format: SupportedImageFormat
): Promise<{
  width: number
  height: number
  exifOrientation: number
  thumbnailUrl: string
}> {
  let exifOrientation = 1
  if (format === "jpeg") {
    try {
      const buf = await file.slice(0, 128 * 1024).arrayBuffer()
      exifOrientation = parseJpegExifOrientation(new Uint8Array(buf))
    } catch {}
  }

  // Attempt createImageBitmap with imageOrientation: "from-image"
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" })
      const width = bmp.width
      const height = bmp.height

      // Scale thumbnail down to longest side THUMB_MAX_SIDE
      const maxSide = Math.max(width, height)
      const scale = Math.min(1, LIMITS.THUMB_MAX_SIDE / maxSide)
      const tw = Math.max(1, Math.round(width * scale))
      const th = Math.max(1, Math.round(height * scale))

      const canvas = document.createElement("canvas")
      canvas.width = tw
      canvas.height = th
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Could not create canvas context")

      ctx.drawImage(bmp, 0, 0, tw, th)
      bmp.close()

      const thumbnailUrl = await new Promise<string>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(URL.createObjectURL(blob))
          else resolve("")
        }, "image/jpeg", 0.82)
      })

      canvas.width = 0
      canvas.height = 0

      if (thumbnailUrl) {
        return { width, height, exifOrientation, thumbnailUrl }
      }
    } catch {}
  }

  // Fallback: <img> tag decoding
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      let width = img.naturalWidth
      let height = img.naturalHeight

      // If EXIF orientation calls for 90 or 270 rotation (5, 6, 7, 8)
      if ([5, 6, 7, 8].includes(exifOrientation)) {
        const tmp = width
        width = height
        height = tmp
      }

      const maxSide = Math.max(width, height)
      const scale = Math.min(1, LIMITS.THUMB_MAX_SIDE / maxSide)
      const tw = Math.max(1, Math.round(width * scale))
      const th = Math.max(1, Math.round(height * scale))

      const canvas = document.createElement("canvas")
      canvas.width = tw
      canvas.height = th
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        URL.revokeObjectURL(objectUrl)
        return reject(new Error("Canvas context failed"))
      }

      ctx.drawImage(img, 0, 0, tw, th)
      URL.revokeObjectURL(objectUrl)

      canvas.toBlob((blob) => {
        canvas.width = 0
        canvas.height = 0
        if (blob) {
          resolve({
            width,
            height,
            exifOrientation,
            thumbnailUrl: URL.createObjectURL(blob),
          })
        } else {
          reject(new Error("Thumbnail blob failed"))
        }
      }, "image/jpeg", 0.82)
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error(`'${file.name}' could not be decoded. The image may be corrupted.`))
    }

    img.src = objectUrl
  })
}
