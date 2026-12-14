import React, { useState, useRef } from 'react';
import { ElaAnalysisResult } from '../types';
import { computeEla } from '../utils/ela';
import { Upload, Download, Sliders, ArrowRight, Image as ImageIcon } from 'lucide-react';
import sampleImageSrc from '../assets/images/sample_forensic_doc_1792857771147.jpg';

interface ElaViewProps {
  currentAnalysis: ElaAnalysisResult | null;
  onAnalysisComplete: (result: ElaAnalysisResult) => void;
  onNavigateToReports: () => void;
}

export const ElaView: React.FC<ElaViewProps> = ({
  currentAnalysis,
  onAnalysisComplete,
  onNavigateToReports
}) => {
  const [quality, setQuality] = useState<number>(currentAnalysis?.quality ?? 90);
  const [scale, setScale] = useState<number>(currentAnalysis?.scale ?? 12);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeImageElement, setActiveImageElement] = useState<HTMLImageElement | null>(null);
  const [activeFileName, setActiveFileName] = useState<string>(currentAnalysis?.name ?? '');
  const [activeFileSize, setActiveFileSize] = useState<number>(currentAnalysis?.size ?? 0);
  const [viewMode, setViewMode] = useState<'side-by-side' | 'slider'>('side-by-side');
  const [splitPos, setSplitPos] = useState<number>(50);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Recalculate ELA when sliders change if an image is loaded
  const triggerComputation = async (
    img: HTMLImageElement,
    filename: string,
    fileSize: number,
    qVal: number,
    sVal: number
  ) => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const result = await computeEla(img, filename, fileSize, qVal, sVal);
      onAnalysisComplete(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error executing Error Level Analysis.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('jpeg') && !file.name.match(/\.(jpg|jpeg)$/i)) {
      setErrorMsg('Error Level Analysis is designed specifically for JPEG (.jpg, .jpeg) images to evaluate discrete cosine transform quantization.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setActiveImageElement(img);
        setActiveFileName(file.name);
        setActiveFileSize(file.size);
        triggerComputation(img, file.name, file.size, quality, scale);
      };
      img.onerror = () => {
        setErrorMsg('Failed to decode the uploaded image.');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const loadSampleImage = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const sampleName = 'city_architecture_sample.jpg';
      const sampleSize = 245000;
      setActiveImageElement(img);
      setActiveFileName(sampleName);
      setActiveFileSize(sampleSize);
      triggerComputation(img, sampleName, sampleSize, quality, scale);
    };
    img.onerror = () => {
      setErrorMsg('Failed to load sample test image.');
    };
    img.src = sampleImageSrc;
  };

  // Recompute when quality or scale changes via sliders
  const handleQualityCommit = (newQ: number) => {
    setQuality(newQ);
    if (activeImageElement) {
      triggerComputation(activeImageElement, activeFileName, activeFileSize, newQ, scale);
    }
  };

  const handleScaleCommit = (newS: number) => {
    setScale(newS);
    if (activeImageElement) {
      triggerComputation(activeImageElement, activeFileName, activeFileSize, quality, newS);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title & Description */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          ELA Forgery Analysis
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Compare an image with a recompressed copy to examine compression error variances across regions.
        </p>
      </div>

      {/* Control Panel: Sliders & Actions */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Analysis Parameters</span>
          </div>
          <button
            onClick={loadSampleImage}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Load Sample Forensic Image</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quality Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="jpeg-quality-slider" className="font-medium text-slate-700 dark:text-slate-300">JPEG Recompression Quality</label>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{quality}%</span>
            </div>
            <input
              id="jpeg-quality-slider"
              type="range"
              min="50"
              max="98"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              onMouseUp={(e) => handleQualityCommit(Number((e.target as HTMLInputElement).value))}
              onTouchEnd={(e) => handleQualityCommit(Number((e.target as HTMLInputElement).value))}
              className="w-full accent-indigo-600 dark:accent-indigo-500 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              <span>50% (High artifacts)</span>
              <span>90-95% (Standard)</span>
              <span>98% (Subtle)</span>
            </div>
          </div>

          {/* Scale Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="brightness-amplification-slider" className="font-medium text-slate-700 dark:text-slate-300">Brightness Amplification Scale</label>
              <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">{scale}×</span>
            </div>
            <input
              id="brightness-amplification-slider"
              type="range"
              min="1"
              max="30"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              onMouseUp={(e) => handleScaleCommit(Number((e.target as HTMLInputElement).value))}
              onTouchEnd={(e) => handleScaleCommit(Number((e.target as HTMLInputElement).value))}
              className="w-full accent-sky-600 dark:accent-sky-500 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              <span>1× (Raw)</span>
              <span>10-15× (Recommended)</span>
              <span>30× (Maximum)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Zone */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="p-8 rounded-xl border border-dashed border-indigo-400 dark:border-indigo-500/40 hover:border-indigo-600 dark:hover:border-indigo-400 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900/70 shadow-xs transition-all text-center cursor-pointer group"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,image/jpeg"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
          <Upload className="w-6 h-6" />
        </div>
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          Click to upload candidate JPEG image
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Supports JPEG / JPG. Original camera captures preserve best forensic value.
        </div>
        {activeFileName && (
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-mono text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-slate-700">
            <span>Selected: {activeFileName}</span>
            <span className="text-slate-400">·</span>
            <span>{(activeFileSize / 1024).toFixed(1)} KB</span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Active Results Section */}
      {currentAnalysis && (
        <div className="space-y-6">
          {/* Metrics Row */}
          <div>
            <div className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-3">
              Analysis Metrics
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Width</div>
                <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
                  {currentAnalysis.width} <span className="text-xs font-sans text-slate-500 dark:text-slate-400">px</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Height</div>
                <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
                  {currentAnalysis.height} <span className="text-xs font-sans text-slate-500 dark:text-slate-400">px</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Mean Difference</div>
                <div className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-1">
                  {currentAnalysis.mean.toFixed(2)}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Max Channel Error</div>
                <div className="text-xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1">
                  {currentAnalysis.maximum}
                </div>
              </div>
            </div>
          </div>

          {/* Comparison View Tabs & Splitter */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Side-by-Side Comparison
              </div>

              {/* View mode toggle */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium">
                <button
                  onClick={() => setViewMode('side-by-side')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    viewMode === 'side-by-side'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Dual Columns
                </button>
                <button
                  onClick={() => setViewMode('slider')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    viewMode === 'slider'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Split Slider
                </button>
              </div>
            </div>

            {viewMode === 'side-by-side' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>Original Image</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">RGB Baseline</span>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-black/40 aspect-4/3 flex items-center justify-center">
                    <img
                      src={currentAnalysis.originalDataUrl}
                      alt="Original candidate"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 flex items-center justify-between">
                    <span>ELA Visualization</span>
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono">
                      Q: {currentAnalysis.quality}% · Scale: {currentAnalysis.scale}×
                    </span>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 aspect-4/3 flex items-center justify-center">
                    <img
                      src={currentAnalysis.elaDataUrl}
                      alt="ELA visualization"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-black/60 h-[480px] select-none">
                  {/* Underneath: ELA */}
                  <img
                    src={currentAnalysis.elaDataUrl}
                    alt="ELA visualization"
                    className="absolute inset-0 w-full h-full object-contain"
                  />

                  {/* Overneath: Original clipped */}
                  <div 
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  >
                    <img
                      src={currentAnalysis.originalDataUrl}
                      alt="Original candidate"
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  </div>

                  {/* Divider line */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-sky-400 shadow-lg pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-slate-900 border-2 border-sky-400 flex items-center justify-center text-[10px] text-sky-400 font-bold">
                      ↔
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Original</span>
                  <label htmlFor="split-position-slider" className="sr-only">Split comparison position</label>
                  <input
                    id="split-position-slider"
                    type="range"
                    min="0"
                    max="100"
                    value={splitPos}
                    onChange={(e) => setSplitPos(Number(e.target.value))}
                    className="w-full accent-sky-500 bg-slate-200 dark:bg-slate-800 h-1.5 rounded cursor-pointer"
                  />
                  <span className="text-xs text-indigo-600 dark:text-indigo-400">ELA Diff</span>
                </div>
              </div>
            )}

            {/* Forensic Interpretation Note */}
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-sky-600 dark:text-sky-300">Forensic Interpretation Note:</strong> ELA highlights differences
              between an image and a recompressed version. Brighter areas denote regions with higher error levels
              relative to the recompression table. These differences may be useful for further investigation,
              but they do not independently prove image manipulation. Factors such as high-contrast edges, fine textures,
              and previous multi-generation recompression naturally elevate error levels.
            </div>

            {/* Download & Navigation Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <a
                href={currentAnalysis.elaDataUrl}
                download={`ela_${currentAnalysis.name.replace(/\.[^/.]+$/, '')}.png`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download ELA Visualization (PNG)</span>
              </a>

              <button
                onClick={onNavigateToReports}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              >
                <span>Generate Detailed Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instructions if no image */}
      {!currentAnalysis && (
        <div className="p-6 rounded-xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="text-sm font-bold text-slate-900 dark:text-slate-200">
            Analysis Guidelines
          </div>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc list-inside leading-relaxed">
            <li>
              <strong className="text-slate-800 dark:text-slate-300">Format Requirement:</strong> Error Level Analysis specifically analyzes 8×8 block Discrete Cosine Transform (DCT) quantization variances unique to JPEG files.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-300">Quality Calibration:</strong> Matching the candidate image&apos;s original encoding quality (usually 85–95%) minimizes baseline background noise.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-300">Scale Amplification:</strong> Raw mathematical difference values are faint (0–15); amplification makes patterns human-inspectable.
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};
