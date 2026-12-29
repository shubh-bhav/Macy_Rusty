import { useMemo, useState } from 'react';
import {
  FileText,
  Power,
  RotateCcw,
  Search,
  Settings,
  User,
} from 'lucide-react';
import type { DockAppDef, SampleFile, WindowId } from '../types/desktop';
import { AppIcon } from './AppIcon';

interface StartMenuProps {
  allApps: DockAppDef[];
  files: SampleFile[];
  classicTaskbar: boolean;
  onClose: () => void;
  onLaunchApp: (app: DockAppDef) => void;
  onOpenFile: (fileId: string) => void;
  onOpenWindow: (id: WindowId) => void;
  onToggleClassicTaskbar: () => void;
  onShowCleanDesktop: () => void;
}

export function StartMenu({
  allApps,
  files,
  classicTaskbar,
  onClose,
  onLaunchApp,
  onOpenFile,
  onOpenWindow,
  onToggleClassicTaskbar,
  onShowCleanDesktop,
}: StartMenuProps) {
  const [query, setQuery] = useState('');

  const searchableApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allApps.filter((app) => {
      if (app.id === 'start' || app.id === 'trash') return false;
      if (!q) return true;
      return app.label.toLowerCase().includes(q) || app.category.toLowerCase().includes(q);
    });
  }, [allApps, query]);

  const recentFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? files.filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.folder.toLowerCase().includes(q)
        )
      : files.slice(0, 4);
    return list.slice(0, 4);
  }, [files, query]);

  const handleDragStart = (event: React.DragEvent, appId: string) => {
    event.dataTransfer.setData('text/macrust-app', appId);
    event.dataTransfer.setData('text/plain', appId);
    event.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        role="dialog"
        aria-label="Start Menu"
        className="glass-popover animate-start-menu fixed bottom-[88px] left-1/2 z-50 flex max-h-[calc(100vh-140px)] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 flex-col overflow-hidden rounded-3xl text-slate-900 dark:text-slate-100"
      >
        {/* Search bar */}
        <div className="border-b border-slate-900/8 p-4 pb-3.5 dark:border-white/10">
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/6 px-3.5 py-2.5 dark:bg-white/8">
            <Search className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps, WinRust tools, or files..."
              aria-label="Search Start menu"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-50 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="desktop-scroll flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Pinned / All apps grid */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-display)] text-xs font-semibold text-slate-600 dark:text-slate-300">
                {query.trim() ? 'Matching apps' : 'Apps & WinRust tools'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWindow('apps');
                }}
                className="text-[11px] font-medium text-blue-600 transition-colors hover:underline dark:text-blue-400"
              >
                Manage dock apps
              </button>
            </div>

            {searchableApps.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No apps match "{query}".
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {searchableApps.slice(0, 12).map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, app.id)}
                    onClick={() => {
                      onClose();
                      onLaunchApp(app);
                    }}
                    title="Click to open or drag onto the dock"
                    className="group flex flex-col items-center gap-2 rounded-xl px-2 py-2.5 text-center transition-colors hover:bg-slate-900/6 active:scale-95 dark:hover:bg-white/10"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm ring-1 ring-black/10 transition-transform duration-150 group-hover:scale-105 dark:ring-white/15 ${app.colorClass}`}
                    >
                      <AppIcon name={app.iconName} size={22} />
                    </span>
                    <span className="w-full text-[11px] font-medium leading-tight text-slate-700 dark:text-slate-200">
                      {app.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recommended / recent files */}
          <div className="border-t border-slate-900/8 pt-4 dark:border-white/10">
            <h3 className="mb-2.5 font-[family-name:var(--font-display)] text-xs font-semibold text-slate-600 dark:text-slate-300">
              Recent files
            </h3>
            {recentFiles.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No recent files match "{query}".
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {recentFiles.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenFile(file.id);
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-900/6 dark:hover:bg-white/8"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/6 text-slate-600 dark:bg-white/8 dark:text-slate-300">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {file.folder} · {file.modified}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer power & account strip */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-900/8 bg-slate-900/3 px-5 py-3 dark:border-white/10 dark:bg-white/4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600/15 text-blue-700 dark:bg-blue-500/25 dark:text-blue-200">
              <User className="h-3.5 w-3.5" />
            </span>
            <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
              Windows 10 User
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWindow('settings');
              }}
              aria-label="Open settings"
              title="Settings"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onShowCleanDesktop();
              }}
              aria-label="Show clean desktop"
              title="Minimize all windows"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Power className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onToggleClassicTaskbar();
              }}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/8 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 transition-colors hover:bg-slate-900/14 whitespace-nowrap dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/16"
            >
              <RotateCcw className="h-3 w-3" />
              {classicTaskbar ? 'macOS dock' : 'Classic bar'}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
