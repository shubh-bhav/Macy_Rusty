import type {
  AlertItem,
  ClipboardItem,
  DockAppDef,
  NoteItem,
  ProcessItem,
  SampleFile,
  ThemePresetId,
  Track,
  TrashItem,
} from '../types/desktop';

export const WALLPAPER_DAY_URL = '/src/assets/images/wallpaper_day_1798559134902.jpg';
export const WALLPAPER_NIGHT_URL = '/src/assets/images/wallpaper_night_1798559137036.jpg';
export const ALBUM_ART_URL = '/src/assets/images/album_art_horizon_1798559137408.jpg';

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Quiet Horizon',
    artist: 'Nordic Coast Trio',
    album: 'Morning Glass',
    durationSec: 214,
    coverUrl: ALBUM_ART_URL,
  },
  {
    id: 'track-2',
    title: 'Blue Hour Drift',
    artist: 'Elena Maris',
    album: 'Still Water Sessions',
    durationSec: 189,
    coverUrl: ALBUM_ART_URL,
  },
  {
    id: 'track-3',
    title: 'Paper Planes at Dusk',
    artist: 'Samir Patel',
    album: 'Open Window',
    durationSec: 242,
    coverUrl: ALBUM_ART_URL,
  },
];

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alert-1',
    source: 'Security Code',
    title: 'One-time sign-in code',
    message: 'Your code is ready to copy straight from the top pill.',
    timeLabel: 'Just now',
    code: '482 917',
    iconType: 'shield',
  },
  {
    id: 'alert-2',
    source: 'WinRust Guard',
    title: 'Classic taskbar backup ready',
    message: 'If you ever exit the overlay, your Windows 10 taskbar returns instantly.',
    timeLabel: '4m ago',
    targetWindowId: 'rust-guide',
    iconType: 'settings',
  },
];

export const SAMPLE_TEST_NOTIFICATIONS: Omit<AlertItem, 'id' | 'timeLabel'>[] = [
  {
    source: 'Fast Explorer',
    title: 'Download finished',
    message: 'Smooth Desktop Notes.txt is saved in Downloads.',
    targetWindowId: 'explorer',
    targetFolder: 'Downloads',
    iconType: 'folder',
  },
  {
    source: 'Mail',
    title: 'New message received',
    message: 'Your Windows 10 layout checklist is ready to review.',
    targetWindowId: 'notes',
    iconType: 'mail',
  },
  {
    source: 'Security Code',
    title: 'One-time verification code',
    message: 'Tap to copy your sign-in code right from the island.',
    code: '739 401',
    iconType: 'shield',
  },
  {
    source: 'WinRust Guard',
    title: 'Desktop running smoothly',
    message: 'Everything is responsive with low memory usage.',
    targetWindowId: 'task-manager',
    iconType: 'settings',
  },
];

export const INITIAL_FILES: SampleFile[] = [
  {
    id: 'file-1',
    name: 'Windows 10 Mac Layout Plan.txt',
    folder: 'Documents',
    kind: 'Document',
    sizeLabel: '8 KB',
    modified: 'Today, 09:42',
    previewText:
      'Goal: Keep WinRust fast and crash-free while adding a calm macOS-style top bar, dynamic pill, floating zoom dock, Spotlight search, and clipboard history.\n\nEverything stays reversible with a single Safe Exit switch.',
  },
  {
    id: 'file-2',
    name: 'Alpine Morning.jpg',
    folder: 'Pictures',
    kind: 'Image',
    sizeLabel: '2.4 MB',
    modified: 'Today, 08:15',
    previewText: 'Light mode desktop wallpaper. Automatically shown during daylight or Light theme.',
    imageUrl: WALLPAPER_DAY_URL,
  },
  {
    id: 'file-3',
    name: 'Twilight Ridge.jpg',
    folder: 'Pictures',
    kind: 'Image',
    sizeLabel: '2.1 MB',
    modified: 'Yesterday, 21:10',
    previewText: 'Dark mode desktop wallpaper. Crossfades smoothly when Windows switches to Dark theme.',
    imageUrl: WALLPAPER_NIGHT_URL,
  },
  {
    id: 'file-4',
    name: 'winrust-dock-config.toml',
    folder: 'Documents',
    kind: 'Config',
    sizeLabel: '3 KB',
    modified: 'Today, 10:04',
    previewText:
      'theme = "auto"\nicon_size = 48\nzoom_strength = 0.45\nauto_hide = false\nrestore_taskbar_on_exit = true\nshow_top_pill = true',
  },
  {
    id: 'file-5',
    name: 'Quiet Horizon.flac',
    folder: 'Downloads',
    kind: 'Music',
    sizeLabel: '24.8 MB',
    modified: 'Dec 27, 2026',
    previewText: 'Sample audio track loaded into the dynamic top pill player. Press Space to close preview.',
    imageUrl: ALBUM_ART_URL,
  },
  {
    id: 'file-6',
    name: 'Home Backup Folder',
    folder: 'Desktop',
    kind: 'Folder',
    sizeLabel: '14 items',
    modified: 'Dec 24, 2026',
    previewText: 'Personal documents, photos, and settings safely stored outside the Windows shell folder.',
  },
  {
    id: 'file-7',
    name: 'Smooth Desktop Notes.txt',
    folder: 'Downloads',
    kind: 'Document',
    sizeLabel: '5 KB',
    modified: 'Dec 22, 2026',
    previewText:
      'Ideas borrowed from laroping/smooth-desktop:\n- Quick Alt+Space launcher with math\n- Spacebar quick file preview\n- Dynamic pill for music, timer, and codes\n- Clean clipboard history with pinning',
  },
];

