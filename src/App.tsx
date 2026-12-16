import React, { useState } from 'react';
import { Header } from './components/Header';
import { CornerSwipeBar } from './components/CornerSwipeBar';
import { ChromobilSXBrowser } from './components/ChromobilSXBrowser';
import { DesignerEnvironment } from './components/DesignerEnvironment';
import { SuboriginSimulator } from './components/SuboriginSimulator';
import { ArchitectureComparison } from './components/ArchitectureComparison';
import { AIConsultant } from './components/AIConsultant';
import { DocumentReader } from './components/DocumentReader';
import { SecurityQuiz } from './components/SecurityQuiz';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('browser');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-grow pb-20">
        {activeTab === 'browser' && <ChromobilSXBrowser onNavigateTab={setActiveTab} />}
        {activeTab === 'ecosystem' && <DesignerEnvironment />}
        {activeTab === 'simulator' && <SuboriginSimulator />}
        {activeTab === 'comparison' && <ArchitectureComparison />}
        {activeTab === 'consultant' && <AIConsultant />}
        {activeTab === 'document' && <DocumentReader />}
        {activeTab === 'quiz' && <SecurityQuiz />}
      </main>

      <CornerSwipeBar activeTab={activeTab} setActiveTab={setActiveTab} />

      <footer className="bg-slate-950 border-t border-slate-900 py-6 pb-24 sm:pb-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="text-slate-400">
            ChromobilSX &bull; Navegador Eficiente Estilo WELFT &bull; Hub de Seguridad &amp; Suborígenes de Chromium
          </p>
          <p className="text-slate-600">
            Accesos oficiales directos &bull; Entorno del Diseñador: Sistemobile &amp; MSN Digital &bull; Versión DEMO
          </p>
        </div>
      </footer>
    </div>
  );
}
