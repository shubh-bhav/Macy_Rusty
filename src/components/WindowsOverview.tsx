import { X } from 'lucide-react';
import type {
  NoteItem,
  ProcessItem,
  SampleFile,
  TrashItem,
  WindowId,
  WindowState,
} from '../types/desktop';
import { WindowMiniCard } from './WindowMiniCard';

interface WindowsOverviewProps {
  windows: Record<WindowId, WindowState>;
  files: SampleFile[];
  notes: NoteItem[];
  processes: ProcessItem[];
  trashItems: TrashItem[];
  themePresetLabel?: string;
  onClose: () => void;
  onSelectWindow: (id: WindowId) => void;
  onCloseWindow: (id: WindowId) => void;
  onShowDesktop: () => void;
}

export function WindowsOverview({
  windows,
  files,
  notes,
  processes,
  trashItems,
  themePresetLabel,
  onClose,
  onSelectWindow,
  onCloseWindow,
  onShowDesktop,
}: WindowsOverviewProps) {
  const openList = Object.values(windows).filter((w) => w.isOpen);

  return (
    <div
      role="dialog"
      aria-label="All open windows overview"
      onClick={onClose}
      className="animate-overview-in fixed inset-0 z-[52] flex flex-col bg-slate-950/48 px-6 pt-16 pb-24 backdrop-blur-md"
    >
      <div
        className="mx-auto flex w-full max-w-5xl items-center justify-between pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            All Open Windows
          </h2>
          <p className="text-xs text-slate-200/80">
            Click any window to bring it forward, or press Esc to go back.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {openList.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onShowDesktop();
              }}
              className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25 whitespace-nowrap"
            >
              Show Desktop
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close window overview"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {openList.length === 0 ? (
        <div
          className="m-auto rounded-2xl bg-white/12 px-8 py-7 text-center text-white"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-[family-name:var(--font-display)] text-base font-semibold">
            Your desktop is clear
          </p>
          <p className="mt-1 text-xs text-slate-200/80">
            Open any app from the dock or Start menu and check back here anytime.
          </p>
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className="desktop-scroll mx-auto grid w-full max-w-5xl grid-cols-1 gap-5 overflow-y-auto pb-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {openList.map((win) => (
            <div key={win.id} className="group relative flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectWindow(win.id);
                }}
                className="relative h-44 w-full text-left transition-transform duration-150 hover:-translate-y-1 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <WindowMiniCard
                  windowId={win.id}
                  title={win.title}
                  files={files}
                  notes={notes}
                  processes={processes}
                  trashItems={trashItems}
                  themePresetLabel={themePresetLabel}
                />
                {win.isMinimized && (
                  <span className="absolute right-2 bottom-2 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                    Minimized
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseWindow(win.id);
                }}
                aria-label={`Close ${win.title} from overview`}
                className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-white/40 bg-slate-900/85 text-white opacity-0 shadow-md transition-all group-hover:opacity-100 hover:bg-rose-600 focus-visible:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>

              <p className="truncate text-center text-xs font-medium text-white drop-shadow-sm">
                {win.title}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
