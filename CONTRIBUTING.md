# Contributing to MacRust Desk

Thanks for checking out MacRust Desk! Ideas, bug reports, theme suggestions, and Windows 10 testing feedback are always welcome — no coding background required.

## Ways to Help

- **Try it on Windows 10** (with or without WinRust) and open an issue telling us what felt great or what looked off.
- **Suggest ideas** like new color themes, dock animations, or keyboard shortcuts.
- **Improve the Rust app** inside `windows-rust-app/` — keep changes fast, low-memory, and safe (never touch or break `explorer.exe`).
- **Refine the browser preview** inside `src/` and keep unit tests passing:
  ```bash
  npx tsx --test src/utils/desktopLogic.test.ts src/utils/zipBuilder.test.ts
  npm run build
  ```

## Style Guidelines

- Plain, friendly wording in the UI and documentation so anyone can use the app comfortably.
- Always preserve the safe one-click **Exit** fallback so users can never get stuck.
