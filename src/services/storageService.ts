
import { ref, deleteObject } from 'firebase/storage';
import { auth, storage, isFirebaseConfigured } from '../firebase/client';
import { validateMediaFile } from '../utils/media';

export interface UploadProgressCallback {
  (percent: number): void;
}

const IMAGEKIT_AUTH_URL =
  'https://muthanna-image-auth.almuthnh.workers.dev/';

const IMAGEKIT_UPLOAD_URL =
  'https://upload.imagekit.io/api/v1/files/upload';

interface ImageKitAuthResponse {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
}

export async function uploadMediaFile(
  file: File,
  folder: 'portfolio' | 'profile' | 'categories' | 'branding',
  kind: 'image' | 'video',
  onProgress?: UploadProgressCallback
): Promise<string> {
  const check = validateMediaFile(file, kind);

  if (!check.valid) {
    throw new Error(check.error || 'Invalid media file.');
  }

  // Demo mode: keep local preview behavior.
  if (!isFirebaseConfigured) {
    if (kind === 'video') {
      onProgress?.(100);
      return URL.createObjectURL(file);
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        onProgress?.(100);
        resolve(String(reader.result));
      };

      reader.onerror = () => {
        reject(new Error('Failed to read local image file.'));
      };

      reader.readAsDataURL(file);
    });
  }

  // Require a signed-in Firebase user.
  const currentUser = auth?.currentUser;

  if (!currentUser) {
    throw new Error('You must be logged in as an administrator to upload files.');
  }

  // Get Firebase ID token.
  const idToken = await currentUser.getIdToken();

  // Request secure ImageKit upload authentication from Cloudflare.
  const authResponse = await fetch(IMAGEKIT_AUTH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!authResponse.ok) {
    throw new Error(
      `Image upload authentication failed (${authResponse.status}).`
    );
  }

  const authData: ImageKitAuthResponse = await authResponse.json();

  if (
    !authData.token ||
    !authData.signature ||
    !authData.expire ||
    !authData.publicKey
  ) {
    throw new Error('Invalid ImageKit authentication response.');
  }

  // Prepare the file name and upload folder.
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fileName = `${Date.now()}_${cleanName}`;

  const formData = new FormData();

  formData.append('file', file);
  formData.append('fileName', fileName);
  formData.append('folder', `/${folder}`);
  formData.append('publicKey', authData.publicKey);
  formData.append('token', authData.token);
  formData.append('expire', String(authData.expire));
  formData.append('signature', authData.signature);
  formData.append('useUniqueFileName', 'true');

  // Upload with progress tracking.
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open('POST', IMAGEKIT_UPLOAD_URL);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round(
          (event.loaded / event.total) * 100
        );

        onProgress?.(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const result = JSON.parse(xhr.responseText);

          if (!result.url) {
            reject(new Error('ImageKit did not return a file URL.'));
            return;
          }

          onProgress?.(100);
          resolve(result.url);
        } catch {
          reject(new Error('Invalid response from ImageKit.'));
        }

        return;
      }

      let message = `ImageKit upload failed (${xhr.status}).`;

      try {
        const error = JSON.parse(xhr.responseText);
        message = error.message || message;
      } catch {
        // Keep the default error message.
      }

      reject(new Error(message));
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading to ImageKit.'));
    };

    xhr.onabort = () => {
      reject(new Error('Upload was cancelled.'));
    };

    xhr.send(formData);
  });
}

// Keep support for deleting old Firebase Storage files.
export async function removeStorageUrl(url: string): Promise<void> {
  if (
    !isFirebaseConfigured ||
    !storage ||
    !url.includes('firebasestorage.googleapis.com')
  ) {
    return;
  }

  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // Ignore already-deleted assets.
  }
}
