import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSearchResults,
  computeDockScale,
  detectClipboardKind,
  evaluateQuickMath,
  filterClipboardItems,
  formatDuration,
} from './desktopLogic';
import type { ClipboardItem, SampleFile } from '../types/desktop';

test('evaluateQuickMath solves valid arithmetic safely', () => {
  assert.equal(evaluateQuickMath('45 * 12'), '540');
  assert.equal(evaluateQuickMath('(10 + 5) / 3'), '5');
  assert.equal(evaluateQuickMath('12.5 + 7.5'), '20');
  assert.equal(evaluateQuickMath('200 % 15'), '30');
});

test('evaluateQuickMath rejects invalid or non-math inputs', () => {
  assert.equal(evaluateQuickMath('hello world'), null);
  assert.equal(evaluateQuickMath('42'), null);
  assert.equal(evaluateQuickMath('10 / 0'), null);
  assert.equal(evaluateQuickMath('5 +'), null);
  assert.equal(evaluateQuickMath('alert(1)'), null);
});

test('formatDuration formats minutes and seconds with leading zeros', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(300), '05:00');
  assert.equal(formatDuration(-10), '00:00');
});

test('computeDockScale peaks at center and settles to 1 outside radius', () => {
  assert.equal(computeDockScale(null, 0.45), 1);
  assert.equal(computeDockScale(0, 0.45), 1.45);
  assert.equal(computeDockScale(150, 0.45, 128), 1);
  const mid = computeDockScale(64, 0.45, 128);
  assert.ok(mid > 1 && mid < 1.45);
});

test('detectClipboardKind distinguishes URLs from plain text', () => {
  assert.equal(detectClipboardKind('https://github.com/laroping/smooth-desktop'), 'link');
  assert.equal(detectClipboardKind('http://example.com'), 'link');
  assert.equal(detectClipboardKind('Buy milk and coffee'), 'text');
});

test('filterClipboardItems pins favorites to top and filters by kind and query', () => {
  const sample: ClipboardItem[] = [
    {
      id: '1',
      content: 'Regular note about WinRust',
      kind: 'text',
      sourceApp: 'Notes',
      copiedAt: '2m ago',
      pinned: false,
    },
    {
      id: '2',
      content: 'https://github.com/laroping/smooth-desktop',
      kind: 'link',
      sourceApp: 'Browser',
      copiedAt: '10m ago',
      pinned: true,
    },
  ];

  const all = filterClipboardItems(sample, '', 'all');
  assert.equal(all[0].id, '2');

  const links = filterClipboardItems(sample, '', 'link');
  assert.equal(links.length, 1);
  assert.equal(links[0].id, '2');

  const searched = filterClipboardItems(sample, 'winrust', 'all');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, '1');
});

test('buildSearchResults surfaces math answers and matches files and apps', () => {
  const files: SampleFile[] = [
    {
      id: 'f1',
      name: 'WinRust Layout Notes.txt',
      folder: 'Documents',
      kind: 'Document',
      sizeLabel: '12 KB',
      modified: 'Today',
      previewText: 'Sample notes',
    },
  ];

  const mathResults = buildSearchResults('15 * 4', files);
  assert.equal(mathResults[0].group, 'Calculator');
  assert.equal(mathResults[0].title, '= 60');

  const fileResults = buildSearchResults('Layout Notes', files);
  assert.ok(fileResults.some((item) => item.group === 'Files' && item.title.includes('Layout')));
});

test('addAppToDock inserts apps cleanly without duplicates', async () => {
  const { addAppToDock } = await import('./desktopLogic');
  assert.deepEqual(addAppToDock(['a', 'b'], 'c'), ['a', 'b', 'c']);
  assert.deepEqual(addAppToDock(['a', 'b'], 'c', 1), ['a', 'c', 'b']);
  assert.deepEqual(addAppToDock(['a', 'b', 'c'], 'a'), ['a', 'b', 'c']);
});

