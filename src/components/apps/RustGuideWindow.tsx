import { Download } from 'lucide-react';
import { RUST_GUIDE_CHAPTERS } from '../../data/seedData';

interface RustGuideWindowProps {
  onTryClassicMode: () => void;
  onDownloadRustApp: () => void;
}

export function RustGuideWindow({
  onTryClassicMode,
  onDownloadRustApp,
}: RustGuideWindowProps) {
  return (
    <div className="space-y-5 p-5">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">
          How this becomes your Windows 10 Rust app
        </h3>
        <p className="mt-1.5 max-w-[65ch] text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          This preview lets you test the layout and daily feel safely in your browser first.
          When you are ready to run it directly on your Windows 10 laptop alongside WinRust,
          download the starter package below.
        </p>
      </div>

      {/* Prominent one-click Windows 10 Rust Starter Download Card */}
      <div className="rounded-xl border border-blue-500/25 bg-blue-600/8 p-4 dark:border-blue-400/25 dark:bg-blue-500/12">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              MacRust Desk v0.1 — Windows 10 Rust Starter
            </p>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Includes the top menu bar, centered dynamic island with animated notifications,
              floating zoom dock, Start menu, Quick Search with calculator, live Clipboard
              History, Notes, and Settings. Runs beside WinRust without touching explorer.exe.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadRustApp}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download Windows App (.zip)
          </button>
        </div>

        <ol className="mt-3 grid gap-2 border-t border-blue-500/15 pt-3 text-[11.5px] text-slate-700 sm:grid-cols-3 dark:border-blue-400/20 dark:text-slate-300">
          <li>
            <span className="font-semibold text-slate-900 dark:text-white">1. Unzip</span>{' '}
            the downloaded folder anywhere on your PC.
          </li>
          <li>
            <span className="font-semibold text-slate-900 dark:text-white">2. Double-click</span>{' '}
            RUN-MACRUST.bat to build &amp; launch it safely.
          </li>
          <li>
            <span className="font-semibold text-slate-900 dark:text-white">3. Click Exit</span>{' '}
            on the top bar anytime to close it cleanly.
          </li>
        </ol>
      </div>

      <div className="divide-y divide-slate-900/8 border-t border-slate-900/8 dark:divide-white/10 dark:border-white/10">
        {RUST_GUIDE_CHAPTERS.map((chapter) => (
          <article key={chapter.number} className="py-4">
            <h4 className="font-[family-name:var(--font-display)] text-sm font-semibold text-slate-900 dark:text-slate-100">
              {chapter.number}. {chapter.title}
            </h4>
            <p className="mt-1.5 max-w-[65ch] text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {chapter.summary}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {chapter.detail}
            </p>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-900/8 bg-slate-900/4 p-3.5 dark:border-white/10 dark:bg-white/5">
        <div>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Want to test the safety fallback right now?
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            See how the classic Windows 10 taskbar comes back with one click.
          </p>
        </div>
        <button
          type="button"
          onClick={onTryClassicMode}
          className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
        >
          Preview classic taskbar
        </button>
      </div>
    </div>
  );
}
