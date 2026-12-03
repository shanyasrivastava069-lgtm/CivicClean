function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(blob);
  });
}

export function isHeicFile(file) {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase();
  return (
    mime === 'image/heic' ||
    mime === 'image/heif' ||
    /\.(heic|heif)$/i.test(file.name || '')
  );
}

/**
 * Validates an image file and converts HEIC/HEIF photos to JPEG so previews
 * and uploads work reliably across all desktop and mobile browsers.
 */
export async function prepareUploadImage(file) {
  if (!file) return null;

  if (isHeicFile(file)) {
    const { default: heic2any } = await import('heic2any');
    const converted = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.88,
    });
    const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
    const baseName = (file.name || 'photo').replace(/\.(heic|heif)$/i, '') || 'photo';
    const jpegFile = new File([jpegBlob], `${baseName}.jpg`, { type: 'image/jpeg' });
    const previewUrl = await readBlobAsDataUrl(jpegFile);
    return { file: jpegFile, previewUrl };
  }

  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, WEBP, or HEIC).');
  }

  const previewUrl = await readBlobAsDataUrl(file);
  return { file, previewUrl };
}
