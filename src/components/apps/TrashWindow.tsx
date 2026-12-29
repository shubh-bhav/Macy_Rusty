import { RotateCcw, Trash2 } from 'lucide-react';
import type { TrashItem } from '../../types/desktop';

interface TrashWindowProps {
  items: TrashItem[];
  onRestoreItem: (id: string) => void;
  onEmptyTrash: () => void;
}

export function TrashWindow({ items, onRestoreItem, onEmptyTrash }: TrashWindowProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-900/8 px-4 py-2.5 dark:border-white/10">
        <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          {items.length} item{items.length === 1 ? '' : 's'} in Trash
        </span>
        <button
          type="button"
          disabled={items.length === 0}
          onClick={onEmptyTrash}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/6 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-rose-500/12 hover:text-rose-600 disabled:opacity-40 dark:bg-white/8 dark:text-slate-200 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Empty Trash
        </button>
      </div>

      <div className="desktop-scroll flex-1 overflow-y-auto p-4">
        {items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Trash is empty
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Deleted preview items appear here until you empty the bin.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/6 dark:divide-white/6">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    From {item.originalLocation} · {item.sizeLabel} · {item.deletedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRestoreItem(item.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-blue-600 transition-colors hover:bg-blue-600/10 dark:text-blue-400"
                >
                  <RotateCcw className="h-3 w-3" />
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
