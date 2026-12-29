import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Power,
  Rocket,
  X,
} from 'lucide-react';
import {
  INITIAL_ALERTS,
  INITIAL_CLIPBOARD,
  INITIAL_FILES,
  INITIAL_TRACKS,
  SAMPLE_TEST_NOTIFICATIONS,
  THEME_PRESETS,
} from '../data/seedData';
import type {
  AlertItem,
  ClipboardItem,
  DesktopSettings,
  GenieSpeed,
  PillTab,
  SearchResultItem,
  ThemeMode,
  WindowId,
} from '../types/desktop';
import { detectClipboardKind } from '../utils/desktopLogic';
import {
  emitSettingsUpdate,
  TAURI_SHARED_SETTINGS_KEY,
  tauriGetStartupEnabled,
  tauriGetSystemDarkMode,
  tauriLaunchApp,
  tauriListen,
  tauriQuitApp,
  tauriReadClipboard,
  tauriResizeWindow,
  tauriSetStartupEnabled,
  tauriWriteClipboard,
} from '../utils/tauriBridge';
import { TopMenuBar } from './TopMenuBar';
import { ControlCenter } from './ControlCenter';
import { QuickSearch } from './QuickSearch';
import { ClipboardPanel } from './ClipboardPanel';

const DEFAULT_SETTINGS: DesktopSettings = {
  themeMode: 'auto',
  themePreset: 'alpine',
  wallpaper: 'follow',
  dockSize: 48,
  dockMagnification: 0.45,
  dockAutoHide: false,
  showFolderStacks: true,
  genieSpeed: 'normal',
  hotCorners: {
    topLeft: 'all-windows',
    topRight: 'quick-search',
    bottomLeft: 'start-menu',
    bottomRight: 'show-desktop',
  },
  classicTaskbar: false,
  brightness: 100,
  masterVolume: 72,
  musicVolume: 64,
  browserVolume: 85,
  wifiEnabled: true,
  bluetoothEnabled: true,
  doNotDisturb: false,
};

