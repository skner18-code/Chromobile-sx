import React from 'react';
import { Compass, Shield, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab?: (tab: string) => void;
}

const TAB_TITLES: Record<string, string> = {
  browser: 'ChromobilSX &bull; Navegador',
  ecosystem: 'Entorno del Diseñador',
  document: 'Spec & Reader',
  simulator: 'Sandbox Simulator',
  comparison: 'Architecture Matrix',
  consultant: 'AI Security Expert',
  quiz: 'Security Quiz',
};

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="bg-slate-950/95 backdrop-blur-md border-b border-cyan-500/20 text-white sticky top-0 z-40 shadow-[0_4px_25px_rgba(0,0,0,0.6)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab?.('browser')}
            className="flex items-center space-x-3 text-left focus:outline-none group cursor-pointer"
          >
            <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-2 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] transition-all">
              <img src="/assets/chromobilsx-logo.png" alt="Logo de ChromobilSX" className="w-8 h-8 rounded-lg object-cover" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-extrabold bg-gradient-to-r from-cyan-300 via-blue-200 to-white bg-clip-text text-transparent">
                  ChromobilSX
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-mono font-bold uppercase tracking-wider">
                  WELFT
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Navegador Eficiente &bull; Seguridad de Suborígenes
              </p>
            </div>
          </button>

          {/* Quick Tab Links for desktop */}
          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab?.('browser')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'browser'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Navegador
            </button>
            <button
              type="button"
              onClick={() => setActiveTab?.('ecosystem')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'ecosystem'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Entorno Diseñador
            </button>
            <button
              type="button"
              onClick={() => setActiveTab?.('simulator')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'simulator'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Simulador
            </button>
            <button
              type="button"
              onClick={() => setActiveTab?.('comparison')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'comparison'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Matriz SOP
            </button>
            <button
              type="button"
              onClick={() => setActiveTab?.('consultant')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'consultant'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Asesor
            </button>
          </nav>

          {/* Right badge: Active Mode + DEMO status */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/80 border border-amber-600/60 px-2.5 py-1 rounded-lg shadow-sm">
              DEMO
            </span>
            <span className="text-xs font-medium text-cyan-300 bg-slate-900/90 border border-cyan-800/60 px-3 py-1 rounded-lg hidden sm:inline-block">
              <span dangerouslySetInnerHTML={{ __html: TAB_TITLES[activeTab] ?? 'ChromobilSX' }} />
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
