import React, { useState, useEffect } from 'react';
import { Bot, Send, User, Sparkles, RefreshCw, Info } from 'lucide-react';
import { ChatMessage } from '../types';

export const AIConsultant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      content: 'Hello! I am your Chromium Browser Security Architect. Ask me anything about Per-page Suborigins, Same Origin Policy (SOP), CORS header validation (`Suborigin`, `Finer-Origin`), `postMessage` routing (`event.finerorigin`), or how to compartmentalize your single-origin web application.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/ai-status')
      .then(res => res.json())
      .then(data => {
        if (!data.configured) {
          setDemoNotice('Modo demo local activo: no hay clave GEMINI_API_KEY configurada. Puedes probar preguntas con respuestas técnicas locales basadas en la especificación.');
        }
      })
      .catch(() => {
        // Ignore status check error; fallback handles chat requests safely
      });
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      });
      const data = await res.json();
      if (data.error) {
        setMessages(prev => [...prev, { role: 'model', content: `Error: ${data.error}` }]);
      } else {
        if (data.isDemo && data.notice) {
          setDemoNotice(data.notice);
        }
        setMessages(prev => [...prev, { role: 'model', content: data.reply }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'model', content: 'Failed to communicate with AI security assistant.' }]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    "¿Cómo garantiza ChromobilSX la privacidad y el aislamiento de suborígenes sin intermediarios?",
    "¿Cómo deben comunicarse https://sistemobile.ai.studio/ y https://msn-digital.ai.studio/ en un entorno del mismo diseñador usando postMessage y CORS?",
    "How does event.finerorigin protect legacy apps from accepting unintended suborigin messages?",
    "What are the CORS header requirements when making an XHR request from a suborigin?",
    "Why can't suborigins access document.cookie directly?",
    "How can Twitter use suborigins to isolate user profiles against XSS?"
  ];

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-8 shadow-2xl border border-slate-800 space-y-3">
        <div className="inline-flex items-center space-x-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 px-3 py-1 rounded-full text-xs font-medium">
          <Bot className="w-3.5 h-3.5" />
          <span>Gemini 2.5 Security Expert</span>
        </div>
        <h1 className="text-3xl font-extrabold">AI Security Architecture Consultant</h1>
        <p className="text-slate-300 text-sm max-w-3xl">
          Consult with Gemini on browser security design, threat modeling, and implementing synthetic suborigin isolation for enterprise web applications.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left side: Suggested prompts */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Suggested Questions</h3>
          <div className="space-y-2">
            {samplePrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handlePromptClick(prompt)}
                className="w-full text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs hover:border-blue-500 dark:hover:border-blue-500 transition-all shadow-sm"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Right side: Chat interface */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col h-[650px] overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Chromium Security Consultant</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Powered by Gemini AI</p>
              </div>
            </div>
            <button
              onClick={() => setMessages([{ role: 'model', content: 'Conversation reset. Ask me anything about suborigins!' }])}
              className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white flex items-center space-x-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {demoNotice && (
            <div className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-200 text-xs flex items-start space-x-2">
              <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{demoNotice}</span>
            </div>
          )}

          <div className="flex-grow p-6 overflow-y-auto space-y-6">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-blue-400'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-3 text-slate-500 text-sm">
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-blue-400 flex items-center justify-center">
                  <Bot className="w-4 h-4 animate-pulse" />
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center space-x-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about suborigins, SOP, CORS headers, security restrictions..."
              className="flex-grow bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-3 rounded-xl transition-all shadow-md flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
