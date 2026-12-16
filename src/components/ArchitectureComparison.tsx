import React from 'react';
import { Shield, Check, X, AlertTriangle, Layers, Zap } from 'lucide-react';

export const ArchitectureComparison: React.FC = () => {
  const comparisons = [
    {
      feature: 'Origin Isolation Granularity',
      suborigins: 'Fine-grained synthetic suborigins under single physical origin',
      csp: 'Origin-wide or page-by-page rules without new synthetic origin compartments',
      sandboxes: 'Random, unpredictable synthetic origin per iframe'
    },
    {
      feature: 'Predictable Naming',
      suborigins: 'Yes (server-defined name e.g. suborigin: contacts)',
      csp: 'N/A (does not create new origins)',
      sandboxes: 'No (random opaque unique identifier)'
    },
    {
      feature: 'Cross-Origin Communication (postMessage)',
      suborigins: 'Seamless via event.finerorigin & event.origin = null',
      csp: 'Standard origin messaging',
      sandboxes: 'Difficult due to random opaque origin'
    },
    {
      feature: 'CORS & XHR Support',
      suborigins: 'Built-in via Suborigin & Finer-Origin headers',
      csp: 'Standard CORS',
      sandboxes: 'Restricted or requires opaque handling'
    },
    {
      feature: 'Legacy App Adaptation Effort',
      suborigins: 'Relatively modest (gradual migration via postMessage/CORS)',
      csp: 'Extremely high (breaking changes for large portfolios)',
      sandboxes: 'High (breaks trusted internal component comms)'
    },
    {
      feature: 'Cookie & Credential Isolation',
      suborigins: 'document.cookie inaccessible; sent on HTTP requests',
      csp: 'Cookies fully accessible unless scoped',
      sandboxes: 'document.cookie inaccessible'
    },
    {
      feature: 'Phishing Risk Protection',
      suborigins: 'Designed as hidden field to prevent user confusion',
      csp: 'N/A',
      sandboxes: 'Opaque origins handled by browser'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-8 shadow-2xl border border-slate-800 space-y-3">
        <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 px-3 py-1 rounded-full text-xs font-medium">
          <Shield className="w-3.5 h-3.5" />
          <span>Security Architecture Analysis</span>
        </div>
        <h1 className="text-3xl font-extrabold">Architecture Comparison Matrix</h1>
        <p className="text-slate-300 text-sm max-w-3xl">
          Comparing Chromium&apos;s Per-page Suborigins primitive with Sandboxed Frames and Content Security Policy (CSP) across isolation strength, developer ergonomics, and legacy adaptability.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-6 w-1/4">Evaluation Dimension</th>
                <th className="p-4 sm:p-6 w-1/4 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300">
                  Per-page Suborigins (Proposed)
                </th>
                <th className="p-4 sm:p-6 w-1/4">Content Security Policy (CSP)</th>
                <th className="p-4 sm:p-6 w-1/4">HTML5 Sandboxed Frames</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {comparisons.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 sm:p-6 font-semibold text-slate-900 dark:text-white">
                    {row.feature}
                  </td>
                  <td className="p-4 sm:p-6 bg-blue-50/30 dark:bg-blue-950/20 text-slate-800 dark:text-slate-200 font-medium">
                    <div className="flex items-start space-x-2">
                      <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>{row.suborigins}</span>
                    </div>
                  </td>
                  <td className="p-4 sm:p-6 text-slate-600 dark:text-slate-400">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span>{row.csp}</span>
                    </div>
                  </td>
                  <td className="p-4 sm:p-6 text-slate-600 dark:text-slate-400">
                    <div className="flex items-start space-x-2">
                      <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span>{row.sandboxes}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            1
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white">Why Suborigins Beat CSP for Large Portfolios</h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            Many massive domains like Google.com or Twitter share a single physical origin across hundreds of disparate apps. Adopting CSP across the entire origin is notoriously impractical; suborigins enable gradual compartmentalization.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            2
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white">Predictable vs Random Sandboxes</h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            HTML5 sandboxed frames generate random, opaque origin identifiers. Suborigins use structured, predictable namespaces, allowing seamless `postMessage` and CORS communication between trusted widgets.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            3
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white">XSS Blast Radius Reduction</h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            If an XSS vulnerability compromises one widget (e.g. contacts), it cannot access the DOM or cookies of other suborigins on the same physical domain, effectively containing the breach.
          </p>
        </div>
      </div>
    </div>
  );
};
