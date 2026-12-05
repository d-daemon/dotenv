const fs = require("node:fs");
const path = require("node:path");

function readIcons(font) {
  let meta;
  for (let i = 0; i < font.readUInt16BE(4); i++) {
    const record = 12 + i * 16;
    if (font.toString("ascii", record, record + 4) === "meta") {
      meta = font.readUInt32BE(record + 8);
      break;
    }
  }
  if (meta === undefined) throw new Error("font has no meta table");

  for (let i = 0; i < font.readUInt32BE(meta + 12); i++) {
    const record = meta + 16 + i * 12;
    if (font.toString("ascii", record, record + 4) !== "APPM") continue;
    const start = meta + font.readUInt32BE(record + 4);
    const end = start + font.readUInt32BE(record + 8);
    if (end > font.length) throw new Error("APPM data extends beyond the font");
    const mapping = JSON.parse(font.subarray(start, end).toString("utf8"));
    if (mapping.version !== 1 || !Array.isArray(mapping.icons)) {
      throw new Error("unsupported APPM mapping");
    }
    return mapping.icons;
  }
  throw new Error("font has no APPM mapping");
}

function resolveApps(icons, apps) {
  const fallback = icons.find(([ligature]) => ligature === ":default:");
  if (!fallback) throw new Error("font has no default icon");

  return apps.map((app) => {
    const match = icons.find(([, , names]) =>
      names && names.some((name) =>
        name.endsWith("*") ? app.startsWith(name.slice(0, -1)) : app === name
      )
    );
    return String.fromCodePoint((match || fallback)[1]);
  });
}

if (require.main === module) {
  try {
    const font = fs.readFileSync(path.join(process.env.HOME, "Library/Fonts/sketchybar-app-font.ttf"));
    const apps = fs.readFileSync(0, "utf8").split("\n");
    if (apps[apps.length - 1] === "") apps.pop();
    process.stdout.write(resolveApps(readIcons(font), apps).join(" "));
  } catch (error) {
    console.error(`app_icons: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { readIcons, resolveApps };
