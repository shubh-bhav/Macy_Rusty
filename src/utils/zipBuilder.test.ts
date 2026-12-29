import assert from 'node:assert/strict';
import test from 'node:test';
import { buildZipArchive, computeCrc32 } from './zipBuilder';

test('computeCrc32 matches standard IEEE test vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('buildZipArchive emits valid PK local headers, central directory, and EOCD count', () => {
  const zip = buildZipArchive([
    { path: 'MacRust/Cargo.toml', content: '[package]\nname = "macrust-desk"\n' },
    { path: 'MacRust/README-FIRST.txt', content: 'Hello Windows 10' },
  ]);

  const view = new DataView(zip.buffer);
  // Starts with Local File Header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);

  // Ends with End Of Central Directory signature PK\x05\x06
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 2);
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);

  // Central directory starts at recorded offset with PK\x01\x02
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  assert.equal(view.getUint32(cdOffset, true), 0x02014b50);
});
