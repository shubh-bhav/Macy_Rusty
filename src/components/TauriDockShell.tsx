import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_DOCK_APPS,
  DEFAULT_PINNED_APP_IDS,
  INITIAL_FILES,
  INITIAL_NOTES,
  INITIAL_PROCESSES,
  INITIAL_TRASH,
} from '../data/seedData';
import type {
  DesktopSettings,
  FolderStackId,
  WindowId,
  WindowState,
} from '../types/desktop';
import {
  emitOpenTopAction,
  TAURI_SHARED_SETTINGS_KEY,
  tauriGetSystemDarkMode,
  tauriLaunchApp,
  tauriListen,
  tauriQuitApp,
  tauriResizeWindow,
} from '../utils/tauriBridge';
import { FloatingDock } from './FloatingDock';
import { StartMenu } from './StartMenu';
import { FolderStackPopover } from './FolderStackPopover';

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

function makeDummyWindows(): Record<WindowId, WindowState> {
  const base = {
    x: 0,
    y: 0,
    width: 600,
    height: 400,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 1,
  };
  return {
    explorer: { ...base, id: 'explorer', title: 'Fast Explorer' },
    'task-manager': { ...base, id: 'task-manager', title: 'Task Manager' },
    settings: { ...base, id: 'settings', title: 'Settings' },
    notes: { ...base, id: 'notes', title: 'Notes' },
    'rust-guide': { ...base, id: 'rust-guide', title: 'Rust Guide' },
    trash: { ...base, id: 'trash', title: 'Trash' },
    apps: { ...base, id: 'apps', title: 'Apps Library' },
  };
}

