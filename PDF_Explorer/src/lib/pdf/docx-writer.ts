import { zipSync, strToU8 } from "fflate"

export interface DocxSpan {
  text: string
  bold?: boolean
  italic?: boolean
  fontFamily?: string
  fontSizePt?: number
  hasTab?: boolean
}

export interface DocxParagraph {
  spans: DocxSpan[]
  styleId?: "Normal" | "Heading1" | "Heading2" | "Heading3" | "Title" | "ListParagraph"
  alignment?: "left" | "center" | "right" | "both"
  leftIndentTwips?: number
  hangingIndentTwips?: number
  spaceBeforeTwips?: number
  spaceAfterTwips?: number
  lineSpacingTwips?: number
  tabStopsTwips?: number[]
}

export interface DocxTableCell {
  paragraphs: DocxParagraph[]
  widthTwips: number
}

export interface DocxTableRow {
  cells: DocxTableCell[]
}

export interface DocxTable {
  rows: DocxTableRow[]
}

export type DocxBlock =
  | { type: "paragraph"; paragraph: DocxParagraph }
  | { type: "table"; table: DocxTable }

export interface DocxSection {
  blocks: DocxBlock[]
  pageWidthTwips: number
  pageHeightTwips: number
  isLandscape: boolean
  marginTopTwips: number
  marginBottomTwips: number
  marginLeftTwips: number
  marginRightTwips: number
}

export interface DocxDocumentModel {
  title: string
  sections: DocxSection[]
}

/**
 * Escapes special XML characters and strips illegal XML 1.0 characters.
 */
export function escapeXml(text: string): string {
  // Strip characters illegal in XML 1.0: \u0000-\u0008, \u000B, \u000C, \u000E-\u001F, \uFFFE, \uFFFF
  // Also strip lone surrogates
  const cleaned = text.replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    ""
  )

  return cleaned
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

/**
 * Builds the complete Office Open XML DOCX package as a Blob.
 */