test('removeAppFromDock and reorderDockItems keep lists accurate', async () => {
  const { removeAppFromDock, reorderDockItems } = await import('./desktopLogic');
  assert.deepEqual(removeAppFromDock(['a', 'b', 'c'], 'b'), ['a', 'c']);
  assert.deepEqual(reorderDockItems(['a', 'b', 'c'], 'c', 0), ['c', 'a', 'b']);
  assert.deepEqual(reorderDockItems(['a', 'b', 'c'], 'a', 2), ['b', 'c', 'a']);
  assert.deepEqual(reorderDockItems(['a', 'b', 'c'], 'z', 1), ['a', 'b', 'c']);
});

test('computeGenieSliceTransform tapers bottom slices into dock faster than top slices', async () => {
  const { computeGenieSliceTransform } = await import('./desktopLogic');
  const winRect = { left: 100, top: 80, width: 700, height: 420 };
  const targetRect = { left: 520, top: 830, width: 48, height: 48 };

  const start = computeGenieSliceTransform(0, 16, 0, winRect, targetRect);
  assert.equal(start.scaleX, 1);
  assert.equal(start.translateX, 0);
  assert.equal(start.opacity, 1);

  const midTop = computeGenieSliceTransform(0, 16, 0.5, winRect, targetRect);
  const midBottom = computeGenieSliceTransform(15, 16, 0.5, winRect, targetRect);
  assert.ok(midBottom.scaleX < midTop.scaleX, 'Bottom slice should narrow faster than top slice');
  assert.ok(midBottom.translateY > midTop.translateY, 'Bottom slice should descend further');

  const end = computeGenieSliceTransform(8, 16, 1, winRect, targetRect);
  assert.equal(end.opacity, 0);
});

test('computeShouldAutoHideDock activates for auto-hide setting or maximized window', async () => {
  const { computeShouldAutoHideDock } = await import('./desktopLogic');
  assert.equal(computeShouldAutoHideDock(false, false), false);
  assert.equal(computeShouldAutoHideDock(true, false), true);
  assert.equal(computeShouldAutoHideDock(false, true), true);
  assert.equal(computeShouldAutoHideDock(true, true), true);
});

test('serializeLayoutBackup and validateLayoutBackup round-trip safely and reject garbage', async () => {
  const { serializeLayoutBackup, validateLayoutBackup } = await import('./desktopLogic');
  const defaults = {
    themeMode: 'auto' as const,
    themePreset: 'alpine' as const,
    wallpaper: 'follow' as const,
    dockSize: 48,
    dockMagnification: 0.45,
    dockAutoHide: false,
    showFolderStacks: true,
    genieSpeed: 'normal' as const,
    hotCorners: {
      topLeft: 'all-windows' as const,
      topRight: 'quick-search' as const,
      bottomLeft: 'start-menu' as const,
      bottomRight: 'show-desktop' as const,
    },
    classicTaskbar: false,
    brightness: 100,
    masterVolume: 70,
    musicVolume: 60,
    browserVolume: 80,
    wifiEnabled: true,
    bluetoothEnabled: true,
    doNotDisturb: false,
  };
  const allowed = new Set(['start', 'explorer', 'notes', 'settings']);
  const raw = serializeLayoutBackup(
    { ...defaults, themePreset: 'dusk', dockSize: 999, genieSpeed: 'ultrafast' },
    ['explorer', 'unknown-app', 'notes'],
    [{ id: 'n1', title: 'Hi', body: 'Hello', updatedAt: 'Now' }]
  );

  const valid = validateLayoutBackup(raw, defaults, allowed);
  assert.ok(valid);
  assert.equal(valid!.settings.themePreset, 'dusk');
  assert.equal(valid!.settings.dockSize, 60);
  assert.equal(valid!.settings.genieSpeed, 'ultrafast');
  assert.deepEqual(valid!.pinnedAppIds, ['start', 'explorer', 'notes']);
  assert.equal(valid!.notes.length, 1);

  assert.equal(validateLayoutBackup('{not json', defaults, allowed), null);
  assert.equal(validateLayoutBackup('{"hello":true}', defaults, allowed), null);
});

test('getGenieDurationMs returns normal, fast, ultrafast, and shift slow-mo timings', async () => {
  const { getGenieDurationMs } = await import('./desktopLogic');
  assert.equal(getGenieDurationMs('normal'), 640);
  assert.equal(getGenieDurationMs('fast'), 360);
  assert.equal(getGenieDurationMs('ultrafast'), 200);
  assert.equal(getGenieDurationMs('ultrafast', true), 1350);
});