export const INITIAL_CLIPBOARD: ClipboardItem[] = [
  {
    id: 'clip-1',
    content: 'https://github.com/laroping/smooth-desktop',
    kind: 'link',
    sourceApp: 'Browser',
    copiedAt: '4m ago',
    pinned: true,
  },
  {
    id: 'clip-2',
    content: 'Alt + Space opens quick search; Ctrl + Shift + V opens clipboard history.',
    kind: 'text',
    sourceApp: 'Notes',
    copiedAt: '12m ago',
    pinned: true,
  },
  {
    id: 'clip-3',
    content: 'Keep dock icon size around 48px with medium zoom for comfortable laptop use.',
    kind: 'text',
    sourceApp: 'Settings',
    copiedAt: '28m ago',
    pinned: false,
  },
  {
    id: 'clip-4',
    content: 'https://github.com/HuhDept/WinRust',
    kind: 'link',
    sourceApp: 'Browser',
    copiedAt: '1h ago',
    pinned: false,
  },
  {
    id: 'clip-5',
    content: 'Reminder: Save restore_taskbar_on_exit = true before testing full-screen mode.',
    kind: 'text',
    sourceApp: 'Fast Explorer',
    copiedAt: '2h ago',
    pinned: false,
  },
];

export const INITIAL_PROCESSES: ProcessItem[] = [
  {
    id: 'proc-1',
    name: 'MacRust Overlay Shell',
    category: 'Shell',
    memoryMb: 18,
    cpuPercent: 0.4,
    status: 'Running smoothly',
    canEnd: false,
  },
  {
    id: 'proc-2',
    name: 'WinRust Fast Explorer',
    category: 'WinRust',
    memoryMb: 14,
    cpuPercent: 0.1,
    status: 'Ready',
    canEnd: false,
  },
  {
    id: 'proc-3',
    name: 'WinRust Search Index',
    category: 'WinRust',
    memoryMb: 9,
    cpuPercent: 0.0,
    status: 'Idle',
    canEnd: false,
  },
  {
    id: 'proc-4',
    name: 'Top Pill Media Watcher',
    category: 'Shell',
    memoryMb: 4,
    cpuPercent: 0.1,
    status: 'Listening',
    canEnd: true,
  },
  {
    id: 'proc-5',
    name: 'Clipboard History Keeper',
    category: 'Shell',
    memoryMb: 3,
    cpuPercent: 0.0,
    status: 'Ready',
    canEnd: true,
  },
  {
    id: 'proc-6',
    name: 'Notes Window',
    category: 'App',
    memoryMb: 11,
    cpuPercent: 0.2,
    status: 'Open',
    canEnd: true,
  },
  {
    id: 'proc-7',
    name: 'Web Browser',
    category: 'App',
    memoryMb: 412,
    cpuPercent: 3.4,
    status: 'Active',
    canEnd: true,
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'My Desktop Wishlist',
    body: 'Things I want on Windows 10 with WinRust:\n\n1. Calm top bar with clock, volume, Wi-Fi, and quick settings\n2. Smooth floating dock at the bottom with zoom on hover\n3. Dynamic pill that shows music and timers neatly\n4. Quick search bar when pressing Alt + Space\n5. Easy clipboard history so I do not lose copied text\n6. One-click safety exit back to normal Windows taskbar',
    updatedAt: 'Today, 09:50',
  },
  {
    id: 'note-2',
    title: 'Why I Switched to WinRust',
    body: 'My Windows 10 taskbar and File Explorer kept freezing and restarting. WinRust keeps the desktop responsive and uses much less memory.',
    updatedAt: 'Yesterday',
  },
];

export const INITIAL_TRASH: TrashItem[] = [
  {
    id: 'trash-1',
    name: 'Old Taskbar Shortcut.lnk',
    originalLocation: 'Desktop',
    sizeLabel: '2 KB',
    deletedAt: 'Today, 08:20',
  },
  {
    id: 'trash-2',
    name: 'Screenshot_old_layout.png',
    originalLocation: 'Pictures',
    sizeLabel: '640 KB',
    deletedAt: 'Yesterday, 19:05',
  },
];

