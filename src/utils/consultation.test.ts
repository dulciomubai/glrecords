import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateConsultationBooking,
  buildQuotePayloadFromConsultation,
} from './consultation';

test('validateConsultationBooking rejects incomplete details and accepts valid booking', () => {
  assert.ok(
    validateConsultationBooking({
      clientName: 'A',
      clientEmail: 'ana@exemplo.mz',
      clientPhone: '+258 84 123 4567',
      serviceTopic: 'Design Gráfico',
      preferredDate: '2026-12-20',
      preferredTime: '10:00',
      modality: 'Presencial (Xai-Xai EN1)',
    })
  );

  assert.equal(
    validateConsultationBooking({
      clientName: 'Ana Sitoe',
      clientEmail: 'ana@exemplo.mz',
      clientPhone: '+258 84 123 4567',
      serviceTopic: 'Produção Editorial',
      preferredDate: '2026-12-20',
      preferredTime: '10:00',
      modality: 'Videochamada Online',
      notes: 'Maquetização de livro de 180 páginas.',
    }),
    null
  );
});

test('buildQuotePayloadFromConsultation maps booking fields cleanly for Firestore quotes', () => {
  const payload = buildQuotePayloadFromConsultation(
    {
      clientName: 'Ana Sitoe',
      clientEmail: 'ana@exemplo.mz',
      clientPhone: '+258 84 123 4567',
      organization: 'Editora Sul',
      serviceTopic: 'Paginação de Livro',
      preferredDate: '2026-12-22',
      preferredTime: '14:30',
      modality: 'Presencial (Xai-Xai EN1)',
      notes: 'Revisão final e orçamento.',
    },
    'CONS-123456'
  );

  assert.equal(payload.serviceType, 'Consulta: Paginação de Livro');
  assert.equal(payload.timeline, '2026-12-22 · 14:30');
  assert.ok(payload.description.includes('Ref. CONS-123456'));
  assert.ok(payload.description.includes('Revisão final e orçamento.'));
});
