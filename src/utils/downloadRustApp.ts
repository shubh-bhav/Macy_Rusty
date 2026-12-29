import cargoToml from '../../windows-rust-app/Cargo.toml?raw';
import mainRs from '../../windows-rust-app/src/main.rs?raw';
import stateRs from '../../windows-rust-app/src/state.rs?raw';
import winPlatformRs from '../../windows-rust-app/src/win_platform.rs?raw';
import mathRs from '../../windows-rust-app/src/math.rs?raw';
import runBat from '../../windows-rust-app/RUN-MACRUST.bat?raw';
import stopBat from '../../windows-rust-app/STOP-MACRUST.bat?raw';
import readmeTxt from '../../windows-rust-app/README-FIRST.txt?raw';
import { buildZipArchive } from './zipBuilder';

/**
 * Packages the actual Windows 10 Rust project files into a downloadable ZIP
 * that works cleanly with Windows File Explorer ("Extract All").
 */
export function downloadWindowsRustStarter() {
  const toCrlf = (text: string) => text.replace(/\r?\n/g, '\r\n');
  const root = 'MacRust-Windows10-Rust';

  const archiveBytes = buildZipArchive([
    { path: `${root}/Cargo.toml`, content: cargoToml },
    { path: `${root}/src/main.rs`, content: mainRs },
    { path: `${root}/src/state.rs`, content: stateRs },
    { path: `${root}/src/win_platform.rs`, content: winPlatformRs },
    { path: `${root}/src/math.rs`, content: mathRs },
    { path: `${root}/RUN-MACRUST.bat`, content: toCrlf(runBat) },
    { path: `${root}/STOP-MACRUST.bat`, content: toCrlf(stopBat) },
    { path: `${root}/README-FIRST.txt`, content: toCrlf(readmeTxt) },
  ]);

  const blob = new Blob([archiveBytes.buffer as ArrayBuffer], {
    type: 'application/zip',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'MacRust-Windows10-Rust.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
