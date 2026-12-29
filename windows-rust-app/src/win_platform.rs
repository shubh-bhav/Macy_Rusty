use std::process::Command;

/// Reads Windows 10 light/dark mode preference safely (returns true for dark mode).
#[cfg(windows)]
pub fn system_prefers_dark() -> bool {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize";
    if let Ok(key) = hkcu.open_subkey(path) {
        if let Ok(val) = key.get_value::<u32, _>("AppsUseLightTheme") {
            return val == 0;
        }
    }
    false
}

#[cfg(not(windows))]
pub fn system_prefers_dark() -> bool {
    false
}

/// Returns primary screen width & height in physical pixels.
#[cfg(windows)]
pub fn primary_screen_size_px() -> (f32, f32) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetSystemMetrics, SM_CXSCREEN, SM_CYSCREEN};
    unsafe {
        let w = GetSystemMetrics(SM_CXSCREEN).max(1024) as f32;
        let h = GetSystemMetrics(SM_CYSCREEN).max(640) as f32;
        (w, h)
    }
}

#[cfg(not(windows))]
pub fn primary_screen_size_px() -> (f32, f32) {
    (1440.0, 900.0)
}

/// Launches common Windows 10 apps safely without interfering with explorer shell stability.
pub fn launch_app(target: &str) {
    #[cfg(windows)]
    {
        let result = match target {
            "explorer" => Command::new("explorer.exe").spawn(),
            "downloads" => {
                if let Ok(profile) = std::env::var("USERPROFILE") {
                    Command::new("explorer.exe")
                        .arg(format!(r"{}\Downloads", profile))
                        .spawn()
                } else {
                    Command::new("explorer.exe").spawn()
                }
            }
            "documents" => {
                if let Ok(profile) = std::env::var("USERPROFILE") {
                    Command::new("explorer.exe")
                        .arg(format!(r"{}\Documents", profile))
                        .spawn()
                } else {
                    Command::new("explorer.exe").spawn()
                }
            }
            "pictures" => {
                if let Ok(profile) = std::env::var("USERPROFILE") {
                    Command::new("explorer.exe")
                        .arg(format!(r"{}\Pictures", profile))
                        .spawn()
                } else {
                    Command::new("explorer.exe").spawn()
                }
            }
            "notepad" => Command::new("notepad.exe").spawn(),
            "taskmgr" => Command::new("taskmgr.exe").spawn(),
            "settings" => Command::new("cmd").args(["/C", "start", "ms-settings:"]).spawn(),
            "browser" => Command::new("cmd").args(["/C", "start", "https://"]).spawn(),
            "start" => Command::new("cmd")
                .args([
                    "/C",
                    "powershell -NoProfile -WindowStyle Hidden -Command \"(New-Object -ComObject WScript.Shell).SendKeys('^{ESC}')\"",
                ])
                .spawn(),
            other => Command::new("cmd").args(["/C", "start", "", other]).spawn(),
        };
        let _ = result;
    }

    #[cfg(not(windows))]
    {
        let _ = target;
    }
}
