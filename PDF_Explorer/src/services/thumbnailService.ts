let activeRenders = 0
const MAX_CONCURRENT_RENDERS = 2
const renderQueue: (() => void)[] = []

function acquireSlot(): Promise<void> {
  return new Promise((resolve) => {
    if (activeRenders < MAX_CONCURRENT_RENDERS) {
      activeRenders++
      resolve()
    } else {
      renderQueue.push(() => {
        activeRenders++
        resolve()
      })
    }
  })
}

function releaseSlot() {
  activeRenders--
  if (renderQueue.length > 0) {
    const next = renderQueue.shift()
    if (next) next()
  }
}

let pdfjsModule: any = null

export async function getPdfJs() {
  if (pdfjsModule) return pdfjsModule

  const pdfjs = await import("pdfjs-dist")
  try {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.mjs",
      import.meta.url
    ).toString()
  } catch {
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version || "6.5.438"}/build/pdf.worker.min.mjs`
  }

  pdfjsModule = pdfjs
  return pdfjs
}

export async function generatePage1Thumbnail(
  file: File,
  targetWidth = 160
): Promise<string | null> {
  await acquireSlot()
  try {
    const pdfjs = await getPdfJs()
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
    })

    const pdfDoc = await loadingTask.promise
    const page = await pdfDoc.getPage(1)

    const unscaledViewport = page.getViewport({ scale: 1.0 })
    const scale = targetWidth / unscaledViewport.width
    const viewport = page.getViewport({ scale })

    const canvas = document.createElement("canvas")
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)

    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return null

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise

    return canvas.toDataURL("image/jpeg", 0.82)
  } catch (error) {
    console.warn("Could not render page-1 thumbnail for", file.name, error)
    return null
  } finally {
    releaseSlot()
  }
}
