import React, { useState } from 'react';
import { Terminal, Send, ShieldAlert, CheckCircle, XCircle, Globe, Lock, Cookie, Camera, Plug, RefreshCw } from 'lucide-react';
import { SuboriginNode } from '../types';

const SPEC_NODES: SuboriginNode[] = [
  {
    id: 'host',
    name: 'Main Host (www.google.com)',
    realOrigin: 'https://www.google.com',
    suboriginName: '',
    isSuborigin: false,
    cookiesAccessible: true,
    geolocationAllowed: true,
    pluginsAllowed: true,
  },
  {
    id: 'contacts',
    name: 'Contacts Widget',
    realOrigin: 'https://www.google.com',
    suboriginName: 'contacts',
    isSuborigin: true,
    cookiesAccessible: false,
    geolocationAllowed: false,
    pluginsAllowed: false,
  },
  {
    id: 'settings',
    name: 'Settings Tab',
    realOrigin: 'https://www.google.com',
    suboriginName: 'settings',
    isSuborigin: true,
    cookiesAccessible: false,
    geolocationAllowed: false,
    pluginsAllowed: false,
  },
  {
    id: 'profile',
    name: 'User Profile #42',
    realOrigin: 'https://www.google.com',
    suboriginName: 'user-profile-42',
    isSuborigin: true,
    cookiesAccessible: false,
    geolocationAllowed: false,
    pluginsAllowed: false,
  },
];

const DESIGNER_NODES: SuboriginNode[] = [
  {
    id: 'sistemobile-root',
    name: 'Sistemobile Host',
    realOrigin: 'https://sistemobile.ai.studio',
    suboriginName: '',
    isSuborigin: false,
    cookiesAccessible: true,
    geolocationAllowed: true,
    pluginsAllowed: true,
  },
  {
    id: 'sistemobile-panel',
    name: 'Sistemobile · Suborigen Panel',
    realOrigin: 'https://sistemobile.ai.studio',
    suboriginName: 'panel',
    isSuborigin: true,
    cookiesAccessible: false,
    geolocationAllowed: false,
    pluginsAllowed: false,
  },
  {
    id: 'msn-root',
    name: 'MSN Digital Host',
    realOrigin: 'https://msn-digital.ai.studio',
    suboriginName: '',
    isSuborigin: false,
    cookiesAccessible: true,
    geolocationAllowed: true,
    pluginsAllowed: true,
  },
  {
    id: 'msn-mensajeria',
    name: 'MSN Digital · Suborigen Mensajería',
    realOrigin: 'https://msn-digital.ai.studio',
    suboriginName: 'mensajeria',
    isSuborigin: true,
    cookiesAccessible: false,
    geolocationAllowed: false,
    pluginsAllowed: false,
  },
];

