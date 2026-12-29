import { useEffect, useRef, useState } from 'react';
import { FolderArchive, FolderOpen, Images, X } from 'lucide-react';
import type {
  DockAppDef,
  FolderStackId,
  NoteItem,
  ProcessItem,
  SampleFile,
  TrashItem,
  WindowId,
  WindowState,
} from '../types/desktop';
import { computeDockScale } from '../utils/desktopLogic';
import { AppIcon } from './AppIcon';
import { WindowMiniCard } from './WindowMiniCard';

interface FloatingDockProps {
  allApps: DockAppDef[];
  pinnedIds: string[];
  windows: Record<WindowId, WindowState>;
  files: SampleFile[];
  notes: NoteItem[];
  processes: ProcessItem[];
  trashItems: TrashItem[];
  themePresetLabel?: string;
  dockSize: number;
  dockMagnification: number;
  shouldAutoHide: boolean;
  showFolderStacks: boolean;
  activeStack: FolderStackId | null;
  startMenuOpen: boolean;
  externalBounce?: { id: string; tick: number } | null;
  onRegisterButtonRef?: (id: string, node: HTMLButtonElement | null) => void;
  onToggleStart: () => void;
  onToggleStack: (folder: FolderStackId, anchorLeft: number) => void;
  onOpenWindow: (id: WindowId) => void;
  onCloseWindow: (id: WindowId) => void;
  onOpenSearch: () => void;
  onOpenClipboard: () => void;
  onLaunchToastApp: (app: DockAppDef) => void;
  onDropApp: (appId: string, insertIndex?: number) => void;
  onRemoveApp: (appId: string) => void;
}

const STACK_DEFS: {
  id: FolderStackId;
  colorClass: string;
  icon: typeof FolderOpen;
}[] = [
  {
    id: 'Downloads',
    colorClass: 'bg-gradient-to-b from-sky-400 to-blue-700 text-white',
    icon: FolderArchive,
  },
  {
    id: 'Documents',
    colorClass: 'bg-gradient-to-b from-indigo-400 to-violet-700 text-white',
    icon: FolderOpen,
  },
  {
    id: 'Pictures',
    colorClass: 'bg-gradient-to-b from-rose-400 to-fuchsia-700 text-white',
    icon: Images,
  },
];

