import { buildPdfDocumentBytes, PdfDocumentInput, sanitizePdfFileName } from './pdfGenerator';

/**
 * Triggers a genuine PDF download.
 * Uses a same-origin POST form to `/api/documents/pdf` (which replies with
 * `Content-Type: application/pdf` and `Content-Disposition: attachment`)
 * so Android Chrome & preview iframes handle the `.pdf` download natively
 * without leaving the current SPA view. Falls back to client-side Blob PDF
 * only when running outside HTTP/HTTPS.
 */
export function triggerPdfDownload(
  input: PdfDocumentInput,
  externalDownloadUrl?: string
): void {
  const safeFilename = sanitizePdfFileName(input.filename, input.title);

  if (
    externalDownloadUrl &&
    externalDownloadUrl !== '#' &&
    !externalDownloadUrl.startsWith('blob:') &&
    (externalDownloadUrl.startsWith('http://') ||
      externalDownloadUrl.startsWith('https://') ||
      externalDownloadUrl.startsWith('/'))
  ) {
    const a = document.createElement('a');
    a.href = externalDownloadUrl;
    a.download = safeFilename;
    a.rel = 'noopener noreferrer';
    a.className = 'hidden';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
    return;
  }

  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/api/documents/pdf';
    form.target = '_self';
    form.className = 'hidden';

    const payloadInput = document.createElement('input');
    payloadInput.type = 'hidden';
    payloadInput.name = 'payload';
    payloadInput.value = JSON.stringify({ ...input, filename: safeFilename });

    form.appendChild(payloadInput);
    document.body.appendChild(form);
    form.submit();
    setTimeout(() => form.remove(), 2000);
    return;
  }

  const pdfBytes = buildPdfDocumentBytes({ ...input, filename: safeFilename });
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = safeFilename;
  a.className = 'hidden';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 60_000);
}
