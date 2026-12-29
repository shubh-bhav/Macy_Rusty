import {
  Bluetooth,
  Monitor,
  Moon,
  Sun,
  SunMedium,
  Volume2,
  Wifi,
} from 'lucide-react';
import { THEME_PRESETS } from '../data/seedData';
import type { DesktopSettings, ThemeMode } from '../types/desktop';

interface ControlCenterProps {
  settings: DesktopSettings;
  onUpdateSettings: (patch: Partial<DesktopSettings>) => void;
  onClose: () => void;
  onToggleClassicTaskbar: () => void;
}

export function ControlCenter({
  settings,
  onUpdateSettings,
  onClose,
  onToggleClassicTaskbar,
}: ControlCenterProps) {
  const themeOptions: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
    { id: 'auto', label: 'Auto', icon: Monitor },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
  ];

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        role="dialog"
        aria-label="Control Center"
        className="glass-popover animate-overlay-in fixed top-11 right-3 z-50 w-[min(328px,calc(100vw-24px))] rounded-2xl p-4 text-slate-900 dark:text-slate-100"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold">
            Quick Settings
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Windows 10 Companion
          </span>
        </div>

        {/* Connectivity toggles */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ wifiEnabled: !settings.wifiEnabled })}
            aria-pressed={settings.wifiEnabled}
            className={`flex flex-col items-start gap-1.5 rounded-xl p-2.5 text-left transition-colors ${
              settings.wifiEnabled
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900/6 text-slate-700 hover:bg-slate-900/10 dark:bg-white/7 dark:text-slate-300 dark:hover:bg-white/12'
            }`}
          >
            <Wifi className="h-4 w-4" />
            <span className="text-xs font-medium">Wi-Fi</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ bluetoothEnabled: !settings.bluetoothEnabled })
            }
            aria-pressed={settings.bluetoothEnabled}
            className={`flex flex-col items-start gap-1.5 rounded-xl p-2.5 text-left transition-colors ${
              settings.bluetoothEnabled
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900/6 text-slate-700 hover:bg-slate-900/10 dark:bg-white/7 dark:text-slate-300 dark:hover:bg-white/12'
            }`}
          >
            <Bluetooth className="h-4 w-4" />
            <span className="text-xs font-medium">Bluetooth</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ doNotDisturb: !settings.doNotDisturb })
            }
            aria-pressed={settings.doNotDisturb}
            className={`flex flex-col items-start gap-1.5 rounded-xl p-2.5 text-left transition-colors ${
              settings.doNotDisturb
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900/6 text-slate-700 hover:bg-slate-900/10 dark:bg-white/7 dark:text-slate-300 dark:hover:bg-white/12'
            }`}
          >
            <Moon className="h-4 w-4" />
            <span className="text-xs font-medium">Quiet</span>
          </button>
        </div>

        {/* Theme switcher */}
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            Appearance
          </p>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900/6 p-1 dark:bg-white/8">
            {themeOptions.map(({ id, label, icon: Icon }) => {
              const active = settings.themeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateSettings({ themeMode: id })}
                  aria-pressed={active}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600/30 dark:text-blue-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-1.5">
            {THEME_PRESETS.map((preset) => {
              const active = settings.themePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  aria-label={`Use ${preset.label} theme`}
                  aria-pressed={active}
                  onClick={() =>
                    onUpdateSettings({
                      themePreset: preset.id,
                      ...(preset.suggestedMode ? { themeMode: preset.suggestedMode } : {}),
                    })
                  }
                  className={`h-6 w-6 rounded-full bg-gradient-to-br transition-transform hover:scale-110 ${preset.swatch} ${
                    active
                      ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-slate-900'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Display & Volume sliders */}
        <div className="mt-4 space-y-3 border-t border-slate-900/8 pt-3.5 dark:border-white/10">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <SunMedium className="h-3.5 w-3.5" />
                Display brightness
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {settings.brightness}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Display brightness"
              min={55}
              max={100}
              value={settings.brightness}
              onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
              className="mac-slider w-full"
              style={{
                background: `linear-gradient(to right, #2563eb ${
                  ((settings.brightness - 55) / 45) * 100
                }%, rgba(100,116,139,0.28) ${((settings.brightness - 55) / 45) * 100}%)`,
              }}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <Volume2 className="h-3.5 w-3.5" />
                Main volume
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {settings.masterVolume}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Main volume"
              min={0}
              max={100}
              value={settings.masterVolume}
              onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) })}
              className="mac-slider w-full"
              style={{
                background: `linear-gradient(to right, #2563eb ${settings.masterVolume}%, rgba(100,116,139,0.28) ${settings.masterVolume}%)`,
              }}
            />
          </div>

          {/* Per-app mixer inspired by smooth-desktop */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Music</span>
                <span className="font-mono tabular-nums">{settings.musicVolume}%</span>
              </div>
              <input
                type="range"
                aria-label="Music app volume"
                min={0}
                max={100}
                value={settings.musicVolume}
                onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
                className="mac-slider w-full"
                style={{
                  background: `linear-gradient(to right, #2563eb ${settings.musicVolume}%, rgba(100,116,139,0.28) ${settings.musicVolume}%)`,
                }}
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Browser</span>
                <span className="font-mono tabular-nums">{settings.browserVolume}%</span>
              </div>
              <input
                type="range"
                aria-label="Browser app volume"
                min={0}
                max={100}
                value={settings.browserVolume}
                onChange={(e) => onUpdateSettings({ browserVolume: Number(e.target.value) })}
                className="mac-slider w-full"
                style={{
                  background: `linear-gradient(to right, #2563eb ${settings.browserVolume}%, rgba(100,116,139,0.28) ${settings.browserVolume}%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Safe Exit preview */}
        <div className="mt-4 border-t border-slate-900/8 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              onClose();
              onToggleClassicTaskbar();
            }}
            className="w-full rounded-xl bg-slate-900/6 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-900/12 dark:bg-white/8 dark:text-slate-100 dark:hover:bg-white/14"
          >
            {settings.classicTaskbar ? 'Return to macOS layout' : 'Restore classic Windows taskbar'}
          </button>
        </div>
      </section>
    </>
  );
}
