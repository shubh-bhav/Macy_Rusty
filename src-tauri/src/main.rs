#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use arboard::Clipboard;
use std::process::Command;
use tauri::{AppHandle, LogicalPosition, LogicalSize, Manager};

fn read_primary_logical_bounds(app: &AppHandle) -> (f64, f64) {
    if let Some(win) = app
        .get_webview_window("topbar")
        .or_else(|| app.get_webview_window("dock"))
    {
        if let Ok(Some(monitor)) = win.primary_monitor() {
            let scale = monitor.scale_factor().max(1.0);
            let size = monitor.size();
            return (size.width as f64 / scale, size.height as f64 / scale);
        }
    }
    (1440.0, 900.0)
}

#[tauri::command]
fn get_system_dark_mode() -> bool {
    #[cfg(windows)]
    {
        use winreg::enums::HKEY_CURRENT_USER;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize";
        if let Ok(key) = hkcu.open_subkey(path) {
            if let Ok(val) = key.get_value::<u32, _>("AppsUseLightTheme") {
                return val == 0;
            }
        }
    }
    false
}

#[tauri::command]
fn get_startup_enabled() -> bool {
    #[cfg(windows)]
    {
        use winreg::enums::HKEY_CURRENT_USER;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"Software\Microsoft\Windows\CurrentVersion\Run";
        if let Ok(key) = hkcu.open_subkey(path) {
            return key.get_value::<String, _>("MacRustDesk").is_ok();
        }
    }
    false
}

#[tauri::command]
fn set_startup_enabled(enabled: bool) -> bool {
    #[cfg(windows)]
    {
        use winreg::enums::HKEY_CURRENT_USER;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"Software\Microsoft\Windows\CurrentVersion\Run";
        if let Ok((key, _)) = hkcu.create_subkey(path) {
            if enabled {
                if let Ok(exe) = std::env::current_exe() {
                    let val = format!("\"{}\"", exe.to_string_lossy());
                    return key.set_value("MacRustDesk", &val).is_ok();
                }
                return false;
            } else {
                let _ = key.delete_value("MacRustDesk");
                return true;
            }
        }
    }
    let _ = enabled;
    false
}

#[tauri::command]
fn launch_windows_app(target: String) {
    #[cfg(windows)]
    {
        let res = match target.as_str() {
            "explorer" => Command::new("explorer.exe").spawn(),
            "downloads" => std::env::var("USERPROFILE")
                .map(|p| Command::new("explorer.exe").arg(format!(r"{}\Downloads", p)).spawn())
                .unwrap_or_else(|_| Command::new("explorer.exe").spawn()),
            "documents" => std::env::var("USERPROFILE")
                .map(|p| Command::new("explorer.exe").arg(format!(r"{}\Documents", p)).spawn())
                .unwrap_or_else(|_| Command::new("explorer.exe").spawn()),
            "pictures" => std::env::var("USERPROFILE")
                .map(|p| Command::new("explorer.exe").arg(format!(r"{}\Pictures", p)).spawn())
                .unwrap_or_else(|_| Command::new("explorer.exe").spawn()),
            "notepad" | "notes" => Command::new("notepad.exe").spawn(),
            "taskmgr" | "task-manager" => Command::new("taskmgr.exe").spawn(),
            "settings" => Command::new("cmd").args(["/C", "start", "ms-settings:"]).spawn(),
            "browser" => Command::new("cmd").args(["/C", "start", "https://"]).spawn(),
            "trash" => Command::new("explorer.exe")
                .arg("shell:RecycleBinFolder")
                .spawn(),
            "mail" => Command::new("cmd").args(["/C", "start", "mailto:"]).spawn(),
            "calendar" => Command::new("cmd")
                .args(["/C", "start", "outlookcal:"])
                .spawn(),
            "photos" => Command::new("cmd")
                .args(["/C", "start", "ms-photos:"])
                .spawn(),
            "music" => Command::new("cmd")
                .args(["/C", "start", "mswindowsmusic:"])
                .spawn(),
            "windows-start" => Command::new("cmd")
                .args([
                    "/C",
                    "powershell -NoProfile -WindowStyle Hidden -Command \"(New-Object -ComObject WScript.Shell).SendKeys('^{ESC}')\"",
                ])
                .spawn(),
            other => Command::new("cmd").args(["/C", "start", "", other]).spawn(),
        };
        let _ = res;
    }
    #[cfg(not(windows))]
    {
        let _ = target;
    }
}

#[tauri::command]
fn read_clipboard() -> Option<String> {
    let mut cb = Clipboard::new().ok()?;
    let text = cb.get_text().ok()?;
    if text.trim().is_empty() {
        None
    } else {
        Some(text)
    }
}

#[tauri::command]
fn write_clipboard(text: String) -> bool {
    if let Ok(mut cb) = Clipboard::new() {
        return cb.set_text(text).is_ok();
    }
    false
}

#[tauri::command]
fn resize_shell_window(app: AppHandle, label: String, height_px: f64) {
    let (screen_w, screen_h) = read_primary_logical_bounds(&app);
    let clamped_h = height_px.clamp(36.0, screen_h);

    if label == "topbar" {
        if let Some(win) = app.get_webview_window("topbar") {
            let _ = win.set_position(LogicalPosition::new(0.0, 0.0));
            let _ = win.set_size(LogicalSize::new(screen_w, clamped_h));
        }
    } else if label == "dock" {
        if let Some(win) = app.get_webview_window("dock") {
            let dock_w = screen_w.min(980.0);
            let safe_h = clamped_h.min((screen_h - 42.0).max(116.0));
            let x = ((screen_w - dock_w) * 0.5).max(0.0);
            let y = (screen_h - safe_h).max(40.0);
            let _ = win.set_position(LogicalPosition::new(x, y));
            let _ = win.set_size(LogicalSize::new(dock_w, safe_h));
        }
    }
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let handle = app.handle().clone();
            let (screen_w, screen_h) = read_primary_logical_bounds(&handle);

            if let Some(top) = app.get_webview_window("topbar") {
                let _ = top.set_position(LogicalPosition::new(0.0, 0.0));
                let _ = top.set_size(LogicalSize::new(screen_w, 40.0));
                let _ = top.set_always_on_top(true);
            }

            if let Some(dock) = app.get_webview_window("dock") {
                let dock_w = screen_w.min(980.0);
                let x = ((screen_w - dock_w) * 0.5).max(0.0);
                let y = (screen_h - 116.0).max(0.0);
                let _ = dock.set_position(LogicalPosition::new(x, y));
                let _ = dock.set_size(LogicalSize::new(dock_w, 116.0));
                let _ = dock.set_always_on_top(true);
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_system_dark_mode,
            get_startup_enabled,
            set_startup_enabled,
            launch_windows_app,
            read_clipboard,
            write_clipboard,
            resize_shell_window,
            quit_app
        ])
        .run(tauri::generate_context!())
        .expect("Failed to start MacRust Desk");
}
