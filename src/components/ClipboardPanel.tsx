import { useMemo, useState } from 'react';
import {
  Copy,
  Link2,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { ClipboardItem } from '../types/desktop';
import { filterClipboardItems } from '../utils/desktopLogic';

interface ClipboardPanelProps {
  items: ClipboardItem[];
  onClose: () => void;
  onCopy: (item: ClipboardItem) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onClearUnpinned: () => void;
  onAddClip: (content: string) => void;
  onRestoreSamples: () => void;
}

export function ClipboardPanel({
  items,
  onClose,
  onCopy,
  onTogglePin,
  onDelete,
  onClearUnpinned,
  onAddClip,
  onRestoreSamples,
}: ClipboardPanelProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'text' | 'link' | 'pinned'>('all');
  const [draft, setDraft] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const visibleItems = useMemo(
    () => filterClipboardItems(items, query, filter),
    [items, query, filter]
  );

  const unpinnedCount = items.filter((i) => !i.pinned).length;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddClip(trimmed);
    setDraft('');
    setShowAdd(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-slate-950/15 px-3 pt-11 pb-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-label="Clipboard History"
        className="glass-popover animate-overlay-in flex max-h-[calc(100vh-76px)] w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl text-slate-900 dark:text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-900/8 px-4 py-3 dark:border-white/10">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold">
              Clipboard History
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {items.length} saved · stored locally on device
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              aria-label="Add new clipboard item"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close clipboard history"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional add form */}
        {showAdd && (
          <form
            onSubmit={handleSubmit}
            className="border-b border-slate-900/8 bg-slate-900/3 px-4 py-3 dark:border-white/10 dark:bg-white/4"
          >
            <label htmlFor="new-clip-input" className="sr-only">
              Paste or type text to save
            </label>
            <textarea
              id="new-clip-input"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Paste a link or snippet to test clipboard history..."
              className="w-full resize-none rounded-lg border border-slate-900/12 bg-white/85 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-100"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAdd(false);
                  setDraft('');
                }}
                className="rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-900/6 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!draft.trim()}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-45"
              >
                Save clip
              </button>
            </div>
          </form>
        )}

        {/* Search & filter tabs */}
        <div className="space-y-2.5 border-b border-slate-900/8 px-4 py-3 dark:border-white/10">
          <div className="flex items-center gap-2 rounded-lg bg-slate-900/6 px-2.5 py-1.5 dark:bg-white/8">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter copied text..."
              aria-label="Filter clipboard history"
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
          </div>

          <div
            role="tablist"
            aria-label="Clipboard filters"
            className="flex items-center gap-1 rounded-lg bg-slate-900/6 p-1 dark:bg-white/8"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'text', label: 'Text' },
                { id: 'link', label: 'Links' },
                { id: 'pinned', label: 'Pinned' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`flex-1 rounded-md py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Entries */}
        <div className="desktop-scroll flex-1 overflow-y-auto p-3 space-y-2">
          {visibleItems.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No clipboard items here
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {items.length === 0
                  ? 'Add a snippet above or restore the sample items.'
                  : 'Try switching filters or clearing your search text.'}
              </p>
              {items.length === 0 && (
                <button
                  type="button"
                  onClick={onRestoreSamples}
                  className="mt-3 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Restore sample clips
                </button>
              )}
            </div>
          ) : (
            visibleItems.map((item) => (
              <article
                key={item.id}
                className="group rounded-xl border border-slate-900/8 bg-white/55 p-3 transition-colors hover:bg-white/85 dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/8"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 flex-1 break-words text-xs leading-relaxed text-slate-900 dark:text-slate-100">
                    {item.kind === 'link' && (
                      <Link2 className="mr-1.5 inline h-3 w-3 text-blue-600 dark:text-blue-400" />
                    )}
                    {item.content}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.sourceApp} · {item.copiedAt}
                    {item.pinned ? ' · Pinned' : ''}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onCopy(item)}
                      aria-label={`Copy "${item.content.slice(0, 24)}"`}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-blue-600 transition-colors hover:bg-blue-600/10 dark:text-blue-400 dark:hover:bg-blue-500/15"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePin(item.id)}
                      aria-label={item.pinned ? 'Unpin item' : 'Pin item'}
                      className={`rounded-md p-1 transition-colors hover:bg-slate-900/8 dark:hover:bg-white/10 ${
                        item.pinned
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      {item.pinned ? (
                        <PinOff className="h-3.5 w-3.5" />
                      ) : (
                        <Pin className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label="Delete clipboard entry"
                      className="rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-900/8 px-4 py-2.5 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span>Shortcut: Ctrl + Shift + V</span>
          <button
            type="button"
            disabled={unpinnedCount === 0}
            onClick={onClearUnpinned}
            className="font-medium text-slate-600 transition-colors hover:text-rose-600 disabled:opacity-40 dark:text-slate-300 dark:hover:text-rose-400"
          >
            Clear unpinned ({unpinnedCount})
          </button>
        </div>
      </section>
    </div>
  );
}
