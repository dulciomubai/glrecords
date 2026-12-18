export interface PdfDocumentSection {
  heading?: string;
  body: string;
}

export interface PdfDocumentInput {
  filename: string;
  title: string;
  categoryLabel: string;
  author: string;
  date: string;
  subtitle?: string;
  sections: PdfDocumentSection[];
  footerNotice?: string;
}

const PAGE_WIDTH = 595; // A4 width in pt
const PAGE_HEIGHT = 842; // A4 height in pt
const MARGIN_X = 52;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const TOP_START_Y = PAGE_HEIGHT - 56;
const BOTTOM_LIMIT_Y = 64;

const WINANSI_SPECIAL_MAP: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
};

/**
 * Normalizes and converts arbitrary Unicode text into WinAnsi (Windows-1252)
 * single-byte escaped PDF literal string content (without outer parentheses).
 */
export function encodeWinAnsiPdfText(text: string): string {
  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, '  ')
    .normalize('NFC');

  let out = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    let byteCode: number;

    if (code >= 0x20 && code <= 0x7e) {
      byteCode = code;
    } else if (code >= 0xa0 && code <= 0xff) {
      byteCode = code;
    } else if (WINANSI_SPECIAL_MAP[code] !== undefined) {
      byteCode = WINANSI_SPECIAL_MAP[code];
    } else if (code === 0x0a) {
      byteCode = 0x20;
    } else {
      // Skip UTF-16 low surrogate after non-BMP symbol/emoji
      if (code >= 0xd800 && code <= 0xdbff && i + 1 < normalized.length) {
        const next = normalized.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          i++;
        }
      }
      byteCode = 0x20;
    }

    if (byteCode === 0x28 || byteCode === 0x29 || byteCode === 0x5c) {
      out += '\\' + String.fromCharCode(byteCode);
    } else if (byteCode < 0x20 || byteCode > 0x7e) {
      out += '\\' + byteCode.toString(8).padStart(3, '0');
    } else {
      out += String.fromCharCode(byteCode);
    }
  }
  return out;
}

/**
 * Sanitizes any publication/book filename so it always has a clean `.pdf` extension.
 */
export function sanitizePdfFileName(rawName: string | undefined, fallbackBase: string): string {
  const base = (rawName || fallbackBase || 'documento_gel_records')
    .trim()
    .replace(/\.(pdf|txt|docx?)$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);

  return `${base || 'documento_gel_records'}.pdf`;
}

function estimateCharWidth(fontSize: number, bold: boolean): number {
  return fontSize * (bold ? 0.53 : 0.48);
}

