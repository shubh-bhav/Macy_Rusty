import { useMemo, useState } from 'react';
import { Check, GripVertical, Plus, Search, X } from 'lucide-react';
import type { DockAppDef } from '../../types/desktop';
import { AppIcon } from '../AppIcon';

interface AppsLibraryWindowProps {
  allApps: DockAppDef[];
  pinnedIds: string[];
  onPinApp: (appId: string) => void;
  onUnpinApp: (appId: string) => void;
  onLaunchApp: (app: DockAppDef) => void;
}

const CATEGORIES: ('All' | DockAppDef['category'])[] = [
  'All',
  'Everyday',
  'Tools',
  'WinRust',
];

export function AppsLibraryWindow({
  allApps,
  pinnedIds,
  onPinApp,
  onUnpinApp,
  onLaunchApp,
}: AppsLibraryWindowProps) {
  const [category, setCategory] = useState<'All' | DockAppDef['category']>('All');
  const [query, setQuery] = useState('');

  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allApps.filter((app) => {
      if (app.id === 'apps' || app.id === 'start') return false;
      if (category !== 'All' && app.category !== category) return false;
      if (!q) return true;
      return (
        app.label.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      );
    });
  }, [allApps, category, query]);

  const handleDragStart = (event: React.DragEvent, appId: string) => {
    event.dataTransfer.setData('text/macrust-app', appId);
    event.dataTransfer.setData('text/plain', appId);
    event.dataTransfer.effectAllowed = 'copyMove';
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header & filter strip */}
      <div className="space-y-3 border-b border-slate-900/8 px-5 py-4 dark:border-white/10">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
            Apps Library
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Drag any app straight down onto your dock, or click Add to dock.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg bg-slate-900/6 px-2.5 py-1.5 dark:bg-white/8">
            <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps..."
              aria-label="Search apps to add to dock"
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
          </div>

          <div
            role="tablist"
            aria-label="App categories"
            className="flex items-center gap-1 rounded-lg bg-slate-900/6 p-1 dark:bg-white/8"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* App grid */}
      <div className="desktop-scroll flex-1 overflow-y-auto p-5">
        {catalog.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No apps found for "{query}"
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try another search term or switch back to All.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {catalog.map((app) => {
              const isPinned = pinnedIds.includes(app.id);
              return (
                <article
                  key={app.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, app.id)}
                  className="group flex cursor-grab items-center justify-between gap-3 rounded-xl border border-slate-900/8 bg-white/50 p-3 transition-all duration-150 hover:bg-white/85 active:cursor-grabbing dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                >
                  <button
                    type="button"
                    onClick={() => onLaunchApp(app)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 ring-black/10 transition-transform duration-150 group-hover:scale-105 dark:ring-white/15 ${app.colorClass}`}
                    >
                      <AppIcon name={app.iconName} size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {app.label}
                      </p>
                      <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <GripVertical className="h-3 w-3 opacity-60" />
                        <span>{app.category}</span>
                      </p>
                    </div>
                  </button>

                  {isPinned ? (
                    <button
                      type="button"
                      disabled={app.removable === false}
                      onClick={() => onUnpinApp(app.id)}
                      aria-label={`Remove ${app.label} from dock`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900/6 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition-colors hover:bg-rose-500/12 hover:text-rose-600 disabled:cursor-default disabled:opacity-65 dark:bg-white/10 dark:text-slate-200 dark:hover:text-rose-400"
                    >
                      {app.removable === false ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Pinned</span>
                        </>
                      ) : (
                        <>
                          <X className="h-3 w-3" />
                          <span>Remove</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPinApp(app.id)}
                      aria-label={`Add ${app.label} to dock`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add</span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
