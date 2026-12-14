import React, { useState, useRef } from 'react';
import { ImageMetadataResult } from '../types';
import { parseImageMetadata } from '../utils/metadata';
import { Upload, Download, Info, Image as ImageIcon } from 'lucide-react';
import sampleImageSrc from '../assets/images/sample_forensic_doc_1792857771147.jpg';

export const MetadataView: React.FC = () => {
  const [metadata, setMetadata] = useState<ImageMetadataResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const result = await parseImageMetadata(file, file.name);
      setMetadata(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error parsing image metadata.');
    } finally {
      setIsProcessing(false);
    }
  };

  const loadSample = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const response = await fetch(sampleImageSrc);
      const blob = await response.blob();
      const result = await parseImageMetadata(blob, 'city_architecture_sample.jpg');
      setMetadata(result);
    } catch (err: any) {
      setErrorMsg('Failed to load sample image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const generateReportText = (meta: ImageMetadataResult): string => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    let text = `==================================================
FORENSIVIEW - IMAGE METADATA INSPECTION REPORT
==================================================
Report Generated:  ${now}
Subject Filename:  ${meta.filename}
File Size:         ${(meta.fileSize / 1024).toFixed(2)} KB (${meta.fileSize} bytes)
Dimensions:        ${meta.width} x ${meta.height} pixels
Aspect Ratio:      ${meta.aspectRatio}
Detected Format:   ${meta.format}
Color Space:       ${meta.colorSpace}

EXIF FORENSIC METADATA (${meta.exifTags.length} tags detected)
--------------------------------------------------\n`;

    if (meta.exifTags.length > 0) {
      for (const tag of meta.exifTags) {
        text += `${tag.name.padEnd(25)}: ${tag.value}\n`;
      }
    } else {
      text += 'No EXIF metadata found. Metadata may have been stripped during export or transmission.\n';
    }

    text += `\n==================================================
ForensiView Forensic Workspace · Academic Engineering Project
`;
    return text;
  };

  const downloadReport = () => {
    if (!metadata) return;
    const content = generateReportText(metadata);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `metadata_${metadata.filename.replace(/\.[^/.]+$/, '')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Image Metadata Inspector
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Inspect dimensions, file properties, format, and embedded EXIF forensic tags.
          </p>
        </div>
        <button
          onClick={loadSample}
          className="self-start sm:self-auto text-xs text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-medium flex items-center gap-1.5 transition-colors cursor-pointer bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-lg shadow-xs"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Load Sample Image</span>
        </button>
      </div>

      {/* Upload Zone */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="p-8 rounded-xl border border-dashed border-sky-400 dark:border-sky-500/40 hover:border-sky-600 dark:hover:border-sky-400 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900/70 shadow-xs transition-all text-center cursor-pointer group"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
          <Upload className="w-6 h-6" />
        </div>
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          Click to upload image for metadata inspection
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Supports JPG, JPEG, PNG, and WEBP formats.
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Results */}
      {metadata && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Preview Column */}
            <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center justify-between">
                  <span>Image Preview</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{metadata.format}</span>
                </div>
                <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-black/40 aspect-4/3 flex items-center justify-center">
                  <img
                    src={metadata.previewUrl}
                    alt={metadata.filename}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={downloadReport}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 transition-colors shadow-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Metadata Report (.txt)</span>
                </button>
              </div>
            </div>

            {/* Properties Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-3">
                  File & Structural Properties
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
                    <div className="text-slate-500 dark:text-slate-400">Filename</div>
                    <div className="font-mono text-slate-900 dark:text-slate-200 font-medium truncate mt-0.5" title={metadata.filename}>
                      {metadata.filename}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
                    <div className="text-slate-500 dark:text-slate-400">File Size</div>
                    <div className="font-mono text-slate-900 dark:text-slate-200 font-medium mt-0.5">
                      {(metadata.fileSize / 1024).toFixed(2)} KB ({metadata.fileSize.toLocaleString()} bytes)
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
                    <div className="text-slate-500 dark:text-slate-400">Dimensions</div>
                    <div className="font-mono text-slate-900 dark:text-slate-200 font-medium mt-0.5">
                      {metadata.width} × {metadata.height} px
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
                    <div className="text-slate-500 dark:text-slate-400">Aspect Ratio</div>
                    <div className="font-mono text-slate-900 dark:text-slate-200 font-medium mt-0.5">
                      {metadata.aspectRatio}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
                    <div className="text-slate-500 dark:text-slate-400">Format</div>
                    <div className="font-mono text-slate-900 dark:text-slate-200 font-medium mt-0.5">
                      {metadata.format}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
                    <div className="text-slate-500 dark:text-slate-400">Color Mode</div>
                    <div className="font-mono text-slate-900 dark:text-slate-200 font-medium mt-0.5">
                      {metadata.colorSpace}
                    </div>
                  </div>
                </div>
              </div>

              {/* EXIF Metadata Table */}
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                    Embedded EXIF Metadata
                  </div>
                  <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400 font-medium">
                    {metadata.exifTags.length} tags detected
                  </span>
                </div>

                {metadata.exifTags.length > 0 ? (
                  <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                    {metadata.exifTags.map((tag, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <span className="font-semibold text-slate-800 dark:text-slate-300 w-1/3 truncate" title={tag.name}>
                          {tag.name}
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-400 w-2/3 truncate text-right" title={tag.value}>
                          {tag.value}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      No embedded EXIF metadata found in this file. Most social media websites, messaging applications, and standard screenshot utilities automatically scrub EXIF headers to protect user privacy.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
