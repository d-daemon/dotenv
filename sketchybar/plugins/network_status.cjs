const { execFileSync } = require("node:child_process");

function networkType(networkInfo, hardwarePorts) {
  const line = networkInfo.split("\n").find((value) => value.startsWith("Network interfaces:"));
  if (!line) throw new Error("could not read active network interfaces");
  const ports = new Map();
  for (const section of hardwarePorts.split(/\n\s*\n/)) {
    const port = section.match(/^Hardware Port: (.+)$/m);
    const device = section.match(/^Device: (.+)$/m);
    if (port && device) ports.set(device[1], port[1]);
  }
  for (const device of line.slice("Network interfaces:".length).trim().split(/\s+/)) {
    const port = ports.get(device);
    if (!port) continue;
    if (/wi-fi|airport/i.test(port)) return "Wi-Fi";
    if (/ethernet|lan|rj45/i.test(port)) return "Ethernet";
  }
  return "Offline";
}

function vpnConnected(services) {
  if (!services.includes("Available network connection services") &&
      !/^\s*\*?\s*\((?:Connected|Disconnected|Connecting|Disconnecting)\)/m.test(services)) {
    throw new Error("could not read VPN services");
  }
  return services.split("\n").some((line) => /^\s*\*?\s*\(Connected\)/.test(line));
}

if (require.main === module) {
  try {
    const run = (command, ...args) => execFileSync(command, args, { encoding: "utf8" });
    const kind = process.argv[2];
    if (kind === "network") {
      const type = networkType(run("scutil", "--nwi"), run("networksetup", "-listallhardwareports"));
      run("sketchybar", "--set", "network", `label=${type}`, `icon=${type === "Wi-Fi" ? "󰖩" : "󰈀"}`);
    } else if (kind === "vpn") {
      const connected = vpnConnected(run("scutil", "--nc", "list"));
      run("sketchybar", "--set", "vpn", `label=VPN ${connected ? "on" : "off"}`, `icon=${connected ? "󰌾" : "󰿆"}`);
    } else {
      throw new Error("expected network or vpn");
    }
  } catch (error) {
    console.error(`network_status: ${error.message}`);
    if (process.argv[2] === "network" || process.argv[2] === "vpn") {
      execFileSync("sketchybar", ["--set", process.argv[2], "label=Unavailable"], { stdio: "inherit" });
    }
    process.exitCode = 1;
  }
}

module.exports = { networkType, vpnConnected };
