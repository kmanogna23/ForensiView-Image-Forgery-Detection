import React from 'react';
import { PanelLeft, PanelLeftClose, Sun, Moon } from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  theme: ThemeMode;
  onSelectTheme: (mode: ThemeMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSidebarOpen,
  onToggleSidebar,
  theme,
  onSelectTheme
}) => {
  return (
    <header className="h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between shrink-0 z-10 sticky top-0 transition-colors">
      {/* Left Zone: Sidebar Toggle & Website Name */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          title={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <PanelLeft className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-lg">🔍</span>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white font-sans">
            ForensiView
          </span>
          <span className="hidden sm:inline-block text-slate-300 dark:text-slate-700 font-light">|</span>
          <span className="hidden sm:inline-block text-xs font-medium text-slate-500 dark:text-slate-400">
            Image Forensics Workspace
          </span>
        </div>
      </div>

      {/* Right Corner: Light / Dark Mode Segmented Switch */}
      <div className="flex items-center">
        <div className="flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 text-xs">
          <button
            onClick={() => onSelectTheme('light')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>Light</span>
          </button>

          <button
            onClick={() => onSelectTheme('dark')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-slate-700 text-white shadow-xs font-semibold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Dark</span>
          </button>
        </div>
      </div>
    </header>
  );
};
