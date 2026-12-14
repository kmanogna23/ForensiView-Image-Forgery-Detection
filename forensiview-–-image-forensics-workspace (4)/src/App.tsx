/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PageType, ElaAnalysisResult, ThemeMode } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ElaView } from './components/ElaView';
import { MetadataView } from './components/MetadataView';
import { ReportsView } from './components/ReportsView';
import { AboutView } from './components/AboutView';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('Home');
  const [activeAnalysis, setActiveAnalysis] = useState<ElaAnalysisResult | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (localStorage.getItem('forensiview_theme') as ThemeMode) || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
      document.body.style.backgroundColor = '#020617';
      document.body.style.color = '#f8fafc';
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
      document.body.style.backgroundColor = '#f8fafc';
      document.body.style.color = '#0f172a';
    }
    localStorage.setItem('forensiview_theme', theme);
  }, [theme]);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'dark' : ''}`} data-theme={theme}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-400 transition-colors duration-150">
        {/* Sidebar Navigation */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          activeAnalysis={activeAnalysis}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <Header
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={toggleSidebar}
            theme={theme}
            onSelectTheme={setTheme}
          />

          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 transition-colors">
            {currentPage === 'Home' && (
              <HomeView onNavigate={handleNavigate} />
            )}

            {currentPage === 'ELA Forgery Analysis' && (
              <ElaView
                currentAnalysis={activeAnalysis}
                onAnalysisComplete={(res) => setActiveAnalysis(res)}
                onNavigateToReports={() => handleNavigate('Analysis Reports')}
              />
            )}

            {currentPage === 'Image Metadata' && (
              <MetadataView />
            )}

            {currentPage === 'Analysis Reports' && (
              <ReportsView
                currentAnalysis={activeAnalysis}
                onNavigateToEla={() => handleNavigate('ELA Forgery Analysis')}
              />
            )}

            {currentPage === 'About ELA' && (
              <AboutView onNavigate={handleNavigate} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
