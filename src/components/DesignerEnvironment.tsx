import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe,
  ShieldCheck,
  ShieldAlert,
  Plus,
  Trash2,
  ArrowRight,
  Copy,
  Check,
  RotateCcw,
  ExternalLink,
  Code2,
  Send,
} from 'lucide-react';
import { BridgeValidationResult, DesignerAppEntry } from '../types';

const STORAGE_KEY = 'chromium_suborigins_designer_apps_v2';

const DEFAULT_APPS: DesignerAppEntry[] = [
  {
    id: 'sistemobile',
    name: 'Sistemobile',
    url: 'https://sistemobile.ai.studio/',
    origin: 'https://sistemobile.ai.studio',
    role: 'Operaciones y panel móvil',
    suborigins: ['panel', 'pos', 'clientes'],
    allowPostMessage: true,
    allowCors: true,
    notes: 'Aplicación principal del entorno del diseñador con módulos aislados por suborigen.',
  },
  {
    id: 'msn-digital',
    name: 'MSN Digital',
    url: 'https://msn-digital.ai.studio/',
    origin: 'https://msn-digital.ai.studio',
    role: 'Portal y mensajería digital',
    suborigins: ['mensajeria', 'feed', 'perfil'],
    allowPostMessage: true,
    allowCors: true,
    notes: 'Aplicación par del mismo diseñador con comunicación autorizada vía postMessage y CORS explícito.',
  },
];

