import {
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Music,
  Settings,
} from 'lucide-react';
import type { FolderStackId, SampleFile } from '../types/desktop';

interface FolderStackPopoverProps {
  folder: FolderStackId;
  files: SampleFile[];
  anchorLeft: number;
  onClose: () => void;
  onOpenFile: (fileId: string) => void;
  onOpenFolderInExplorer: (folder: FolderStackId) => void;
}

export function FolderStackPopover({
  folder,
  files,
  anchorLeft,
  onClose,
  onOpenFile,
  onOpenFolderInExplorer,
}: FolderStackPopoverProps) {
  const folderFiles = files.filter((f) => f.folder === folder);
  const clampedLeft = Math.max(
    140,
    Math.min(
      typeof window !== 'undefined' ? window.innerWidth - 150 : anchorLeft,
      anchorLeft
    )
  );

  const renderIcon = (file: SampleFile) => {
    if (file.imageUrl) {
      return (
        <img
          src={file.imageUrl}
          alt={file.name}
          className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15"
        />
      );
    }
    switch (file.kind) {
      case 'Music':
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <Music className="h-4 w-4" />
          </span>
        );
      case 'Config':
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-500/15 text-slate-600 dark:text-slate-300">
            <Settings className="h-4 w-4" />
          </span>
        );
      case 'Image':
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300">
            <ImageIcon className="h-4 w-4" />
          </span>
        );
      default:
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-300">
            <FileText className="h-4 w-4" />
          </span>
        );
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-label={`${folder} stack`}
        style={{ left: clampedLeft }}
        className="fixed bottom-[96px] z-50 flex w-[258px] -translate-x-1/2 flex-col-reverse items-stretch gap-2"
      >
        {/* Base action button */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenFolderInExplorer(folder);
          }}
          style={{ animationDelay: '0ms' }}
          className="glass-popover animate-stack-fan flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold text-slate-900 transition-transform hover:scale-[1.02] dark:text-slate-100"
        >
          <span className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Open {folder}
          </span>
          <span className="font-mono text-[10px] font-normal text-slate-500 dark:text-slate-400">
            {folderFiles.length}
          </span>
        </button>

        {/* Curved macOS fan items arching gently above the dock icon */}
        {folderFiles.map((file, idx) => {
          const arcOffset = Math.round(Math.pow(idx + 1, 1.35) * 4);
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => {
                onClose();
                onOpenFile(file.id);
              }}
              style={{
                animationDelay: `${(idx + 1) * 40}ms`,
                marginLeft: `${Math.min(18, arcOffset)}px`,
                marginRight: `${Math.max(-18, -arcOffset)}px`,
              }}
              className="glass-popover animate-stack-fan flex items-center gap-2.5 rounded-2xl p-2 text-left transition-transform hover:scale-[1.03]"
            >
              {renderIcon(file)}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                  {file.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {file.sizeLabel} · {file.modified}
                </p>
              </div>
            </button>
          );
        })}

        {folderFiles.length === 0 && (
          <div className="glass-popover animate-stack-fan rounded-2xl px-3.5 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
            No files in {folder} yet
          </div>
        )}
      </div>
    </>
  );
}
