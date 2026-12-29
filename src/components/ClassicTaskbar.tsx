import { Activity, BookOpen, Folder, LayoutGrid, Search, Settings } from 'lucide-react';
import type { WindowId, WindowState } from '../types/desktop';

interface ClassicTaskbarProps {
  windows: Record<WindowId, WindowState>;
  now: Date;
  onOpenWindow: (id: WindowId) => void;
  onOpenSearch: () => void;
  onReturnToMac: () => void;
}

export function ClassicTaskbar({
  windows,
  now,
  onOpenWindow,
  onOpenSearch,
  onReturnToMac,
}: ClassicTaskbarProps) {
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dateLabel = now.toLocaleDateString('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  });

  const pinned: { id: WindowId; label: string; icon: typeof Folder }[] = [
    { id: 'explorer', label: 'Fast Explorer', icon: Folder },
    { id: 'task-manager', label: 'Task Manager', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'rust-guide', label: 'Rust Guide', icon: BookOpen },
  ];

  return (
    <footer
      aria-label="Classic Windows taskbar safety mode"
      className="fixed right-0 bottom-0 left-0 z-40 flex h-11 items-center justify-between border-t border-white/10 bg-slate-900/95 px-2 text-slate-100 backdrop-blur-md"
    >
      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Start and search"
          className="flex h-9 w-10 items-center justify-center rounded-sm hover:bg-white/10"
        >
          <LayoutGrid className="h-4 w-4 text-sky-400" />
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden h-8 w-52 items-center gap-2 rounded-sm bg-white/10 px-3 text-xs text-slate-300 transition-colors hover:bg-white/15 md:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Type here to search</span>
        </button>

        <div className="ml-1 flex items-center gap-1">
          {pinned.map(({ id, label, icon: Icon }) => {
            const open = windows[id].isOpen;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onOpenWindow(id)}
                title={label}
                aria-label={`Open ${label}`}
                className={`relative flex h-9 items-center gap-1.5 rounded-sm px-2.5 text-xs transition-colors hover:bg-white/10 ${
                  open ? 'bg-white/12' : ''
                }`}
              >
                <Icon className="h-4 w-4 text-slate-200" />
                <span className="hidden lg:inline whitespace-nowrap">{label}</span>
                {open && (
                  <span className="absolute right-2 bottom-0 left-2 h-[2px] bg-sky-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onReturnToMac}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
        >
          Return to macOS layout
        </button>
        <div className="hidden px-2 text-right font-mono text-[11px] leading-tight tabular-nums text-slate-300 sm:block">
          <div>{timeLabel}</div>
          <div className="text-[10px] text-slate-400">{dateLabel}</div>
        </div>
      </div>
    </footer>
  );
}
