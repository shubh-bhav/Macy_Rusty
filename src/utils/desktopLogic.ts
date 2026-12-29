import type {
  ClipboardItem,
  ClipboardKind,
  DesktopSettings,
  GenieSpeed,
  HotCornerAction,
  LayoutBackupPayload,
  NoteItem,
  SampleFile,
  SearchResultItem,
} from '../types/desktop';

/**
 * Safely evaluates simple arithmetic expressions like "45 * 12", "(10 + 5) / 3", or "240 + 18%".
 * Returns null if the input is not a valid safe arithmetic expression.
 */
export function evaluateQuickMath(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Reject anything that isn't digits, spaces, decimal points, parentheses, or basic math operators
  if (!/^[0-9+\-*/().%\s]+$/.test(trimmed)) {
    return null;
  }

  // Require at least one operator so plain numbers don't trigger calculator
  if (!/[+\-*/%]/.test(trimmed)) {
    return null;
  }

  // Avoid trailing incomplete operators
  if (/[+\-*/(]$/.test(trimmed)) {
    return null;
  }

  try {
    // Tokenize safely (no eval / new Function)
    const normalized = trimmed.replace(/\s+/g, '');
    const tokens = tokenizeMath(normalized);
    if (!tokens || tokens.length === 0) return null;

    let pos = 0;

    function peek(): string | undefined {
      return tokens![pos];
    }

    function consume(): string {
      return tokens![pos++];
    }

    function parseExpression(): number {
      let left = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parseFactor();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        const op = consume();
        const right = parseFactor();
        if (op === '*') left *= right;
        else if (op === '/') {
          if (right === 0) return NaN;
          left /= right;
        } else {
          left = (left * right) / 100;
        }
      }
      return left;
    }

    function parseFactor(): number {
      const token = peek();
      if (!token) return NaN;
      if (token === '+') {
        consume();
        return parseFactor();
      }
      if (token === '-') {
        consume();
        return -parseFactor();
      }
      if (token === '(') {
        consume();
        const val = parseExpression();
        if (peek() !== ')') return NaN;
        consume();
        return val;
      }
      consume();
      const num = Number(token);
      return Number.isFinite(num) ? num : NaN;
    }

    const result = parseExpression();
    if (pos !== tokens.length || !Number.isFinite(result)) {
      return null;
    }

    const rounded = Math.round(result * 10000) / 10000;
    return rounded.toLocaleString('en-US', { maximumFractionDigits: 4 });
  } catch {
    return null;
  }
}

function tokenizeMath(expr: string): string[] | null {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dots = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') dots++;
        if (dots > 1) return null;
        numStr += expr[i];
        i++;
      }
      tokens.push(numStr);
    } else if ('+-*/()%'.includes(ch)) {
      tokens.push(ch);
      i++;
    } else {
      return null;
    }
  }
  return tokens;
}

/**
 * Formats seconds as MM:SS for clocks, tracks, and countdown timers.
 */
export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Computes macOS-style dock icon magnification scale given pointer distance in pixels.
 */
export function computeDockScale(
  distancePx: number | null,
  maxBoost: number,
  radiusPx = 128
): number {
  if (distancePx === null || maxBoost <= 0) return 1;
  const abs = Math.abs(distancePx);
  if (abs >= radiusPx) return 1;
  const ratio = Math.cos((abs / radiusPx) * (Math.PI / 2));
  return Number((1 + maxBoost * ratio * ratio).toFixed(3));
}

/**
 * Detects whether a clipboard entry looks like a web link or plain text.
 */
export function detectClipboardKind(text: string): ClipboardKind {
  const trimmed = text.trim();
  return /^https?:\/\/\S+/i.test(trimmed) ? 'link' : 'text';
}

/**
 * Filters and sorts clipboard history with pinned entries first.
 */
