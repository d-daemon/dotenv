const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { readIcons, resolveApps } = require("./app_icons.cjs");

function workspaceUpdates(icons, workspaces, windows, monitors, colors) {
  const displays = new Map(
    monitors.map((monitor) => [
      monitor["monitor-id"],
      monitor["monitor-appkit-nsscreen-screens-id"],
    ])
  );
  const args = [];
  for (const workspace of workspaces) {
    const name = workspace.workspace;
    const display = displays.get(workspace["monitor-id"]);
    if (!display) throw new Error(`no display found for workspace ${name}`);
    const apps = windows
      .filter((window) => window.workspace === name)
      .map((window) => window["app-name"]);
    const glyphs = resolveApps(icons, apps).join(" ");
    const focused = workspace["workspace-is-focused"];
    args.push(
      "--set", `space.${name}`,
      `display=${display}`,
      `label=${glyphs}`,
      `background.color=${focused ? colors.activeBackground : colors.background}`,
      `icon.color=${focused ? colors.activeIcon : colors.icon}`
    );
  }
  return args;
}

if (require.main === module) {
  try {
    const query = (...args) => JSON.parse(execFileSync("aerospace", args, { encoding: "utf8" }));
    const font = fs.readFileSync(path.join(process.env.HOME, "Library/Fonts/sketchybar-app-font.ttf"));
    const icons = readIcons(font);
    const workspaces = query("list-workspaces", "--all", "--json", "--format",
      "%{workspace}%{monitor-id}%{workspace-is-focused}");
    const windows = query("list-windows", "--all", "--json", "--format", "%{workspace}%{app-name}");
    const monitors = query("list-monitors", "--json", "--format",
      "%{monitor-id}%{monitor-appkit-nsscreen-screens-id}");
    const args = workspaceUpdates(icons, workspaces, windows, monitors, {
      activeBackground: process.env.ACTIVE_BG_COLOR,
      background: process.env.ITEM_BG_COLOR,
      activeIcon: process.env.ACTIVE_ICON_COLOR,
      icon: process.env.WHITE,
    });
    if (args.length) execFileSync("sketchybar", args, { stdio: "inherit" });
  } catch (error) {
    console.error(`workspace_icons: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { workspaceUpdates };
