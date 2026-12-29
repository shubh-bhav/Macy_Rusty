import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Folder,
  Globe,
  LayoutGrid,
  Search,
  Settings,
} from 'lucide-react';
import {
  ALL_DOCK_APPS,
  DEFAULT_PINNED_APP_IDS,
  INITIAL_ALERTS,
  INITIAL_CLIPBOARD,
  INITIAL_FILES,
  INITIAL_NOTES,
  INITIAL_PROCESSES,
  INITIAL_TRACKS,
  INITIAL_TRASH,
  SAMPLE_TEST_NOTIFICATIONS,
  THEME_PRESETS,
  WALLPAPER_DAY_URL,
  WALLPAPER_NIGHT_URL,
} from './data/seedData';
import type {
  AlertItem,
  ClipboardItem,
  DesktopSettings,
  DockAppDef,
  FolderStackId,
  HotCornerAction,
  NoteItem,
  PillTab,
  ProcessItem,
  SampleFile,
  SearchResultItem,
  ThemeMode,
  TrashItem,
  WindowId,
  WindowState,
} from './types/desktop';
import {
  addAppToDock,
  computeShouldAutoHideDock,
  detectClipboardKind,
  getGenieDurationMs,
  removeAppFromDock,
  serializeLayoutBackup,
  validateLayoutBackup,
  type RectBox,
} from './utils/desktopLogic';
import { downloadWindowsRustStarter } from './utils/downloadRustApp';
import { TopMenuBar } from './components/TopMenuBar';
import { ControlCenter } from './components/ControlCenter';
import { FloatingDock } from './components/FloatingDock';
import { ClassicTaskbar } from './components/ClassicTaskbar';
import { QuickSearch } from './components/QuickSearch';
import { ClipboardPanel } from './components/ClipboardPanel';
import { DesktopWindow } from './components/DesktopWindow';
import { ExplorerWindow } from './components/apps/ExplorerWindow';
import { TaskManagerWindow } from './components/apps/TaskManagerWindow';
import { SettingsWindow } from './components/apps/SettingsWindow';
import { NotesWindow } from './components/apps/NotesWindow';
import { RustGuideWindow } from './components/apps/RustGuideWindow';
import { TrashWindow } from './components/apps/TrashWindow';
import { AppsLibraryWindow } from './components/apps/AppsLibraryWindow';
import { StartMenu } from './components/StartMenu';
import { GenieWarpOverlay, type GenieJob } from './components/GenieWarpOverlay';
import { FolderStackPopover } from './components/FolderStackPopover';
import { HotCorners } from './components/HotCorners';
import { WindowsOverview } from './components/WindowsOverview';

const STORAGE_SETTINGS_KEY = 'macrust_settings_v1';
const STORAGE_CLIPBOARD_KEY = 'macrust_clipboard_v1';
const STORAGE_NOTES_KEY = 'macrust_notes_v1';
const STORAGE_DOCK_APPS_KEY = 'macrust_pinned_apps_v1';
const STORAGE_SNAPSHOT_KEY = 'macrust_layout_snapshot_v1';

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

