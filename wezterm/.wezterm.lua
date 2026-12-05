-- Pull in the wezterm API
local wezterm = require("wezterm")

-- Alias for wezterm actions
local act = wezterm.action

-- Use config_builder for clearer error messages
local config = wezterm.config_builder()

-- 1. Appearance & Color Scheme
config.color_scheme = "tokyonight_night"
config.window_background_opacity = 0.95
config.macos_window_background_blur = 20

-- 2. Font Settings
config.font = wezterm.font_with_fallback({
    { family = "JetBrains Mono", weight = "Medium" },
    { family = "Fira Code", weight = "Medium" },
    { family = "Terminus", weight = "Bold" },
    { family = "Arial", weight = "Medium" },
    "Apple Color Emoji",
})
config.font_size = 13.0
config.line_height = 1.15

-- 3. Window & Tab Bar
config.initial_cols = 120
config.initial_rows = 32
config.window_decorations = "RESIZE" -- Hides the title bar while resize borders
config.hide_tab_bar_if_only_one_tab = true
config.use_fancy_tab_bar = false
config.window_padding = {
    left = 10,
    right = 10,
    top = 10,
    bottom = 8,
}

-- 4. Cursor, Bell, & Scroll
config.default_cursor_style = "BlinkingBar"
config.audible_bell = "Disabled"
config.scrollback_lines = 10000

-- 5. Keybindings
-- config.leader = { key = "a", mods = "CTRL", timeout_milliseconds = 1000 }
config.keys = {
    -- Navigation keybindings with Option key
    { key = "LeftArrow", mods = "OPT", action = act.SendKey({ key = "b", mods = "ALT" }) },
    { key = "RightArrow", mods = "OPT", action = act.SendKey({ key = "f", mods = "ALT" }) },
    { key = "Backspace", mods = "CMD", action = act.SendKey({ key = "u", mods = "CTRL" }) },

    -- Split panes horizontally and vertically
    -- { key = "-", mods = "LEADER|SHIFT", action = act.SplitHorizontal({ domain = "CurrentPaneDomain" }) },
    -- { key = "|", mods = "LEADER", action = act.SplitVertical({ domain = "CurrentPaneDomain" }) },

    -- Close the current pane
    -- { key = "x", mods = "LEADER", action = act.CloseCurrentPane({ confirm = true }) },
}

-- 6. Return the configuration to wezterm
return config
