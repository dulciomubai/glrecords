import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mapFirebaseEmailAuthError,
  normalizeAdminEmail,
  resolveAdminAccessStatus,
  validateAdminEmailPasswordInput,
} from './adminAuth';

test('normalizeAdminEmail trims and lowercases email', () => {
  assert.equal(normalizeAdminEmail('  InfoGelRecords@Gmail.com '), 'infogelrecords@gmail.com');
});

test('validateAdminEmailPasswordInput rejects invalid email and short password', () => {
  assert.ok(validateAdminEmailPasswordInput('invalido', '123456'));
  assert.ok(validateAdminEmailPasswordInput('infogelrecords@gmail.com', '123'));
  assert.equal(validateAdminEmailPasswordInput('infogelrecords@gmail.com', 'senhaSegura1'), null);
});

test('resolveAdminAccessStatus distinguishes authorized, unverified admin, and unauthorized users', () => {
  assert.equal(resolveAdminAccessStatus(null, false), 'unauthenticated');
  assert.equal(
    resolveAdminAccessStatus({ email: 'infogelrecords@gmail.com', emailVerified: true }, false),
    'authorized'
  );
  assert.equal(
    resolveAdminAccessStatus({ email: 'infogelrecords@gmail.com', emailVerified: false }, false),
    'needs_email_verification'
  );
  assert.equal(
    resolveAdminAccessStatus({ email: 'visitante@example.com', emailVerified: true }, true),
    'authorized'
  );
  assert.equal(
    resolveAdminAccessStatus({ email: 'visitante@example.com', emailVerified: true }, false),
    'unauthorized_email'
  );
});

test('mapFirebaseEmailAuthError flags disabled email/password provider cleanly', () => {
  const disabled = mapFirebaseEmailAuthError('auth/operation-not-allowed');
  assert.equal(disabled.providerDisabled, true);
  assert.match(disabled.message, /Consola Firebase/i);

  const wrong = mapFirebaseEmailAuthError('auth/invalid-credential');
  assert.equal(wrong.providerDisabled, false);
  assert.match(wrong.message, /incorrectos/i);
});
