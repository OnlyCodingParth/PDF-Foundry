import { zipSync } from "fflate"

export interface ZipFileInput {
  name: string
  data: Uint8Array
}

/**
 * Creates a ZIP archive containing the provided files using level 0 (store),
 * since PDF files are already compressed.
 */
export function createZipArchive(files: ZipFileInput[]): Blob {
  const zipDataObj: Record<string, Uint8Array> = {}

  for (const file of files) {
    zipDataObj[file.name] = file.data
  }

  const zipped = zipSync(zipDataObj, { level: 0 })
  return new Blob([zipped.buffer], { type: "application/zip" })
}
