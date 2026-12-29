use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ThemeMode {
    Auto,
    Light,
    Dark,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ThemePreset {
    Alpine,
    Ocean,
    Forest,
    Sunset,
    Lavender,
    Graphite,
}

impl ThemePreset {
    pub fn all() -> &'static [ThemePreset] {
        &[
            ThemePreset::Alpine,
            ThemePreset::Ocean,
            ThemePreset::Forest,
            ThemePreset::Sunset,
            ThemePreset::Lavender,
            ThemePreset::Graphite,
        ]
    }

    pub fn label(self) -> &'static str {
        match self {
            ThemePreset::Alpine => "Alpine",
            ThemePreset::Ocean => "Ocean",
            ThemePreset::Forest => "Forest",
            ThemePreset::Sunset => "Sunset",
            ThemePreset::Lavender => "Lavender",
            ThemePreset::Graphite => "Graphite",
        }
    }

    pub fn accent_rgb(self) -> (u8, u8, u8) {
        match self {
            ThemePreset::Alpine => (37, 99, 235),
            ThemePreset::Ocean => (14, 116, 144),
            ThemePreset::Forest => (21, 128, 61),
            ThemePreset::Sunset => (234, 88, 12),
            ThemePreset::Lavender => (124, 58, 237),
            ThemePreset::Graphite => (71, 85, 105),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum GenieSpeed {
    Normal,
    Fast,
    UltraFast,
}

impl GenieSpeed {
    pub fn label(self) -> &'static str {
        match self {
            GenieSpeed::Normal => "Normal",
            GenieSpeed::Fast => "Fast",
            GenieSpeed::UltraFast => "Ultra Fast",
        }
    }

    pub fn duration_ms(self) -> u32 {
        match self {
            GenieSpeed::Normal => 640,
            GenieSpeed::Fast => 360,
            GenieSpeed::UltraFast => 200,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SavedConfig {
    pub theme_mode: ThemeMode,
    pub theme_preset: ThemePreset,
    pub dock_icon_size: f32,
    pub dock_zoom: f32,
    pub genie_speed: GenieSpeed,
    pub do_not_disturb: bool,
    pub notes: String,
    pub clipboard_history: Vec<String>,
}

impl Default for SavedConfig {
    fn default() -> Self {
        Self {
            theme_mode: ThemeMode::Auto,
            theme_preset: ThemePreset::Alpine,
            dock_icon_size: 46.0,
            dock_zoom: 1.38,
            genie_speed: GenieSpeed::Normal,
            do_not_disturb: false,
            notes: "Welcome to MacRust Desk on Windows 10!\n\nTry:\n- Clicking the center top pill for Timer & Alerts\n- Hovering dock icons for smooth zoom\n- Using Search for apps or quick math (e.g. 145 * 24)\n- Copying any text to see it in Clipboard History".to_string(),
            clipboard_history: vec![
                "MacRust Desk v0.1 running alongside WinRust".to_string(),
            ],
        }
    }
}

pub fn config_path() -> PathBuf {
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            return dir.join("macrust-config.json");
        }
    }
    PathBuf::from("macrust-config.json")
}

pub fn load_config() -> SavedConfig {
    let path = config_path();
    if let Ok(raw) = fs::read_to_string(path) {
        if let Ok(cfg) = serde_json::from_str::<SavedConfig>(&raw) {
            return cfg;
        }
    }
    SavedConfig::default()
}

pub fn save_config(cfg: &SavedConfig) {
    let path = config_path();
    if let Ok(json) = serde_json::to_string_pretty(cfg) {
        let _ = fs::write(path, json);
    }
}

#[derive(Debug, Clone)]
pub struct DesktopAlert {
    pub id: u64,
    pub source: &'static str,
    pub title: &'static str,
    pub message: &'static str,
    pub target_app: Option<&'static str>,
    pub copy_code: Option<&'static str>,
}

#[derive(Debug, Clone)]
pub struct IncomingBanner {
    pub alert: DesktopAlert,
    pub remaining_secs: f32,
    pub hovered: bool,
    pub last_tick: Instant,
}

pub const SAMPLE_ALERTS: &[DesktopAlert] = &[
    DesktopAlert {
        id: 1,
        source: "Fast Explorer",
        title: "Download finished",
        message: "Your Downloads folder is ready to open.",
        target_app: Some("downloads"),
        copy_code: None,
    },
    DesktopAlert {
        id: 2,
        source: "Security Code",
        title: "Sign-in code received",
        message: "Click Copy code to place it on your clipboard.",
        target_app: None,
        copy_code: Some("739 401"),
    },
    DesktopAlert {
        id: 3,
        source: "WinRust Guard",
        title: "Desktop running smoothly",
        message: "Open Task Manager to check low memory usage.",
        target_app: Some("taskmgr"),
        copy_code: None,
    },
    DesktopAlert {
        id: 4,
        source: "Notes",
        title: "Reminder ready",
        message: "Click Open to jump into your Notepad.",
        target_app: Some("notepad"),
        copy_code: None,
    },
];
