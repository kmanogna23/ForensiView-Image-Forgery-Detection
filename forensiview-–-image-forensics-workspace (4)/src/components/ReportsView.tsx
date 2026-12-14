import React from 'react';
import { ElaAnalysisResult } from '../types';
import { Download, FileText, ArrowRight } from 'lucide-react';

interface ReportsViewProps {
  currentAnalysis: ElaAnalysisResult | null;
  onNavigateToEla: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  currentAnalysis,
  onNavigateToEla
}) => {
  const generateTextReport = (analysis: ElaAnalysisResult): string => {
    return `==================================================
FORENSIVIEW - DIGITAL IMAGE FORENSICS REPORT
==================================================
Report Generated:      ${analysis.timestamp}
Subject Filename:      ${analysis.name}

IMAGE PROPERTIES
--------------------------------------------------
Dimensions:            ${analysis.width} x ${analysis.height} pixels
File Size:             ${analysis.size} bytes (${(analysis.size / 1024).toFixed(2)} KB)

ELA COMPUTATION PARAMETERS
--------------------------------------------------
Recompression Quality: ${analysis.quality} %
Brightness Scale:      ${analysis.scale} x

DIFFERENCE METRICS
--------------------------------------------------
Mean Pixel Difference:     ${analysis.mean.toFixed(4)}
Max Channel Difference:    ${analysis.maximum} (scale 0-255)

FORENSIC INTERPRETATION NOTES
--------------------------------------------------
Error Level Analysis (ELA) identifies discrepancies in compression
artifacts by subtracting a newly compressed copy from the original image.
High-frequency details, text, and hard edges naturally produce higher
differences than smooth, uniform gradients.

Cautionary Assessment:
Differences highlighted by ELA do not definitively prove forgery.
They suggest areas with differing compression histories or high local
entropy that merit closer forensic verification.
==================================================
ForensiView Forensic Workspace · Academic Engineering Project
`;
  };

  const handleDownloadTextReport = () => {
    if (!currentAnalysis) return;
    const content = generateTextReport(currentAnalysis);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forensiview_report_${currentAnalysis.name.replace(/\.[^/.]+$/, '')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!currentAnalysis) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Forensic Analysis Reports
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review, document, and export findings from your active session.
          </p>
        </div>

        <div className="p-12 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xs text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="text-base font-semibold text-slate-900 dark:text-white">
            No analysis performed yet in this session
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
            To generate a complete forensic report and export findings, upload and analyze a JPEG candidate in the ELA workspace.
          </p>
          <button
            onClick={onNavigateToEla}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
          >
            <span>Open ELA Forgery Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Forensic Analysis Reports
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Review, document, and export findings from your active session.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Analyzed At</div>
          <div className="text-sm font-bold font-mono text-slate-900 dark:text-white mt-1">
            {currentAnalysis.timestamp}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Resolution</div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {currentAnalysis.width} × {currentAnalysis.height} <span className="text-xs font-sans text-slate-500 dark:text-slate-400">px</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">Mean Error Level</div>
          <div className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-1">
            {currentAnalysis.mean.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Main Report Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Data & Interpretation */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase pb-2 border-b border-slate-100 dark:border-slate-800">
              Session Parameters & Findings
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400">Analyzed File</span>
                <span className="font-mono text-slate-900 dark:text-slate-200 font-semibold">{currentAnalysis.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400">Original Resolution</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{currentAnalysis.width} × {currentAnalysis.height} px</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400">Original File Size</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{(currentAnalysis.size / 1024).toFixed(2)} KB</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400">Recompression Quality</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold">{currentAnalysis.quality}%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400">Brightness Amplification</span>
                <span className="font-mono text-sky-600 dark:text-sky-400 font-semibold">{currentAnalysis.scale}×</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400">Mean Pixel Difference</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{currentAnalysis.mean.toFixed(4)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Max Channel Difference</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{currentAnalysis.maximum} / 255</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-4">
              <strong className="text-indigo-600 dark:text-indigo-300">Session Context:</strong> This report reflects the most recent analysis run within this active workspace session. Error Level Analysis is an observational methodology and should always be corroborated by metadata inspection and contextual provenance verification.
            </div>
          </div>

          {/* Action Downloads */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleDownloadTextReport}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Text Report (.txt)</span>
            </button>

            <a
              href={currentAnalysis.elaDataUrl}
              download={`forensiview_ela_${currentAnalysis.name.replace(/\.[^/.]+$/, '')}.png`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download ELA Image (.png)</span>
            </a>
          </div>
        </div>

        {/* Right Column: ELA Visual Preview */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-3 flex items-center justify-between">
              <span>Generated ELA Visualization</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">PNG Export Ready</span>
            </div>
            <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 aspect-4/3 flex items-center justify-center">
              <img
                src={currentAnalysis.elaDataUrl}
                alt="ELA visualization output"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Derived from 8×8 DCT block recompression error
          </div>
        </div>
      </div>
    </div>
  );
};