export function filterClipboardItems(
  items: ClipboardItem[],
  query: string,
  filter: 'all' | 'text' | 'link' | 'pinned'
): ClipboardItem[] {
  const q = query.trim().toLowerCase();
  return items
    .filter((item) => {
      if (filter === 'pinned' && !item.pinned) return false;
      if (filter === 'text' && item.kind !== 'text') return false;
      if (filter === 'link' && item.kind !== 'link') return false;
      if (!q) return true;
      return (
        item.content.toLowerCase().includes(q) ||
        item.sourceApp.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

/**
 * Builds unified Quick Search results across calculator, apps, sample files, and quick settings.
 */
export function buildSearchResults(
  query: string,
  files: SampleFile[]
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  const results: SearchResultItem[] = [];

  const mathResult = evaluateQuickMath(query);
  if (mathResult !== null) {
    results.push({
      id: 'calc-result',
      title: `= ${mathResult}`,
      subtitle: `${query.trim()} · Press Enter to copy answer`,
      group: 'Calculator',
      actionType: 'copy-math',
      targetId: mathResult,
    });
  }

  const apps: SearchResultItem[] = [
    {
      id: 'app-explorer',
      title: 'Fast Explorer',
      subtitle: 'WinRust file browser with Spacebar preview',
      group: 'Apps',
      actionType: 'open-window',
      targetId: 'explorer',
    },
    {
      id: 'app-task-manager',
      title: 'Task Manager',
      subtitle: 'Running apps and memory saved vs Windows',
      group: 'Apps',
      actionType: 'open-window',
      targetId: 'task-manager',
    },
    {
      id: 'app-notes',
      title: 'Notes',
      subtitle: 'Quick scratchpad saved automatically',
      group: 'Apps',
      actionType: 'open-window',
      targetId: 'notes',
    },
    {
      id: 'app-settings',
      title: 'Appearance & Dock Settings',
      subtitle: 'Theme, wallpaper, dock zoom, and safety mode',
      group: 'Apps',
      actionType: 'open-window',
      targetId: 'settings',
    },
    {
      id: 'app-rust-guide',
      title: 'Rust Build Guide',
      subtitle: 'Plain-English plan for your Windows 10 Rust app',
      group: 'Apps',
      actionType: 'open-window',
      targetId: 'rust-guide',
    },
    {
      id: 'app-clipboard',
      title: 'Clipboard History',
      subtitle: 'Search, pin, and reuse recent copied items',
      group: 'Apps',
      actionType: 'open-clipboard',
    },
    {
      id: 'app-trash',
      title: 'Trash',
      subtitle: 'Restore or remove deleted files',
      group: 'Apps',
      actionType: 'open-window',
      targetId: 'trash',
    },
  ];

  const settingsActions: SearchResultItem[] = [
    {
      id: 'setting-theme-light',
      title: 'Switch to Light Mode',
      subtitle: 'Daylight frosted glass and alpine lake wallpaper',
      group: 'Settings',
      actionType: 'toggle-theme',
      targetId: 'light',
    },
    {
      id: 'setting-theme-dark',
      title: 'Switch to Dark Mode',
      subtitle: 'Sleek dark glass and twilight ridge wallpaper',
      group: 'Settings',
      actionType: 'toggle-theme',
      targetId: 'dark',
    },
    {
      id: 'setting-theme-auto',
      title: 'Use Automatic System Theme',
      subtitle: 'Match Windows light or dark mode automatically',
      group: 'Settings',
      actionType: 'toggle-theme',
      targetId: 'auto',
    },
    {
      id: 'setting-classic-mode',
      title: 'Toggle Classic Windows Taskbar',
      subtitle: 'Switch safely between macOS dock and Windows bar',
      group: 'Settings',
      actionType: 'toggle-classic',
    },
  ];

  const fileItems: SearchResultItem[] = files.map((file) => ({
    id: `file-${file.id}`,
    title: file.name,
    subtitle: `${file.folder} · ${file.kind} · ${file.sizeLabel}`,
    group: 'Files',
    actionType: 'open-file',
    targetId: file.id,
  }));

  const matchesQuery = (item: SearchResultItem) => {
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q)
    );
  };

  if (!q) {
    results.push(...apps.slice(0, 5), ...settingsActions.slice(0, 2));
    return results;
  }

  results.push(
    ...apps.filter(matchesQuery),
    ...fileItems.filter(matchesQuery),
    ...settingsActions.filter(matchesQuery)
  );

  return results;
}

/**
 * Adds an app ID to the pinned dock list without duplicates.
 * Optionally inserts before a specific target index when dragging onto a slot.
 */
export function addAppToDock(
  currentIds: string[],
  appId: string,
  insertIndex?: number
): string[] {
  if (currentIds.includes(appId)) {
    if (insertIndex === undefined) return currentIds;
    return reorderDockItems(currentIds, appId, insertIndex);
  }
  const next = [...currentIds];
  if (insertIndex !== undefined && insertIndex >= 0 && insertIndex <= next.length) {
    next.splice(insertIndex, 0, appId);
  } else {
    next.push(appId);
  }
  return next;
}

/**
 * Removes an app ID from the pinned dock list.
 */
export function removeAppFromDock(currentIds: string[], appId: string): string[] {
  return currentIds.filter((id) => id !== appId);
}

/**
 * Moves an existing dock app ID to a new target index cleanly.
 */
export function reorderDockItems(
  currentIds: string[],
  draggedId: string,
  targetIndex: number
): string[] {
  const fromIndex = currentIds.indexOf(draggedId);
  if (fromIndex === -1) return currentIds;
  const boundedTarget = Math.max(0, Math.min(currentIds.length - 1, targetIndex));
  if (fromIndex === boundedTarget) return currentIds;
  const next = [...currentIds];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(boundedTarget, 0, moved);
  return next;
}

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GenieSliceTransform {
  translateX: number;
  translateY: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

function genieEdgePoint(
  edgeFrac: number,
  clampedP: number,
  winRect: RectBox,
  targetRect: RectBox
): { x: number; y: number; widthScale: number } {
  // Bottom edge (edgeFrac = 1) enters the dock first; top edge (edgeFrac = 0) trails smoothly.
  const startDelay = (1 - edgeFrac) * 0.28;
  const span = 0.72;
  const localP = Math.max(0, Math.min(1, (clampedP - startDelay) / span));

  // Silky smoothstep descent
  const smoothT = localP * localP * (3 - 2 * localP);
  // Subtle S-curve horizontal path toward target dock icon center
  const curveX = 0.5 - 0.5 * Math.cos(Math.pow(localP, 0.85) * Math.PI);

  const winCenterX = winRect.left + winRect.width / 2;
  const targetCenterX = targetRect.left + targetRect.width / 2;
  const deltaX = targetCenterX - winCenterX;

  const startY = winRect.top + edgeFrac * winRect.height;
  // Preserve subtle stacked order inside target icon so edges never cross
  const endY = targetRect.top + edgeFrac * targetRect.height;
  const y = startY + (endY - startY) * smoothT;

  const targetWidthRatio = Math.max(0.06, targetRect.width / Math.max(1, winRect.width));
  // Hourglass funnel pinch: bottom narrows earlier than top
  const pinchBias = Math.pow(smoothT, 1.0 - edgeFrac * 0.36);
  const widthScale = 1 - (1 - targetWidthRatio) * Math.min(1, pinchBias * 1.04);

  return {
    x: deltaX * curveX,
    y,
    widthScale: Math.max(0.06, widthScale),
  };
}

/**
 * Computes a mathematically contiguous GPU transform for each horizontal band of the macOS Genie warp.
 * Neighboring slices share exact top/bottom edge coordinates so the window flows as one solid curved sheet.
 */
export function computeGenieSliceTransform(
  sliceIndex: number,
  totalSlices: number,
  progress: number,
  winRect: RectBox,
  targetRect: RectBox
): GenieSliceTransform {
  const safeTotal = Math.max(1, totalSlices);
  const clampedP = Math.max(0, Math.min(1, progress));
  const topFrac = sliceIndex / safeTotal;
  const botFrac = (sliceIndex + 1) / safeTotal;
  const midFrac = (sliceIndex + 0.5) / safeTotal;

  const topPt = genieEdgePoint(topFrac, clampedP, winRect, targetRect);
  const botPt = genieEdgePoint(botFrac, clampedP, winRect, targetRect);
  const midPt = genieEdgePoint(midFrac, clampedP, winRect, targetRect);

  const originalSliceH = winRect.height / safeTotal;
  const targetSliceH = Math.max(1, botPt.y - topPt.y);
  // Add tiny overlap headroom (+2.2px) to prevent subpixel hairline seams between bands
  const scaleY = (targetSliceH + 2.2) / Math.max(1, originalSliceH);

  const originalMidY = winRect.top + midFrac * winRect.height;
  const targetMidY = (topPt.y + botPt.y) / 2;

  const opacity =
    clampedP < 0.80 ? 1 : Math.max(0, 1 - (clampedP - 0.80) / 0.20);

  return {
    translateX: Number(midPt.x.toFixed(2)),
    translateY: Number((targetMidY - originalMidY).toFixed(2)),
    scaleX: Number(midPt.widthScale.toFixed(4)),
    scaleY: Number(scaleY.toFixed(4)),
    opacity: Number(opacity.toFixed(3)),
  };
}

/**
 * Smart auto-hide rule: hide the dock when auto-hide is enabled OR when a visible window is maximized.
 */
export function computeShouldAutoHideDock(
  dockAutoHide: boolean,
  hasMaximizedWindow: boolean
): boolean {
  return Boolean(dockAutoHide || hasMaximizedWindow);
}

const VALID_HOT_CORNER_ACTIONS: HotCornerAction[] = [
  'off',
  'show-desktop',
  'quick-search',
  'start-menu',
  'all-windows',
  'clipboard',
];

/**
 * Creates a clean JSON layout backup string containing settings, pinned dock apps, and notes.
 */
export function serializeLayoutBackup(
  settings: DesktopSettings,
  pinnedAppIds: string[],
  notes: NoteItem[]
): string {
  const payload: LayoutBackupPayload = {
    version: 1,
    savedAt: new Date().toISOString(),
    settings,
    pinnedAppIds,
    notes,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Safely validates an imported layout backup JSON string against defaults.
 */
export function validateLayoutBackup(
  rawJson: string,
  defaultSettings: DesktopSettings,
  allowedAppIds: Set<string>
): LayoutBackupPayload | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<LayoutBackupPayload>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.settings || typeof parsed.settings !== 'object') return null;
    if (!Array.isArray(parsed.pinnedAppIds)) return null;

    const s = parsed.settings as Partial<DesktopSettings>;
    const pickCorner = (val: unknown, fallback: HotCornerAction): HotCornerAction =>
      typeof val === 'string' && VALID_HOT_CORNER_ACTIONS.includes(val as HotCornerAction)
        ? (val as HotCornerAction)
        : fallback;

    const mergedSettings: DesktopSettings = {
      ...defaultSettings,
      themeMode:
        s.themeMode === 'auto' || s.themeMode === 'light' || s.themeMode === 'dark'
          ? s.themeMode
          : defaultSettings.themeMode,
      themePreset:
        s.themePreset === 'alpine' ||
        s.themePreset === 'ocean' ||
        s.themePreset === 'sage' ||
        s.themePreset === 'sand' ||
        s.themePreset === 'dusk' ||
        s.themePreset === 'graphite'
          ? s.themePreset
          : defaultSettings.themePreset,
      wallpaper:
        s.wallpaper === 'follow' || s.wallpaper === 'day' || s.wallpaper === 'night'
          ? s.wallpaper
          : defaultSettings.wallpaper,
      dockSize:
        typeof s.dockSize === 'number'
          ? Math.max(38, Math.min(60, Math.round(s.dockSize)))
          : defaultSettings.dockSize,
      dockMagnification:
        typeof s.dockMagnification === 'number'
          ? Math.max(0, Math.min(0.65, Number(s.dockMagnification.toFixed(2))))
          : defaultSettings.dockMagnification,
      dockAutoHide:
        typeof s.dockAutoHide === 'boolean' ? s.dockAutoHide : defaultSettings.dockAutoHide,
      showFolderStacks:
        typeof s.showFolderStacks === 'boolean'
          ? s.showFolderStacks
          : defaultSettings.showFolderStacks,
      genieSpeed:
        s.genieSpeed === 'normal' ||
        s.genieSpeed === 'fast' ||
        s.genieSpeed === 'ultrafast'
          ? s.genieSpeed
          : defaultSettings.genieSpeed,
      hotCorners: {
        topLeft: pickCorner(s.hotCorners?.topLeft, defaultSettings.hotCorners.topLeft),
        topRight: pickCorner(s.hotCorners?.topRight, defaultSettings.hotCorners.topRight),
        bottomLeft: pickCorner(s.hotCorners?.bottomLeft, defaultSettings.hotCorners.bottomLeft),
        bottomRight: pickCorner(s.hotCorners?.bottomRight, defaultSettings.hotCorners.bottomRight),
      },
      classicTaskbar:
        typeof s.classicTaskbar === 'boolean'
          ? s.classicTaskbar
          : defaultSettings.classicTaskbar,
      brightness:
        typeof s.brightness === 'number'
          ? Math.max(40, Math.min(100, Math.round(s.brightness)))
          : defaultSettings.brightness,
      masterVolume:
        typeof s.masterVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(s.masterVolume)))
          : defaultSettings.masterVolume,
      musicVolume:
        typeof s.musicVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(s.musicVolume)))
          : defaultSettings.musicVolume,
      browserVolume:
        typeof s.browserVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(s.browserVolume)))
          : defaultSettings.browserVolume,
      wifiEnabled:
        typeof s.wifiEnabled === 'boolean' ? s.wifiEnabled : defaultSettings.wifiEnabled,
      bluetoothEnabled:
        typeof s.bluetoothEnabled === 'boolean'
          ? s.bluetoothEnabled
          : defaultSettings.bluetoothEnabled,
      doNotDisturb:
        typeof s.doNotDisturb === 'boolean' ? s.doNotDisturb : defaultSettings.doNotDisturb,
    };

    const filteredApps = parsed.pinnedAppIds.filter(
      (id): id is string => typeof id === 'string' && allowedAppIds.has(id)
    );
    const uniqueApps = Array.from(new Set(filteredApps));
    const pinnedAppIds =
      uniqueApps[0] === 'start'
        ? uniqueApps
        : ['start', ...uniqueApps.filter((id) => id !== 'start')];

    const notes: NoteItem[] = Array.isArray(parsed.notes)
      ? parsed.notes
          .filter(
            (n): n is NoteItem =>
              Boolean(n) &&
              typeof n.id === 'string' &&
              typeof n.title === 'string' &&
              typeof n.body === 'string'
          )
          .map((n) => ({
            id: n.id,
            title: n.title,
            body: n.body,
            updatedAt: typeof n.updatedAt === 'string' ? n.updatedAt : 'Restored',
          }))
      : [];

    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      settings: mergedSettings,
      pinnedAppIds,
      notes,
    };
  } catch {
    return null;
  }
}

/**
 * Maps the user's selected genie speed preset to animation duration in milliseconds.
 * Holding Shift always plays an extra slow-motion showcase sweep.
 */
export function getGenieDurationMs(speed: GenieSpeed, shiftSlowMo = false): number {
  if (shiftSlowMo) return 1350;
  switch (speed) {
    case 'ultrafast':
      return 200;
    case 'fast':
      return 360;
    case 'normal':
    default:
      return 640;
  }
}
