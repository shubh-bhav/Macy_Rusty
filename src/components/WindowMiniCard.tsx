import {
  Activity,
  BookOpen,
  FileText,
  Folder,
  Image as ImageIcon,
  LayoutGrid,
  Music,
  Settings,
  Trash2,
} from 'lucide-react';
import type {
  NoteItem,
  ProcessItem,
  SampleFile,
  TrashItem,
  WindowId,
} from '../types/desktop';

interface WindowMiniCardProps {
  windowId: WindowId;
  title: string;
  files: SampleFile[];
  notes: NoteItem[];
  processes: ProcessItem[];
  trashItems: TrashItem[];
  themePresetLabel?: string;
  compact?: boolean;
  solid?: boolean;
}

export function WindowMiniCard({
  windowId,
  title,
  files,
  notes,
  processes,
  trashItems,
  themePresetLabel = 'Alpine Glass',
  compact = false,
  solid = false,
}: WindowMiniCardProps) {
  const renderBody = () => {
    switch (windowId) {
      case 'explorer':
        return (
          <div className="flex h-full gap-2 p-2">
            <div className="hidden w-1/4 flex-col gap-1 rounded-lg bg-slate-900/5 p-1.5 sm:flex dark:bg-white/6">
              {['All', 'Desktop', 'Docs', 'Media'].map((label, idx) => (
                <div
                  key={label}
                  className={`flex items-center gap-1 rounded px-1 py-0.5 text-[8px] font-medium ${
                    idx === 0
                      ? 'bg-blue-600/18 text-blue-700 dark:text-blue-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Folder className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-1 flex-col gap-1 overflow-hidden">
              {files.slice(0, compact ? 4 : 6).map((file, idx) => (
                <div
                  key={file.id}
                  className={`flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-[9px] ${
                    idx === 0
                      ? 'bg-blue-600/15 text-slate-900 dark:text-slate-50'
                      : 'bg-slate-900/4 text-slate-700 dark:bg-white/5 dark:text-slate-300'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    {file.kind === 'Image' ? (
                      <ImageIcon className="h-2.5 w-2.5 shrink-0 text-sky-500" />
                    ) : file.kind === 'Music' ? (
                      <Music className="h-2.5 w-2.5 shrink-0 text-emerald-500" />
                    ) : file.kind === 'Folder' ? (
                      <Folder className="h-2.5 w-2.5 shrink-0 text-blue-500" />
                    ) : (
                      <FileText className="h-2.5 w-2.5 shrink-0 text-slate-400" />
                    )}
                    <span className="truncate font-medium">{file.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[8px] text-slate-400">
                    {file.sizeLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'task-manager':
        return (
          <div className="flex h-full flex-col gap-2 p-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-lg bg-emerald-500/12 p-1.5">
                <p className="text-[8px] text-emerald-700 dark:text-emerald-300">Overlay RAM</p>
                <p className="text-[11px] font-semibold tabular-nums text-emerald-800 dark:text-emerald-100">
                  18 MB
                </p>
              </div>
              <div className="rounded-lg bg-blue-500/12 p-1.5">
                <p className="text-[8px] text-blue-700 dark:text-blue-300">WinRust</p>
                <p className="text-[11px] font-semibold tabular-nums text-blue-800 dark:text-blue-100">
                  23 MB
                </p>
              </div>
              <div className="rounded-lg bg-slate-500/12 p-1.5">
                <p className="text-[8px] text-slate-600 dark:text-slate-300">Apps</p>
                <p className="text-[11px] font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                  {processes.length}
                </p>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-1 overflow-hidden">
              {processes.slice(0, compact ? 3 : 5).map((proc) => (
                <div
                  key={proc.id}
                  className="flex items-center justify-between gap-2 rounded-md bg-slate-900/4 px-2 py-1 text-[9px] dark:bg-white/5"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Activity className="h-2.5 w-2.5 shrink-0 text-emerald-500" />
                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                      {proc.name}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[8px] tabular-nums text-slate-500 dark:text-slate-400">
                    {proc.memoryMb} MB
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="flex h-full flex-col gap-2.5 p-3">
            <div className="flex items-center gap-2">
              <Settings className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-[10px] font-semibold text-slate-800 dark:text-slate-100">
                {themePresetLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                'from-sky-400 to-blue-600',
                'from-cyan-400 to-sky-700',
                'from-emerald-400 to-teal-700',
                'from-amber-300 to-orange-600',
                'from-indigo-400 to-violet-700',
                'from-slate-500 to-slate-800',
              ].map((cls, i) => (
                <div
                  key={i}
                  className={`h-6 rounded-md bg-gradient-to-br opacity-90 shadow-sm ${cls}`}
                />
              ))}
            </div>
            <div className="space-y-1.5 pt-0.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                <div className="h-full w-3/5 rounded-full bg-blue-500" />
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                <div className="h-full w-4/5 rounded-full bg-blue-500/80" />
              </div>
            </div>
          </div>
        );

      case 'notes': {
        const firstNote = notes[0];
        return (
          <div className="flex h-full gap-2 p-2.5">
            <div className="flex w-1/3 flex-col gap-1 border-r border-slate-900/8 pr-2 dark:border-white/10">
              {notes.slice(0, 3).map((note, idx) => (
                <div
                  key={note.id}
                  className={`truncate rounded px-1.5 py-1 text-[9px] font-medium ${
                    idx === 0
                      ? 'bg-amber-400/25 text-amber-950 dark:bg-amber-400/20 dark:text-amber-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {note.title || 'Untitled'}
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <p className="truncate text-[10px] font-semibold text-slate-900 dark:text-slate-100">
                {firstNote?.title ?? 'Empty note'}
              </p>
              <p className="mt-1 line-clamp-4 text-[8.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                {firstNote?.body || 'Start writing notes here...'}
              </p>
            </div>
          </div>
        );
      }

      case 'rust-guide':
        return (
          <div className="flex h-full flex-col gap-1.5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-orange-700 dark:text-orange-300">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Windows 10 Rust Plan</span>
            </div>
            {[
              '01 · Frosted glass on Windows 10',
              '02 · Top bar & dynamic pill',
              '03 · Zoom dock & genie warp',
              '04 · Safe exit taskbar backup',
            ].map((line) => (
              <div
                key={line}
                className="rounded-md bg-orange-500/8 px-2 py-1 text-[8.5px] font-medium text-slate-700 dark:bg-orange-400/10 dark:text-slate-200"
              >
                {line}
              </div>
            ))}
          </div>
        );

      case 'trash':
        return (
          <div className="flex h-full flex-col gap-1.5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 dark:text-slate-200">
              <Trash2 className="h-3.5 w-3.5" />
              <span>{trashItems.length} item(s)</span>
            </div>
            {trashItems.length === 0 ? (
              <p className="pt-4 text-center text-[9px] text-slate-400">Trash is empty</p>
            ) : (
              trashItems.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-md bg-slate-900/4 px-2 py-1 text-[9px] dark:bg-white/5"
                >
                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {item.name}
                  </span>
                  <span className="shrink-0 font-mono text-[8px] text-slate-400">
                    {item.sizeLabel}
                  </span>
                </div>
              ))
            )}
          </div>
        );

      case 'apps':
        return (
          <div className="flex h-full flex-col gap-2 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Drag apps to dock</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                'from-sky-400 to-blue-600',
                'from-emerald-400 to-teal-600',
                'from-rose-400 to-pink-600',
                'from-amber-300 to-amber-500',
                'from-indigo-400 to-violet-600',
                'from-orange-400 to-red-500',
                'from-cyan-400 to-sky-600',
                'from-slate-500 to-slate-700',
              ].map((cls, i) => (
                <div
                  key={i}
                  className={`aspect-square rounded-lg bg-gradient-to-br shadow-sm ${cls}`}
                />
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-900/12 text-slate-900 dark:border-white/15 dark:text-slate-100 ${
        solid
          ? 'bg-white/96 dark:bg-slate-900/96'
          : 'glass-surface'
      }`}
    >
      <div className="flex h-5 shrink-0 items-center gap-1 border-b border-slate-900/8 px-2 dark:border-white/10">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <span className="ml-1 truncate text-[8.5px] font-semibold text-slate-600 dark:text-slate-300">
          {title}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{renderBody()}</div>
    </div>
  );
}
