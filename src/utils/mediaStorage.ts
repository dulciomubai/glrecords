import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  buildFsMediaRef,
  buildIdbMediaRef,
  extractFsMediaKey,
  extractIdbMediaKey,
  MAX_VIDEO_FILE_SIZE_MB,
} from './mediaUpload';

const DB_NAME = 'gel_records_media_v1';
const STORE_NAME = 'media_blobs';
const DB_VERSION = 1;
const CHUNK_BINARY_SIZE = 450 * 1024; // ~600 KB base64 per Firestore chunk (< 700 KB rule limit)

export const MAX_IMAGE_DATA_URL_LENGTH = 260_000;

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível neste navegador.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const dbInstance = request.result;
      if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
        dbInstance.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Falha ao abrir IndexedDB.'));
  });
}

async function cacheBlobInIdb(cacheKey: string, blob: Blob): Promise<void> {
  try {
    const dbInstance = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, cacheKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Erro ao guardar cache local.'));
    });
    dbInstance.close();
  } catch {
    // Cache is optional
  }
}

async function readBlobFromIdb(cacheKey: string): Promise<Blob | null> {
  try {
    const dbInstance = await openMediaDb();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = dbInstance.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(cacheKey);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error || new Error('Erro ao ler cache local.'));
    });
    dbInstance.close();
    return blob;
  } catch {
    return null;
  }
}

async function removeBlobFromIdb(cacheKey: string): Promise<void> {
  try {
    const dbInstance = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(cacheKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Erro ao remover cache local.'));
    });
    dbInstance.close();
  } catch {
    // Ignore cleanup errors
  }
}

function uint8ToBase64(bytes: Uint8Array): string {
  const sliceSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += sliceSize) {
    const slice = bytes.subarray(i, i + sliceSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function saveVideoBlob(blob: Blob): Promise<string> {
  const key = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const dbInstance = await openMediaDb();

  await new Promise<void>((resolve, reject) => {
    const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Erro ao guardar vídeo.'));
  });

  dbInstance.close();
  return buildIdbMediaRef(key);
}

/**
 * Uploads a video file in 450 KB binary chunks into Cloud Firestore so all visitors
 * across devices and preview/published URLs can stream and play it reliably.
 */
export async function uploadVideoToFirestore(file: File): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Inicie sessão como administrador para enviar o vídeo para a nuvem.');
  }

  const maxBytes = MAX_VIDEO_FILE_SIZE_MB * 1024 * 1024;
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(
      `O vídeo deve ter entre 1 byte e ${MAX_VIDEO_FILE_SIZE_MB} MB para envio na nuvem.`
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkCount = Math.max(1, Math.ceil(bytes.byteLength / CHUNK_BINARY_SIZE));
  if (chunkCount > 60) {
    throw new Error(`O vídeo excede o limite de ${MAX_VIDEO_FILE_SIZE_MB} MB.`);
  }

  const assetId = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const mimeType = (file.type || 'video/mp4').slice(0, 100);
  const fileName = (file.name || 'video.mp4').slice(0, 200);

  await setDoc(doc(db, 'media_assets', assetId), {
    mimeType,
    fileName,
    sizeBytes: bytes.byteLength,
    chunkCount,
    uploadedBy: uid,
    createdAt: serverTimestamp(),
  });

  for (let index = 0; index < chunkCount; index += 1) {
    const start = index * CHUNK_BINARY_SIZE;
    const end = Math.min(bytes.byteLength, start + CHUNK_BINARY_SIZE);
    const chunkBase64 = uint8ToBase64(bytes.subarray(start, end));
    const chunkId = `c-${String(index).padStart(3, '0')}`;

    await setDoc(doc(db, 'media_assets', assetId, 'chunks', chunkId), {
      index,
      data: chunkBase64,
      createdAt: serverTimestamp(),
    });
  }

  await cacheBlobInIdb(`fs_${assetId}`, file);
  return buildFsMediaRef(assetId);
}

/**
 * Resolves a cloud-stored fs:// video reference into a playable Blob, using IndexedDB
 * as a local cache after the first download.
 */
export async function getFirestoreMediaBlob(mediaRef: string): Promise<Blob | null> {
  const assetId = extractFsMediaKey(mediaRef);
  if (!assetId) return null;

  const cacheKey = `fs_${assetId}`;
  const cached = await readBlobFromIdb(cacheKey);
  if (cached) return cached;

  const metaSnap = await getDoc(doc(db, 'media_assets', assetId));
  if (!metaSnap.exists()) return null;
  const metaData = metaSnap.data() as { mimeType?: string };
  const mimeType = metaData?.mimeType || 'video/mp4';

  const chunksSnap = await getDocs(
    query(collection(db, 'media_assets', assetId, 'chunks'), orderBy('index', 'asc'))
  );
  if (chunksSnap.empty) return null;

  const parts: BlobPart[] = [];
  chunksSnap.forEach((chunkDoc) => {
    const data = (chunkDoc.data() as { data?: string })?.data;
    if (data) {
      const decoded = base64ToUint8(data);
      const copy = new Uint8Array(decoded.byteLength);
      copy.set(decoded);
      parts.push(copy.buffer);
    }
  });

  if (parts.length === 0) return null;
  const assembled = new Blob(parts, { type: mimeType });
  await cacheBlobInIdb(cacheKey, assembled);
  return assembled;
}

export async function deleteFirestoreMediaAsset(mediaRef: string): Promise<void> {
  const assetId = extractFsMediaKey(mediaRef);
  if (!assetId) return;

  await removeBlobFromIdb(`fs_${assetId}`);

  try {
    const chunksSnap = await getDocs(collection(db, 'media_assets', assetId, 'chunks'));
    const batch = writeBatch(db);
    chunksSnap.forEach((chunkDoc) => {
      batch.delete(chunkDoc.ref);
    });
    batch.delete(doc(db, 'media_assets', assetId));
    await batch.commit();
  } catch {
    await deleteDoc(doc(db, 'media_assets', assetId)).catch(() => {});
  }
}

/**
 * Uploads a video file to the Express media endpoint so all visitors on the active deployment can play it.
 */
export async function uploadVideoFileToServer(file: File): Promise<string> {
  const response = await fetch('/api/media/upload', {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name),
    },
    body: file,
  });

  if (!response.ok) {
    let errorMsg = 'Não foi possível enviar o vídeo para o servidor.';
    try {
      const parsed = (await response.json()) as { error?: string };
      if (parsed?.error) errorMsg = parsed.error;
    } catch {
      // keep default message
    }
    throw new Error(errorMsg);
  }

  const data = (await response.json()) as { url?: string };
  if (!data?.url) {
    throw new Error('O servidor não devolveu o endereço do vídeo.');
  }
  return data.url;
}

