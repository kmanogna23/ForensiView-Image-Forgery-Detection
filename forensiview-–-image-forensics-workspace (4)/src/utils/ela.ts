import { ElaAnalysisResult } from '../types';

export function computeEla(
  img: HTMLImageElement,
  filename: string,
  fileSize: number,
  quality: number,
  scale: number
): Promise<ElaAnalysisResult> {
  return new Promise((resolve, reject) => {
    try {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;

      // 1. Original canvas
      const origCanvas = document.createElement('canvas');
      origCanvas.width = width;
      origCanvas.height = height;
      const origCtx = origCanvas.getContext('2d', { willReadFrequently: true });
      if (!origCtx) throw new Error('Could not initialize canvas context');
      origCtx.drawImage(img, 0, 0);

      // 2. Recompress at specified quality
      const qualityFraction = Math.max(0.01, Math.min(1.0, quality / 100));
      const recompressedDataUrl = origCanvas.toDataURL('image/jpeg', qualityFraction);

      const recompressedImg = new Image();
      recompressedImg.onload = () => {
        try {
          const recompCanvas = document.createElement('canvas');
          recompCanvas.width = width;
          recompCanvas.height = height;
          const recompCtx = recompCanvas.getContext('2d', { willReadFrequently: true });
          if (!recompCtx) throw new Error('Could not initialize recompression canvas context');
          recompCtx.drawImage(recompressedImg, 0, 0);

          const origImageData = origCtx.getImageData(0, 0, width, height);
          const recompImageData = recompCtx.getImageData(0, 0, width, height);

          const origPixels = origImageData.data;
          const recompPixels = recompImageData.data;

          const outCanvas = document.createElement('canvas');
          outCanvas.width = width;
          outCanvas.height = height;
          const outCtx = outCanvas.getContext('2d');
          if (!outCtx) throw new Error('Could not initialize output canvas context');

          const outImageData = outCtx.createImageData(width, height);
          const outPixels = outImageData.data;

          let totalDiffSum = 0;
          let maxDiff = 0;
          const totalChannels = width * height * 3;

          for (let i = 0; i < origPixels.length; i += 4) {
            const diffR = Math.abs(origPixels[i] - recompPixels[i]);
            const diffG = Math.abs(origPixels[i + 1] - recompPixels[i + 1]);
            const diffB = Math.abs(origPixels[i + 2] - recompPixels[i + 2]);

            totalDiffSum += diffR + diffG + diffB;
            if (diffR > maxDiff) maxDiff = diffR;
            if (diffG > maxDiff) maxDiff = diffG;
            if (diffB > maxDiff) maxDiff = diffB;

            outPixels[i] = Math.min(255, Math.round(diffR * scale));
            outPixels[i + 1] = Math.min(255, Math.round(diffG * scale));
            outPixels[i + 2] = Math.min(255, Math.round(diffB * scale));
            outPixels[i + 3] = 255; // Full opacity
          }

          outCtx.putImageData(outImageData, 0, 0);
          const elaDataUrl = outCanvas.toDataURL('image/png');
          const originalDataUrl = origCanvas.toDataURL('image/png');

          const meanDiff = totalChannels > 0 ? totalDiffSum / totalChannels : 0;

          const now = new Date();
          const timestamp = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

          resolve({
            name: filename,
            width,
            height,
            size: fileSize,
            quality,
            scale,
            mean: meanDiff,
            maximum: maxDiff,
            timestamp,
            originalDataUrl,
            elaDataUrl
          });
        } catch (err) {
          reject(err);
        }
      };

      recompressedImg.onerror = () => {
        reject(new Error('Failed to load recompressed image for comparison.'));
      };

      recompressedImg.src = recompressedDataUrl;
    } catch (err) {
      reject(err);
    }
  });
}