function loadSettings(): DesktopSettings {
  try {
    const raw = window.localStorage.getItem(TAURI_SHARED_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<DesktopSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      hotCorners: { ...DEFAULT_SETTINGS.hotCorners, ...(parsed.hotCorners ?? {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function TauriTopBarShell() {
  const [settings, setSettings] = useState<DesktopSettings>(loadSettings);
  const [osDark, setOsDark] = useState(false);
  const [startupEnabled, setStartupEnabled] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Overlay states
  const [pillExpanded, setPillExpanded] = useState(false);
  const [pillTab, setPillTab] = useState<PillTab>('music');
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [clipboardOpen, setClipboardOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Media / timer / alerts
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(54);
  const [timerTotal, setTimerTotal] = useState(15 * 60);
  const [timerRemaining, setTimerRemaining] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [incomingAlert, setIncomingAlert] = useState<AlertItem | null>(null);
  const [incomingPaused, setIncomingPaused] = useState(false);
  const testIdxRef = useRef(0);

  // Real Windows clipboard history
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(INITIAL_CLIPBOARD);
  const lastClipRef = useRef('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const tid = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(tid);
  }, [toast]);

  // Apply transparent class and sync Windows Light/Dark theme
  useEffect(() => {
    document.documentElement.classList.add('tauri-transparent');
    void tauriGetSystemDarkMode().then(setOsDark);
    void tauriGetStartupEnabled().then(setStartupEnabled);
    const id = window.setInterval(() => {
      void tauriGetSystemDarkMode().then(setOsDark);
      setNow(new Date());
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const isDark =
    settings.themeMode === 'dark' || (settings.themeMode === 'auto' && osDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-preset', settings.themePreset);
  }, [isDark, settings.themePreset]);

  // Persist & broadcast settings to dock window
  const updateSettings = useCallback((patch: Partial<DesktopSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(TAURI_SHARED_SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      emitSettingsUpdate(next);
      return next;
    });
  }, []);

  // Poll real Windows clipboard every 1.4s
  useEffect(() => {
    const id = window.setInterval(async () => {
      const text = await tauriReadClipboard();
      if (text && text !== lastClipRef.current) {
        lastClipRef.current = text;
        setClipboardItems((prev) => {
          const filtered = prev.filter((item) => item.content !== text);
          return [
            {
              id: `clip-${Date.now()}`,
              content: text,
              kind: detectClipboardKind(text),
              sourceApp: 'Windows Clipboard',
              copiedAt: 'Just now',
              pinned: false,
            },
            ...filtered,
          ].slice(0, 24);
        });
      }
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showToast('Focus timer finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, showToast]);

  // Incoming notification auto-dismiss (5s, pauses on hover)
  useEffect(() => {
    if (!incomingAlert || incomingPaused) return;
    const id = window.setTimeout(() => setIncomingAlert(null), 5000);
    return () => window.clearTimeout(id);
  }, [incomingAlert, incomingPaused]);

  // Track music progress
  const currentTrack = INITIAL_TRACKS[trackIndex];
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTrackProgress((prev) => (prev + 1 >= currentTrack.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack.durationSec]);

  // Listen for actions triggered from the Dock window (Search / Clipboard / Settings)
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void tauriListen<'search' | 'clipboard' | 'settings' | 'alert-test'>(
      'macrust:action',
      (action) => {
        setPillExpanded(false);
        setControlCenterOpen(false);
        if (action === 'search') {
          setClipboardOpen(false);
          setSettingsModalOpen(false);
          setSearchOpen(true);
        } else if (action === 'clipboard') {
          setSearchOpen(false);
          setSettingsModalOpen(false);
          setClipboardOpen(true);
        } else if (action === 'settings') {
          setSearchOpen(false);
          setClipboardOpen(false);
          setSettingsModalOpen(true);
        } else if (action === 'alert-test') {
          const template =
            SAMPLE_TEST_NOTIFICATIONS[
              testIdxRef.current % SAMPLE_TEST_NOTIFICATIONS.length
            ];
          testIdxRef.current += 1;
          const nextAlert: AlertItem = {
            ...template,
            id: `alert-${Date.now()}`,
            timeLabel: 'Just now',
          };
          setAlerts((prev) => [nextAlert, ...prev].slice(0, 6));
          if (!settings.doNotDisturb) {
            setIncomingPaused(false);
            setIncomingAlert(nextAlert);
          }
        }
      }
    ).then((fn) => {
      unlisten = fn;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, [settings.doNotDisturb]);

  // Dynamically grow/shrink topbar native window so the desktop below stays 100% clickable!
  useEffect(() => {
    let desiredHeight = 40;
    if (searchOpen || clipboardOpen || settingsModalOpen) {
      desiredHeight = 560;
    } else if (controlCenterOpen) {
      desiredHeight = 520;
    } else if (pillExpanded) {
      desiredHeight = 430;
    } else if (incomingAlert) {
      desiredHeight = 195;
    } else if (toast) {
      desiredHeight = 96;
    }
    void tauriResizeWindow('topbar', desiredHeight);
  }, [
    clipboardOpen,
    controlCenterOpen,
    incomingAlert,
    pillExpanded,
    searchOpen,
    settingsModalOpen,
    toast,
  ]);

  const handleSendTestNotification = useCallback(() => {
    const template =
      SAMPLE_TEST_NOTIFICATIONS[testIdxRef.current % SAMPLE_TEST_NOTIFICATIONS.length];
    testIdxRef.current += 1;
    const nextAlert: AlertItem = {
      ...template,
      id: `alert-${Date.now()}`,
      timeLabel: 'Just now',
    };
    setAlerts((prev) => [nextAlert, ...prev].slice(0, 6));
    if (settings.doNotDisturb) {
      showToast('Saved quietly (Do Not Disturb is on)');
      return;
    }
    setPillExpanded(false);
    setIncomingPaused(false);
    setIncomingAlert(nextAlert);
  }, [settings.doNotDisturb, showToast]);

  const launchMappedWindow = useCallback((id: WindowId) => {
    if (id === 'settings') {
      setSettingsModalOpen(true);
      return;
    }
    if (id === 'explorer') void tauriLaunchApp('explorer');
    else if (id === 'task-manager') void tauriLaunchApp('taskmgr');
    else if (id === 'notes') void tauriLaunchApp('notepad');
    else if (id === 'trash') void tauriLaunchApp('trash');
    else if (id === 'apps') void tauriLaunchApp('windows-start');
    else void tauriLaunchApp('explorer');
  }, []);

  const handleSearchExecute = (item: SearchResultItem) => {
    setSearchOpen(false);
    if (item.actionType === 'copy-math' && item.targetId) {
      lastClipRef.current = item.targetId;
      void tauriWriteClipboard(item.targetId);
      showToast(`Copied ${item.targetId}`);
    } else if (item.actionType === 'open-window' && item.targetId) {
      launchMappedWindow(item.targetId as WindowId);
    } else if (item.actionType === 'open-clipboard') {
      setClipboardOpen(true);
    } else if (item.actionType === 'open-file') {
      void tauriLaunchApp('explorer');
    } else if (item.actionType === 'toggle-theme' && item.targetId) {
      updateSettings({ themeMode: item.targetId as ThemeMode });
    }
  };

  const handleToggleStartup = async () => {
    const next = !startupEnabled;
    const ok = await tauriSetStartupEnabled(next);
    if (ok) {
      setStartupEnabled(next);
      showToast(next ? 'Starts with Windows' : 'Removed from startup');
    }
  };

  return (
    <div className="relative h-full w-full bg-transparent select-none">
      <TopMenuBar
        activeWindowTitle="Windows 10"
        settings={settings}
        now={now}
        pillExpanded={pillExpanded}
        onTogglePill={() => {
          setControlCenterOpen(false);
          setPillExpanded((prev) => !prev);
        }}
        onClosePill={() => setPillExpanded(false)}
        pillTab={pillTab}
        onPillTabChange={setPillTab}
        track={currentTrack}
        isPlaying={isPlaying}
        trackProgress={trackProgress}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onPrevTrack={() =>
          setTrackIndex((idx) => (idx - 1 + INITIAL_TRACKS.length) % INITIAL_TRACKS.length)
        }
        onNextTrack={() => setTrackIndex((idx) => (idx + 1) % INITIAL_TRACKS.length)}
        onSeekTrack={setTrackProgress}
        timerRemaining={timerRemaining}
        timerTotal={timerTotal}
        timerRunning={timerRunning}
        onToggleTimer={() => setTimerRunning((prev) => !prev)}
        onResetTimer={() => {
          setTimerRunning(false);
          setTimerRemaining(timerTotal);
        }}
        onSelectTimerPreset={(mins) => {
          setTimerRunning(false);
          setTimerTotal(mins * 60);
          setTimerRemaining(mins * 60);
        }}
        alerts={alerts}
        incomingAlert={incomingAlert}
        onOpenAlertTarget={(alert) => {
          setIncomingAlert(null);
          if (alert.code) {
            lastClipRef.current = alert.code;
            void tauriWriteClipboard(alert.code);
            showToast(`Copied code ${alert.code}`);
          } else if (alert.targetFolder === 'Downloads') {
            void tauriLaunchApp('downloads');
          } else if (alert.targetWindowId) {
            launchMappedWindow(alert.targetWindowId);
          }
        }}
        onDismissAlert={(id) => {
          setAlerts((prev) => prev.filter((a) => a.id !== id));
          setIncomingAlert((curr) => (curr?.id === id ? null : curr));
        }}
        onDismissIncomingAlert={() => setIncomingAlert(null)}
        onPauseIncomingTimer={setIncomingPaused}
        onSendTestNotification={handleSendTestNotification}
        onCopyCode={(code) => {
          lastClipRef.current = code;
          void tauriWriteClipboard(code);
          showToast(`Copied code ${code}`);
        }}
        onOpenWindow={launchMappedWindow}
        onOpenSearch={() => {
          setControlCenterOpen(false);
          setPillExpanded(false);
          setSearchOpen(true);
        }}
        onOpenClipboard={() => {
          setControlCenterOpen(false);
          setPillExpanded(false);
          setClipboardOpen(true);
        }}
        controlCenterOpen={controlCenterOpen}
        onToggleControlCenter={() => {
          setPillExpanded(false);
          setControlCenterOpen((prev) => !prev);
        }}
        onToggleClassicTaskbar={() => {
          void tauriQuitApp();
        }}
        onToggleThemeQuick={() => {
          const order: ThemeMode[] = ['auto', 'light', 'dark'];
          const next = order[(order.indexOf(settings.themeMode) + 1) % order.length];
          updateSettings({ themeMode: next });
        }}
        onMinimizeAll={() => {
          setControlCenterOpen(false);
          setPillExpanded(false);
          setSearchOpen(false);
          setClipboardOpen(false);
          setSettingsModalOpen(false);
        }}
        onDownloadRustApp={() => void tauriQuitApp()}
        isNativeApp
      />

      {controlCenterOpen && (
        <ControlCenter
          settings={settings}
          onUpdateSettings={updateSettings}
          onClose={() => setControlCenterOpen(false)}
          onToggleClassicTaskbar={() => void tauriQuitApp()}
        />
      )}

      {searchOpen && (
        <QuickSearch
          files={INITIAL_FILES}
          onClose={() => setSearchOpen(false)}
          onExecute={handleSearchExecute}
        />
      )}

      {clipboardOpen && (
        <ClipboardPanel
          items={clipboardItems}
          onClose={() => setClipboardOpen(false)}
          onCopy={(item) => {
            lastClipRef.current = item.content;
            void tauriWriteClipboard(item.content);
            showToast('Copied back to clipboard');
            setClipboardOpen(false);
          }}
          onTogglePin={(id) =>
            setClipboardItems((prev) =>
              prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
            )
          }
          onDelete={(id) =>
            setClipboardItems((prev) => prev.filter((item) => item.id !== id))
          }
          onClearUnpinned={() =>
            setClipboardItems((prev) => prev.filter((item) => item.pinned))
          }
          onAddClip={(content) => {
            lastClipRef.current = content;
            void tauriWriteClipboard(content);
            setClipboardItems((prev) => [
              {
                id: `clip-${Date.now()}`,
                content,
                kind: detectClipboardKind(content),
                sourceApp: 'Manual Entry',
                copiedAt: 'Just now',
                pinned: false,
              },
              ...prev,
            ]);
          }}
          onRestoreSamples={() => setClipboardItems(INITIAL_CLIPBOARD)}
        />
      )}

      {/* Sleek compact Settings modal matching preview exactly + Start with Windows & Safe Exit */}
      {settingsModalOpen && (
        <div className="fixed inset-x-0 top-12 z-50 flex justify-center px-3">
          <div className="glass-surface animate-overlay-in w-[min(460px,100%)] rounded-2xl p-5 text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-900/10 pb-3 dark:border-white/10">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold">
                  MacRust Desk Settings
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Matches your Windows 10 desktop live
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                aria-label="Close settings"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-900/8 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              {/* Theme mode */}
              <div>
                <p className="mb-1.5 font-medium">Appearance</p>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900/6 p-1 dark:bg-white/8">
                  {(['auto', 'light', 'dark'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => updateSettings({ themeMode: mode })}
                      className={`rounded-lg py-1.5 font-medium capitalize transition-colors ${
                        settings.themeMode === mode
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {mode === 'auto' ? 'Auto' : mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* 6 color themes */}
              <div>
                <p className="mb-1.5 font-medium">Color Theme</p>
                <div className="flex flex-wrap gap-1.5">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateSettings({ themePreset: preset.id })}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                        settings.themePreset === preset.id
                          ? 'border-blue-500 bg-blue-600/12 text-blue-700 dark:text-blue-300'
                          : 'border-slate-900/10 bg-white/50 text-slate-700 dark:border-white/10 dark:bg-white/6 dark:text-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dock size & zoom */}
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="flex justify-between text-[11px]">
                    <span>Dock size</span>
                    <span className="font-mono">{settings.dockSize}px</span>
                  </span>
                  <input
                    type="range"
                    min={38}
                    max={60}
                    value={settings.dockSize}
                    onChange={(e) => updateSettings({ dockSize: Number(e.target.value) })}
                    className="mac-slider w-full"
                    style={{
                      background: `linear-gradient(to right, #2563eb ${((settings.dockSize - 38) / 22) * 100}%, rgba(100,116,139,0.28) 0%)`,
                    }}
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between text-[11px]">
                    <span>Hover zoom</span>
                    <span className="font-mono">{Math.round(settings.dockMagnification * 100)}%</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={65}
                    value={Math.round(settings.dockMagnification * 100)}
                    onChange={(e) =>
                      updateSettings({ dockMagnification: Number(e.target.value) / 100 })
                    }
                    className="mac-slider w-full"
                    style={{
                      background: `linear-gradient(to right, #2563eb ${(settings.dockMagnification / 0.65) * 100}%, rgba(100,116,139,0.28) 0%)`,
                    }}
                  />
                </label>
              </div>

              {/* Genie speed */}
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">Genie speed</span>
                <div className="inline-flex rounded-xl bg-slate-900/6 p-1 dark:bg-white/8">
                  {(
                    [
                      { id: 'normal', label: 'Normal' },
                      { id: 'fast', label: 'Fast' },
                      { id: 'ultrafast', label: 'Ultra Fast' },
                    ] as { id: GenieSpeed; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSettings({ genieSpeed: opt.id })}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        settings.genieSpeed === opt.id
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Start with Windows one-click switch */}
              <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-slate-900/4 px-3 py-2.5 dark:border-white/10 dark:bg-white/6">
                <div className="flex items-center gap-2">
                  <Rocket className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="font-medium">Start with Windows</p>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      Turn on automatically when your laptop boots
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleToggleStartup()}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors ${
                    startupEnabled
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 shadow-xs dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {startupEnabled ? 'On' : 'Off'}
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleSendTestNotification}
                  className="rounded-lg bg-blue-600/12 px-3 py-2 text-[11.5px] font-medium text-blue-700 hover:bg-blue-600/20 dark:bg-blue-500/20 dark:text-blue-300"
                >
                  Send Test Notification
                </button>
                <button
                  type="button"
                  onClick={() => void tauriQuitApp()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-[11.5px] font-medium text-white hover:bg-red-700"
                >
                  <Power className="h-3.5 w-3.5" />
                  Exit MacRust
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-popover animate-toast-in pointer-events-none fixed top-11 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
