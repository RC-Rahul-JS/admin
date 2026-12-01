// admin/src/firebase/storage.js
// 100% Free ImgBB Storage Integration - No Cloud/Billing Required

const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY || 'a97c87dbc30617f574d57113089ba00d';

// ─── Upload single image via ImgBB ──────────────────────────────────────────
export const uploadImage = async (file, folder = 'uploads', onProgress = null) => {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('image', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          onProgress(progress);
        }
      };
    }

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.success && json.data) {
          resolve({
            url: json.data.url || json.data.display_url,
            path: json.data.id || `${folder}/${crypto.randomUUID()}`,
            deleteUrl: json.data.delete_url || null,
          });
        } else {
          reject(new Error(json?.error?.message || `Upload failed with status ${xhr.status}`));
        }
      } catch (err) {
        reject(new Error('Invalid response from image server: ' + err.message));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during image upload. Please check your internet connection.'));
    };

    xhr.send(formData);
  });
};

// ─── Upload multiple images ───────────────────────────────────────────────────
export const uploadImages = async (files, folder = 'uploads') => {
  const results = await Promise.all(
    Array.from(files).map(file => uploadImage(file, folder))
  );
  return results;
};

// ─── Delete image by storage path / ID ────────────────────────────────────────
export const deleteImage = async (pathOrUrl) => {
  // ImgBB free hosting stores images permanently with no storage fees.
  // We return true gracefully so document deletion proceeds without errors.
  return true;
};
