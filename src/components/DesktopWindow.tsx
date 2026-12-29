import { useRef } from 'react';
import { Minus, Square, X } from 'lucide-react';
import type { WindowState } from '../types/desktop';

interface DesktopWindowProps {
  win: WindowState;
  isFocused: boolean;
  bottomInset: number;
  hideForGenie?: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: (shiftKey: boolean) => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
}

export function DesktopWindow({
  win,
  isFocused,
  bottomInset,
  hideForGenie = false,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}: DesktopWindowProps) {
  const dragOrigin = useRef<{
    startX: number;
    startY: number;
    winX: number;
    winY: number;
  } | null>(null);

  if (!win.isOpen && win.transition !== 'closing') return null;
  if (win.isMinimized) return null;

  const animationClass =
    hideForGenie
      ? ''
      : win.transition === 'closing'
      ? 'animate-window-close'
      : win.transition === 'open'
      ? 'animate-window-open'
      : '';

  const handleHeaderPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (win.isMaximized) return;
    if ((event.target as HTMLElement).closest('button')) return;

    onFocus();
    dragOrigin.current = {
      startX: event.clientX,
      startY: event.clientY,
      winX: win.x,
      winY: win.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleHeaderPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    const dx = event.clientX - dragOrigin.current.startX;
    const dy = event.clientY - dragOrigin.current.startY;
    const nextX = Math.max(-win.width + 140, Math.min(window.innerWidth - 140, dragOrigin.current.winX + dx));
    const nextY = Math.max(40, Math.min(window.innerHeight - 100, dragOrigin.current.winY + dy));
    onMove(nextX, nextY);
  };

  const handleHeaderPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    dragOrigin.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const positionStyle: React.CSSProperties = win.isMaximized
    ? {
        top: 40,
        left: 10,
        right: 10,
        bottom: bottomInset,
        width: 'auto',
        height: 'auto',
        zIndex: win.zIndex,
        visibility: hideForGenie ? 'hidden' : 'visible',
      }
    : {
        top: win.y,
        left: win.x,
        width: `min(${win.width}px, calc(100vw - 20px))`,
        height: `min(${win.height}px, calc(100vh - ${bottomInset + 48}px))`,
        zIndex: win.zIndex,
        visibility: hideForGenie ? 'hidden' : 'visible',
      };

  return (
    <section
      role="region"
      aria-label={win.title}
      data-window-id={win.id}
      data-transition={hideForGenie ? 'genie' : win.transition ?? 'open'}
      onMouseDown={onFocus}
      style={positionStyle}
      className={`glass-surface ${animationClass} fixed flex flex-col overflow-hidden rounded-2xl text-slate-900 dark:text-slate-100 ${
        isFocused ? 'opacity-100' : 'opacity-[0.95]'
      }`}
    >
      {/* Window title bar */}
      <div
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onDoubleClick={onToggleMaximize}
        className="flex h-10 shrink-0 cursor-grab items-center justify-between border-b border-slate-900/8 px-3.5 select-none active:cursor-grabbing dark:border-white/10"
      >
        {/* Traffic-light window buttons */}
        <div className="group/lights flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${win.title}`}
            title="Close"
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            <X className="h-2.5 w-2.5 text-rose-950 opacity-0 transition-opacity group-hover/lights:opacity-100" />
          </button>
          <button
            type="button"
            onClick={(e) => onMinimize(e.shiftKey)}
            aria-label={`Minimize ${win.title}`}
            title="Minimize into dock (hold Shift for slow-motion genie)"
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            <Minus className="h-2.5 w-2.5 text-amber-950 opacity-0 transition-opacity group-hover/lights:opacity-100" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
            title={win.isMaximized ? 'Restore size' : 'Maximize (auto-hides dock)'}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <Square className="h-[7px] w-[7px] text-emerald-950 opacity-0 transition-opacity group-hover/lights:opacity-100" />
          </button>
        </div>

        <h2 className="truncate px-3 font-[family-name:var(--font-display)] text-xs font-semibold text-slate-700 dark:text-slate-200">
          {win.title}
        </h2>

        <div className="w-[58px] shrink-0" aria-hidden="true" />
      </div>

      {/* Body */}
      <div className="desktop-scroll flex-1 overflow-auto">{children}</div>
    </section>
  );
}
