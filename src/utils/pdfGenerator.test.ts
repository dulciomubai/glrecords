import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPdfDocumentBytes,
  encodeWinAnsiPdfText,
  sanitizePdfFileName,
} from './pdfGenerator';

test('sanitizePdfFileName ensures clean .pdf extension and strips accents', () => {
  assert.equal(
    sanitizePdfFileName('Poluição_sonora.pdf', 'fallback'),
    'Poluicao_sonora.pdf'
  );
  assert.equal(
    sanitizePdfFileName('documento.txt', 'fallback'),
    'documento.pdf'
  );
  assert.equal(
    sanitizePdfFileName('', 'Comunicado Especial G-EL'),
    'Comunicado_Especial_G-EL.pdf'
  );
});

test('encodeWinAnsiPdfText escapes PDF delimiters and preserves Portuguese WinAnsi codes', () => {
  const encoded = encodeWinAnsiPdfText('Edição (Nº 18) — "Vozes & Letras"');
  assert.match(encoded, /\\\(N\\272 18\\\)/);
  assert.match(encoded, /Edi\\347\\343o/);
  assert.match(encoded, /\\227/); // em-dash WinAnsi 0x97 = octal 227
});

test('buildPdfDocumentBytes produces valid PDF 1.4 header, xref offsets, and %%EOF', () => {
  const bytes = buildPdfDocumentBytes({
    filename: 'teste.pdf',
    title: 'Poluição sonora na cidade de Xai-Xai',
    categoryLabel: 'Notícia Institucional',
    author: 'Redacção G-EL Records',
    date: '18 Dezembro 2026',
    subtitle: 'Reportagem especial sobre saúde pública e ambiente urbano.',
    sections: [
      {
        heading: 'Resumo Executivo',
        body: 'A poluição sonora urbana tem crescido de forma preocupante nos principais corredores comerciais da cidade de Xai-Xai.\n\nÉ urgente adoptar medidas de fiscalização e sensibilização comunitária.',
      },
    ],
  });

  const latin1 = Buffer.from(bytes).toString('latin1');
  assert.ok(latin1.startsWith('%PDF-1.4\n'), 'Must start with %PDF-1.4');
  assert.ok(latin1.trimEnd().endsWith('%%EOF'), 'Must end with %%EOF');

  // Verify xref offsets point to exact "<id> 0 obj" byte positions
  const startxrefMatch = latin1.match(/startxref\n(\d+)\n%%EOF/);
  assert.ok(startxrefMatch, 'Must contain startxref');
  const xrefPos = Number(startxrefMatch[1]);
  assert.equal(latin1.slice(xrefPos, xrefPos + 4), 'xref');

  const xrefSection = latin1.slice(xrefPos);
  const entryMatches = [...xrefSection.matchAll(/^(\d{10}) 00000 n $/gm)];
  assert.ok(entryMatches.length >= 7, 'Must have at least 7 object xref entries');

  entryMatches.forEach((match, idx) => {
    const objId = idx + 1;
    const offset = Number(match[1]);
    assert.ok(
      latin1.slice(offset).startsWith(`${objId} 0 obj\n`),
      `Object ${objId} offset ${offset} must point to "${objId} 0 obj"`
    );
  });
});

test('buildPdfDocumentBytes automatically paginates long documents across multiple pages', () => {
  const longParagraph = Array.from({ length: 55 }, (_, i) =>
    `Parágrafo ${i + 1}: A G-EL Records promove a leitura, a cultura editorial e a produção audiovisual em Moçambique com rigor tipográfico.`
  ).join('\n\n');

  const bytes = buildPdfDocumentBytes({
    filename: 'longo.pdf',
    title: 'Dossier Completo de Produção Cultural 2026',
    categoryLabel: 'Reportagem Especial',
    author: 'Conselho Editorial',
    date: '2026',
    sections: [{ body: longParagraph }],
  });

  const latin1 = Buffer.from(bytes).toString('latin1');
  const countMatch = latin1.match(/\/Type \/Pages \/Kids \[[^\]]+\] \/Count (\d+)/);
  assert.ok(countMatch, 'Must declare /Pages /Count');
  assert.ok(Number(countMatch[1]) >= 2, 'Long document must span at least 2 pages');
  assert.ok(latin1.includes('P\\341gina 2 de '), 'Must include page 2 footer');
});