export function buildDocxBlob(docModel: DocxDocumentModel): Blob {
  const files: Record<string, Uint8Array> = {}

  // 1. [Content_Types].xml
  files["[Content_Types].xml"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`)

  // 2. _rels/.rels
  files["_rels/.rels"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`)

  // 3. word/_rels/document.xml.rels
  files["word/_rels/document.xml.rels"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>`)

  // 4. word/settings.xml
  files["word/settings.xml"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:defaultTabStop w:val="720"/>
  <w:characterSpacingControl w:val="doNotCompress"/>
</w:settings>`)

  // 5. word/styles.xml
  files["word/styles.xml"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:lang w:val="en-US"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="160" w:line="240" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>

  <!-- Normal -->
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>

  <!-- Heading 1 -->
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:keepNext/>
      <w:spacing w:before="240" w:after="80"/>
      <w:outlineLvl w:val="0"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="36"/>
      <w:szCs w:val="36"/>
      <w:color w:val="18181B"/>
    </w:rPr>
  </w:style>

  <!-- Heading 2 -->
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:keepNext/>
      <w:spacing w:before="200" w:after="60"/>
      <w:outlineLvl w:val="1"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="28"/>
      <w:szCs w:val="28"/>
      <w:color w:val="27272A"/>
    </w:rPr>
  </w:style>

  <!-- Heading 3 -->
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:keepNext/>
      <w:spacing w:before="160" w:after="40"/>
      <w:outlineLvl w:val="2"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="24"/>
      <w:szCs w:val="24"/>
      <w:color w:val="3F3F46"/>
    </w:rPr>
  </w:style>

  <!-- Title -->
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="280" w:after="120"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="48"/>
      <w:szCs w:val="48"/>
      <w:color w:val="09090B"/>
    </w:rPr>
  </w:style>

  <!-- ListParagraph -->
  <w:style w:type="paragraph" w:styleId="ListParagraph">
    <w:name w:val="List Paragraph"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:ind w:left="720" w:hanging="360"/>
      <w:spacing w:before="0" w:after="60"/>
    </w:pPr>
  </w:style>

  <!-- TableGrid -->
  <w:style w:type="table" w:default="1" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:tblPr>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E4E4E7"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E4E4E7"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="160" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="160" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
  </w:style>
</w:styles>`)

  // 6. docProps/core.xml & docProps/app.xml
  const dateIso = new Date().toISOString()
  const safeTitle = escapeXml(docModel.title || "Converted-Document")
  files["docProps/core.xml"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:dcterms="http://purl.org/dc/terms/"
  xmlns:dcmitype="http://purl.org/dc/dcmitype/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${safeTitle}</dc:title>
  <dc:creator>PDF Foundry</dc:creator>
  <cp:lastModifiedBy>PDF Foundry</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${dateIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${dateIso}</dcterms:modified>
</cp:coreProperties>`)

  files["docProps/app.xml"] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
  xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>PDF Foundry</Application>
</Properties>`)

  // 7. word/document.xml
  files["word/document.xml"] = strToU8(renderDocumentXml(docModel))

  // Zip package using fflate
  const zipBytes = zipSync(files, { level: 6 })
  return new Blob([zipBytes], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  })
}

/**
 * Renders word/document.xml adhering strictly to WordprocessingML schema rules:
 * - Each intermediate section's w:sectPr goes in the last paragraph's w:pPr.
 * - The final section's w:sectPr is the final child of w:body.
 * - Every w:tc contains at least one w:p.
 */
function renderDocumentXml(docModel: DocxDocumentModel): string {
  const sections = docModel.sections.length > 0 ? docModel.sections : [createDefaultSection()]
  let bodyXml = ""

  for (let sIdx = 0; sIdx < sections.length; sIdx++) {
    const section = sections[sIdx]
    const isLastSection = sIdx === sections.length - 1

    // Flatten blocks
    const blocks = section.blocks.length > 0 ? section.blocks : [
      { type: "paragraph" as const, paragraph: { spans: [{ text: "" }] } }
    ]

    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
      const block = blocks[bIdx]
      const isLastBlockInSection = bIdx === blocks.length - 1

      if (block.type === "paragraph") {
        const attachSectPr = isLastBlockInSection && !isLastSection
        bodyXml += renderParagraphXml(
          block.paragraph,
          attachSectPr ? renderSectPrXml(section, false) : undefined
        )
      } else if (block.type === "table") {
        bodyXml += renderTableXml(block.table)
        // If table was the last block in a non-final section, emit an empty paragraph to carry sectPr
        if (isLastBlockInSection && !isLastSection) {
          bodyXml += renderParagraphXml(
            { spans: [] },
            renderSectPrXml(section, false)
          )
        }
      }
    }

    if (isLastSection) {
      bodyXml += renderSectPrXml(section, true)
    }
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyXml}
  </w:body>
</w:document>`
}

function renderParagraphXml(p: DocxParagraph, attachedSectPrXml?: string): string {
  let pPrXml = ""

  if (p.styleId && p.styleId !== "Normal") {
    pPrXml += `<w:pStyle w:val="${p.styleId}"/>`
  }

  if (p.alignment && p.alignment !== "left") {
    pPrXml += `<w:jc w:val="${p.alignment}"/>`
  }

  if (p.leftIndentTwips !== undefined || p.hangingIndentTwips !== undefined) {
    const left = p.leftIndentTwips ?? 0
    const hanging = p.hangingIndentTwips
    if (hanging !== undefined) {
      pPrXml += `<w:ind w:left="${Math.round(left)}" w:hanging="${Math.round(hanging)}"/>`
    } else if (left > 0) {
      pPrXml += `<w:ind w:left="${Math.round(left)}"/>`
    }
  }

  if (
    p.spaceBeforeTwips !== undefined ||
    p.spaceAfterTwips !== undefined ||
    p.lineSpacingTwips !== undefined
  ) {
    const before = p.spaceBeforeTwips ?? 0
    const after = p.spaceAfterTwips ?? 0
    const line = p.lineSpacingTwips
    if (line !== undefined) {
      pPrXml += `<w:spacing w:before="${Math.round(before)}" w:after="${Math.round(after)}" w:line="${Math.round(line)}" w:lineRule="exact"/>`
    } else {
      pPrXml += `<w:spacing w:before="${Math.round(before)}" w:after="${Math.round(after)}"/>`
    }
  }

  if (p.tabStopsTwips && p.tabStopsTwips.length > 0) {
    let tabsInner = ""
    for (const stop of p.tabStopsTwips) {
      tabsInner += `<w:tab w:val="left" w:pos="${Math.round(stop)}"/>`
    }
    pPrXml += `<w:tabs>${tabsInner}</w:tabs>`
  }

  if (attachedSectPrXml) {
    pPrXml += attachedSectPrXml
  }

  let runsXml = ""
  for (const span of p.spans) {
    runsXml += renderRunXml(span)
  }

  const pPrWrapper = pPrXml ? `<w:pPr>${pPrXml}</w:pPr>` : ""
  return `<w:p>${pPrWrapper}${runsXml}</w:p>`
}

