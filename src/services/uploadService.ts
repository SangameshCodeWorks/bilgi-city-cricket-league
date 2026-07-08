/**
 * Cloudinary Upload Service
 * Replaces Firebase Storage for all file uploads.
 *
 * Uses Cloudinary's unsigned upload API — no server required.
 * Requires an "unsigned" upload preset created in your Cloudinary dashboard.
 *
 * Environment variables required:
 *   VITE_CLOUDINARY_CLOUD_NAME   — Your Cloudinary cloud name
 *   VITE_CLOUDINARY_UPLOAD_PRESET — An unsigned upload preset name
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string;

/** Cloudinary upload endpoint for a given cloud name */
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;

export type UploadFolder = 'player-photos' | 'identity-proofs' | 'payment-screenshots';

// ────────────────────────────────────────────────────────────────────────────────
// Image Compression
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Compress an image File using canvas before uploading.
 * Reduces bandwidth cost while maintaining visual clarity for admin review.
 * Non-image files (PDF) are returned unchanged.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 720,
  maxHeight = 720,
  quality = 0.7
): Promise<File> {
  if (!file.type.startsWith('image/')) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;

      // Maintain aspect ratio within bounds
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
      if (!ctx) { resolve(file); return; }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) { resolve(file); return; }
          const compressed = new File(
            [blob],
            file.name.replace(/\.[^.]+$/, '.jpg'),
            { type: 'image/jpeg', lastModified: Date.now() }
          );
          resolve(compressed);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
  });
}

// ────────────────────────────────────────────────────────────────────────────────
// Cloudinary Upload
// ────────────────────────────────────────────────────────────────────────────────

export interface CloudinaryUploadResult {
  /** HTTPS URL ready to display in the browser and store in Firestore */
  secureUrl: string;
  /** Cloudinary public_id — useful for future admin-side deletion via Cloudinary console */
  publicId: string;
}

/**
 * Upload a file to Cloudinary using an unsigned upload preset.
 *
 * @param file          The File object to upload
 * @param folder        Logical sub-folder within your Cloudinary account (e.g. "player-photos")
 * @param registrationId  Used as part of the public_id for easy identification
 * @param onProgress    Optional callback receiving 0–100 upload progress
 * @returns             { secureUrl, publicId }
 */
export async function uploadFile(
  file: File,
  folder: UploadFolder,
  registrationId: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      'Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your .env file.'
    );
  }

  // Compress images before upload (PDFs pass through unchanged)
  const fileToUpload = file.type.startsWith('image/')
    ? await compressImageFile(file, 720, 720, 0.7)
    : file;

  const formData = new FormData();
  formData.append('file', fileToUpload);
  formData.append('upload_preset', UPLOAD_PRESET);
  // Organise files by folder and tag with registration ID for easy lookup
  formData.append('folder', `bcl-2026/${folder}`);
  formData.append('public_id', `${registrationId}_${folder.replace(/-/g, '_')}`);
  formData.append('tags', `bcl-2026,${folder},${registrationId}`);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Progress tracking
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress(pct);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText) as { secure_url: string; public_id: string };
          resolve(response.secure_url);
        } catch {
          reject(new Error('Cloudinary returned an unexpected response format.'));
        }
      } else {
        let errorMessage = `Upload failed (HTTP ${xhr.status})`;
        try {
          const errBody = JSON.parse(xhr.responseText);
          errorMessage = errBody?.error?.message || errorMessage;
        } catch { /* ignore parse error */ }
        reject(new Error(errorMessage));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed. Please check your internet connection and try again.'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload was cancelled.'));
    });

    xhr.open('POST', CLOUDINARY_URL);
    xhr.send(formData);
  });
}
