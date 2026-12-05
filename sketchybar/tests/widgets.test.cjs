const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { networkType, vpnConnected } = require("../plugins/network_status.cjs");
const { createToken, fetchWeather, validateConfig } = require("../plugins/weather.cjs");

test("network type uses the first active physical interface behind a VPN", () => {
  const ports = "Hardware Port: Wi-Fi\nDevice: en0\n\nHardware Port: USB LAN\nDevice: en7\n";
  assert.equal(networkType("Network interfaces: utun8 en7 en0\n", ports), "Ethernet");
  assert.equal(networkType("Network interfaces: utun8 en0\n", ports), "Wi-Fi");
  assert.equal(networkType("Network interfaces: utun8\n", ports), "Offline");
  assert.throws(() => networkType("unexpected output", ports), /active network interfaces/);
});

test("VPN status distinguishes connected from disconnected services", () => {
  assert.equal(vpnConnected("* (Disconnected) VPN\n* (Connected) VPN\n"), true);
  assert.equal(vpnConnected("* (Disconnected) VPN\n"), false);
  assert.throws(() => vpnConnected("unexpected output"), /VPN services/);
});

test("WeatherKit token contains Apple's required claims and a valid ES256 signature", () => {
  const keys = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const config = {
    teamId: "TEAM", keyId: "KEY", serviceId: "example.weather",
    privateKeyPath: "/private/key", latitude: 22, longitude: 114,
  };
  validateConfig(config);
  const [header, payload, signature] = createToken(config, keys.privateKey, 1000).split(".");
  assert.deepEqual(JSON.parse(Buffer.from(header, "base64url")), {
    alg: "ES256", kid: "KEY", id: "TEAM.example.weather",
  });
  assert.deepEqual(JSON.parse(Buffer.from(payload, "base64url")), {
    iss: "TEAM", iat: 1000, exp: 4600, sub: "example.weather",
  });
  assert.equal(crypto.verify("sha256", Buffer.from(`${header}.${payload}`),
    { key: keys.publicKey, dsaEncoding: "ieee-p1363" },
    Buffer.from(signature, "base64url")), true);
  assert.throws(() => validateConfig({ ...config, keyId: "" }), /missing keyId/);
  assert.throws(() => validateConfig({ ...config, latitude: 91 }), /invalid coordinates/);
});

test("WeatherKit requests current conditions and reports API failures", async () => {
  const config = { latitude: 22, longitude: 114 };
  const temperature = await fetchWeather(config, "token", async (url, options) => {
    assert.equal(url.hostname, "weatherkit.apple.com");
    assert.equal(url.searchParams.get("dataSets"), "currentWeather");
    assert.equal(options.headers.Authorization, "Bearer token");
    return { ok: true, json: async () => ({ currentWeather: { temperature: 24.6 } }) };
  });
  assert.equal(temperature, 25);
  await assert.rejects(fetchWeather(config, "token", async () => ({ ok: false, status: 401 })), /HTTP 401/);
  await assert.rejects(fetchWeather(config, "token", async () => ({
    ok: true, json: async () => ({}),
  })), /no current temperature/);
});

test("volume widget displays muted state and sets slider position", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sketchybar-widgets-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const output = path.join(dir, "args");
  fs.writeFileSync(path.join(dir, "osascript"), "#!/bin/sh\nprintf '%s\\n' '75|true'\n", { mode: 0o755 });
  fs.writeFileSync(path.join(dir, "sketchybar"), "#!/bin/sh\nprintf '%s\\n' \"$@\" > \"$OUTPUT\"\n", { mode: 0o755 });
  const result = spawnSync("bash", [path.join(__dirname, "../plugins/volume.sh")], {
    env: { ...process.env, PATH: `${dir}:/usr/bin:/bin`, OUTPUT: output },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  const args = fs.readFileSync(output, "utf8").split("\n");
  assert.ok(args.includes("label=Muted"));
  assert.ok(args.includes("slider.percentage=75"));
});

test("leaving the bar closes the volume popup without changing volume", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sketchybar-volume-exit-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const output = path.join(dir, "args");
  fs.writeFileSync(path.join(dir, "osascript"), "#!/bin/sh\nexit 1\n", { mode: 0o755 });
  fs.writeFileSync(path.join(dir, "sketchybar"), "#!/bin/sh\nprintf '%s\\n' \"$@\" > \"$OUTPUT\"\n", { mode: 0o755 });
  const result = spawnSync("bash", [path.join(__dirname, "../plugins/volume.sh")], {
    env: { ...process.env, PATH: `${dir}:/usr/bin:/bin`, OUTPUT: output, SENDER: "mouse.exited.global" },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readFileSync(output, "utf8").trim().split("\n"), [
    "--set", "volume", "popup.drawing=off",
  ]);
});

test("theme supports glass and colorful palettes and rejects unknown values", () => {
  const colors = path.join(__dirname, "../colors.sh");
  function load(theme) {
    return spawnSync("bash", ["-c", 'source "$1" && printf "%s %s" "$SPOTIFY_COLOR" "$VOLUME_COLOR"', "_", colors], {
      env: { ...process.env, THEME: theme }, encoding: "utf8",
    });
  }
  const glass = load("glass");
  const colorful = load("colorful");
  assert.equal(glass.status, 0);
  assert.equal(colorful.status, 0);
  assert.notEqual(glass.stdout, colorful.stdout);
  assert.notEqual(load("invalid").status, 0);
});

test("volume slider rejects invalid values and sends valid values to macOS", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sketchybar-control-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, "plugins"));
  const output = path.join(dir, "args");
  fs.writeFileSync(path.join(dir, "osascript"), "#!/bin/sh\nprintf '%s\\n' \"$@\" > \"$OUTPUT\"\n", { mode: 0o755 });
  fs.writeFileSync(path.join(dir, "plugins", "volume.sh"), "#!/bin/sh\nexit 0\n");
  const run = (percentage) => spawnSync("bash", [path.join(__dirname, "../plugins/volume_control.sh"), "level"], {
    env: { ...process.env, PATH: `${dir}:/usr/bin:/bin`, OUTPUT: output, CONFIG_DIR: dir, PERCENTAGE: percentage },
    encoding: "utf8",
  });
  assert.notEqual(run("101").status, 0);
  assert.notEqual(run("bad").status, 0);
  const result = run("42");
  assert.equal(result.status, 0, result.stderr);
  assert.match(fs.readFileSync(output, "utf8"), /set volume output volume 42/);
});
