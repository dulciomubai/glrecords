import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAutoplayEmbedUrl,
  resolvePlayableVideoUrl,
  shouldAutoplayVideoCard,
} from './videoAutoplay';

test('shouldAutoplayVideoCard activates only when visible, enabled, and no modal is open', () => {
  assert.equal(
    shouldAutoplayVideoCard({ isIntersecting: true, hasActiveModal: false, autoplayEnabled: true }),
    true
  );
  assert.equal(
    shouldAutoplayVideoCard({ isIntersecting: false, hasActiveModal: false, autoplayEnabled: true }),
    false
  );
  assert.equal(
    shouldAutoplayVideoCard({ isIntersecting: true, hasActiveModal: true, autoplayEnabled: true }),
    false
  );
  assert.equal(
    shouldAutoplayVideoCard({ isIntersecting: true, hasActiveModal: false, autoplayEnabled: false }),
    false
  );
});

test('buildAutoplayEmbedUrl configures muted playsinline looping autoplay for YouTube and Vimeo embeds', () => {
  const active = buildAutoplayEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ', true, true);
  const parsed = new URL(active);
  assert.equal(parsed.pathname, '/embed/abc123XYZ');
  assert.equal(parsed.searchParams.get('autoplay'), '1');
  assert.equal(parsed.searchParams.get('mute'), '1');
  assert.equal(parsed.searchParams.get('playsinline'), '1');
  assert.equal(parsed.searchParams.get('loop'), '1');
  assert.equal(parsed.searchParams.get('playlist'), 'abc123XYZ');

  const inactive = buildAutoplayEmbedUrl(active, false, true);
  const parsedInactive = new URL(inactive);
  assert.equal(parsedInactive.searchParams.get('autoplay'), null);

  const vimeo = buildAutoplayEmbedUrl('https://vimeo.com/12345678', true, true);
  const parsedVimeo = new URL(vimeo);
  assert.equal(parsedVimeo.hostname, 'player.vimeo.com');
  assert.equal(parsedVimeo.pathname, '/video/12345678');
  assert.equal(parsedVimeo.searchParams.get('autoplay'), '1');
  assert.equal(parsedVimeo.searchParams.get('muted'), '1');
});

test('resolvePlayableVideoUrl maps legacy showcase m1-m4 placeholder embeds to real local MP4 clips', () => {
  assert.equal(
    resolvePlayableVideoUrl({ id: 'm1', videoUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' }),
    '/videos/spot-raizes.mp4'
  );
  assert.equal(
    resolvePlayableVideoUrl({ id: 'm2', videoUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' }),
    '/videos/doc-alfarrabio.mp4'
  );
  assert.equal(
    resolvePlayableVideoUrl({ id: 'custom-1', videoUrl: 'fs://vid-123' }),
    'fs://vid-123'
  );
  assert.equal(
    resolvePlayableVideoUrl({ id: 'custom-2', videoUrl: 'https://youtu.be/xyz987' }),
    'https://www.youtube.com/embed/xyz987'
  );
});
