import { useRef } from 'react';
import {
  BellRing,
  Download,
  History,
  Monitor,
  Moon,
  Save,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import { THEME_PRESETS } from '../../data/seedData';
import type {
  DesktopSettings,
  GenieSpeed,
  HotCornerAction,
  HotCornersConfig,
  ThemeMode,
  WallpaperChoice,
} from '../../types/desktop';

interface SettingsWindowProps {
  settings: DesktopSettings;
  hasLocalSnapshot: boolean;
  snapshotSavedAt: string | null;
  onUpdateSettings: (patch: Partial<DesktopSettings>) => void;
  onResetSettings: () => void;
  onOpenAppsLibrary: () => void;
  onTestGenie: () => void;
  onSendTestNotification: () => void;
  onSaveSnapshot: () => void;
  onRestoreSnapshot: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
}

const HOT_CORNER_OPTIONS: { id: HotCornerAction; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: 'all-windows', label: 'All Open Windows' },
  { id: 'show-desktop', label: 'Show Desktop' },
  { id: 'quick-search', label: 'Quick Search' },
  { id: 'start-menu', label: 'Start Menu' },
  { id: 'clipboard', label: 'Clipboard History' },
];

export function SettingsWindow({
  settings,
  hasLocalSnapshot,
  snapshotSavedAt,
  onUpdateSettings,
  onResetSettings,
  onOpenAppsLibrary,
  onTestGenie,
  onSendTestNotification,
  onSaveSnapshot,
  onRestoreSnapshot,
  onExportBackup,
  onImportBackup,
}: SettingsWindowProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const themeChoices: { id: ThemeMode; label: string; desc: string; icon: typeof Sun }[] = [
    {
      id: 'auto',
      label: 'Auto',
      desc: 'Follow Windows light or dark mode',
      icon: Monitor,
    },
    {
      id: 'light',
      label: 'Light',
      desc: 'Bright frosted morning glass',
      icon: Sun,
    },
    {
      id: 'dark',
      label: 'Dark',
      desc: 'Calm twilight slate glass',
      icon: Moon,
    },
  ];

  const wallpaperChoices: { id: WallpaperChoice; label: string }[] = [
    { id: 'follow', label: 'Match theme automatically' },
    { id: 'day', label: 'Alpine Morning (Day)' },
    { id: 'night', label: 'Twilight Ridge (Night)' },
  ];

  const updateCorner = (corner: keyof HotCornersConfig, action: HotCornerAction) => {
    onUpdateSettings({
      hotCorners: {
        ...settings.hotCorners,
        [corner]: action,
      },
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="space-y-6 p-5">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
          Appearance &amp; Theme
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Your bars and windows adjust frosted glass contrast automatically.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {themeChoices.map(({ id, label, desc, icon: Icon }) => {
            const active = settings.themeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ themeMode: id })}
                aria-pressed={active}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-600/10 text-slate-900 dark:bg-blue-500/20 dark:text-slate-50'
                    : 'border-slate-900/10 bg-white/40 hover:bg-white/75 dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/8'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`} />
                <span className="mt-2 text-xs font-semibold">{label}</span>
                <span className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-900/8 pt-5 dark:border-white/10">
        <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
          Color Themes
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Choose a glass tint and accent color style for your desktop.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {THEME_PRESETS.map((preset) => {
            const active = settings.themePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onUpdateSettings({
                    themePreset: preset.id,
                    ...(preset.suggestedMode ? { themeMode: preset.suggestedMode } : {}),
                  })
                }
                className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-600/10 text-slate-900 dark:bg-blue-500/20 dark:text-slate-50'
                    : 'border-slate-900/10 bg-white/40 hover:bg-white/75 dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/8'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-6 w-6 shrink-0 rounded-full bg-gradient-to-br shadow-sm ring-1 ring-black/10 ${preset.swatch}`}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{preset.label}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-900/8 pt-5 dark:border-white/10">
        <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
          Wallpaper
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {wallpaperChoices.map((wp) => {
            const active = settings.wallpaper === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onUpdateSettings({ wallpaper: wp.id })}
                aria-pressed={active}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900/6 text-slate-700 hover:bg-slate-900/12 dark:bg-white/8 dark:text-slate-300 dark:hover:bg-white/14'
                }`}
              >
                {wp.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 border-t border-slate-900/8 pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
            Floating Dock &amp; Genie Animation
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTestGenie}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-500/25 dark:bg-amber-400/20 dark:text-amber-200 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Test Genie
            </button>
            <button
              type="button"
              onClick={onOpenAppsLibrary}
              className="rounded-lg bg-blue-600/12 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-600/20 dark:bg-blue-500/20 dark:text-blue-200 whitespace-nowrap"
            >
              Add apps to dock
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="dock-size-slider" className="text-slate-700 dark:text-slate-300">
              Icon size
            </label>
            <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {settings.dockSize} px
            </span>
          </div>
          <input
            id="dock-size-slider"
            type="range"
            min={38}
            max={60}
            value={settings.dockSize}
            onChange={(e) => onUpdateSettings({ dockSize: Number(e.target.value) })}
            className="mac-slider w-full"
            style={{
              background: `linear-gradient(to right, #2563eb ${
                ((settings.dockSize - 38) / 22) * 100
              }%, rgba(100,116,139,0.28) ${((settings.dockSize - 38) / 22) * 100}%)`,
            }}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="dock-zoom-slider" className="text-slate-700 dark:text-slate-300">
              Zoom size on hover
            </label>
            <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {Math.round(settings.dockMagnification * 100)}%
            </span>
          </div>
          <input
            id="dock-zoom-slider"
            type="range"
            min={0}
            max={65}
            value={Math.round(settings.dockMagnification * 100)}
            onChange={(e) =>
              onUpdateSettings({ dockMagnification: Number(e.target.value) / 100 })
            }
            className="mac-slider w-full"
            style={{
              background: `linear-gradient(to right, #2563eb ${
                (settings.dockMagnification / 0.65) * 100
              }%, rgba(100,116,139,0.28) ${(settings.dockMagnification / 0.65) * 100}%)`,
            }}
          />
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Genie animation speed
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Hold Shift while clicking Minimize anytime for extra slow motion.
              </p>
            </div>
            <div
              role="group"
              aria-label="Genie animation speed"
              className="flex items-center gap-1 rounded-xl bg-slate-900/6 p-1 dark:bg-white/8"
            >
              {(
                [
                  { id: 'normal', label: 'Normal' },
                  { id: 'fast', label: 'Fast' },
                  { id: 'ultrafast', label: 'Ultra Fast' },
                ] as { id: GenieSpeed; label: string }[]
              ).map((option) => {
                const active = settings.genieSpeed === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateSettings({ genieSpeed: option.id })}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-900/8 bg-slate-900/3 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/4">
          <div>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
              Top island notifications
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Incoming alerts stretch open from the top pill for 5 seconds and let you open apps straight from there.
            </p>
          </div>
          <button
            type="button"
            onClick={onSendTestNotification}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/12 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-600/20 dark:bg-blue-500/20 dark:text-blue-200 whitespace-nowrap"
          >
            <BellRing className="h-3.5 w-3.5" />
            Send Test Notification
          </button>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
              Show folder stacks on dock
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Pins Downloads, Documents, and Pictures so clicking fans out recent files.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.showFolderStacks}
            onChange={(e) => onUpdateSettings({ showFolderStacks: e.target.checked })}
            className="h-4 w-4 accent-blue-600"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
              Auto-hide dock
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Slides away until you touch the bottom edge. Also hides automatically when any window is maximized.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.dockAutoHide}
            onChange={(e) => onUpdateSettings({ dockAutoHide: e.target.checked })}
            className="h-4 w-4 accent-blue-600"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
              Restore classic Windows taskbar
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Preview the safe one-click switch back to the standard Windows 10 bar.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.classicTaskbar}
            onChange={(e) => onUpdateSettings({ classicTaskbar: e.target.checked })}
            className="h-4 w-4 accent-blue-600"
          />
        </label>
      </div>

      {/* Hot Corners */}
      <div className="space-y-3 border-t border-slate-900/8 pt-5 dark:border-white/10">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
            Hot Corners
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Rest your mouse in any corner of the screen for a split second to run a quick action.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-900/10 bg-slate-900/4 p-3.5 sm:grid-cols-2 dark:border-white/10 dark:bg-white/4">
          {(
            [
              { key: 'topLeft', label: 'Top-left corner' },
              { key: 'topRight', label: 'Top-right corner' },
              { key: 'bottomLeft', label: 'Bottom-left corner' },
              { key: 'bottomRight', label: 'Bottom-right corner' },
            ] as const
          ).map(({ key, label }) => (
            <label key={key} className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {label}
              </span>
              <select
                value={settings.hotCorners[key]}
                onChange={(e) => updateCorner(key, e.target.value as HotCornerAction)}
                className="rounded-lg border border-slate-900/12 bg-white/85 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/15 dark:bg-slate-800/90 dark:text-slate-100"
              >
                {HOT_CORNER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      {/* Layout Backup */}
      <div className="space-y-3 border-t border-slate-900/8 pt-5 dark:border-white/10">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold">
            Layout Backup
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Save your theme, pinned dock apps, hot corners, and notes — either right here or as a backup file on your computer.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSaveSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            Save Snapshot
          </button>
          <button
            type="button"
            disabled={!hasLocalSnapshot}
            onClick={onRestoreSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/8 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-900/14 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/16 whitespace-nowrap"
          >
            <History className="h-3.5 w-3.5" />
            Restore Snapshot
          </button>
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/8 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-900/14 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/16 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/8 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-900/14 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/16 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {snapshotSavedAt && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Last saved snapshot: {snapshotSavedAt}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-slate-900/8 pt-4 dark:border-white/10">
        <button
          type="button"
          onClick={onResetSettings}
          className="rounded-lg bg-slate-900/6 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-900/12 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/14"
        >
          Reset defaults
        </button>
      </div>
    </div>
  );
}
