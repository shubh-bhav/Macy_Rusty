#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod math;
mod state;
mod win_platform;

use arboard::Clipboard;
use chrono::Local;
use eframe::egui::{
    self, Color32, FontId, Margin, Pos2, Rect, RichText, Rounding, Stroke, Vec2, ViewportBuilder,
    ViewportClass, ViewportCommand, ViewportId,
};
use state::{
    load_config, save_config, DesktopAlert, GenieSpeed, IncomingBanner, SavedConfig, ThemeMode,
    ThemePreset, SAMPLE_ALERTS,
};
use std::time::{Duration, Instant};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum PillTab {
    Timer,
    Alerts,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum ActivePanel {
    None,
    Start,
    Search,
    Clipboard,
    Notes,
    Settings,
    Pill,
}

struct MacRustApp {
    cfg: SavedConfig,
    active_panel: ActivePanel,
    pill_tab: PillTab,
    search_query: String,
    clipboard_handle: Option<Clipboard>,
    last_clip_poll: Instant,
    last_clip_seen: String,
    last_theme_poll: Instant,
    os_prefers_dark: bool,
    screen_w_px: f32,
    screen_h_px: f32,
    // Timer
    timer_total_secs: u32,
    timer_remaining_secs: f32,
    timer_running: bool,
    last_frame_instant: Instant,
    // Notifications
    alerts: Vec<DesktopAlert>,
    incoming: Option<IncomingBanner>,
    next_alert_idx: usize,
    // Feedback toast
    toast_text: Option<(String, Instant)>,
    // Dock hover zoom memory (1.0 .. zoom)
    dock_scales: [f32; 7],
    // Track exit request
    should_quit: bool,
    positioned_top_bar: bool,
    last_save_dirty: bool,
}

impl MacRustApp {
    fn new(_cc: &eframe::CreationContext<'_>) -> Self {
        let cfg = load_config();
        let (screen_w_px, screen_h_px) = win_platform::primary_screen_size_px();
        let os_prefers_dark = win_platform::system_prefers_dark();
        let clipboard_handle = Clipboard::new().ok();
        let last_clip_seen = cfg.clipboard_history.first().cloned().unwrap_or_default();

        Self {
            cfg,
            active_panel: ActivePanel::None,
            pill_tab: PillTab::Timer,
            search_query: String::new(),
            clipboard_handle,
            last_clip_poll: Instant::now(),
            last_clip_seen,
            last_theme_poll: Instant::now(),
            os_prefers_dark,
            screen_w_px,
            screen_h_px,
            timer_total_secs: 15 * 60,
            timer_remaining_secs: (15 * 60) as f32,
            timer_running: false,
            last_frame_instant: Instant::now(),
            alerts: SAMPLE_ALERTS.iter().take(2).cloned().collect(),
            incoming: None,
            next_alert_idx: 0,
            toast_text: Some((
                "MacRust Desk ready alongside WinRust".to_string(),
                Instant::now() + Duration::from_secs(3),
            )),
            dock_scales: [1.0; 7],
            should_quit: false,
            positioned_top_bar: false,
            last_save_dirty: false,
        }
    }

    fn is_dark(&self) -> bool {
        match self.cfg.theme_mode {
            ThemeMode::Auto => self.os_prefers_dark,
            ThemeMode::Light => false,
            ThemeMode::Dark => true,
        }
    }

    fn accent(&self) -> Color32 {
        let (r, g, b) = self.cfg.theme_preset.accent_rgb();
        Color32::from_rgb(r, g, b)
    }

    fn palette(&self) -> (Color32, Color32, Color32, Color32, Color32) {
        if self.is_dark() {
            (
                Color32::from_rgba_unmultiplied(18, 22, 32, 238), // surface
                Color32::from_rgba_unmultiplied(255, 255, 255, 32), // border
                Color32::from_rgb(241, 245, 249),                  // text primary
                Color32::from_rgb(148, 163, 184),                  // text muted
                Color32::from_rgba_unmultiplied(255, 255, 255, 18), // subtle fill
            )
        } else {
            (
                Color32::from_rgba_unmultiplied(248, 250, 252, 242), // surface
                Color32::from_rgba_unmultiplied(15, 23, 42, 28),     // border
                Color32::from_rgb(15, 23, 42),                       // text primary
                Color32::from_rgb(71, 85, 105),                      // text muted
                Color32::from_rgba_unmultiplied(15, 23, 42, 14),     // subtle fill
            )
        }
    }

    fn set_toast(&mut self, msg: impl Into<String>) {
        self.toast_text = Some((msg.into(), Instant::now() + Duration::from_secs(3)));
    }

    fn copy_text(&mut self, text: &str, label: &str) {
        if let Some(cb) = self.clipboard_handle.as_mut() {
            let _ = cb.set_text(text.to_string());
        }
        self.last_clip_seen = text.to_string();
        self.record_clip(text);
        self.set_toast(label);
    }

    fn record_clip(&mut self, text: &str) {
        let trimmed = text.trim();
        if trimmed.is_empty() {
            return;
        }
        self.cfg.clipboard_history.retain(|item| item != trimmed);
        self.cfg.clipboard_history.insert(0, trimmed.to_string());
        self.cfg.clipboard_history.truncate(20);
        self.last_save_dirty = true;
    }

    fn send_test_notification(&mut self) {
        let alert = SAMPLE_ALERTS[self.next_alert_idx % SAMPLE_ALERTS.len()].clone();
        self.next_alert_idx += 1;
        self.alerts.retain(|a| a.id != alert.id);
        self.alerts.insert(0, alert.clone());
        self.alerts.truncate(6);

        if self.cfg.do_not_disturb {
            self.set_toast("Saved quietly (Do Not Disturb is on)");
            return;
        }
        if self.active_panel == ActivePanel::Pill {
            self.active_panel = ActivePanel::None;
        }
        self.incoming = Some(IncomingBanner {
            alert,
            remaining_secs: 5.0,
            hovered: false,
            last_tick: Instant::now(),
        });
    }

    fn open_alert_action(&mut self, alert: &DesktopAlert) {
        self.incoming = None;
        if let Some(code) = alert.copy_code {
            self.copy_text(code, &format!("Copied code {}", code));
            return;
        }
        if let Some(target) = alert.target_app {
            win_platform::launch_app(target);
            self.set_toast(format!("Opened {}", alert.source));
        }
    }

    fn tick_background(&mut self) {
        let now = Instant::now();
        let dt = now.duration_since(self.last_frame_instant).as_secs_f32().min(0.25);
        self.last_frame_instant = now;

        // Focus timer
        if self.timer_running {
            self.timer_remaining_secs = (self.timer_remaining_secs - dt).max(0.0);
            if self.timer_remaining_secs <= 0.01 {
                self.timer_running = false;
                self.set_toast("Focus timer finished");
            }
        }

        // Notification countdown (pauses cleanly on hover)
        if let Some(banner) = self.incoming.as_mut() {
            let bdt = now.duration_since(banner.last_tick).as_secs_f32().min(0.25);
            banner.last_tick = now;
            if !banner.hovered {
                banner.remaining_secs -= bdt;
            }
            if banner.remaining_secs <= 0.0 {
                self.incoming = None;
            }
        }

        // Toast expiration
        if let Some((_, expires)) = &self.toast_text {
            if now >= *expires {
                self.toast_text = None;
            }
        }

        // Poll Windows clipboard gently every 1.2s
        if now.duration_since(self.last_clip_poll) >= Duration::from_millis(1200) {
            self.last_clip_poll = now;
            if let Some(cb) = self.clipboard_handle.as_mut() {
                if let Ok(text) = cb.get_text() {
                    if !text.trim().is_empty() && text != self.last_clip_seen {
                        self.last_clip_seen = text.clone();
                        self.record_clip(&text);
                    }
                }
            }
        }

        // Poll Windows theme every 5s for Auto mode
        if now.duration_since(self.last_theme_poll) >= Duration::from_secs(5) {
            self.last_theme_poll = now;
            self.os_prefers_dark = win_platform::system_prefers_dark();
        }

        if self.last_save_dirty {
            save_config(&self.cfg);
            self.last_save_dirty = false;
        }
    }

    fn format_timer(secs: f32) -> String {
        let total = secs.ceil() as u32;
        let m = total / 60;
        let s = total % 60;
        format!("{:02}:{:02}", m, s)
    }

    fn apply_theme(&self, ctx: &egui::Context) {
        let mut visuals = if self.is_dark() {
            egui::Visuals::dark()
        } else {
            egui::Visuals::light()
        };
        visuals.window_shadow = egui::epaint::Shadow::NONE;
        visuals.selection.bg_fill = self.accent();
        ctx.set_visuals(visuals);
    }

    fn toggle_panel(&mut self, panel: ActivePanel) {
        if self.active_panel == panel {
            self.active_panel = ActivePanel::None;
        } else {
            self.active_panel = panel;
        }
    }

    fn render_top_bar(&mut self, ctx: &egui::Context, logical_w: f32) {
        let (surface, border, text, muted, subtle) = self.palette();
        let accent = self.accent();
        let time_str = Local::now().format("%a, %b %d   %I:%M %p").to_string();

        if !self.positioned_top_bar {
            ctx.send_viewport_cmd(ViewportCommand::OuterPosition(Pos2::new(0.0, 0.0)));
            ctx.send_viewport_cmd(ViewportCommand::InnerSize(Vec2::new(logical_w, 34.0)));
            self.positioned_top_bar = true;
        }

        egui::CentralPanel::default()
            .frame(
                egui::Frame::none()
                    .fill(surface)
                    .stroke(Stroke::new(1.0_f32, border))
                    .inner_margin(Margin::symmetric(12.0, 0.0)),
            )
            .show(ctx, |ui| {
                let rect = ui.max_rect();

                // Left menu controls strictly bounded left of the centered pill
                let left_rect = Rect::from_min_max(
                    Pos2::new(rect.left(), rect.top()),
                    Pos2::new((rect.center().x - 104.0).max(rect.left() + 80.0), rect.bottom()),
                );
                ui.allocate_new_ui(egui::UiBuilder::new().max_rect(left_rect), |ui| {
                    ui.horizontal_centered(|ui| {
                    ui.spacing_mut().item_spacing.x = 6.0;
                    if ui
                        .add(
                            egui::Button::new(
                                RichText::new("MacRust")
                                    .font(FontId::proportional(13.0))
                                    .strong()
                                    .color(accent),
                            )
                            .fill(Color32::TRANSPARENT),
                        )
                        .clicked()
                    {
                        self.toggle_panel(ActivePanel::Settings);
                    }

                    if ui
                        .add(
                            egui::Button::new(
                                RichText::new("Files").size(12.5).color(text),
                            )
                            .fill(Color32::TRANSPARENT),
                        )
                        .clicked()
                    {
                        win_platform::launch_app("explorer");
                    }

                    if ui
                        .add(
                            egui::Button::new(
                                RichText::new("Start").size(12.5).color(text),
                            )
                            .fill(Color32::TRANSPARENT),
                        )
                        .clicked()
                    {
                        self.toggle_panel(ActivePanel::Start);
                    }

                    if ui
                        .add(
                            egui::Button::new(
                                RichText::new("Alert Test").size(12.0).color(muted),
                            )
                            .fill(subtle)
                            .rounding(Rounding::same(6.0)),
                        )
                        .clicked()
                        {
                            self.send_test_notification();
                        }
                    });
                });

                // Center Dynamic Island Pill pinned strictly to horizontal middle
                let pill_w = 186.0;
                let pill_h = 24.0;
                let pill_rect = Rect::from_center_size(
                    Pos2::new(rect.center().x, rect.center().y),
                    Vec2::new(pill_w, pill_h),
                );
                let pill_label = if let Some(banner) = &self.incoming {
                    banner.alert.source.to_string()
                } else if self.timer_running {
                    format!("Focus  {}", Self::format_timer(self.timer_remaining_secs))
                } else if let Some((toast, _)) = &self.toast_text {
                    let short: String = toast.chars().take(20).collect();
                    short
                } else {
                    format!("MacRust  ·  {} alerts", self.alerts.len())
                };
                let pill_resp = ui.interact(
                    pill_rect,
                    ui.id().with("dynamic_pill_btn"),
                    egui::Sense::click(),
                );
                let pill_bg = if self.active_panel == ActivePanel::Pill {
                    accent
                } else if pill_resp.hovered() {
                    Color32::from_rgb(30, 41, 59)
                } else {
                    Color32::from_rgb(15, 23, 42)
                };
                ui.painter()
                    .rect_filled(pill_rect, Rounding::same(12.0), pill_bg);
                ui.painter().text(
                    pill_rect.center(),
                    egui::Align2::CENTER_CENTER,
                    pill_label,
                    FontId::proportional(11.5),
                    Color32::WHITE,
                );
                if pill_resp.clicked() {
                    self.toggle_panel(ActivePanel::Pill);
                }

                // Right system icons + live clock + safe Exit button
                let right_rect = Rect::from_min_max(
                    Pos2::new(rect.right() - 360.0, rect.top()),
                    Pos2::new(rect.right(), rect.bottom()),
                );
                ui.allocate_new_ui(egui::UiBuilder::new().max_rect(right_rect), |ui| {
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        ui.spacing_mut().item_spacing.x = 6.0;

                        if ui
                            .add(
                                egui::Button::new(
                                    RichText::new("Exit")
                                        .size(11.0)
                                        .color(Color32::from_rgb(220, 38, 38)),
                                )
                                .fill(subtle)
                                .rounding(Rounding::same(6.0)),
                            )
                            .on_hover_text("Close MacRust safely without changing Windows")
                            .clicked()
                        {
                            self.should_quit = true;
                        }

                        ui.label(RichText::new(time_str).size(12.0).color(text));

                        if ui
                            .add(
                                egui::Button::new(
                                    RichText::new(if self.is_dark() { "Dark" } else { "Light" })
                                        .size(11.0)
                                        .color(text),
                                )
                                .fill(subtle)
                                .rounding(Rounding::same(6.0)),
                            )
                            .clicked()
                        {
                            self.cfg.theme_mode = if self.is_dark() {
                                ThemeMode::Light
                            } else {
                                ThemeMode::Dark
                            };
                            self.last_save_dirty = true;
                        }

                        if ui
                            .add(
                                egui::Button::new(RichText::new("Clip").size(11.5).color(text))
                                    .fill(Color32::TRANSPARENT),
                            )
                            .clicked()
                        {
                            self.toggle_panel(ActivePanel::Clipboard);
                        }

                        if ui
                            .add(
                                egui::Button::new(RichText::new("Search").size(11.5).color(text))
                                    .fill(Color32::TRANSPARENT),
                            )
                            .clicked()
                        {
                            self.toggle_panel(ActivePanel::Search);
                        }
                    });
                });
            });
    }

    fn render_dock_viewport(&mut self, ctx: &egui::Context, logical_w: f32, logical_h: f32) {
        let base_size = self.cfg.dock_icon_size;
        let max_zoom = self.cfg.dock_zoom;
        let dock_items: [(&str, &str); 7] = [
            ("Start", "start"),
            ("Files", "explorer"),
            ("Search", "search"),
            ("Clip", "clipboard"),
            ("Tasks", "taskmgr"),
            ("Notes", "notes"),
            ("Prefs", "settings"),
        ];
        let dock_w = (dock_items.len() as f32) * (base_size + 14.0) + 28.0;
        let dock_h = base_size + 42.0;
        let dock_x = ((logical_w - dock_w) * 0.5).max(8.0);
        let dock_y = (logical_h - dock_h - 8.0).max(40.0);

        let (surface, border, text, _muted, subtle) = self.palette();
        let accent = self.accent();

        ctx.show_viewport_immediate(
            ViewportId::from_hash_of("macrust_floating_dock"),
            ViewportBuilder::default()
                .with_title("MacRust Dock")
                .with_inner_size([dock_w, dock_h])
                .with_position([dock_x, dock_y])
                .with_decorations(false)
                .with_transparent(true)
                .with_always_on_top()
                .with_taskbar(false),
            |ctx, class| {
                assert!(
                    matches!(class, ViewportClass::Immediate),
                    "This backend does not support immediate viewports"
                );
                self.apply_theme(ctx);

                egui::CentralPanel::default()
                    .frame(egui::Frame::none())
                    .show(ctx, |ui| {
                        let full = ui.max_rect();
                        let bar_h = base_size + 18.0;
                        let bar_rect = Rect::from_min_max(
                            Pos2::new(full.left() + 8.0, full.bottom() - bar_h - 4.0),
                            Pos2::new(full.right() - 8.0, full.bottom() - 4.0),
                        );

                        ui.painter()
                            .rect_filled(bar_rect, Rounding::same(22.0), surface);
                        ui.painter().rect_stroke(
                            bar_rect,
                            Rounding::same(22.0),
                            Stroke::new(1.0_f32, border),
                        );

                        let pointer_pos = ui.input(|i| i.pointer.hover_pos());
                        let step = (bar_rect.width() - 20.0) / dock_items.len() as f32;

                        for (idx, (label, id)) in dock_items.iter().enumerate() {
                            let cx = bar_rect.left() + 10.0 + step * (idx as f32 + 0.5);
                            let base_center = Pos2::new(cx, bar_rect.bottom() - 12.0 - base_size * 0.5);

                            let target_scale = if let Some(p) = pointer_pos {
                                let dist = (p.x - cx).abs();
                                if dist < step * 1.9 {
                                    let t = (1.0 - dist / (step * 1.9)).max(0.0);
                                    1.0 + (max_zoom - 1.0) * t * t
                                } else {
                                    1.0
                                }
                            } else {
                                1.0
                            };

                            self.dock_scales[idx] += (target_scale - self.dock_scales[idx]) * 0.25;
                            let size = base_size * self.dock_scales[idx];
                            let lift = (size - base_size) * 0.55;
                            let icon_rect = Rect::from_center_size(
                                Pos2::new(cx, base_center.y - lift),
                                Vec2::new(size, size),
                            );

                            let resp = ui.interact(
                                icon_rect,
                                ui.id().with(("dock_item", *id)),
                                egui::Sense::click(),
                            );

                            let bg = match *id {
                                "start" => accent,
                                "explorer" => Color32::from_rgb(14, 165, 233),
                                "search" => Color32::from_rgb(51, 65, 85),
                                "clipboard" => Color32::from_rgb(99, 102, 241),
                                "taskmgr" => Color32::from_rgb(16, 185, 129),
                                "notes" => Color32::from_rgb(245, 158, 11),
                                _ => Color32::from_rgb(100, 116, 139),
                            };

                            ui.painter()
                                .rect_filled(icon_rect, Rounding::same(size * 0.26), bg);
                            ui.painter().text(
                                icon_rect.center(),
                                egui::Align2::CENTER_CENTER,
                                *label,
                                FontId::proportional((size * 0.22).max(10.0)),
                                if *id == "notes" {
                                    Color32::from_rgb(15, 23, 42)
                                } else {
                                    Color32::WHITE
                                },
                            );

                            if resp.hovered() {
                                let tip_rect = Rect::from_center_size(
                                    Pos2::new(cx, icon_rect.top() - 13.0),
                                    Vec2::new(56.0, 20.0),
                                );
                                ui.painter().rect_filled(
                                    tip_rect,
                                    Rounding::same(6.0),
                                    if self.is_dark() {
                                        Color32::from_rgb(15, 23, 42)
                                    } else {
                                        subtle
                                    },
                                );
                                ui.painter().text(
                                    tip_rect.center(),
                                    egui::Align2::CENTER_CENTER,
                                    *label,
                                    FontId::proportional(10.5),
                                    if self.is_dark() { Color32::WHITE } else { text },
                                );
                            }

                            if resp.clicked() {
                                match *id {
                                    "start" => self.toggle_panel(ActivePanel::Start),
                                    "explorer" => {
                                        win_platform::launch_app("explorer");
                                        self.set_toast("Opened File Explorer");
                                    }
                                    "search" => self.toggle_panel(ActivePanel::Search),
                                    "clipboard" => self.toggle_panel(ActivePanel::Clipboard),
                                    "taskmgr" => {
                                        win_platform::launch_app("taskmgr");
                                        self.set_toast("Opened Task Manager");
                                    }
                                    "notes" => self.toggle_panel(ActivePanel::Notes),
                                    "settings" => self.toggle_panel(ActivePanel::Settings),
                                    _ => {}
                                }
                            }
                        }
                    });
            },
        );
    }

    fn render_notification_viewport(&mut self, ctx: &egui::Context, logical_w: f32) {
        let Some(snapshot) = self.incoming.clone() else {
            return;
        };
        let w = 360.0;
        let h = 114.0;
        let x = (logical_w - w) * 0.5;
        let y = 40.0;
        let (surface, border, text, muted, subtle) = self.palette();
        let accent = self.accent();
        let mut action_open = false;
        let mut action_dismiss = false;
        let mut is_hovered = false;

        ctx.show_viewport_immediate(
            ViewportId::from_hash_of("macrust_island_notification"),
            ViewportBuilder::default()
                .with_title("MacRust Notification")
                .with_inner_size([w, h])
                .with_position([x, y])
                .with_decorations(false)
                .with_transparent(true)
                .with_always_on_top()
                .with_taskbar(false),
            |ctx, class| {
                assert!(
                    matches!(class, ViewportClass::Immediate),
                    "This backend does not support immediate viewports"
                );
                self.apply_theme(ctx);

                egui::CentralPanel::default()
                    .frame(
                        egui::Frame::none()
                            .fill(surface)
                            .stroke(Stroke::new(1.0_f32, border))
                            .rounding(Rounding::same(16.0))
                            .inner_margin(Margin::same(12.0)),
                    )
                    .show(ctx, |ui| {
                        is_hovered = ui.rect_contains_pointer(ui.max_rect());

                        ui.horizontal(|ui| {
                            ui.label(
                                RichText::new(format!("{}  ·  now", snapshot.alert.source))
                                    .size(11.0)
                                    .color(muted),
                            );
                            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                if ui
                                    .add(
                                        egui::Button::new(RichText::new("×").size(14.0).color(muted))
                                            .fill(Color32::TRANSPARENT),
                                    )
                                    .clicked()
                                {
                                    action_dismiss = true;
                                }
                            });
                        });

                        ui.label(
                            RichText::new(snapshot.alert.title)
                                .size(13.0)
                                .strong()
                                .color(text),
                        );
                        ui.label(RichText::new(snapshot.alert.message).size(11.5).color(muted));

                        ui.add_space(6.0);
                        ui.horizontal(|ui| {
                            let label = if let Some(code) = snapshot.alert.copy_code {
                                ui.label(RichText::new(format!("Code: {}", code)).size(11.0).color(text));
                                "Copy code"
                            } else {
                                ui.label(RichText::new("Click to open").size(11.0).color(muted));
                                "Open"
                            };
                            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                if ui
                                    .add(
                                        egui::Button::new(RichText::new(label).size(11.5).color(Color32::WHITE))
                                            .fill(accent)
                                            .rounding(Rounding::same(8.0)),
                                    )
                                    .clicked()
                                {
                                    action_open = true;
                                }
                            });
                        });

                        // 5-second countdown bar cleanly inside bottom edge
                        let frac = (snapshot.remaining_secs / 5.0).clamp(0.0, 1.0);
                        let bar_rect = Rect::from_min_max(
                            Pos2::new(ui.max_rect().left(), ui.max_rect().bottom() - 3.0),
                            Pos2::new(ui.max_rect().right(), ui.max_rect().bottom()),
                        );
                        ui.painter().rect_filled(bar_rect, Rounding::same(2.0), subtle);
                        let fill_rect = Rect::from_min_max(
                            bar_rect.min,
                            Pos2::new(bar_rect.left() + bar_rect.width() * frac, bar_rect.max.y),
                        );
                        ui.painter().rect_filled(fill_rect, Rounding::same(2.0), accent);
                    });
            },
        );

        if action_open {
            self.open_alert_action(&snapshot.alert);
        } else if action_dismiss {
            self.incoming = None;
        } else if let Some(banner) = self.incoming.as_mut() {
            banner.hovered = is_hovered;
        }
    }

    fn render_active_panel(&mut self, ctx: &egui::Context, logical_w: f32, logical_h: f32) {
        if self.active_panel == ActivePanel::None {
            return;
        }
        let panel = self.active_panel;
        let (title, w, h, x, y) = match panel {
            ActivePanel::Pill => ("Dynamic Top Island", 340.0, 290.0, (logical_w - 340.0) * 0.5, 42.0),
            ActivePanel::Start => ("Start", 390.0, 320.0, (logical_w - 390.0) * 0.5, (logical_h - 420.0).max(46.0)),
            ActivePanel::Search => ("Quick Search", 460.0, 260.0, (logical_w - 460.0) * 0.5, 110.0),
            ActivePanel::Clipboard => ("Clipboard History", 380.0, 330.0, logical_w - 404.0, 44.0),
            ActivePanel::Notes => ("Notes", 420.0, 320.0, 120.0, 110.0),
            ActivePanel::Settings => ("MacRust Settings", 450.0, 420.0, (logical_w - 450.0) * 0.5, 86.0),
            ActivePanel::None => return,
        };

        let (surface, border, text, muted, subtle) = self.palette();
        let accent = self.accent();
        let mut close_now = false;

        ctx.show_viewport_immediate(
            ViewportId::from_hash_of("macrust_active_panel"),
            ViewportBuilder::default()
                .with_title(title)
                .with_inner_size([w, h])
                .with_position([x, y])
                .with_decorations(false)
                .with_transparent(true)
                .with_always_on_top()
                .with_taskbar(false),
            |ctx, class| {
                assert!(
                    matches!(class, ViewportClass::Immediate),
                    "This backend does not support immediate viewports"
                );
                self.apply_theme(ctx);

                egui::CentralPanel::default()
                    .frame(
                        egui::Frame::none()
                            .fill(surface)
                            .stroke(Stroke::new(1.0_f32, border))
                            .rounding(Rounding::same(16.0))
                            .inner_margin(Margin::same(14.0)),
                    )
                    .show(ctx, |ui| {
                        ui.horizontal(|ui| {
                            ui.label(RichText::new(title).size(14.0).strong().color(text));
                            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                if ui.button("Close").clicked() {
                                    close_now = true;
                                }
                            });
                        });
                        ui.separator();
                        ui.add_space(4.0);

                        match panel {
                            ActivePanel::Pill => {
                                ui.horizontal(|ui| {
                                    if ui
                                        .selectable_label(self.pill_tab == PillTab::Timer, "Focus Timer")
                                        .clicked()
                                    {
                                        self.pill_tab = PillTab::Timer;
                                    }
                                    if ui
                                        .selectable_label(self.pill_tab == PillTab::Alerts, "Alerts")
                                        .clicked()
                                    {
                                        self.pill_tab = PillTab::Alerts;
                                    }
                                });
                                ui.add_space(10.0);

                                if self.pill_tab == PillTab::Timer {
                                    ui.label(
                                        RichText::new(Self::format_timer(self.timer_remaining_secs))
                                            .size(32.0)
                                            .strong()
                                            .color(text),
                                    );
                                    ui.add_space(6.0);
                                    ui.horizontal(|ui| {
                                        for mins in [5u32, 15, 25] {
                                            if ui.button(format!("{} min", mins)).clicked() {
                                                self.timer_running = false;
                                                self.timer_total_secs = mins * 60;
                                                self.timer_remaining_secs = (mins * 60) as f32;
                                            }
                                        }
                                    });
                                    ui.add_space(8.0);
                                    ui.horizontal(|ui| {
                                        let label = if self.timer_running { "Pause" } else { "Start" };
                                        if ui
                                            .add(
                                                egui::Button::new(
                                                    RichText::new(label).color(Color32::WHITE),
                                                )
                                                .fill(accent)
                                                .rounding(Rounding::same(8.0)),
                                            )
                                            .clicked()
                                        {
                                            self.timer_running = !self.timer_running;
                                        }
                                        if ui.button("Reset").clicked() {
                                            self.timer_running = false;
                                            self.timer_remaining_secs = self.timer_total_secs as f32;
                                        }
                                    });
                                } else {
                                    let snapshot = self.alerts.clone();
                                    egui::ScrollArea::vertical().max_height(150.0).show(ui, |ui| {
                                        for alert in snapshot {
                                            egui::Frame::none()
                                                .fill(subtle)
                                                .rounding(Rounding::same(10.0))
                                                .inner_margin(Margin::same(8.0))
                                                .show(ui, |ui| {
                                                    ui.horizontal(|ui| {
                                                        ui.vertical(|ui| {
                                                            ui.label(RichText::new(alert.title).strong().size(12.0).color(text));
                                                            ui.label(RichText::new(alert.message).size(11.0).color(muted));
                                                        });
                                                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                                            let btn = if alert.copy_code.is_some() { "Copy" } else { "Open" };
                                                            if ui.button(btn).clicked() {
                                                                self.open_alert_action(&alert);
                                                            }
                                                        });
                                                    });
                                                });
                                            ui.add_space(4.0);
                                        }
                                    });
                                    ui.add_space(6.0);
                                    if ui.button("Send Test Notification").clicked() {
                                        self.send_test_notification();
                                    }
                                }
                            }
                            ActivePanel::Start => {
                                ui.label(RichText::new("Quick Apps & Folders").size(12.0).color(muted));
                                ui.add_space(8.0);
                                egui::Grid::new("start_grid").spacing([10.0, 10.0]).show(ui, |ui| {
                                    let apps = [
                                        ("File Explorer", "explorer"),
                                        ("Downloads", "downloads"),
                                        ("Documents", "documents"),
                                        ("Pictures", "pictures"),
                                        ("Notepad", "notepad"),
                                        ("Task Manager", "taskmgr"),
                                        ("Win Settings", "settings"),
                                        ("Browser", "browser"),
                                    ];
                                    for (i, (label, cmd)) in apps.iter().enumerate() {
                                        if ui
                                            .add(
                                                egui::Button::new(RichText::new(*label).size(12.0))
                                                    .min_size(Vec2::new(168.0, 36.0))
                                                    .rounding(Rounding::same(10.0)),
                                            )
                                            .clicked()
                                        {
                                            win_platform::launch_app(cmd);
                                            close_now = true;
                                        }
                                        if i % 2 == 1 {
                                            ui.end_row();
                                        }
                                    }
                                });
                                ui.add_space(12.0);
                                if ui.button("Open Real Windows Start Menu").clicked() {
                                    win_platform::launch_app("start");
                                    close_now = true;
                                }
                            }
                            ActivePanel::Search => {
                                ui.add(
                                    egui::TextEdit::singleline(&mut self.search_query)
                                        .hint_text("Type an app or math like 145 * 24...")
                                        .desired_width(f32::INFINITY),
                                );
                                ui.add_space(10.0);

                                if let Some(val) = math::eval_math(&self.search_query) {
                                    let ans = math::format_number(val);
                                    egui::Frame::none()
                                        .fill(subtle)
                                        .rounding(Rounding::same(10.0))
                                        .inner_margin(Margin::same(10.0))
                                        .show(ui, |ui| {
                                            ui.horizontal(|ui| {
                                                ui.label(
                                                    RichText::new(format!("= {}", ans))
                                                        .size(20.0)
                                                        .strong()
                                                        .color(accent),
                                                );
                                                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                                    if ui.button("Copy answer").clicked() {
                                                        self.copy_text(&ans, &format!("Copied {}", ans));
                                                        close_now = true;
                                                    }
                                                });
                                            });
                                        });
                                    ui.add_space(8.0);
                                }

                                let q = self.search_query.to_lowercase();
                                let shortcuts = [
                                    ("File Explorer", "explorer"),
                                    ("Downloads", "downloads"),
                                    ("Task Manager", "taskmgr"),
                                    ("Notepad", "notepad"),
                                    ("Windows Settings", "settings"),
                                ];
                                for (label, cmd) in shortcuts {
                                    if q.is_empty() || label.to_lowercase().contains(&q) {
                                        if ui
                                            .add(
                                                egui::Button::new(label)
                                                    .min_size(Vec2::new(ui.available_width(), 28.0)),
                                            )
                                            .clicked()
                                        {
                                            win_platform::launch_app(cmd);
                                            close_now = true;
                                        }
                                    }
                                }
                            }
                            ActivePanel::Clipboard => {
                                ui.label(
                                    RichText::new("Everything you copy appears here automatically.")
                                        .size(11.5)
                                        .color(muted),
                                );
                                ui.add_space(6.0);
                                let clips = self.cfg.clipboard_history.clone();
                                egui::ScrollArea::vertical().max_height(210.0).show(ui, |ui| {
                                    for item in clips {
                                        let preview: String = item.chars().take(48).collect();
                                        if ui
                                            .add(
                                                egui::Button::new(preview)
                                                    .min_size(Vec2::new(ui.available_width(), 28.0)),
                                            )
                                            .clicked()
                                        {
                                            self.copy_text(&item, "Copied back to clipboard");
                                            close_now = true;
                                        }
                                    }
                                });
                                ui.add_space(6.0);
                                if ui.button("Clear history").clicked() {
                                    self.cfg.clipboard_history.clear();
                                    self.last_save_dirty = true;
                                }
                            }
                            ActivePanel::Notes => {
                                let resp = ui.add(
                                    egui::TextEdit::multiline(&mut self.cfg.notes)
                                        .desired_rows(12)
                                        .desired_width(f32::INFINITY),
                                );
                                if resp.changed() {
                                    self.last_save_dirty = true;
                                }
                            }
                            ActivePanel::Settings => {
                                egui::ScrollArea::vertical().show(ui, |ui| {
                                    ui.label(RichText::new("Appearance").strong().size(12.5).color(text));
                                    ui.horizontal(|ui| {
                                        for (mode, lbl) in [
                                            (ThemeMode::Auto, "Auto (Windows)"),
                                            (ThemeMode::Light, "Light"),
                                            (ThemeMode::Dark, "Dark"),
                                        ] {
                                            if ui
                                                .selectable_label(self.cfg.theme_mode == mode, lbl)
                                                .clicked()
                                            {
                                                self.cfg.theme_mode = mode;
                                                self.last_save_dirty = true;
                                            }
                                        }
                                    });

                                    ui.add_space(8.0);
                                    ui.label(RichText::new("Color Theme").strong().size(12.5).color(text));
                                    ui.horizontal_wrapped(|ui| {
                                        for preset in ThemePreset::all() {
                                            if ui
                                                .selectable_label(
                                                    self.cfg.theme_preset == *preset,
                                                    preset.label(),
                                                )
                                                .clicked()
                                            {
                                                self.cfg.theme_preset = *preset;
                                                self.last_save_dirty = true;
                                            }
                                        }
                                    });

                                    ui.add_space(10.0);
                                    ui.label(RichText::new("Floating Dock").strong().size(12.5).color(text));
                                    if ui
                                        .add(
                                            egui::Slider::new(&mut self.cfg.dock_icon_size, 36.0..=58.0)
                                                .text("Icon size"),
                                        )
                                        .changed()
                                    {
                                        self.last_save_dirty = true;
                                    }
                                    if ui
                                        .add(
                                            egui::Slider::new(&mut self.cfg.dock_zoom, 1.0..=1.65)
                                                .text("Hover zoom"),
                                        )
                                        .changed()
                                    {
                                        self.last_save_dirty = true;
                                    }

                                    ui.add_space(10.0);
                                    ui.label(
                                        RichText::new("Genie Minimize Speed")
                                            .strong()
                                            .size(12.5)
                                            .color(text),
                                    );
                                    ui.horizontal(|ui| {
                                        for speed in [
                                            GenieSpeed::Normal,
                                            GenieSpeed::Fast,
                                            GenieSpeed::UltraFast,
                                        ] {
                                            if ui
                                                .selectable_label(
                                                    self.cfg.genie_speed == speed,
                                                    format!("{} ({}ms)", speed.label(), speed.duration_ms()),
                                                )
                                                .clicked()
                                            {
                                                self.cfg.genie_speed = speed;
                                                self.last_save_dirty = true;
                                            }
                                        }
                                    });

                                    ui.add_space(10.0);
                                    ui.label(
                                        RichText::new("Top Island Notifications")
                                            .strong()
                                            .size(12.5)
                                            .color(text),
                                    );
                                    if ui
                                        .checkbox(&mut self.cfg.do_not_disturb, "Do Not Disturb")
                                        .changed()
                                    {
                                        self.last_save_dirty = true;
                                    }
                                    if ui.button("Send Test Notification").clicked() {
                                        self.send_test_notification();
                                    }

                                    ui.add_space(12.0);
                                    ui.separator();
                                    ui.add_space(6.0);
                                    if ui
                                        .add(
                                            egui::Button::new(
                                                RichText::new("Exit MacRust safely")
                                                    .color(Color32::WHITE),
                                            )
                                            .fill(Color32::from_rgb(220, 38, 38))
                                            .rounding(Rounding::same(8.0)),
                                        )
                                        .clicked()
                                    {
                                        self.should_quit = true;
                                    }
                                });
                            }
                            ActivePanel::None => {}
                        }
                    });
            },
        );

        if close_now {
            self.active_panel = ActivePanel::None;
        }
    }
}

