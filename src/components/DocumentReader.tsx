import React, { useState, useEffect } from 'react';
import { Search, Sparkles, BookOpen, Layers, Copy, Check, Info } from 'lucide-react';
import { SpecSection } from '../types';

function summarizeText(text: string, maxLength = 220): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const firstSentence = clean.match(/^[^.!?]+[.!?]/);
  if (firstSentence && firstSentence[0].length >= 60 && firstSentence[0].length <= maxLength) {
    return firstSentence[0];
  }
  return `${clean.slice(0, maxLength).replace(/\s+\S*$/, '')}…`;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for sandboxed iframe environments
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const DocumentReader: React.FC = () => {
  const [spec, setSpec] = useState<{ title: string; authors: string[]; status: string; sections: SpecSection[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<'EN' | 'ES' | 'BOTH'>('BOTH');
  const [searchQuery, setSearchQuery] = useState('');
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string>('');
  const [aiDemoNotice, setAiDemoNotice] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/spec-data')
      .then(res => res.json())
      .then(data => {
        setSpec(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load spec', err);
        setLoading(false);
      });
  }, []);

  const handleCopySummary = async (section: SpecSection) => {
    let payload = '';
    if (lang === 'EN') {
      payload = `${section.titleEN}\n${summarizeText(section.contentEN)}`;
    } else if (lang === 'ES') {
      payload = `${section.titleES}\n${summarizeText(section.contentES)}`;
    } else {
      payload = `${section.titleES} / ${section.titleEN}\n${summarizeText(section.contentES)}`;
    }

    const copied = await copyToClipboard(payload);
    if (copied) {
      setCopiedId(section.id);
      window.setTimeout(() => {
        setCopiedId(prev => (prev === section.id ? null : prev));
      }, 2000);
    }
  };

  const handleExplainSection = async (section: SpecSection) => {
    setExplainingId(section.id);
    setAiLoading(true);
    setAiExplanation('');
    setAiDemoNotice(null);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `Please provide a clear, technical architectural breakdown and security implications of this section from the Chromium Per-page Suborigins specification: "${section.titleEN}". Content: ${section.contentEN}`
            }
          ]
        })
      });
      const data = await res.json();
      if (data.error) {
        setAiExplanation(data.error);
      } else {
        setAiExplanation(data.reply);
        if (data.isDemo && data.notice) {
          setAiDemoNotice(data.notice);
        }
      }
    } catch {
      setAiExplanation('Error connecting to AI assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const filteredSections = spec?.sections.filter(sec => 
    sec.titleEN.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sec.titleES.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sec.contentEN.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sec.contentES.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-8 shadow-2xl border border-slate-800">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 px-3 py-1 rounded-full text-xs font-medium">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{spec?.status}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {spec?.title}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Exploring Michal Zalewski&apos;s Chromium design proposal for per-page synthetic suborigins. This specification addresses Same Origin Policy limitations on single-origin web applications.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2">
            <span>Authors: {spec?.authors.join(', ')}</span>
            <span>•</span>
            <span>Language View:</span>
            <div className="inline-flex rounded-lg bg-slate-800 p-1 border border-slate-700">
              <button
                onClick={() => setLang('BOTH')}
                className={`px-3 py-1 rounded-md transition-colors ${lang === 'BOTH' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Bilingual (EN / ES)
              </button>
              <button
                onClick={() => setLang('EN')}
                className={`px-3 py-1 rounded-md transition-colors ${lang === 'EN' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                English Only
              </button>
              <button
                onClick={() => setLang('ES')}
                className={`px-3 py-1 rounded-md transition-colors ${lang === 'ES' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                Español Only
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
          <Search className="w-5 h-5" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search specification sections, headers, concepts..."
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>

      {/* Sections List */}
      <div className="space-y-6">
        {filteredSections.map((section) => (
          <div 
            key={section.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all hover:shadow-md"
          >
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 p-2 rounded-lg">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    {(lang === 'BOTH' || lang === 'EN') && (
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        {section.titleEN}
                      </h2>
                    )}
                    {(lang === 'BOTH' || lang === 'ES') && (
                      <h3 className={`text-sm font-semibold text-slate-500 dark:text-slate-400 ${lang === 'BOTH' ? 'mt-0.5' : 'text-xl text-slate-900 dark:text-white'}`}>
                        {section.titleES}
                      </h3>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleCopySummary(section)}
                    aria-live="polite"
                    className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                      copiedId === section.id
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-transparent text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {copiedId === section.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        <span>Copiar resumen</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExplainSection(section)}
                    className="inline-flex items-center space-x-2 bg-slate-100 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-blue-600 px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <span>AI Architecture Breakdown</span>
                  </button>
                </div>
              </div>

              {/* Content Grid */}
              <div className={`grid gap-6 ${lang === 'BOTH' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                {(lang === 'BOTH' || lang === 'EN') && (
                  <div className="space-y-2">
                    {lang === 'BOTH' && <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">English</span>}
                    <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                      {section.contentEN}
                    </p>
                  </div>
                )}

                {(lang === 'BOTH' || lang === 'ES') && (
                  <div className="space-y-2">
                    {lang === 'BOTH' && <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Español</span>}
                    <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                      {section.contentES}
                    </p>
                  </div>
                )}
              </div>

              {/* AI Explanation Drawer */}
              {explainingId === section.id && (
                <div className="mt-6 bg-gradient-to-br from-blue-50/80 to-indigo-50/80 dark:from-slate-800/80 dark:to-blue-950/80 border border-blue-200 dark:border-blue-900/50 rounded-xl p-5 space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300 font-semibold text-sm">
                      <Sparkles className="w-4 h-4" />
                      <span>{aiDemoNotice ? 'Análisis local de arquitectura (modo demo)' : 'Gemini Security Architecture Analysis'}</span>
                    </div>
                    <button 
                      onClick={() => setExplainingId(null)}
                      className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
                    >
                      Close
                    </button>
                  </div>

                  {aiDemoNotice && !aiLoading && (
                    <div className="flex items-start space-x-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 rounded-lg px-3 py-2 text-xs">
                      <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{aiDemoNotice}</span>
                    </div>
                  )}

                  {aiLoading ? (
                    <div className="flex items-center space-x-3 py-4 text-slate-600 dark:text-slate-300 text-sm">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <span>Analyzing security implications...</span>
                    </div>
                  ) : (
                    <div className="text-slate-700 dark:text-slate-200 text-sm whitespace-pre-line leading-relaxed">
                      {aiExplanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
