export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
] as const;

export const ALLOWED_IMAGE_ACCEPT_ATTR = ALLOWED_IMAGE_MIME_TYPES.join(',');
export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const IMAGE_PREVIEW_LIMITATION_NOTE =
  'Preview only — ScienceVerse AI cannot read, scan, or analyze image contents yet. Describe any labels, equations, or measurements in text below.';

export interface ImageFileLike {
  name: string;
  type: string;
  size: number;
}

export interface EphemeralImagePreview {
  name: string;
  mimeType: string;
  sizeBytes: number;
  objectUrl: string;
  width?: number;
  height?: number;
}

export type ImageValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export function formatImageFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function validateImageFile(file: ImageFileLike | null | undefined): ImageValidationResult {
  if (!file) {
    return { ok: false, error: 'No image file was selected.' };
  }

  const normalizedMime = (file.type || '').trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(normalizedMime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      ok: false,
      error: 'Unsupported file format. Please choose a PNG, JPEG, WEBP, or GIF image.',
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      ok: false,
      error: 'The selected image file is empty and cannot be previewed.',
    };
  }

  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return {
      ok: false,
      error: `Image is too large (${formatImageFileSize(file.size)}). Maximum allowed preview size is 5 MB.`,
    };
  }

  return { ok: true };
}

/**
 * Checks whether the browser exposes camera-capable media APIs / capture without ever requesting access automatically.
 */
export function isCameraCaptureSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const hasMediaDevices =
    'mediaDevices' in navigator &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getUserMedia === 'function';
  if (!hasMediaDevices) return false;
  const hasTouch =
    (typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 0) ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
  const inputTest = typeof document !== 'undefined' ? document.createElement('input') : null;
  const supportsCaptureAttr = Boolean(inputTest && 'capture' in inputTest);
  return hasTouch || supportsCaptureAttr;
}

export interface CreateImagePreviewOptions {
  createObjectUrl?: (file: Blob) => string;
  revokeObjectUrl?: (url: string) => void;
  decodeImage?: (url: string) => Promise<{ width: number; height: number }>;
}

function defaultDecodeImage(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    if (typeof Image === 'undefined') {
      resolve({ width: 0, height: 0 });
      return;
    }
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || 0;
      const height = img.naturalHeight || 0;
      if (width <= 0 || height <= 0) {
        reject(new Error('Image dimensions could not be decoded.'));
        return;
      }
      resolve({ width, height });
    };
    img.onerror = () => reject(new Error('Selected file could not be decoded as a valid image.'));
    img.src = url;
  });
}

/**
 * Validates and creates an ephemeral local preview (never uploaded externally and never saved to IndexedDB).
 */
export async function createEphemeralImagePreview(
  file: File,
  options?: CreateImagePreviewOptions,
): Promise<{ ok: true; preview: EphemeralImagePreview } | { ok: false; error: string }> {
  const validation = validateImageFile(file);
  if (!validation.ok) {
    return validation;
  }

  const makeUrl =
    options?.createObjectUrl ??
    ((blob: Blob) => {
      if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        throw new Error('Browser object URL preview is unavailable.');
      }
      return URL.createObjectURL(blob);
    });

  const revokeUrl =
    options?.revokeObjectUrl ??
    ((url: string) => {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(url);
      }
    });

  const decode = options?.decodeImage ?? defaultDecodeImage;

  let objectUrl = '';
  try {
    objectUrl = makeUrl(file);
    const dims = await decode(objectUrl);
    return {
      ok: true,
      preview: {
        name: file.name || 'selected-image',
        mimeType: file.type.trim().toLowerCase(),
        sizeBytes: file.size,
        objectUrl,
        ...(dims.width > 0 ? { width: dims.width, height: dims.height } : {}),
      },
    };
  } catch (err) {
    if (objectUrl) {
      try {
        revokeUrl(objectUrl);
      } catch {
        // Ignore revoke failure
      }
    }
    return {
      ok: false,
      error:
        err instanceof Error && err.message
          ? err.message
          : 'Could not read the selected image file.',
    };
  }
}

export function revokeImagePreview(
  preview: EphemeralImagePreview | null | undefined,
  revokeObjectUrl?: (url: string) => void,
): void {
  if (!preview?.objectUrl) return;
  try {
    if (revokeObjectUrl) {
      revokeObjectUrl(preview.objectUrl);
    } else if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(preview.objectUrl);
    }
  } catch {
    // Ignore revoke errors
  }
}
