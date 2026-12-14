export type PageType = 
  | 'Home' 
  | 'ELA Forgery Analysis' 
  | 'Image Metadata' 
  | 'Analysis Reports' 
  | 'About ELA';

export type ThemeMode = 'dark' | 'light';

export interface ElaAnalysisResult {
  name: string;
  width: number;
  height: number;
  size: number;
  quality: number;
  scale: number;
  mean: number;
  maximum: number;
  timestamp: string;
  originalDataUrl: string;
  elaDataUrl: string;
}

export interface ExifTagItem {
  name: string;
  value: string;
  description?: string;
}

export interface ImageMetadataResult {
  filename: string;
  fileSize: number;
  width: number;
  height: number;
  format: string;
  aspectRatio: string;
  colorSpace: string;
  previewUrl: string;
  exifTags: ExifTagItem[];
}