export function FloatingDock({
  allApps,
  pinnedIds,
  windows,
  files,
  notes,
  processes,
  trashItems,
  themePresetLabel,
  dockSize,
  dockMagnification,
  shouldAutoHide,
  showFolderStacks,
  activeStack,
  startMenuOpen,
  externalBounce,
  onRegisterButtonRef,
  onToggleStart,
  onToggleStack,
  onOpenWindow,
  onCloseWindow,
  onOpenSearch,
  onOpenClipboard,
  onLaunchToastApp,
  onDropApp,
  onRemoveApp,
}: FloatingDockProps) {
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dockRevealed, setDockRevealed] = useState(false);
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const [isDragOverDock, setIsDragOverDock] = useState(false);
  const [dropInsertIndex, setDropInsertIndex] = useState<number | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoverCloseTimer = useRef<number | null>(null);

  const appMap = new Map(allApps.map((app) => [app.id, app]));
  const mainItems = pinnedIds
    .map((id) => appMap.get(id))
    .filter((item): item is DockAppDef => Boolean(item));
  const utilityItems = allApps.filter((item) => item.section === 'utility');

  const triggerBounce = (id: string) => {
    setBouncingId(id);
    window.setTimeout(() => {
      setBouncingId((curr) => (curr === id ? null : curr));
    }, 640);
  };

  useEffect(() => {
    if (!externalBounce) return;
    triggerBounce(externalBounce.id);
  }, [externalBounce]);

  useEffect(() => {
    return () => {
      if (hoverCloseTimer.current !== null) {
        window.clearTimeout(hoverCloseTimer.current);
      }
    };
  }, []);

  const cancelHoverClose = () => {
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  };

  const scheduleHoverClose = () => {
    cancelHoverClose();
    hoverCloseTimer.current = window.setTimeout(() => {
      setHoveredId(null);
    }, 150);
  };

  const setRef = (id: string, node: HTMLButtonElement | null) => {
    buttonRefs.current[id] = node;
    onRegisterButtonRef?.(id, node);
  };

  const handleTrigger = (item: DockAppDef) => {
    triggerBounce(item.id);
    if (item.action === 'start') {
      onToggleStart();
    } else if (item.action === 'search') {
      onOpenSearch();
    } else if (item.action === 'clipboard') {
      onOpenClipboard();
    } else if (item.action === 'launch-toast') {
      onLaunchToastApp(item);
    } else if (item.windowId) {
      onOpenWindow(item.windowId);
    }
  };

  const handleDockDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setIsDragOverDock(true);
    setDockRevealed(true);

    const x = event.clientX;
    let bestIdx = mainItems.length;
    for (let i = 0; i < mainItems.length; i++) {
      const el = buttonRefs.current[mainItems[i].id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (x < rect.left + rect.width / 2) {
        bestIdx = i;
        break;
      }
    }
    setDropInsertIndex(bestIdx);
  };

  const handleDockDragLeave = (event: React.DragEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setIsDragOverDock(false);
      setDropInsertIndex(null);
    }
  };

  const handleDockDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const appId =
      event.dataTransfer.getData('text/macrust-app') ||
      event.dataTransfer.getData('text/plain');
    if (appId && appMap.has(appId)) {
      onDropApp(appId, dropInsertIndex ?? mainItems.length);
      triggerBounce(appId);
    }
    setIsDragOverDock(false);
    setDropInsertIndex(null);
  };

  const handleItemDragStart = (event: React.DragEvent, appId: string) => {
    event.dataTransfer.setData('text/macrust-app', appId);
    event.dataTransfer.setData('text/plain', appId);
    event.dataTransfer.effectAllowed = 'move';
    setHoveredId(null);
    setPointerX(null);
  };

  const isHidden =
    shouldAutoHide && !dockRevealed && !isDragOverDock && !startMenuOpen && !activeStack;

  const renderDockButton = (item: DockAppDef, isDraggable: boolean, index?: number) => {
    const el = buttonRefs.current[item.id];
    let distance: number | null = null;
    if (pointerX !== null && !isDragOverDock && el) {
      const rect = el.getBoundingClientRect();
      distance = pointerX - (rect.left + rect.width / 2);
    }

    const scale = computeDockScale(distance, dockMagnification, 138);
    const liftPx = (scale - 1) * 28;
    const winState = item.windowId ? windows[item.windowId] : null;
    const isRunning =
      item.id === 'start' ? startMenuOpen : winState ? winState.isOpen : false;
    const isBouncing = bouncingId === item.id;
    const showInsertBefore =
      isDragOverDock && isDraggable && index !== undefined && dropInsertIndex === index;
    const showLivePreview =
      hoveredId === item.id && !isDragOverDock && winState && winState.isOpen;

    return (
      <div
        key={item.id}
        className="relative flex items-end shrink-0"
        style={{ height: dockSize }}
      >
        {showInsertBefore && (
          <div
            aria-hidden="true"
            className="mr-1.5 h-10 w-[3px] rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.75)] transition-all duration-150"
          />
        )}

        <div
          className="group relative flex flex-col items-center"
          style={{ width: dockSize, height: dockSize }}
          onMouseEnter={() => {
            cancelHoverClose();
            setHoveredId(item.id);
          }}
          onMouseLeave={scheduleHoverClose}
        >
          {/* Live hover window preview card for open/minimized apps */}
          {showLivePreview && item.windowId && (
            <div
              role="dialog"
              aria-label={`${item.label} preview`}
              onMouseEnter={cancelHoverClose}
              onMouseLeave={scheduleHoverClose}
              className="glass-popover animate-preview-card pointer-events-auto absolute bottom-[calc(100%+44px)] left-1/2 z-50 flex w-[212px] flex-col gap-1.5 rounded-2xl p-2"
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="truncate text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                  {winState.title}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {winState.isMinimized && (
                    <span className="rounded bg-amber-500/18 px-1 py-0.5 text-[9px] font-medium text-amber-800 dark:text-amber-200">
                      Min
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHoveredId(null);
                      onCloseWindow(item.windowId!);
                    }}
                    aria-label={`Close ${winState.title} from preview`}
                    className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-900/10 text-slate-600 transition-colors hover:bg-rose-500 hover:text-white dark:bg-white/12 dark:text-slate-300"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHoveredId(null);
                  onOpenWindow(item.windowId!);
                }}
                className="h-[118px] w-full overflow-hidden rounded-xl text-left transition-transform hover:scale-[1.02]"
              >
                <WindowMiniCard
                  windowId={item.windowId}
                  title={winState.title}
                  files={files}
                  notes={notes}
                  processes={processes}
                  trashItems={trashItems}
                  themePresetLabel={themePresetLabel}
                  compact
                />
              </button>
            </div>
          )}

          {/* Simple floating label tooltip when app is not open */}
          {hoveredId === item.id && !isDragOverDock && !showLivePreview && (
            <div
              role="tooltip"
              className="glass-popover animate-overlay-in pointer-events-none absolute -top-11 left-1/2 z-50 -translate-x-1/2 rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-slate-900 dark:text-slate-100"
            >
              {item.label}
            </div>
          )}

          {/* Subtle hover unpin badge for removable pinned apps */}
          {isDraggable && item.removable !== false && hoveredId === item.id && !isDragOverDock && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveApp(item.id);
              }}
              aria-label={`Remove ${item.label} from dock`}
              style={{
                transform: `translateY(${-liftPx - 6}px)`,
              }}
              className="absolute -top-2 -right-2 z-40 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/80 bg-slate-800 text-white shadow-sm transition-transform hover:scale-110 hover:bg-rose-600 dark:border-slate-900 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-rose-500 dark:hover:text-white"
            >
              <X className="h-2.5 w-2.5" strokeWidth={2.5} />
            </button>
          )}

          <button
            ref={(node) => setRef(item.id, node)}
            type="button"
            draggable={isDraggable && item.id !== 'start'}
            onDragStart={(e) => {
              if (isDraggable && item.id !== 'start') handleItemDragStart(e, item.id);
            }}
            aria-expanded={item.id === 'start' ? startMenuOpen : undefined}
            onClick={() => {
              setHoveredId(null);
              handleTrigger(item);
            }}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId(null)}
            aria-label={`Open ${item.label}${isRunning ? ' (running)' : ''}`}
            style={{
              width: dockSize,
              height: dockSize,
              transform: `translateY(${-liftPx}px) scale(${scale})`,
              transformOrigin: 'bottom center',
            }}
            className={`flex items-center justify-center rounded-2xl shadow-md ring-1 ring-black/10 transition-transform duration-180 ease-[cubic-bezier(0.22,1.35,0.36,1)] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:ring-white/15 ${
              item.colorClass
            } ${isBouncing ? 'animate-dock-bounce' : ''}`}
          >
            <AppIcon name={item.iconName} size={Math.round(dockSize * 0.48)} />
          </button>

          {/* Active running dot */}
          <span
            aria-hidden="true"
            className={`mt-1 h-1 w-1 rounded-full transition-opacity duration-150 ${
              isRunning
                ? winState?.isMinimized
                  ? 'bg-amber-500 opacity-95'
                  : 'bg-slate-800 opacity-90 dark:bg-slate-100'
                : 'opacity-0'
            }`}
          />
        </div>
      </div>
    );
  };

  const renderFolderStack = ({
    id,
    colorClass,
    icon: Icon,
  }: (typeof STACK_DEFS)[number]) => {
    const stackKey = `stack-${id}`;
    const el = buttonRefs.current[stackKey];
    let distance: number | null = null;
    if (pointerX !== null && !isDragOverDock && el) {
      const rect = el.getBoundingClientRect();
      distance = pointerX - (rect.left + rect.width / 2);
    }
    const scale = computeDockScale(distance, dockMagnification, 138);
    const liftPx = (scale - 1) * 28;
    const isOpen = activeStack === id;
    const isBouncing = bouncingId === stackKey;
    const fileCount = files.filter((f) => f.folder === id).length;

    return (
      <div
        key={stackKey}
        className="relative flex items-end shrink-0"
        style={{ height: dockSize }}
      >
        <div
          className="relative flex flex-col items-center"
          style={{ width: dockSize, height: dockSize }}
          onMouseEnter={() => {
            cancelHoverClose();
            setHoveredId(stackKey);
          }}
          onMouseLeave={scheduleHoverClose}
        >
          {hoveredId === stackKey && !isOpen && !isDragOverDock && (
            <div
              role="tooltip"
              className="glass-popover animate-overlay-in pointer-events-none absolute -top-11 left-1/2 z-50 -translate-x-1/2 rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-slate-900 dark:text-slate-100"
            >
              {id} ({fileCount})
            </div>
          )}

          {/* Stacked paper cards silhouette behind the folder icon */}
          <span
            aria-hidden="true"
            style={{
              width: dockSize * 0.82,
              height: dockSize * 0.82,
              transform: `translateY(${-liftPx - 5}px) rotate(-6deg) scale(${scale})`,
              transformOrigin: 'bottom center',
            }}
            className="pointer-events-none absolute bottom-1 rounded-xl border border-black/10 bg-white/75 shadow-sm transition-transform duration-180 dark:border-white/15 dark:bg-slate-700/75"
          />

          <button
            ref={(node) => setRef(stackKey, node)}
            type="button"
            aria-expanded={isOpen}
            aria-label={`Open ${id} stack`}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              triggerBounce(stackKey);
              onToggleStack(id, rect.left + rect.width / 2);
            }}
            style={{
              width: dockSize,
              height: dockSize,
              transform: `translateY(${-liftPx}px) scale(${scale})`,
              transformOrigin: 'bottom center',
            }}
            className={`relative z-10 flex items-center justify-center rounded-2xl shadow-md ring-1 ring-black/10 transition-transform duration-180 ease-[cubic-bezier(0.22,1.35,0.36,1)] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:ring-white/15 ${colorClass} ${
              isBouncing ? 'animate-dock-bounce' : ''
            }`}
          >
            <Icon style={{ width: Math.round(dockSize * 0.44), height: Math.round(dockSize * 0.44) }} />
          </button>

          <span
            aria-hidden="true"
            className={`mt-1 h-1 w-1 rounded-full transition-opacity duration-150 ${
              isOpen ? 'bg-slate-800 opacity-90 dark:bg-slate-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 flex flex-col items-center justify-end"
      onMouseEnter={() => setDockRevealed(true)}
      onMouseLeave={() => {
        setDockRevealed(false);
        setPointerX(null);
        scheduleHoverClose();
      }}
    >
      {/* Subtle bottom handle strip shown when dock is auto-hidden */}
      {isHidden && (
        <div
          aria-hidden="true"
          data-dock-handle="true"
          className="pointer-events-auto fixed bottom-1.5 left-1/2 z-30 h-1.5 w-28 -translate-x-1/2 rounded-full bg-slate-900/35 backdrop-blur-sm transition-opacity hover:bg-slate-900/60 dark:bg-white/45 dark:hover:bg-white/75"
        />
      )}

      {/* Invisible edge zone to summon hidden dock */}
      {shouldAutoHide && <div className="pointer-events-auto h-5 w-full" />}

      <nav
        aria-label="Floating application dock"
        data-testid="floating-dock"
        data-auto-hidden={isHidden ? 'true' : 'false'}
        onMouseMove={(e) => setPointerX(e.clientX)}
        onMouseLeave={() => {
          setPointerX(null);
          scheduleHoverClose();
        }}
        onDragOver={handleDockDragOver}
        onDragLeave={handleDockDragLeave}
        onDrop={handleDockDrop}
        className={`glass-dock pointer-events-auto mb-3 flex max-w-[calc(100vw-20px)] items-end gap-2.5 overflow-x-auto rounded-[24px] px-3.5 pt-2.5 pb-1.5 transition-all duration-220 ease-[cubic-bezier(0.22,1.2,0.36,1)] sm:overflow-visible ${
          isHidden ? 'translate-y-[128%] opacity-0' : 'translate-y-0 opacity-100'
        } ${isDragOverDock ? 'scale-[1.03] ring-2 ring-blue-500/70' : ''}`}
      >
        <div className="flex items-end gap-2.5 shrink-0">
          {mainItems.map((item, idx) => renderDockButton(item, true, idx))}
          {isDragOverDock && dropInsertIndex === mainItems.length && (
            <div
              aria-hidden="true"
              className="h-10 w-[3px] rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.75)]"
            />
          )}
        </div>

        <div
          aria-hidden="true"
          className="mx-0.5 mb-2 h-9 w-px shrink-0 bg-slate-900/15 dark:bg-white/15"
        />

        {showFolderStacks && (
          <>
            <div className="flex items-end gap-2.5 shrink-0">
              {STACK_DEFS.map(renderFolderStack)}
            </div>
            <div
              aria-hidden="true"
              className="mx-0.5 mb-2 h-9 w-px shrink-0 bg-slate-900/15 dark:bg-white/15"
            />
          </>
        )}

        <div className="flex items-end gap-2.5 shrink-0">
          {utilityItems.map((item) => renderDockButton(item, false))}
        </div>
      </nav>
    </div>
  );
}
