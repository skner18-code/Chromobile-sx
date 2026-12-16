import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Globe,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  ArrowUpRight,
  Clock,
  Trash2,
  Copy,
  Check,
  Lock,
  EyeOff,
  AlertCircle,
  Sparkles,
  Layers,
  KeyRound,
  Compass,
} from 'lucide-react';

interface ChromobilSXBrowserProps {
  onNavigateTab: (tabId: string) => void;
}

type SearchEngine = 'google' | 'bing';

const SEARCH_STORAGE_KEY = 'chromobil_sx_search_history_v1';
const ENGINE_STORAGE_KEY = 'chromobil_sx_engine_pref_v1';

export const ChromobilSXBrowser: React.FC<ChromobilSXBrowserProps> = ({ onNavigateTab }) => {
  const [engine, setEngine] = useState<SearchEngine>(() => {
    try {
      const saved = localStorage.getItem(ENGINE_STORAGE_KEY);
      if (saved === 'bing' || saved === 'google') return saved;
    } catch {
      // Fallback
    }
    return 'google';
  });

  const [query, setQuery] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const [history, setHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SEARCH_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 6);
      }
    } catch {
      // Fallback
    }
    return [
      'Chromium Per-page Suborigins',
      'Same Origin Policy vs CSP',
      'Web Security Architecture 2026',
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(ENGINE_STORAGE_KEY, engine);
    } catch {
      // Ignore
    }
  }, [engine]);

  useEffect(() => {
    try {
      localStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore
    }
  }, [history]);

  // Safe detection of URL vs search term
  const detectedUrlTarget = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return null;
    if (trimmed.includes(' ')) return null;

    // Check if starts with http:// or https://
    if (/^https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/i.test(trimmed)) {
      return trimmed;
    }

    // Check domain with TLD or localhost
    if (/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/i.test(trimmed)) {
      return `https://${trimmed}`;
    }

    if (/^localhost(:\d+)?(\/.*)?$/i.test(trimmed)) {
      return `http://${trimmed}`;
    }

    return null;
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    // Save to local search history
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      return [trimmed, ...filtered].slice(0, 6);
    });

    if (detectedUrlTarget) {
      // Open valid URL directly and safely
      window.open(detectedUrlTarget, '_blank', 'noopener,noreferrer');
    } else {
      // Open in chosen official search engine with properly encoded query
      const encoded = encodeURIComponent(trimmed);
      const url =
        engine === 'google'
          ? `https://www.google.com/search?q=${encoded}`
          : `https://www.bing.com/search?q=${encoded}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSelectHistoryItem = (item: string) => {
    setQuery(item);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(SEARCH_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCopy = async (url: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* 1. Hero Welft & Brand Header */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 border border-cyan-500/30 p-6 sm:p-10 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
        {/* Neon Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-blue-600/15 blur-3xl"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-4"><img src="/assets/chromobilsx-logo.png" alt="Logo de ChromobilSX" className="mx-auto w-28 h-28 sm:w-36 sm:h-36 rounded-3xl object-cover border border-cyan-400/40 shadow-2xl" />
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cyan-400/40 text-cyan-300 text-xs font-semibold tracking-wide uppercase shadow-[0_0_15px_rgba(6,182,212,0.25)]">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Navegador Eficiente Estilo WELFT &bull; ChromobilSX</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Navega seguro, rápido y sin intermediarios
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Buscador oficial directo con <span className="text-cyan-400 font-semibold">Google</span> y{' '}
            <span className="text-blue-400 font-semibold">Bing</span>, accesos verificados a{' '}
            <span className="text-cyan-300 font-mono">Sistemobile</span> y{' '}
            <span className="text-blue-300 font-mono">MSN Digital</span>, y arquitectura de suborígenes de Chromium.
          </p>
        </div>

        {/* 2. Buscador Central Protagonista */}
        <div className="relative z-10 max-w-3xl mx-auto pt-8">
          <form onSubmit={handleSearchSubmit} className="space-y-3">
            {/* Engine Selector */}
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs text-slate-400 mr-1 font-medium">Buscador oficial:</span>
              <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 shadow-inner">
                <button
                  type="button"
                  onClick={() => setEngine('google')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    engine === 'google'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEngine('bing')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    engine === 'bing'
                      ? 'bg-blue-600/25 text-blue-300 border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]"></span>
                  <span>Bing</span>
                </button>
              </div>
            </div>

            {/* Omnibox Input */}
            <div className="relative group">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/30 to-blue-600/30 blur-md opacity-40 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
              <div className="relative flex items-center bg-slate-900/95 border border-slate-700/80 group-focus-within:border-cyan-400 rounded-2xl shadow-2xl p-2 sm:p-2.5 transition-all">
                <div className="pl-3 pr-2 text-slate-400 group-focus-within:text-cyan-400 transition-colors">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Escribe para buscar en ${engine === 'google' ? 'Google' : 'Bing'} o ingresa una URL web...`}
                  className="w-full bg-transparent text-white placeholder-slate-500 text-sm sm:text-base px-2 py-2 focus:outline-none"
                  aria-label="Campo central de búsqueda o URL"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpiar campo de búsqueda"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors mr-1"
                  >
                    <span className="text-xs font-bold px-1">&times;</span>
                  </button>
                )}
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] transition-all shrink-0 cursor-pointer"
                >
                  <span>{detectedUrlTarget ? 'Abrir URL' : 'Buscar'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Smart Detection & URL helper */}
            {detectedUrlTarget ? (
              <p className="text-xs text-cyan-300 flex items-center justify-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Dirección web detectada: se abrirá directamente de forma segura (<code className="font-mono text-white">{detectedUrlTarget}</code>)</span>
              </p>
            ) : (
              <p className="text-xs text-slate-400 text-center">
                Al enviar se abrirá una nueva pestaña con tu búsqueda oficial en{' '}
                <strong className="text-slate-200">{engine === 'google' ? 'Google' : 'Microsoft Bing'}</strong> con codificación URL segura.
              </p>
            )}

            {/* Search History Chips */}
            {history.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs">
                <span className="text-slate-500 flex items-center gap-1 mr-1">
                  <Clock className="w-3 h-3" />
                  <span>Recientes:</span>
                </span>
                {history.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectHistoryItem(item)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 transition-colors font-medium truncate max-w-[200px]"
                  >
                    {item}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearHistory}
                  title="Borrar historial local"
                  className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors ml-1"
                  aria-label="Borrar historial local"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* 3. Accesos Directos Destacados a Sistemobile y MSN Correo */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>Accesos Directos Destacados &bull; Entorno del Diseñador</span>
            </h2>
            <p className="text-xs text-slate-400">
              Aplicaciones oficiales del ecosistema que funcionan en el mismo entorno del diseñador.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('ecosystem')}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Gestionar puente de orígenes</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Sistemobile Card */}
          <div className="group relative rounded-2xl bg-slate-900 border border-cyan-500/40 p-6 space-y-4 shadow-[0_0_25px_rgba(6,182,212,0.1)] hover:shadow-[0_0_35px_rgba(6,182,212,0.25)] transition-all">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Operaciones &bull; Panel Móvil
                </span>
                <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Sistemobile
                </h3>
                <p className="text-xs font-mono text-cyan-300/90 break-all">
                  https://sistemobile.ai.studio/
                </p>
              </div>
              <div className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 shrink-0">
                <Globe className="w-6 h-6" />
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Plataforma móvil con submódulos de panel, punto de venta y gestión de clientes. Aislada mediante política de suborígenes y validada para comunicación segura con MSN Digital.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://sistemobile.ai.studio/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-[0_0_15px_rgba(6,182,212,0.35)] transition-all"
              >
                <span>Abrir Sistemobile</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('https://sistemobile.ai.studio/')}
                aria-label="Copiar URL de Sistemobile"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                {copiedUrl === 'https://sistemobile.ai.studio/' ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* MSN Digital Card */}
          <div className="group relative rounded-2xl bg-slate-900 border border-blue-500/40 p-6 space-y-4 shadow-[0_0_25px_rgba(59,130,246,0.1)] hover:shadow-[0_0_35px_rgba(59,130,246,0.25)] transition-all">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  Portal &bull; Mensajería &amp; Correo
                </span>
                <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                  MSN Correo &bull; MSN Digital
                </h3>
                <p className="text-xs font-mono text-blue-300/90 break-all">
                  https://msn-digital.ai.studio/
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-950/70 border border-blue-500/30 text-blue-400 shrink-0">
                <Globe className="w-6 h-6" />
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Portal digital y mensajería del mismo diseñador. Intercambia mensajes con Sistemobile mediante <code className="font-mono text-slate-200">postMessage</code> con validación de <code className="font-mono text-slate-200">event.finerorigin</code> y cabeceras CORS.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://msn-digital.ai.studio/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-[0_0_15px_rgba(59,130,246,0.35)] transition-all"
              >
                <span>Abrir MSN Correo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('https://msn-digital.ai.studio/')}
                aria-label="Copiar URL de MSN Digital"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                {copiedUrl === 'https://msn-digital.ai.studio/' ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Botones Oficiales de Google y Microsoft + Apple (En preparación) */}
      <section className="space-y-4">
        <div className="border-b border-slate-800/80 pb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-cyan-400" />
            <span>Servicios Oficiales Directos &bull; Sin Intermediarios</span>
          </h2>
          <p className="text-xs text-slate-400">
            Enlaces directos a los portales web oficiales de cada proveedor. ChromobilSX no almacena credenciales ni simula formularios de inicio de sesión propios.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Google Oficial */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white text-slate-900 font-extrabold flex items-center justify-center text-sm shadow">
                  G
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Google Oficial</h3>
                  <span className="text-[10px] text-slate-400">www.google.com</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-semibold">
                Oficial
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Accede a los servicios principales de Google en sus servidores oficiales con tu propia cuenta autenticada en tu navegador.
            </p>

            <div className="space-y-2 pt-1">
              <a
                href="https://www.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
              >
                <span>Google Búsqueda</span>
                <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              </a>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://mail.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <span>Gmail</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
                <a
                  href="https://drive.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <span>Drive</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </div>
            </div>
          </div>

          {/* Microsoft Oficial */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow">
                  M
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Microsoft Oficial</h3>
                  <span className="text-[10px] text-slate-400">www.microsoft.com</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-semibold">
                Oficial
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Portales oficiales de Microsoft para productividad, correo electrónico Outlook y búsqueda Bing sin captación de credenciales.
            </p>

            <div className="space-y-2 pt-1">
              <a
                href="https://www.bing.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
              >
                <span>Microsoft Bing</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
              </a>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://outlook.live.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <span>Outlook Web</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
                <a
                  href="https://www.microsoft.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <span>Microsoft 365</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </div>
            </div>
          </div>

          {/* Apple iCloud / Siri (Claramente «En preparación» / «Próximamente») */}
          <div className="rounded-2xl bg-slate-900/50 border border-slate-800/70 p-5 space-y-4 opacity-75 relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-400 font-extrabold flex items-center justify-center text-sm">
                  
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">Apple iCloud / Siri</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Ecosistema Apple</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/70 border border-amber-700/60 text-amber-300 font-semibold whitespace-nowrap">
                En preparación
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Módulo de integración con servicios de Apple actualmente en fase de diseño técnico. No disponible en esta demo ni se simula interacción con Siri ni iCloud.
            </p>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-[11px]">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Próximamente / Deshabilitado</span>
              </div>
              <p className="text-[11px] text-slate-500">
                ChromobilSX no inventa integraciones inexistentes ni solicita credenciales de Apple ID.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Panel de Privacidad DEMO Honesto */}
      <section className="rounded-3xl bg-slate-900/90 border border-cyan-500/30 p-6 sm:p-8 space-y-6 shadow-[0_0_30px_rgba(6,182,212,0.1)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-700/60 text-cyan-300 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Panel de Privacidad &bull; Versión DEMO Honesta</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">
              Transparencia técnica sobre lo que hace y lo que NO hace esta app
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono self-start sm:self-auto">
            Sin telemetría oculta &bull; Verificado local
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Lo que SÍ hace */}
          <div className="rounded-2xl bg-slate-950/80 border border-emerald-900/50 p-5 space-y-3">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Lo que SÍ hace ChromobilSX (DEMO)</span>
            </h3>
            <ul className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold mt-0.5">&bull;</span>
                <span>
                  <strong>Búsquedas directas:</strong> Envía tus consultas directamente al motor oficial elegido (Google o Bing) abriendo la página oficial en una pestaña nueva con el término codificado.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold mt-0.5">&bull;</span>
                <span>
                  <strong>Almacenamiento estrictamente local:</strong> Tu historial rápido y tus preferencias se guardan exclusivamente en el <code className="font-mono text-cyan-300">localStorage</code> de tu navegador y puedes borrarlos en cualquier momento.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold mt-0.5">&bull;</span>
                <span>
                  <strong>Validaciones de seguridad de suborígenes:</strong> Permite simular y probar la especificación Per-page Suborigins de Chromium y verificar cabeceras CORS / <code className="font-mono text-cyan-300">postMessage</code> entre pares autorizados.
                </span>
              </li>
            </ul>
          </div>

          {/* Lo que NO hace */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-cyan-400" />
              <span>Lo que NO hace ChromobilSX (Garantía de honestidad)</span>
            </h3>
            <ul className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 font-bold mt-0.5">&bull;</span>
                <span>
                  <strong>No es una VPN ni túnel anónimo:</strong> No afirmamos ofrecer navegación anónima, cambio de IP ni túneles cifrados en la red que la app no posea.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 font-bold mt-0.5">&bull;</span>
                <span>
                  <strong>Cero recopilación de credenciales:</strong> Jamás solicitamos ni almacenamos contraseñas, claves privadas, tokens ni datos personales.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 font-bold mt-0.5">&bull;</span>
                <span>
                  <strong>Sin servidores intermediarios de rastreo:</strong> Ningún servidor propio intercepta tus términos de búsqueda para crear perfiles de publicidad.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Módulos de Arquitectura & Seguridad Integrados */}
      <section className="space-y-4">
        <div className="border-b border-slate-800/80 pb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Módulos de Seguridad y Especificación de Chromium</span>
          </h2>
          <p className="text-xs text-slate-400">
            Explora las herramientas técnicas ya integradas para auditar la Política del Mismo Origen (SOP) y aislamiento de suborígenes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('ecosystem')}
            className="text-left p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] transition-all space-y-2 group"
          >
            <div className="flex items-center justify-between text-cyan-400">
              <Globe className="w-5 h-5" />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
              Entorno Diseñador
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Valida en vivo CORS y postMessage entre Sistemobile y MSN Digital.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('simulator')}
            className="text-left p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all space-y-2 group"
          >
            <div className="flex items-center justify-between text-blue-400">
              <ShieldAlert className="w-5 h-5" />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="font-bold text-sm text-white group-hover:text-blue-300 transition-colors">
              Simulador Sandbox
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Prueba restricciones de cookies, permisos de cámara y cabeceras suborigin.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('comparison')}
            className="text-left p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all space-y-2 group"
          >
            <div className="flex items-center justify-between text-indigo-400">
              <Layers className="w-5 h-5" />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">
              Matriz de Seguridad
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Comparativa técnica entre Suborígenes, CSP y Sandbox Frames.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('consultant')}
            className="text-left p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] transition-all space-y-2 group"
          >
            <div className="flex items-center justify-between text-cyan-400">
              <Sparkles className="w-5 h-5" />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
              Asesor de Seguridad
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Consultas técnicas de seguridad de navegadores asistidas o en modo local.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
