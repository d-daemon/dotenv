const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

function validateConfig(config) {
  for (const key of ["teamId", "keyId", "serviceId", "privateKeyPath"]) {
    if (typeof config[key] !== "string" || !config[key].trim()) {
      throw new Error(`WeatherKit setup: missing ${key}`);
    }
  }
  if (!Number.isFinite(config.latitude) || Math.abs(config.latitude) > 90 ||
      !Number.isFinite(config.longitude) || Math.abs(config.longitude) > 180) {
    throw new Error("WeatherKit setup: invalid coordinates");
  }
}

function createToken(config, privateKey, now = Math.floor(Date.now() / 1000)) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({
    alg: "ES256",
    kid: config.keyId,
    id: `${config.teamId}.${config.serviceId}`,
  });
  const payload = encode({
    iss: config.teamId,
    iat: now,
    exp: now + 3600,
    sub: config.serviceId,
  });
  const message = `${header}.${payload}`;
  const signature = crypto.sign("sha256", Buffer.from(message), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });
  return `${message}.${signature.toString("base64url")}`;
}

async function fetchWeather(config, token, fetchFn = fetch) {
  const url = new URL(`https://weatherkit.apple.com/api/v1/weather/en/${config.latitude}/${config.longitude}`);
  url.searchParams.set("dataSets", "currentWeather");
  const response = await fetchFn(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`WeatherKit HTTP ${response.status}`);
  const data = await response.json();
  const temperature = data.currentWeather?.temperature;
  if (!Number.isFinite(temperature)) throw new Error("WeatherKit returned no current temperature");
  return Math.round(temperature);
}

async function main() {
  try {
    const configPath = path.join(os.homedir(), ".config", "sketchybar-weatherkit.json");
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    validateConfig(config);
    const keyPath = config.privateKeyPath.startsWith("~/")
      ? path.join(os.homedir(), config.privateKeyPath.slice(2))
      : config.privateKeyPath;
    const token = createToken(config, fs.readFileSync(keyPath));
    const temperature = await fetchWeather(config, token);
    execFileSync("sketchybar", ["--set", "weather", `label=Weather ${temperature}°C`], { stdio: "inherit" });
  } catch (error) {
    console.error(`weather: ${error.message}`);
    const label = error.message.startsWith("WeatherKit setup:") || error.code === "ENOENT"
      ? "Weather setup" : "Weather unavailable";
    execFileSync("sketchybar", ["--set", "weather", `label=${label}`], { stdio: "inherit" });
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { createToken, fetchWeather, validateConfig };