export async function getMediaBlob(mediaRef: string): Promise<Blob | null> {
  const key = extractIdbMediaKey(mediaRef);
  if (!key) return null;
  return readBlobFromIdb(key);
}

export async function deleteMediaBlob(mediaRef: string): Promise<void> {
  const key = extractIdbMediaKey(mediaRef);
  if (!key) return;
  await removeBlobFromIdb(key);
}

/**
 * Compresses/resizes an image file (including PNGs) to a compact JPEG data URL
 * guaranteed to fit within Firestore document size limits so every visitor can see it.
 */
export async function processImageFileToDataUrl(file: File, maxDimension = 1080): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler o ficheiro de imagem.'));
    reader.readAsDataURL(file);
  });

  // Preserve lightweight SVGs/GIFs directly when already under limit
  if (
    (file.type === 'image/svg+xml' || file.type === 'image/gif') &&
    rawDataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH
  ) {
    return rawDataUrl;
  }

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const attempts: Array<{ dim: number; quality: number }> = [
        { dim: maxDimension, quality: 0.82 },
        { dim: 900, quality: 0.72 },
        { dim: 720, quality: 0.62 },
        { dim: 560, quality: 0.52 },
      ];

      let bestCandidate = rawDataUrl;

      for (const { dim, quality } of attempts) {
        const scale = Math.min(1, dim / Math.max(img.width || 1, img.height || 1));
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) break;

        // Fill white background so transparent PNGs convert cleanly to JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        if (compressed.length < bestCandidate.length || bestCandidate.length > MAX_IMAGE_DATA_URL_LENGTH) {
          bestCandidate = compressed;
        }
        if (bestCandidate.length <= MAX_IMAGE_DATA_URL_LENGTH) {
          resolve(bestCandidate);
          return;
        }
      }

      if (bestCandidate.length <= MAX_IMAGE_DATA_URL_LENGTH) {
        resolve(bestCandidate);
      } else {
        reject(new Error('A fotografia continua demasiado pesada após compressão. Escolha uma imagem menor.'));
      }
    };
    img.onerror = () => {
      if (rawDataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) {
        resolve(rawDataUrl);
      } else {
        reject(new Error('Não foi possível processar a imagem selecionada.'));
      }
    };
    img.src = rawDataUrl;
  });
}

/**
 * Extracts video duration (in seconds) and an optional poster thumbnail data URL from a local video File.
 */
export async function extractVideoMetadata(
  file: File
): Promise<{ durationSeconds: number; thumbnailDataUrl: string | null }> {
  const objectUrl = URL.createObjectURL(file);

  try {
    return await new Promise<{ durationSeconds: number; thumbnailDataUrl: string | null }>((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;

      let settled = false;
      const finish = (durationSeconds: number, thumbnailDataUrl: string | null) => {
        if (settled) return;
        settled = true;
        resolve({ durationSeconds, thumbnailDataUrl });
      };

      const timer = window.setTimeout(() => finish(video.duration || 0, null), 4000);

      video.onloadedmetadata = () => {
        const duration = Number.isFinite(video.duration) ? video.duration : 0;
        const captureTime = duration > 0.5 ? Math.min(1, duration * 0.2) : 0;
        try {
          video.currentTime = captureTime;
        } catch {
          window.clearTimeout(timer);
          finish(duration, null);
        }
      };

      video.onseeked = () => {
        window.clearTimeout(timer);
        const duration = Number.isFinite(video.duration) ? video.duration : 0;
        try {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
            canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              finish(duration, canvas.toDataURL('image/jpeg', 0.72));
              return;
            }
          }
        } catch {
          // Ignore canvas errors
        }
        finish(duration, null);
      };

      video.onerror = () => {
        window.clearTimeout(timer);
        finish(0, null);
      };

      video.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
