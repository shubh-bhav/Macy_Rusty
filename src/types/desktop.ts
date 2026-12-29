export type ThemeMode = 'auto' | 'light' | 'dark';
export type WallpaperChoice = 'follow' | 'day' | 'night';
export type ThemePresetId =
  | 'alpine'
  | 'ocean'
  | 'sage'
  | 'sand'
  | 'dusk'
  | 'graphite';

export type WindowId =
  | 'explorer'
  | 'task-manager'
  | 'settings'
  | 'notes'
  | 'rust-guide'
  | 'trash'
  | 'apps';

export interface DockAppDef {
  id: string;
  label: string;
  category: 'WinRust' | 'Everyday' | 'Tools';
  iconName:
    | 'folder'
    | 'search'
    | 'activity'
    | 'file-text'
    | 'settings'
    | 'clipboard'
    | 'book-open'
    | 'trash'
    | 'globe'
    | 'music'
    | 'message-circle'
    | 'calculator'
    | 'image'
    | 'terminal'
    | 'mail'
    | 'calendar'
    | 'palette'
    | 'code'
    | 'grid'
    | 'start';
  colorClass: string;
  action: 'window' | 'search' | 'clipboard' | 'launch-toast' | 'start';
  windowId?: WindowId;
  section: 'main' | 'utility';
  removable?: boolean;
}

export type WindowTransition = 'open' | 'closing' | 'minimizing' | 'restoring';

export interface WindowState {
  id: WindowId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  transition?: WindowTransition;
}

export type HotCornerAction =
  | 'off'
  | 'show-desktop'
  | 'quick-search'
  | 'start-menu'
  | 'all-windows'
  | 'clipboard';

export interface HotCornersConfig {
  topLeft: HotCornerAction;
  topRight: HotCornerAction;
  bottomLeft: HotCornerAction;
  bottomRight: HotCornerAction;
}

export type FolderStackId = 'Downloads' | 'Documents' | 'Pictures';

export type GenieSpeed = 'normal' | 'fast' | 'ultrafast';

export interface DesktopSettings {
  themeMode: ThemeMode;
  themePreset: ThemePresetId;
  wallpaper: WallpaperChoice;
  dockSize: number;
  dockMagnification: number;
  dockAutoHide: boolean;
  showFolderStacks: boolean;
  genieSpeed: GenieSpeed;
  hotCorners: HotCornersConfig;
  classicTaskbar: boolean;
  brightness: number;
  masterVolume: number;
  musicVolume: number;
  browserVolume: number;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  doNotDisturb: boolean;
}

export interface LayoutBackupPayload {
  version: 1;
  savedAt: string;
  settings: DesktopSettings;
  pinnedAppIds: string[];
  notes: NoteItem[];
}

export interface SampleFile {
  id: string;
  name: string;
  folder: 'Desktop' | 'Documents' | 'Downloads' | 'Pictures';
  kind: 'Folder' | 'Document' | 'Image' | 'Music' | 'Config';
  sizeLabel: string;
  modified: string;
  previewText: string;
  imageUrl?: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverUrl: string;
}

export interface AlertItem {
  id: string;
  source: string;
  title: string;
  message: string;
  timeLabel: string;
  code?: string;
  targetWindowId?: WindowId;
  targetFolder?: FolderStackId;
  iconType?: 'shield' | 'mail' | 'folder' | 'notes' | 'settings' | 'bell';
}

export type ClipboardKind = 'text' | 'link';

export interface ClipboardItem {
  id: string;
  content: string;
  kind: ClipboardKind;
  sourceApp: string;
  copiedAt: string;
  pinned: boolean;
}

export interface ProcessItem {
  id: string;
  name: string;
  category: 'Shell' | 'WinRust' | 'App';
  memoryMb: number;
  cpuPercent: number;
  status: string;
  canEnd: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface TrashItem {
  id: string;
  name: string;
  originalLocation: string;
  sizeLabel: string;
  deletedAt: string;
}

export type PillTab = 'music' | 'timer' | 'alert';

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  group: 'Calculator' | 'Apps' | 'Files' | 'Settings';
  actionType: 'copy-math' | 'open-window' | 'open-file' | 'toggle-theme' | 'toggle-classic' | 'open-clipboard';
  targetId?: string;
}
