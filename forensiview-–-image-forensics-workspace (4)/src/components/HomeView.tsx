import React from 'react';
import { PageType } from '../types';
import { ArrowRight, Layers, FileSearch, FileText, BookOpen } from 'lucide-react';
import heroBgImage from '../assets/images/forensic_hero_bg_1792857743777.jpg';

interface HomeViewProps {
  onNavigate: (page: PageType) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Card */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 dark:border-indigo-500/25 shadow-sm dark:shadow-xl bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/70 dark:bg-slate-950 transition-colors">
        {/* Background Image with Adaptive Scrim Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-15 dark:opacity-45 mix-blend-luminosity scale-105 transition-all duration-1000"
          style={{ backgroundImage: `url(${heroBgImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-indigo-50/60 dark:from-slate-950 dark:via-slate-950/85 dark:to-indigo-950/60 transition-colors" />
        <div className="absolute top-0 right-0 w-96 h-full bg-radial from-indigo-500/10 dark:from-sky-500/10 to-transparent pointer-events-none" />

        <div className="relative z-10 p-8 sm:p-12 max-w-3xl">
          <div className="text-xs font-bold tracking-widest text-indigo-600 dark:text-sky-400 uppercase mb-3">
            Digital Image Forensics
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            ForensiView
          </h1>
          <div className="text-lg sm:text-xl font-semibold text-indigo-700 dark:text-sky-300 mt-2 mb-4">
            Investigate Images. Discover the Details.
          </div>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Explore image compression differences and metadata to support the investigation
            of potentially manipulated images using digital-forensics techniques.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 mt-8">
            <button
              onClick={() => onNavigate('ELA Forgery Analysis')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <span>Start ELA Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('Image Metadata')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 shadow-xs transition-all cursor-pointer"
            >
              Inspect Metadata
            </button>
          </div>
        </div>
      </div>

      {/* Feature Cards Section */}
      <div>
        <div className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-2">
          Forensic Capabilities
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">
          Explore Analysis Tools
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1 */}
          <div 
            onClick={() => onNavigate('ELA Forgery Analysis')}
            className="group p-6 rounded-xl bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/40 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                ELA Forgery Analysis
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Examine compression differences by comparing an image with a recompressed version.
                Identify regions where compression error levels deviate.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300">
              <span>Open ELA Workspace</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>

          {/* Card 2 */}
          <div 
            onClick={() => onNavigate('Image Metadata')}
            className="group p-6 rounded-xl bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500/40 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <FileSearch className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
                Image Metadata
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Inspect image dimensions, file properties, format, and available EXIF metadata
                including capture hardware, camera settings, and timestamps.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-sky-600 dark:text-sky-400 group-hover:text-sky-500 dark:group-hover:text-sky-300">
              <span>Inspect Metadata</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>

          {/* Card 3 */}
          <div 
            onClick={() => onNavigate('Analysis Reports')}
            className="group p-6 rounded-xl bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/40 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                Analysis Reports
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Review the latest analysis from your current session and download
                its structured summary and high-resolution ELA output.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300">
              <span>View Session Reports</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>

          {/* Card 4 */}
          <div 
            onClick={() => onNavigate('About ELA')}
            className="group p-6 rounded-xl bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500/40 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
                Understanding ELA
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Learn how Error Level Analysis works, how JPEG quantization tables behave,
                and understand the critical methodological limitations.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-sky-600 dark:text-sky-400 group-hover:text-sky-500 dark:group-hover:text-sky-300">
              <span>Read Forensic Guide</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </div>
      </div>

      {/* How it works Section */}
      <div className="p-6 sm:p-8 rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800">
        <div className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase mb-2">
          Methodology
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
          How Error Level Analysis Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
              01. UPLOAD IMAGE
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-200">
              Ingest Candidate JPEG
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Upload the original, un-re-saved JPEG candidate to preserve the original quantization history.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
              02. RECOMPRESS & DIFF
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-200">
              Compute Quantization Error
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Recompress the image at a known quality factor and amplify subtle mathematical pixel differences.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
              03. EVALUATE EVIDENCE
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-200">
              Examine Variance & Metadata
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Compare uniform texture regions, inspect EXIF hardware signatures, and export forensic documentation.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div>
          <strong className="text-slate-700 dark:text-slate-400">ForensiView</strong> — Digital Image Forensics Workspace
        </div>
        <div>Academic Engineering Project · For Investigation & Research</div>
      </div>
    </div>
  );
};
