import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPublicationDateTime,
  parsePublicationDateMs,
  resolvePublicationDisplayDate,
  sortPublicationsNewestFirst,
  type SortablePublication,
} from './publicationSort.ts';

function makePub(overrides: Partial<SortablePublication>): SortablePublication {
  return {
    id: 'pub-test',
    title: 'Teste',
    type: 'noticia',
    author: 'Equipa',
    date: '10 Outubro 2026',
    readTime: '2 min',
    excerpt: 'Resumo',
    content: 'Conteúdo',
    coverImage: '/img.jpg',
    downloadAllowed: false,
    views: 1,
    ...overrides,
  };
}

test('parsePublicationDateMs parses Portuguese textual, ISO, and DD/MM/YYYY · HH:mm dates', () => {
  assert.equal(parsePublicationDateMs('24 Outubro 2026'), Date.UTC(2026, 9, 24));
  assert.equal(parsePublicationDateMs('18 de Outubro de 2026'), Date.UTC(2026, 9, 18));
  assert.equal(parsePublicationDateMs('05 Março 2025'), Date.UTC(2025, 2, 5));
  assert.equal(parsePublicationDateMs('2026-12-18'), Date.UTC(2026, 11, 18));
  assert.equal(parsePublicationDateMs('18/12/2026 · 14:35'), Date.UTC(2026, 11, 18, 14, 35));
  assert.equal(parsePublicationDateMs('Hoje (Recém-publicado)'), null);
});

test('formatPublicationDateTime formats DD/MM/YYYY · HH:mm and resolvePublicationDisplayDate recovers date+time', () => {
  const sample = new Date(2026, 11, 18, 9, 7);
  assert.equal(formatPublicationDateTime(sample), '18/12/2026 · 09:07');

  const alreadyTimed = makePub({ id: 'pub-1', date: '18/12/2026 · 11:20' });
  assert.equal(resolvePublicationDisplayDate(alreadyTimed), '18/12/2026 · 11:20');

  const legacyToday = makePub({
    id: 'pub-1797673600000',
    date: 'Hoje (Recém-publicado)',
    createdAt: sample.getTime(),
  });
  assert.equal(resolvePublicationDisplayDate(legacyToday), '18/12/2026 · 09:07');

  const seeded = makePub({ id: 'pub1', date: '24 Outubro 2026', createdAt: sample.getTime() });
  assert.equal(resolvePublicationDisplayDate(seeded), '24 Outubro 2026');
});

test('sortPublicationsNewestFirst orders from most recent (including hour/minute) to oldest', () => {
  const oldest = makePub({ id: 'pub3', date: '12 Outubro 2026' });
  const middle = makePub({ id: 'pub2', date: '18 Outubro 2026' });
  const earlierSameDay = makePub({ id: 'pub-a', date: '18/12/2026 · 08:10' });
  const laterSameDay = makePub({ id: 'pub-b', date: '18/12/2026 · 16:45' });
  const brandNew = makePub({
    id: 'pub-1797673600000',
    date: 'Hoje (Recém-publicado)',
    createdAt: { seconds: 1797673600, nanoseconds: 0 },
  });

  const sorted = sortPublicationsNewestFirst([oldest, earlierSameDay, middle, brandNew, laterSameDay]);
  assert.deepEqual(
    sorted.map((p) => p.id),
    ['pub-1797673600000', 'pub-b', 'pub-a', 'pub2', 'pub3']
  );
});
