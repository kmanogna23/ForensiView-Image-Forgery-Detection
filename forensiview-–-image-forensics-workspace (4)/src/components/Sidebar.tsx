import React from 'react';
import { PageType, ElaAnalysisResult } from '../types';
import { Home, Layers, FileSearch, FileText, Info, PanelLeftClose } from 'lucide-react';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  activeAnalysis: ElaAnalysisResult | null;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  activeAnalysis,
  isOpen,
  onClose,
}) => {
  const navItems: { id: PageType; label: string; icon: React.ReactNode }[] = [
    { id: 'Home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'ELA Forgery Analysis', label: 'ELA Forgery Analysis', icon: <Layers className="w-4 h-4" /> },
    { id: 'Image Metadata', label: 'Image Metadata', icon: <FileSearch className="w-4 h-4" /> },
    { id: 'Analysis Reports', label: 'Analysis Reports', icon: <FileText className="w-4 h-4" /> },
    { id: 'About ELA', label: 'About ELA', icon: <Info className="w-4 h-4" /> },
  ];

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="w-64 shrink-0 bg-white dark:bg-slate-900/95 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between p-4 z-30 transition-colors fixed md:static inset-y-0 left-0 shadow-xl md:shadow-none animate-slideInLeft">
        <div>
          {/* Brand Lockup with Close Button */}
          <div className="pb-4 pt-1 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🔍</span>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-sans">
                  ForensiView
                </span>
              </div>
              <div className="text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase mt-0.5">
                Image Forensics Workspace
              </div>
            </div>

            <button
              onClick={onClose}
              title="Close sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Section Label */}
          <div className="mt-5 mb-2 px-2 text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Workspace Navigation
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <span className={isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer / Active Session Indicator */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
          {activeAnalysis ? (
            <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/40">
              <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 flex items-center justify-between">
                <span>Active Session</span>
                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {activeAnalysis.width}×{activeAnalysis.height}
                </span>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 truncate mt-0.5" title={activeAnalysis.name}>
                {activeAnalysis.name}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 dark:text-slate-500 px-1">
              No image analyzed in this session.
            </div>
          )}

          <div className="text-[11px] text-slate-400 dark:text-slate-500 px-1">
            ForensiView · Academic Digital Forensics
          </div>
        </div>
      </aside>
    </>
  );
};