impl eframe::App for MacRustApp {
    fn clear_color(&self, _visuals: &egui::Visuals) -> [f32; 4] {
        Color32::TRANSPARENT.to_normalized_gamma_f32()
    }

    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        self.tick_background();
        self.apply_theme(ctx);

        let ppp = ctx.pixels_per_point().max(1.0);
        let logical_w = self.screen_w_px / ppp;
        let logical_h = self.screen_h_px / ppp;

        self.render_top_bar(ctx, logical_w);
        self.render_dock_viewport(ctx, logical_w, logical_h);
        self.render_notification_viewport(ctx, logical_w);
        self.render_active_panel(ctx, logical_w, logical_h);

        if self.should_quit {
            save_config(&self.cfg);
            ctx.send_viewport_cmd(ViewportCommand::Close);
            return;
        }

        // Light repaint rhythm keeps CPU near 0% when idle, silky smooth when hovering dock / animating alerts
        let repaint_ms = if self.incoming.is_some() || self.active_panel != ActivePanel::None {
            33
        } else {
            120
        };
        ctx.request_repaint_after(Duration::from_millis(repaint_ms));
    }
}

fn main() -> eframe::Result<()> {
    let (screen_w_px, _screen_h_px) = win_platform::primary_screen_size_px();
    let options = eframe::NativeOptions {
        renderer: eframe::Renderer::Glow,
        viewport: ViewportBuilder::default()
            .with_title("MacRust Desk Top Bar")
            .with_inner_size([screen_w_px.min(1920.0), 34.0])
            .with_position([0.0, 0.0])
            .with_decorations(false)
            .with_transparent(true)
            .with_always_on_top()
            .with_taskbar(false),
        ..Default::default()
    };

    eframe::run_native(
        "MacRust Desk",
        options,
        Box::new(|cc| Ok(Box::new(MacRustApp::new(cc)))),
    )
}
