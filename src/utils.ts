/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * utils.ts — General utility functions.
 *
 * NOTE: All IndexedDB and localStorage data persistence functions have been
 * removed. Data is now stored in Firebase Firestore and Firebase Storage.
 *
 * The compressImage function is kept for any legacy usage but the primary
 * compression path is now compressImageFile() in src/services/uploadService.ts
 * which works with File objects instead of base64 strings.
 */

/**
 * Browser-side canvas image compressor (base64 → base64).
 * Kept for backward compatibility. New code should use compressImageFile()
 * from uploadService.ts which works with File objects.
 */
export function compressImage(
  base64Str: string,
  maxWidth = 720,
  maxHeight = 720,
  quality = 0.6
): Promise<string> {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith('data:image/')) {
      resolve(base64Str);
      return;
    }

    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(base64Str);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(base64Str);
      }
    };

    img.onerror = () => resolve(base64Str);
  });
}

/**
 * Format a Firebase Timestamp or ISO string to a human-readable date.
 */
export function formatDate(value: any): string {
  if (!value) return 'N/A';
  try {
    const date = value?.toDate ? value.toDate() : new Date(value);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'N/A';
  }
}

/**
 * Format bytes into a human-readable size string.
 */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validate that a file is an acceptable image type and within size limit.
 */
export function validateImageFile(file: File, maxMB = 2): { valid: boolean; error?: string } {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPG, JPEG, and PNG files are accepted.' };
  }
  if (file.size > maxMB * 1024 * 1024) {
    return { valid: false, error: `File must be smaller than ${maxMB}MB.` };
  }
  return { valid: true };
}
