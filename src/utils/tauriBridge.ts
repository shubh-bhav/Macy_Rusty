import type { DesktopSettings } from '../types/desktop';

interface TauriGlobal {
  core: {
    invoke: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  };
  event: {
    emit: (event: string, payload?: unknown) => Promise<void>;
    listen: <T = unknown>(
      event: string,
      handler: (event: { payload: T }) => void
    ) => Promise<() => void>;
  };
}

function getTauri(): TauriGlobal | null {
  if (typeof window === 'undefined') return null;
  const candidate = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__;
  return candidate && candidate.core && typeof candidate.core.invoke === 'function'
    ? candidate
    : null;
}

export function getTauriShellMode(): 'topbar' | 'dock' | null {
  if (typeof window === 'undefined') return null;
  const mode = new URLSearchParams(window.location.search).get('mode');
  if (mode === 'topbar' || mode === 'dock') return mode;
  return null;
}

export function isTauriAvailable(): boolean {
  return getTauri() !== null;
}

export async function tauriGetSystemDarkMode(): Promise<boolean> {
  const t = getTauri();
  if (!t) return false;
  try {
    return await t.core.invoke<boolean>('get_system_dark_mode');
  } catch {
    return false;
  }
}

export async function tauriGetStartupEnabled(): Promise<boolean> {
  const t = getTauri();
  if (!t) return false;
  try {
    return await t.core.invoke<boolean>('get_startup_enabled');
  } catch {
    return false;
  }
}

export async function tauriSetStartupEnabled(enabled: boolean): Promise<boolean> {
  const t = getTauri();
  if (!t) return false;
  try {
    return await t.core.invoke<boolean>('set_startup_enabled', { enabled });
  } catch {
    return false;
  }
}

export async function tauriLaunchApp(target: string): Promise<void> {
  const t = getTauri();
  if (!t) return;
  try {
    await t.core.invoke('launch_windows_app', { target });
  } catch {
    // Ignore launch failures in preview
  }
}

export async function tauriReadClipboard(): Promise<string | null> {
  const t = getTauri();
  if (!t) return null;
  try {
    return await t.core.invoke<string | null>('read_clipboard');
  } catch {
    return null;
  }
}

export async function tauriWriteClipboard(text: string): Promise<boolean> {
  const t = getTauri();
  if (!t) return false;
  try {
    return await t.core.invoke<boolean>('write_clipboard', { text });
  } catch {
    return false;
  }
}

export async function tauriResizeWindow(
  label: 'topbar' | 'dock',
  heightPx: number
): Promise<void> {
  const t = getTauri();
  if (!t) return;
  try {
    await t.core.invoke('resize_shell_window', { label, heightPx });
  } catch {
    // Ignore resize failures outside Tauri
  }
}

export async function tauriQuitApp(): Promise<void> {
  const t = getTauri();
  if (!t) return;
  try {
    await t.core.invoke('quit_app');
  } catch {
    window.close();
  }
}

export async function tauriEmit(event: string, payload?: unknown): Promise<void> {
  const t = getTauri();
  if (!t) return;
  try {
    await t.event.emit(event, payload);
  } catch {
    // Ignore emit failures
  }
}

export async function tauriListen<T>(
  event: string,
  handler: (payload: T) => void
): Promise<() => void> {
  const t = getTauri();
  if (!t) return () => {};
  try {
    return await t.event.listen<T>(event, (ev) => handler(ev.payload));
  } catch {
    return () => {};
  }
}

export const TAURI_SHARED_SETTINGS_KEY = 'macrust_settings_v1';

export function emitSettingsUpdate(settings: DesktopSettings) {
  void tauriEmit('macrust:settings', settings);
}

export function emitOpenTopAction(action: 'search' | 'clipboard' | 'settings' | 'alert-test') {
  void tauriEmit('macrust:action', action);
}
