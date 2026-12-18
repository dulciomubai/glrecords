import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDonationAmount,
  formatDonationAmount,
  validateDonationForm,
  buildDonationWhatsAppUrl,
} from './donation';

test('parseDonationAmount parses integers, decimals with comma, and rejects invalid values', () => {
  assert.equal(parseDonationAmount('1000'), 1000);
  assert.equal(parseDonationAmount(' 250,50 '), 250.5);
  assert.equal(parseDonationAmount('0'), null);
  assert.equal(parseDonationAmount('-100'), null);
  assert.equal(parseDonationAmount('abc'), null);
  assert.equal(parseDonationAmount(''), null);
});

test('validateDonationForm enforces minimum amounts and required contact fields', () => {
  const invalidAmount = validateDonationForm({
    donorName: 'Carlos',
    donorContact: '+258 84 111 2222',
    rawAmount: '20',
    currency: 'MT',
    method: 'mkesh',
  });
  assert.equal(invalidAmount.valid, false);
  assert.ok(invalidAmount.error);

  const missingName = validateDonationForm({
    donorName: '   ',
    donorContact: '+258 84 111 2222',
    rawAmount: '500',
    currency: 'MT',
    method: 'mkesh',
  });
  assert.equal(missingName.valid, false);

  const invalidEmail = validateDonationForm({
    donorName: 'Maria',
    donorContact: '+258 84 111 2222',
    donorEmail: 'not-an-email',
    rawAmount: '1000',
    currency: 'MT',
    method: 'emola',
  });
  assert.equal(invalidEmail.valid, false);

  const valid = validateDonationForm({
    donorName: 'Maria Nhantumbo',
    donorContact: '+258 84 111 2222',
    donorEmail: 'maria@exemplo.mz',
    rawAmount: '1500',
    currency: 'MT',
    method: 'mkesh',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.amount, 1500);
});

test('formatDonationAmount and buildDonationWhatsAppUrl produce consistent output', () => {
  assert.equal(formatDonationAmount(25, 'EUR'), '25 EUR');
  const url = buildDonationWhatsAppUrl({
    reference: 'DOA-123456',
    donorName: 'João',
    amount: 1000,
    currency: 'MT',
    method: 'mkesh',
    purpose: 'Produção Cultural & Jovens Talentos',
  });
  assert.ok(url.startsWith('https://wa.me/258833594220?text='));
  assert.ok(url.includes('DOA-123456'));
});
