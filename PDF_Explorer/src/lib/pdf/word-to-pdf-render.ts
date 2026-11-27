/**
 * Isolated iframe rendering for DOCX documents using docx-preview
 */

export interface RenderIframeContainer {
  iframe: HTMLIFrameElement
  container: HTMLDivElement
  cleanup: () => void
}

export async function createIsolatedDocxIframe(): Promise<RenderIframeContainer> {
  const iframe = document.createElement("iframe")
  iframe.setAttribute("sandbox", "allow-same-origin")
  iframe.setAttribute("aria-hidden", "true")
  iframe.setAttribute("tabindex", "-1")

  // Position off-screen
  iframe.style.position = "fixed"
  iframe.style.left = "-10000px"
  iframe.style.top = "0"
  iframe.style.width = "1200px"
  iframe.style.height = "1600px"
  iframe.style.border = "none"
  iframe.style.visibility = "hidden"
  iframe.style.pointerEvents = "none"

  document.body.appendChild(iframe)

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
  if (!iframeDoc) {
    iframe.remove()
    throw new Error("Unable to create isolated render iframe")
  }

  // Populate basic iframe HTML
  iframeDoc.open()
  iframeDoc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    /* Reset & base isolation */
    *, *::before, *::after {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #000000;
      font-family: Calibri, Carlito, "Segoe UI", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    img, svg {
      max-width: 100% !important;
      height: auto !important;
    }
    table {
      max-width: 100% !important;
      border-collapse: collapse;
    }
    /* docx-preview styling additions */
    .docx-wrapper {
      background: transparent !important;
      padding: 0 !important;
    }
    section.docx {
      background: #FFFFFF !important;
      box-shadow: none !important;
      margin: 0 0 20px 0 !important;
    }
  </style>
</head>
<body>
  <div id="docx-mount"></div>
</body>
</html>`)
  iframeDoc.close()

  const mount = iframeDoc.getElementById("docx-mount") as HTMLDivElement

  const cleanup = () => {
    try {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe)
      }
    } catch {
      // Ignored
    }
  }

  return {
    iframe,
    container: mount,
    cleanup,
  }
}

export async function renderDocxToIframe(
  buffer: ArrayBuffer,
  container: HTMLDivElement
): Promise<void> {
  const { renderAsync } = await import("docx-preview")

  // docx-preview renderAsync call
  await renderAsync(buffer, container, undefined, {
    inWrapper: false,
    breakPages: true,
    ignoreLastRenderedPageBreak: true,
    ignoreWidth: false,
    ignoreHeight: false,
    useBase64URL: true,
    renderHeaders: true,
    renderFooters: true,
    renderFootnotes: true,
    renderEndnotes: true,
    renderChanges: false,
    renderComments: false,
  })

  // Ensure iframe fonts are fully loaded
  const doc = container.ownerDocument
  if (doc?.fonts?.ready) {
    try {
      await doc.fonts.ready
    } catch {
      // Ignore font wait timeout
    }
  }
}
