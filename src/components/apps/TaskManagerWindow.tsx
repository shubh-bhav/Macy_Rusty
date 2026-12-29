import { useState } from 'react';
import { RefreshCw, Search, XCircle } from 'lucide-react';
import type { ProcessItem } from '../../types/desktop';

interface TaskManagerWindowProps {
  processes: ProcessItem[];
  onEndProcess: (id: string) => void;
  onRestoreProcesses: () => void;
}

export function TaskManagerWindow({
  processes,
  onEndProcess,
  onRestoreProcesses,
}: TaskManagerWindowProps) {
  const [query, setQuery] = useState('');

  const filtered = processes.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const shellTotalMb = processes
    .filter((p) => p.category !== 'App')
    .reduce((sum, p) => sum + p.memoryMb, 0);

  const totalMb = processes.reduce((sum, p) => sum + p.memoryMb, 0);

  return (
    <div className="flex h-full flex-col">
      {/* Calm summary strip (plain-English numbers) */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-900/8 p-4 sm:grid-cols-3 dark:border-white/10">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Desktop shell memory (sample estimate)
          </p>
          <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {shellTotalMb} MB
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            All preview apps total
          </p>
          <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {totalMb} MB
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Desktop stability
          </p>
          <p className="mt-0.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            No Explorer restarts
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 px-4 py-2.5 dark:border-white/10">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg bg-slate-900/6 px-2.5 py-1.5 dark:bg-white/8">
          <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter running items..."
            aria-label="Filter running apps"
            className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
        </div>
        <button
          type="button"
          onClick={onRestoreProcesses}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/6 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-900/12 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/14 whitespace-nowrap"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset list
        </button>
      </div>

      {/* Table */}
      <div className="desktop-scroll flex-1 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-slate-100/90 text-[11px] font-medium text-slate-500 backdrop-blur-sm dark:bg-slate-900/90 dark:text-slate-400">
            <tr>
              <th className="px-4 py-2.5 font-medium">Name</th>
              <th className="px-3 py-2.5 font-medium">Type</th>
              <th className="px-3 py-2.5 text-right font-medium">Memory</th>
              <th className="hidden px-3 py-2.5 text-right font-medium sm:table-cell">CPU</th>
              <th className="px-4 py-2.5 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/6 dark:divide-white/6">
            {filtered.map((proc) => (
              <tr
                key={proc.id}
                className="transition-colors hover:bg-slate-900/4 dark:hover:bg-white/5"
              >
                <td className="px-4 py-2.5">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {proc.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {proc.status}
                  </p>
                </td>
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                  {proc.category}
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                  {proc.memoryMb} MB
                </td>
                <td className="hidden px-3 py-2.5 text-right font-mono tabular-nums text-slate-600 sm:table-cell dark:text-slate-400">
                  {proc.cpuPercent.toFixed(1)}%
                </td>
                <td className="px-4 py-2.5 text-right">
                  {proc.canEnd ? (
                    <button
                      type="button"
                      onClick={() => onEndProcess(proc.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Close
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      Protected
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