export const SuboriginSimulator: React.FC = () => {
  const [preset, setPreset] = useState<'designer' | 'spec'>('designer');
  const [nodes, setNodes] = useState<SuboriginNode[]>(DESIGNER_NODES);

  const [selectedNodeId, setSelectedNodeId] = useState<string>('sistemobile-panel');
  const [targetNodeId, setTargetNodeId] = useState<string>('msn-root');
  const [messageText, setMessageText] = useState<string>('Sync sesión del mismo diseñador');
  const [logs, setLogs] = useState<{ id: string; time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }[]>([
    { id: '1', time: new Date().toLocaleTimeString(), text: 'Simulador inicializado con el entorno del diseñador (sistemobile.ai.studio y msn-digital.ai.studio).', type: 'info' }
  ]);

  const handlePresetChange = (nextPreset: 'designer' | 'spec') => {
    setPreset(nextPreset);
    if (nextPreset === 'designer') {
      setNodes(DESIGNER_NODES);
      setSelectedNodeId('sistemobile-panel');
      setTargetNodeId('msn-root');
      setMessageText('Sync sesión del mismo diseñador');
      addLog('Entorno cambiado a aplicaciones del mismo diseñador: sistemobile.ai.studio y msn-digital.ai.studio.', 'info');
    } else {
      setNodes(SPEC_NODES);
      setSelectedNodeId('contacts');
      setTargetNodeId('host');
      setMessageText('Hello from suborigin widget!');
      addLog('Switched to Chromium Suborigins spec example (www.google.com).', 'info');
    }
  };

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[1];
  const targetNode = nodes.find(n => n.id === targetNodeId) || nodes[0];

  const addLog = (text: string, type: 'info' | 'success' | 'warning' | 'error') => {
    setLogs(prev => [{ id: Math.random().toString(), time: new Date().toLocaleTimeString(), text, type }, ...prev]);
  };

  const handleTestPostMessage = () => {
    const eventOrigin = selectedNode.isSuborigin ? 'null' : selectedNode.realOrigin;
    const eventFinerOrigin = {
      origin: selectedNode.realOrigin,
      suborigin: selectedNode.suboriginName
    };

    const samePhysicalOrigin = selectedNode.realOrigin === targetNode.realOrigin;

    addLog(`postMessage sent from [${selectedNode.name}] to [${targetNode.name}] (payload: "${messageText}").`, 'info');
    if (!samePhysicalOrigin) {
      addLog(`Cross-origin designer pair detected: ${selectedNode.realOrigin} → ${targetNode.realOrigin}. Target must verify origin allowlist explicitly.`, 'info');
    }
    addLog(`Legacy event.origin = "${eventOrigin}" (Prevents legacy apps from blindly trusting suborigin messages).`, 'warning');
    addLog(`New event.finerorigin = { origin: "${eventFinerOrigin.origin}", suborigin: "${eventFinerOrigin.suborigin}" }`, 'success');
  };

  const handleTestCORS = () => {
    if (selectedNode.isSuborigin) {
      addLog(`XHR from suborigin [${selectedNode.suboriginName}] triggered CORS checks.`, 'info');
      addLog(`Request headers: Suborigin: ${selectedNode.suboriginName}, Finer-Origin: ${selectedNode.realOrigin} (No Origin header).`, 'success');
      addLog(`Response check: verified Access-Control-Allow-Finer-Origin & Access-Control-Allow-Finer-Suborigin headers.`, 'success');
    } else {
      addLog(`Standard CORS check from main host [${selectedNode.realOrigin}].`, 'info');
    }
  };

  const handleTestCookieAccess = () => {
    if (selectedNode.isSuborigin) {
      addLog(`SECURITY BLOCK: [${selectedNode.name}] attempted to access document.cookie. Threw DOMException: Suborigins cannot access document.cookie.`, 'error');
    } else {
      addLog(`SUCCESS: Main host [${selectedNode.name}] successfully accessed document.cookie = "session_id=secret_9988".`, 'success');
    }
  };

  const handleTestPermissions = () => {
    if (selectedNode.isSuborigin) {
      addLog(`PERMISSION DENIED: Geolocation, camera, and fullscreen requested by suborigin [${selectedNode.suboriginName}]. Automatically denied to prevent phishing/UI spoofing.`, 'warning');
    } else {
      addLog(`SUCCESS: Main host granted standard origin permissions.`, 'success');
    }
  };

  const handleTestPlugins = () => {
    if (selectedNode.isSuborigin) {
      addLog(`PLUGIN BLOCKED: <embed>, <object>, or <applet> tag execution blocked in is_suborigin context [${selectedNode.suboriginName}].`, 'error');
    } else {
      addLog(`SUCCESS: Plugins allowed in main host context.`, 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-800 space-y-3">
        <div className="flex items-center space-x-2 text-blue-400 text-xs font-semibold uppercase tracking-wider">
          <Terminal className="w-4 h-4" />
          <span>Interactive Browser Sandbox Simulator</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Suborigin Communication & Constraint Tester</h1>
        <p className="text-slate-300 text-sm">
          Simulate Chromium&apos;s composite SOP origin checks, postMessage finerorigin routing, CORS suborigin headers, and security restrictions (cookies, permissions, plugins).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Node selector */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Execution Contexts</h2>
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => handlePresetChange('designer')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                preset === 'designer' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Entorno Diseñador
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('spec')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                preset === 'spec' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Spec Chromium
            </button>
          </div>
          <div className="space-y-3">
            {nodes.map(node => (
              <button
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedNodeId === node.id
                    ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{node.name}</span>
                  {node.isSuborigin ? (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${selectedNodeId === node.id ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'}`}>
                      suborigin: {node.suboriginName}
                    </span>
                  ) : (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${selectedNodeId === node.id ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'}`}>
                      Main Host
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs opacity-80 font-mono">
                  Origin: {node.realOrigin} {node.suboriginName ? `+ suborigin:${node.suboriginName}` : ''}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center/Right: Actions & Testing panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Active Inspector: {selectedNode.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Test browser security constraints and communication APIs</p>
              </div>
              <div className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg text-slate-700 dark:text-slate-300">
                is_suborigin = {selectedNode.isSuborigin ? 'true' : 'false'}
              </div>
            </div>

            {/* Security Guardrail status pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`p-3 rounded-xl border flex items-center space-x-3 ${selectedNode.cookiesAccessible ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300'}`}>
                <Cookie className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold">document.cookie</p>
                  <p className="opacity-80">{selectedNode.cookiesAccessible ? 'Accessible (Host)' : 'Blocked (Isolated)'}</p>
                </div>
              </div>

              <div className={`p-3 rounded-xl border flex items-center space-x-3 ${selectedNode.geolocationAllowed ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300'}`}>
                <Camera className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold">Permissions</p>
                  <p className="opacity-80">{selectedNode.geolocationAllowed ? 'Allowed' : 'Disabled (No UI prompt)'}</p>
                </div>
              </div>

              <div className={`p-3 rounded-xl border flex items-center space-x-3 ${selectedNode.pluginsAllowed ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300'}`}>
                <Plug className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold">Plugins &lt;embed&gt;</p>
                  <p className="opacity-80">{selectedNode.pluginsAllowed ? 'Allowed' : 'Prohibited'}</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={handleTestCookieAccess}
                className="flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 p-3 rounded-xl font-medium text-xs transition-colors"
              >
                <Cookie className="w-4 h-4 text-amber-500" />
                <span>Test document.cookie Access</span>
              </button>

              <button
                onClick={handleTestPermissions}
                className="flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 p-3 rounded-xl font-medium text-xs transition-colors"
              >
                <Lock className="w-4 h-4 text-blue-500" />
                <span>Test Permissions (Geo/Camera)</span>
              </button>

              <button
                onClick={handleTestPlugins}
                className="flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 p-3 rounded-xl font-medium text-xs transition-colors"
              >
                <Plug className="w-4 h-4 text-purple-500" />
                <span>Test &lt;embed&gt; / Plugin Tag</span>
              </button>

              <button
                onClick={handleTestCORS}
                className="flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 p-3 rounded-xl font-medium text-xs transition-colors"
              >
                <Globe className="w-4 h-4 text-emerald-500" />
                <span>Test XHR & CORS Suborigin Headers</span>
              </button>
            </div>

            {/* postMessage testing section */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Simulate postMessage Cross-Suborigin Communication</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Target Recipient</label>
                  <select
                    value={targetNodeId}
                    onChange={(e) => setTargetNodeId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    {nodes.map(n => (
                      <option key={n.id} value={n.id}>{n.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Message Payload</label>
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <button
                onClick={handleTestPostMessage}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-semibold text-xs shadow-md transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Send postMessage (Check event.finerorigin)</span>
              </button>
            </div>
          </div>

          {/* Console Output Logs */}
          <div className="bg-slate-950 text-slate-200 rounded-2xl p-6 font-mono text-xs shadow-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-bold text-slate-400 flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>Browser Security Enforcement Log</span>
              </span>
              <button
                onClick={() => setLogs([])}
                className="text-slate-500 hover:text-slate-300 text-[10px]"
              >
                Clear Logs
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {logs.map(log => (
                <div key={log.id} className="flex items-start space-x-2 border-b border-slate-900/50 pb-2">
                  <span className="text-slate-500 flex-shrink-0">{log.time}</span>
                  <span className={`flex-grow ${
                    log.type === 'error' ? 'text-red-400 font-bold' :
                    log.type === 'warning' ? 'text-amber-400' :
                    log.type === 'success' ? 'text-emerald-400 font-semibold' :
                    'text-slate-300'
                  }`}>
                    {log.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
