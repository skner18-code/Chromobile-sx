import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

function getConfiguredApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

const DESIGNER_PEER_ORIGINS = [
  'https://sistemobile.ai.studio',
  'https://msn-digital.ai.studio',
];

function normalizeOrigin(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function buildDemoReply(prompt: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('chromobil') || lower.includes('welft') || lower.includes('navegador')) {
    return [
      '• ChromobilSX es un navegador eficiente estilo WELFT con tema neón oscuro, diseñado para navegación directa, rápida y sin intermediarios.',
      '• Integración transparente: Buscador oficial con Google o Bing, accesos directos a Sistemobile (https://sistemobile.ai.studio/) y MSN Digital (https://msn-digital.ai.studio/), y botones a los portales oficiales de Google y Microsoft.',
      '• Privacidad DEMO honesta: Sin telemetría invasiva, sin almacenamiento de credenciales ni intermediarios; la integración con Apple iCloud / Siri está marcada honestamente en preparación.'
    ].join('\n');
  }

  if (lower.includes('sistemobile') || lower.includes('msn-digital') || lower.includes('diseñador') || lower.includes('designer')) {
    return [
      '• Mismo diseñador, dos orígenes físicos distintos: https://sistemobile.ai.studio/ y https://msn-digital.ai.studio/ operan bajo hosts diferentes, por lo que el navegador aplica la Política del Mismo Origen (SOP) entre ambas aunque compartan autor o entorno de diseño.',
      '• Comunicación segura entre pares: Para intercambiar mensajes entre ambas apps usa window.postMessage verificando explícitamente event.origin contra la lista blanca ("https://sistemobile.ai.studio" y "https://msn-digital.ai.studio") y, si alguna usa suborígenes internos, valida también event.finerorigin.',
      '• Suborígenes internos + CORS: Cada app puede aislar módulos internos (ej. Suborigin: panel o Suborigin: mensajeria) y habilitar cabeceras Access-Control-Allow-Origin / Access-Control-Allow-Finer-Origin explícitas sin usar comodines (*) inseguros.'
    ].join('\n');
  }

  if (lower.includes('finerorigin') || lower.includes('postmessage')) {
    return [
      '• Compatibilidad retroactiva: Cuando un suborigen envía un mensaje con postMessage, el navegador asigna event.origin = "null" para que las aplicaciones heredadas que solo validan event.origin no acepten mensajes de un suborigen como si vinieran del origen raíz.',
      '• Identificación explícita: El receptor moderno inspecciona event.finerorigin, que expone tanto origin (el origen físico) como suborigin (el nombre sintético predecible), permitiendo comunicación segura entre módulos.',
      '• Impacto de seguridad: Evita confusión de privilegios (confused deputy) durante migraciones graduales.'
    ].join('\n');
  }

  if (lower.includes('cors') || lower.includes('xhr') || lower.includes('header') || lower.includes('cabecera')) {
    return [
      '• Solicitudes CORS obligatorias: Todo XMLHttpRequest desde un contexto con is_suborigin se trata como cross-origin.',
      '• Cabeceras de solicitud: El navegador envía Suborigin: <nombre> y Finer-Origin: <origen> y omite explícitamente la cabecera Origin tradicional para no engañar a servidores heredados.',
      '• Cabeceras de respuesta: Se validan Access-Control-Allow-Finer-Origin y Access-Control-Allow-Finer-Suborigin (ignorando Access-Control-Allow-Origin).'
    ].join('\n');
  }

  if (lower.includes('cookie') || lower.includes('document.cookie') || lower.includes('restriction') || lower.includes('restricci')) {
    return [
      '• Aislamiento de cookies: document.cookie es inaccesible desde contextos con is_suborigin para contener el impacto de un XSS (aunque las cookies siguen viajando en peticiones HTTP del origen físico).',
      '• Permisos deshabilitados: Geolocalización, pantalla completa, cámara y micrófono se bloquean porque los suborígenes no deben exponerse al usuario en la UI.',
      '• Plugins prohibidos: <embed>, <object> y <applet> se impiden para evitar que plugins inferidos otorguen privilegios del origen real.'
    ].join('\n');
  }

  if (lower.includes('twitter') || lower.includes('gmail') || lower.includes('use case') || lower.includes('summary') || lower.includes('resumen') || lower.includes('perfil')) {
    return [
      '• Separación de apps en el mismo dominio: Campañas de marketing o buscadores simples pueden aislarse sin crear subdominios DNS extra.',
      '• Modularidad interna: En apps grandes como Gmail, widgets (contactos, configuración, vista HTML) se ejecutan en suborígenes separados y se comunican vía postMessage/CORS.',
      '• Aislamiento por usuario: En plataformas como Twitter, asignar un suborigen por perfil contiene un XSS dentro de ese perfil e impide leer mensajes privados de la cuenta.'
    ].join('\n');
  }

  if (lower.includes('background') || lower.includes('fondo') || lower.includes('csp') || lower.includes('sandbox')) {
    return [
      '• Límites de subdominios: Crear hosts separados añade latencia DNS, rompe APIs de un solo origen (como history.pushState) y produce arquitecturas rígidas.',
      '• Sandboxed Frames vs Suborigins: Los iframes sandbox asignan orígenes aleatorios/opacos que dificultan postMessage y CORS; los suborígenes son predecibles.',
      '• CSP gradual: Suborigins permite aislar apps heredadas sin CSP para que un XSS en ellas no comprometa componentes que sí tienen CSP.'
    ].join('\n');
  }

  if (lower.includes('objective') || lower.includes('objetivo')) {
    return [
      '• Propósito central: Permitir que un mismo origen físico divida su contenido en orígenes sintéticos separados y flexibles bajo la Política del Mismo Origen (SOP).',
      '• Nombres predecibles: A diferencia de los iframes sandbox opacos, cada suborigen tiene un identificador definido por el servidor (Suborigin: <nombre>) y conserva el origen físico completo.',
      '• Beneficio práctico: Reduce el radio de impacto de XSS manteniendo interoperabilidad mediante postMessage y CORS.'
    ].join('\n');
  }

  return [
    '• Per-page Suborigins extiende la Política del Mismo Origen (SOP) agregando un campo sintético y predecible (Suborigin: <nombre>) al origen físico (<protocolo>://<host>:<puerto>).',
    '• Comunicación segura: Usa event.finerorigin (con event.origin = "null") en postMessage y cabeceras Finer-Origin / Suborigin en CORS.',
    '• Contención: Bloquea document.cookie, permisos sensibles (geolocalización, cámara, pantalla completa) y plugins (<embed>, <object>, <applet>) en contextos marcados con is_suborigin.'
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Safe CORS middleware for trusted designer environment peer origins
  app.use('/api', (req, res, next) => {
    const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    const reqFinerOrigin = typeof req.headers['finer-origin'] === 'string' ? req.headers['finer-origin'] : '';
    const reqSuborigin = typeof req.headers.suborigin === 'string' ? req.headers.suborigin : '';

    if (reqOrigin && DESIGNER_PEER_ORIGINS.includes(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Suborigin, Finer-Origin');
      res.setHeader('Vary', 'Origin, Suborigin, Finer-Origin');
    } else if (reqFinerOrigin && DESIGNER_PEER_ORIGINS.includes(reqFinerOrigin)) {
      res.setHeader('Access-Control-Allow-Finer-Origin', reqFinerOrigin);
      if (reqSuborigin) {
        res.setHeader('Access-Control-Allow-Finer-Suborigin', reqSuborigin);
      }
      res.setHeader('Vary', 'Origin, Suborigin, Finer-Origin');
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // Initialize Gemini AI client safely only if a real API key is present
  const geminiApiKey = getConfiguredApiKey();
  let ai: GoogleGenAI | null = null;
  if (geminiApiKey) {
    try {
      ai = new GoogleGenAI({ apiKey: geminiApiKey });
    } catch (err) {
      console.warn('Gemini client could not be initialized; running in local demo mode:', err);
      ai = null;
    }
  }

  // Health / configuration status (never exposes secrets)
  app.get('/api/ai-status', (_req, res) => {
    res.json({ configured: Boolean(ai), mode: ai ? 'live' : 'demo' });
  });

  // API endpoint for AI Consultant / Q&A about Chromium Suborigins & Security
  app.post('/api/ai-chat', async (req, res) => {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const lastUserMessage = [...messages].reverse().find((m: any) => m?.role === 'user')?.content || '';

    if (!ai) {
      return res.json({
        reply: buildDemoReply(String(lastUserMessage)),
        isDemo: true,
        notice: 'Modo demo local activo: no hay GEMINI_API_KEY configurada. Se muestran respuestas técnicas locales basadas en la especificación de Chromium Suborigins.'
      });
    }

    try {
      const systemInstruction = `You are an expert Chromium browser security architect and specialist in Same Origin Policy (SOP), Content Security Policy (CSP), and Per-page Suborigins design specifications.
You help engineers understand suborigin sandboxing, synthetic origins, postMessage event security (event.finerorigin vs event.origin), CORS suborigin headers (Suborigin, Finer-Origin, Access-Control-Allow-Finer-Origin), cookie isolation, and multi-app integration for environments created by the same designer (such as https://sistemobile.ai.studio/ and https://msn-digital.ai.studio/).
Be concise, accurate, insightful, and practical. Reply in the user's language (Spanish or English).`;

      const contents = messages.map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(m.content ?? '') }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.3,
        }
      });

      res.json({ reply: response.text, isDemo: false });
    } catch (error: any) {
      console.warn('Gemini API unavailable, falling back to local demo mode:', error?.message || error);
      res.json({
        reply: buildDemoReply(String(lastUserMessage)),
        isDemo: true,
        notice: 'Modo demo local activo: no se pudo consultar la API de Gemini (clave ausente, sin cuota o no válida). Se muestra una respuesta local basada en la especificación.'
      });
    }
  });

  // API endpoint for Spec Document data (bilingual English/Spanish)
  app.get('/api/spec-data', (_req, res) => {
    res.json({
      title: "Per-page Suborigins (Chromium Design Document)",
      authors: ["Michal Zalewski (Original proposal)", "Chromium Developer Documentation"],
      status: "Historical / Design Specification",
      sections: [
        {
          id: "objective",
          titleEN: "Objective",
          titleES: "Objetivo",
          contentEN: "Our objective is to provide a new browser primitive to allow sites to easily separate their content into separate, flexible synthetic origins while serving content from a single physical origin. Additionally, synthetic origins should be predictable and convey the full physical origin so that compartmentalized content can easily use current browser technologies, such as postMessage, to interact with each other.",
          contentES: "Nuestro objetivo es proporcionar un nuevo mecanismo para permitir que los sitios fácilmente separen su contenido en orígenes sintéticos separados y flexibles mientras sirven contenido de un único origen físico. Además, los orígenes sintéticos deberían ser predecibles y transmitir el origen físico completo para que el contenido compartimentado pueda utilizar fácilmente las tecnologías de navegador actuales, como postMessage, para interactuar entre sí."
        },
        {
          id: "background",
          titleEN: "Background",
          titleES: "Fondo",
          contentEN: "Web applications are almost always compartmentalized by using separate hostnames to establish separate web origins. This is helpful to help prevent XSS and other cross-origin attacks, but has many unintended consequences (DNS latency, inability to use single-origin features like history.pushState, cryptic hostname changes). Alternatives like Sandboxed Frames and Content Security Policy (CSP) have shortcomings.",
          contentES: "Actualmente, las aplicaciones web casi siempre están compartimentadas mediante el uso de nombres de host separados para establecer orígenes web separados. Esto es útil para ayudar a prevenir XSS y otros ataques de origen cruzado, pero tiene muchos efectos no deseados (latencia DNS, eliminación de capacidad de usar history.pushState, cambios crípticos). Alternativas como marcos aislados y CSP tienen deficiencias."
        },
        {
          id: "summary",
          titleEN: "Summary & Use Cases",
          titleES: "Resumen y Casos de Uso",
          contentEN: "Per-page suborigins allow developers to apply the Same Origin Policy (SOP) with finer granularity. Three main use cases: (1) Separating distinct apps served from the same server domain (marketing campaigns, simple search UIs). (2) Modularity within a larger web app (widgets, settings tabs, message views in Gmail). (3) Partitioning info for different users (putting each Twitter profile in a unique suborigin).",
          contentES: "Los suborígenes por página permitirían a los desarrolladores aplicar el SOP con mayor granularidad. Tres casos de uso: (1) Separar aplicaciones distintas servidas desde el mismo dominio. (2) Modularidad dentro de una aplicación web grande (widgets, configuración en Gmail). (3) Particionar información de diferentes usuarios (perfiles de Twitter en suborígenes únicos)."
        },
        {
          id: "design",
          titleEN: "Detailed Design & Headers",
          titleES: "Diseño Detallado y Cabeceras",
          contentEN: "Suborigins are synthetic origins specified via HTTP header: Suborigin: <name>. Composite SOP checks include both origin and suborigin. postMessage uses event.finerorigin (with event.origin set to null for backwards compatibility). CORS requests require Suborigin: <name> and Finer-Origin: <origin> headers.",
          contentES: "Los suborígenes serán un origen sintético especificado mediante cabecera HTTP: Suborigin: <nombre>. Las comprobaciones SOP incluyen origen y suborigen. postMessage usa event.finerorigin (con event.origin en null). Las solicitudes CORS requieren cabeceras Suborigin y Finer-Origin."
        },
        {
          id: "restrictions",
          titleEN: "Security Restrictions & Constraints",
          titleES: "Restricciones de Seguridad",
          contentEN: "Suborigin frames cannot access document.cookie (similar to sandboxed contexts). Geolocation, fullscreen, microphone, and webcam permissions are disabled. <embed>, <object>, and <applet> tags are prohibited in is_suborigin execution contexts to prevent plugin origin confusion.",
          contentES: "Los marcos de suborigen no pueden acceder a document.cookie. Permisos como geolocalización, pantalla completa, micrófono y cámara web están deshabilitados. Las etiquetas <embed>, <object> y <applet> están prohibidas."
        }
      ]
    });
  });

  // API endpoint to validate cross-origin / suborigin bridge policies for same-designer apps
  app.post('/api/designer-bridge/validate', (req, res) => {
    const sourceOrigin = normalizeOrigin(String(req.body?.sourceOrigin || ''));
    const targetOrigin = normalizeOrigin(String(req.body?.targetOrigin || ''));
    const sourceSuborigin = String(req.body?.sourceSuborigin || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    const targetSuborigin = String(req.body?.targetSuborigin || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    const rawAllowed = Array.isArray(req.body?.allowedOrigins) ? req.body.allowedOrigins : DESIGNER_PEER_ORIGINS;
    const allowedOrigins: string[] = rawAllowed
      .map((u: unknown) => normalizeOrigin(String(u || '')))
      .filter((u: string | null): u is string => Boolean(u));

    if (!sourceOrigin || !targetOrigin) {
      return res.status(400).json({ error: 'Both sourceOrigin and targetOrigin must be valid http(s) URLs.' });
    }

    const samePhysicalOrigin = sourceOrigin === targetOrigin;
    const sameSuborigin = samePhysicalOrigin && sourceSuborigin === targetSuborigin;
    const isSourceSuborigin = Boolean(sourceSuborigin);
    const isAllowedPeer = allowedOrigins.includes(sourceOrigin) && allowedOrigins.includes(targetOrigin);

    const communicationMode = sameSuborigin
      ? 'same-origin'
      : samePhysicalOrigin
        ? 'suborigin-isolated'
        : 'cross-origin-designer-peer';

    const allowed = sameSuborigin || isAllowedPeer;

    const requestHeaders: Record<string, string> = isSourceSuborigin
      ? {
          'Suborigin': sourceSuborigin,
          'Finer-Origin': sourceOrigin,
        }
      : {
          'Origin': sourceOrigin,
        };

    const responseHeaders: Record<string, string> = allowed
      ? isSourceSuborigin
        ? {
            'Access-Control-Allow-Finer-Origin': sourceOrigin,
            'Access-Control-Allow-Finer-Suborigin': sourceSuborigin,
            'Vary': 'Origin, Suborigin, Finer-Origin',
          }
        : {
            'Access-Control-Allow-Origin': sourceOrigin,
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Suborigin, Finer-Origin',
            'Vary': 'Origin',
          }
      : {
          'X-Policy-Status': 'Blocked (Origin not in designer peer allowlist)',
        };

    const postMessageEvent = {
      origin: isSourceSuborigin ? 'null' : sourceOrigin,
      finerorigin: isSourceSuborigin ? { origin: sourceOrigin, suborigin: sourceSuborigin } : null,
    };

    const reason = sameSuborigin
      ? 'Mismo origen físico y mismo contexto: acceso directo permitido por SOP estándar.'
      : samePhysicalOrigin
        ? `Comparten origen físico (${sourceOrigin}), pero están aislados por suborigen (${sourceSuborigin || 'root'} → ${targetSuborigin || 'root'}). Requiere event.finerorigin o cabeceras Finer-Origin.`
        : allowed
          ? `Orígenes distintos del mismo diseñador (${sourceOrigin} → ${targetOrigin}) verificados en la lista blanca. Comunicación autorizada vía postMessage (validando event.origin) y CORS explícito.`
          : `Origen cruzado no incluido en la lista blanca del entorno del diseñador (${sourceOrigin} → ${targetOrigin}). El navegador bloqueará la lectura de respuestas CORS.`;

    res.json({
      allowed,
      samePhysicalOrigin,
      sameSuborigin,
      communicationMode,
      requestHeaders,
      responseHeaders,
      postMessageEvent,
      reason,
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Vite middleware for development with allowedHosts enabled for preview domains
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
