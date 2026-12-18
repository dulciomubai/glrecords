import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidImageFile,
  isValidVideoFile,
  formatVideoDuration,
  isIdbMediaRef,
  extractIdbMediaKey,
  buildIdbMediaRef,
  isFsMediaRef,
  extractFsMediaKey,
  buildFsMediaRef,
  normalizeVideoEmbedUrl,
  classifyVideoSource,
  formatFileSize,
} from './mediaUpload';

test('isValidImageFile accepts valid image MIME types and extensions and rejects invalid files', () => {
  assert.deepEqual(
    isValidImageFile({ name: 'cartaz.jpg', type: 'image/jpeg', size: 1024 * 500 }),
    { valid: true }
  );
  assert.deepEqual(
    isValidImageFile({ name: 'banner.png', type: '', size: 2048 }),
    { valid: true }
  );

  const badType = isValidImageFile({ name: 'spot.mp4', type: 'video/mp4', size: 1024 });
  assert.equal(badType.valid, false);

  const empty = isValidImageFile({ name: 'empty.png', type: 'image/png', size: 0 });
  assert.equal(empty.valid, false);

  const tooLarge = isValidImageFile({ name: 'huge.png', type: 'image/png', size: 20 * 1024 * 1024 });
  assert.equal(tooLarge.valid, false);
});

test('isValidVideoFile accepts valid video MIME types and extensions and rejects invalid files', () => {
  assert.deepEqual(
    isValidVideoFile({ name: 'spot-tv.mp4', type: 'video/mp4', size: 5 * 1024 * 1024 }),
    { valid: true }
  );
  assert.deepEqual(
    isValidVideoFile({ name: 'anuncio.webm', type: '', size: 500_000 }),
    { valid: true }
  );

  const badType = isValidVideoFile({ name: 'foto.jpg', type: 'image/jpeg', size: 1024 });
  assert.equal(badType.valid, false);

  const tooLarge = isValidVideoFile({ name: 'filme.mp4', type: 'video/mp4', size: 30 * 1024 * 1024 });
  assert.equal(tooLarge.valid, false);
});

test('formatVideoDuration formats seconds into mm:ss or h:mm:ss', () => {
  assert.equal(formatVideoDuration(0), '0:00');
  assert.equal(formatVideoDuration(45), '0:45');
  assert.equal(formatVideoDuration(125), '2:05');
  assert.equal(formatVideoDuration(3665), '1:01:05');
});

test('IDB and FS media ref helpers and classifyVideoSource handle cloud, local, native, and embed videos', () => {
  const ref = buildIdbMediaRef('video-123');
  assert.equal(ref, 'idb://video-123');
  assert.equal(isIdbMediaRef(ref), true);
  assert.equal(extractIdbMediaKey(ref), 'video-123');
  assert.equal(extractIdbMediaKey('https://example.com/a.mp4'), null);

  const fsRef = buildFsMediaRef('asset-456');
  assert.equal(fsRef, 'fs://asset-456');
  assert.equal(isFsMediaRef(fsRef), true);
  assert.equal(extractFsMediaKey(fsRef), 'asset-456');
  assert.equal(extractFsMediaKey('idb://video-123'), null);

  assert.equal(classifyVideoSource('fs://asset-456'), 'fs');
  assert.equal(classifyVideoSource('idb://video-123'), 'idb');
  assert.equal(classifyVideoSource('/videos/spot-raizes.mp4'), 'native');
  assert.equal(classifyVideoSource('blob:http://localhost:3000/abc'), 'native');
  assert.equal(classifyVideoSource('/api/media/vid-123.mp4'), 'native');
  assert.equal(classifyVideoSource('https://cdn.example.com/spot.mp4?v=1'), 'native');
  assert.equal(classifyVideoSource('https://www.youtube.com/watch?v=abc123'), 'embed');
  assert.equal(classifyVideoSource(''), 'none');
});

test('normalizeVideoEmbedUrl converts watch, youtu.be, shorts, and vimeo links into embeddable URLs', () => {
  assert.equal(
    normalizeVideoEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ'),
    'https://www.youtube.com/embed/abc123XYZ'
  );
  assert.equal(
    normalizeVideoEmbedUrl('https://youtu.be/abc123XYZ?t=10'),
    'https://www.youtube.com/embed/abc123XYZ'
  );
  assert.equal(
    normalizeVideoEmbedUrl('https://www.youtube.com/shorts/short99'),
    'https://www.youtube.com/embed/short99'
  );
  assert.equal(
    normalizeVideoEmbedUrl('https://vimeo.com/987654321'),
    'https://player.vimeo.com/video/987654321'
  );
  assert.equal(
    normalizeVideoEmbedUrl('/videos/spot-raizes.mp4'),
    '/videos/spot-raizes.mp4'
  );
});

test('formatFileSize formats KB and MB cleanly', () => {
  assert.equal(formatFileSize(512), '1 KB');
  assert.equal(formatFileSize(256 * 1024), '256 KB');
  assert.equal(formatFileSize(2.5 * 1024 * 1024), '2.5 MB');
});
