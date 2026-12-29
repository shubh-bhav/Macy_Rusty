import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppWindow,
  Calculator,
  CornerDownLeft,
  FileText,
  Search,
  Settings,
  X,
} from 'lucide-react';
import type { SampleFile, SearchResultItem } from '../types/desktop';
import { buildSearchResults } from '../utils/desktopLogic';

interface QuickSearchProps {
  files: SampleFile[];
  onClose: () => void;
  onExecute: (item: SearchResultItem) => void;
}

export function QuickSearch({ files, onClose, onExecute }: QuickSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => buildSearchResults(query, files), [query, files]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0
      );
      return;
    }
    if (event.key === 'Enter' && results[selectedIndex]) {
      event.preventDefault();
      onExecute(results[selectedIndex]);
    }
  };

  const renderGroupIcon = (group: SearchResultItem['group']) => {
    switch (group) {
      case 'Calculator':
        return <Calculator className="h-4 w-4" />;
      case 'Files':
        return <FileText className="h-4 w-4" />;
      case 'Settings':
        return <Settings className="h-4 w-4" />;
      default:
        return <AppWindow className="h-4 w-4" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/25 px-4 pt-[14vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Quick Search"
        onKeyDown={handleKeyDown}
        className="glass-popover animate-overlay-in w-full max-w-xl overflow-hidden rounded-2xl text-slate-900 dark:text-slate-100"
      >
        <div className="flex items-center gap-3 border-b border-slate-900/8 px-4 py-3.5 dark:border-white/10">
          <Search className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, files, settings, or type math like 45 * 12..."
            aria-label="Quick search input"
            className="w-full bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-50 dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-900/8 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="desktop-scroll max-h-[340px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No matches for "{query}"
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try searching "Explorer", "Settings", "Dark", or type math like "120 * 4".
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-0.5">
              {results.map((item, idx) => {
                const active = idx === selectedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => onExecute(item)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-900 hover:bg-slate-900/6 dark:text-slate-100 dark:hover:bg-white/8'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            active
                              ? 'bg-white/20 text-white'
                              : item.group === 'Calculator'
                              ? 'bg-blue-600/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300'
                              : 'bg-slate-900/6 text-slate-600 dark:bg-white/8 dark:text-slate-300'
                          }`}
                        >
                          {renderGroupIcon(item.group)}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              item.group === 'Calculator' ? 'font-mono tabular-nums' : ''
                            }`}
                          >
                            {item.title}
                          </p>
                          <p
                            className={`truncate text-xs ${
                              active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex items-center gap-1.5 text-[11px] shrink-0 ${
                          active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        <span>{item.group}</span>
                        {active && <CornerDownLeft className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-900/8 px-4 py-2 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span>Use arrows to move · Enter to open · Esc to close</span>
          <span className="font-mono tabular-nums">Alt + Space</span>
        </div>
      </div>
    </div>
  );
}
