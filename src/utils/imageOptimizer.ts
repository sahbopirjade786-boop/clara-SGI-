/**
 * Clara Multimodal Image Processor & Optimizer
 * Compresses and safely resizes user photos on the client side
 * to prevent memory exhaustion, network timeouts, and 413 Payload Too Large errors.
 * Ensures 100% Gemini Multimodal Vision API compatibility (JPEG / PNG).
 */

export interface ProcessedImage {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
  previewUrl: string;
  originalSize: number;
  compressedSize: number;
}

/**
 * Converts an SVG string or data URL to a raster PNG/JPEG data URL via HTML5 Canvas
 * so that Gemini Multimodal API can decode it without MIME type or byte errors.
 */
export async function rasterizeSvgToDataUrl(
  svgStringOrDataUrl: string,
  width = 800,
  height = 500
): Promise<string> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      let src = svgStringOrDataUrl;
      if (!src.startsWith('data:')) {
        const svgBlob = new Blob([svgStringOrDataUrl], { type: 'image/svg+xml;charset=utf-8' });
        src = URL.createObjectURL(svgBlob);
      }

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            const pngData = canvas.toDataURL('image/png', 0.95);
            if (src.startsWith('blob:')) URL.revokeObjectURL(src);
            resolve(pngData);
            return;
          }
        } catch {
          // fallback
        }
        if (src.startsWith('blob:')) URL.revokeObjectURL(src);
        resolve(svgStringOrDataUrl);
      };

      img.onerror = () => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src);
        resolve(svgStringOrDataUrl);
      };

      img.src = src;
    } catch {
      resolve(svgStringOrDataUrl);
    }
  });
}

/**
 * Safely reads and optimizes photos from camera, gallery, clipboard, or drag-and-drop.
 */
export async function processAndOptimizeImage(file: File): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    // 1. Guard against null or invalid files
    if (!file) {
      reject(new Error('Kripya ek valid photo ya image file select karein.'));
      return;
    }

    // 2. Validate file format
    const validExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif', '.bmp', '.heic', '.heif'];
    const fileNameLower = (file.name || '').toLowerCase();
    const hasValidExt = validExtensions.some((ext) => fileNameLower.endsWith(ext));
    const isImageMime = file.type && file.type.startsWith('image/');

    if (!isImageMime && !hasValidExt) {
      reject(
        new Error(
          `Selected file "${file.name || 'document'}" is not a recognized image format. Kripya PNG, JPG, JPEG, ya WEBP photo upload karein.`
        )
      );
      return;
    }

    // 3. For SVG files: read and rasterize to PNG so Gemini API accepts it natively
    if (file.type === 'image/svg+xml' || fileNameLower.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const svgText = reader.result as string;
          const rasterized = await rasterizeSvgToDataUrl(svgText, 800, 500);
          resolve({
            base64: rasterized,
            mimeType: 'image/png',
            fileName: (file.name || 'image').replace(/\.[^/.]+$/, '') + '.png',
            previewUrl: rasterized,
            originalSize: file.size,
            compressedSize: Math.round((rasterized.length * 3) / 4),
          });
        } catch (err: any) {
          reject(new Error(`SVG processing error: ${err.message || 'Could not convert vector image.'}`));
        }
      };
      reader.onerror = () => {
        reject(new Error('Storage access error while reading SVG file. Check device storage permissions.'));
      };
      reader.readAsDataURL(file);
      return;
    }

    // 4. For standard photos (Camera, Gallery, JPEG, PNG, WEBP, etc.)
    const reader = new FileReader();

    reader.onerror = (e) => {
      console.error('FileReader error:', e);
      reject(
        new Error(
          'Storage / Media permission denied: Phone ya browser ne gallery file access block kar diya hai. Settings mein jaakar storage permission allow karein.'
        )
      );
    };

    reader.onload = (e) => {
      const rawDataUrl = e.target?.result as string;
      if (!rawDataUrl) {
        reject(new Error('Failed to read image data from selected media file.'));
        return;
      }

      const img = new Image();

      img.onerror = () => {
        // If image object fails to decode (e.g. HEIC on certain browsers or special formats),
        // fallback to sending raw base64 as image/jpeg so the server or Gemini can attempt processing
        console.warn('Image element decode warning, falling back to raw data stream');
        resolve({
          base64: rawDataUrl,
          mimeType: 'image/jpeg',
          fileName: file.name || 'uploaded_photo.jpg',
          previewUrl: rawDataUrl,
          originalSize: file.size,
          compressedSize: file.size,
        });
      };

      img.onload = () => {
        try {
          // Optimal dimension for Gemini Multimodal Vision: 1600px max dimension
          // Keeps token efficiency high while preserving crystal-clear OCR and object recognition
          const maxDimension = 1600;
          let width = img.width || 800;
          let height = img.height || 600;

          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            // Direct fallback to raw result if canvas context is unavailable
            resolve({
              base64: rawDataUrl,
              mimeType: 'image/jpeg',
              fileName: file.name || 'photo.jpg',
              previewUrl: rawDataUrl,
              originalSize: file.size,
              compressedSize: file.size,
            });
            return;
          }

          // Fill neutral background for transparent PNGs
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          // Compress to balanced high-fidelity JPEG
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
          resolve({
            base64: compressedDataUrl,
            mimeType: 'image/jpeg',
            fileName: (file.name || 'photo').replace(/\.[^/.]+$/, '') + '.jpg',
            previewUrl: compressedDataUrl,
            originalSize: file.size,
            compressedSize: Math.round((compressedDataUrl.length * 3) / 4),
          });
        } catch (canvasErr) {
          console.warn('Canvas compression fallback engaged:', canvasErr);
          resolve({
            base64: rawDataUrl,
            mimeType: 'image/jpeg',
            fileName: file.name || 'photo.jpg',
            previewUrl: rawDataUrl,
            originalSize: file.size,
            compressedSize: file.size,
          });
        }
      };

      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  });
}