export const RUST_GUIDE_CHAPTERS = [
  {
    number: '01',
    title: 'Why Smooth Desktop targets Windows 11 — and how Windows 10 works cleanly',
    summary:
      'Windows 11 gives apps newer built-in rounded corners and blur styles out of the box. On Windows 10, a small Rust app can draw those same soft frosted surfaces directly using Windows 10 blur support so it looks crisp while staying super light.',
    detail: 'Memory goal: roughly 15–30 MB for the bar, pill, and dock combined — far lighter than a web-based skin.',
  },
  {
    number: '02',
    title: 'Top Menu Bar & Dynamic Pill',
    summary:
      'A slim strip locked to the top edge of the screen reserves a small safe margin so maximized apps never hide underneath it. The center pill wakes up only when music plays, a timer ticks, or a sign-in code arrives.',
    detail: 'Runs alongside WinRust cleanly by calling WinRust Explorer, Task Manager, and Search from the left menu.',
  },
  {
    number: '03',
    title: 'Floating Bottom Dock with Zoom Wave',
    summary:
      'Tracks mouse movement only while hovering over the dock strip, keeping CPU usage near zero during normal typing or browsing. Clicking pinned items opens them right away and shows a subtle dot underneath active windows.',
    detail: 'Smooth auto-hide option frees up the full Windows 10 screen height on smaller laptops.',
  },
  {
    number: '04',
    title: 'Quick Search (Alt + Space) & Clipboard History',
    summary:
      'One keyboard shortcut pops up a centered search box connected to WinRust’s fast file index, your installed apps, and built-in math. Clipboard history listens quietly in the background and never saves anything to the cloud.',
    detail: 'Everything stays on your own computer in a tiny settings file you can reset anytime.',
  },
  {
    number: '05',
    title: 'Built-In Safety Exit (No Stuck Desktop)',
    summary:
      'A tiny helper watch process keeps track of the overlay. The moment you click Exit — or if anything ever goes wrong — it immediately brings back the normal Windows taskbar so your PC is never left without controls.',
    detail: 'Always test new versions on a normal desktop session before turning on launch-at-startup.',
  },
];

export interface ThemePresetMeta {
  id: ThemePresetId;
  label: string;
  description: string;
  swatch: string;
  accentHex: string;
  suggestedMode?: 'light' | 'dark';
  wallpaperOverlay: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'alpine',
    label: 'Alpine Glass',
    description: 'Clean neutral frosted glass with sapphire accent',
    swatch: 'from-sky-400 to-blue-600',
    accentHex: '#2563eb',
    wallpaperOverlay: 'transparent',
  },
  {
    id: 'ocean',
    label: 'Ocean Mist',
    description: 'Cool fjord blue glass for calm daytime focus',
    swatch: 'from-cyan-400 to-sky-700',
    accentHex: '#0284c7',
    wallpaperOverlay: 'rgba(14, 116, 144, 0.14)',
  },
  {
    id: 'sage',
    label: 'Soft Sage',
    description: 'Quiet forest-tinted glass with teal highlights',
    swatch: 'from-emerald-400 to-teal-700',
    accentHex: '#0d9488',
    wallpaperOverlay: 'rgba(13, 148, 136, 0.13)',
  },
  {
    id: 'sand',
    label: 'Warm Sand',
    description: 'Gentle sunlit amber tint for softer evening reading',
    swatch: 'from-amber-300 to-orange-600',
    accentHex: '#b45309',
    wallpaperOverlay: 'rgba(180, 83, 9, 0.11)',
  },
  {
    id: 'dusk',
    label: 'Twilight Indigo',
    description: 'Deep evening glass inspired by dusk horizon tones',
    swatch: 'from-indigo-400 to-violet-700',
    accentHex: '#6366f1',
    suggestedMode: 'dark',
    wallpaperOverlay: 'rgba(49, 46, 129, 0.22)',
  },
  {
    id: 'graphite',
    label: 'Graphite Pro',
    description: 'Minimal monochrome slate for distraction-free work',
    swatch: 'from-slate-500 to-slate-800',
    accentHex: '#475569',
    suggestedMode: 'dark',
    wallpaperOverlay: 'rgba(15, 23, 42, 0.28)',
  },
];

