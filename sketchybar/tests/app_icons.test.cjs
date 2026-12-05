const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { readIcons, resolveApps } = require("../plugins/app_icons.cjs");
const { workspaceUpdates } = require("../plugins/workspace_icons.cjs");

function fontWithMapping(mapping) {
  const payload = Buffer.from(JSON.stringify(mapping));
  const meta = 28;
  const font = Buffer.alloc(meta + 40 + payload.length);
  font.writeUInt16BE(1, 4);
  font.write("meta", 12);
  font.writeUInt32BE(meta, 20);
  font.writeUInt32BE(2, meta + 12);
  font.write("TEST", meta + 16);
  font.write("APPM", meta + 28);
  font.writeUInt32BE(40, meta + 32);
  font.writeUInt32BE(payload.length, meta + 36);
  payload.copy(font, meta + 40);
  return font;
}

const icons = [
  [":default:", 0xe000, null],
  [":safari:", 0xe001, ["Safari"]],
  [":bridge:", 0xe002, ["Adobe Bridge*"]],
];

test("reads APPM and resolves exact, prefix, and unknown app names", () => {
  const parsed = readIcons(fontWithMapping({ version: 1, icons }));
  assert.deepEqual(
    resolveApps(parsed, ["Safari", "Adobe Bridge 2025", "Unknown", "safari"]),
    ["\ue001", "\ue002", "\ue000", "\ue000"]
  );
});

test("rejects unsupported metadata and missing default icon", () => {
  assert.throws(() => readIcons(fontWithMapping({ version: 2, icons })), /unsupported APPM/);
  assert.throws(() => resolveApps(icons.slice(1), ["Unknown"]), /no default icon/);
});

test("CLI reports a missing font and exits unsuccessfully", () => {
  const result = spawnSync(process.execPath, [require.resolve("../plugins/app_icons.cjs")], {
    env: { ...process.env, HOME: "/nonexistent-sketchybar-font-test" },
    input: "Safari\n",
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /app_icons:/);
  assert.equal(result.stdout, "");
});

test("workspace updates follow monitor mapping, focus, and current windows", () => {
  const updates = workspaceUpdates(
    icons,
    [
      { workspace: "B", "monitor-id": 2, "workspace-is-focused": true },
      { workspace: "1", "monitor-id": 1, "workspace-is-focused": false },
    ],
    [
      { workspace: "B", "app-name": "Safari" },
      { workspace: "B", "app-name": "Adobe Bridge 2025" },
    ],
    [
      { "monitor-id": 1, "monitor-appkit-nsscreen-screens-id": 2 },
      { "monitor-id": 2, "monitor-appkit-nsscreen-screens-id": 1 },
    ],
    { activeBackground: "active", background: "idle", activeIcon: "bright", icon: "normal" }
  );
  assert.deepEqual(updates, [
    "--set", "space.B", "display=1", "label=\ue001 \ue002",
    "background.color=active", "icon.color=bright",
    "--set", "space.1", "display=2", "label=",
    "background.color=idle", "icon.color=normal",
  ]);
});

test("workspace update fails if a monitor cannot be mapped", () => {
  assert.throws(
    () => workspaceUpdates(icons, [{ workspace: "B", "monitor-id": 2 }], [], [], {}),
    /no display found for workspace B/
  );
});