export function TauriDockShell() {
  const [settings, setSettings] = useState<DesktopSettings>(loadSettings);
  const [osDark, setOsDark] = useState(false);
  const [pinnedAppIds, setPinnedAppIds] = useState<string[]>(DEFAULT_PINNED_APP_IDS);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [activeStack, setActiveStack] = useState<{
    folder: FolderStackId;
    anchorLeft: number;
  } | null>(null);
  const dummyWindows = useMemo(makeDummyWindows, []);
  const dockRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    document.documentElement.classList.add('tauri-transparent');
    void tauriGetSystemDarkMode().then(setOsDark);
    const id = window.setInterval(() => {
      void tauriGetSystemDarkMode().then(setOsDark);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  // Listen to live settings changes from topbar window
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void tauriListen<DesktopSettings>('macrust:settings', (next) => {
      setSettings(next);
    }).then((fn) => {
      unlisten = fn;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const isDark =
    settings.themeMode === 'dark' || (settings.themeMode === 'auto' && osDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-preset', settings.themePreset);
  }, [isDark, settings.themePreset]);

  // Grow/shrink native dock window ONLY while Start Menu or Folder Stack is open!
  useEffect(() => {
    const heightPx = startMenuOpen ? 720 : activeStack ? 360 : 116;
    void tauriResizeWindow('dock', heightPx);
  }, [activeStack, startMenuOpen]);

  const handleOpenWindow = useCallback((id: WindowId) => {
    setStartMenuOpen(false);
    setActiveStack(null);
    if (id === 'settings') {
      emitOpenTopAction('settings');
      return;
    }
    if (id === 'explorer') void tauriLaunchApp('explorer');
    else if (id === 'task-manager') void tauriLaunchApp('taskmgr');
    else if (id === 'notes') void tauriLaunchApp('notepad');
    else if (id === 'trash') void tauriLaunchApp('trash');
    else if (id === 'apps') void tauriLaunchApp('windows-start');
    else void tauriLaunchApp('explorer');
  }, []);

  return (
    <div className="relative h-full w-full bg-transparent select-none">
      {startMenuOpen && (
        <StartMenu
          allApps={ALL_DOCK_APPS}
          files={INITIAL_FILES}
          classicTaskbar={false}
          onClose={() => setStartMenuOpen(false)}
          onLaunchApp={(app) => {
            setStartMenuOpen(false);
            if (app.action === 'search') emitOpenTopAction('search');
            else if (app.action === 'clipboard') emitOpenTopAction('clipboard');
            else if (app.windowId) handleOpenWindow(app.windowId);
            else if (app.id === 'browser') void tauriLaunchApp('browser');
            else if (app.id === 'mail') void tauriLaunchApp('mail');
            else if (app.id === 'calendar') void tauriLaunchApp('calendar');
            else if (app.id === 'photos') void tauriLaunchApp('photos');
            else if (app.id === 'music') void tauriLaunchApp('music');
            else void tauriLaunchApp('windows-start');
          }}
          onOpenFile={() => {
            setStartMenuOpen(false);
            void tauriLaunchApp('explorer');
          }}
          onOpenWindow={(id) => {
            setStartMenuOpen(false);
            handleOpenWindow(id);
          }}
          onToggleClassicTaskbar={() => void tauriQuitApp()}
          onShowCleanDesktop={() => {
            setStartMenuOpen(false);
            setActiveStack(null);
          }}
        />
      )}

      {activeStack && (
        <FolderStackPopover
          folder={activeStack.folder}
          files={INITIAL_FILES}
          anchorLeft={activeStack.anchorLeft}
          onClose={() => setActiveStack(null)}
          onOpenFile={() => {
            const folder = activeStack.folder.toLowerCase();
            setActiveStack(null);
            void tauriLaunchApp(folder);
          }}
          onOpenFolderInExplorer={(folder) => {
            setActiveStack(null);
            void tauriLaunchApp(folder.toLowerCase());
          }}
        />
      )}

      <FloatingDock
        allApps={ALL_DOCK_APPS}
        pinnedIds={pinnedAppIds}
        windows={dummyWindows}
        files={INITIAL_FILES}
        notes={INITIAL_NOTES}
        processes={INITIAL_PROCESSES}
        trashItems={INITIAL_TRASH}
        themePresetLabel={settings.themePreset}
        dockSize={settings.dockSize}
        dockMagnification={settings.dockMagnification}
        shouldAutoHide={false}
        showFolderStacks={settings.showFolderStacks}
        activeStack={activeStack?.folder ?? null}
        startMenuOpen={startMenuOpen}
        externalBounce={null}
        onRegisterButtonRef={(id, node) => {
          dockRefs.current[id] = node;
        }}
        onToggleStart={() => {
          setActiveStack(null);
          setStartMenuOpen((prev) => !prev);
        }}
        onToggleStack={(folder, anchorLeft) => {
          setStartMenuOpen(false);
          setActiveStack((curr) =>
            curr?.folder === folder ? null : { folder, anchorLeft }
          );
        }}
        onOpenWindow={handleOpenWindow}
        onCloseWindow={() => {}}
        onOpenSearch={() => {
          setStartMenuOpen(false);
          setActiveStack(null);
          emitOpenTopAction('search');
        }}
        onOpenClipboard={() => {
          setStartMenuOpen(false);
          setActiveStack(null);
          emitOpenTopAction('clipboard');
        }}
        onLaunchToastApp={(app) => {
          if (app.id === 'browser') void tauriLaunchApp('browser');
          else if (app.id === 'mail') void tauriLaunchApp('mail');
          else if (app.id === 'calendar') void tauriLaunchApp('calendar');
          else if (app.id === 'photos') void tauriLaunchApp('photos');
          else if (app.id === 'music') void tauriLaunchApp('music');
          else void tauriLaunchApp('windows-start');
        }}
        onDropApp={(appId, insertIndex) => {
          if (appId === 'start') return;
          setPinnedAppIds((prev) => {
            if (prev.includes(appId)) return prev;
            const next = [...prev];
            if (insertIndex !== undefined) {
              next.splice(Math.max(1, insertIndex), 0, appId);
              return next;
            }
            return [...prev, appId];
          });
        }}
        onRemoveApp={(appId) => {
          if (appId === 'start') return;
          setPinnedAppIds((prev) => prev.filter((id) => id !== appId));
        }}
      />
    </div>
  );
}
