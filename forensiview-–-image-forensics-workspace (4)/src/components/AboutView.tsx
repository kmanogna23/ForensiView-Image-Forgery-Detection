import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { PageType } from '../types';

interface AboutViewProps {
  onNavigate: (page: PageType) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Understanding Error Level Analysis
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Theoretical foundation, mechanics, and forensic methodology of Error Level Analysis (ELA).
        </p>
      </div>

      {/* Intro Disclaimer / Definition Box */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-xs text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <strong className="text-sky-600 dark:text-sky-300">Error Level Analysis (ELA)</strong> is a forensic observation technique that visualizes differences in compression error across an image. JPEG encoding divides images into 8×8 pixel blocks and applies lossy Discrete Cosine Transform (DCT) quantization. When an image is modified and re-saved, manipulated regions often exhibit a different compression generation and error rate compared to unaltered areas.
      </div>

      {/* 2-Column Split: Mechanics & Interpretations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Column 1: How it Works */}
        <div className="p-6 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <span className="text-indigo-600 dark:text-indigo-400">01.</span>
            <span>How ELA Works</span>
          </div>

          <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed list-decimal list-inside">
            <li>
              <strong className="text-slate-800 dark:text-slate-200">Baseline Ingestion:</strong> The original candidate JPEG image is loaded without re-encoding to retain its native DCT quantization grid.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-200">Controlled Recompression:</strong> A temporary copy is saved in memory at a specified quality level (typically 90–95%) using standardized quantization tables.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-200">Difference Calculation:</strong> The recompressed copy is subtracted from the original candidate on a channel-by-channel basis: <code className="text-sky-600 dark:text-sky-300">|original - recompressed|</code>.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-200">Amplification:</strong> The raw differences (typically faint values between 0 and 15 out of 255) are multiplied by an enhancement scale (e.g. 10–15×) so patterns are visible to human investigators.
            </li>
          </ol>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              What Patterns Might Indicate
            </div>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed list-disc list-inside">
              <li>
                <strong className="text-slate-700 dark:text-slate-300">Uniform Error Distribution:</strong> In an authentic, uniformly compressed photo, areas of similar texture and edge density typically exhibit consistent error brightness.
              </li>
              <li>
                <strong className="text-slate-700 dark:text-slate-300">Inconsistent Brightness:</strong> Spliced elements from foreign sources or selectively retouched regions often compress at different rates, appearing distinctly brighter or darker.
              </li>
              <li>
                <strong className="text-slate-700 dark:text-slate-300">High-Contrast Edge Energy:</strong> High-frequency borders, text, and hard edges naturally retain higher quantization error than smooth sky or flat walls.
              </li>
            </ul>
          </div>
        </div>

        {/* Column 2: Limitations & Methodology */}
        <div className="p-6 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <span className="text-sky-600 dark:text-sky-400">02.</span>
            <span>Critical Forensic Limitations</span>
          </div>

          <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 text-xs text-amber-800 dark:text-amber-200/90 leading-relaxed flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Not a Standalone Proof:</strong> ELA provides visual leads for investigation; it cannot independently prove that an image has been manipulated.
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed list-disc list-inside">
            <li>
              <strong className="text-slate-700 dark:text-slate-300">Edges vs. Splicing:</strong> Sharp transitions, dark-to-light boundaries, and high-frequency noise will always look bright in ELA, even in 100% authentic camera photos.
            </li>
            <li>
              <strong className="text-slate-700 dark:text-slate-300">Repeated Recompression:</strong> Each time a JPEG is saved, quantization degrades. Multi-generation re-saving (e.g. sharing on social platforms) flattens error variance across the image.
            </li>
            <li>
              <strong className="text-slate-700 dark:text-slate-300">Synthetic & AI Images:</strong> AI-generated images that are rendered and saved as single-pass JPEGs may exhibit uniform error levels across the entire frame.
            </li>
          </ul>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              Recommended Forensic Workflow
            </div>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed list-disc list-inside">
              <li>
                <strong className="text-slate-700 dark:text-slate-300">Preserve Original Artifacts:</strong> Never perform ELA on screenshots or social media downloads when camera originals are accessible.
              </li>
              <li>
                <strong className="text-slate-700 dark:text-slate-300">Inspect EXIF Metadata First:</strong> Check camera make, firmware, exposure, and editing software signatures.
              </li>
              <li>
                <strong className="text-slate-700 dark:text-slate-300">Compare Similar Texture Regions:</strong> Only compare suspected areas to known authentic areas with similar frequency and texture characteristics.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-6 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Ready to inspect an image?
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Upload a JPEG candidate or load a sample image in the ELA workspace.
          </div>
        </div>
        <button
          onClick={() => onNavigate('ELA Forgery Analysis')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
        >
          <span>Open ELA Workspace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
