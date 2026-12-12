# Sketchybar Plugins Setup

## Make Plugins Executable

```sh
chmod +x ~/Desktop/GitHub/dotfile/sketchybar/plugins/{aerospace.sh,icon_map_fn.sh}
```

## Backup and Symlink Configuration

```sh
mv ~/.config/sketchybar ~/.config/sketchybar.backup &&
ln -sfn ~/Desktop/GitHub/dotfile/sketchybar ~/.config/sketchybar
```

## App icons

Install `sketchybar-app-font.ttf` in `~/Library/Fonts` and install Node.js.
The lookup searches the existing PATH, Homebrew's standard locations, and
mise's default Node installation. The workspace scripts read app mappings and
icon codepoints from the installed font's `APPM` metadata; the legacy icon map
files are not used. Unknown apps use the font's default icon. Reinstall the font
and reload SketchyBar after rebuilding it.

To check the lookup:

```sh
printf '%s\n' Safari Finder | bash ~/.config/sketchybar/plugins/app_icons.sh
```

## Bar style

Preview either layout without reloading:

```sh
bash ~/.config/sketchybar/plugins/bar_style.sh floating
bash ~/.config/sketchybar/plugins/bar_style.sh full
```

Set `BAR_STYLE` to `floating` or `full` near the top of `sketchybarrc` to
choose the layout restored on reload. Workspace icons and highlighting update
on focus and workspace changes, with a 60-second refresh for other changes.

In `colors.sh`, change the default in `THEME="${THEME:-glass}"` to `colorful`
and reload SketchyBar to change the palette.

## Widgets

Click volume to open the slider and mute control; the popup closes when the
pointer leaves the bar and its popups. Spotify appears while a track
is playing; macOS may ask permission to control Spotify. Set `SHOW_NETWORK`,
`SHOW_WEATHER`, or `SHOW_VPN` to `false` in `sketchybarrc` to disable each
widget, then reload. The VPN widget reports connections listed by
`scutil --nc list`.

Weather uses Apple WeatherKit and requires Apple Developer Program credentials.
Edit `~/.config/sketchybar-weatherkit.json`, outside this repository, and set
`teamId`, `keyId`, `serviceId`, and `privateKeyPath` to your WeatherKit values.
Create a WeatherKit key and service ID in your Apple Developer account; keep the
private `.p8` key outside this repository. Coordinates are already configured
locally and can be changed in that file. Requests send those coordinates to
Apple. The widget shows `Weather setup` until configured, and clicking it opens
Apple's weather-data attribution page.
