import { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  FileText,
  Folder,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Music,
  Search,
  Settings2,
} from 'lucide-react';
import type { SampleFile } from '../../types/desktop';

interface ExplorerWindowProps {
  files: SampleFile[];
  selectedFileId: string | null;
  onSelectFile: (id: string | null) => void;
  requestedFolder?: 'All' | SampleFile['folder'];
  requestedFolderTick?: number;
}

const FOLDERS: ('All' | SampleFile['folder'])[] = [
  'All',
  'Desktop',
  'Documents',
  'Downloads',
  'Pictures',
];

export function ExplorerWindow({
  files,
  selectedFileId,
  onSelectFile,
  requestedFolder,
  requestedFolderTick,
}: ExplorerWindowProps) {
  const [activeFolder, setActiveFolder] = useState<'All' | SampleFile['folder']>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [previewFailed, setPreviewFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (requestedFolder) {
      setActiveFolder(requestedFolder);
    }
  }, [requestedFolder, requestedFolderTick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((file) => {
      if (activeFolder !== 'All' && file.folder !== activeFolder) return false;
      if (!q) return true;
      return (
        file.name.toLowerCase().includes(q) ||
        file.kind.toLowerCase().includes(q) ||
        file.folder.toLowerCase().includes(q)
      );
    });
  }, [files, activeFolder, query]);

  const selectedFile =
    files.find((f) => f.id === selectedFileId) ?? filtered[0] ?? null;

  const renderIcon = (kind: SampleFile['kind']) => {
    switch (kind) {
      case 'Folder':
        return <Folder className="h-4 w-4 text-sky-500" />;
      case 'Image':
        return <ImageIcon className="h-4 w-4 text-indigo-500" />;
      case 'Music':
        return <Music className="h-4 w-4 text-emerald-500" />;
      case 'Config':
        return <Settings2 className="h-4 w-4 text-amber-500" />;
      default:
        return <FileText className="h-4 w-4 text-slate-500 dark:text-slate-400" />;
    }
  };

  return (
    <div className="flex h-full min-h-[380px] flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-slate-900/8 p-3 md:w-40 md:flex-col md:border-r md:border-b-0 dark:border-white/10">
        <p className="hidden px-2 pb-1 text-[11px] font-medium text-slate-500 md:block dark:text-slate-400">
          Favorites
        </p>
        {FOLDERS.map((folder) => (
          <button
            key={folder}
            type="button"
            onClick={() => setActiveFolder(folder)}
            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeFolder === folder
                ? 'bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                : 'text-slate-700 hover:bg-slate-900/6 dark:text-slate-300 dark:hover:bg-white/8'
            }`}
          >
            <Folder className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>{folder}</span>
          </button>
        ))}
      </aside>

      {/* Main list & toolbar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 px-3.5 py-2.5 dark:border-white/10">
          <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg bg-slate-900/6 px-2.5 py-1.5 dark:bg-white/8">
            <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files..."
              aria-label="Search files in Fast Explorer"
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-900/6 p-0.5 dark:bg-white/8">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="desktop-scroll flex-1 overflow-y-auto p-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No files match "{query}"
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Choose another folder or clear your filter.
              </p>
            </div>
          ) : viewMode === 'list' ? (
            <div className="divide-y divide-slate-900/6 dark:divide-white/6">
              {filtered.map((file) => {
                const selected = selectedFile?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => onSelectFile(file.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left text-xs transition-colors ${
                      selected
                        ? 'bg-blue-600/12 text-slate-900 dark:bg-blue-500/20 dark:text-slate-50'
                        : 'hover:bg-slate-900/5 dark:hover:bg-white/6'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {renderIcon(file.kind)}
                      <div className="min-w-0">
                        <p className="truncate font-medium">{file.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {file.folder} · {file.modified}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {file.sizeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {filtered.map((file) => {
                const selected = selectedFile?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => onSelectFile(file.id)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-blue-500/50 bg-blue-600/10 dark:bg-blue-500/18'
                        : 'border-slate-900/8 bg-white/40 hover:bg-white/70 dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/8'
                    }`}
                  >
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900/5 dark:bg-white/8">
                      {renderIcon(file.kind)}
                    </div>
                    <p className="w-full truncate text-xs font-medium">{file.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {file.kind} · {file.sizeLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Preview pane */}
      <aside className="hidden w-64 shrink-0 flex-col border-l border-slate-900/8 bg-slate-900/2 p-4 lg:flex dark:border-white/10 dark:bg-white/2">
        <div className="mb-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <Eye className="h-3.5 w-3.5" />
          <span>Quick Preview</span>
        </div>

        {selectedFile ? (
          <div className="space-y-3">
            {selectedFile.imageUrl && !previewFailed[selectedFile.id] ? (
              <div className="overflow-hidden rounded-xl border border-slate-900/10 bg-slate-200 dark:border-white/10 dark:bg-slate-800">
                <img
                  src={selectedFile.imageUrl}
                  alt={selectedFile.name}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setPreviewFailed((prev) => ({ ...prev, [selectedFile.id]: true }))
                  }
                  className="aspect-video w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-24 items-center justify-center rounded-xl border border-slate-900/8 bg-slate-900/4 dark:border-white/10 dark:bg-white/5">
                {renderIcon(selectedFile.kind)}
              </div>
            )}

            <div>
              <h3 className="break-words text-sm font-semibold font-[family-name:var(--font-display)]">
                {selectedFile.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {selectedFile.folder} · {selectedFile.kind} · {selectedFile.sizeLabel}
              </p>
            </div>

            <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedFile.previewText}
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select any file to preview it immediately without opening another app.
          </p>
        )}
      </aside>
    </div>
  );
}
