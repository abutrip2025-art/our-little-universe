import { STORAGE_BUCKET, supabase } from './supabase';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/flac',
];

export const ALLOWED_AUDIO_EXTENSIONS = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'];

const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_AUDIO_BYTES = 40 * 1024 * 1024; // 40 MB

function getFileExtension(filename = '') {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function validateImageFile(file) {
  if (!file) return 'No file selected.';
  const ext = getFileExtension(file.name);
  const validMime = ALLOWED_IMAGE_MIME_TYPES.includes((file.type || '').toLowerCase());
  const validExt = ALLOWED_IMAGE_EXTENSIONS.includes(ext);

  if (!validMime && !validExt) {
    return `"${file.name}" is not a supported image. Please use JPG, JPEG, PNG, or WEBP.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" exceeds the 20 MB image size limit.`;
  }
  return null;
}

export function validateAudioFile(file) {
  if (!file) return 'No audio file selected.';
  const ext = getFileExtension(file.name);
  const validMime = ALLOWED_AUDIO_MIME_TYPES.includes((file.type || '').toLowerCase());
  const validExt = ALLOWED_AUDIO_EXTENSIONS.includes(ext);

  if (!validMime && !validExt) {
    return `"${file.name}" is not a supported audio format (MP3, WAV, OGG, M4A, AAC, FLAC).`;
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return `"${file.name}" exceeds the 40 MB audio size limit.`;
  }
  return null;
}

/**
 * Derive an optimized thumbnail storage path from a full-resolution photo path.
 * Example: photos/<memoryId>/<uuid>.jpg -> photos/<memoryId>/thumbs/<uuid>.webp
 */
export function deriveThumbPath(storagePath) {
  if (!storagePath || !storagePath.startsWith('photos/')) return null;
  const lastSlash = storagePath.lastIndexOf('/');
  if (lastSlash === -1) return null;
  const dir = storagePath.slice(0, lastSlash);
  const filename = storagePath.slice(lastSlash + 1);
  if (dir.endsWith('/thumbs')) return storagePath;
  const dotIdx = filename.lastIndexOf('.');
  const baseName = dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
  return `${dir}/thumbs/${baseName}.webp`;
}

/**
 * Generate a lightweight WebP thumbnail in the browser using Canvas so galleries
 * load rapidly even on Supabase Free Tier without paid Image Transformations.
 */
export async function createOptimizedThumbnail(file, maxDimension = 640, quality = 0.82) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return null;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            resolve(blob || null);
          },
          'image/webp',
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(null);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };

    img.src = objectUrl;
  });
}

async function uploadWithProgress(bucket, path, fileOrBlob, contentType, onProgress) {
  if (!supabase) throw new Error('Supabase is not configured.');

  // Prefer signed upload URL + XMLHttpRequest for real byte-level progress,
  // with automatic fallback to standard SDK upload if XHR is blocked or rejected.
  if (
    typeof XMLHttpRequest !== 'undefined' &&
    typeof supabase.storage.from(bucket).createSignedUploadUrl === 'function'
  ) {
    try {
      const { data: signedData, error: signedErr } = await supabase.storage
        .from(bucket)
        .createSignedUploadUrl(path);

      if (!signedErr && signedData?.signedUrl) {
        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('PUT', signedData.signedUrl, true);
          if (contentType) {
            xhr.setRequestHeader('Content-Type', contentType);
          }
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable && typeof onProgress === 'function') {
              const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
              onProgress(pct);
            }
          };
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              if (typeof onProgress === 'function') onProgress(100);
              resolve();
            } else {
              reject(new Error(`Upload failed with status ${xhr.status}`));
            }
          };
          xhr.onerror = () => reject(new Error('Network error while uploading file.'));
          xhr.send(fileOrBlob);
        });
        return;
      }
    } catch {
      // Fall back cleanly to standard Supabase SDK upload below
    }
  }

  // Fallback standard SDK upload
  if (typeof onProgress === 'function') onProgress(35);
  const { error } = await supabase.storage.from(bucket).upload(path, fileOrBlob, {
    contentType,
    upsert: false,
  });
  if (error) throw error;
  if (typeof onProgress === 'function') onProgress(100);
}

/**
 * Upload a single photograph to private storage under photos/<memoryId>/<uuid>.<ext>
 * alongside an optimized WebP thumbnail under photos/<memoryId>/thumbs/<uuid>.webp.
 */
export async function uploadMemoryPhoto({ memoryId, file, onProgress }) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = getFileExtension(file.name) || 'jpg';
  const photoId = generateId();
  const storagePath = `photos/${memoryId}/${photoId}.${ext}`;
  const thumbPath = deriveThumbPath(storagePath);

  if (typeof onProgress === 'function') onProgress(5);

  await uploadWithProgress(
    STORAGE_BUCKET,
    storagePath,
    file,
    file.type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
    (pct) => {
      if (typeof onProgress === 'function') {
        onProgress(Math.min(88, Math.max(8, Math.round(pct * 0.85))));
      }
    }
  );

  // Best-effort optimized thumbnail upload
  if (thumbPath) {
    const thumbBlob = await createOptimizedThumbnail(file);
    if (thumbBlob) {
      await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(thumbPath, thumbBlob, {
          contentType: 'image/webp',
          upsert: true,
        })
        .catch(() => null);
    }
  }

  if (typeof onProgress === 'function') onProgress(100);
  return { storagePath, thumbPath };
}