export const ALL_DOCK_APPS: DockAppDef[] = [
  {
    id: 'start',
    label: 'Start',
    category: 'WinRust',
    iconName: 'start',
    colorClass: 'bg-gradient-to-b from-blue-500 to-indigo-700 text-white',
    action: 'start',
    section: 'main',
    removable: false,
  },
  {
    id: 'explorer',
    label: 'Fast Explorer',
    category: 'WinRust',
    iconName: 'folder',
    colorClass: 'bg-gradient-to-b from-sky-400 to-blue-600 text-white',
    action: 'window',
    windowId: 'explorer',
    section: 'main',
    removable: false,
  },
  {
    id: 'apps',
    label: 'Apps Library',
    category: 'WinRust',
    iconName: 'grid',
    colorClass: 'bg-gradient-to-b from-violet-400 to-indigo-600 text-white',
    action: 'window',
    windowId: 'apps',
    section: 'main',
    removable: false,
  },
  {
    id: 'search',
    label: 'Quick Search',
    category: 'WinRust',
    iconName: 'search',
    colorClass: 'bg-gradient-to-b from-slate-700 to-slate-900 text-white',
    action: 'search',
    section: 'main',
    removable: true,
  },
  {
    id: 'task-manager',
    label: 'Task Manager',
    category: 'WinRust',
    iconName: 'activity',
    colorClass: 'bg-gradient-to-b from-emerald-500 to-teal-700 text-white',
    action: 'window',
    windowId: 'task-manager',
    section: 'main',
    removable: true,
  },
  {
    id: 'notes',
    label: 'Notes',
    category: 'Tools',
    iconName: 'file-text',
    colorClass: 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-900',
    action: 'window',
    windowId: 'notes',
    section: 'main',
    removable: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    category: 'WinRust',
    iconName: 'settings',
    colorClass: 'bg-gradient-to-b from-slate-400 to-slate-600 text-white',
    action: 'window',
    windowId: 'settings',
    section: 'main',
    removable: false,
  },
  // Extra everyday Windows apps users can drag into the dock
  {
    id: 'browser',
    label: 'Web Browser',
    category: 'Everyday',
    iconName: 'globe',
    colorClass: 'bg-gradient-to-b from-blue-400 to-cyan-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'music',
    label: 'Music Player',
    category: 'Everyday',
    iconName: 'music',
    colorClass: 'bg-gradient-to-b from-rose-400 to-pink-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'chat',
    label: 'Messages',
    category: 'Everyday',
    iconName: 'message-circle',
    colorClass: 'bg-gradient-to-b from-green-400 to-emerald-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'mail',
    label: 'Mail',
    category: 'Everyday',
    iconName: 'mail',
    colorClass: 'bg-gradient-to-b from-sky-500 to-indigo-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    category: 'Everyday',
    iconName: 'calendar',
    colorClass: 'bg-gradient-to-b from-red-400 to-rose-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'photos',
    label: 'Photos',
    category: 'Everyday',
    iconName: 'image',
    colorClass: 'bg-gradient-to-b from-teal-400 to-blue-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'calculator',
    label: 'Calculator',
    category: 'Tools',
    iconName: 'calculator',
    colorClass: 'bg-gradient-to-b from-orange-400 to-orange-600 text-white',
    action: 'search',
    section: 'main',
    removable: true,
  },
  {
    id: 'terminal',
    label: 'Terminal',
    category: 'Tools',
    iconName: 'terminal',
    colorClass: 'bg-gradient-to-b from-slate-800 to-zinc-950 text-emerald-400',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'code',
    label: 'Code Editor',
    category: 'Tools',
    iconName: 'code',
    colorClass: 'bg-gradient-to-b from-sky-500 to-blue-700 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  {
    id: 'paint',
    label: 'Art Studio',
    category: 'Tools',
    iconName: 'palette',
    colorClass: 'bg-gradient-to-b from-fuchsia-400 to-purple-600 text-white',
    action: 'launch-toast',
    section: 'main',
    removable: true,
  },
  // Utility right-hand side of dock
  {
    id: 'clipboard',
    label: 'Clipboard',
    category: 'WinRust',
    iconName: 'clipboard',
    colorClass: 'bg-gradient-to-b from-indigo-400 to-blue-700 text-white',
    action: 'clipboard',
    section: 'utility',
    removable: false,
  },
  {
    id: 'rust-guide',
    label: 'Rust Guide',
    category: 'WinRust',
    iconName: 'book-open',
    colorClass: 'bg-gradient-to-b from-orange-400 to-amber-700 text-white',
    action: 'window',
    windowId: 'rust-guide',
    section: 'utility',
    removable: false,
  },
  {
    id: 'trash',
    label: 'Trash',
    category: 'WinRust',
    iconName: 'trash',
    colorClass: 'bg-gradient-to-b from-slate-200 to-slate-400 text-slate-800 dark:from-slate-600 dark:to-slate-800 dark:text-slate-100',
    action: 'window',
    windowId: 'trash',
    section: 'utility',
    removable: false,
  },
];

export const DEFAULT_PINNED_APP_IDS: string[] = [
  'start',
  'explorer',
  'apps',
  'search',
  'task-manager',
  'notes',
  'settings',
];