function wrapTextToLines(text: string, maxWidthPt: number, fontSize: number, bold = false): string[] {
  const cleanParagraphs = text.replace(/\r\n/g, '\n').split('\n');
  const maxChars = Math.max(20, Math.floor(maxWidthPt / estimateCharWidth(fontSize, bold)));
  const lines: string[] = [];

  for (const para of cleanParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      if (!currentLine) {
        if (word.length > maxChars) {
          for (let offset = 0; offset < word.length; offset += maxChars) {
            lines.push(word.slice(offset, offset + maxChars));
          }
        } else {
          currentLine = word;
        }
        continue;
      }

      if (currentLine.length + 1 + word.length <= maxChars) {
        currentLine += ` ${word}`;
      } else {
        lines.push(currentLine);
        if (word.length > maxChars) {
          for (let offset = 0; offset < word.length; offset += maxChars) {
            const chunk = word.slice(offset, offset + maxChars);
            if (offset + maxChars < word.length) {
              lines.push(chunk);
            } else {
              currentLine = chunk;
            }
          }
        } else {
          currentLine = word;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

/**
 * Builds a standards-compliant PDF 1.4 binary document (`Uint8Array`)
 * with multi-page layout, WinAnsi Portuguese accents, G-EL Records branding,
 * wrapped paragraphs, and valid xref byte offsets.
 */
export function buildPdfDocumentBytes(input: PdfDocumentInput): Uint8Array {
  const pages: string[][] = [[]];
  let pageIndex = 0;
  let y = TOP_START_Y;

  const ensureSpace = (neededPt: number) => {
    if (y - neededPt < BOTTOM_LIMIT_Y) {
      pages.push([]);
      pageIndex += 1;
      y = PAGE_HEIGHT - 58;
    }
  };

  const pushCmd = (cmd: string) => {
    pages[pageIndex].push(cmd);
  };

  const drawTextLine = (
    text: string,
    x: number,
    baselineY: number,
    fontKey: 'F1' | 'F2' | 'F3',
    fontSize: number,
    rgb: [number, number, number]
  ) => {
    const encoded = encodeWinAnsiPdfText(text);
    pushCmd(
      `BT /${fontKey} ${fontSize} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${baselineY.toFixed(2)} Tm (${encoded}) Tj ET`
    );
  };

  // Top Editorial Brand Bar (Page 1)
  pushCmd(`0.780 0.110 0.150 rg ${MARGIN_X.toFixed(2)} ${(y - 20).toFixed(2)} ${CONTENT_WIDTH.toFixed(2)} 24 re f`);
  drawTextLine(
    'G-EL RECORDS  |  AGENCIA DE COMUNICACAO, PUBLICIDADE E PRODUCAO CULTURAL',
    MARGIN_X + 10,
    y - 11,
    'F2',
    8.5,
    [1, 1, 1]
  );
  y -= 36;

  // Category badge line
  if (input.categoryLabel.trim()) {
    drawTextLine(input.categoryLabel.trim().toUpperCase(), MARGIN_X, y, 'F2', 9, [0.78, 0.11, 0.15]);
    y -= 18;
  }

  // Document Title
  const titleLines = wrapTextToLines(input.title || 'Publicação Oficial', CONTENT_WIDTH, 17, true);
  for (const line of titleLines) {
    ensureSpace(22);
    if (line) {
      drawTextLine(line, MARGIN_X, y, 'F2', 17, [0.22, 0.04, 0.06]);
    }
    y -= 22;
  }
  y -= 2;

  // Optional subtitle / ISBN
  if (input.subtitle && input.subtitle.trim()) {
    const subLines = wrapTextToLines(input.subtitle.trim(), CONTENT_WIDTH, 10.5, false);
    for (const line of subLines) {
      ensureSpace(15);
      if (line) {
        drawTextLine(line, MARGIN_X, y, 'F3', 10.5, [0.42, 0.15, 0.18]);
      }
      y -= 15;
    }
    y -= 2;
  }

  // Metadata line (Author · Date)
  const metaParts = [input.author.trim(), input.date.trim()].filter(Boolean);
  if (metaParts.length > 0) {
    const metaLines = wrapTextToLines(metaParts.join('  •  '), CONTENT_WIDTH, 9.5, false);
    for (const line of metaLines) {
      ensureSpace(14);
      if (line) {
        drawTextLine(line, MARGIN_X, y, 'F1', 9.5, [0.48, 0.18, 0.21]);
      }
      y -= 14;
    }
  }

  // Crimson Divider Rule
  y -= 4;
  pushCmd(`0.880 0.720 0.730 RG 1 w ${MARGIN_X.toFixed(2)} ${y.toFixed(2)} m ${(MARGIN_X + CONTENT_WIDTH).toFixed(2)} ${y.toFixed(2)} l S`);
  y -= 22;

  // Body Sections
  const sections = input.sections.length > 0 ? input.sections : [{ body: '' }];
  for (const section of sections) {
    if (section.heading && section.heading.trim()) {
      ensureSpace(24);
      const headingLines = wrapTextToLines(section.heading.trim(), CONTENT_WIDTH, 12.5, true);
      for (const hLine of headingLines) {
        ensureSpace(18);
        if (hLine) {
          drawTextLine(hLine, MARGIN_X, y, 'F2', 12.5, [0.68, 0.09, 0.13]);
        }
        y -= 17;
      }
      y -= 4;
    }

    const bodyLines = wrapTextToLines(section.body || '', CONTENT_WIDTH, 10.8, false);
    for (const bLine of bodyLines) {
      if (!bLine) {
        y -= 9;
        continue;
      }
      ensureSpace(16);
      drawTextLine(bLine, MARGIN_X, y, 'F1', 10.8, [0.16, 0.09, 0.10]);
      y -= 15.5;
    }

    y -= 10;
  }

  // Stamp running header (pages 2+) and footer on every page
  const totalPages = pages.length;
  const footerText =
    input.footerNotice?.trim() ||
    'G-EL Records · Cidade de Xai-Xai, EN1, Moçambique · Todos os direitos reservados';

  const finalizedStreams: string[] = pages.map((cmds, idx) => {
    const extra: string[] = [];
    if (idx > 0) {
      extra.push(
        `BT /F2 8 Tf 0.700 0.150 0.180 rg 1 0 0 1 ${MARGIN_X.toFixed(2)} ${(PAGE_HEIGHT - 34).toFixed(2)} Tm (${encodeWinAnsiPdfText(input.title.slice(0, 75))}) Tj ET`
      );
      extra.push(
        `0.920 0.800 0.810 RG 0.6 w ${MARGIN_X.toFixed(2)} ${(PAGE_HEIGHT - 40).toFixed(2)} m ${(MARGIN_X + CONTENT_WIDTH).toFixed(2)} ${(PAGE_HEIGHT - 40).toFixed(2)} l S`
      );
    }

    // Footer rule & text
    extra.push(
      `0.900 0.780 0.790 RG 0.6 w ${MARGIN_X.toFixed(2)} 44.00 m ${(MARGIN_X + CONTENT_WIDTH).toFixed(2)} 44.00 l S`
    );
    extra.push(
      `BT /F1 8 Tf 0.450 0.220 0.240 rg 1 0 0 1 ${MARGIN_X.toFixed(2)} 31.00 Tm (${encodeWinAnsiPdfText(footerText.slice(0, 82))}) Tj ET`
    );
    const pageLabel = `Página ${idx + 1} de ${totalPages}`;
    extra.push(
      `BT /F2 8 Tf 0.680 0.090 0.130 rg 1 0 0 1 ${(PAGE_WIDTH - MARGIN_X - 66).toFixed(2)} 31.00 Tm (${encodeWinAnsiPdfText(pageLabel)}) Tj ET`
    );

    return [...extra, ...cmds].join('\n');
  });

  // Assemble PDF Objects:
  // 1: Catalog
  // 2: Pages
  // 3: Helvetica
  // 4: Helvetica-Bold
  // 5: Helvetica-Oblique
  // For each page i: Page object = 6 + i*2, Content stream = 7 + i*2
  const objects: string[] = [];
  const pageObjectIds: number[] = [];

  for (let i = 0; i < finalizedStreams.length; i++) {
    pageObjectIds.push(6 + i * 2);
  }

  objects[1] = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;
  objects[2] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>\nendobj\n`;
  objects[3] = `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`;
  objects[4] = `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`;
  objects[5] = `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>\nendobj\n`;

  for (let i = 0; i < finalizedStreams.length; i++) {
    const pageObjId = 6 + i * 2;
    const contentObjId = 7 + i * 2;
    const streamStr = finalizedStreams[i];

    objects[pageObjId] =
      `${pageObjId} 0 obj\n` +
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjId} 0 R >>\n` +
      `endobj\n`;

    objects[contentObjId] =
      `${contentObjId} 0 obj\n` +
      `<< /Length ${streamStr.length} >>\n` +
      `stream\n${streamStr}\nendstream\n` +
      `endobj\n`;
  }

  const header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  let body = header;
  const offsets: number[] = [0];

  for (let id = 1; id < objects.length; id++) {
    offsets[id] = body.length;
    body += objects[id];
  }

  const xrefOffset = body.length;
  let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) {
    xref += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer =
    `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`;

  const fullPdf = body + xref + trailer;
  const bytes = new Uint8Array(fullPdf.length);
  for (let i = 0; i < fullPdf.length; i++) {
    bytes[i] = fullPdf.charCodeAt(i) & 0xff;
  }

  return bytes;
}
