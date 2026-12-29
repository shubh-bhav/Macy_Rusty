import { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  ClipboardList,
  Layers,
  Search,
  SlidersHorizontal,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { AlertItem, DesktopSettings, PillTab, Track, WindowId } from '../types/desktop';
import { DynamicPill } from './DynamicPill';

interface TopMenuBarProps {
  activeWindowTitle: string;
  settings: DesktopSettings;
  now: Date;
  pillExpanded: boolean;
  onTogglePill: () => void;
  onClosePill: () => void;
  pillTab: PillTab;
  onPillTabChange: (tab: PillTab) => void;
  track: Track;
  isPlaying: boolean;
  trackProgress: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeekTrack: (sec: number) => void;
  timerRemaining: number;
  timerTotal: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSelectTimerPreset: (minutes: number) => void;
  alerts: AlertItem[];
  incomingAlert: AlertItem | null;
  onOpenAlertTarget: (alert: AlertItem) => void;
  onDismissAlert: (id: string) => void;
  onDismissIncomingAlert: () => void;
  onPauseIncomingTimer: (paused: boolean) => void;
  onSendTestNotification: () => void;
  onCopyCode: (code: string) => void;
  onOpenWindow: (id: WindowId) => void;
  onOpenSearch: () => void;
  onOpenClipboard: () => void;
  controlCenterOpen: boolean;
  onToggleControlCenter: () => void;
  onToggleClassicTaskbar: () => void;
  onToggleThemeQuick: () => void;
  onMinimizeAll: () => void;
  onDownloadRustApp: () => void;
  isNativeApp?: boolean;
}

type OpenMenu = 'brand' | 'file' | 'view' | null;

export function TopMenuBar({
  activeWindowTitle,
  settings,
  now,
  pillExpanded,
  onTogglePill,
  onClosePill,
  pillTab,
  onPillTabChange,
  track,
  isPlaying,
  trackProgress,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeekTrack,
  timerRemaining,
  timerTotal,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  onSelectTimerPreset,
  alerts,
  incomingAlert,
  onOpenAlertTarget,
  onDismissAlert,
  onDismissIncomingAlert,
  onPauseIncomingTimer,
  onSendTestNotification,
  onCopyCode,
  onOpenWindow,
  onOpenSearch,
  onOpenClipboard,
  controlCenterOpen,
  onToggleControlCenter,
  onToggleClassicTaskbar,
  onToggleThemeQuick,
  onMinimizeAll,
  onDownloadRustApp,
  isNativeApp = false,
}: TopMenuBarProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const runAction = (fn: () => void) => {
    setOpenMenu(null);
    fn();
  };

  return (
    <header
      className="glass-bar fixed top-0 right-0 left-0 z-40 flex h-9 items-center justify-between gap-2 border-b px-2.5 text-[13px] select-none sm:gap-4 sm:px-3"
      aria-label="Desktop top menu bar"
    >
      {/* Left zone: WinRust wordmark & clean single-line menus */}
      <div ref={menuRef} className="relative flex min-w-0 shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'brand' ? null : 'brand')}
          aria-expanded={openMenu === 'brand'}
          aria-label="MacRust menu"
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 font-[family-name:var(--font-display)] font-semibold tracking-tight text-slate-900 transition-colors hover:bg-slate-900/8 whitespace-nowrap shrink-0 dark:text-slate-100 dark:hover:bg-white/10"
        >
          <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span className="hidden sm:inline">MacRust</span>
        </button>

        <span className="hidden px-2 font-medium text-slate-700 lg:inline whitespace-nowrap shrink-0 dark:text-slate-300">
          {activeWindowTitle}
        </span>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
          aria-expanded={openMenu === 'file'}
          className="hidden h-7 items-center rounded-md px-2 text-slate-700 transition-colors hover:bg-slate-900/8 sm:inline-flex whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:bg-white/10"
        >
          File
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
          aria-expanded={openMenu === 'view'}
          className="hidden h-7 items-center rounded-md px-2 text-slate-700 transition-colors hover:bg-slate-900/8 sm:inline-flex whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:bg-white/10"
        >
          View
        </button>

        {/* Brand menu */}
        {openMenu === 'brand' && (
          <div
            role="menu"
            className="glass-popover animate-overlay-in absolute top-8 left-0 z-50 w-60 rounded-xl p-1.5 text-xs text-slate-800 dark:text-slate-100"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(() => onOpenWindow('rust-guide'))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>About WinRust Companion</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(() => onOpenWindow('settings'))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>Appearance &amp; Dock Settings</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(() => onOpenWindow('task-manager'))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>Open Task Manager</span>
            </button>
            <div className="my-1 border-t border-slate-900/10 dark:border-white/10" />
            {!isNativeApp && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runAction(onDownloadRustApp)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left font-medium text-blue-700 hover:bg-blue-600 hover:text-white dark:text-blue-300"
                >
                  <span>Download Windows 10 App</span>
                </button>
                <div className="my-1 border-t border-slate-900/10 dark:border-white/10" />
              </>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleClassicTaskbar)}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left font-medium hover:bg-blue-600 hover:text-white"
            >
              <span>
                {isNativeApp
                  ? 'Exit MacRust safely'
                  : settings.classicTaskbar
                  ? 'Switch to macOS layout'
                  : 'Restore classic taskbar'}
              </span>
            </button>
          </div>
        )}

        {/* File menu */}
        {openMenu === 'file' && (
          <div
            role="menu"
            className="glass-popover animate-overlay-in absolute top-8 left-20 z-50 w-52 rounded-xl p-1.5 text-xs text-slate-800 dark:text-slate-100"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(() => onOpenWindow('explorer'))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>Open Fast Explorer</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(() => onOpenWindow('notes'))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>New Quick Note</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenSearch)}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>Quick Search</span>
              <span className="font-mono text-[10px] opacity-65">Alt+Space</span>
            </button>
          </div>
        )}

        {/* View menu */}
        {openMenu === 'view' && (
          <div
            role="menu"
            className="glass-popover animate-overlay-in absolute top-8 left-32 z-50 w-56 rounded-xl p-1.5 text-xs text-slate-800 dark:text-slate-100"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleThemeQuick)}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>Cycle Theme ({settings.themeMode})</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onTogglePill)}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>{pillExpanded ? 'Collapse Top Pill' : 'Expand Top Pill'}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onMinimizeAll)}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-blue-600 hover:text-white"
            >
              <span>Show Clean Desktop</span>
            </button>
          </div>
        )}
      </div>

      {/* Center zone: Dynamic top pill pinned to true screen center on sm+ */}
      <div className="flex flex-1 justify-center sm:pointer-events-none sm:absolute sm:inset-x-0 sm:top-0 sm:h-9 sm:items-center">
        <div className="sm:pointer-events-auto">
        <DynamicPill
          expanded={pillExpanded}
          onToggleExpand={onTogglePill}
          onClose={onClosePill}
          activeTab={pillTab}
          onTabChange={onPillTabChange}
          track={track}
          isPlaying={isPlaying}
          trackProgress={trackProgress}
          onTogglePlay={onTogglePlay}
          onPrevTrack={onPrevTrack}
          onNextTrack={onNextTrack}
          onSeekTrack={onSeekTrack}
          timerRemaining={timerRemaining}
          timerTotal={timerTotal}
          timerRunning={timerRunning}
          onToggleTimer={onToggleTimer}
          onResetTimer={onResetTimer}
          onSelectTimerPreset={onSelectTimerPreset}
          alerts={alerts}
          incomingAlert={incomingAlert}
          onOpenAlertTarget={onOpenAlertTarget}
          onDismissAlert={onDismissAlert}
          onDismissIncomingAlert={onDismissIncomingAlert}
          onPauseIncomingTimer={onPauseIncomingTimer}
          onSendTestNotification={onSendTestNotification}
          onCopyCode={onCopyCode}
        />
        </div>
      </div>

      {/* Right zone: System tray & live clock */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Open quick search"
          title="Quick Search (Alt + Space)"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onOpenClipboard}
          aria-label="Open clipboard history"
          title="Clipboard History (Ctrl + Shift + V)"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <ClipboardList className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleControlCenter}
          aria-expanded={controlCenterOpen}
          aria-label="Open control center"
          title="Control Center & Theme"
          className={`flex h-7 items-center gap-1.5 rounded-md px-1.5 transition-colors whitespace-nowrap shrink-0 ${
            controlCenterOpen
              ? 'bg-blue-600/15 text-blue-700 dark:bg-blue-500/25 dark:text-blue-300'
              : 'text-slate-700 hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10'
          }`}
        >
          {settings.wifiEnabled ? (
            <Wifi className="hidden h-3.5 w-3.5 sm:block" />
          ) : (
            <WifiOff className="hidden h-3.5 w-3.5 opacity-60 sm:block" />
          )}
          <Volume2 className="hidden h-3.5 w-3.5 md:block" />
          <BatteryCharging className="hidden h-3.5 w-3.5 md:block" />
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleControlCenter}
          aria-label={`Current time ${timeLabel}, ${dateLabel}`}
          className="ml-0.5 flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-[12px] font-medium tabular-nums text-slate-900 transition-colors hover:bg-slate-900/8 whitespace-nowrap shrink-0 dark:text-slate-100 dark:hover:bg-white/10"
        >
          <span className="hidden md:inline font-sans font-normal text-slate-600 dark:text-slate-300">
            {dateLabel}
          </span>
          <span>{timeLabel}</span>
        </button>
      </div>
    </header>
  );
}