function createInitialWindows(): Record<WindowId, WindowState> {
  return {
    explorer: {
      id: 'explorer',
      title: 'Fast Explorer',
      x: 96,
      y: 84,
      width: 860,
      height: 470,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 10,
    },
    'task-manager': {
      id: 'task-manager',
      title: 'Task Manager',
      x: 190,
      y: 112,
      width: 680,
      height: 440,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 11,
    },
    settings: {
      id: 'settings',
      title: 'Appearance & Dock Settings',
      x: 240,
      y: 96,
      width: 580,
      height: 500,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 12,
    },
    notes: {
      id: 'notes',
      title: 'Notes',
      x: 160,
      y: 120,
      width: 620,
      height: 420,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 13,
    },
    'rust-guide': {
      id: 'rust-guide',
      title: 'Rust Build Guide',
      x: 210,
      y: 86,
      width: 660,
      height: 490,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 14,
    },
    trash: {
      id: 'trash',
      title: 'Trash',
      x: 290,
      y: 150,
      width: 500,
      height: 360,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 15,
    },
    apps: {
      id: 'apps',
      title: 'Apps Library',
      x: 170,
      y: 88,
      width: 720,
      height: 460,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 16,
    },
  };
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<DesktopSettings>(() => {
    const saved = loadFromStorage<Partial<DesktopSettings>>(STORAGE_SETTINGS_KEY, {});
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      hotCorners: {
        ...DEFAULT_SETTINGS.hotCorners,
        ...(saved.hotCorners ?? {}),
      },
    };
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [windows, setWindows] = useState<Record<WindowId, WindowState>>(createInitialWindows);
  const [topZ, setTopZ] = useState(20);
  const [now, setNow] = useState(() => new Date());

  // Overlays
  const [pillExpanded, setPillExpanded] = useState(false);
  const [pillTab, setPillTab] = useState<PillTab>('music');
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [clipboardOpen, setClipboardOpen] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [activeStack, setActiveStack] = useState<{
    folder: FolderStackId;
    anchorLeft: number;
  } | null>(null);
  const [genieJobs, setGenieJobs] = useState<GenieJob[]>([]);
  const [externalBounce, setExternalBounce] = useState<{ id: string; tick: number } | null>(null);
  const [requestedFolder, setRequestedFolder] = useState<{
    folder: 'All' | SampleFile['folder'];
    tick: number;
  } | null>(null);
  const [snapshotMeta, setSnapshotMeta] = useState<{ exists: boolean; savedAt: string | null }>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_SNAPSHOT_KEY);
      if (!raw) return { exists: false, savedAt: null };
      const parsed = JSON.parse(raw) as { savedAt?: string };
      return {
        exists: true,
        savedAt: parsed.savedAt ? new Date(parsed.savedAt).toLocaleString() : 'Saved',
      };
    } catch {
      return { exists: false, savedAt: null };
    }
  });
  const dockButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const allowedAppIds = useMemo(() => new Set(ALL_DOCK_APPS.map((a) => a.id)), []);

  // Media & Timer state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(54);
  const [timerTotal, setTimerTotal] = useState(15 * 60);
  const [timerRemaining, setTimerRemaining] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [incomingAlert, setIncomingAlert] = useState<AlertItem | null>(null);
  const [incomingAlertPaused, setIncomingAlertPaused] = useState(false);
  const testAlertIndexRef = useRef(0);

  // App data
  const [selectedFileId, setSelectedFileId] = useState<string | null>(INITIAL_FILES[0].id);
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() =>
    loadFromStorage<ClipboardItem[]>(STORAGE_CLIPBOARD_KEY, INITIAL_CLIPBOARD)
  );
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    loadFromStorage<NoteItem[]>(STORAGE_NOTES_KEY, INITIAL_NOTES)
  );
  const [activeNoteId, setActiveNoteId] = useState<string>(INITIAL_NOTES[0].id);
  const [processes, setProcesses] = useState<ProcessItem[]>(INITIAL_PROCESSES);
  const [trashItems, setTrashItems] = useState<TrashItem[]>(INITIAL_TRASH);
  const [pinnedAppIds, setPinnedAppIds] = useState<string[]>(() => {
    const saved = loadFromStorage<string[]>(STORAGE_DOCK_APPS_KEY, DEFAULT_PINNED_APP_IDS);
    const list = Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_PINNED_APP_IDS;
    return list[0] === 'start' ? list : ['start', ...list.filter((id) => id !== 'start')];
  });

  // Wallpapers fallback tracking
  const [dayImgFailed, setDayImgFailed] = useState(false);
  const [nightImgFailed, setNightImgFailed] = useState(false);

  // Subtle toast message
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Listen to OS dark/light theme preference for Auto mode
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemPrefersDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDark =
    settings.themeMode === 'dark' ||
    (settings.themeMode === 'auto' && systemPrefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-preset', settings.themePreset);
  }, [isDark, settings.themePreset]);

  // Persist user preferences & local data
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DOCK_APPS_KEY, JSON.stringify(pinnedAppIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [pinnedAppIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CLIPBOARD_KEY, JSON.stringify(clipboardItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [clipboardItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota issues
    }
  }, [notes]);

  // Clock ticker
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  // Music progress ticker
  const currentTrack = INITIAL_TRACKS[trackIndex];
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTrackProgress((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          setTrackIndex((idx) => (idx + 1) % INITIAL_TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack.durationSec]);

  // Countdown timer ticker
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

  const measureWindowRect = useCallback((win: WindowState): RectBox => {
    const domEl = document.querySelector<HTMLElement>(`[data-window-id="${win.id}"]`);
    if (domEl) {
      const r = domEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (win.isMaximized) {
      return {
        left: 10,
        top: 40,
        width: Math.max(240, vw - 20),
        height: Math.max(180, vh - 126),
      };
    }
    return {
      left: win.x,
      top: win.y,
      width: Math.min(win.width, vw - 20),
      height: Math.min(win.height, vh - 134),
    };
  }, []);

  const measureDockTargetRect = useCallback((windowId: WindowId): RectBox => {
    const node = dockButtonRefs.current[windowId];
    if (node) {
      const r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.top < window.innerHeight + 80) {
        return {
          left: r.left,
          top: Math.min(r.top, window.innerHeight - 60),
          width: r.width,
          height: r.height,
        };
      }
    }
    // Fallback to bottom-center dock slot if app isn't pinned or dock is classic/hidden
    return {
      left: window.innerWidth / 2 - 24,
      top: window.innerHeight - 64,
      width: 48,
      height: 48,
    };
  }, []);

  const handleGenieComplete = useCallback((job: GenieJob) => {
    setGenieJobs((prev) => prev.filter((item) => item.id !== job.id));
    if (job.direction === 'minimize') {
      setWindows((prev) => ({
        ...prev,
        [job.windowId]: {
          ...prev[job.windowId],
          isMinimized: true,
          transition: 'open',
        },
      }));
      setExternalBounce({ id: job.windowId, tick: Date.now() });
    } else {
      setWindows((prev) => ({
        ...prev,
        [job.windowId]: {
          ...prev[job.windowId],
          isOpen: true,
          isMinimized: false,
          transition: 'open',
        },
      }));
    }
  }, []);

  const startGenieJob = useCallback(
    (win: WindowState, direction: 'minimize' | 'restore', slowMoOverride = false) => {
      const durationMs = getGenieDurationMs(settings.genieSpeed, slowMoOverride);
      const job: GenieJob = {
        id: `genie-${win.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        windowId: win.id,
        title: win.title,
        direction,
        winRect: measureWindowRect(win),
        targetRect: measureDockTargetRect(win.id),
        durationMs,
      };
      setGenieJobs((prev) => [...prev.filter((j) => j.windowId !== win.id), job]);
    },
    [measureDockTargetRect, measureWindowRect, settings.genieSpeed]
  );

  // Auto-hide incoming island notification after 5 seconds (pauses cleanly while hovering)
  useEffect(() => {
    if (!incomingAlert || incomingAlertPaused) return;
    const tid = window.setTimeout(() => {
      setIncomingAlert(null);
    }, 5000);
    return () => window.clearTimeout(tid);
  }, [incomingAlert, incomingAlertPaused]);

  const handleSendTestNotification = useCallback(() => {
    const template =
      SAMPLE_TEST_NOTIFICATIONS[
        testAlertIndexRef.current % SAMPLE_TEST_NOTIFICATIONS.length
      ];
    testAlertIndexRef.current += 1;
    const newAlert: AlertItem = {
      ...template,
      id: `alert-${Date.now()}`,
      timeLabel: 'Just now',
    };
    setAlerts((prev) => [newAlert, ...prev].slice(0, 6));
    if (settings.doNotDisturb) {
      showToast('Saved quietly (Do Not Disturb is on)');
      return;
    }
    setPillExpanded(false);
    setIncomingAlertPaused(false);
    setIncomingAlert(newAlert);
  }, [settings.doNotDisturb, showToast]);

  // Window actions with true curved macOS Genie warp minimize/restore
  const openWindow = useCallback(
    (id: WindowId) => {
      setStartMenuOpen(false);
      setActiveStack(null);
      setOverviewOpen(false);
      const current = windows[id];
      const wasMinimized = current.isOpen && current.isMinimized;

      setTopZ((prevZ) => {
        const nextZ = prevZ + 1;
        setWindows((prev) => ({
          ...prev,
          [id]: {
            ...prev[id],
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
            transition: wasMinimized ? 'restoring' : 'open',
          },
        }));
        return nextZ;
      });

      if (wasMinimized) {
        startGenieJob(current, 'restore');
      }
    },
    [startGenieJob, windows]
  );

  const focusWindow = useCallback((id: WindowId) => {
    setTopZ((prevZ) => {
      const nextZ = prevZ + 1;
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], zIndex: nextZ },
      }));
      return nextZ;
    });
  }, []);

  const closeWindow = useCallback((id: WindowId) => {
    setGenieJobs((prev) => prev.filter((j) => j.windowId !== id));
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], transition: 'closing' },
    }));
    window.setTimeout(() => {
      setWindows((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          isOpen: false,
          isMinimized: false,
          isMaximized: false,
          transition: 'open',
        },
      }));
    }, 190);
  }, []);

  const minimizeWindow = useCallback(
    (id: WindowId, shiftKey = false) => {
      const current = windows[id];
      if (!current.isOpen || current.isMinimized) return;
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], transition: 'minimizing' },
      }));
      startGenieJob(current, 'minimize', shiftKey);
    },
    [startGenieJob, windows]
  );

  const toggleMaximizeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized },
    }));
  }, []);

  const moveWindow = useCallback((id: WindowId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], x, y },
    }));
  }, []);

  const minimizeAllWindows = useCallback(() => {
    setStartMenuOpen(false);
    setActiveStack(null);
    setOverviewOpen(false);
    const openOnes = Object.values(windows).filter((w) => w.isOpen && !w.isMinimized);
    openOnes.forEach((win) => {
      startGenieJob(win, 'minimize');
    });
    if (openOnes.length > 0) {
      setWindows((prev) => {
        const next = { ...prev };
        openOnes.forEach((win) => {
          next[win.id] = { ...next[win.id], transition: 'minimizing' };
        });
        return next;
      });
    }
    setPillExpanded(false);
    setControlCenterOpen(false);
  }, [startGenieJob, windows]);

  const handleTestGenie = useCallback(() => {
    const win = windows.settings;
    if (!win.isOpen || win.isMinimized) {
      openWindow('explorer');
      return;
    }
    minimizeWindow('settings', true);
    window.setTimeout(() => {
      setWindows((prev) => {
        const current = prev.settings;
        if (!current.isMinimized) return prev;
        return {
          ...prev,
          settings: {
            ...current,
            isOpen: true,
            isMinimized: false,
            transition: 'restoring',
          },
        };
      });
      startGenieJob(win, 'restore', true);
    }, 1520);
  }, [minimizeWindow, openWindow, startGenieJob, windows.settings]);

  const handleHotCorner = useCallback(
    (action: HotCornerAction) => {
      switch (action) {
        case 'all-windows':
          setStartMenuOpen(false);
          setActiveStack(null);
          setControlCenterOpen(false);
          setPillExpanded(false);
          setSearchOpen(false);
          setClipboardOpen(false);
          setOverviewOpen((prev) => !prev);
          break;
        case 'show-desktop':
          minimizeAllWindows();
          break;
        case 'quick-search':
          setStartMenuOpen(false);
          setActiveStack(null);
          setOverviewOpen(false);
          setClipboardOpen(false);
          setSearchOpen(true);
          break;
        case 'start-menu':
          setActiveStack(null);
          setOverviewOpen(false);
          setSearchOpen(false);
          setClipboardOpen(false);
          setStartMenuOpen((prev) => !prev);
          break;
        case 'clipboard':
          setStartMenuOpen(false);
          setActiveStack(null);
          setOverviewOpen(false);
          setSearchOpen(false);
          setClipboardOpen(true);
          break;
        case 'off':
          break;
      }
    },
    [minimizeAllWindows]
  );

  // Global keyboard shortcuts (Alt+Space / Ctrl+Space for Search, Ctrl+Shift+V for Clipboard, Esc to close overlays)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.altKey || event.ctrlKey) && event.code === 'Space') {
        event.preventDefault();
        setControlCenterOpen(false);
        setClipboardOpen(false);
        setPillExpanded(false);
        setStartMenuOpen(false);
        setActiveStack(null);
        setOverviewOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'v') {
        event.preventDefault();
        setControlCenterOpen(false);
        setSearchOpen(false);
        setPillExpanded(false);
        setStartMenuOpen(false);
        setActiveStack(null);
        setOverviewOpen(false);
        setClipboardOpen((prev) => !prev);
        return;
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setClipboardOpen(false);
        setControlCenterOpen(false);
        setPillExpanded(false);
        setStartMenuOpen(false);
        setActiveStack(null);
        setOverviewOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const copyTextSafely = useCallback(
    (text: string, label: string) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {
          // Preview sandbox may block clipboard write; toast still confirms UX flow
        });
      }
      showToast(label);
    },
    [showToast]
  );

  const handleSearchExecute = (item: SearchResultItem) => {
    setSearchOpen(false);
    switch (item.actionType) {
      case 'copy-math':
        if (item.targetId) {
          copyTextSafely(item.targetId, `Copied answer ${item.targetId}`);
          setClipboardItems((prev) => [
            {
              id: `clip-${Date.now()}`,
              content: item.targetId!,
              kind: 'text',
              sourceApp: 'Quick Search',
              copiedAt: 'Just now',
              pinned: false,
            },
            ...prev,
          ]);
        }
        break;
      case 'open-window':
        if (item.targetId) openWindow(item.targetId as WindowId);
        break;
      case 'open-file':
        if (item.targetId) {
          setSelectedFileId(item.targetId);
          openWindow('explorer');
        }
        break;
      case 'open-clipboard':
        setClipboardOpen(true);
        break;
      case 'toggle-theme':
        if (item.targetId) {
          setSettings((prev) => ({ ...prev, themeMode: item.targetId as ThemeMode }));
          showToast(`Theme set to ${item.targetId}`);
        }
        break;
      case 'toggle-classic':
        setSettings((prev) => {
          const next = !prev.classicTaskbar;
          showToast(next ? 'Classic Windows taskbar restored' : 'Switched to macOS layout');
          return { ...prev, classicTaskbar: next };
        });
        break;
    }
  };

  const updateSettings = useCallback((patch: Partial<DesktopSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const cycleTheme = () => {
    const order: ThemeMode[] = ['auto', 'light', 'dark'];
    const next = order[(order.indexOf(settings.themeMode) + 1) % order.length];
    updateSettings({ themeMode: next });
    showToast(`Theme: ${next}`);
  };

  const activeWindow = useMemo(() => {
    const openOnes = Object.values(windows).filter((w) => w.isOpen && !w.isMinimized);
    if (openOnes.length === 0) return null;
    return openOnes.reduce((best, curr) => (curr.zIndex > best.zIndex ? curr : best));
  }, [windows]);

  const showNightWallpaper =
    settings.wallpaper === 'night' || (settings.wallpaper === 'follow' && isDark);

  const applyBackupPayload = useCallback(
    (rawJson: string, sourceLabel: string) => {
      const parsed = validateLayoutBackup(rawJson, DEFAULT_SETTINGS, allowedAppIds);
      if (!parsed) {
        showToast('That backup file could not be read');
        return;
      }
      setSettings(parsed.settings);
      setPinnedAppIds(parsed.pinnedAppIds);
      if (parsed.notes.length > 0) {
        setNotes(parsed.notes);
        setActiveNoteId(parsed.notes[0].id);
      }
      showToast(`Layout restored from ${sourceLabel}`);
    },
    [allowedAppIds, showToast]
  );

  const handleSaveSnapshot = useCallback(() => {
    try {
      const raw = serializeLayoutBackup(settings, pinnedAppIds, notes);
      window.localStorage.setItem(STORAGE_SNAPSHOT_KEY, raw);
      setSnapshotMeta({ exists: true, savedAt: new Date().toLocaleString() });
      showToast('Snapshot saved safely');
    } catch {
      showToast('Could not save snapshot');
    }
  }, [notes, pinnedAppIds, settings, showToast]);

  const handleRestoreSnapshot = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_SNAPSHOT_KEY);
      if (!raw) {
        showToast('No snapshot saved yet');
        return;
      }
      applyBackupPayload(raw, 'saved snapshot');
    } catch {
      showToast('Could not restore snapshot');
    }
  }, [applyBackupPayload, showToast]);

  const handleExportBackup = useCallback(() => {
    const raw = serializeLayoutBackup(settings, pinnedAppIds, notes);
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'macrust-layout-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded');
  }, [notes, pinnedAppIds, settings, showToast]);

  const handleDownloadRustApp = useCallback(() => {
    downloadWindowsRustStarter();
    showToast('Windows 10 Rust app (.zip) downloaded');
  }, [showToast]);

  const anyWindowOpen = Object.values(windows).some((w) => w.isOpen && !w.isMinimized);
  const hasMaximizedWindow = Object.values(windows).some(
    (w) => w.isOpen && !w.isMinimized && w.isMaximized
  );
  const shouldAutoHideDock = computeShouldAutoHideDock(
    settings.dockAutoHide,
    hasMaximizedWindow
  );
  const activePresetLabel =
    THEME_PRESETS.find((p) => p.id === settings.themePreset)?.label ?? 'Alpine Glass';
  const genieWindowIds = useMemo(
    () => new Set(genieJobs.map((j) => j.windowId)),
    [genieJobs]
  );
  const bottomInset = settings.classicTaskbar ? 52 : shouldAutoHideDock ? 16 : 86;

  return (
    <div
      className="relative h-full w-full overflow-hidden select-none"
      data-theme={isDark ? 'dark' : 'light'}
      data-shell-mode={settings.classicTaskbar ? 'classic' : 'macos'}
    >
      {/* Wallpaper layer with smooth crossfade and CSS gradient fallbacks */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-slate-200 via-sky-100 to-slate-300 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
      >
        {!dayImgFailed && (
          <img
            src={WALLPAPER_DAY_URL}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setDayImgFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              showNightWallpaper ? 'opacity-0' : 'opacity-100'
            }`}
          />
        )}
        {!nightImgFailed && (
          <img
            src={WALLPAPER_NIGHT_URL}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setNightImgFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              showNightWallpaper ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        {/* Subtle theme preset color wash */}
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            backgroundColor:
              THEME_PRESETS.find((p) => p.id === settings.themePreset)?.wallpaperOverlay ??
              'transparent',
          }}
        />
        {/* Measured scrim for crisp text legibility on wallpaper */}
        <div
          className={`absolute inset-0 transition-colors duration-300 ${
            showNightWallpaper
              ? 'bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/45'
              : 'bg-gradient-to-b from-white/25 via-transparent to-slate-900/20'
          }`}
        />
      </div>

      {/* Brightness adjustment veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-slate-950 transition-opacity duration-150"
        style={{ opacity: (100 - settings.brightness) / 140 }}
      />

      {/* Top Menu Bar (hidden only when viewing classic Windows taskbar mode? Keep accessible with minimal toggle notice!) */}
      {!settings.classicTaskbar && (
        <TopMenuBar
          activeWindowTitle={activeWindow?.title ?? 'Desktop'}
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
          onPrevTrack={() => {
            setTrackIndex((idx) => (idx - 1 + INITIAL_TRACKS.length) % INITIAL_TRACKS.length);
            setTrackProgress(0);
          }}
          onNextTrack={() => {
            setTrackIndex((idx) => (idx + 1) % INITIAL_TRACKS.length);
            setTrackProgress(0);
          }}
          onSeekTrack={setTrackProgress}
          timerRemaining={timerRemaining}
          timerTotal={timerTotal}
          timerRunning={timerRunning}
          onToggleTimer={() => {
            if (timerRemaining === 0) setTimerRemaining(timerTotal);
            setTimerRunning((prev) => !prev);
          }}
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
            setIncomingAlertPaused(false);
            setPillExpanded(false);
            if (alert.code) {
              copyTextSafely(alert.code, `Copied code ${alert.code}`);
            } else if (alert.targetWindowId) {
              if (alert.targetFolder) {
                setRequestedFolder({ folder: alert.targetFolder, tick: Date.now() });
              }
              openWindow(alert.targetWindowId);
            } else {
              setPillTab('alert');
              setPillExpanded(true);
            }
          }}
          onDismissAlert={(id) => {
            setAlerts((prev) => prev.filter((a) => a.id !== id));
            setIncomingAlert((curr) => (curr?.id === id ? null : curr));
          }}
          onDismissIncomingAlert={() => {
            setIncomingAlert(null);
            setIncomingAlertPaused(false);
          }}
          onPauseIncomingTimer={setIncomingAlertPaused}
          onSendTestNotification={handleSendTestNotification}
          onCopyCode={(code) => copyTextSafely(code, `Copied code ${code}`)}
          onOpenWindow={openWindow}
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
            updateSettings({ classicTaskbar: !settings.classicTaskbar });
            showToast(
              settings.classicTaskbar
                ? 'Switched to macOS layout'
                : 'Classic Windows taskbar restored'
            );
          }}
          onToggleThemeQuick={cycleTheme}
          onMinimizeAll={minimizeAllWindows}
          onDownloadRustApp={handleDownloadRustApp}
        />
      )}

      {/* Calm empty-desktop focal shortcuts (disappears softly once windows open or stays subtle behind) */}
      <main
        className={`relative z-10 flex h-full w-full flex-col justify-start px-6 pt-20 pb-24 transition-opacity duration-200 sm:px-10 sm:pt-28 ${
          anyWindowOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="max-w-md rounded-2xl p-2">
          <p
            className={`text-xs font-medium tracking-wide ${
              showNightWallpaper ? 'text-slate-200/90' : 'text-slate-700'
            }`}
          >
            Windows 10 · WinRust Companion Preview
          </p>
          <h1
            className={`mt-1.5 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-balance sm:text-4xl ${
              showNightWallpaper ? 'text-white' : 'text-slate-900'
            }`}
          >
            A calmer, faster desktop inspired by macOS
          </h1>
          <p
            className={`mt-2.5 max-w-[46ch] text-sm leading-relaxed ${
              showNightWallpaper ? 'text-slate-200/85' : 'text-slate-700'
            }`}
          >
            Try the top menu bar, dynamic music and timer pill, bottom zoom dock, or press
            Alt + Space for quick search.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openWindow('explorer')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Folder className="h-3.5 w-3.5" />
              Open Fast Explorer
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="glass-bar inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-white/85 whitespace-nowrap dark:text-slate-100 dark:hover:bg-slate-900/85"
            >
              <Search className="h-3.5 w-3.5" />
              Try Quick Search
            </button>
            <button
              type="button"
              onClick={() => openWindow('apps')}
              className="glass-bar inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-white/85 whitespace-nowrap dark:text-slate-100 dark:hover:bg-slate-900/85"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Add Apps to Dock
            </button>
          </div>
        </div>

        {/* Right desktop icons column (draggable directly onto the dock!) */}
        <div className="fixed top-14 right-6 hidden flex-col items-end gap-3 md:flex">
          {(
            [
              { id: 'explorer', label: 'Files', icon: Folder, windowId: 'explorer' as WindowId },
              { id: 'browser', label: 'Browser', icon: Globe, toastLabel: 'Web Browser (preview app)' },
              { id: 'task-manager', label: 'Task Mgr', icon: Activity, windowId: 'task-manager' as WindowId },
              { id: 'apps', label: 'Apps', icon: LayoutGrid, windowId: 'apps' as WindowId },
              { id: 'settings', label: 'Settings', icon: Settings, windowId: 'settings' as WindowId },
            ]
          ).map(({ id, label, icon: Icon, windowId, toastLabel }) => (
            <button
              key={id}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/macrust-app', id);
                e.dataTransfer.setData('text/plain', id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={() => {
                if (windowId) openWindow(windowId);
                else if (toastLabel) showToast(toastLabel);
              }}
              title="Click to open or drag onto the dock"
              className="group flex w-20 cursor-grab flex-col items-center gap-1.5 rounded-xl p-2 transition-colors hover:bg-white/20 active:cursor-grabbing dark:hover:bg-black/25"
            >
              <span className="glass-bar flex h-11 w-11 items-center justify-center rounded-xl border text-slate-800 shadow-sm transition-transform duration-150 group-hover:scale-105 dark:text-slate-100">
                <Icon className="h-5 w-5" />
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium backdrop-blur-sm ${
                  showNightWallpaper
                    ? 'bg-slate-900/50 text-white'
                    : 'bg-white/70 text-slate-900'
                }`}
              >
                {label}
              </span>
            </button>
          ))}
        </div>
      </main>

      {/* Floating Draggable Windows */}
      <DesktopWindow
        win={windows.explorer}
        isFocused={activeWindow?.id === 'explorer'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('explorer')}
        onFocus={() => focusWindow('explorer')}
        onClose={() => closeWindow('explorer')}
        onMinimize={(shiftKey) => minimizeWindow('explorer', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('explorer')}
        onMove={(x, y) => moveWindow('explorer', x, y)}
      >
        <ExplorerWindow
          files={INITIAL_FILES}
          selectedFileId={selectedFileId}
          onSelectFile={setSelectedFileId}
          requestedFolder={requestedFolder?.folder}
          requestedFolderTick={requestedFolder?.tick}
        />
      </DesktopWindow>

      <DesktopWindow
        win={windows['task-manager']}
        isFocused={activeWindow?.id === 'task-manager'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('task-manager')}
        onFocus={() => focusWindow('task-manager')}
        onClose={() => closeWindow('task-manager')}
        onMinimize={(shiftKey) => minimizeWindow('task-manager', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('task-manager')}
        onMove={(x, y) => moveWindow('task-manager', x, y)}
      >
        <TaskManagerWindow
          processes={processes}
          onEndProcess={(id) => {
            setProcesses((prev) => prev.filter((p) => p.id !== id));
            showToast('Closed preview app');
          }}
          onRestoreProcesses={() => {
            setProcesses(INITIAL_PROCESSES);
            showToast('Task list restored');
          }}
        />
      </DesktopWindow>

      <DesktopWindow
        win={windows.settings}
        isFocused={activeWindow?.id === 'settings'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('settings')}
        onFocus={() => focusWindow('settings')}
        onClose={() => closeWindow('settings')}
        onMinimize={(shiftKey) => minimizeWindow('settings', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('settings')}
        onMove={(x, y) => moveWindow('settings', x, y)}
      >
        <SettingsWindow
          settings={settings}
          hasLocalSnapshot={snapshotMeta.exists}
          snapshotSavedAt={snapshotMeta.savedAt}
          onUpdateSettings={updateSettings}
          onOpenAppsLibrary={() => openWindow('apps')}
          onTestGenie={handleTestGenie}
          onSendTestNotification={handleSendTestNotification}
          onSaveSnapshot={handleSaveSnapshot}
          onRestoreSnapshot={handleRestoreSnapshot}
          onExportBackup={handleExportBackup}
          onImportBackup={(raw) => applyBackupPayload(raw, 'backup file')}
          onResetSettings={() => {
            setSettings(DEFAULT_SETTINGS);
            setPinnedAppIds(DEFAULT_PINNED_APP_IDS);
            showToast('Settings and dock reset to defaults');
          }}
        />
      </DesktopWindow>

      <DesktopWindow
        win={windows.notes}
        isFocused={activeWindow?.id === 'notes'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('notes')}
        onFocus={() => focusWindow('notes')}
        onClose={() => closeWindow('notes')}
        onMinimize={(shiftKey) => minimizeWindow('notes', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('notes')}
        onMove={(x, y) => moveWindow('notes', x, y)}
      >
        <NotesWindow
          notes={notes}
          activeNoteId={activeNoteId}
          onSelectNote={setActiveNoteId}
          onUpdateNote={(id, patch) =>
            setNotes((prev) =>
              prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: 'Just now' } : n))
            )
          }
          onAddNote={() => {
            const newId = `note-${Date.now()}`;
            setNotes((prev) => [
              { id: newId, title: 'New Note', body: '', updatedAt: 'Just now' },
              ...prev,
            ]);
            setActiveNoteId(newId);
          }}
          onDeleteNote={(id) => {
            setNotes((prev) => {
              const next = prev.filter((n) => n.id !== id);
              if (activeNoteId === id && next[0]) setActiveNoteId(next[0].id);
              return next;
            });
          }}
        />
      </DesktopWindow>

      <DesktopWindow
        win={windows['rust-guide']}
        isFocused={activeWindow?.id === 'rust-guide'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('rust-guide')}
        onFocus={() => focusWindow('rust-guide')}
        onClose={() => closeWindow('rust-guide')}
        onMinimize={(shiftKey) => minimizeWindow('rust-guide', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('rust-guide')}
        onMove={(x, y) => moveWindow('rust-guide', x, y)}
      >
        <RustGuideWindow
          onTryClassicMode={() => {
            updateSettings({ classicTaskbar: true });
            showToast('Classic Windows taskbar restored');
          }}
          onDownloadRustApp={handleDownloadRustApp}
        />
      </DesktopWindow>

      <DesktopWindow
        win={windows.trash}
        isFocused={activeWindow?.id === 'trash'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('trash')}
        onFocus={() => focusWindow('trash')}
        onClose={() => closeWindow('trash')}
        onMinimize={(shiftKey) => minimizeWindow('trash', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('trash')}
        onMove={(x, y) => moveWindow('trash', x, y)}
      >
        <TrashWindow
          items={trashItems}
          onRestoreItem={(id) => {
            setTrashItems((prev) => prev.filter((item) => item.id !== id));
            showToast('Item restored to original folder');
          }}
          onEmptyTrash={() => {
            setTrashItems([]);
            showToast('Trash emptied');
          }}
        />
      </DesktopWindow>

      <DesktopWindow
        win={windows.apps}
        isFocused={activeWindow?.id === 'apps'}
        bottomInset={bottomInset}
        hideForGenie={genieWindowIds.has('apps')}
        onFocus={() => focusWindow('apps')}
        onClose={() => closeWindow('apps')}
        onMinimize={(shiftKey) => minimizeWindow('apps', shiftKey)}
        onToggleMaximize={() => toggleMaximizeWindow('apps')}
        onMove={(x, y) => moveWindow('apps', x, y)}
      >
        <AppsLibraryWindow
          allApps={ALL_DOCK_APPS}
          pinnedIds={pinnedAppIds}
          onPinApp={(appId) => {
            setPinnedAppIds((prev) => addAppToDock(prev, appId));
            const app = ALL_DOCK_APPS.find((a) => a.id === appId);
            if (app) showToast(`Added ${app.label} to dock`);
          }}
          onUnpinApp={(appId) => {
            setPinnedAppIds((prev) => removeAppFromDock(prev, appId));
            const app = ALL_DOCK_APPS.find((a) => a.id === appId);
            if (app) showToast(`Removed ${app.label} from dock`);
          }}
          onLaunchApp={(app: DockAppDef) => {
            if (app.action === 'search') {
              setSearchOpen(true);
            } else if (app.action === 'clipboard') {
              setClipboardOpen(true);
            } else if (app.windowId) {
              openWindow(app.windowId);
            } else {
              showToast(`Opening ${app.label} (preview)`);
            }
          }}
        />
      </DesktopWindow>

      {/* Bottom Dock OR Classic Taskbar Safety Mode */}
      {settings.classicTaskbar ? (
        <ClassicTaskbar
          windows={windows}
          now={now}
          onOpenWindow={openWindow}
          onOpenSearch={() => setSearchOpen(true)}
          onReturnToMac={() => {
            updateSettings({ classicTaskbar: false });
            showToast('Returned to macOS layout');
          }}
        />
      ) : (
        <FloatingDock
          allApps={ALL_DOCK_APPS}
          pinnedIds={pinnedAppIds}
          windows={windows}
          files={INITIAL_FILES}
          notes={notes}
          processes={processes}
          trashItems={trashItems}
          themePresetLabel={activePresetLabel}
          dockSize={settings.dockSize}
          dockMagnification={settings.dockMagnification}
          shouldAutoHide={shouldAutoHideDock}
          showFolderStacks={settings.showFolderStacks}
          activeStack={activeStack?.folder ?? null}
          startMenuOpen={startMenuOpen}
          externalBounce={externalBounce}
          onRegisterButtonRef={(id, node) => {
            dockButtonRefs.current[id] = node;
          }}
          onToggleStart={() => {
            setControlCenterOpen(false);
            setPillExpanded(false);
            setSearchOpen(false);
            setClipboardOpen(false);
            setActiveStack(null);
            setOverviewOpen(false);
            setStartMenuOpen((prev) => !prev);
          }}
          onToggleStack={(folder, anchorLeft) => {
            setStartMenuOpen(false);
            setControlCenterOpen(false);
            setPillExpanded(false);
            setSearchOpen(false);
            setClipboardOpen(false);
            setOverviewOpen(false);
            setActiveStack((prev) =>
              prev?.folder === folder ? null : { folder, anchorLeft }
            );
          }}
          onOpenWindow={openWindow}
          onCloseWindow={closeWindow}
          onOpenSearch={() => {
            setStartMenuOpen(false);
            setActiveStack(null);
            setSearchOpen(true);
          }}
          onOpenClipboard={() => {
            setStartMenuOpen(false);
            setActiveStack(null);
            setClipboardOpen(true);
          }}
          onLaunchToastApp={(app) => showToast(`Opening ${app.label} (preview)`)}
          onDropApp={(appId, insertIndex) => {
            if (appId === 'start') return;
            const safeIndex = insertIndex !== undefined ? Math.max(1, insertIndex) : undefined;
            const alreadyPinned = pinnedAppIds.includes(appId);
            setPinnedAppIds((prev) => addAppToDock(prev, appId, safeIndex));
            const app = ALL_DOCK_APPS.find((a) => a.id === appId);
            if (app && !alreadyPinned) {
              showToast(`Added ${app.label} to dock`);
            }
          }}
          onRemoveApp={(appId) => {
            if (appId === 'start') return;
            setPinnedAppIds((prev) => removeAppFromDock(prev, appId));
            const app = ALL_DOCK_APPS.find((a) => a.id === appId);
            if (app) showToast(`Removed ${app.label} from dock`);
          }}
        />
      )}

      {/* Dock Folder Stack Fan-Out Popover */}
      {activeStack && !settings.classicTaskbar && (
        <FolderStackPopover
          folder={activeStack.folder}
          files={INITIAL_FILES}
          anchorLeft={activeStack.anchorLeft}
          onClose={() => setActiveStack(null)}
          onOpenFile={(fileId) => {
            setSelectedFileId(fileId);
            openWindow('explorer');
          }}
          onOpenFolderInExplorer={(folder) => {
            setRequestedFolder({ folder, tick: Date.now() });
            openWindow('explorer');
          }}
        />
      )}

      {/* True Curved Multi-Slice macOS Genie Warp Overlay */}
      {genieJobs.map((job) => (
        <GenieWarpOverlay
          key={job.id}
          job={job}
          files={INITIAL_FILES}
          notes={notes}
          processes={processes}
          trashItems={trashItems}
          themePresetLabel={activePresetLabel}
          onComplete={handleGenieComplete}
        />
      ))}

      {/* Hot Corners Edge Triggers */}
      <HotCorners
        config={settings.hotCorners}
        disabled={settings.classicTaskbar}
        onTrigger={handleHotCorner}
      />

      {/* All Open Windows Overview (Mission Control) */}
      {overviewOpen && (
        <WindowsOverview
          windows={windows}
          files={INITIAL_FILES}
          notes={notes}
          processes={processes}
          trashItems={trashItems}
          themePresetLabel={activePresetLabel}
          onClose={() => setOverviewOpen(false)}
          onSelectWindow={openWindow}
          onCloseWindow={closeWindow}
          onShowDesktop={minimizeAllWindows}
        />
      )}

      {/* Dock Start Menu Launcher */}
      {startMenuOpen && !settings.classicTaskbar && (
        <StartMenu
          allApps={ALL_DOCK_APPS}
          files={INITIAL_FILES}
          classicTaskbar={settings.classicTaskbar}
          onClose={() => setStartMenuOpen(false)}
          onLaunchApp={(app: DockAppDef) => {
            if (app.action === 'search') {
              setSearchOpen(true);
            } else if (app.action === 'clipboard') {
              setClipboardOpen(true);
            } else if (app.windowId) {
              openWindow(app.windowId);
            } else {
              showToast(`Opening ${app.label} (preview)`);
            }
          }}
          onOpenFile={(fileId) => {
            setSelectedFileId(fileId);
            openWindow('explorer');
          }}
          onOpenWindow={openWindow}
          onToggleClassicTaskbar={() => {
            updateSettings({ classicTaskbar: !settings.classicTaskbar });
            showToast(
              settings.classicTaskbar
                ? 'Switched to macOS layout'
                : 'Classic Windows taskbar restored'
            );
          }}
          onShowCleanDesktop={minimizeAllWindows}
        />
      )}

      {/* Control Center Popover */}
      {controlCenterOpen && !settings.classicTaskbar && (
        <ControlCenter
          settings={settings}
          onUpdateSettings={updateSettings}
          onClose={() => setControlCenterOpen(false)}
          onToggleClassicTaskbar={() => {
            updateSettings({ classicTaskbar: !settings.classicTaskbar });
            showToast(
              settings.classicTaskbar
                ? 'Switched to macOS layout'
                : 'Classic Windows taskbar restored'
            );
          }}
        />
      )}

      {/* Quick Search Overlay */}
      {searchOpen && (
        <QuickSearch
          files={INITIAL_FILES}
          onClose={() => setSearchOpen(false)}
          onExecute={handleSearchExecute}
        />
      )}

      {/* Clipboard History Overlay */}
      {clipboardOpen && (
        <ClipboardPanel
          items={clipboardItems}
          onClose={() => setClipboardOpen(false)}
          onCopy={(item) => copyTextSafely(item.content, 'Copied to clipboard')}
          onTogglePin={(id) =>
            setClipboardItems((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, pinned: !item.pinned } : item
              )
            )
          }
          onDelete={(id) =>
            setClipboardItems((prev) => prev.filter((item) => item.id !== id))
          }
          onClearUnpinned={() => {
            setClipboardItems((prev) => prev.filter((item) => item.pinned));
            showToast('Cleared unpinned clipboard items');
          }}
          onAddClip={(content) => {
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
            showToast('Saved to clipboard history');
          }}
          onRestoreSamples={() => {
            setClipboardItems(INITIAL_CLIPBOARD);
            showToast('Sample clips restored');
          }}
        />
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-popover animate-toast-in pointer-events-none fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap text-slate-900 dark:text-slate-100"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
