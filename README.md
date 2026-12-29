# MacRust Desk

**A calm, lightweight, macOS-inspired desktop companion for Windows 10 — built in Rust to run safely alongside WinRust.**

<p align="center">
  <img src="docs/screenshots/desktop-hero.png" alt="MacRust Desk desktop preview showing top menu bar, centered dynamic island pill, and bottom floating zoom dock" width="100%" />
</p>

<p align="center">
  <img alt="Platform: Windows 10" src="https://img.shields.io/badge/Platform-Windows%2010%20(64--bit)-0078D4?style=flat-square" />
  <img alt="Built with Rust" src="https://img.shields.io/badge/Native%20App-Rust%20%2B%20Tauri%20v2-DEA584?style=flat-square&logo=rust&logoColor=white" />
  <img alt="WinRust Companion" src="https://img.shields.io/badge/Companion-WinRust-2563EB?style=flat-square" />
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-16A34A?style=flat-square" />
</p>

---

## Why MacRust Desk?

Windows 10's built-in shell (`explorer.exe`) and taskbar can sometimes crash or restart unexpectedly. Tools like **WinRust** replace the shell for speed and stability — **MacRust Desk** brings the calm, modern macOS-style polish on top:

- **Safe by design:** Runs as a lightweight companion app alongside WinRust — never replaces or modifies `explorer.exe`.
- **Exact preview look:** Powered by **Rust + Tauri v2** (native Microsoft WebView2) so every frosted glass bar, glowing icon, Start menu, Dynamic Island pill, and animation on Windows 10 looks identical to the preview.
- **No coding required:** GitHub Actions automatically compiles both a ready-to-install **`MacRust Desk_0.2.0_x64-setup.exe`** and a portable **`macrust-desk.exe`** right in the cloud.
- **One-click startup & exit:** Toggle **Start with Windows** right inside Settings, and click **Exit MacRust safely** in the top-left **MacRust** menu anytime.

---

## Screenshots

### Centered Dynamic Island & Live Notifications
Windows notifications emerge straight from the centered top pill for 5 seconds, pause smoothly when hovered, let you click **Open** or **Copy code** directly from the alert, and respect **Do Not Disturb**. You can also pick **Normal**, **Fast**, or **Ultra Fast** Genie animation speeds.

![MacRust Desk centered dynamic island notification and Genie speed settings](docs/screenshots/dynamic-island-alert.png)

### Auto Light / Dark Themes & Start Menu
Automatically follows Windows 10's Light/Dark setting (plus 6 curated color themes) and includes a clean Start launcher right inside the bottom dock so you can reach apps and recent files easily.

![MacRust Desk dark mode with floating Start Menu](docs/screenshots/dark-mode-start-menu.png)

### Quick Search with Built-in Calculator (`Alt + Space`)
Jump to apps, folders, files, or calculate math instantly without opening a separate calculator window.

![MacRust Desk Quick Search computing 145 times 24 equals 3480](docs/screenshots/quick-search.png)

### All Open Windows Overview & Hot Corners
Move your cursor to a screen corner (or trigger overview) to spread out every open window side by side and switch effortlessly.

![MacRust Desk All Open Windows Overview](docs/screenshots/windows-overview.png)

---

## Download & Run on Windows 10 (No Coding Needed)

You do **not** need to install Rust or developer tools on your laptop. GitHub builds the Windows app for you automatically:

1. Open the **Actions** tab at the top of this repository.
2. Click the latest **Build Windows 10 App (.exe)** run (with a green checkmark).
   *If you just pushed or forked this repo, click **Run workflow** to start your first build.*
3. Scroll down to **Artifacts** and download whichever you prefer:
   - **`MacRust-Desk-Setup-Installer`** → Standard Windows installer (`MacRust-Desk-Setup.exe`). Installs for your user with **no admin prompt**, adds Start Menu shortcuts, and uninstalls cleanly from Windows Settings.
   - **`MacRust-Desk-Portable`** → Ready-to-run `macrust-desk.exe` folder with no installation needed.

> **Safety tip:** Closing MacRust Desk (`Exit` button on the top bar or `STOP-MACRUST.bat`) leaves your Windows 10 and WinRust setup completely untouched.

---

## What's Included

This repository holds two clean pieces:

| Folder | What it is |
| --- | --- |
| `src-tauri/` | **Real Windows 10 Rust + Tauri v2 App (`v0.2.0`)** — renders the exact frosted-glass preview UI transparently over Windows 10 using native WebView2, plus Rust commands for real Windows Light/Dark theme sync, launching apps, live Clipboard History, dynamic window resizing, **Start with Windows**, and safe exit. |
| `src/` | **Shared macOS-Style UI & Browser Preview** — powers both the live browser sandbox (`App.tsx`) and the transparent Windows 10 overlay bars (`?mode=topbar` / `?mode=dock`). |
| `.github/workflows/` | **Automatic Windows `.exe` builder** — compiles the Tauri v2 NSIS installer (`MacRust-Desk-Setup-Installer`) and portable `.exe` in the cloud on `windows-latest`. |
| `windows-rust-app/` | Legacy bare `egui` prototype (`v0.1.0`) kept for reference. |

---

## Feature Checklist

| Feature | Browser Preview | Windows 10 Rust App (`v0.1.0`) |
| --- | :---: | :---: |
| Top macOS-style menu bar with live clock | Yes | Yes |
| Auto Light / Dark with Windows theme | Yes | Yes |
| 6 curated color themes | Yes | Yes |
| Centered Dynamic Island (Timer + Alerts) | Yes | Yes |
| Animated top-island notifications + Open/Copy | Yes | Yes |
| Floating bottom dock with hover zoom | Yes | Yes |
| Start Menu launcher in dock | Yes | Yes |
| Quick Search + instant math calculator | Yes | Yes |
| Clipboard History | Yes | Yes (live OS clipboard) |
| Genie speed picker (Normal / Fast / Ultra Fast) | Yes | Setting saved (`v0.1`) |
| True 44-slice curved Genie minimize animation | Yes | Planned (next release) |
| Global keyboard shortcut (`Alt + Space`) | Yes | Planned (next release) |
| Live Windows 10 Toast Notification listener | Previewed | Planned (next release) |
| Folder stacks (`Downloads`, `Documents`, `Pictures`) | Yes | Quick-open in Start (`v0.1`) |
| Hot corners & All Open Windows overview | Yes | Planned (next release) |

---

## Build Locally (Optional for Developers)

### Native Windows 10 Rust App
```powershell
cd windows-rust-app
cargo build --release
.\target\release\macrust-desk.exe
```
*(Or simply double-click `windows-rust-app\RUN-MACRUST.bat`.)*

### Interactive Browser Preview
```bash
npm install
npm run dev
```

---

## Roadmap

- [ ] Global keyboard shortcuts (`Alt + Space` for Quick Search, `Ctrl + Shift + V` for Clipboard History)
- [ ] Live Windows 10 Toast notification mirroring into the Dynamic Island pill
- [ ] DWM window thumbnails & native Genie minimize animation into the dock
- [ ] Optional WinRust taskbar hiding / replacement toggle with safe auto-restore
- [ ] Drag-and-drop pinning of any `.exe` app directly onto the native Rust dock

---

## Inspiration & Credits

Inspired by [laroping/smooth-desktop](https://github.com/laroping/smooth-desktop) (which targets Windows 11) and designed specifically to bring a calm, lightweight, macOS-inspired feel to **Windows 10** users running **WinRust**.

---

## License

Released under the [MIT License](LICENSE).
