import ExifReader from 'exifreader';
import { ImageMetadataResult, ExifTagItem } from '../types';

export async function parseImageMetadata(
  file: File | Blob,
  filename: string
): Promise<ImageMetadataResult> {
  const arrayBuffer = await file.arrayBuffer();
  const previewUrl = URL.createObjectURL(file);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const divisor = gcd(width, height);
      const aspectWidth = Math.round((width / divisor) * 10) / 10;
      const aspectHeight = Math.round((height / divisor) * 10) / 10;
      const ratioNum = (width / height).toFixed(2);
      const aspectRatio = `${aspectWidth}:${aspectHeight} (${ratioNum}:1)`;

      let detectedFormat = 'Unknown';
      if (file.type) {
        detectedFormat = file.type.replace('image/', '').toUpperCase();
      } else {
        const ext = filename.split('.').pop();
        if (ext) detectedFormat = ext.toUpperCase();
      }

      const exifTags: ExifTagItem[] = [];

      try {
        const tags = ExifReader.load(arrayBuffer, { expanded: true });

        // Extract clean standard EXIF fields if available
        if (tags.exif) {
          for (const [key, tagObj] of Object.entries(tags.exif)) {
            if (key === 'MakerNote' || key === 'UserComment' && !tagObj.description) continue;
            exifTags.push({
              name: key,
              value: tagObj.description || String(tagObj.value || '')
            });
          }
        }

        // Check if camera/file info exists in expanded tags
        if (tags.file) {
          for (const [key, tagObj] of Object.entries(tags.file)) {
            if (['File Type', 'MIME Type', 'Bits Per Sample'].includes(key)) {
              exifTags.push({
                name: key,
                value: tagObj.description || String(tagObj.value || '')
              });
            }
          }
        }

        // GPS tags
        if (tags.gps && Object.keys(tags.gps).length > 0) {
          const lat = tags.gps.Latitude;
          const lon = tags.gps.Longitude;
          if (lat !== undefined && lon !== undefined) {
            exifTags.push({
              name: 'GPS Coordinates',
              value: `${lat.toFixed(6)}, ${lon.toFixed(6)}`
            });
          }
        }
      } catch (e) {
        // Many files don't have EXIF or ExifReader fails silently; handled cleanly
      }

      resolve({
        filename,
        fileSize: file.size,
        width,
        height,
        format: detectedFormat,
        aspectRatio,
        colorSpace: 'sRGB / 24-bit TrueColor',
        previewUrl,
        exifTags
      });
    };

    img.onerror = () => {
      resolve({
        filename,
        fileSize: file.size,
        width: 0,
        height: 0,
        format: 'Unknown',
        aspectRatio: 'Unknown',
        colorSpace: 'Unknown',
        previewUrl,
        exifTags: []
      });
    };

    img.src = previewUrl;
  });
}