/**
 * Upload an audio track to private storage under music/<slug>-<id>.<ext>.
 */
export async function uploadMusicTrack({ file, onProgress }) {
  const validationError = validateAudioFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = getFileExtension(file.name) || 'mp3';
  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  const storagePath = `music/${baseName || 'our-song'}-${generateId().slice(0, 8)}.${ext}`;
  await uploadWithProgress(
    STORAGE_BUCKET,
    storagePath,
    file,
    file.type || 'audio/mpeg',
    onProgress
  );

  return { storagePath };
}

/**
 * Resolve public read URLs for photos and their derived thumbnails so anonymous
 * visitors and authenticated admins can view gallery & timeline images.
 */
export async function getPhotoUrls(storagePaths = []) {
  if (!supabase || !storagePaths.length) return {};

  const bucket = supabase.storage.from(STORAGE_BUCKET);
  if (typeof bucket.getPublicUrl !== 'function') {
    return getSignedPhotoUrls(storagePaths);
  }

  const uniquePaths = [...new Set(storagePaths.filter(Boolean))];
  const urlMap = {};

  for (const path of uniquePaths) {
    const { data: fullData } = bucket.getPublicUrl(path);
    const derivedThumb = deriveThumbPath(path);
    const thumbData = derivedThumb ? bucket.getPublicUrl(derivedThumb).data : null;

    if (fullData?.publicUrl) {
      urlMap[path] = {
        url: fullData.publicUrl,
        thumbUrl: thumbData?.publicUrl || fullData.publicUrl,
      };
    }
  }

  return urlMap;
}

/**
 * Batch-generate signed URLs (kept as fallback or for private signed reads).
 */
export async function getSignedPhotoUrls(storagePaths = [], expiresIn = 3600) {
  if (!supabase || !storagePaths.length) return {};

  const uniquePaths = [...new Set(storagePaths.filter(Boolean))];
  const thumbPaths = uniquePaths
    .map((p) => deriveThumbPath(p))
    .filter(Boolean);

  const [fullResult, thumbResult] = await Promise.all([
    supabase.storage.from(STORAGE_BUCKET).createSignedUrls(uniquePaths, expiresIn),
    thumbPaths.length
      ? supabase.storage.from(STORAGE_BUCKET).createSignedUrls(thumbPaths, expiresIn)
      : Promise.resolve({ data: [] }),
  ]);

  const urlMap = {};
  const thumbLookup = {};

  for (const item of thumbResult?.data || []) {
    if (item?.path && item?.signedUrl && !item?.error) {
      thumbLookup[item.path] = item.signedUrl;
    }
  }

  for (const item of fullResult?.data || []) {
    if (item?.path && item?.signedUrl && !item?.error) {
      const derivedThumb = deriveThumbPath(item.path);
      urlMap[item.path] = {
        url: item.signedUrl,
        thumbUrl: (derivedThumb && thumbLookup[derivedThumb]) || item.signedUrl,
      };
    }
  }

  return urlMap;
}

/**
 * Remove private photo files and their derived thumbnails from Supabase Storage.
 */
export async function deleteStoragePhotos(storagePaths = []) {
  if (!supabase || !storagePaths.length) return;
  const allPaths = [];
  for (const path of storagePaths) {
    if (!path) continue;
    allPaths.push(path);
    const thumb = deriveThumbPath(path);
    if (thumb) allPaths.push(thumb);
  }
  if (!allPaths.length) return;
  await supabase.storage.from(STORAGE_BUCKET).remove(allPaths);
}

/**
 * List audio tracks inside music/ and attach public read URLs (with signed fallback).
 */
export async function listMusicTracks(expiresIn = 7200) {
  if (!supabase) return [];

  const bucket = supabase.storage.from(STORAGE_BUCKET);
  const { data: files, error } = await bucket.list('music', {
    limit: 50,
    sortBy: { column: 'created_at', order: 'asc' },
  });

  if (error || !files) {
    if (error) throw error;
    return [];
  }

  const audioFiles = files.filter(
    (f) => f.name && !f.name.startsWith('.') && f.id !== null
  );
  if (!audioFiles.length) return [];

  const paths = audioFiles.map((f) => `music/${f.name}`);
  let signedList = [];
  if (typeof bucket.getPublicUrl !== 'function') {
    const { data, error: signErr } = await bucket.createSignedUrls(paths, expiresIn);
    if (signErr) throw signErr;
    signedList = data || [];
  }

  return audioFiles
    .map((file) => {
      const fullPath = `music/${file.name}`;
      const publicUrl =
        typeof bucket.getPublicUrl === 'function'
          ? bucket.getPublicUrl(fullPath)?.data?.publicUrl || ''
          : '';
      const match = signedList.find((s) => s.path === fullPath);
      const cleanName = file.name
        .replace(/-[a-z0-9]{8}\.[^.]+$/i, '')
        .replace(/\.[^.]+$/, '')
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      return {
        name: file.name,
        title: cleanName || file.name,
        storagePath: fullPath,
        signedUrl: publicUrl || match?.signedUrl || '',
        createdAt: file.created_at,
      };
    })
    .filter((t) => Boolean(t.signedUrl));
}

export async function deleteMusicTrack(storagePath) {
  if (!supabase || !storagePath) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
  if (error) throw error;
}
