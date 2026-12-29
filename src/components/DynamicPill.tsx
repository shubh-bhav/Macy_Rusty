import { useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BellRing,
  Check,
  Copy,
  Disc3,
  Folder,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  SkipBack,
  SkipForward,
  StickyNote,
  Timer,
  X,
} from 'lucide-react';
import type { AlertItem, PillTab, Track } from '../types/desktop';
import { formatDuration } from '../utils/desktopLogic';

interface DynamicPillProps {
  expanded: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
  activeTab: PillTab;
  onTabChange: (tab: PillTab) => void;
  track: Track;
  isPlaying: boolean;
  trackProgress: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeekTrack: (sec: number) => void;
  timerRemaining: number;
  timerTotal: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSelectTimerPreset: (minutes: number) => void;
  alerts: AlertItem[];
  incomingAlert: AlertItem | null;
  onOpenAlertTarget: (alert: AlertItem) => void;
  onDismissAlert: (id: string) => void;
  onDismissIncomingAlert: () => void;
  onPauseIncomingTimer: (paused: boolean) => void;
  onSendTestNotification: () => void;
  onCopyCode: (code: string) => void;
}

export function DynamicPill({
  expanded,
  onToggleExpand,
  onClose,
  activeTab,
  onTabChange,
  track,
  isPlaying,
  trackProgress,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeekTrack,
  timerRemaining,
  timerTotal,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  onSelectTimerPreset,
  alerts,
  incomingAlert,
  onOpenAlertTarget,
  onDismissAlert,
  onDismissIncomingAlert,
  onPauseIncomingTimer,
  onSendTestNotification,
  onCopyCode,
}: DynamicPillProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bannerHovered, setBannerHovered] = useState(false);

  const progressPercent =
    track.durationSec > 0 ? Math.min(100, (trackProgress / track.durationSec) * 100) : 0;

  const timerProgressPercent =
    timerTotal > 0 ? Math.min(100, ((timerTotal - timerRemaining) / timerTotal) * 100) : 0;

  const topAlert = alerts[0];

  const handleCopy = (alert: AlertItem) => {
    if (!alert.code) return;
    onCopyCode(alert.code);
    setCopiedId(alert.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const renderAlertIcon = (iconType: AlertItem['iconType']) => {
    switch (iconType) {
      case 'folder':
        return (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-sm">
            <Folder className="h-4 w-4" />
          </span>
        );
      case 'mail':
        return (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-indigo-400 to-blue-700 text-white shadow-sm">
            <Mail className="h-4 w-4" />
          </span>
        );
      case 'shield':
        return (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-emerald-400 to-teal-700 text-white shadow-sm">
            <ShieldCheck className="h-4 w-4" />
          </span>
        );
      case 'notes':
        return (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-slate-900 shadow-sm">
            <StickyNote className="h-4 w-4" />
          </span>
        );
      case 'settings':
        return (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-slate-500 to-slate-700 text-white shadow-sm">
            <Settings className="h-4 w-4" />
          </span>
        );
      default:
        return (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-blue-500 to-indigo-600 text-white shadow-sm">
            <BellRing className="h-4 w-4" />
          </span>
        );
    }
  };

  return (
    <div className="relative flex justify-center">
      {/* Compact resting pill inside top menu bar */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        aria-label={
          expanded
            ? 'Collapse dynamic top pill'
            : `Expand dynamic top pill: ${
                activeTab === 'timer' && timerRunning
                  ? `Timer ${formatDuration(timerRemaining)}`
                  : isPlaying
                  ? `Playing ${track.title}`
                  : `${track.title} and timer`
              }`
        }
        className={`flex h-7 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
          expanded
            ? 'border-blue-500/40 bg-blue-600/12 text-slate-900 dark:text-slate-100'
            : 'border-slate-900/10 bg-slate-900/88 text-white hover:bg-slate-900 dark:border-white/15 dark:bg-black/80 dark:hover:bg-black'
        }`}
      >
        {incomingAlert && !expanded ? (
          <>
            <BellRing className="h-3.5 w-3.5 shrink-0 text-blue-400" />
            <span className="max-w-[140px] truncate">{incomingAlert.source}</span>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
          </>
        ) : activeTab === 'timer' && timerRunning ? (
          <>
            <Timer className="h-3.5 w-3.5 shrink-0 text-blue-400" />
            <span className="font-mono tabular-nums">{formatDuration(timerRemaining)}</span>
            <span className="hidden sm:inline opacity-65">· Focus</span>
          </>
        ) : activeTab === 'alert' && topAlert ? (
          <>
            <Bell className="h-3.5 w-3.5 shrink-0 text-blue-400" />
            <span className="max-w-[140px] truncate">{topAlert.source}</span>
          </>
        ) : (
          <>
            <span className="relative flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-700">
              {!imgFailed ? (
                <img
                  src={track.coverUrl}
                  alt={track.album}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Disc3 className="h-3 w-3 text-slate-300" />
              )}
            </span>
            <span className="max-w-[92px] truncate sm:max-w-[130px]">{track.title}</span>
            {isPlaying && (
              <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                <span className="w-[2px] h-2.5 rounded-full bg-blue-400" />
                <span className="w-[2px] h-3 rounded-full bg-blue-400" />
                <span className="w-[2px] h-1.5 rounded-full bg-blue-400" />
              </span>
            )}
            {alerts.length > 0 && !isPlaying && (
              <span
                aria-label={`${alerts.length} notifications`}
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400"
              />
            )}
          </>
        )}
      </button>

      {/* Live animated Windows notification emerging from the top island */}
      {incomingAlert && !expanded && (
        <div
          key={incomingAlert.id}
          role="status"
          aria-live="polite"
          data-island-notification="true"
          onMouseEnter={() => {
            setBannerHovered(true);
            onPauseIncomingTimer(true);
          }}
          onMouseLeave={() => {
            setBannerHovered(false);
            onPauseIncomingTimer(false);
          }}
          className="animate-island-alert absolute top-9 left-1/2 z-50 w-[min(368px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-900/12 bg-white/96 text-slate-900 shadow-[0_18px_42px_-10px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/96 dark:text-slate-100 dark:shadow-[0_22px_50px_-10px_rgba(0,0,0,0.6)]"
        >
          <div className="flex items-start gap-3 p-3">
            {renderAlertIcon(incomingAlert.iconType)}

            <button
              type="button"
              onClick={() => onOpenAlertTarget(incomingAlert)}
              className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {incomingAlert.source}
                </span>
                <span>·</span>
                <span>now</span>
              </div>
              <p className="mt-0.5 truncate text-xs font-semibold text-slate-900 dark:text-slate-50">
                {incomingAlert.title}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                {incomingAlert.message}
              </p>
            </button>

            <button
              type="button"
              onClick={onDismissIncomingAlert}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-900/8 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-900/8 bg-slate-900/3 px-3 py-2 dark:border-white/10 dark:bg-white/4">
            <span className="text-[10.5px] text-slate-500 dark:text-slate-400">
              {incomingAlert.code
                ? `Code: ${incomingAlert.code}`
                : 'Click to open in desktop'}
            </span>
            <button
              type="button"
              onClick={() => onOpenAlertTarget(incomingAlert)}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              {incomingAlert.code ? (
                <>
                  <Copy className="h-3 w-3" />
                  Copy code
                </>
              ) : (
                <>
                  Open
                  <ArrowUpRight className="h-3 w-3" />
                </>
              )}
            </button>
          </div>

          {/* Subtle 5-second countdown line showing when pill tucks back in */}
          <div className="h-[2px] w-full bg-slate-900/5 dark:bg-white/6">
            <div
              className="animate-island-timer h-full w-full bg-blue-500/80"
              style={{ animationPlayState: bannerHovered ? 'paused' : 'running' }}
            />
          </div>
        </div>
      )}

      {/* Expanded floating pill drawer */}
      {expanded && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={onClose}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Dynamic top pill controls"
            className="glass-popover animate-overlay-in absolute top-9 left-1/2 z-50 w-[min(360px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl p-4 text-slate-900 dark:text-slate-100"
          >
          {/* Header tabs + close */}
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Pill sections"
              className="flex items-center gap-1 rounded-lg bg-slate-900/6 p-1 dark:bg-white/8"
            >
              {(
                [
                  { id: 'music', label: 'Music' },
                  { id: 'timer', label: 'Timer' },
                  { id: 'alert', label: 'Alerts' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={activeTab === tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-500 ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dynamic pill"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {activeTab === 'music' && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-gradient-to-br from-slate-200 to-slate-400 dark:border-white/10 dark:from-slate-700 dark:to-slate-900">
                  {!imgFailed ? (
                    <img
                      src={track.coverUrl}
                      alt={`${track.album} cover art`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Disc3 className="h-6 w-6 text-slate-600 dark:text-slate-300" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-sm font-[family-name:var(--font-display)]">
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                    {track.artist} · {track.album}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <input
                  type="range"
                  aria-label="Playback position"
                  min={0}
                  max={track.durationSec}
                  value={trackProgress}
                  onChange={(e) => onSeekTrack(Number(e.target.value))}
                  className="mac-slider w-full"
                  style={{
                    background: `linear-gradient(to right, #2563eb ${progressPercent}%, rgba(100,116,139,0.28) ${progressPercent}%)`,
                  }}
                />
                <div className="flex justify-between font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  <span>{formatDuration(trackProgress)}</span>
                  <span>{formatDuration(track.durationSec)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 pt-0.5">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Previous track"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause music' : 'Play music'}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white transition-transform duration-150 hover:bg-blue-700 active:scale-95"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Next track"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'timer' && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
                  {formatDuration(timerRemaining)}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {timerRunning ? 'Counting down quietly in top bar' : timerRemaining === 0 ? 'Time is up' : 'Ready when you are'}
                </p>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/12">
                <div
                  className="h-full rounded-full bg-blue-600 transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${timerProgressPercent / 100})` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[5, 15, 25].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onSelectTimerPreset(mins)}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      timerTotal === mins * 60
                        ? 'bg-blue-600/15 text-blue-700 dark:bg-blue-500/25 dark:text-blue-300'
                        : 'bg-slate-900/5 text-slate-700 hover:bg-slate-900/10 dark:bg-white/6 dark:text-slate-300 dark:hover:bg-white/12'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {timerRunning ? 'Pause timer' : 'Start timer'}
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  aria-label="Reset timer"
                  className="inline-flex h-8 w-9 items-center justify-center rounded-lg bg-slate-900/6 text-slate-700 transition-colors hover:bg-slate-900/12 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/14"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'alert' && (
            <div className="space-y-2.5">
              {alerts.length === 0 ? (
                <div className="py-4 text-center">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    All caught up
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Incoming Windows messages and sign-in codes will pop in here.
                  </p>
                </div>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-xl border border-slate-900/8 bg-slate-900/4 p-3 dark:border-white/10 dark:bg-white/5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        {renderAlertIcon(alert.iconType)}
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {alert.source} · {alert.timeLabel}
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                            {alert.title}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismissAlert(alert.id)}
                        aria-label={`Dismiss ${alert.title}`}
                        className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-900/8 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {alert.message}
                    </p>
                    {alert.code ? (
                      <div className="mt-2.5 flex items-center justify-between rounded-lg bg-white/75 px-3 py-1.5 dark:bg-slate-900/60">
                        <span className="font-mono text-sm font-semibold tracking-wider tabular-nums text-slate-900 dark:text-slate-50">
                          {alert.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(alert)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-600/10 dark:text-blue-400 dark:hover:bg-blue-500/15"
                        >
                          {copiedId === alert.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy code
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      alert.targetWindowId && (
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onOpenAlertTarget(alert)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600/12 px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-600/20 dark:bg-blue-500/20 dark:text-blue-200"
                          >
                            Open
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                      )
                    )}
                  </div>
                ))
              )}

              <button
                type="button"
                onClick={onSendTestNotification}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-900/10 bg-white/55 px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-white/85 dark:border-white/10 dark:bg-white/6 dark:text-slate-100 dark:hover:bg-white/12"
              >
                <BellRing className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                Send Test Notification
              </button>
            </div>
          )}
          </div>
        </>
      )}
    </div>
  );
}
