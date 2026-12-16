import React, { useState, useRef } from 'react';
import {
  BookOpen,
  Shield,
  Bot,
  HelpCircle,
  Terminal,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Globe,
  Compass,
} from 'lucide-react';

interface CornerSwipeBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TABS = [
  { id: 'browser', label: 'Navegador', icon: Compass },
  { id: 'ecosystem', label: 'Entorno', icon: Globe },
  { id: 'simulator', label: 'Simulator', icon: Terminal },
  { id: 'comparison', label: 'Matrix', icon: Shield },
  { id: 'consultant', label: 'AI Expert', icon: Bot },
  { id: 'document', label: 'Spec & Reader', icon: BookOpen },
  { id: 'quiz', label: 'Quiz', icon: HelpCircle },
] as const;

export const CornerSwipeBar: React.FC<CornerSwipeBarProps> = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const canSwipeCloseRef = useRef(false);

  const activeItem = TABS.find((t) => t.id === activeTab) || TABS[0];
  const ActiveIcon = activeItem.icon;

  // Closed handle: swipe left with finger/pointer (or tap) to open
  const handleTriggerPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    movedRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTriggerPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (startXRef.current === null || startYRef.current === null) return;
    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      movedRef.current = true;
    }

    if (dx < 0) {
      setDragOffset(Math.max(dx, -96));
    }
  };

  const handleTriggerPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (startXRef.current === null) return;
    const dx = e.clientX - startXRef.current;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (dx < -20 || !movedRef.current) {
      setIsOpen(true);
    }

    startXRef.current = null;
    startYRef.current = null;
    setDragOffset(0);
    setIsDragging(false);
  };

  // Open bar: swipe right to collapse when at the start of the scroll list or from the handle
  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>, fromHandle = false) => {
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    movedRef.current = false;
    const atLeftEdge = !navRef.current || navRef.current.scrollLeft <= 2;
    canSwipeCloseRef.current = fromHandle || atLeftEdge;
    setIsDragging(true);
  };

  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canSwipeCloseRef.current || startXRef.current === null || startYRef.current === null) return;
    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (dx > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      movedRef.current = true;
      setDragOffset(Math.min(dx, 140));
    }
  };

  const handleBarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const dx = e.clientX - startXRef.current;

    if (canSwipeCloseRef.current && dx > 45 && movedRef.current) {
      setIsOpen(false);
    }

    startXRef.current = null;
    startYRef.current = null;
    canSwipeCloseRef.current = false;
    setDragOffset(0);
    setIsDragging(false);
  };

  return (
    <div
      className="fixed bottom-4 right-0 z-50 flex items-end justify-end pointer-events-none select-none"
      aria-label="Barra de navegación esquinera"
    >
      {!isOpen ? (
        <button
          type="button"
          onPointerDown={handleTriggerPointerDown}
          onPointerMove={handleTriggerPointerMove}
          onPointerUp={handleTriggerPointerUp}
          onPointerCancel={() => {
            startXRef.current = null;
            setDragOffset(0);
            setIsDragging(false);
          }}
          aria-expanded={false}
          aria-label="Desliza con el dedo hacia la izquierda para abrir la barra de botones"
          style={{
            transform: `translate3d(${dragOffset}px, 0, 0)`,
            transition: isDragging ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            touchAction: 'none',
          }}
          className="pointer-events-auto group flex items-center gap-2.5 pl-3.5 pr-3 py-3 rounded-l-2xl bg-slate-900/95 hover:bg-slate-800/95 backdrop-blur-xl border border-r-0 border-blue-500/40 text-white shadow-[0_12px_35px_-5px_rgba(37,99,235,0.45)] cursor-grab active:cursor-grabbing"
        >
          <ChevronLeft className="w-4 h-4 text-blue-400 animate-pulse" />
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-600/25 border border-blue-500/30 text-blue-300">
              <ActiveIcon className="w-4 h-4" />
            </span>
            <div className="text-left leading-tight">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-300">
                Desliza
              </span>
              <span className="block text-xs font-semibold text-slate-100">
                {activeItem.label}
              </span>
            </div>
          </div>
          <GripVertical className="w-4 h-4 text-slate-500 group-hover:text-slate-300 ml-0.5" />
        </button>
      ) : (
        <div
          onPointerDown={(e) => handleBarPointerDown(e, false)}
          onPointerMove={handleBarPointerMove}
          onPointerUp={handleBarPointerUp}
          onPointerCancel={() => {
            startXRef.current = null;
            canSwipeCloseRef.current = false;
            setDragOffset(0);
            setIsDragging(false);
          }}
          style={{
            transform: `translate3d(${dragOffset}px, 0, 0)`,
            transition: isDragging ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-auto flex items-center max-w-[calc(100vw-0.75rem)] rounded-l-2xl bg-slate-900/95 backdrop-blur-xl border border-r-0 border-slate-700/90 shadow-[0_16px_48px_-8px_rgba(0,0,0,0.75)] p-1.5"
        >
          <nav
            ref={navRef}
            aria-label="Secciones principales"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar touch-pan-x px-1 py-0.5"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              handleBarPointerDown(e as unknown as React.PointerEvent<HTMLDivElement>, true);
            }}
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar barra esquinera"
            title="Desliza a la derecha o toca para ocultar"
            style={{ touchAction: 'none' }}
            className="ml-1.5 pl-2 pr-1.5 py-2.5 rounded-xl border-l border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors flex items-center gap-0.5 shrink-0 cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-3.5 h-3.5" />
            <ChevronRight className="w-4 h-4 text-blue-400" />
          </button>
        </div>
      )}
    </div>
  );
};