function extractOrigin(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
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

export const DesignerEnvironment: React.FC = () => {
  const [apps, setApps] = useState<DesignerAppEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_APPS;
  });

  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newSuborigins, setNewSuborigins] = useState('widget, auth');
  const [formError, setFormError] = useState<string | null>(null);

  const [sourceAppId, setSourceAppId] = useState<string>('sistemobile');
  const [sourceSuborigin, setSourceSuborigin] = useState<string>('panel');
  const [targetAppId, setTargetAppId] = useState<string>('msn-digital');
  const [targetSuborigin, setTargetSuborigin] = useState<string>('mensajeria');

  const [validation, setValidation] = useState<BridgeValidationResult | null>(null);
  const [validating, setValidating] = useState(false);
  const [copiedPolicy, setCopiedPolicy] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
    } catch {
      // Ignore quota errors
    }
  }, [apps]);

  const sourceApp = useMemo(
    () => apps.find((a) => a.id === sourceAppId) || apps[0],
    [apps, sourceAppId]
  );

  const targetApp = useMemo(
    () => apps.find((a) => a.id === targetAppId) || apps[Math.min(1, apps.length - 1)] || apps[0],
    [apps, targetAppId]
  );

  const runBridgeValidation = async () => {
    if (!sourceApp || !targetApp) return;
    setValidating(true);
    try {
      const allowedOrigins = apps
        .filter((a) => a.allowCors && a.allowPostMessage)
        .map((a) => a.origin);

      const res = await fetch('/api/designer-bridge/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceOrigin: sourceApp.origin,
          targetOrigin: targetApp.origin,
          sourceSuborigin,
          targetSuborigin,
          allowedOrigins,
        }),
      });
      const data = await res.json();
      if (!data.error) {
        setValidation(data);
      }
    } catch {
      // Fallback handled silently if offline
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    runBridgeValidation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceAppId, sourceSuborigin, targetAppId, targetSuborigin, apps]);

  const handleAddApp = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const origin = extractOrigin(newUrl);
    if (!newName.trim() || !origin) {
      setFormError('Ingresa un nombre y una URL válida con http:// o https://');
      return;
    }

    const parsedSubs = newSuborigins
      .split(',')
      .map((s) => s.trim().replace(/[^a-zA-Z0-9_-]/g, ''))
      .filter(Boolean);

    const entry: DesignerAppEntry = {
      id: `${newName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
      name: newName.trim(),
      url: newUrl.trim(),
      origin,
      role: newRole.trim() || 'Aplicación del entorno',
      suborigins: parsedSubs.length > 0 ? parsedSubs : ['app'],
      allowPostMessage: true,
      allowCors: true,
      notes: 'Agregada al entorno compartido del mismo diseñador.',
    };

    setApps((prev) => [...prev, entry]);
    setNewName('');
    setNewUrl('');
    setNewRole('');
  };

  const handleTogglePermission = (id: string, field: 'allowPostMessage' | 'allowCors') => {
    setApps((prev) =>
      prev.map((app) => (app.id === id ? { ...app, [field]: !app[field] } : app))
    );
  };

  const handleRemoveApp = (id: string) => {
    if (apps.length <= 1) return;
    setApps((prev) => prev.filter((a) => a.id !== id));
  };

  const handleResetDefaults = () => {
    setApps(DEFAULT_APPS);
    setSourceAppId('sistemobile');
    setSourceSuborigin('panel');
    setTargetAppId('msn-digital');
    setTargetSuborigin('mensajeria');
  };

  const generatedPolicySnippet = useMemo(() => {
    const trustedList = apps
      .filter((a) => a.allowCors || a.allowPostMessage)
      .map((a) => `  '${a.origin}',`)
      .join('\n');

    return `// Política compartida para aplicaciones del mismo diseñador
const DESIGNER_ALLOWED_ORIGINS = [
${trustedList}
];

// 1. Middleware CORS + Suborigin en backend (Express)
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  const finerOrigin = req.headers['finer-origin'];
  const suborigin = req.headers['suborigin'];

  if (origin && DESIGNER_ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Suborigin, Finer-Origin');
    res.setHeader('Vary', 'Origin');
  } else if (finerOrigin && DESIGNER_ALLOWED_ORIGINS.includes(finerOrigin)) {
    res.setHeader('Access-Control-Allow-Finer-Origin', finerOrigin);
    if (suborigin) res.setHeader('Access-Control-Allow-Finer-Suborigin', suborigin);
    res.setHeader('Vary', 'Origin, Suborigin, Finer-Origin');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// 2. Receptor seguro de postMessage en cliente
window.addEventListener('message', (event) => {
  const senderOrigin = event.finerorigin?.origin ?? event.origin;
  if (!DESIGNER_ALLOWED_ORIGINS.includes(senderOrigin)) return;
  console.log('Mensaje verificado desde:', senderOrigin, event.finerorigin?.suborigin ?? 'root', event.data);
});`;
  }, [apps]);

  const handleCopyPolicy = async () => {
    const ok = await copyText(generatedPolicySnippet);
    if (ok) {
      setCopiedPolicy(true);
      window.setTimeout(() => setCopiedPolicy(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Intro Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-medium text-blue-400">
              Entorno multi-aplicación del mismo diseñador
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Puente de Orígenes: Sistemobile &amp; MSN Digital
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Aunque <span className="font-mono text-blue-300">https://sistemobile.ai.studio/</span> y{' '}
              <span className="font-mono text-blue-300">https://msn-digital.ai.studio/</span> pertenecen al mismo diseñador,
              el navegador las trata como orígenes físicos distintos bajo la Política del Mismo Origen (SOP). Aquí puedes gestionar su lista blanca, probar suborígenes internos y validar el puente CORS / <code className="font-mono text-slate-200">postMessage</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar entorno base</span>
          </button>
        </div>
      </div>

      {/* Connected Apps Registry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200">
              Aplicaciones activas en el entorno ({apps.length})
            </h2>
            <span className="text-xs text-slate-400">
              Orígenes verificados · Persistencia local
            </span>
          </div>

          <div className="space-y-4">
            {apps.map((app) => (
              <div
                key={app.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <Globe className="w-4 h-4 text-blue-400 shrink-0" />
                      <h3 className="text-base font-bold text-white">{app.name}</h3>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs text-slate-400">{app.role}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-blue-300 break-all">
                      <span>{app.url}</span>
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir ${app.name} en nueva pestaña`}
                        className="text-slate-400 hover:text-blue-300 transition-colors shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {apps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveApp(app.id)}
                      aria-label={`Eliminar ${app.name}`}
                      className="self-start p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{app.notes}</p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800 text-xs">
                  <div className="text-slate-400">
                    <span className="text-slate-500 mr-2">Suborígenes internos:</span>
                    <span className="font-mono text-slate-200">
                      {app.suborigins.join(' · ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePermission(app.id, 'allowPostMessage')}
                      className={`px-3 py-1.5 rounded-lg font-medium border transition-colors whitespace-nowrap ${
                        app.allowPostMessage
                          ? 'bg-emerald-950/60 border-emerald-700/70 text-emerald-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      postMessage: {app.allowPostMessage ? 'Permitido' : 'Bloqueado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePermission(app.id, 'allowCors')}
                      className={`px-3 py-1.5 rounded-lg font-medium border transition-colors whitespace-nowrap ${
                        app.allowCors
                          ? 'bg-blue-950/60 border-blue-700/70 text-blue-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      CORS: {app.allowCors ? 'Activo' : 'Denegado'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add peer app form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="text-sm font-bold text-white">Agregar aplicación del diseñador</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Registra otro dominio o entorno de desarrollo para validar su interoperabilidad CORS y de suborígenes.
          </p>

          <form onSubmit={handleAddApp} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Nombre</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Studio Admin"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">URL / Origen</label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://otra-app.ai.studio/"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Rol en el entorno</label>
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Ej. Analítica y reportes"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Suborígenes (separados por coma)
              </label>
              <input
                type="text"
                value={newSuborigins}
                onChange={(e) => setNewSuborigins(e.target.value)}
                placeholder="panel, auth, chat"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {formError && <p className="text-xs text-red-400">{formError}</p>}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar en el entorno</span>
            </button>
          </form>
        </div>
      </div>

      {/* Live SOP / CORS / postMessage Bridge Inspector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              Validador en vivo de comunicación entre orígenes y suborígenes
            </h2>
            <p className="text-xs text-slate-400">
              Evalúa en el servidor las cabeceras HTTP y el objeto <code className="font-mono text-slate-200">postMessage</code> entre dos contextos del entorno.
            </p>
          </div>
          <button
            type="button"
            onClick={runBridgeValidation}
            disabled={validating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-xs font-semibold text-white transition-colors shrink-0 whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{validating ? 'Validando...' : 'Validar puente'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">App Origen</label>
              <select
                value={sourceApp?.id || ''}
                onChange={(e) => {
                  const next = apps.find((a) => a.id === e.target.value);
                  setSourceAppId(e.target.value);
                  if (next && next.suborigins.length > 0) {
                    setSourceSuborigin(next.suborigins[0]);
                  } else {
                    setSourceSuborigin('');
                  }
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
              >
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} ({app.origin})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Suborigen Origen</label>
              <select
                value={sourceSuborigin}
                onChange={(e) => setSourceSuborigin(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
              >
                <option value="">(raíz sin suborigen)</option>
                {(sourceApp?.suborigins || []).map((sub) => (
                  <option key={sub} value={sub}>
                    suborigin: {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="hidden md:flex justify-center pb-2.5 text-slate-500">
            <ArrowRight className="w-5 h-5" />
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">App Destino</label>
              <select
                value={targetApp?.id || ''}
                onChange={(e) => {
                  const next = apps.find((a) => a.id === e.target.value);
                  setTargetAppId(e.target.value);
                  if (next && next.suborigins.length > 0) {
                    setTargetSuborigin(next.suborigins[0]);
                  } else {
                    setTargetSuborigin('');
                  }
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
              >
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} ({app.origin})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Suborigen Destino</label>
              <select
                value={targetSuborigin}
                onChange={(e) => setTargetSuborigin(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
              >
                <option value="">(raíz sin suborigen)</option>
                {(targetApp?.suborigins || []).map((sub) => (
                  <option key={sub} value={sub}>
                    suborigin: {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {validation && (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                validation.allowed
                  ? 'bg-emerald-950/40 border-emerald-800/70 text-emerald-200'
                  : 'bg-red-950/40 border-red-800/70 text-red-200'
              }`}
            >
              {validation.allowed ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs">
                <p className="font-bold">
                  {validation.allowed ? 'Comunicación autorizada' : 'Comunicación bloqueada por política'} · Modo:{' '}
                  <span className="font-mono">{validation.communicationMode}</span>
                </p>
                <p className="opacity-90 leading-relaxed">{validation.reason}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <p className="text-slate-400 font-sans font-semibold">Cabeceras de solicitud</p>
                <pre className="text-blue-300 whitespace-pre-wrap break-all">
                  {JSON.stringify(validation.requestHeaders, null, 2)}
                </pre>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <p className="text-slate-400 font-sans font-semibold">Cabeceras de respuesta</p>
                <pre className="text-emerald-300 whitespace-pre-wrap break-all">
                  {JSON.stringify(validation.responseHeaders, null, 2)}
                </pre>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <p className="text-slate-400 font-sans font-semibold">Evento postMessage</p>
                <pre className="text-amber-300 whitespace-pre-wrap break-all">
                  {JSON.stringify(validation.postMessageEvent, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Copy-ready Policy Code */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Política lista para integrar en el entorno compartido
              </h2>
              <p className="text-xs text-slate-400">
                Configuración de CORS y receptor <code className="font-mono text-slate-200">postMessage</code> sincronizada con las aplicaciones activas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyPolicy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            {copiedPolicy ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-300" />
                <span>Copiar política</span>
              </>
            )}
          </button>
        </div>

        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
          {generatedPolicySnippet}
        </pre>
      </div>
    </div>
  );
};