function renderRunXml(span: DocxSpan): string {
  let rPrXml = ""

  const font = span.fontFamily || "Calibri"
  rPrXml += `<w:rFonts w:ascii="${escapeXml(font)}" w:hAnsi="${escapeXml(font)}" w:cs="${escapeXml(font)}" w:eastAsia="${escapeXml(font)}"/>`

  if (span.bold) {
    rPrXml += `<w:b/><w:bCs/>`
  }
  if (span.italic) {
    rPrXml += `<w:i/><w:iCs/>`
  }
  if (span.fontSizePt !== undefined) {
    const halfPts = Math.round(span.fontSizePt * 2)
    rPrXml += `<w:sz w:val="${halfPts}"/><w:szCs w:val="${halfPts}"/>`
  }

  const tabXml = span.hasTab ? `<w:tab/>` : ""
  const textXml = span.text ? `<w:t xml:space="preserve">${escapeXml(span.text)}</w:t>` : ""

  return `<w:r><w:rPr>${rPrXml}</w:rPr>${tabXml}${textXml}</w:r>`
}

function renderTableXml(table: DocxTable): string {
  let rowsXml = ""
  for (const row of table.rows) {
    let cellsXml = ""
    for (const cell of row.cells) {
      let cellParasXml = ""
      for (const p of cell.paragraphs) {
        cellParasXml += renderParagraphXml(p)
      }
      if (!cellParasXml) {
        cellParasXml = `<w:p/>`
      }
      cellsXml += `<w:tc>
        <w:tcPr><w:tcW w:w="${Math.round(cell.widthTwips)}" w:type="dxa"/></w:tcPr>
        ${cellParasXml}
      </w:tc>`
    }
    rowsXml += `<w:tr>${cellsXml}</w:tr>`
  }

  return `<w:tbl>
    <w:tblPr>
      <w:tblStyle w:val="TableGrid"/>
      <w:tblW w:w="0" w:type="auto"/>
    </w:tblPr>
    ${rowsXml}
  </w:tbl>`
}

function renderSectPrXml(section: DocxSection, isFinal: boolean): string {
  const orientAttr = section.isLandscape ? ` w:orient="landscape"` : ""
  const typeXml = isFinal ? "" : `<w:type w:val="nextPage"/>`

  return `<w:sectPr>
    ${typeXml}
    <w:pgSz w:w="${Math.round(section.pageWidthTwips)}" w:h="${Math.round(section.pageHeightTwips)}"${orientAttr}/>
    <w:pgMar w:top="${Math.round(section.marginTopTwips)}" w:bottom="${Math.round(section.marginBottomTwips)}" w:left="${Math.round(section.marginLeftTwips)}" w:right="${Math.round(section.marginRightTwips)}"/>
  </w:sectPr>`
}

function createDefaultSection(): DocxSection {
  return {
    blocks: [{ type: "paragraph", paragraph: { spans: [{ text: "" }] } }],
    pageWidthTwips: 11906, // A4
    pageHeightTwips: 16838,
    isLandscape: false,
    marginTopTwips: 1440,
    marginBottomTwips: 1440,
    marginLeftTwips: 1440,
    marginRightTwips: 1440,
  }
}
