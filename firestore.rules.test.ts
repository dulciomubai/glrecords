import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  isValidDocumentId,
  sanitizeDocumentId,
  validatePortfolioInput,
  validatePublicationInput,
  validateMultimediaInput,
  validateQuoteInput,
  validateDonationInput,
  validateRegistrationInput,
  resolveCatalogList,
} from './src/utils/firestoreValidation';

const rulesContent = fs.readFileSync('./firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('./firebase-blueprint.json', 'utf8'));

test('firestore.rules enforces default-deny safety net and required security gates', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /dulciomubai5@gmail\.com/);
  assert.match(rulesContent, /infogelrecords@gmail\.com/);
  assert.match(rulesContent, /allow get: if isValidId\(regId\) && isAdmin\(\);/);
  assert.match(rulesContent, /allow list: if isAdmin\(\);/);
  assert.match(rulesContent, /incoming\(\)\.status == 'pendente'/);
  assert.match(rulesContent, /incoming\(\)\.status == 'novo'/);
});

test('every collection in firebase-blueprint.json has a matching rules block in firestore.rules', () => {
  const paths = Object.keys(blueprint.firestore);
  for (const path of paths) {
    const segments = path.split('/').filter(Boolean);
    const leafCollection = segments.filter((_, idx) => idx % 2 === 0).pop();
    assert.ok(
      rulesContent.includes(`match /${leafCollection}/`),
      `Missing match block for /${leafCollection}/ in firestore.rules`
    );
  }
  assert.match(rulesContent, /match \/media_assets\/\{assetId\}/);
  assert.match(rulesContent, /match \/chunks\/\{chunkId\}/);
});

test('Dirty Dozen payload guards reject poisoned IDs, oversized images, and invalid submissions', () => {
  assert.equal(isValidDocumentId('bad/id'), false);
  assert.equal(isValidDocumentId('a'.repeat(129)), false);
  assert.equal(isValidDocumentId('port-1797494825804'), true);
  assert.equal(sanitizeDocumentId('bad/id with spaces'), 'bad-id-with-spaces');

  const oversizedPhotoErr = validatePortfolioInput({
    title: 'Campanha',
    category: 'publicidade',
    client: 'Marca X',
    year: '2026',
    description: 'Descrição válida',
    image: 'x'.repeat(300001),
    tags: ['Publicidade'],
    scope: ['Arte'],
  });
  assert.ok(oversizedPhotoErr);

  const validPhotoErr = validatePortfolioInput({
    title: 'Campanha Visual Xai-Xai',
    category: 'publicidade',
    client: 'Marca X',
    year: '2026',
    description: 'Descrição válida da campanha',
    image: 'https://example.com/foto.jpg',
    tags: ['Publicidade'],
    scope: ['Fotografia'],
  });
  assert.equal(validPhotoErr, null);

  assert.ok(
    validateDonationInput({
      donorName: 'Teste',
      donorContact: '+258 84 000 0000',
      amount: -10,
      currency: 'MT',
      method: 'mkesh',
      purpose: 'Equipa',
    })
  );

  assert.ok(
    validateRegistrationInput({
      opportunityId: '../evil',
      opportunityTitle: 'Concurso',
      candidateName: 'Ana',
      candidateEmail: 'ana@example.com',
      candidatePhone: '+258 84 000 0000',
      formData: {},
    })
  );

  assert.ok(
    validateQuoteInput({
      clientName: 'Empresa',
      clientEmail: 'invalido',
      clientPhone: '840000000',
      serviceType: 'Design',
      budgetRange: 'Médio',
      timeline: '30 dias',
      description: 'Pedido',
    })
  );

  assert.equal(
    validatePublicationInput({
      title: 'Nova Notícia Oficial',
      type: 'noticia',
      author: 'Redacção',
      date: 'Hoje',
      readTime: '3 min',
      excerpt: 'Resumo',
      content: 'Conteúdo completo da notícia.',
      coverImage: 'https://example.com/capa.jpg',
      downloadAllowed: true,
    }),
    null
  );

  assert.equal(
    validateMultimediaInput({
      title: 'Spot Comercial 30s',
      category: 'spot',
      duration: '0:30',
      videoUrl: '/api/media/spot-1.mp4',
      thumbnail: 'https://example.com/thumb.jpg',
      client: 'Marca Y',
      releaseYear: '2026',
      description: 'Spot institucional',
    }),
    null
  );
});

test('resolveCatalogList shows remote Firestore items as source of truth once seeded or populated', () => {
  const initial = [{ id: 'p1' }, { id: 'p2' }];
  const remote = [{ id: 'p-new' }];

  assert.deepEqual(resolveCatalogList([], initial, false, false), initial);
  assert.deepEqual(resolveCatalogList([], initial, false, true), initial);
  assert.deepEqual(resolveCatalogList(remote, initial, false, true), remote);
  assert.deepEqual(resolveCatalogList([], initial, true, true), []);
});
